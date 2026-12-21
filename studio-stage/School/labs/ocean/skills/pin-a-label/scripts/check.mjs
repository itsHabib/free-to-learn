import assert from 'node:assert/strict';
import { pin } from './example.mjs';

for (const density of [1, 2, 3]) {
  const rect = {
    left: 12,
    top: 11,
    width: 320,
    height: 250,
    bufferWidth: 320 * density,
    bufferHeight: 250 * density,
  };
  assert.deepEqual(pin({ x: -1, y: 1 }, rect), { x: 12, y: 11 });
  assert.deepEqual(pin({ x: 0, y: 0 }, rect), { x: 172, y: 136 });
  assert.deepEqual(pin({ x: 1, y: -1 }, rect), { x: 332, y: 261 });
}
assert.deepEqual(pin({ x: 0.5, y: 0.5 }, { left: 0, top: 0, width: 400, height: 200 }), {
  x: 300,
  y: 50,
});
console.log('The endpoint follows the measured point at three densities and a new size.');
