// Emit a 24-bit bitmap on stdout. Send counters to stderr so the image stays usable in a pipe.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  add, cameraRay, clamp01, f32, makeCamera, mulberry32, pointAt, scale,
  sphereNormal, triangleNormal, vec
} from '../raytracer-core.js';

const samples = Number(process.argv[2] ?? 16);
if (!Number.isInteger(samples) || samples < 1 || samples > 4096)
  throw new Error('Choose a whole number of samples per pixel from 1 to 4096.');
const source = process.env.RAY_IMPLEMENTATION;
const modules = await Promise.all(['01', '02', '03', '04', '05'].map(rung => import(
  source ? pathToFileURL(resolve(source, `rung-${rung}.mjs`)) : new URL(`./src/reference/rung-${rung}.mjs`, import.meta.url)
)));
const physics = Object.assign({}, ...modules);
const floor = [];
for (let z = -6; z < 5; z++) {
  for (let x = -6; x < 6; x++) {
    const color = (x + z) % 2 ? vec(0.65, 0.58, 0.41) : vec(0.12, 0.25, 0.26);
    const material = { kind: 'diffuse', color };
    const a = vec(x, 0, z), b = vec(x, 0, z + 1), c = vec(x + 1, 0, z + 1), d = vec(x + 1, 0, z);
    floor.push({ a, b, c, material }, { a, b: c, c: d, material });
  }
}
const root = physics.build(floor);
const spheres = [
  { center: vec(0, 0.92, 0), radius: 0.92, material: { kind: 'glass', ior: 1.5 } },
  { center: vec(-1.16, 0.5, -1.05), radius: 0.5, material: { kind: 'diffuse', color: vec(0.93, 0.24, 0.12) } }
];
const stats = { boxTests: 0, triTests: 0 };
function hit(ray) {
  let far = Infinity, nearest = null;
  for (const sphere of spheres) {
    const t = physics.intersectSphere(ray, sphere, 0, far);
    if (t === null) continue;
    const p = f32(pointAt(ray, t));
    nearest = { p, n: sphereNormal(sphere, p), material: sphere.material };
    far = t;
  }
  const face = physics.traverse(root, ray, 0, far, stats, physics);
  if (!face) return nearest;
  return { p: f32(pointAt(ray, face.t)), n: triangleNormal(face.tri), material: face.tri.material };
}

function environment(dir) {
  if (dir.y > 0.35 && dir.x < -0.2 && dir.z > 0.25) return vec(3.5, 3.2, 2.9);
  return scale(vec(0.55, 0.73, 1), 0.55 + 0.4 * dir.y);
}
const camera = makeCamera({ position: vec(2.5, 1.55, 4.4), lookAt: vec(-0.2, 0.68, 0), fov: 34 });
const width = 128, height = 88;
// Each bottom-up row is padded to four bytes in a Windows bitmap.
const stride = Math.ceil(width * 3 / 4) * 4;
const bitmap = Buffer.alloc(54 + stride * height);
bitmap.write('BM');
bitmap.writeUInt32LE(bitmap.length, 2);
bitmap.writeUInt32LE(54, 10);
bitmap.writeUInt32LE(40, 14);
bitmap.writeInt32LE(width, 18);
bitmap.writeInt32LE(height, 22);
bitmap.writeUInt16LE(1, 26);
bitmap.writeUInt16LE(24, 28);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const random = mulberry32(7 + (width * y + x) * 1973);
    let sum = vec();
    for (let i = 0; i < samples; i++) {
      const ray = cameraRay(camera, x, y, width, height, random(), random());
      sum = add(sum, physics.tracePath(ray, hit, environment, random, physics));
    }
    const offset = 54 + (height - y - 1) * stride + x * 3;
    ['z', 'y', 'x'].forEach((axis, k) => {
      bitmap[offset + k] = Math.round(255 * Math.sqrt(clamp01(sum[axis] / samples)));
    });
  }
}
process.stderr.write(`${width} × ${height}, ${samples} samples/pixel, ${stats.boxTests} boxes, ${stats.triTests} exact triangle tests\n`);
process.stdout.write(bitmap);
