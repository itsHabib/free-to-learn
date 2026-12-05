const validPoint = p => p && Number.isSafeInteger(p.x) && Number.isSafeInteger(p.y);

// Clip the sight segment to both intervals occupied by the closed rectangle.
function blocked(eye, rival, wall) {
  let enter = 0;
  let exit = 1;
  for (const [axis, low, high] of [['x', wall.left, wall.right], ['y', wall.bottom, wall.top]]) {
    const origin = eye[axis];
    const delta = rival[axis] - origin;
    if (delta === 0) {
      if (origin < low || origin > high) return false;
      continue;
    }
    const a = (low - origin) / delta;
    const b = (high - origin) / delta;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    if (enter > exit) return false;
  }
  return true;
}

export function snapshot(eye, rivals, walls) {
  if (!validPoint(eye) || !Array.isArray(rivals) || !Array.isArray(walls)) throw new TypeError('invalid scene');
  for (const wall of walls) {
    if (!wall || ![wall.left, wall.right, wall.bottom, wall.top].every(Number.isSafeInteger) ||
        wall.left > wall.right || wall.bottom > wall.top) throw new RangeError('invalid wall');
  }
  const seen = new Set();
  const visible = [];
  for (const rival of rivals) {
    if (!validPoint(rival) || typeof rival.id !== 'string' || !rival.id || seen.has(rival.id)) {
      throw new RangeError('invalid rival');
    }
    seen.add(rival.id);
    if (walls.some(wall => blocked(eye, rival, wall))) continue;
    visible.push({ id: rival.id, x: rival.x, y: rival.y });
  }
  return { rivals: visible.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0) };
}
