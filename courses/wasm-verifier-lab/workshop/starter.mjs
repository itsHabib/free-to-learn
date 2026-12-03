// Build your own checker beside the eight lessons. From the course folder:
//
//   cp workshop/starter.mjs my-rules.mjs
//   node workshop/check.mjs 1 ./my-rules.mjs
//
// Replace each TODO in your copy. Rerun a lesson by number, then run
//   node workshop/check.mjs --all ./my-rules.mjs
// to check the rules together. Each function below describes its contract.

// 1. A write starts at byte 'start' and uses 'width' consecutive bytes.
// Return true when every byte fits in a memory of 'size' bytes.
// Width is a positive integer. The first valid byte is 0.
export function fits(start, width, size) {
  throw Error('TODO 1: check the full byte range');
}

// 2. The right end of 'stack' holds the top type. Remove one value if its
// type matches 'want'. On an empty stack throw Error('underflow').
// If the top type differs, throw Error('type mismatch').
export function take(stack, want) {
  throw Error('TODO 2: take an input of the requested type');
}

// 3. Labels run from outermost to innermost. Depth 0 selects the last label.
// Each label has kind, params (input types), and results (output types).
// Return the types a branch must carry: params for a loop, results for an
// if or block. Throw Error('unknown label') for an invalid depth.
export function labelArgs(labels, depth) {
  throw Error('TODO 3: look up the branch target');
}

// 4. The current block owns only the values above frame.height. At that
// height, a missing input can match any type when frame.unreachable is true.
// Keep the stack as it is for that missing input. A reachable empty frame
// throws Error('underflow'). Above the floor, use your take rule as usual.
export function takeAtFloor(stack, want, frame) {
  throw Error('TODO 4: respect the block floor');
}

// 5. Read the 32 address bits in 'base' as unsigned with base >>> 0. Add
// the nonnegative offset in ordinary JS arithmetic. Reuse fits to decide
// whether all requested bytes fit. A sum above 2^32 keeps its full value.
export function fits32(base, offset, width, size) {
  throw Error('TODO 5: compute the full address before checking it');
}

// 6. Each table entry in this exercise is a signature string such as
// 'i32→i32', or null for an empty slot. Read 'slot' as an unsigned i32.
// Return the matching signature. Throw Error('missing function') for an
// absent or empty slot and Error('wrong signature') for a mismatch.
export function requireSlot(table, slot, signature) {
  throw Error('TODO 6: check which host function the slot names');
}

// 7. 'incoming' holds the type list carried by each path to a join. Return
// true if every list has the same length and types, in the same order, as
// 'expected'. An empty type list is valid for a path that returns no values.
export function agrees(incoming, expected) {
  throw Error('TODO 7: check each path at the join');
}

// 8. A plug-in calls a host function and stores its four-byte result.
// 'change' supplies table, slot, signature, base, offset, and size.
// Reuse requireSlot and fits32 in execution order. Return {status, calls,
// writes}. If the lookup fails, status is its error message, with zero
// calls and writes. Otherwise count one call. If its store crosses the edge,
// status is 'bounds' with zero writes. A full store returns status 'done'
// and one write. The counts measure completed operations.
export function audit(change) {
  throw Error('TODO 8: audit the call followed by the write');
}
