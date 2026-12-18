import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const { pack, neighbor } = runInNewContext(
  readFileSync(new URL("rule.js", import.meta.url), "utf8") + "\n({ pack, neighbor })"
);
const tray = ["Cocoa", "Pistachio", "Cherry"];
const lost = pack(tray, "Pistachio", false);
assert.equal(lost.target, "tray");
assert.deepEqual([...lost.remaining], ["Cocoa", "Cherry"]);
const fixed = pack(tray, "Pistachio", true);
assert.deepEqual(fixed.remaining, lost.remaining);
assert.equal(fixed.target, neighbor === "next" ? "Cherry" : "Cocoa");
assert.equal(pack(tray, "Cherry", true).target, "Pistachio");
assert.equal(pack(tray, "Cocoa", true).target, "Pistachio");
assert.equal(pack(["Cocoa"], "Cocoa", true).target, "refill");
assert.equal(pack(["Cocoa"], "Cocoa", false).target, "refill");
assert.throws(() => pack(fixed.remaining, "Pistachio", true), /already/);
assert.equal(tray.length, 3);
console.log("Checked the same pick twice, both ends, empty tray, refill target and duplicate picks.");
