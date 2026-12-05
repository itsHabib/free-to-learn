import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { createCatalog } = await implementation('capability');
const make = () => createCatalog([['lab/notes', Uint8Array.of(1,0,42)], ['lab/map', Uint8Array.of(0,0)]]);

test('a grant selects exactly one resource in one catalog', () => {
  const a = make(), b = make();
  const token = a.issue('lab/notes');
  assert.deepEqual([...a.read(token,'lab/%6eotes').payload],[42]);
  for (const key of ['lab/map', '../notes', 'lab/%2e%2e/notes', '%252e', '/lab/notes', '%', 'lab//notes']) {
    assert.deepEqual(a.read(token, key), {reason:'denied'});
  }
  for (const other of [{}, null, b.issue('lab/notes')]) assert.deepEqual(a.read(other, 'lab/notes'), {reason:'denied'});
});

test('only validated publications become readable, and returned bytes are private', () => {
  assert.throws(() => createCatalog([['lab/bad', Uint8Array.of(3,0)]]));
  assert.throws(() => createCatalog([['lab/%6e', Uint8Array.of(0,0)]]));
  const source = Uint8Array.of(1,0,42);
  const a = createCatalog([['lab/notes', source]]);
  const token = a.issue('lab/notes');
  source.fill(0);
  a.read(token, 'lab/notes').payload.fill(99);
  assert.deepEqual([...a.read(token, 'lab/notes').payload],[42]);
  assert.throws(() => a.issue('lab/missing'));
});
