import assert from 'node:assert/strict';
import test from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function checkRung(rung, invariant, check) {
  const learner = process.env.TTD_IMPL;
  const entry = learner ? pathToFileURL(resolve(learner)) : new URL('../src/reference/index.mjs', import.meta.url);
  const subject = await import(entry);
  test(`rung ${rung} · ${learner || 'worked engine'} · ${invariant}`, () => check(subject));
  if (learner) return;
  const trap = await import(`../src/traps/rung-${rung}-llm-bug.mjs`);
  test(`rung ${rung} · planted bug fails the named contract`, () => {
    assert.throws(() => check(trap), error =>
      error.code === 'ERR_ASSERTION' && error.message.includes(invariant));
  });
}
