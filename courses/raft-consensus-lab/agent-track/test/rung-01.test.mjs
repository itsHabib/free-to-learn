// Rung 1: deterministic network, terms, votes and randomized election timers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cluster } from '../src/reference/cluster.mjs';
import { Subject } from './subject.mjs';
import { Node as StickyVote } from '../src/traps/rung-01-sticky-vote.mjs';
import { Node as LengthFirst } from '../src/traps/rung-01-length-first.mjs';

const THREE = ['A', 'B', 'C'];
const FIVE = ['S1', 'S2', 'S3', 'S4', 'S5'];

test('identical timers gridlock forever; jittered timers elect exactly one leader', () => {
  const lockstep = new Cluster(THREE, { Node: Subject, jitter: false });
  lockstep.tick(300);
  assert.equal(lockstep.leaders().length, 0, 'lockstep timers should split every vote');
  assert.ok(lockstep.node('A').currentTerm >= 10, 'servers keep starting new terms');

  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const jittered = new Cluster(THREE, { Node: Subject, seed });
    jittered.tick(300);
    assert.equal(jittered.leaders().length, 1, `seed ${seed} should settle on one leader`);
    assert.deepEqual(jittered.violations, []);
  }
});

test('a vote is granted at most once per term', () => {
  const voter = new Subject('C', THREE);
  voter.handle({ type: 'RequestVote', from: 'A', to: 'C', term: 1, lastLogIndex: 0, lastLogTerm: 0 });
  voter.handle({ type: 'RequestVote', from: 'B', to: 'C', term: 1, lastLogIndex: 0, lastLogTerm: 0 });
  assert.deepEqual(voter.outbox.map((m) => m.granted), [true, false]);
});

// Every follower voted for A in term 1, then A dies. The next term must free their votes.
function electAfterLeaderDies(NodeClass) {
  const cluster = new Cluster(THREE, { Node: NodeClass, seed: 11 });
  assert.equal(cluster.campaign('A'), 'leader');
  cluster.crash('A');
  cluster.tick(400);
  return cluster;
}

test('correct rule: stepping up to a higher term clears the old vote', () => {
  const cluster = electAfterLeaderDies(Subject);
  assert.equal(cluster.leaders().length, 1);
  assert.notEqual(cluster.leaders()[0].id, 'A');
});

test('trap: keeping votedFor across terms gridlocks the surviving majority', () => {
  const cluster = electAfterLeaderDies(StickyVote);
  assert.equal(cluster.leaders().length, 0, 'the sticky-vote trap should never elect a new leader');
  assert.ok(cluster.node('B').currentTerm > 5, 'terms climb while no vote is ever free');
});

function logOf(terms) {
  return terms.map((term, i) => ({ index: i + 1, term, cmd: { set: 'x', to: i + 1 } }));
}

function voteOn(NodeClass, voterTerms, candidate) {
  const voter = new NodeClass('V', ['V', 'C']);
  voter.log = logOf(voterTerms);
  voter.handle({ type: 'RequestVote', from: 'C', to: 'V', term: 9, ...candidate });
  return voter.outbox[0].granted;
}

test('§5.4.1: last-entry term outranks log length', () => {
  const equalLengthOlderTerm = { lastLogIndex: 2, lastLogTerm: 2 };
  const longerOlderTerm = { lastLogIndex: 3, lastLogTerm: 1 };
  const shorterNewerTerm = { lastLogIndex: 1, lastLogTerm: 4 };
  assert.equal(voteOn(Subject, [1, 3], equalLengthOlderTerm), false);
  assert.equal(voteOn(Subject, [1, 3], longerOlderTerm), false);
  assert.equal(voteOn(Subject, [1, 3], shorterNewerTerm), true);
  assert.equal(voteOn(LengthFirst, [1, 3], equalLengthOlderTerm), true, 'trap grants the stale candidate');
  assert.equal(voteOn(LengthFirst, [1, 3], longerOlderTerm), true, 'trap grants the longer stale log');
});

// S2 holds an old-term entry at slot 2; S3/S4/S5 committed a newer one there.
// If S2 can win with an equal-length but older log, it overwrites a committed write.
function staleCandidateRace(NodeClass) {
  const c = new Cluster(FIVE, { Node: NodeClass, seed: 3 });
  c.campaign('S1');
  c.propose('S1', { set: 'x', to: 1 });
  c.heartbeat('S1');
  c.partition(['S1', 'S2'], ['S3', 'S4', 'S5']);
  c.propose('S1', { set: 'x', to: 2 });
  c.crash('S1');
  c.campaign('S3');
  c.propose('S3', { set: 'x', to: 3 });
  c.heartbeat('S3');
  c.crash('S3');
  c.heal();
  let role = c.campaign('S2');
  if (role !== 'leader') role = c.campaign('S2'); // first try lands in term 2, where S4/S5 already voted
  if (role === 'leader') {
    c.propose('S2', { set: 'x', to: 9 });
    c.heartbeat('S2');
  }
  return { c, role };
}

test('correct rule: an equal-length log from an older term cannot win', () => {
  const { c, role } = staleCandidateRace(Subject);
  assert.notEqual(role, 'leader');
  assert.deepEqual(c.violations, []);
  assert.equal(c.node('S4').entryAt(2).cmd.to, 3, 'committed write survives');
});

test('trap: length-first voting elects S2 and overwrites a committed write', () => {
  const { c, role } = staleCandidateRace(LengthFirst);
  assert.equal(role, 'leader');
  assert.equal(c.node('S4').entryAt(2).cmd.to, 2, 'committed x=3 was replaced');
  assert.ok(c.violations.some((v) => v.startsWith('state machine safety')), c.violations.join('\n'));
});
