// The board's gap is in centimetres. Leave both inputs unchanged.
// Return a signed change, positive when the gap has grown.
export function changeCm({ before, now }) {
  return Math.abs(before - now);
}

// [before, now] was recorded at steps -1 and 0. Continue the same
// change for each integer step. Keep projected values below the surface.
export function distanceAt([before, now], step) {
  return now + Math.abs(step) * changeCm({ before, now });
}
