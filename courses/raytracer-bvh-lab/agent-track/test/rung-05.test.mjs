import assert from 'node:assert/strict';
import { dot, length, mulberry32, normalize, ray, vec } from '../../raytracer-core.js';
import { spawnRay } from '../src/reference/rung-01.mjs';
import { compare, close } from './compare.mjs';

const up = vec(0, 1, 0), white = () => vec(1, 1, 1);
function ordinary(api) {
  const straight = api.dielectric(vec(0, -1, 0), up, 1.5);
  close(straight.reflectance, 0.04);
  close(straight.transmitted.y, -1);
  const grazing = api.dielectric(normalize(vec(1, -0.005, 0)), up, 1.5);
  assert.ok(grazing.reflectance > 0.95);
  const entry = api.dielectric(vec(0.6, -0.8, 0), up, 1.5);
  close(entry.transmitted.x, 0.4);
  close(length(entry.transmitted), 1);

  const normal = normalize(vec(2, 3, -5)), random = mulberry32(311);
  let mean = 0;
  for (let i = 0; i < 4096; i++) {
    const { dir, pdf } = api.sampleCosine(normal, random(), random());
    const cosine = dot(dir, normal);
    assert.ok(cosine >= 0 && pdf > 0);
    close(length(dir), 1);
    close(pdf, cosine / Math.PI);
    mean += cosine;
  }
  close(mean / 4096, 2 / 3, 0.015);

  const line = ray(up, vec(0, -1, 0)), color = vec(0.2, 0.4, 0.8);
  const plane = r => r.dir.y < 0 ? { p: vec(), n: up, material: { kind: 'diffuse', color } } : null;
  const physics = { ...api, spawnRay };
  const returned = api.tracePath(line, plane, white, random, physics, 1);
  for (const key of ['x', 'y', 'z']) close(returned[key], color[key]);
  assert.deepEqual(api.tracePath(line, plane, white, random, physics, 0), vec());
  const glass = { p: vec(), n: up, material: { kind: 'glass', ior: 1.5 } };
  const reflected = api.tracePath(line, r => r === line ? glass : null, white, () => 0, physics, 1);
  close(reflected.x, 1);
  const refracted = api.tracePath(line, r => r === line ? glass : null, white, () => 0.99, physics, 1);
  close(refracted.x, (1 / 1.5) ** 2);
}
function boundary(api) {
  const highAngle = api.dielectric(vec(0.8, 0.6, 0), up, 1.5);
  assert.equal(highAngle.transmitted, null, 'an internal ray beyond the critical angle stays inside');
  close(highAngle.reflectance, 1);
  close(highAngle.reflected.y, -0.6);
  const exit = api.dielectric(vec(0.4, Math.sqrt(0.84), 0), up, 1.5);
  close(exit.transmitted.x, 0.6);
  close(exit.transmitted.y, 0.8);
  close(exit.eta, 1.5);

  // Trace both faces of a glass plate. Two transmitted solid-angle factors cancel.
  const line = ray(vec(0, 2, 0), vec(0, -1, 0));
  const material = { kind: 'glass', ior: 1.5 };
  let faces = 0;
  function plate(r) {
    if (r.origin.y < 0) return null;
    faces++;
    if (r.origin.y >= 1) return { p: up, n: up, material };
    return { p: vec(), n: vec(0, -1, 0), material };
  }
  const color = api.tracePath(line, plate, white, () => 0.99, { ...api, spawnRay }, 2);
  assert.equal(faces, 2, 'camera ray crosses both faces');
  for (const key of ['x', 'y', 'z']) close(color[key], 1);
}
await compare('05', ordinary, boundary, /beyond the critical angle/);
