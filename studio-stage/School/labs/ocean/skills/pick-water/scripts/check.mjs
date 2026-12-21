import { strict as assert } from "node:assert";
import { pick, crossSection } from "./example.mjs";

const near = pick(crossSection());
assert.ok(Math.abs(near.distance - (1 + 16 / 22)) < 1e-10);
assert.ok(Math.abs(near.water - (30 - 10 * near.distance)) < 1e-10);
assert.equal(pick(crossSection([0, 0, 0])), null);
assert.deepEqual(pick(crossSection([0, 0, 10, 0])), { distance: 2, water: 10 });
assert.deepEqual(pick(crossSection([0, 0, 0, 0])), { distance: 3, water: 0 });
assert.deepEqual(pick(crossSection([30, 0, 0, 0])), { distance: 0, water: 30 });
assert.equal(pick(crossSection([35, 40, 30])), null);
assert.throws(() => pick(crossSection([0, NaN, 17])));
const fresh = [
  { distance: 0.1, sight: 12, water: 7 },
  { distance: 2.7, sight: 6, water: 11 },
];
assert.ok(Math.abs(pick(fresh).distance - 1.4) < 1e-12);
console.log(
  "First crossing, miss, shared point, flat water and unequal spacing passed.",
);
