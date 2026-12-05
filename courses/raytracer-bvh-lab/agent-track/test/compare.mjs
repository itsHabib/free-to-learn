import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function compare(rung, ordinary, boundary, reason) {
  const reference = await import(`../src/reference/rung-${rung}.mjs`);
  const trap = await import(`../src/traps/rung-${rung}.mjs`);
  test(`rung ${rung}: worked implementation meets the contract`, () => {
    ordinary(reference);
    boundary(reference);
  });
  test(`rung ${rung}: the flawed implementation passes ordinary cases but fails the boundary`, () => {
    ordinary(trap);
    assert.throws(() => boundary(trap), error => error instanceof assert.AssertionError && reason.test(error.message));
  });
  if (process.env.RAY_IMPLEMENTATION) {
    const file = pathToFileURL(resolve(process.env.RAY_IMPLEMENTATION, `rung-${rung}.mjs`));
    test(`rung ${rung}: your implementation`, async () => {
      const candidate = await import(file);
      ordinary(candidate);
      boundary(candidate);
    });
  }
}

export function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `expected ${expected} ± ${tolerance}, got ${actual}`);
}
