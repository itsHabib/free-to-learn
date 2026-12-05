import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { seal, verify } = await implementation('05');
// This fixed classroom key makes assertions repeatable.
const key = Buffer.alloc(32, 37);
const events = [{ tick: 17, kind: 'move' }, { tick: 18, kind: 'shot' }, { tick: 18, kind: 'review' }];

test('the checked record covers every decision and survives a JSON round trip', () => {
  const { entries, checkpoint } = JSON.parse(JSON.stringify(seal(key, 'final', events)));
  assert.equal(verify(key, 'final', entries, checkpoint), true);
  assert.equal(entries[1].prevHash, entries[0].hash);
  assert.equal(entries[1].matchId, 'final');
  assert.equal(entries[1].index, 1);
  assert.equal(checkpoint.count, 3);
  assert.equal(checkpoint.head, entries[2].hash);
});

test('an independent final checkpoint seals the suffix and the empty match', () => {
  const { entries, checkpoint } = seal(key, 'final', events);
  assert.equal(verify(key, 'final', entries.slice(0, -1), checkpoint), false);
  const empty = seal(key, 'empty', []);
  assert.equal(verify(key, 'empty', [], empty.checkpoint), true);
  assert.equal(verify(key, 'other', [], empty.checkpoint), false);
});

test('the match, event order, predecessor and review evidence are bound', () => {
  const { entries, checkpoint } = seal(key, 'final', events);
  const other = seal(key, 'practice', events);
  assert.notEqual(entries[0].hash, other.entries[0].hash);
  const alternatives = [
    [entries[0], other.entries[1], entries[2]],
    [entries[1], entries[0], entries[2]],
    [entries[0], { ...entries[1], prevHash: entries[2].hash }, entries[2]],
    [entries[0], { ...entries[1], event: { tick: 18, kind: 'move' } }, entries[2]],
  ];
  for (const altered of alternatives) assert.equal(verify(key, 'final', altered, checkpoint), false);
  assert.equal(verify(Buffer.alloc(32, 8), 'final', entries, checkpoint), false);
});

test('event snapshots have fixed fields and increasing or equal ticks', () => {
  const input = structuredClone(events);
  const record = seal(key, 'final', input);
  input[0].kind = 'updated';
  assert.equal(record.entries[0].event.kind, 'move');
  assert.throws(() => seal(key, 'x', events.toReversed()), TypeError);
  assert.throws(() => seal(key, 'x', [{ ...events[0], position: 5 }]), TypeError);
});
