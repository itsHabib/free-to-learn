import test from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { createCluster, submitCommand, serveReadIndex, stepCluster } from "./solution.mjs";

const THREE = ["S1", "S2", "S3"];
const FIVE = ["S1", "S2", "S3", "S4", "S5"];
const put = (key, value) => ({ type: "put", key, value });
const inc = (key, by) => ({ type: "inc", key, by });
const elect = (c, id) => stepCluster(c, { type: "elect", id });
const split = (c, ...groups) => stepCluster(c, { type: "partition", groups });
const heal = (c) => stepCluster(c, { type: "heal" });
const tick = (c, times = 1) => {
  let last = null;
  for (let i = 0; i < times; i += 1) last = stepCluster(c, { type: "tick" });
  return last;
};

// Seeded generator owned by the suite, so every run sees the same scripts.
function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The suite's own oracle: replay a committed log prefix, running each
// (clientId, seq) request at most once and remembering what its first run returned.
function replayAll(log, upTo) {
  const kv = {};
  const first = new Map();
  for (const entry of log.slice(0, upTo)) {
    if (entry.noop) continue;
    const tag = `${entry.clientId}#${entry.seq}`;
    if (first.has(tag)) continue;
    if (entry.op.type === "put") kv[entry.op.key] = entry.op.value;
    else kv[entry.op.key] = (kv[entry.op.key] ?? 0) + entry.op.by;
    first.set(tag, kv[entry.op.key]);
  }
  return { kv, first };
}
const replay = (log, upTo) => replayAll(log, upTo).kv;

function mostCommitted(c) {
  let best = c.nodes[c.ids[0]];
  for (const id of c.ids) if (c.nodes[id].commitIndex > best.commitIndex) best = c.nodes[id];
  return best;
}

test("[INV-1] healthy cluster: the leader accepts writes, every node applies them in order, and leader reads return them", () => {
  const c = createCluster(THREE);
  const win = elect(c, "S1");
  assert.equal(win.won, true, "S1 wins term 1 with every vote");
  assert.equal(win.type, "elect");
  tick(c);
  assert.deepEqual(submitCommand(c, "S2", { clientId: "a", seq: 1, op: put("x", 7) }), { status: "not_leader", leaderHint: "S1" });
  assert.deepEqual(submitCommand(c, "S1", { clientId: "a", seq: 1, op: put("x", 7) }), { status: "accepted", index: 2, term: 1 });
  assert.equal(submitCommand(c, "S1", { clientId: "b", seq: 1, op: inc("hits", 3) }).index, 3);
  assert.equal(submitCommand(c, "S1", { clientId: "a", seq: 2, op: inc("hits", 4) }).index, 4);
  assert.deepEqual(tick(c).commit, { S1: 4, S2: 1, S3: 1 }, "followers learn the commit point one tick later");
  assert.deepEqual(tick(c).commit, { S1: 4, S2: 4, S3: 4 });
  for (const id of THREE) {
    assert.deepEqual(c.nodes[id].kv, { x: 7, hits: 7 }, `${id} applied all three commands`);
    assert.equal(c.nodes[id].applied, 4);
  }
  assert.deepEqual(serveReadIndex(c, "S1", "hits"), { status: "ok", value: 7, readIndex: 4 });
  assert.deepEqual(serveReadIndex(c, "S1", "absent"), { status: "ok", value: null, readIndex: 4 });
  assert.deepEqual(serveReadIndex(c, "S3", "x"), { status: "not_leader", leaderHint: "S1" });
});

test("[INV-2] a command resent with the same clientId and seq runs exactly once on every node, across a leader change or a timeout", () => {
  for (let seed = 1; seed <= 10; seed += 1) {
    const rnd = lcg(seed * 104729);
    const ids = seed % 2 ? THREE : FIVE;
    const amount = 1 + Math.floor(rnd() * 90);
    const extra = 1 + Math.floor(rnd() * 9);
    const resends = 1 + Math.floor(rnd() * 3);
    const lateResend = rnd() < 0.5;
    const pay = { clientId: "pay", seq: 1, op: inc("balance", amount) };
    const c = createCluster(ids);
    elect(c, "S1");
    tick(c);
    assert.equal(submitCommand(c, "S1", pay).status, "accepted");
    tick(c);
    // S1 committed the payment, then lost contact before the client saw an answer.
    split(c, ["S1"], ids.slice(1));
    assert.equal(elect(c, "S2").won, true, "S2 wins term 2 on the majority side");
    if (lateResend) tick(c, 2);
    for (let i = 0; i < resends; i += 1) {
      const answer = submitCommand(c, "S2", pay);
      assert.ok(["accepted", "duplicate"].includes(answer.status), `seed ${seed}: the new leader takes the resend`);
    }
    tick(c, 2);
    submitCommand(c, "S2", { clientId: "fee", seq: 1, op: inc("balance", extra) });
    tick(c, 2);
    heal(c);
    tick(c, 2);
    for (const id of ids) {
      assert.equal(c.nodes[id].kv.balance, amount + extra, `seed ${seed}: ${id} moved the balance by ${amount} once, then by ${extra}`);
    }
    const read = serveReadIndex(c, "S2", "balance");
    assert.equal(read.status, "ok");
    assert.equal(read.value, amount + extra);
  }
  // Same leader, no failover: the client times out twice before the first copy commits.
  const d = createCluster(THREE);
  elect(d, "S1");
  tick(d);
  for (let attempt = 0; attempt < 3; attempt += 1) submitCommand(d, "S1", { clientId: "job", seq: 4, op: inc("runs", 1) });
  tick(d, 2);
  for (const id of THREE) {
    assert.equal(d.nodes[id].kv.runs, 1, `${id} ran job 4 once`);
    assert.deepEqual(d.nodes[id].sessions.job, { 4: 1 });
  }
});

test("[INV-3] every node keeps each client command's first result by applying the log, and any leader answers a resend with it, even after newer commands from that client", () => {
  const c = createCluster(THREE);
  elect(c, "S1");
  tick(c);
  submitCommand(c, "S1", { clientId: "t1", seq: 1, op: inc("n", 5) });
  submitCommand(c, "S1", { clientId: "t2", seq: 1, op: inc("n", 7) });
  tick(c, 2);
  for (const id of THREE) {
    assert.deepEqual(c.nodes[id].sessions, { t1: { 1: 5 }, t2: { 1: 12 } }, `${id} session table`);
  }
  const before = c.nodes.S1.log.length;
  assert.deepEqual(submitCommand(c, "S1", { clientId: "t1", seq: 1, op: inc("n", 5) }), { status: "duplicate", result: 5 });
  assert.equal(c.nodes.S1.log.length, before, "an already-applied duplicate adds no log entry");
  split(c, ["S1"], ["S2", "S3"]);
  assert.equal(elect(c, "S3").won, true);
  tick(c);
  assert.deepEqual(submitCommand(c, "S3", { clientId: "t1", seq: 1, op: inc("n", 5) }), { status: "duplicate", result: 5 });
  assert.deepEqual(submitCommand(c, "S3", { clientId: "t2", seq: 1, op: inc("n", 7) }), { status: "duplicate", result: 12 });
  assert.equal(submitCommand(c, "S3", { clientId: "t2", seq: 2, op: inc("n", 1) }).status, "accepted");
  tick(c, 2);
  assert.equal(c.nodes.S2.kv.n, 13);
  assert.equal(c.nodes.S3.kv.n, 13);
  // An older retry after a newer commit: t2 has run seq 2, then asks about seq 1 again.
  const settled = c.nodes.S3.log.length;
  assert.deepEqual(submitCommand(c, "S3", { clientId: "t2", seq: 1, op: inc("n", 7) }), { status: "duplicate", result: 12 }, "seq 1 keeps its own first result");
  assert.deepEqual(submitCommand(c, "S3", { clientId: "t2", seq: 2, op: inc("n", 1) }), { status: "duplicate", result: 13 });
  assert.equal(c.nodes.S3.log.length, settled, "neither resend adds a log entry");
  for (const id of ["S2", "S3"]) {
    assert.deepEqual(c.nodes[id].sessions, { t1: { 1: 5 }, t2: { 1: 12, 2: 13 } }, `${id} keeps one result per request`);
  }
  // Same check with overwriting puts and a second leader change: seq 1 wrote 10, seq 2 wrote 20.
  const e = createCluster(FIVE);
  elect(e, "S1");
  tick(e);
  submitCommand(e, "S1", { clientId: "w", seq: 1, op: put("x", 10) });
  tick(e, 2);
  submitCommand(e, "S1", { clientId: "w", seq: 2, op: put("x", 20) });
  tick(e, 2);
  assert.deepEqual(submitCommand(e, "S1", { clientId: "w", seq: 1, op: put("x", 10) }), { status: "duplicate", result: 10 });
  split(e, ["S1", "S2"], ["S3", "S4", "S5"]);
  assert.equal(elect(e, "S5").won, true);
  tick(e);
  assert.deepEqual(submitCommand(e, "S5", { clientId: "w", seq: 1, op: put("x", 10) }), { status: "duplicate", result: 10 });
  assert.deepEqual(submitCommand(e, "S5", { clientId: "w", seq: 2, op: put("x", 20) }), { status: "duplicate", result: 20 });
  // A stale copy of seq 1 that reaches the log again must not run a second time.
  e.nodes.S5.log.push({ term: e.nodes.S5.term, clientId: "w", seq: 1, op: put("x", 10) });
  tick(e, 2);
  for (const id of ["S3", "S4", "S5"]) {
    assert.equal(e.nodes[id].kv.x, 20, `${id} still holds the newer write`);
    assert.deepEqual(e.nodes[id].sessions.w, { 1: 10, 2: 20 });
  }
});

test("[INV-4] a leader cut off with a minority refuses reads instead of returning a value the majority has replaced", () => {
  const c = createCluster(FIVE);
  elect(c, "S1");
  tick(c);
  submitCommand(c, "S1", { clientId: "cfg", seq: 1, op: put("limit", 100) });
  tick(c, 2);
  assert.deepEqual(serveReadIndex(c, "S1", "limit"), { status: "ok", value: 100, readIndex: 2 });
  split(c, ["S1", "S2"], ["S3", "S4", "S5"]);
  assert.equal(elect(c, "S4").won, true, "S4 wins term 2 with S3 and S5");
  tick(c);
  assert.equal(submitCommand(c, "S4", { clientId: "cfg", seq: 2, op: put("limit", 250) }).status, "accepted");
  tick(c, 2);
  assert.deepEqual(serveReadIndex(c, "S4", "limit"), { status: "ok", value: 250, readIndex: 4 });
  assert.equal(c.nodes.S1.role, "leader", "S1 has heard nothing of term 2 and still believes it leads");
  assert.deepEqual(serveReadIndex(c, "S1", "limit"), { status: "no_quorum" }, "S1 reaches only S2: two of five");
  assert.deepEqual(serveReadIndex(c, "S1", "limit"), { status: "no_quorum" }, "asking again changes nothing");
  submitCommand(c, "S1", { clientId: "late", seq: 1, op: put("limit", 1) });
  tick(c, 2);
  assert.equal(c.nodes.S1.commitIndex, 2, "a write taken by the cut-off leader never commits");
  heal(c);
  assert.equal(serveReadIndex(c, "S1", "limit").status, "not_leader", "the first round after the heal meets term 2");
  assert.equal(c.nodes.S1.role, "follower");
  tick(c, 2);
  for (const id of FIVE) assert.equal(c.nodes[id].kv.limit, 250, `${id} converged on the majority's value`);
});

test("[INV-5] a newly elected leader answers not_ready until an entry of its own term commits, then returns every acknowledged write", () => {
  const c = createCluster(THREE);
  elect(c, "S1");
  assert.deepEqual(serveReadIndex(c, "S1", "x"), { status: "not_ready" }, "nothing of term 1 has committed yet");
  tick(c);
  submitCommand(c, "S1", { clientId: "w", seq: 1, op: put("x", 41) });
  tick(c);
  assert.deepEqual(serveReadIndex(c, "S1", "x"), { status: "ok", value: 41, readIndex: 2 }, "the write is acknowledged");
  split(c, ["S1"], ["S2", "S3"]);
  assert.equal(elect(c, "S2").won, true);
  assert.deepEqual(serveReadIndex(c, "S2", "x"), { status: "not_ready" }, "S2 stores x=41 but does not yet know it committed");
  tick(c);
  assert.deepEqual(serveReadIndex(c, "S2", "x"), { status: "ok", value: 41, readIndex: 3 });
});

// One fault script: random writes, resends of any earlier command, reads, ticks,
// partitions, heals and elections, then a heal and a final convergence check.
function runFaultScript(seed, ids) {
  const tag = `seed=${seed}`;
  const rnd = lcg(seed);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const c = createCluster(ids);
  elect(c, ids[0]);
  tick(c);
  const nextSeq = { a: 1, b: 1, c: 1 };
  const sent = [];
  const tally = { okReads: 0, refused: 0, duplicates: 0 };
  // A resend answered as a duplicate must carry the result of that request's first run.
  const checkAnswer = (target, request, answer, stepNo) => {
    if (answer.status !== "duplicate") return;
    const node = c.nodes[target];
    const first = replayAll(node.log, node.applied).first;
    const key = `${request.clientId}#${request.seq}`;
    assert.ok(first.has(key), `${tag} step ${stepNo}: ${target} called ${key} a duplicate before applying it`);
    assert.equal(answer.result, first.get(key), `${tag} step ${stepNo}: ${target} result for resent ${key}`);
    tally.duplicates += 1;
  };
  for (let stepNo = 0; stepNo < 44; stepNo += 1) {
    const roll = rnd();
    const leaders = ids.filter((id) => c.nodes[id].role === "leader");
    const target = leaders.length > 0 && rnd() < 0.85 ? pick(leaders) : pick(ids);
    if (roll < 0.3) {
      const clientId = pick(["a", "b", "c"]);
      const key = pick(["k1", "k2"]);
      const op = rnd() < 0.6 ? inc(key, 1 + Math.floor(rnd() * 9)) : put(key, Math.floor(rnd() * 100));
      const request = { clientId, seq: nextSeq[clientId], op };
      nextSeq[clientId] += 1;
      sent.push(request);
      checkAnswer(target, request, submitCommand(c, target, request), stepNo);
    } else if (roll < 0.42 && sent.length > 0) {
      const request = pick(sent);
      checkAnswer(target, request, submitCommand(c, target, request), stepNo);
    } else if (roll < 0.62) {
      const key = pick(["k1", "k2"]);
      const answer = serveReadIndex(c, target, key);
      if (answer.status === "ok") {
        const truth = mostCommitted(c);
        const expected = replay(truth.log, truth.commitIndex)[key] ?? null;
        assert.equal(answer.value, expected, `${tag} step ${stepNo}: ${target} read ${key}`);
        tally.okReads += 1;
      } else {
        assert.ok(["not_leader", "not_ready", "no_quorum"].includes(answer.status), `${tag} step ${stepNo}: read status ${answer.status}`);
        tally.refused += 1;
      }
    } else if (roll < 0.82) {
      tick(c);
    } else if (roll < 0.89) {
      const cut = 1 + Math.floor(rnd() * (ids.length - 1));
      const order = [...ids].sort((x, y) => ((x.charCodeAt(1) * 7 + seed + stepNo) % 5) - ((y.charCodeAt(1) * 7 + seed + stepNo) % 5));
      split(c, order.slice(0, cut), order.slice(cut));
    } else if (roll < 0.93) {
      heal(c);
    } else {
      elect(c, pick(ids));
    }
  }
  heal(c);
  let won = false;
  for (let round = 0; round < 3 && !won; round += 1) {
    for (const id of ids) {
      if (elect(c, id).won) { won = true; break; }
    }
  }
  assert.equal(won, true, `${tag}: a healed cluster elects a leader`);
  tick(c, 3);
  const leaders = ids.filter((id) => c.nodes[id].role === "leader");
  assert.equal(leaders.length, 1, `${tag}: one leader after the heal`);
  const leader = c.nodes[leaders[0]];
  const expected = replayAll(leader.log, leader.commitIndex);
  for (const id of ids) {
    assert.equal(c.nodes[id].commitIndex, leader.log.length, `${tag}: ${id} commit point`);
    assert.deepEqual(c.nodes[id].kv, expected.kv, `${tag}: ${id} state equals the run-once replay`);
  }
  for (const key of ["k1", "k2"]) {
    assert.deepEqual(serveReadIndex(c, leader.id, key), { status: "ok", value: expected.kv[key] ?? null, readIndex: leader.log.length }, `${tag}: final read ${key}`);
  }
  // Every request the cluster ran is still answerable with its first result, oldest included.
  for (const request of sent) {
    const key = `${request.clientId}#${request.seq}`;
    if (!expected.first.has(key)) continue;
    assert.deepEqual(submitCommand(c, leader.id, request), { status: "duplicate", result: expected.first.get(key) }, `${tag}: late resend of ${key}`);
  }
  return tally;
}

test("[INV-6] 24 fixed and 8 runtime-seeded fault scripts: every ok read and every resent command's result match the suite's replay of the committed prefix, and all nodes converge on it", () => {
  let okReads = 0;
  let refused = 0;
  let duplicates = 0;
  for (let n = 1; n <= 24; n += 1) {
    const tally = runFaultScript(n * 7919, n % 2 ? FIVE : THREE);
    okReads += tally.okReads;
    refused += tally.refused;
    duplicates += tally.duplicates;
  }
  assert.ok(okReads >= 40, `fixed scripts produced ${okReads} ok reads`);
  assert.ok(refused >= 20, `fixed scripts produced ${refused} refused reads`);
  assert.ok(duplicates >= 10, `fixed scripts produced ${duplicates} checked duplicate answers`);
  // Fresh scripts on every run, so a table of answers for the fixed ones is not enough.
  // A failure message carries seed=<n>; rerun runFaultScript with that number to reproduce it.
  const base = randomInt(1, 0x7fffffff);
  for (let n = 0; n < 8; n += 1) {
    const seed = (base + n * 104729) % 0x7fffffff || 1;
    try {
      runFaultScript(seed, n % 2 ? FIVE : THREE);
    } catch (err) {
      console.error(`runtime-seeded fault script failed: seed=${seed} (base seed=${base}, script ${n})`);
      throw err;
    }
  }
});
