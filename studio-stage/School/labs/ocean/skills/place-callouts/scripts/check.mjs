import assert from 'node:assert/strict';
import { place, overlaps } from './example.mjs';
const frame = { left: 10, top: 14, width: 290, height: 220 };
const label = { width: 105, height: 32 };
for (const x of [11, 125, 290])
  for (const y of [14, 170, 232]) {
    const avoid = [
      { left: x - 24, top: y - 24, width: 48, height: 48 },
      { left: 125, top: 14, width: 175, height: 46 },
    ];
    const box = place({ x, y }, frame, label, avoid);
    assert.ok(box);
    assert.ok(box.left >= 10 && box.left + box.width <= 300);
    assert.ok(box.top >= 14 && box.top + box.height <= 234);
    assert.ok(!avoid.some((a) => overlaps(a, box)));
  }
assert.equal(place({ x: 100, y: 80 }, frame, label, [frame]), null);
console.log('The reading clears all nine positions and can request a separate row.');
