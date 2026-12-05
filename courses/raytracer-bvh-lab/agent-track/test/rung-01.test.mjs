import assert from 'node:assert/strict';
import { f32, neg, normalize, ray, vec } from '../../raytracer-core.js';
import { compare, close } from './compare.mjs';

const ball = { center: vec(), radius: 1 };
const face = { a: vec(-1, -1, 2), b: vec(1, -1, 2), c: vec(0, 1, 2) };
function ordinary({ intersectTriangle, intersectSphere }) {
  const front = ray(vec(), vec(0, 0, 2));
  close(intersectTriangle(front, face, 0, 2), 1);
  close(intersectTriangle(ray(vec(0, 0, 3), vec(0, 0, -1)), face, 0, 3), 1);
  assert.equal(intersectTriangle(front, face, 0, 1), null, 'far cutoff is open');
  assert.equal(intersectTriangle(ray(vec(1, 1, 0), front.dir), face, 0, 2), null);
  assert.equal(intersectTriangle(ray(vec(), vec(0, 1, 0)), face, 0, 2), null);
  close(intersectSphere(front, ball, 0, 1), 0.5, 1e-12);
  close(intersectSphere(ray(vec(1, 0, -2), vec(0, 0, 1)), ball, 0, 4), 2);
  assert.equal(intersectSphere(ray(vec(2, 0, -2), vec(0, 0, 1)), ball, 0, 4), null);
}
function boundary({ intersectSphere, spawnRay }) {
  let selfHits = 0;
  for (let i = 0; i < 1024; i++) {
    const z = (i + 0.5) / 1024, phi = i * Math.PI * (3 - Math.sqrt(5));
    const radius = Math.sqrt(1 - z * z);
    const outward = vec(radius * Math.cos(phi), radius * Math.sin(phi), z);
    const point = f32(outward);
    const shadow = spawnRay(point, outward, outward);
    if (intersectSphere(shadow, ball, 0, Infinity) !== null) selfHits++;
  }
  assert.equal(selfHits, 0, `self-shadow rays on a lit sphere: ${selfHits}/1024`);
  const p = vec(0, 0, 1);
  const inward = spawnRay(p, p, neg(p));
  assert.ok(intersectSphere(inward, ball, 0, 3) > 1.9, 'next hit is the exit');
  const blocker = { center: vec(0, 0, 1.002), radius: 0.0002 };
  const towardBlocker = spawnRay(p, p, normalize(vec(0, 0, 1)));
  assert.ok(intersectSphere(towardBlocker, blocker, 0, 1) > 0, 'a real close occluder still casts a shadow');
}
await compare('01', ordinary, boundary, /self-shadow rays/);
