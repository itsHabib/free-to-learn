import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const { startingMail, postLetter, presentation, route } = runInNewContext(
  readFileSync(new URL("rule.js", import.meta.url), "utf8") +
  "\n({ startingMail, postLetter, presentation, route })"
);
const initial = startingMail();
assert.equal(presentation(initial, true, true, true).flag, null);
const first = postLetter(initial);
assert.equal(initial.boxes.Lake, 4);
assert.equal(first.boxes.Lake, 5);
const second = postLetter(first);
assert.equal(second.posted, 2);
assert.equal(second.boxes[route[1]], first.boxes[route[1]] + 1);
const bare = presentation(second, true, false, false);
assert.equal(bare.animate, false);
assert.equal(bare.receipt, "");
assert.equal(bare.flag, null);
const still = presentation(second, true, false, true);
assert.equal(still.animate, false);
assert.equal(still.flag, second.last);
assert.ok(still.receipt.includes("Letter 2 went to " + second.last));
assert.equal(presentation(second, false, true, true).animate, false);
const flight = presentation(second, false, false, true);
assert.equal(flight.animate, true);
assert.equal(flight.receipt, still.receipt);
let mail = initial;
for (let i = 0; i <= route.length; i++) mail = postLetter(mail);
assert.equal(mail.last, "Lake");
assert.equal(Object.values(mail.boxes).reduce((a, b) => a + b), 12 + route.length + 1);
console.log("Checked deliveries, both motion preferences, the persistent receipt and a repeated route.");
