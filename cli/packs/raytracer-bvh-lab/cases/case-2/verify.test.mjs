import test from "node:test";
import assert from "node:assert/strict";
import { dielectric, tracePath } from "./solution.mjs";

const v = (x, y, z) => ({ x, y, z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = a => Math.sqrt(dot(a, a));
const neg = a => v(-a.x, -a.y, -a.z);
const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const finite = a => a !== null && [a.x, a.y, a.z].every(Number.isFinite);
const rad = deg => deg * Math.PI / 180;

const IOR = 1.5, UP = v(0, 0, 1);
// Water, crown glass and diamond: three different head-on reflectances and critical angles.
const INDICES = [1.33, 1.5, 2.4];
// Outside the solid, travelling down toward a surface whose outward normal is UP.
const down = deg => v(Math.sin(rad(deg)), 0, -Math.cos(rad(deg)));
// Inside the solid, travelling up toward that same surface.
const up = deg => v(Math.sin(rad(deg)), 0, Math.cos(rad(deg)));
const headOn = ior => ((ior - 1) / (ior + 1)) ** 2;

// Oracle: the unpolarised Fresnel equations, written from the air-side angle of incidence.
function fresnel(deg, ior) {
  const cosIn = Math.cos(rad(deg)), sinOut = Math.sin(rad(deg)) / ior, cosOut = Math.sqrt(1 - sinOut * sinOut);
  const perpendicular = ((cosIn - ior * cosOut) / (cosIn + ior * cosOut)) ** 2;
  const parallel = ((ior * cosIn - cosOut) / (ior * cosIn + cosOut)) ** 2;
  return (perpendicular + parallel) / 2;
}
// Schlick's approximation stays within 0.074 of the exact curve for these indices. Either is accepted.
const FRESNEL_BAND = 0.08;

function lcg(seed) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
}

test("[INV-1] entering glass obeys Snell's law for indices 1.33, 1.5 and 2.4", () => {
  const head = dielectric(down(0), UP, IOR);
  assert.ok(close(head.reflectance, 0.04), `head-on reflectance ${head.reflectance} at index 1.5`);
  for (const ior of INDICES) {
    const straight = dielectric(down(0), UP, ior);
    assert.ok(close(straight.eta, 1 / ior));
    assert.ok(close(straight.reflectance, headOn(ior)), `index ${ior}: head-on reflectance ${straight.reflectance}`);
    assert.ok(close(straight.transmitted.x, 0) && close(straight.transmitted.z, -1));
    assert.ok(close(straight.reflected.z, 1));
    for (const deg of [10, 30, 45, 60, 80, 89]) {
      const event = dielectric(down(deg), UP, ior);
      assert.ok(close(len(event.transmitted), 1), `index ${ior}, ${deg} degrees: transmitted is not unit length`);
      assert.ok(event.transmitted.z < 0, `index ${ior}, ${deg} degrees: transmitted never enters the glass`);
      assert.ok(close(event.transmitted.x, Math.sin(rad(deg)) / ior), `index ${ior}, ${deg} degrees: Snell's law broken`);
      assert.ok(close(event.reflected.x, Math.sin(rad(deg))) && close(event.reflected.z, Math.cos(rad(deg))));
      assert.ok(event.reflectance >= headOn(ior) - 1e-12 && event.reflectance <= 1);
    }
  }
});

test("[INV-2] oblique reflectance follows the Fresnel curve for each index, from either side", () => {
  for (const ior of INDICES) {
    let previous = 0;
    for (const deg of [0, 30, 45, 60, 70, 80, 85, 88]) {
      const want = fresnel(deg, ior);
      const inward = dielectric(down(deg), UP, ior);
      assert.ok(Math.abs(inward.reflectance - want) <= FRESNEL_BAND,
        `index ${ior}, ${deg} degrees from air: reflectance ${inward.reflectance}, Fresnel gives ${want.toFixed(4)}`);
      // The same crossing travelled in reverse, from inside the solid, reflects the same fraction.
      const outward = dielectric(neg(inward.transmitted), UP, ior);
      assert.ok(Math.abs(outward.reflectance - want) <= FRESNEL_BAND,
        `index ${ior}, ${deg} degrees leaving: reflectance ${outward.reflectance}, Fresnel gives ${want.toFixed(4)}`);
      if (deg >= 60) {
        assert.ok(inward.reflectance > previous, `index ${ior}: reflectance must rise toward grazing, stalled at ${deg} degrees`);
        previous = inward.reflectance;
      }
    }
  }
});

test("[INV-3] leaving glass below the critical angle retraces the entering path with equal reflectance", () => {
  for (const ior of INDICES) {
    for (const deg of [0, 15, 40, 65, 85]) {
      const inward = dielectric(down(deg), UP, ior);
      const outward = dielectric(neg(inward.transmitted), UP, ior);
      const back = neg(down(deg));
      assert.ok(close(outward.eta, ior));
      assert.ok(finite(outward.transmitted), `index ${ior}, ${deg} degrees: no way back out`);
      assert.ok(close(outward.transmitted.x, back.x) && close(outward.transmitted.z, back.z));
      assert.ok(close(outward.reflectance, inward.reflectance), `index ${ior}, ${deg} degrees: reflectance differs by direction`);
      assert.ok(outward.reflected.z < 0, "the reflected ray stays inside the glass");
    }
  }
});

test("[INV-4] past the critical angle there is no transmitted ray and reflectance is exactly 1", () => {
  for (const ior of INDICES) {
    let trapped = 0;
    for (let deg = 1; deg < 90; deg++) {
      const event = dielectric(up(deg), UP, ior);
      const sineOutside = ior * Math.sin(rad(deg));
      assert.ok(finite(event.reflected) && close(len(event.reflected), 1));
      assert.ok(close(event.reflected.z, -Math.cos(rad(deg))), "the reflected ray stays inside the glass");
      if (sineOutside > 1) {
        trapped++;
        assert.equal(event.transmitted, null,
          `index ${ior}: ${deg} degrees inside needs sine ${sineOutside.toFixed(3)} outside, got ${JSON.stringify(event.transmitted)}`);
        assert.equal(event.reflectance, 1);
      } else {
        assert.ok(finite(event.transmitted) && close(len(event.transmitted), 1));
        assert.ok(close(event.transmitted.x, sineOutside));
        assert.ok(event.reflectance >= 0 && event.reflectance <= 1);
      }
    }
    assert.ok(trapped > 40, `index ${ior}: only ${trapped} trapped angles were exercised`);
  }
});

test("[INV-5] a light guide keeps a 60 degree ray trapped for 1,000 bounces at unit length", () => {
  let dir = up(60);
  for (let bounce = 0; bounce < 1000; bounce++) {
    const outward = dir.z > 0 ? UP : neg(UP);
    const event = dielectric(dir, outward, IOR);
    assert.equal(event.transmitted, null, `bounce ${bounce} leaked out of the guide`);
    assert.equal(event.reflectance, 1);
    dir = event.reflected;
    assert.ok(finite(dir) && close(len(dir), 1, 1e-6), `bounce ${bounce} lost its direction`);
    assert.ok(close(Math.abs(dir.z), Math.cos(rad(60)), 1e-6));
  }
});

// The cap of 64 bounces is far above what these 600 seeded paths need. A path that is still alive
// at the cap returns zero by design, so this checks the fixture's paths, not every possible path.
test("[INV-6] white furnace: 600 seeded paths through a glass cube, 64 bounces allowed, each return radiance 1", () => {
  const glass = { kind: "glass", ior: IOR };
  let sideBounces = 0;
  // Axis-aligned glass cube spanning -1..1. Reports the entry face, or the exit face when inside.
  function hitCube(r) {
    if (!finite(r.origin) || !finite(r.dir)) return null;
    let tIn = -Infinity, tOut = Infinity, axisIn = "x", axisOut = "x";
    for (const axis of ["x", "y", "z"]) {
      const o = r.origin[axis], d = r.dir[axis];
      if (d === 0) {
        if (Math.abs(o) > 1) return null;
        continue;
      }
      const a = (-1 - o) / d, b = (1 - o) / d;
      if (Math.min(a, b) > tIn) { tIn = Math.min(a, b); axisIn = axis; }
      if (Math.max(a, b) < tOut) { tOut = Math.max(a, b); axisOut = axis; }
    }
    if (tIn > tOut || tOut <= 0) return null;
    const inside = tIn <= 0;
    const t = inside ? tOut : tIn, axis = inside ? axisOut : axisIn;
    const p = v(r.origin.x + t * r.dir.x, r.origin.y + t * r.dir.y, r.origin.z + t * r.dir.z);
    const n = v(0, 0, 0);
    n[axis] = Math.sign(p[axis]);
    if (inside && axis !== "z") sideBounces++;
    return { p, n, material: glass };
  }
  const environment = dir => {
    assert.ok(finite(dir), "a path left the cube with a non-finite direction");
    return v(1, 1, 1);
  };
  const random = lcg(11);
  for (let i = 0; i < 600; i++) {
    const origin = v((random() - 0.5) * 6, (random() - 0.5) * 6, 4);
    const target = v((random() - 0.5) * 1.8, (random() - 0.5) * 1.8, 1);
    const d = v(target.x - origin.x, target.y - origin.y, target.z - origin.z);
    const dir = v(d.x / len(d), d.y / len(d), d.z / len(d));
    const radiance = tracePath({ origin, dir }, hitCube, environment, random, 64);
    for (const channel of ["x", "y", "z"]) {
      assert.ok(close(radiance[channel], 1), `path ${i}: radiance ${JSON.stringify(radiance)} in a furnace of 1`);
    }
  }
  assert.ok(sideBounces > 50, `only ${sideBounces} paths struck a side face from inside`);
});

test("[INV-7] a 2 mm pane 40 km from the origin is entered, crossed and left through its far face", () => {
  const THICKNESS = 0.002, glass = { kind: "glass", ior: IOR };
  // Each pane has a z normal. The first two sit far away sideways, the third far away along its own normal.
  for (const centre of [v(40000, 0, 0), v(-40000, 25000, 0), v(0, 0, 40000)]) {
    const bottom = centre.z, top = centre.z + THICKNESS;
    const origins = [];
    // An unbounded sheet between z = bottom and z = top. Reports the first face ahead of the ray.
    function hitPane(r) {
      origins.push(r.origin.z);
      const z = r.origin.z, dz = r.dir.z;
      if (!Number.isFinite(z) || !Number.isFinite(dz) || dz === 0) return null;
      let face;
      if (z > top) face = dz < 0 ? top : null;
      else if (z < bottom) face = dz > 0 ? bottom : null;
      else face = dz < 0 ? bottom : top;
      if (face === null) return null;
      const t = (face - z) / dz;
      const p = v(r.origin.x + t * r.dir.x, r.origin.y + t * r.dir.y, face);
      return { p, n: v(0, 0, face === top ? 1 : -1), material: glass };
    }
    for (const deg of [0, 35, 70]) {
      origins.length = 0;
      const dir = down(deg);
      const start = v(centre.x - 3 * dir.x, centre.y, top + 3 * Math.cos(rad(deg)));
      let escaped = null;
      const environment = d => { escaped = d; return v(1, 1, 1); };
      // A draw of 0.999 is above every reflectance met here, so each interface transmits.
      const radiance = tracePath({ origin: start, dir }, hitPane, environment, () => 0.999, 8);
      const where = `pane at (${centre.x}, ${centre.y}, ${centre.z}), ${deg} degrees`;
      assert.equal(origins.length, 3, `${where}: expected camera, inside and exit rays, saw origins at z = ${origins}`);
      const depth = top - origins[1];
      assert.ok(depth > 0 && depth < THICKNESS,
        `${where}: the ray spawned at the entry face starts ${depth * 1000} mm below it; the pane is 2 mm thick`);
      assert.ok(origins[2] < bottom && bottom - origins[2] < THICKNESS,
        `${where}: the ray spawned at the far face starts ${(bottom - origins[2]) * 1000} mm past it`);
      assert.ok(escaped && close(escaped.x, dir.x) && close(escaped.z, dir.z), `${where}: a flat pane must not turn the ray`);
      for (const channel of ["x", "y", "z"]) assert.ok(close(radiance[channel], 1), `${where}: radiance ${JSON.stringify(radiance)}`);
    }
  }
});
