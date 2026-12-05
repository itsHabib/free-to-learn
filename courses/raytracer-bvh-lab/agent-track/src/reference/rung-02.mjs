// Slabs and their endpoints are closed. Primitive intersections use an open interval.
export function slab(ray, box, near = 0, far = Infinity) {
  if (near > far) return null;
  for (const axis of ['x', 'y', 'z']) {
    const origin = ray.origin[axis], direction = ray.dir[axis];
    const lo = box.min[axis], hi = box.max[axis];
    if (direction === 0) {
      if (origin < lo || origin > hi) return null;
      continue;
    }
    const a = (lo - origin) / direction, b = (hi - origin) / direction;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return null;
  }
  return { near, far };
}
