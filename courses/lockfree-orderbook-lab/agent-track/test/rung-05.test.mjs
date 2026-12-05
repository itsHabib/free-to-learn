// Rung 5: deterministic journal, replay from zero and snapshot + tail recovery.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as reference from '../src/reference/rung-05-journal-replay.mjs';
import * as trap from '../src/traps/rung-05-journal-replay.mjs';

const submit = (order) => ({ op: 'submit', order });
const PRE_SNAPSHOT = [
  submit({ id: 's1', side: 'sell', type: 'limit', price: 100, qty: 10 }),
  submit({ id: 's2', side: 'sell', type: 'limit', price: 101, qty: 10 }),
  submit({ id: 'b1', side: 'buy', type: 'limit', price: 99, qty: 5 }),
  submit({ id: 'm1', side: 'buy', type: 'market', qty: 4 }),
];
const TAIL = [
  { op: 'cancel', id: 's2' },
  submit({ id: 'b2', side: 'buy', type: 'limit', price: 100, qty: 3 }),
  submit({ id: 'x1', side: 'sell', type: 'ioc', price: 99, qty: 2 }),
];

function run(impl, commands) {
  const engine = impl.createEngine();
  for (const command of commands) engine.submit(command);
  return engine;
}

function checkReplayFromZero(impl) {
  const live = run(impl, [...PRE_SNAPSHOT, ...TAIL]);
  const replayed = impl.replayFromZero(live.journal);
  assert.equal(replayed.digest(), live.digest());
  assert.deepEqual(replayed.fills, live.fills);
  assert.deepEqual(live.journal.map((e) => e.seq), [1, 2, 3, 4, 5, 6, 7]);
}

function checkGapsAreRefused(impl) {
  const live = run(impl, PRE_SNAPSHOT);
  const holed = live.journal.filter((e) => e.seq !== 2);
  assert.throws(() => impl.replayFromZero(holed), /sequence gap/);
  const repeated = [...live.journal, live.journal[3]];
  assert.throws(() => impl.replayFromZero(repeated), /sequence gap/);
}

function checkSnapshotTailRecovery(impl) {
  const live = run(impl, PRE_SNAPSHOT);
  const snapshot = live.snapshot();
  const fillsBefore = live.fills.length;
  for (const command of TAIL) live.submit(command);
  const recovered = impl.recover(snapshot, live.journal);
  assert.equal(recovered.digest(), live.digest(), 'recovered book must equal the live book');
  assert.deepEqual(recovered.fills, live.fills.slice(fillsBefore), 'recovery must re-create only the tail fills');
}

function checkSnapshotIsIsolated(impl) {
  const live = run(impl, PRE_SNAPSHOT);
  const snapshot = live.snapshot();
  const frozen = JSON.stringify(snapshot);
  live.submit(TAIL[1]);
  assert.equal(JSON.stringify(snapshot), frozen, 'later trading must not change a snapshot');
  const atEnd = impl.recover(live.snapshot(), live.journal);
  assert.equal(atEnd.digest(), live.digest());
  assert.deepEqual(atEnd.fills, []);
}

const checks = {
  'replaying the journal from zero rebuilds the same book and fills': checkReplayFromZero,
  'replay refuses gaps and repeated sequence numbers': checkGapsAreRefused,
  'snapshot + tail recovery equals the live engine': checkSnapshotTailRecovery,
  'snapshots are independent copies': checkSnapshotIsIsolated,
};

for (const [name, check] of Object.entries(checks)) {
  test(`reference: ${name}`, () => check(reference));
}

test('trap: re-applying the event the snapshot already holds is caught', () => {
  assert.throws(() => checkSnapshotTailRecovery(trap), assert.AssertionError);
});
