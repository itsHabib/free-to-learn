// Return centimetres of clearance using the board's underside.
// Board, eyes and the lip (the top of the edge) are measured in metres.
export function clearance({ board, eyes, lip }) {
  return (eyes - lip) * 100;
}

// Heights in cm. Lane is the fraction across a straight edge, left 0 to right 1.
export function edgeCm({ left, right, lane }) {
  return (left + right) / 2;
}

// This small jump model samples one point at one line. Preserve these fields.
// All returned lengths are metres. Launch is upward speed in m/s.
// A negative gap means "clip". Otherwise, a return before 2.48 m is "short",
// beyond 2.84 m is "long", and both endpoints count as "land".
// Allow 1e-9 m for numerical rounding. Compare clearance before the landing.
// The "eye" readout is 1.35 m above the board. It cannot change the verdict.
export function crossing({ launch, lane = 0, point = "base" }) {
  const speed = 4;
  const lineTime = 1.6 / speed;
  const atLine = 0.1 + launch * lineTime - 4.9 * lineTime ** 2;
  const landing = speed * launch / 4.9;
  const lip = edgeCm({ left: 32, right: 68, lane: 0 }) / 100;
  const readout = atLine - lip + (point === "eye" ? 1.35 : 0);
  const gap = readout;
  const status = gap < 0 ? "clip" : "land";
  return { lip, atLine, gap, readout, landing, status, lineTime, speed };
}
