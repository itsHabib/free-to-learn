// Rung 1 reference: a heap graph with a root set, naive reference counting, and a tracing
// cycle collector that reclaims the islands reference counting leaks.
// An object is { id, fields: [id | null, ...], rc }. A root holds one count on its object.

export function createHeap() {
  return { objects: new Map(), roots: new Map(), nextId: 1, freedLog: [] };
}

export function alloc(heap, slots = 2) {
  const id = heap.nextId++;
  heap.objects.set(id, { id, fields: new Array(slots).fill(null), rc: 0 });
  return id;
}

function obj(heap, id) {
  const o = heap.objects.get(id);
  if (!o) throw new Error(`object ${id} is not allocated`);
  return o;
}

export function isAlive(heap, id) {
  return heap.objects.has(id);
}

export function refCount(heap, id) {
  return obj(heap, id).rc;
}

export function getField(heap, id, slot) {
  return obj(heap, id).fields[slot];
}

export function addRoot(heap, id) {
  obj(heap, id).rc += 1;
  heap.roots.set(id, (heap.roots.get(id) ?? 0) + 1);
}

export function dropRoot(heap, id) {
  const n = heap.roots.get(id);
  if (!n) throw new Error(`object ${id} is not a root`);
  if (n === 1) heap.roots.delete(id);
  else heap.roots.set(id, n - 1);
  release(heap, id);
}

export function setField(heap, from, slot, to) {
  const o = obj(heap, from);
  if (to !== null) obj(heap, to).rc += 1;
  const old = o.fields[slot];
  o.fields[slot] = to;
  if (old !== null) release(heap, old);
}

// Naive reference counting: decrement, and free an object when its count reaches zero.
// Iterative, so a long chain cannot overflow the call stack, and each object is freed once.
function release(heap, start) {
  const work = [start];
  while (work.length > 0) {
    const o = heap.objects.get(work.pop());
    if (!o) continue;
    o.rc -= 1;
    if (o.rc > 0) continue;
    heap.objects.delete(o.id);
    heap.freedLog.push(o.id);
    for (const child of o.fields) if (child !== null) work.push(child);
  }
}

/** Every object reachable from a root, found by tracing edges with an explicit worklist. */
export function reachable(heap) {
  const seen = new Set(heap.roots.keys());
  const work = [...seen];
  while (work.length > 0) {
    for (const child of obj(heap, work.pop()).fields) {
      if (child === null || seen.has(child)) continue;
      seen.add(child);
      work.push(child);
    }
  }
  return seen;
}

/** Objects still allocated that no root can reach: the leak reference counting cannot see. */
export function leaked(heap) {
  const live = reachable(heap);
  return [...heap.objects.keys()].filter((id) => !live.has(id)).sort((a, b) => a - b);
}

// Reclaim every unreachable object exactly once. Garbage edges into live objects give back
// their count; edges between garbage objects need no counting because all of them go.
export function collectCycles(heap) {
  const garbage = leaked(heap);
  const doomed = new Set(garbage);
  for (const id of garbage) giveBackCounts(heap, obj(heap, id), doomed);
  for (const id of garbage) {
    heap.objects.delete(id);
    heap.freedLog.push(id);
  }
  return garbage;
}

function giveBackCounts(heap, o, doomed) {
  for (const child of o.fields) {
    if (child === null || doomed.has(child)) continue;
    obj(heap, child).rc -= 1;
  }
}
