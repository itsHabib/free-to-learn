import { ray } from '../../../raytracer-core.js';
export { intersectSphere, intersectTriangle } from '../../../raytracer-core.js';

export function spawnRay(point, outward, direction) {
  return ray(point, direction);
}
