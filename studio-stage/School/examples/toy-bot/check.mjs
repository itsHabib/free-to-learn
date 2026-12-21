import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const { Portrait, model } = runInNewContext(
  ["stage.js", "rule.js", "model.js"]
    .map((name) =>
      name === "stage.js" && source("index.html").includes("../stage.js")
        ? source("../stage.js")
        : source(name),
    )
    .join("\n") + "\n;({Portrait,model:pip(0)})",
);
const { lights, ratio } = Portrait;
assert.ok(ratio > 0 && ratio < 1);
for (let power = 40; power <= 140; power += 10) {
  const lamp = lights(power, true);
  assert.equal(lights(power, false).fill, 0);
  assert.equal(lamp.power, power);
  assert.ok(Math.abs(lamp.fill / power - ratio) < 1e-9);
}
assert.equal(lights(100, true).fill, 100 * ratio);
assert.ok(
  model.points.every((p) => p.length === 10 && p.every(Number.isFinite)),
);
assert.ok(model.faces.length > 0 && model.faces.every((i) => model.points[i]));
console.log(
  "Pip · main 100 → fill",
  lights(100, true).fill,
  "· main 60 → fill",
  lights(60, true).fill,
);
