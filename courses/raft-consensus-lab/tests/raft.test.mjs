import test from 'node:test';
import assert from 'node:assert/strict';
import { Raft } from '../raft-engine.js';
import { createScenario } from '../scenarios.js';

const ids = ['A', 'B', 'C', 'D', 'E'];
const AB = [['A', 'B'], ['C', 'D', 'E']];
const cluster = (options = {}) => new Raft({ auto: false, ...options });

function drain(r) {
  let deliveries = 0;
  while (r.queue.length) {
    if (++deliveries > 2000) throw new Error('Message delivery did not settle');
    r.deliver(r.queue[0].id);
  }
}

function packet(r, type, from, to) {
  const found = r.queue.find(p => p.type === type && p.from === from && p.to === to);
  if (!found) throw new Error(`Missing ${type} ${from} → ${to}`);
  return found;
}

function deliver(r, type, from, to) {
  const p = packet(r, type, from, to);
  r.deliver(p.id);
  return p;
}

function elect(r, id) {
  r.campaign(id);
  drain(r);
  if (r.nodes[id].role !== 'leader') throw new Error(`${id} did not win election`);
}

function sync(r, leader) {
  r.broadcast(leader);
  drain(r);
}

function writeAndApply(r, leader, key, value) {
  const index = r.write(leader, key, value);
  drain(r);
  sync(r, leader);
  return index;
}

function liveLeaders(r) {
  return Object.values(r.nodes).filter(n => n.alive && n.role === 'leader');
}

test('a candidate needs three distinct votes and a follower refuses a same-term second candidate', () => {
  const r = cluster();
  r.campaign('A');
  r.campaign('B');
  assert.equal(r.nodes.A.votedFor, 'A');
  assert.equal(r.nodes.A.term, 1);
  assert.equal(packet(r, 'RequestVote', 'A', 'C').lastLogIndex, 0);
  deliver(r, 'RequestVote', 'A', 'C');
  assert.equal(packet(r, 'VoteReply', 'C', 'A').granted, true);
  deliver(r, 'VoteReply', 'C', 'A');
  assert.equal(r.nodes.A.role, 'candidate');
  deliver(r, 'RequestVote', 'B', 'C');
  assert.equal(packet(r, 'VoteReply', 'C', 'B').granted, false);
  assert.equal(r.nodes.C.votedFor, 'A');
  deliver(r, 'RequestVote', 'A', 'D');
  deliver(r, 'VoteReply', 'D', 'A');
  assert.equal(r.nodes.A.role, 'leader');
  drain(r);
  assert.deepEqual(liveLeaders(r).map(n => n.id), ['A']);
});

test('a crash preserves the vote already spent in this term', () => {
  const r = cluster();
  r.campaign('A');
  deliver(r, 'RequestVote', 'A', 'E');
  r.setAlive('E', false);
  r.setAlive('E', true);
  assert.equal(r.nodes.E.term, 1);
  assert.equal(r.nodes.E.votedFor, 'A');
  r.campaign('B');
  deliver(r, 'RequestVote', 'B', 'E');
  assert.equal(packet(r, 'VoteReply', 'E', 'B').granted, false);
});

test('a 2–2 split with one offline recovers under seeded timeouts; replay is deterministic', () => {
  function run(seed) {
    const r = cluster({ seed });
    r.setAlive('E', false);
    r.campaign('A');
    r.campaign('C');
    deliver(r, 'RequestVote', 'A', 'B');
    deliver(r, 'RequestVote', 'C', 'D');
    drain(r);
    const before = ['A', 'C'].map(id => r.nodes[id].role);
    r.auto = true;
    for (let i = 0; i < 600 && !liveLeaders(r).length; i++) r.step();
    return { before, winner: liveLeaders(r).map(n => [n.id, n.term]), time: r.time, events: r.events };
  }
  const first = run(17);
  assert.deepEqual(first.before, ['candidate', 'candidate']);
  assert.equal(first.winner.length, 1);
  assert.ok(first.winner[0][1] > 1);
  assert.deepEqual(run(17), first);
  const deadlines = Object.values(cluster({ seed: 42 }).nodes).map(n => n.deadline);
  assert.ok(new Set(deadlines).size > 1);
});

test('drop, delay and a partition affect packets already in flight', () => {
  const r = cluster();
  r.campaign('A');
  const held = packet(r, 'RequestVote', 'A', 'B');
  const due = held.due;
  r.delay(held.id, 8);
  assert.equal(held.due, due + 8);
  r.drop(packet(r, 'RequestVote', 'A', 'C').id);
  r.setPartition(AB);
  for (let i = 0; i < due + 7; i++) r.step();
  assert.equal(r.nodes.B.term, 0);
  assert.equal(r.nodes.C.term, 0);
  assert.equal(r.nodes.D.term, 0);
  r.step();
  assert.equal(r.nodes.B.votedFor, 'A');
  assert.equal(r.nodes.A.role, 'candidate');
  r.setPartition(null);
  r.setFaults({ dropRate: 1 });
  r.campaign('A');
  drain(r);
  assert.equal(r.nodes.C.term, 0);
  r.setFaults({ dropRate: 0, delay: 4 });
  r.campaign('A');
  assert.ok(packet(r, 'RequestVote', 'A', 'C').due >= r.time + 4);
  drain(r);
  assert.equal(r.nodes.A.role, 'leader');
});

test('client arrival at an elected leader does not make a write durable', () => {
  const r = cluster();
  elect(r, 'A');
  const prior = writeAndApply(r, 'A', 'X', 1);
  assert.equal(prior, 1);
  assert.equal(r.nodes.E.state.X, 1);
  const pending = r.write('A', 'X', 9);
  assert.equal(pending, 2);
  assert.equal(r.nodes.A.commitIndex, 1);
  r.setPartition(AB);
  drain(r);
  assert.equal(r.nodes.B.log.at(-1).command.value, 9);
  assert.equal(r.nodes.B.lastApplied, 1);
  assert.equal(r.nodes.A.state.X, 1);
  elect(r, 'C');
  assert.equal(r.nodes.C.term, 2);
  assert.deepEqual(liveLeaders(r).map(n => n.id), ['A', 'C']);
  writeAndApply(r, 'C', 'X', 5);
  assert.equal(r.nodes.E.state.X, 5);
  r.setPartition(null);
  sync(r, 'C');
  assert.equal(r.nodes.A.role, 'follower');
  assert.equal(r.nodes.A.term, 2);
  assert.deepEqual(ids.map(id => r.nodes[id].state.X), [5, 5, 5, 5, 5]);
  assert.deepEqual(ids.map(id => r.nodes[id].lastApplied), [2, 2, 2, 2, 2]);
  assert.ok(ids.every(id => r.nodes[id].log.every(e => e.command.value !== 9)));
  assert.equal(r.write('B', 'X', 99), null);
});

test('Figure 8: three disks holding a prior-term entry cannot commit it by count alone', () => {
  const r = cluster();
  elect(r, 'A');
  r.setPartition(AB);
  r.write('A', 'X', 2); // A and B retain this term-1 entry.
  drain(r);
  elect(r, 'E');
  r.setPartition([['A', 'B'], ['C', 'D'], ['E']]);
  r.write('E', 'X', 3); // A later term exists on E alone.
  drain(r);
  r.setPartition([['A', 'B', 'C', 'D'], ['E']]);
  r.setAlive('A', false);
  r.setAlive('A', true);
  r.campaign('A'); // C and D already voted for E in term 2.
  drain(r);
  elect(r, 'A');   // A is now leader in term 3.
  assert.equal(r.nodes.A.term, 3);
  assert.ok(['A', 'B', 'C'].every(id => r.nodes[id].log[0]?.term === 1));
  assert.equal(r.nodes.A.commitIndex, 0);
  assert.equal(r.nodes.A.lastApplied, 0);
  assert.equal(r.nodes.C.state.X, undefined);
  // Although E's log is short, its last entry has a *later term*.
  r.setPartition([['A', 'B'], ['C', 'D', 'E']]);
  r.setAlive('E', false);
  r.setAlive('E', true);
  r.campaign('E'); // Hears that C/D have advanced to term 3 or spent their vote.
  drain(r);
  elect(r, 'E');
  assert.ok(r.nodes.E.term > r.nodes.A.term);
  const y = writeAndApply(r, 'E', 'Y', 1);
  assert.equal(y, 2);
  assert.equal(r.nodes.E.commitIndex, 2);
  assert.equal(r.nodes.C.state.X, 3);
  r.setPartition(null);
  sync(r, 'E');
  assert.deepEqual(ids.map(id => r.nodes[id].state.X), [3, 3, 3, 3, 3]);
});

test('a newer leader backs up across a missing index and a conflicting term', () => {
  const r = cluster();
  elect(r, 'A');
  writeAndApply(r, 'A', 'X', 1);
  r.setPartition(AB);
  r.write('A', 'X', 8);
  drain(r);
  elect(r, 'C');
  writeAndApply(r, 'C', 'X', 2);
  writeAndApply(r, 'C', 'Y', 3);
  elect(r, 'D'); // Starts at the end of a three-entry log.
  r.setPartition(null);
  r.broadcast('D');
  const missingIndex = deliver(r, 'AppendEntries', 'D', 'A');
  assert.equal(missingIndex.prevLogIndex, 3);
  assert.equal(packet(r, 'AppendReply', 'A', 'D').success, false);
  assert.equal(r.nodes.A.log.at(-1).command.value, 8);
  deliver(r, 'AppendReply', 'A', 'D');
  const retry = deliver(r, 'AppendEntries', 'D', 'A');
  // A leader may jump over known conflicts or search downward one step at a time.
  assert.ok(retry.prevLogIndex < missingIndex.prevLogIndex);
  if (retry.prevLogIndex === 2) {
    assert.notEqual(retry.prevLogTerm, r.termAt('A', 2));
    assert.equal(packet(r, 'AppendReply', 'A', 'D').success, false);
  }
  drain(r);
  sync(r, 'D');
  assert.deepEqual(r.nodes.A.log, r.nodes.D.log);
  assert.deepEqual(r.nodes.A.state, { X: 2, Y: 3 });
  assert.equal(r.nodes.A.lastApplied, 3);
});

test('a delayed heartbeat from a crashed former leader cannot reset a newer term', () => {
  const r = cluster();
  elect(r, 'A');
  r.broadcast('A');
  const stale = packet(r, 'AppendEntries', 'A', 'B');
  r.setAlive('A', false);
  r.campaign('C');
  deliver(r, 'RequestVote', 'C', 'D');
  deliver(r, 'RequestVote', 'C', 'E');
  deliver(r, 'VoteReply', 'D', 'C');
  deliver(r, 'VoteReply', 'E', 'C');
  deliver(r, 'AppendEntries', 'C', 'B');
  assert.equal(r.nodes.B.term, 2);
  const before = structuredClone(r.nodes.B.log);
  r.deliver(stale.id);
  assert.equal(r.nodes.B.term, 2);
  assert.deepEqual(r.nodes.B.log, before);
  assert.equal(r.nodes.C.role, 'leader');
  r.setAlive('A', true);
  drain(r);
  sync(r, 'C');
  assert.equal(r.nodes.A.term, 2);
  assert.equal(r.nodes.A.role, 'follower');
});

test('reordered append replies preserve the strongest acknowledgment and never roll back applied state', () => {
  const r = cluster();
  elect(r, 'A');
  r.write('A', 'X', 1);
  deliver(r, 'AppendEntries', 'A', 'B');
  const oldAck = packet(r, 'AppendReply', 'B', 'A');
  assert.equal(oldAck.matchIndex, 1);
  r.write('A', 'X', 2);
  deliver(r, 'AppendEntries', 'A', 'B');
  const newAck = r.queue.find(p => p.from === 'B' && p.to === 'A' && p.matchIndex === 2);
  assert.ok(newAck);
  r.deliver(newAck.id);
  assert.equal(r.nodes.A.matchIndex.B, 2);
  r.deliver(oldAck.id);
  assert.equal(r.nodes.A.matchIndex.B, 2);
  assert.ok(r.nodes.A.nextIndex.B >= 3);
  drain(r);
  sync(r, 'A');
  assert.equal(r.nodes.B.lastApplied, 2);
  assert.equal(r.nodes.B.state.X, 2);
  r.setAlive('B', false);
  r.setAlive('B', true);
  sync(r, 'A');
  assert.deepEqual(r.nodes.B.log, r.nodes.A.log);
  assert.equal(r.nodes.B.state.X, 2);
});

test('snapshot carries the applied state and the term at the compacted boundary across a crash', () => {
  const r = cluster();
  elect(r, 'A');
  r.setAlive('E', false);
  writeAndApply(r, 'A', 'X', 1);
  writeAndApply(r, 'A', 'X', 2);
  r.compact('A');
  assert.equal(r.nodes.A.snapshot.index, 2);
  assert.equal(r.nodes.A.snapshot.term, 1);
  assert.equal(r.termAt('A', 2), 1);
  assert.equal(r.nodes.A.snapshot.state.X, 2);
  assert.equal(r.nodes.A.log.length, 0);
  assert.equal(r.lastIndex('A'), 2);
  writeAndApply(r, 'A', 'Y', 3);
  assert.equal(r.nodes.A.log[0].index, 3);
  r.setAlive('E', true);
  r.broadcast('A');
  const install = deliver(r, 'InstallSnapshot', 'A', 'E');
  assert.equal(install.term, 1);
  assert.equal(r.nodes.E.snapshot.index, 2);
  assert.equal(r.nodes.E.lastApplied, 2);
  assert.equal(r.nodes.E.state.X, 2);
  assert.equal(r.nodes.E.state.Y, undefined);
  drain(r);
  sync(r, 'A');
  assert.deepEqual(r.nodes.E.state, { X: 2, Y: 3 });
  assert.equal(r.nodes.E.log.at(-1).index, 3);
  r.setAlive('E', false);
  r.setAlive('E', true);
  sync(r, 'A');
  assert.deepEqual(r.nodes.E.snapshot, r.nodes.A.snapshot);
  assert.deepEqual(r.nodes.E.state, r.nodes.A.state);
});

test('partial compaction snapshots the requested prefix and refuses an unapplied boundary', () => {
  const r = cluster();
  elect(r, 'A');
  writeAndApply(r, 'A', 'X', 4);
  writeAndApply(r, 'A', 'X', 5);
  r.setPartition([['A'], ['B', 'C', 'D', 'E']]);
  r.write('A', 'X', 9);
  assert.equal(r.compact('A', 3), false);
  assert.equal(r.nodes.A.snapshot.index, 0);
  assert.equal(r.compact('A', 1), true);
  assert.equal(r.nodes.A.snapshot.state.X, 4);
  assert.equal(r.nodes.A.state.X, 5);
  assert.deepEqual(r.nodes.A.log.map(e => e.index), [2, 3]);
  assert.equal(r.compact('A', 1), false);
  assert.equal(r.nodes.A.commitIndex, 2);
});

test('install retains a matching suffix and a late duplicate snapshot cannot roll state back', () => {
  const r = cluster();
  elect(r, 'A');
  r.write('A', 'X', 1);
  deliver(r, 'AppendEntries', 'A', 'D');
  r.write('A', 'X', 2);
  deliver(r, 'AppendEntries', 'A', 'D');
  // D stored both entries but neither of its replies reached A.
  r.setPartition([['A', 'B', 'C', 'E'], ['D']]);
  drain(r);
  assert.equal(r.nodes.A.commitIndex, 2);
  assert.equal(r.nodes.D.commitIndex, 0);
  assert.equal(r.compact('A', 1), true);
  r.setPartition(null);
  r.broadcast('A');
  r.broadcast('A');
  deliver(r, 'InstallSnapshot', 'A', 'D');
  const late = packet(r, 'InstallSnapshot', 'A', 'D');
  assert.deepEqual(r.nodes.D.log.map(e => e.index), [2]);
  assert.equal(r.nodes.D.state.X, 1);
  deliver(r, 'SnapshotReply', 'D', 'A');
  deliver(r, 'AppendEntries', 'A', 'D');
  assert.equal(r.nodes.D.state.X, 2);
  r.deliver(late.id);
  assert.equal(r.nodes.D.lastApplied, 2);
  assert.equal(r.nodes.D.state.X, 2);
});

test('an installed boundary with a different term discards the entire conflicting suffix', () => {
  const r = cluster();
  elect(r, 'A');
  r.setPartition(AB);
  r.write('A', 'X', 8);
  r.write('A', 'Y', 9);
  drain(r);
  elect(r, 'C');
  writeAndApply(r, 'C', 'X', 3);
  r.compact('C');
  assert.equal(r.nodes.C.snapshot.index, 1);
  assert.notEqual(r.termAt('A', 1), r.nodes.C.snapshot.term);
  assert.equal(r.lastIndex('A'), 2);
  r.setPartition(null);
  r.broadcast('C');
  deliver(r, 'InstallSnapshot', 'C', 'A');
  assert.equal(r.nodes.A.log.length, 0);
  assert.equal(r.lastIndex('A'), 1);
  assert.deepEqual(r.nodes.A.state, { X: 3 });
  assert.equal(r.nodes.A.commitIndex, 1);
});

test('an election considers the term and index at the snapshot boundary', () => {
  const r = cluster();
  elect(r, 'A');
  r.setAlive('E', false);
  writeAndApply(r, 'A', 'X', 4);
  r.compact('C');
  r.setAlive('E', true);
  r.campaign('E');
  deliver(r, 'RequestVote', 'E', 'C');
  assert.equal(r.nodes.C.log.length, 0);
  assert.equal(r.lastIndex('C'), 1);
  assert.equal(packet(r, 'VoteReply', 'C', 'E').granted, false);
  drain(r);
  assert.equal(r.nodes.E.role, 'candidate');
  r.campaign('C');
  const solicitation = packet(r, 'RequestVote', 'C', 'B');
  assert.equal(solicitation.lastLogTerm, 1);
  assert.equal(solicitation.lastLogIndex, 1);
  drain(r);
  assert.equal(r.nodes.C.role, 'leader');
});

test('a joint decision needs a majority in each set of voters', () => {
  const cfg = { old: ['A', 'B', 'C'], new: ['C', 'D', 'E'] };
  const r = cluster();
  assert.equal(r.hasQuorum(['A', 'B', 'C'], cfg), false);
  assert.equal(r.hasQuorum(['C', 'D', 'E'], cfg), false);
  assert.equal(r.hasQuorum(['B', 'C', 'D'], cfg), true);
  assert.equal(r.hasQuorum(['A', 'A', 'D', 'D'], cfg), false);
});

for (const [description, groups] of [
  ['old voters alone', [['A', 'B', 'C'], ['D', 'E']]],
  ['new voters alone', [['A', 'B'], ['C', 'D', 'E']]],
]) {
  test(`membership transition stalls with ${description}, then commits once both sets acknowledge`, () => {
    const r = cluster({ members: ['A', 'B', 'C'] });
    elect(r, 'C');
    writeAndApply(r, 'C', 'X', 4);
    r.setPartition(groups);
    r.beginJoint('C', ['C', 'D', 'E']);
    drain(r);
    assert.equal(r.nodes.C.commitIndex, 1);
    assert.deepEqual(r.nodes.C.config.new, ['C', 'D', 'E']);
    r.setPartition(null);
    sync(r, 'C');
    assert.equal(r.nodes.C.commitIndex, 2);
    r.finalizeJoint('C');
    drain(r);
    sync(r, 'C');
    assert.equal(r.nodes.C.commitIndex, 3);
    assert.deepEqual(r.nodes.C.config.old, ['C', 'D', 'E']);
    assert.equal(r.nodes.C.config.new, null);
    r.setAlive('D', false);
    r.setAlive('E', false);
    r.write('C', 'X', 6);
    drain(r);
    assert.equal(r.nodes.C.commitIndex, 3);
    assert.equal(r.nodes.C.state.X, 4);
    r.setAlive('D', true);
    sync(r, 'C');
    sync(r, 'C');
    assert.equal(r.nodes.C.commitIndex, 4);
    assert.equal(r.nodes.D.state.X, 6);
  });
}

test('a leader outside the new voting set steps down when the final configuration commits', () => {
  const r = cluster({ members: ['A', 'B', 'C'] });
  elect(r, 'A');
  assert.equal(r.beginJoint('A', ['C', 'D', 'E']), 1);
  assert.equal(r.finalizeJoint('A'), null);
  drain(r);
  sync(r, 'A');
  assert.equal(r.nodes.A.commitIndex, 1);
  assert.equal(r.finalizeJoint('A'), 2);
  drain(r);
  assert.equal(r.nodes.A.role, 'follower');
  assert.equal(r.campaign('A'), false);
  assert.equal(r.write('A', 'X', 2), null);
  elect(r, 'E');
  writeAndApply(r, 'E', 'X', 3);
  assert.equal(r.nodes.C.state.X, 3);
});

function runTransfer() {
  const challenge = createScenario(9);
  for (const step of challenge.steps) step.run(challenge.engine);
  return challenge;
}

test('the transfer trace fails its goal unaided and verifies a repaired cluster using applied data', () => {
  const attempt = runTransfer();
  const repeat = runTransfer();
  assert.equal(attempt.verify(attempt.engine), false);
  assert.deepEqual(attempt.engine.nodes, repeat.engine.nodes);
  attempt.repair(attempt.engine);
  assert.equal(attempt.verify(attempt.engine), true);
  assert.equal(repeat.verify(repeat.engine), false);
  assert.ok(ids.every(id => attempt.engine.nodes[id].alive));
  assert.ok(ids.every(id => attempt.engine.nodes[id].state.X === 4));
  assert.ok(ids.every(id => attempt.engine.nodes[id].state.Y === 1));
});

for (let id = 1; id <= 8; id++) {
  test(`lesson ${id} has a runnable trace and a repair that changes the checked cluster outcome`, () => {
    const scenario = createScenario(id);
    assert.equal(scenario.verify(scenario.engine), false);
    for (const frame of scenario.steps) frame.run(scenario.engine);
    assert.equal(scenario.verify(scenario.engine), false);
    scenario.repair(scenario.engine);
    assert.equal(scenario.verify(scenario.engine), true);
  });
}

test('the transfer can be repaired using individual network and node controls', () => {
  const challenge = runTransfer();
  const r = challenge.engine;
  assert.equal(r.nodes.C.alive, false);
  assert.equal(r.nodes.B.log.at(-1).command.value, 7);
  assert.equal(r.nodes.B.state.X, 4);
  assert.equal(r.nodes.D.state.X, undefined);
  r.setAlive('C', true);
  r.campaign('D');
  drain(r);
  assert.equal(r.nodes.D.role, 'candidate');
  r.campaign('C');
  drain(r);
  if (r.nodes.C.role !== 'leader') elect(r, 'C');
  writeAndApply(r, 'C', 'Y', 1);
  assert.equal(r.nodes.D.state.X, 4);
  assert.equal(r.nodes.E.state.Y, 1);
  assert.equal(challenge.verify(r), false);
  r.setPartition(null);
  sync(r, 'C');
  assert.equal(challenge.verify(r), true);
  assert.ok(ids.every(id => r.nodes[id].log.every(e => e.command.value !== 7)));
});

test('the transfer rejects a cluster that reaches the right values only after healing early', () => {
  const challenge = runTransfer();
  const r = challenge.engine;
  r.setAlive('C', true);
  r.campaign('C');
  drain(r);
  if (r.nodes.C.role !== 'leader') elect(r, 'C');
  r.setPartition(null);
  writeAndApply(r, 'C', 'Y', 1);
  sync(r, 'C');
  assert.ok(ids.every(id => r.nodes[id].state.X === 4 && r.nodes[id].state.Y === 1));
  assert.equal(challenge.verify(r), false);
});

test('the two Figure 8 lesson branches produce different committed histories from the same starting trace', () => {
  const safe = createScenario(5);
  const competing = createScenario(5);
  for (const scenario of [safe, competing]) {
    for (const frame of scenario.steps) frame.run(scenario.engine);
  }
  assert.deepEqual(safe.engine.nodes, competing.engine.nodes);
  safe.repair(safe.engine);
  competing.alternate(competing.engine);
  assert.equal(safe.engine.nodes.A.state.X, 2);
  assert.equal(safe.engine.nodes.A.state.Y, 4);
  assert.equal(competing.engine.nodes.E.role, 'leader');
  assert.equal(competing.engine.nodes.E.term, 5);
  assert.ok(ids.every(id => competing.engine.nodes[id].state.X === 8));
  assert.ok(ids.every(id => competing.engine.nodes[id].state.Y === 5));
});
