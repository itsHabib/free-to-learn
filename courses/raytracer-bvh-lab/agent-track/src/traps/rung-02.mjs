export function slab(ray, box, near = 0, far = Infinity) {
  for (const axis of ['x', 'y', 'z']) {
    const reciprocal = 1 / ray.dir[axis];
    const a = (box.min[axis] - ray.origin[axis]) * reciprocal;
    const b = (box.max[axis] - ray.origin[axis]) * reciprocal;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
  }
  return near <= far ? { near, far } : null;
}
