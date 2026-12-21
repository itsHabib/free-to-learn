// Return new rows. Set update=true to remove delivery delay and frame=true
// to remove drawing delay. Preserve each delay you were not asked to change.
// Rows have tick <= received <= drawn. Do not edit the original tape.
export function repairRows(rows, { update = false, frame = false }) {
  return rows.map(({ tick, received, drawn }) => ({
    tick, received: update ? tick : received,
    drawn: update || frame ? tick : drawn
  }));
}

// A small replay uses accepted position increments, one per tick, in order.
// checkpoint = { tick, A, B } holds positions BEFORE either rider finishes.
// moves = [{ tick, A, B }, ...] gives nonnegative distances added to REACH
// that tick. The log can include earlier moves. Use only the ones after
// checkpoint.tick through target, inclusive. Stop each rider at limit.
// rank is null before a crossing. Keep the first result "A", "B" or "tie".
// views.A and views.B list drawing times on each screen. The checkpoint
// is already visible on both. shown holds each latest visible source tick.
// Return { A, B, rank, shown: { A, B } }. Leave every input unchanged.
export function recover({ checkpoint, moves, limit, views, target }) {
  let { A, B } = checkpoint;
  for (const move of moves) {
    if (move.tick < checkpoint.tick || move.tick > target) continue;
    A = Math.min(limit, A + move.A);
    B = Math.min(limit, B + move.B);
  }
  const rank = A === B ? "tie" : A > B ? "A" : "B";
  return { A, B, rank, shown: { A: target, B: target } };
}
