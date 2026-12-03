import { Raft } from './raft-engine.js';

const AB_CDE = [['A', 'B'], ['C', 'D', 'E']];
const ABC_DE = [['A', 'B', 'C'], ['D', 'E']];
const newCluster = options => new Raft({ auto: false, ...options });
const frame = (label, run) => ({ label, run });
const applied = (r, ids, key, value) => ids.every(id => r.nodes[id].state[key] === value);
const winner = r => Object.values(r.nodes).find(n => n.alive && n.role === 'leader');
const all = (r, key, value) => applied(r, r.ids, key, value);

// Finite guided schedules. Learners can run a different schedule in the fault lab.
function settle(r) {
  const end = r.time + 200;
  while (r.queue.length && r.time < end) r.step();
}

function select(r, type, from, to) {
  return r.queue.find(p => p.type === type && p.from === from && p.to === to);
}

function deliver(r, type, from, to) {
  const packet = select(r, type, from, to);
  if (packet) r.deliver(packet.id);
}

function elect(r, id) {
  r.campaign(id);
  settle(r);
}

function write(r, id, key, value) {
  r.write(id, key, value);
  settle(r);
}

function broadcast(r, id) {
  r.broadcast(id);
  settle(r);
}

function baseline(leader = 'A') {
  const r = newCluster();
  elect(r, leader);
  write(r, leader, 'X', 1);
  return r;
}

function converge(r, leader) {
  r.setPartition(null);
  broadcast(r, leader);
}

function splitWrite() {
  const engine = baseline();
  return {
    engine,
    steps: [
      frame('The client sends WRITE X=9 to A.', r => { r.write('A', 'X', 9); }),
      frame('Cut the links before three machines store 9.', r => { r.setPartition(AB_CDE); settle(r); }),
      frame('C asks for votes. Only D and E can hear it.', r => { r.campaign('C'); }),
      frame('Count the votes that reached C.', r => { settle(r); }),
      frame('A client sends WRITE X=6 to C.', r => { write(r, 'C', 'X', 6); }),
      frame('Reconnect both sides. C sends its history.', r => { r.setPartition(null); r.broadcast('C'); }),
      frame('Deliver the replies and inspect slot 2.', r => { settle(r); })
    ],
    repairLabel: 'Retry WRITE X=9 through C',
    repair(r) { write(r, 'C', 'X', 9); },
    verify: r => all(r, 'X', 9) && r.nodes.C.lastApplied >= 3
  };
}

function splitVote() {
  const engine = newCluster({ seed: 7 });
  engine.setAlive('E', false);
  return {
    engine,
    steps: [
      frame('A and B start the same election round.', r => { r.campaign('A'); r.campaign('B'); }),
      frame('C hears A first. D hears B first.', r => {
        deliver(r, 'RequestVote', 'A', 'C');
        deliver(r, 'RequestVote', 'B', 'D');
        settle(r);
      }),
      frame('Advance to the first new timeout.', r => {
        r.auto = true;
        const end = Math.min(...Object.values(r.nodes).filter(n => n.alive).map(n => n.deadline));
        while (r.time < end) r.step();
      }),
      frame('Let the new vote requests and replies arrive.', r => {
        const end = r.time + 80;
        while (!winner(r) && r.time < end) r.step();
        r.auto = false;
        settle(r);
      })
    ],
    repairLabel: 'Restart E and replicate a test write',
    repair(r) { r.setAlive('E', true); const lead = winner(r); if (lead) write(r, lead.id, 'X', 2); },
    verify: r => all(r, 'X', 2) && Object.values(r.nodes).filter(n => n.role === 'leader').length === 1
  };
}

function staleLeader() {
  const engine = baseline();
  return {
    engine,
    steps: [
      frame('Divide A and B from C, D and E.', r => { r.setPartition(AB_CDE); }),
      frame('C starts a new election without A.', r => { r.campaign('C'); }),
      frame('Deliver the votes. Inspect both leader labels.', r => { settle(r); }),
      frame('A proposes X=5. C proposes X=8.', r => { r.write('A', 'X', 5); r.write('C', 'X', 8); }),
      frame('Find the side whose safe position advances.', r => { settle(r); })
    ],
    repairLabel: 'Reconnect and deliver C’s announcement',
    repair(r) { converge(r, 'C'); },
    verify: r => all(r, 'X', 8) && r.nodes.A.role === 'follower' && r.nodes.A.term === r.nodes.C.term
  };
}

function conflictingLogs() {
  const engine = baseline();
  engine.setPartition(AB_CDE);
  write(engine, 'A', 'X', 9);
  elect(engine, 'C');
  write(engine, 'C', 'X', 6);
  write(engine, 'C', 'Y', 3);
  elect(engine, 'D');
  engine.setPartition(null);
  engine.broadcast('D');
  return {
    engine,
    steps: [
      frame('Deliver D’s first probe to A.', r => { deliver(r, 'AppendEntries', 'D', 'A'); }),
      frame('Return A’s reply. Try the preceding slot.', r => {
        deliver(r, 'AppendReply', 'A', 'D');
        deliver(r, 'AppendEntries', 'D', 'A');
      }),
      frame('Return the second reply and inspect D’s next request.', r => { deliver(r, 'AppendReply', 'A', 'D'); }),
      frame('Deliver the suffix after the shared slot.', r => { deliver(r, 'AppendEntries', 'D', 'A'); }),
      frame('Deliver the remaining packets.', r => { settle(r); })
    ],
    repairLabel: 'Append a new instruction through D',
    repair(r) { write(r, 'D', 'Z', 4); },
    verify: r => all(r, 'X', 6) && all(r, 'Y', 3) && all(r, 'Z', 4)
  };
}

function figureEight() {
  // Reach Figure 8(c) through elections and ordinary messages. A has term 2
  // in slot 2, E has term 3 there, and A now asks for leadership in term 4.
  const engine = baseline('B');
  elect(engine, 'A');
  engine.setPartition(AB_CDE);
  write(engine, 'A', 'X', 2);
  engine.setPartition(null);
  elect(engine, 'E');
  engine.setPartition([['A', 'B', 'C', 'D'], ['E']]);
  write(engine, 'E', 'X', 8);
  engine.setAlive('E', false);
  engine.setPartition(ABC_DE);
  engine.campaign('A');
  // Stop after the election, before its first replication request reaches C.
  deliver(engine, 'RequestVote', 'A', 'B');
  deliver(engine, 'VoteReply', 'B', 'A');
  deliver(engine, 'RequestVote', 'A', 'C');
  deliver(engine, 'VoteReply', 'C', 'A');
  return {
    engine,
    steps: [
      frame('C checks the previous slot named by A.', r => { deliver(r, 'AppendEntries', 'A', 'C'); }),
      frame('C rejects the match. A moves its next attempt back one slot.', r => { deliver(r, 'AppendReply', 'C', 'A'); }),
      frame('Store A’s older instruction on C.', r => { deliver(r, 'AppendEntries', 'A', 'C'); }),
      frame('Count acknowledgments in A’s current term.', r => { settle(r); })
    ],
    alternateLabel: 'Crash A before it commits the new entry',
    alternate(r) {
      r.setAlive('A', false);
      r.setAlive('E', true);
      r.setPartition(null);
      // E's first campaign learns term 4; in term 5 its last log term (3)
      // outranks the term-2 entries now on a majority, however many there are.
      elect(r, 'E');
      if (r.nodes.E.role !== 'leader') elect(r, 'E');
      write(r, 'E', 'Y', 5);
      r.setAlive('A', true);
      broadcast(r, 'E');
    },
    repairLabel: 'Replicate a term-4 entry after X=2',
    repair(r) { write(r, 'A', 'Y', 4); },
    verify: r => applied(r, ['A', 'B', 'C'], 'X', 2) && applied(r, ['A', 'B', 'C'], 'Y', 4) && r.nodes.A.commitIndex >= 3
  };
}

function faultLab() {
  const engine = baseline();
  engine.setPartition(ABC_DE);
  return {
    engine,
    steps: [
      frame('Send X=6 through A.', r => { r.write('A', 'X', 6); }),
      frame('Delay A’s packet to B and drop A’s packet to C.', r => {
        const b = select(r, 'AppendEntries', 'A', 'B');
        const c = select(r, 'AppendEntries', 'A', 'C');
        if (b) r.delay(b.id, 3);
        if (c) r.drop(c.id);
      }),
      frame('Advance one tick. Inspect the pending delivery.', r => { r.step(); }),
      frame('Wait for B’s reply. Compare A’s safe position.', r => { settle(r); })
    ],
    repairLabel: 'Retry replication with the cut in place',
    repair(r) { broadcast(r, 'A'); },
    verify: r => !r.connected('A', 'D') && applied(r, ['A', 'B', 'C'], 'X', 6)
  };
}

function snapshotLab() {
  const engine = baseline();
  engine.setAlive('E', false);
  write(engine, 'A', 'X', 7);
  write(engine, 'A', 'Y', 3);
  engine.compact('A');
  write(engine, 'A', 'Z', 4);
  return {
    engine,
    steps: [
      frame('Restart E with its old storage.', r => { r.setAlive('E', true); }),
      frame('A checks how far E has fallen behind.', r => { r.broadcast('A'); }),
      frame('Deliver the snapshot to E. Inspect the boundary.', r => { deliver(r, 'InstallSnapshot', 'A', 'E'); }),
      frame('Confirm the saved boundary and send the remaining slot.', r => { deliver(r, 'SnapshotReply', 'E', 'A'); }),
      frame('Apply the entries after the snapshot.', r => { settle(r); })
    ],
    repairLabel: 'Append a fifth slot and verify E’s values',
    repair(r) { write(r, 'A', 'Z', 5); },
    verify: r => r.nodes.E.snapshot.index === 3 && applied(r, ['E'], 'X', 7) && applied(r, ['E'], 'Y', 3) && all(r, 'Z', 5)
  };
}

function changeRoster() {
  const engine = newCluster({ members: ['A', 'B', 'C'] });
  elect(engine, 'C');
  write(engine, 'C', 'X', 1);
  engine.setPartition(ABC_DE);
  return {
    engine,
    steps: [
      frame('C adds the handover instruction to its log.', r => { r.beginJoint('C', ['C', 'D', 'E']); }),
      frame('Let A and B store it. Count each roster separately.', r => { settle(r); }),
      frame('Ask C to finish the handover with D and E cut off.', r => {
        const result = r.finalizeJoint('C');
        return result === null ? 'C keeps the joint roster. Its handover entry is still uncommitted.' : 'C appended the final roster.';
      })
    ],
    repairLabel: 'Connect D, finish the handover and test the new roster',
    repair(r) {
      r.setPartition([['A', 'B', 'C', 'D'], ['E']]);
      broadcast(r, 'C');
      r.finalizeJoint('C');
      settle(r);
      r.setPartition(AB_CDE);
      write(r, 'C', 'Y', 8);
    },
    verify: r => !r.connected('A', 'C') && ['C', 'D', 'E'].every(id => {
      const n = r.nodes[id];
      return n.config.new === null && n.config.old.join('') === 'CDE' && n.state.Y === 8;
    })
  };
}

// Read topology changes in event order: several independent actions may share
// one clock tick. Splitting either side further still preserves the outage.
function confirmedDuringFirstOutage(events) {
  const crossesCut = group => group.some(id => 'AB'.includes(id)) && group.some(id => 'CDE'.includes(id));
  const incident = events.findIndex(e => e.kind === 'network' && e.groups?.length === 2 && !e.groups.some(crossesCut));
  if (incident === -1) return false;
  for (const e of events.slice(incident + 1)) {
    if (e.kind === 'network' && 'groups' in e && (!e.groups || e.groups.some(crossesCut))) return false;
    if (e.kind === 'commit' && ['C', 'D', 'E'].includes(e.to) && e.state.X === 4 && e.state.Y === 1) return true;
  }
  return false;
}

function bookingDesk() {
  const engine = newCluster();
  elect(engine, 'A');
  engine.setPartition(ABC_DE);
  write(engine, 'A', 'X', 4);
  // Start with a receipt from A and only three stored copies. No packets are
  // in flight, so rejoining the links cannot accidentally resynchronize D/E.
  engine.setPartition(null);
  const baselineEvents = engine.events.length;
  return {
    engine,
    steps: [
      frame('Cut the links between AB and CDE.', r => { r.setPartition(AB_CDE); }),
      frame('Stop C, leaving two live members on each side.', r => { r.setAlive('C', false); }),
      frame('A accepts the later request for X=7.', r => { write(r, 'A', 'X', 7); }),
      frame('D requests votes. Inspect its supporters.', r => { elect(r, 'D'); })
    ],
    repairLabel: 'Recover C, confirm Y=1, then heal',
    repair(r) {
      r.setAlive('C', true);
      // D and E have already voted in the preceding round. C first learns
      // that term, then campaigns again if those votes have already been cast.
      elect(r, 'C');
      if (r.nodes.C.role !== 'leader') elect(r, 'C');
      write(r, 'C', 'Y', 1);
      converge(r, 'C');
    },
    verify(r) {
      const confirmed = confirmedDuringFirstOutage(r.events.slice(baselineEvents));
      return confirmed && r.groups === null && all(r, 'X', 4) && all(r, 'Y', 1) && r.ids.every(id =>
        r.nodes[id].alive && !r.nodes[id].log.some(e => e.command.key === 'X' && e.command.value === 7));
    }
  };
}

const factories = [splitWrite, splitVote, staleLeader, conflictingLogs, figureEight, faultLab, snapshotLab, changeRoster, bookingDesk];

export function createScenario(id) {
  if (!Number.isInteger(id) || id < 1 || id > factories.length) throw new RangeError('Choose a lesson from 1 to 9.');
  return factories[id - 1]();
}
