// The tests supply the two agents' tools. book gives the new count.
// label turns a count into text. A request at zero still gives zero.
export function request(left, book, label) {
  const next = book(left);
  // This record has two fields. Each name sits to the left of its colon.
  return { left: next, sign: label(left) };
}

// Rehearse three requests in order, even if the show fills up.
// first.left reads the number in the first record. The brackets hold a list.
export function rehearse(start, book, label) {
  const first = request(start, book, label);
  const second = request(start, book, label);
  const third = request(start, book, label);
  return [first, second, third];
}
