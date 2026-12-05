import assert from 'node:assert/strict';
import test from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function checkRung(id, cases, traps) {
  const source = new URL('../src/', import.meta.url);
  const file = 'rung-' + id + '.mjs';
  const reference = await import(new URL('reference/' + file, source));
  const trap = await import(new URL('traps/' + file, source));
  for (const [name, check] of Object.entries(cases)) {
    test('reference | ' + name, () => check(reference));
  }
  for (const [trapCase, message] of Object.entries(traps)) {
    test('trap | ' + trapCase, () => {
      assert.throws(() => cases[trapCase](trap), error =>
        error instanceof assert.AssertionError && error.message.includes(message)
      );
    });
  }
  if (process.env.QUIC_WORK) {
    const learner = await import(pathToFileURL(resolve(process.env.QUIC_WORK, file)));
    for (const [name, check] of Object.entries(cases)) {
      test('your model | ' + name, () => check(learner));
    }
  }
}
