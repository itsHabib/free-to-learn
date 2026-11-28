import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Use the GPU created in the setup step.
const gpu = new URL('../../gpu/shader.mjs', import.meta.url);
const { assemble, runLane } = await import(gpu);

const card = new URL('./card.asm', import.meta.url);
const program = assemble(readFileSync(card, 'utf8'));

// The lamp points along +x. The x component of the card's unit normal
// therefore gives its light reading directly.
const cases = [
  [0, 178],
  [0.5, 178],
  [0.72, 178],
  [0.78, 255],
  [1, 255],
];

for (const [input, expected] of cases) {
  const reading = Math.fround(input);
  const name = `input ${input}, GPU ${reading}, expect ${expected}`;
  test(name, () => {
    assert.ok(input >= 0 && input <= 1, 'use a reading from 0 to 1');
    const normal = [reading, Math.sqrt(1 - reading * reading), 0];
    const attrs = [1, 1, 1, 0, 0, ...normal];
    const { out } = runLane(program, attrs, {});
    const rgb = out.map(value => Math.round(value * 255));
    assert.deepEqual(rgb, [expected, expected, expected]);
  });
}
