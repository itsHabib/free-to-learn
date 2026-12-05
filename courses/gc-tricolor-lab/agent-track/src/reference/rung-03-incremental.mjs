// Rung 3 reference: an incremental collector. step(heap, budget) does at most `budget` units of
// work (one unit scans one grey object or sweeps one object) and returns, so the program runs
// between slices. Phases: IDLE -> MARK -> SWEEP -> IDLE.
//
// Allocation colour rule: while a cycle is running, a new object is born BLACK. During MARK that
// means "already reached", so sweep keeps it. During SWEEP it is also added to the sweep list, so
// sweep turns it back to WHITE before the next cycle. A root added during MARK is shaded grey,
// because the root scan already happened.
//
// This rung has no write barrier yet: storing a pointer while MARK is running throws. Rung 4
// adds the barrier that makes those stores safe.

export const WHITE = 'white';
export const GREY = 'grey';
export const BLACK = 'black';
export const IDLE = 'idle';
export const MARK = 'mark';
export const SWEEP = 'sweep';

export function createHeap() {
  return { objects: new Map(), roots: new Set(), nextId: 1, phase: IDLE, worklist: [], sweepList: [], sweepAt: 0, cycles: 0, freed: [] };
}

function obj(heap, id) {
  const o = heap.objects.get(id);
  if (!o) throw new Error(`object ${id} is not allocated`);
  return o;
}

export const isAlive = (heap, id) => heap.objects.has(id);
export const colorOf = (heap, id) => obj(heap, id).color;
export const phaseOf = (heap) => heap.phase;
export const getField = (heap, id, slot) => obj(heap, id).fields[slot];

/** The colour a new object is born with. */
export function allocColor(heap) {
  return heap.phase === IDLE ? WHITE : BLACK;
}

export function alloc(heap, slots = 2) {
  const id = heap.nextId++;
  heap.objects.set(id, { id, fields: new Array(slots).fill(null), color: allocColor(heap) });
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

export function setField(heap, from, slot, to) {
  if (heap.phase === MARK) throw new Error('no write barrier in rung 3: pointer stores during MARK arrive in rung 4');
  if (to !== null) obj(heap, to);
  obj(heap, from).fields[slot] = to;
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
  const o = obj(heap, id);
  for (const child of o.fields) if (child !== null) shade(heap, child);
  o.color = BLACK;
}

function sweepOne(heap) {
  if (heap.sweepAt >= heap.sweepList.length) {
    heap.phase = IDLE;
    heap.cycles += 1;
    return;
  }
  const id = heap.sweepList[heap.sweepAt++];
  const o = obj(heap, id);
  if (o.color === WHITE) {
    heap.objects.delete(id);
    heap.freed.push(id);
    return;
  }
  o.color = WHITE;
}

/** Do at most `budget` units of work. Starts a cycle when idle. */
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

/** Run slices of `budget` until the cycle ends. Returns the number of slices. */
export function runToIdle(heap, budget) {
  let slices = 0;
  do {
    step(heap, budget);
    slices += 1;
    if (slices > 1_000_000) throw new Error('collector never reached IDLE');
  } while (heap.phase !== IDLE);
  return slices;
}
