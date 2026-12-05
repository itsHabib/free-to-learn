// Rung 4: linearizable ReadIndex reads and leadership transfer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cluster } from '../src/reference/cluster.mjs';
import { Subject } from './subject.mjs';
import { Node as LeaderLocalRead } from '../src/traps/rung-04-leader-local-read.mjs';

const FIVE = ['S1', 'S2', 'S3', 'S4', 'S5'];
const set = (to) => ({ set: 'x', to });

// S1 leads with x=1. A partition cuts S1 off (both directions, or only its inbound links).
// The majority elects S2, which commits x=2. Only then does a client read x from S1.
function readFromDeposedLeader(NodeClass, cutLinks) {
  const c = new Cluster(FIVE, { Node: NodeClass, seed: 4 });
  c.campaign('S1');
  c.propose('S1', set(1));
  c.heartbeat('S1');
  cutLinks(c);
  assert.equal(c.campaign('S2'), 'leader');
  c.propose('S2', set(2));
  c.heartbeat('S2');
  assert.equal(c.node('S2').state.x, 2, 'x=2 is committed before the read starts');
  const s1 = c.node('S1');
  assert.equal(s1.role, 'leader', 'S1 still believes it leads');
  const readId = s1.read('x');
  c.deliver();
  return { c, read: s1.reads.get(readId) };
}

const symmetric = (c) => c.partition(['S1'], ['S2', 'S3', 'S4', 'S5']);
const inboundOnly = (c) => { for (const p of ['S2', 'S3', 'S4', 'S5']) c.cutOneWay(p, 'S1'); };

for (const [name, cutLinks] of [['symmetric', symmetric], ['asymmetric (S1 can send, cannot hear)', inboundOnly]]) {
  test(`correct rule: ${name} partition never returns the stale x=1`, () => {
    const { read } = readFromDeposedLeader(Subject, cutLinks);
    assert.equal(read.status, 'pending', 'no majority confirmed S1 after the read arrived');
    assert.equal(read.value, undefined);
  });

  test(`trap: ${name} partition serves x=1 after x=2 committed`, () => {
    const { read } = readFromDeposedLeader(LeaderLocalRead, cutLinks);
    assert.equal(read.status, 'ok');
    assert.equal(read.value, 1, 'stale read: linearizability violated');
  });
}

test('correct rule: when the partition heals, the pending read fails and S1 steps down', () => {
  const { c, read } = readFromDeposedLeader(Subject, symmetric);
  c.heal();
  c.heartbeat('S1');
  assert.equal(read.status, 'failed');
  assert.equal(c.node('S1').role, 'follower');
  const retry = c.node('S2').read('x');
  c.deliver();
  assert.deepEqual({ ...c.node('S2').reads.get(retry), acks: undefined }, { status: 'ok', key: 'x', readIndex: 2, value: 2, acks: undefined });
});

test('a fresh leader refuses reads until an entry from its own term commits', () => {
  const c = new Cluster(FIVE, { Node: Subject, seed: 6 });
  c.campaign('S1');
  c.propose('S1', set(1));
  c.campaign('S3');
  const early = c.node('S3').read('x');
  assert.equal(c.node('S3').reads.get(early).status, 'retry');
  c.propose('S3', { noop: true });
  const later = c.node('S3').read('x');
  c.deliver();
  assert.equal(c.node('S3').reads.get(later).value, 1);
});

test('leadership transfer hands over to an up-to-date follower without losing writes', () => {
  const c = new Cluster(FIVE, { Node: Subject, seed: 9 });
  c.campaign('S1');
  c.cut('S1', 'S4');
  c.propose('S1', set(7));
  c.heal();
  assert.equal(c.node('S1').propose(set(8)) !== null, true);
  assert.ok(c.node('S1').transferLeadership('S4'));
  assert.equal(c.node('S1').propose(set(9)), null, 'no new writes while handing over');
  c.deliver();
  assert.equal(c.node('S4').role, 'leader');
  assert.equal(c.node('S1').role, 'follower');
  assert.deepEqual(c.node('S4').log.map((e) => e.cmd.to), [7, 8]);
  assert.deepEqual(c.violations, []);
});
