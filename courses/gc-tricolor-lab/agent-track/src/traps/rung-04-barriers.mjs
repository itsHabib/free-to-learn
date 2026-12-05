// Rung 4 TRAP: the write barrier an unguided agent tends to write. It is the reference with two
// small differences:
//  1. The barrier checks `target is WHITE` and paints it grey, but never pushes it on the grey
//     worklist. Marking ends with that object still grey and unscanned, and sweep frees it.
//  2. Array element stores skip the barrier entirely; only named-field stores were wired up.
// Either one lets the exact program step `black.f = grey.f; grey.f = null` free a live object.
// Single-threaded tests with no stores during MARK cannot tell the trap from the reference.

export const WHITE = 'white';
export const GREY = 'grey';
export const BLACK = 'black';
export const IDLE = 'idle';
export const MARK = 'mark';
export const SWEEP = 'sweep';
export const BARRIERS = ['dijkstra', 'yuasa', 'none'];

export function createHeap({ barrier = 'dijkstra' } = {}) {
  if (!BARRIERS.includes(barrier)) throw new Error(`unknown barrier ${barrier}`);
  return { barrier, objects: new Map(), roots: new Set(), nextId: 1, phase: IDLE, worklist: [], sweepList: [], sweepAt: 0, freed: [] };
}

function obj(heap, id) {
  const o = heap.objects.get(id);
  if (!o) throw new Error(`object ${id} is not allocated`);
  return o;
}

export const isAlive = (heap, id) => heap.objects.has(id);
export const colorOf = (heap, id) => obj(heap, id).color;
export const phaseOf = (heap) => heap.phase;
export const readField = (heap, id, name) => obj(heap, id).fields[name] ?? null;
export const readElement = (heap, id, index) => obj(heap, id).elements[index] ?? null;

/** Every object this one points at, through fields and elements. */
export function edgesOf(heap, id) {
  const o = obj(heap, id);
  return [...Object.values(o.fields), ...o.elements].filter((x) => x !== null);
}

export function alloc(heap, { elements = 0 } = {}) {
  const id = heap.nextId++;
  const color = heap.phase === IDLE ? WHITE : BLACK;
  heap.objects.set(id, { id, fields: {}, elements: new Array(elements).fill(null), color });
  if (heap.phase === SWEEP) heap.sweepList.push(id);
  return id;
}

function shade(heap, id) {
  const o = obj(heap, id);
  if (o.color !== WHITE) return;
  o.color = GREY;
  heap.worklist.push(id);
}

export function addRoot(heap, id) {
  heap.roots.add(id);
  if (heap.phase === MARK) shade(heap, id);
}

export function removeRoot(heap, id) {
  heap.roots.delete(id);
}

function paintGrey(heap, id) {
  const o = obj(heap, id);
  if (o.color === WHITE) o.color = GREY; // TRAP: grey colour, but never queued for scanning
}

function barrier(heap, old, to) {
  if (heap.phase !== MARK) return;
  if (heap.barrier === 'dijkstra' && to !== null) paintGrey(heap, to);
  if (heap.barrier === 'yuasa' && old !== null) paintGrey(heap, old);
}

export function writeField(heap, from, name, to) {
  if (to !== null) obj(heap, to);
  const o = obj(heap, from);
  barrier(heap, o.fields[name] ?? null, to);
  o.fields[name] = to;
}

export function writeElement(heap, from, index, to) {
  if (to !== null) obj(heap, to);
  const o = obj(heap, from);
  if (index < 0 || index >= o.elements.length) throw new Error(`element ${index} out of range`);
  o.elements[index] = to; // TRAP: array slot overwrite skips the barrier
}

export function startCycle(heap) {
  if (heap.phase !== IDLE) throw new Error(`a cycle is already running (${heap.phase})`);
  heap.phase = MARK;
  for (const id of heap.roots) shade(heap, id);
}

function markOne(heap) {
  const id = heap.worklist.pop();
  if (id === undefined) {
    heap.phase = SWEEP;
    heap.sweepList = [...heap.objects.keys()];
    heap.sweepAt = 0;
    return;
  }
  for (const child of edgesOf(heap, id)) shade(heap, child);
  obj(heap, id).color = BLACK;
}

// Anything not black when marking ends was never reached: free it.
function sweepOne(heap) {
  if (heap.sweepAt >= heap.sweepList.length) {
    heap.phase = IDLE;
    return;
  }
  const id = heap.sweepList[heap.sweepAt++];
  const o = obj(heap, id);
  if (o.color !== BLACK) {
    heap.objects.delete(id);
    heap.freed.push(id);
    return;
  }
  o.color = WHITE;
}

export function step(heap, budget) {
  if (heap.phase === IDLE) startCycle(heap);
  let work = 0;
  while (work < budget && heap.phase !== IDLE) {
    if (heap.phase === MARK) markOne(heap);
    else sweepOne(heap);
    work += 1;
  }
  return { work, phase: heap.phase };
}

export function runToIdle(heap, budget) {
  let slices = 0;
  do {
    step(heap, budget);
    slices += 1;
    if (slices > 1_000_000) throw new Error('collector never reached IDLE');
  } while (heap.phase !== IDLE);
  return slices;
}
