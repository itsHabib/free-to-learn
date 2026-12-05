// Rung 5 TRAP: the nursery collector an unguided agent tends to write. It is the reference with
// one difference: a minor collection starts only from the roots. The card table is still kept up
// to date on every store, and still cleaned afterwards, but nobody reads it. A young object whose
// only arrow comes from an old object is freed, and the old object is left pointing at a freed
// box. Tests that only root young objects directly never notice.

export const YOUNG = 'young';
export const OLD = 'old';
export const CARD_SIZE = 4;

export function createHeap() {
  return { objects: new Map(), roots: new Set(), nextId: 1, old: [], cards: new Set(), minors: 0, majors: 0 };
}

function obj(heap, id) {
  const o = heap.objects.get(id);
  if (!o) throw new Error(`object ${id} is not allocated`);
  return o;
}

export const isAlive = (heap, id) => heap.objects.has(id);
export const generationOf = (heap, id) => obj(heap, id).gen;
export const getField = (heap, id, slot) => obj(heap, id).fields[slot];
export const dirtyCards = (heap) => [...heap.cards].sort((a, b) => a - b);
export const cardOf = (heap, id) => Math.floor(obj(heap, id).oldIndex / CARD_SIZE);

export function alloc(heap, slots = 2) {
  const id = heap.nextId++;
  heap.objects.set(id, { id, gen: YOUNG, fields: new Array(slots).fill(null), oldIndex: -1 });
  return id;
}

export function addRoot(heap, id) {
  obj(heap, id);
  heap.roots.add(id);
}

export function removeRoot(heap, id) {
  heap.roots.delete(id);
}

/** Store a pointer. An old object gaining a young child dirties its card. */
export function writeField(heap, from, slot, to) {
  const o = obj(heap, from);
  o.fields[slot] = to;
  if (to === null || o.gen !== OLD) return;
  if (obj(heap, to).gen === YOUNG) heap.cards.add(cardOf(heap, from));
}

function youngChildrenOfDirtyCards(heap) {
  const found = [];
  for (const card of heap.cards) {
    const members = heap.old.slice(card * CARD_SIZE, (card + 1) * CARD_SIZE);
    for (const id of members) found.push(...youngChildren(heap, id));
  }
  return found;
}

function youngChildren(heap, id) {
  const o = heap.objects.get(id);
  if (!o) return [];
  return o.fields.filter((c) => c !== null && heap.objects.get(c)?.gen === YOUNG);
}

/** Roots for a minor collection: young roots plus young objects named by dirty cards. */
export function minorRoots(heap) {
  const fromRoots = [...heap.roots].filter((id) => obj(heap, id).gen === YOUNG);
  return fromRoots; // TRAP: old -> young arrows recorded in the card table are ignored
}

function promote(heap, id) {
  const o = obj(heap, id);
  o.gen = OLD;
  o.oldIndex = heap.old.length;
  heap.old.push(id);
}

export function minorGC(heap) {
  const reached = new Set(minorRoots(heap));
  const work = [...reached];
  while (work.length > 0) {
    for (const child of youngChildren(heap, work.pop())) {
      if (reached.has(child)) continue;
      reached.add(child);
      work.push(child);
    }
  }
  const freed = [];
  for (const o of [...heap.objects.values()]) {
    if (o.gen !== YOUNG) continue;
    if (reached.has(o.id)) promote(heap, o.id);
    else freed.push(o.id);
  }
  for (const id of freed) heap.objects.delete(id);
  heap.cards.clear();
  heap.minors += 1;
  return { promoted: [...reached].sort((a, b) => a - b), freed };
}

/** Full collection over both generations; renumbers old objects and rebuilds the card table. */
export function majorGC(heap) {
  const reached = new Set(heap.roots);
  const work = [...reached];
  while (work.length > 0) {
    for (const child of obj(heap, work.pop()).fields) {
      if (child === null || reached.has(child)) continue;
      reached.add(child);
      work.push(child);
    }
  }
  const freed = [...heap.objects.keys()].filter((id) => !reached.has(id));
  for (const id of freed) heap.objects.delete(id);
  heap.old = heap.old.filter((id) => heap.objects.has(id));
  heap.old.forEach((id, i) => { obj(heap, id).oldIndex = i; });
  heap.cards.clear();
  for (const id of heap.old) if (youngChildren(heap, id).length > 0) heap.cards.add(cardOf(heap, id));
  heap.majors += 1;
  return { freed };
}
