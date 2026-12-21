import { MathUtils, Vector3 } from './vendor/three.module.js';
import { surface } from './waves.mjs';

const edge = 3;
const precision = 1e-9;

// Search from the near plane forward. A low ray can just skim a crest
// between two samples that are both in air, then hit another wave behind it.
function firstHit(origin, direction, sample) {
  const { x, y, z } = direction;
  const { wave, wavelength, cross } = sample;
  const k = (2 * Math.PI) / wavelength;
  // Bound the second derivative of the two sines in waves.mjs along this ray.
  const curvature = Math.abs(wave) * k * k * (x * x + Math.abs(cross) * (0.86 * x + 1.32 * z) ** 2);
  const peak = Math.abs(wave) * (1 + Math.abs(cross));
  const end = origin.length() + Math.hypot(edge, edge, peak);
  function gap(t) {
    return origin.y + t * y - surface(origin.x + t * x, origin.z + t * z, sample);
  }
  function search(a, ga, b, gb) {
    if (Math.abs(ga) < 1e-12) return a;
    // The gap can deviate from the line between its endpoints by at most
    // this much. Skip an interval only if the entire ray stays on one side.
    const bend = (curvature * (b - a) ** 2) / 8;
    if ((ga > bend && gb > bend) || (ga < -bend && gb < -bend)) return null;
    const mid = (a + b) / 2;
    if (b - a <= precision) return mid;
    const gm = gap(mid);
    return search(a, ga, mid, gm) ?? search(mid, gm, b, gb);
  }
  const startGap = gap(0);
  const endGap = gap(end);
  if (!Number.isFinite(startGap) || !Number.isFinite(endGap)) return null;
  return search(0, startGap, end, endGap);
}

export function probeWater(px, py, { camera, view, width, height, sample }) {
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
  if (px < 0 || px >= width || py < 0 || py >= height) return null;
  const point = new Vector3((2 * px) / width - 1, 1 - (2 * py) / height, -1).unproject(camera);
  if (view === 'perspective') {
    const direction = point.clone().sub(camera.position).normalize();
    const distance = firstHit(point, direction, sample);
    if (distance === null) return null;
    point.addScaledVector(direction, distance);
  }
  if (view === 'side') point.z = 0;
  if (Math.max(Math.abs(point.x), Math.abs(point.z)) > edge + precision) return null;
  const x = MathUtils.clamp(point.x, -edge, edge);
  const z = MathUtils.clamp(point.z, -edge, edge);
  const y = surface(x, z, sample);
  return Number.isFinite(y) ? { x, y, z } : null;
}
