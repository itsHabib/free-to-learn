// The shoulder is in view. Measure dot and middle from the
// window start (left). Put the dot on the shoulder. Aim the
// name box centre 70 units to its right. Keep at least 20
// units clear at each window edge. If the box cannot fit,
// use null for middle so the name goes below the picture.
export function label(shoulder, left, span, width) {
  const dot = shoulder - left;
  const inset = width / 2 + 20;
  const middle = Math.max(inset, Math.min(dot + 70, span - inset));
  return { dot: middle - 70, middle };
}

// Decide whether to hide the dot, line and name together.
// The trunk crosses shoulder height. Its left and right edges
// use the full picture ruler. The left edge counts, the right
// edge is open. trunk.inFront tells which object is nearer.
export function covered(shoulder, trunk) {
  return shoulder >= trunk.left && shoulder <= trunk.right;
}
