// Rung 2: log replication, the prevLogIndex/prevLogTerm check and fast conflict backtracking.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cluster } from '../src/reference/cluster.mjs';
import { Subject } from './subject.mjs';
import { Node as BlindTruncate } from '../src/traps/rung-02-blind-truncate.mjs';

const entry = (index, term, to) => ({ index, term, cmd: { set: 'x', to } });

function appendEntries(prevLogIndex, prevLogTerm, entries, leaderCommit) {
  return { type: 'AppendEntries', from: 'L', to: 'F', term: 1, prevLogIndex, prevLogTerm, entries, leaderCommit };
}

// The leader sent two packets: [2] and later [2, 3] with commit 3. The network delivers them reversed.
function reorderedDuplicate(NodeClass) {
  const follower = new NodeClass('F', ['L', 'F', 'G']);
  follower.handle(appendEntries(0, 0, [entry(1, 1, 10)], 1));
  follower.handle(appendEntries(1, 1, [entry(2, 1, 20), entry(3, 1, 30)], 3));
  follower.handle(appendEntries(1, 1, [entry(2, 1, 20)], 1));
  return follower;
}

test('correct rule: a stale duplicate that matches a prefix changes nothing', () => {
  const f = reorderedDuplicate(Subject);
  assert.equal(f.lastIndex(), 3);
  assert.equal(f.commitIndex, 3);
  assert.ok(f.lastIndex() >= f.commitIndex, 'every committed entry is still in the log');
  assert.equal(f.outbox.at(-1).matchIndex, 2, 'reply covers only what this packet proved');
});

test('trap: blind truncation erases a committed suffix entry', () => {
  const f = reorderedDuplicate(BlindTruncate);
  assert.equal(f.commitIndex, 3);
  assert.equal(f.lastIndex(), 2, 'entry 3 was committed and is now gone');
  assert.equal(f.entryAt(3), undefined);
});

test('a real conflict still truncates from the first mismatching slot', () => {
  const f = new Subject('F', ['L', 'F']);
  f.log = [entry(1, 1, 1), entry(2, 2, 2), entry(3, 2, 3)];
  f.handle({ ...appendEntries(1, 1, [entry(2, 3, 7)], 0), term: 3 });
  assert.deepEqual(f.log.map((e) => e.term), [1, 3]);
});

test('a missing predecessor is rejected with a hint, never patched over', () => {
  const f = new Subject('F', ['L', 'F']);
  f.log = [entry(1, 1, 1)];
  f.handle(appendEntries(4, 1, [entry(5, 1, 5)], 0));
  const reply = f.outbox.at(-1);
  assert.equal(reply.success, false);
  assert.equal(reply.conflictIndex, 2);
  assert.equal(f.lastIndex(), 1);
});

// A follower that missed 20 entries and holds 6 divergent ones from a dead term catches up
// in a handful of round trips, not one per slot.
test('fast backtracking converges in a few round trips', () => {
  const c = new Cluster(['S1', 'S2', 'S3'], { seed: 5 });
  c.campaign('S2'); // term 1: S2 leads briefly, then loses the next election
  const s3 = c.node('S3');
  for (let i = 1; i <= 6; i += 1) s3.log.push(entry(i, 1, -i)); // term-1 writes nobody else kept
  c.cut('S1', 'S3');
  c.cut('S2', 'S3');
  assert.equal(c.campaign('S1'), 'leader');
  for (let i = 0; i < 20; i += 1) c.propose('S1', { set: 'x', to: i });
  c.heal();
  const before = c.delivered.length;
  c.heartbeat('S1');
  const appends = c.delivered.slice(before).filter((m) => m.type === 'AppendEntries' && m.to === 'S3');
  assert.ok(appends.length <= 4, `took ${appends.length} AppendEntries`);
  assert.deepEqual(s3.log.map((e) => e.cmd), c.node('S1').log.map((e) => e.cmd));
});
