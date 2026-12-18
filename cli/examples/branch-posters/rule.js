// One setting, three values. null means ask the person in charge.
// Use only with primitive values, excluding null.
function mergeSetting(original, left, right) {
  if (left === right) return left;
  if (left === original) return right;
  if (right === original) return left;
  return null;
}
