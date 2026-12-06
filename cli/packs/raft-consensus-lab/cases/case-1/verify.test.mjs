import test from "node:test";
import assert from "node:assert/strict";
import { Cluster } from "./solution.mjs";

const FIVE = ["S1", "S2", "S3", "S4", "S5"];
const set = (to) => ({ set: "x", to });

function campaignUntilLeader(c, id, tries = 3) {
  for (let i = 0; i < tries; i += 1) {
    if (c.campaign(id)) return c.node(id).currentTerm;
  }
  throw new Error(`${id} could not win an election in ${tries} rounds`);
}

// Five servers. Slot 1 (term 1) is committed everywhere. S1 leads term 2 and copies
// slot 2 to S2 only, then crashes. S5 wins term 3, writes its own slot 2 locally and
// crashes. S1 returns, wins term 4 and its heartbeat copies the term-2 slot onto a majority.
function returnedLeaderScript() {
  const c = new Cluster(FIVE);
  campaignUntilLeader(c, "S1");
  c.propose("S1", set(1));
  c.heartbeat("S1");

  campaignUntilLeader(c, "S1");
  c.partition(["S1", "S2"], ["S3", "S4", "S5"]);
  c.propose("S1", set(2));
  c.crash("S1");

  assert.equal(campaignUntilLeader(c, "S5"), 3, "S5 wins term 3 with S3 and S4");
  c.node("S5").propose(set(3));
  c.crash("S5");

  c.heal();
  c.restart("S1");
  assert.equal(campaignUntilLeader(c, "S1"), 4, "S1 wins term 4 with S2, S3 and S4");
  return c;
}

test("[INV-1] healthy cluster: every server applies the same commands in the same order", () => {
  const c = new Cluster(["S1", "S2", "S3"]);
  assert.equal(c.campaign("S1"), true);
  for (const value of [10, 20, 30]) c.propose("S1", set(value));
  c.heartbeat("S1");
  for (const id of ["S1", "S2", "S3"]) {
    assert.equal(c.node(id).commitIndex, 3, `${id} commit point`);
    assert.equal(c.node(id).state.x, 30, `${id} state`);
    assert.deepEqual(c.node(id).log.map((e) => e.cmd.to), [10, 20, 30]);
  }
  assert.deepEqual(c.violations, []);
});

test("[INV-2] a term-4 leader does not declare a term-2 slot durable just because a majority stores it", () => {
  const c = returnedLeaderScript();
  const holders = ["S1", "S2", "S3", "S4"].filter((id) => c.node(id).termAt(2) === 2);
  assert.ok(holders.length >= 3, `the term-2 entry really is on a majority: ${holders}`);
  assert.ok(c.node("S1").commitIndex < 2, `slot 2 must stay uncommitted, commitIndex=${c.node("S1").commitIndex}`);
  assert.notEqual(c.node("S1").state.x, 2, "x=2 must not be applied while slot 2 can still be replaced");
});

test("[INV-3] no slot is ever applied with two different commands after the next leader change", () => {
  const c = returnedLeaderScript();
  c.crash("S1");
  c.restart("S5");
  campaignUntilLeader(c, "S5");
  c.propose("S5", set(5));
  c.heartbeat("S5");
  assert.deepEqual(c.violations, [], c.violations.join("\n"));
  assert.equal(c.node("S2").termAt(2), 3, "S5 may replace the slot only because it was never committed");
  for (const id of ["S2", "S3", "S4", "S5"]) assert.equal(c.node(id).state.x, 5, `${id} state`);
});

test("[INV-4] once a term-4 entry reaches a majority, slot 2 commits with it and S5 loses every election until its log catches up", () => {
  const c = returnedLeaderScript();
  c.propose("S1", set(4));
  assert.equal(c.node("S1").commitIndex, 3, "committing slot 3 commits slot 2 beneath it");
  assert.equal(c.node("S1").state.x, 4);
  c.crash("S1");
  c.restart("S5");
  for (let i = 0; i < 4; i += 1) assert.equal(c.campaign("S5"), false, "S5 lacks the committed entries");
  assert.deepEqual(c.node("S5").log.map((e) => e.cmd.to), [1, 3], "S5 still holds its own unreplicated slot 2");
  campaignUntilLeader(c, "S2");
  c.propose("S2", set(6));
  c.heartbeat("S2");
  assert.deepEqual(c.node("S5").log.map((e) => e.cmd.to), [1, 2, 4, 6], "S5 converges on the committed history");
  assert.equal(c.campaign("S5"), true, "holding every committed entry, S5 is electable again");
  c.propose("S5", set(7));
  c.heartbeat("S5");
  for (const id of ["S2", "S3", "S4", "S5"]) {
    assert.deepEqual(c.node(id).log.map((e) => e.cmd.to), [1, 2, 4, 6, 7], `${id} log`);
    assert.equal(c.node(id).state.x, 7, `${id} state`);
  }
  assert.deepEqual(c.violations, []);
});

test("[INV-5] a leader cut off with a minority never advances its commit point", () => {
  const c = new Cluster(FIVE);
  campaignUntilLeader(c, "S1");
  c.propose("S1", set(1));
  c.partition(["S1", "S2"], ["S3", "S4", "S5"]);
  c.propose("S1", set(2));
  c.propose("S1", set(3));
  assert.equal(c.node("S1").commitIndex, 1, "two of five servers is not a quorum");
  assert.equal(c.node("S1").state.x, 1);
  assert.deepEqual(c.violations, []);
});
