// Rung 3: the Figure 8 commit rule (Raft §5.4.2), as an exact 5-server partition script.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cluster } from '../src/reference/cluster.mjs';
import { Subject } from './subject.mjs';
import { Node as CountCopies } from '../src/traps/rung-03-count-copies.mjs';

const FIVE = ['S1', 'S2', 'S3', 'S4', 'S5'];
const set = (to) => ({ set: 'x', to });

function campaignUntilLeader(c, id, tries = 3) {
  for (let i = 0; i < tries; i += 1) {
    if (c.campaign(id) === 'leader') return c.node(id).currentTerm;
  }
  throw new Error(`${id} could not win an election`);
}

// Paper Figure 8, steps (a)-(c). Returns the cluster with S1 leading term 4 and the
// term-2 entry at slot 2 copied onto S1, S2 and S3 (plus S4).
function figure8UpToC(NodeClass) {
  const c = new Cluster(FIVE, { Node: NodeClass, seed: 8 });
  campaignUntilLeader(c, 'S1');                     // term 1
  c.propose('S1', set(1));
  c.heartbeat('S1');                                // slot 1 committed everywhere

  campaignUntilLeader(c, 'S1');                     // (a) term 2
  c.partition(['S1', 'S2'], ['S3', 'S4', 'S5']);
  c.propose('S1', set(2));                          // slot 2, term 2 reaches only S2
  c.crash('S1');

  assert.equal(campaignUntilLeader(c, 'S5'), 3);    // (b) term 3 with S3, S4
  c.node('S5').propose(set(3));                     // slot 2, term 3: S5 crashes before sending it
  c.crash('S5');

  c.heal();                                         // (c)
  c.restart('S1');
  assert.equal(campaignUntilLeader(c, 'S1'), 4);    // votes from S2, S3, S4
  return c;
}

function finishFigure8(c) {
  c.crash('S1');                                    // (d) S1 dies before a term-4 entry spreads
  c.restart('S5');
  campaignUntilLeader(c, 'S5');                     // S5's last entry (term 3) beats term 2
  c.propose('S5', set(5));
  c.heartbeat('S5');
  return c;
}

test('step (c): the old-term entry sits on a majority', () => {
  for (const NodeClass of [Subject, CountCopies]) {
    const c = figure8UpToC(NodeClass);
    const holders = ['S1', 'S2', 'S3', 'S4'].filter((id) => c.node(id).termAt(2) === 2);
    assert.ok(holders.length >= 3, `term-2 entry on ${holders}`);
  }
});

test('correct rule: a majority of copies from an old term is not enough to commit', () => {
  const c = figure8UpToC(Subject);
  // A restarted leader forgets its commit point and relearns it only through a current-term entry.
  assert.ok(c.node('S1').commitIndex < 2, 'slot 2 (term 2) stays uncommitted under a term-4 leader');
  assert.equal(c.node('S1').state.x, undefined, 'no client was told x=2 is saved');
  finishFigure8(c);
  assert.equal(c.node('S2').entryAt(2).term, 3, 'S5 legally replaces the uncommitted entry');
  assert.deepEqual(c.violations, [], 'no server ever applied a value that was later replaced');
});

test('trap: counting copies commits slot 2, then S5 overwrites it', () => {
  const c = figure8UpToC(CountCopies);
  assert.equal(c.node('S1').commitIndex, 2, 'trap declares the term-2 entry permanent');
  assert.equal(c.node('S1').state.x, 2, 'and tells the client x=2 is saved');
  finishFigure8(c);
  assert.equal(c.node('S2').entryAt(2).cmd.to, 3, 'the "committed" x=2 is gone');
  assert.ok(c.violations.some((v) => v.includes('index 2')), c.violations.join('\n'));
});

test('correct rule: once a term-4 entry reaches a majority, slot 2 commits and S5 can never win', () => {
  const c = figure8UpToC(Subject);
  c.propose('S1', set(4));                          // slot 3, term 4 on S1..S4
  assert.equal(c.node('S1').commitIndex, 3, 'committing slot 3 commits slot 2 with it');
  c.crash('S1');
  c.restart('S5');
  for (let i = 0; i < 4; i += 1) c.campaign('S5');
  assert.notEqual(c.node('S5').role, 'leader', 'S5 lacks a committed entry, so a majority refuses it');
  assert.deepEqual(c.violations, []);
});
