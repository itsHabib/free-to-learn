// Rung 5: snapshots with InstallSnapshot, and crash-safe persistence before every reply.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MemoryStorage, Node as Reference } from '../src/reference/raft.mjs';
import { Cluster } from '../src/reference/cluster.mjs';
import { Subject } from './subject.mjs';
import { Node as LazyPersist } from '../src/traps/rung-05-lazy-persist.mjs';

const THREE = ['A', 'B', 'C'];
const set = (to) => ({ set: 'x', to });

// A cannot reach B. A asks C for a vote in term 1; C says yes and crashes before any timer tick.
// After C restarts, B asks C for a vote in the same term 1.
function crashAfterVoting(NodeClass) {
  const c = new Cluster(THREE, { Node: NodeClass, seed: 2 });
  c.cut('A', 'B');
  assert.equal(c.campaign('A'), 'leader', 'A wins term 1 with C');
  c.crash('C');
  c.restart('C');
  c.campaign('B');
  return c;
}

test('correct rule: a restarted voter remembers its term-1 vote', () => {
  const c = crashAfterVoting(Subject);
  assert.equal(c.node('C').votedFor, 'A');
  assert.notEqual(c.node('B').role, 'leader');
  assert.deepEqual(c.violations, []);
});

test('trap: replying before the vote is durable elects two leaders in term 1', () => {
  const c = crashAfterVoting(LazyPersist);
  assert.equal(c.node('B').role, 'leader');
  assert.equal(c.node('B').currentTerm, 1);
  assert.ok(c.violations.some((v) => v.includes('both led term 1')), c.violations.join('\n'));
});

test('every vote and appended entry is on storage before its reply is sent', () => {
  const storage = new MemoryStorage();
  const n = new Subject('F', ['L', 'F'], { storage });
  n.persist = function persistThenCheck() {
    assert.equal(this.outbox.length, sentBefore, 'persisted before replying');
    Reference.prototype.persist.call(this);
  };
  let sentBefore = 0;
  n.handle({ type: 'RequestVote', from: 'L', to: 'F', term: 3, lastLogIndex: 0, lastLogTerm: 0 });
  assert.deepEqual({ term: storage.data.currentTerm, vote: storage.data.votedFor }, { term: 3, vote: 'L' });
  sentBefore = n.outbox.length;
  n.handle({ type: 'AppendEntries', from: 'L', to: 'F', term: 3, prevLogIndex: 0, prevLogTerm: 0, entries: [{ index: 1, term: 3, cmd: set(1) }], leaderCommit: 0 });
  assert.equal(storage.data.log.length, 1);
});

test('compaction keeps state, and a lagging follower catches up through InstallSnapshot', () => {
  const c = new Cluster(THREE, { Node: Subject, seed: 7 });
  c.campaign('A');
  c.cut('A', 'C');
  c.cut('B', 'C');
  for (let i = 1; i <= 6; i += 1) c.propose('A', set(i));
  c.heartbeat('A');
  assert.ok(c.node('A').compact());
  assert.equal(c.node('A').log.length, 0);
  assert.equal(c.node('A').snapshot.lastIndex, 6);
  c.heal();
  c.propose('A', set(7));
  c.heartbeat('A');
  const follower = c.node('C');
  assert.ok(c.delivered.some((m) => m.type === 'InstallSnapshot' && m.to === 'C'));
  assert.equal(follower.snapshot.lastIndex, 6);
  assert.equal(follower.state.x, 7);
  assert.equal(follower.lastIndex(), 7);
  assert.deepEqual(c.violations, []);
});

test('a crash after compaction restores state from the snapshot plus the log suffix', () => {
  const c = new Cluster(THREE, { Node: Subject, seed: 7 });
  c.campaign('A');
  for (let i = 1; i <= 4; i += 1) c.propose('A', set(i));
  c.heartbeat('A');
  c.node('B').compact();
  c.propose('A', set(5));
  c.heartbeat('A');
  c.crash('B');
  c.restart('B');
  const b = c.node('B');
  assert.equal(b.snapshot.lastIndex, 4);
  assert.equal(b.state.x, 4, 'state comes back from the snapshot');
  assert.equal(b.lastIndex(), 5, 'the unsnapshotted suffix survived on storage');
  c.heartbeat('A');
  assert.equal(b.state.x, 5);
  assert.deepEqual(c.violations, []);
});
