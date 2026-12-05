// Rung 2 TRAP: the mark-sweep an unguided agent tends to write. Two classic mistakes:
//  1. Mark is a recursive depth-first walk. A linked list a few hundred thousand boxes long
//     overflows the call stack.
//  2. Sweep frees white objects but never turns black survivors back to white. In the next
//     cycle mark skips every black box, so garbage that used to survive is immortal, and a new
//     object reachable only through an old survivor is never reached and gets freed.
export { WHITE, GREY, BLACK, createHeap, alloc, isAlive, colorOf, getField, addRoot, removeRoot, setField }
  from '../reference/rung-02-mark-sweep.mjs';
import { WHITE, GREY, BLACK } from '../reference/rung-02-mark-sweep.mjs';

function visit(heap, id) {
  const o = heap.objects.get(id);
  if (o.color !== WHITE) return;
  o.color = GREY;
  for (const child of o.fields) if (child !== null) visit(heap, child); // TRAP: recursion depth = list length
  o.color = BLACK;
}

export function mark(heap) {
  for (const id of heap.roots) visit(heap, id);
}

export function sweep(heap) {
  const freed = [];
  for (const [id, o] of heap.objects) {
    if (o.color !== WHITE) continue; // TRAP: survivors stay black forever
    heap.objects.delete(id);
    freed.push(id);
  }
  return freed;
}

export function collect(heap) {
  mark(heap);
  const freed = sweep(heap);
  heap.cycles += 1;
  return { freed, survivors: heap.objects.size };
}
