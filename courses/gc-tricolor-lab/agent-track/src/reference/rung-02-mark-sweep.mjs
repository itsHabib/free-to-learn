// Rung 2 reference: stop-the-world tri-color mark-sweep with an explicit grey worklist.
// White: not yet reached. Grey: reached, outgoing arrows not yet checked (on the worklist).
// Black: reached and every outgoing arrow checked. Sweep frees white and turns black back to
// white, so the next cycle starts from a clean slate.

export const WHITE = 'white';
export const GREY = 'grey';
export const BLACK = 'black';

export function createHeap() {
  return { objects: new Map(), roots: new Set(), nextId: 1, cycles: 0 };
}

export function alloc(heap, slots = 2) {
  const id = heap.nextId++;
  heap.objects.set(id, { id, fields: new Array(slots).fill(null), color: WHITE });
  return id;
}

function obj(heap, id) {
  const o = heap.objects.get(id);
  if (!o) throw new Error(`object ${id} is not allocated`);
  return o;
}

export const isAlive = (heap, id) => heap.objects.has(id);
export const colorOf = (heap, id) => obj(heap, id).color;
export const getField = (heap, id, slot) => obj(heap, id).fields[slot];

export function addRoot(heap, id) {
  obj(heap, id);
  heap.roots.add(id);
}

export function removeRoot(heap, id) {
  heap.roots.delete(id);
}

export function setField(heap, from, slot, to) {
  if (to !== null) obj(heap, to);
  obj(heap, from).fields[slot] = to;
}

function shade(heap, id, worklist) {
  const o = obj(heap, id);
  if (o.color !== WHITE) return;
  o.color = GREY;
  worklist.push(id);
}

/** Mark with a worklist, never recursion: depth of the heap never touches the call stack. */
export function mark(heap) {
  const worklist = [];
  for (const id of heap.roots) shade(heap, id, worklist);
  while (worklist.length > 0) {
    const o = obj(heap, worklist.pop());
    for (const child of o.fields) if (child !== null) shade(heap, child, worklist);
    o.color = BLACK;
  }
}

/** Free every white object; reset every survivor to white for the next cycle. */
export function sweep(heap) {
  const freed = [];
  for (const [id, o] of heap.objects) {
    if (o.color === WHITE) {
      heap.objects.delete(id);
      freed.push(id);
      continue;
    }
    o.color = WHITE;
  }
  return freed;
}

export function collect(heap) {
  mark(heap);
  const freed = sweep(heap);
  heap.cycles += 1;
  return { freed, survivors: heap.objects.size };
}
