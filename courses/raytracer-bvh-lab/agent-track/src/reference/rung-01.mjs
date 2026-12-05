import { add, dot, ray, scale } from '../../../raytracer-core.js';
export { intersectSphere, intersectTriangle } from '../../../raytracer-core.js';

// Hit points round to float32 in this scene. Choose the side the next ray enters.
export function spawnRay(point, outward, direction) {
  const side = dot(direction, outward) < 0 ? -1 : 1;
  const epsilon = 1e-5 * Math.max(1, Math.abs(point.x), Math.abs(point.y), Math.abs(point.z));
  return ray(add(point, scale(outward, side * epsilon)), direction);
}
