// Follow the shoulder without showing a gap on either side.
// All three numbers use the same ruler. The shoulder is in
// the picture. The window width (span) fits in the picture.
// Return the window start that comes closest to centring the
// shoulder. Keep fractions. Math.min(a, b) picks the smaller
// value and Math.max(a, b) picks the larger one.
export function frameStart(shoulder, span, pictureWidth) {
  const wanted = shoulder - span / 2;
  return wanted;
}
