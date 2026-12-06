// A WebGL2 world-to-clip matrix has 16 entries stored one column at a time.
// Return six inward-facing planes as a flat sequence of [a, b, c, d] groups,
// in left, right, bottom, top, near, far order. Keep clip-space units.
export function frustumPlanes(m) {
  const planes = new Float64Array(24);
  for (let axis = 0; axis < 3; axis++) {
    for (let col = 0; col < 4; col++) {
      const w = m[col * 4 + 3];
      const component = m[col * 4 + axis];
      planes[axis * 8 + col] = w + component;
      planes[axis * 8 + 4 + col] = w - component;
    }
  }
  return planes;
}

// A box is [x0, y0, z0, x1, y1, z1], from minimum to maximum.
// Reject only when a whole box lies strictly outside one plane.
export function boxHidden(planes, box) {
  const [x0, y0, z0, x1, y1, z1] = box;
  for (let i = 0; i < planes.length; i += 4) {
    const a = planes[i];
    const b = planes[i + 1];
    const c = planes[i + 2];
    const x = a > 0 ? x1 : x0;
    const y = b > 0 ? y1 : y0;
    const z = c > 0 ? z1 : z0;
    if (a * x + b * y + c * z + planes[i + 3] < 0) return true;
  }
  return false;
}

// Each square tile spans size metres in x and z. heights[row * cols + col]
// gives its [minimumY, maximumY]. Return retained [col, row] pairs in row order.
export function visibleTileCoords(vpMatrix, gridSpec) {
  const { originX, originZ, cols, rows, size, heights } = gridSpec;
  const planes = frustumPlanes(vpMatrix);
  const visible = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = originX + col * size;
      const z = originZ + row * size;
      const [low, high] = heights[row * cols + col];
      if (!boxHidden(planes, [x, low, z, x + size, high, z + size])) {
        visible.push([col, row]);
      }
    }
  }
  return visible;
}
