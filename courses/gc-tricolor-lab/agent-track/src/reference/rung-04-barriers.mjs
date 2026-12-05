// Rung 4 reference: the incremental collector from rung 3 plus a write barrier, so the program
// may store pointers while MARK is running. An object has named fields and an array of elements;
// both kinds of store go through the same barrier.
//
//   dijkstra  insertion barrier: the new target of a store is shaded grey and queued.
//             Keeps the strong invariant: no black object points at a white one.
//   yuasa     deletion barrier (snapshot at the beginning): the old value a store overwrites is
//             shaded grey and queued, so everything reachable when the cycle began gets marked.
//   none      no barrier, to show the lost object happen.
//
// Shading always means both steps: colour it grey AND push it on the worklist.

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

function barrier(heap, old, to) {
  if (heap.phase !== MARK) return;
  if (heap.barrier === 'dijkstra' && to !== null) shade(heap, to);
  if (heap.barrier === 'yuasa' && old !== null) shade(heap, old);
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
  barrier(heap, o.elements[index], to);
  o.elements[index] = to;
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
