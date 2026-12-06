import test from "node:test";
import assert from "node:assert/strict";
import { Cluster, RaftNode } from "./solution.mjs";

const THREE = ["S1", "S2", "S3"];
const set = (to) => ({ set: "x", to });
const voteRequest = (term, candidateId) => ({ term, candidateId, lastLogIndex: 0, lastLogTerm: 0 });
const heartbeat = (term, leaderId) => ({ term, leaderId, prevLogIndex: 0, prevLogTerm: 0, entries: [] });

// The suite's own disk, so write counts do not depend on the module under test.
class CountingDisk {
  constructor() { this.record = null; this.saves = 0; }
  save(record) { this.record = JSON.parse(JSON.stringify(record)); this.saves += 1; }
  load() { return this.record ? JSON.parse(JSON.stringify(this.record)) : null; }
}

// Log matching audit: two servers that store the same term at the same slot must
// store the same command there.
function sameSlotSameTermConflicts(c) {
  const conflicts = [];
  for (let a = 0; a < c.ids.length; a += 1) {
    for (let b = a + 1; b < c.ids.length; b += 1) {
      const [x, y] = [c.node(c.ids[a]), c.node(c.ids[b])];
      for (let slot = 1; slot <= Math.min(x.log.length, y.log.length); slot += 1) {
        const [ex, ey] = [x.log[slot - 1], y.log[slot - 1]];
        if (ex.term === ey.term && JSON.stringify(ex.cmd) !== JSON.stringify(ey.cmd)) {
          conflicts.push(`index ${slot}, term ${ex.term}: ${x.id} holds ${JSON.stringify(ex.cmd)}, ${y.id} holds ${JSON.stringify(ey.cmd)}`);
        }
      }
    }
  }
  return conflicts;
}

// S1 wins term 1 with S2's vote while S3 is cut off. S2's process then dies and
// comes back from disk, and the partition moves so that S2 can only talk to S3.
// Only then does S3 ask for a term-1 vote.
function voterRebootsMidTerm() {
  const c = new Cluster(THREE);
  c.partition(["S1", "S2"], ["S3"]);
  assert.equal(c.campaign("S1"), true, "S1 wins term 1 with S2");
  c.crash("S2");
  c.restart("S2");
  c.partition(["S1"], ["S2", "S3"]);
  c.campaign("S3");
  return c;
}

test("[INV-1] without crashes: one vote per term, one leader, and every server stores the same log", () => {
  const voter = new RaftNode("S2", THREE);
  assert.equal(voter.handleRequestVote(voteRequest(1, "S1")).granted, true);
  assert.equal(voter.handleRequestVote(voteRequest(1, "S3")).granted, false, "the term-1 vote is spent");

  const c = new Cluster(THREE);
  assert.equal(c.campaign("S1"), true);
  assert.equal(c.propose("S1", set(10)), 1);
  assert.equal(c.propose("S1", set(20)), 2);
  for (const id of THREE) {
    assert.deepEqual(c.node(id).log.map((e) => [e.term, e.cmd.to]), [[1, 10], [1, 20]], `${id} log`);
  }
  assert.deepEqual(c.elected, [{ term: 1, id: "S1" }]);
  assert.deepEqual(sameSlotSameTermConflicts(c), []);
});

test("[INV-2] a vote that was answered is still spent after the voter's process restarts", () => {
  for (const term of [1, 5, 12]) {
    const disk = new CountingDisk();
    const before = new RaftNode("S2", THREE, disk);
    assert.equal(before.handleRequestVote(voteRequest(term, "S1")).granted, true);

    const after = new RaftNode("S2", THREE, disk); // crash: memory gone, disk kept
    assert.equal(after.currentTerm, term, "the term survives the restart");
    const second = after.handleRequestVote(voteRequest(term, "S3"));
    assert.equal(second.granted, false, `S2 already answered S1 in term ${term}`);
    assert.equal(after.handleRequestVote(voteRequest(term, "S1")).granted, true, "a retry by the same candidate is still granted");
  }
});

test("[INV-3] at most one leader is ever elected in a term, across a voter reboot and a moving partition", () => {
  const c = voterRebootsMidTerm();
  const winnersByTerm = new Map();
  for (const { term, id } of c.elected) {
    winnersByTerm.set(term, [...(winnersByTerm.get(term) ?? []), id]);
  }
  for (const [term, winners] of winnersByTerm) {
    assert.equal(winners.length, 1, `term ${term} elected ${winners.join(" and ")}`);
  }
  assert.equal(c.node("S1").role, "leader", "S1 is still the term-1 leader");
  assert.notEqual(c.node("S3").role, "leader", "S3 cannot also lead term 1");
});

test("[INV-4] writes offered on both sides of the partition never leave two commands at one index and term", () => {
  const c = voterRebootsMidTerm();
  c.partition(["S1", "S2"], ["S3"]);
  assert.equal(c.propose("S1", set(1)), 1, "S1 replicates slot 1 to S2");
  assert.deepEqual(c.node("S2").log.map((e) => e.cmd.to), [1]);
  c.partition(["S1"], ["S2", "S3"]);
  c.propose("S3", set(99));
  const conflicts = sameSlotSameTermConflicts(c);
  assert.deepEqual(conflicts, [], conflicts.join("\n"));
  assert.deepEqual(c.node("S3").log, [], "S3 leads nothing in term 1, so it accepts no write");
  assert.deepEqual(c.node("S2").log.map((e) => e.cmd.to), [1], "S2 keeps the entry it acknowledged to S1");
});

test("[INV-5] restart recovers term and acknowledged log entries; a higher term frees the vote", () => {
  const disk = new CountingDisk();
  const follower = new RaftNode("S2", THREE, disk);
  const reply = follower.handleAppendEntries({
    term: 3, leaderId: "S1", prevLogIndex: 0, prevLogTerm: 0,
    entries: [{ term: 3, cmd: set(7) }, { term: 3, cmd: set(8) }],
  });
  assert.equal(reply.success, true);
  assert.equal(reply.matchIndex, 2);

  const reborn = new RaftNode("S2", THREE, disk);
  assert.equal(reborn.currentTerm, 3);
  assert.deepEqual(reborn.log.map((e) => e.cmd.to), [7, 8], "acknowledged entries are on disk");
  const stale = reborn.handleRequestVote(voteRequest(4, "S3"));
  assert.equal(stale.granted, false, "an empty log is behind this voter");
  const fresh = reborn.handleRequestVote({ term: 4, candidateId: "S1", lastLogIndex: 2, lastLogTerm: 3 });
  assert.equal(fresh.granted, true, "a new term carries a new vote for an up-to-date candidate");
  const later = new RaftNode("S2", THREE, disk);
  assert.equal(later.handleRequestVote({ term: 4, candidateId: "S3", lastLogIndex: 2, lastLogTerm: 3 }).granted, false, "the term-4 vote went to S1");
});

test("[INV-6] a retried vote request and an empty same-term heartbeat are answered without another disk write", () => {
  const disk = new CountingDisk();
  const voter = new RaftNode("S2", THREE, disk);
  assert.equal(voter.handleRequestVote(voteRequest(3, "S1")).granted, true);
  const afterFirstAnswer = disk.saves;

  assert.equal(voter.handleRequestVote(voteRequest(3, "S1")).granted, true, "S1 retries and hears yes again");
  assert.equal(disk.saves, afterFirstAnswer, "the retry changed nothing that must survive a crash");

  assert.equal(voter.handleAppendEntries(heartbeat(3, "S1")).success, true);
  assert.equal(voter.handleAppendEntries(heartbeat(3, "S1")).success, true);
  assert.equal(disk.saves, afterFirstAnswer, "an empty heartbeat in the current term changed nothing durable");

  const reborn = new RaftNode("S2", THREE, disk);
  assert.equal(reborn.handleRequestVote(voteRequest(3, "S1")).granted, true, "the retry is still granted after a restart");
  assert.equal(reborn.handleAppendEntries(heartbeat(3, "S1")).success, true);
  assert.equal(disk.saves, afterFirstAnswer, "nor does either message write after a restart");
});
