import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const renderer = source("index.html").includes("../stage.js")
  ? "../stage.js"
  : "stage.js";
const { Orbit, Stage, model } = runInNewContext(
  [renderer, "rule.js", "model.js"].map(source).join("\n") +
    "\n;({Orbit,Stage,model:velvet()})",
);
const { view, startX } = Orbit;
const { camera, dot } = Stage;
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-9);
const gap = (degrees, x, fixed) => {
  const c = camera(view(degrees, x, fixed));
  const v = [c.eye[0] - x, c.eye[1], c.eye[2]];
  return (
    (((50 * 996) / 1440) * c.lens * Math.abs(dot(c.right, v))) / dot(c.back, v)
  );
};
for (const x of [0, 0.25, 1, 1.5, startX]) {
  near(gap(0, x, false), 0);
  near(view(180, x, false).target[0], -x);
  for (let a = -180; a <= 180; a += 15) {
    const shot = view(a, x, true);
    near(shot.target[0], x);
    near(shot.target[2], 0);
    near(gap(a, x, true), 0);
    near(Math.hypot(shot.eye[0] - x, shot.eye[2]), 8.3);
  }
}
assert.equal(gap(180, 1, false).toFixed(1), "29.0");
assert.equal(gap(180, 1.5, false).toFixed(1), "43.4");
assert.ok(
  model.points.every((p) => p.length === 10 && p.every(Number.isFinite)),
);
assert.ok(model.faces.length > 0 && model.faces.every((i) => model.points[i]));
console.log(
  "Music box · 180° on room",
  gap(180, startX, false).toFixed(1) + "%, on axle 0.0%",
);
