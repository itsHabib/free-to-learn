// Rung 1 TRAP: the cycle collector an unguided agent tends to write.
// Everything except collectCycles is the correct reference. The agent "breaks" each leaked
// island by recursively decrementing its members' children and freeing at zero, with no record
// of what it already released. Inside a cycle (or a self-loop) the recursion walks back into an
// object whose children it is still looping over, so an edge from the island into a live object
// is given back twice, and that live object is freed while a root still holds it.
import { reachable } from '../reference/rung-01-refcount.mjs';

export * from '../reference/rung-01-refcount.mjs';

export function collectCycles(heap) {
  const live = reachable(heap);
  const garbage = [...heap.objects.keys()].filter((id) => !live.has(id));
  const freed = [];
  for (const id of garbage) decrefChildren(heap, id, freed);
  return freed.sort((a, b) => a - b);
}

function decrefChildren(heap, id, freed) {
  const o = heap.objects.get(id);
  if (!o) return;
  for (const child of o.fields) if (child !== null) decref(heap, child, freed);
}

function decref(heap, id, freed) {
  const o = heap.objects.get(id);
  if (!o) return;
  o.rc -= 1; // TRAP: no "already released" mark, so a cycle decrements the same edge twice
  if (o.rc !== 0) return;
  freed.push(id);
  heap.freedLog.push(id);
  decrefChildren(heap, id, freed); // TRAP: recursion re-enters the island it came from
  heap.objects.delete(id);
}
