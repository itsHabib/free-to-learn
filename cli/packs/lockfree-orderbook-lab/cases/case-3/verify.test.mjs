import test from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import {
  createPipeline,
  ingestFrame,
  drainAndMatch,
  takeSnapshot,
  recoverPipeline,
  bookDepth,
  deliverFills,
} from "./solution.mjs";

const order = (id, side, price, qty) => ({ type: "new", id, side, price, qty });
const cancel = (id) => ({ type: "cancel", id });
const countUp = (n) => Array.from({ length: n }, (_, k) => k + 1);

// Seeded PRNG: one seed fixes the order flow and the drain rhythm. Most seeds below are
// fixed; [INV-8] draws a fresh one each run, so a table of memorised answers cannot pass.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Seeded flow of new orders in a tight price band plus cancels of earlier ids.
function makeFlow(seed, count) {
  const rnd = mulberry32(seed);
  const frames = [];
  const ids = [];
  for (let i = 0; i < count; i++) {
    if (ids.length > 0 && rnd() < 0.2) {
      frames.push(cancel(ids[Math.floor(rnd() * ids.length)]));
    } else {
      const id = `o${seed}-${i}`;
      ids.push(id);
      frames.push(order(id, rnd() < 0.5 ? "buy" : "sell", 95 + Math.floor(rnd() * 11), 1 + Math.floor(rnd() * 9)));
    }
  }
  return frames;
}

// Oracle: unsorted lists, best maker found by a full scan each time. Frame k has sequence k + 1.
// An execution is named by the taker's sequence and the maker's order id.
function oracleRun(frames) {
  const book = { buy: [], sell: [] };
  const fills = [];
  frames.forEach((f, k) => {
    const seq = k + 1;
    if (f.type === "cancel") {
      book.buy = book.buy.filter((o) => o.id !== f.id);
      book.sell = book.sell.filter((o) => o.id !== f.id);
      return;
    }
    const facingSide = f.side === "buy" ? "sell" : "buy";
    let left = f.qty;
    while (left > 0) {
      let best = null;
      for (const o of book[facingSide]) {
        if (f.side === "buy" ? o.price > f.price : o.price < f.price) continue;
        const better = best === null || (f.side === "buy" ? o.price < best.price : o.price > best.price);
        if (better || (o.price === best.price && o.seq < best.seq)) best = o;
      }
      if (best === null) break;
      const lot = Math.min(left, best.qty);
      fills.push({ execId: `${seq}:${best.id}`, seq, taker: f.id, maker: best.id, price: best.price, qty: lot });
      best.qty -= lot;
      left -= lot;
      if (best.qty === 0) book[facingSide] = book[facingSide].filter((o) => o !== best);
    }
    if (left > 0) book[f.side].push({ id: f.id, price: f.price, qty: left, seq });
  });
  const view = (rows, dir) =>
    [...rows].sort((a, b) => dir * (a.price - b.price) || a.seq - b.seq).map(({ id, price, qty }) => ({ id, price, qty }));
  return { fills, depth: { bids: view(book.buy, -1), asks: view(book.sell, 1) } };
}

// Gateway + matcher loop that never fills an 8-slot ring: offer frames[from, to),
// draining a random number of queued frames every few offers. Returns the fills.
function feed(pipeline, frames, from, to, rnd) {
  const fills = [];
  let queued = 0;
  for (let i = from; i < to; i++) {
    assert.deepEqual(ingestFrame(pipeline, frames[i]), { accepted: true, seq: i + 1 });
    queued++;
    if (queued === 4 || rnd() < 0.4) {
      const want = 1 + Math.floor(rnd() * queued);
      const journaled = pipeline.journal.length;
      fills.push(...drainAndMatch(pipeline, want));
      assert.equal(pipeline.journal.length - journaled, want, "drainAndMatch must apply exactly maxFrames when that many are queued");
      queued -= want;
    }
  }
  fills.push(...drainAndMatch(pipeline, queued + 5));
  return fills;
}

// Every order's quantity is accounted for: traded + resting == size (<= if it was cancelled).
function checkConservation(frames, fills, depth) {
  const traded = new Map();
  for (const f of fills) {
    assert.ok(Number.isInteger(f.qty) && f.qty > 0, "fill quantities are positive integers");
    for (const id of [f.taker, f.maker]) traded.set(id, (traded.get(id) ?? 0) + f.qty);
  }
  const resting = new Map([...depth.bids, ...depth.asks].map((o) => [o.id, o.qty]));
  const cancelled = new Set(frames.filter((f) => f.type === "cancel").map((f) => f.id));
  for (const f of frames) {
    if (f.type !== "new") continue;
    const used = (traded.get(f.id) ?? 0) + (resting.get(f.id) ?? 0);
    if (cancelled.has(f.id)) assert.ok(used <= f.qty, `${f.id} traded or rests beyond its size`);
    else assert.equal(used, f.qty, `${f.id}: traded + resting must equal its size`);
  }
  if (depth.bids.length > 0 && depth.asks.length > 0) {
    assert.ok(depth.bids[0].price < depth.asks[0].price, "the book must not be left crossed");
  }
}

test("[INV-1] a crossing order travels ring to matcher and fills at the resting order's price", () => {
  const p = createPipeline(4);
  assert.deepEqual(ingestFrame(p, order("s1", "sell", 101, 5)), { accepted: true, seq: 1 });
  assert.deepEqual(ingestFrame(p, order("b1", "buy", 103, 3)), { accepted: true, seq: 2 });
  assert.deepEqual(bookDepth(p), { bids: [], asks: [] }, "nothing reaches the book until the matcher drains");
  assert.deepEqual(drainAndMatch(p, 4), [{ execId: "2:s1", seq: 2, taker: "b1", maker: "s1", price: 101, qty: 3 }]);
  assert.deepEqual(bookDepth(p), { bids: [], asks: [{ id: "s1", price: 101, qty: 2 }] });
  assert.deepEqual(drainAndMatch(p, 4), [], "an empty ring produces no fills");
});

test("[INV-2] fills and resting depth follow price-time priority and conserve quantity on seeded order flow", () => {
  const p0 = createPipeline(8);
  for (const f of [order("a", "sell", 101, 4), order("b", "sell", 100, 2), order("c", "sell", 100, 3), order("d", "buy", 101, 6)]) {
    ingestFrame(p0, f);
  }
  assert.deepEqual(drainAndMatch(p0, 3), [], "three sells rest; the buy is still queued");
  assert.deepEqual(drainAndMatch(p0, 1), [
    { execId: "4:b", seq: 4, taker: "d", maker: "b", price: 100, qty: 2 },
    { execId: "4:c", seq: 4, taker: "d", maker: "c", price: 100, qty: 3 },
    { execId: "4:a", seq: 4, taker: "d", maker: "a", price: 101, qty: 1 },
  ]);
  for (const seed of [1, 2, 3, 4]) {
    const frames = makeFlow(seed, 70);
    const want = oracleRun(frames);
    const p = createPipeline(8);
    const fills = feed(p, frames, 0, frames.length, mulberry32(seed + 900));
    assert.deepEqual(fills, want.fills, `seed ${seed}: fills differ from the scan oracle`);
    assert.deepEqual(bookDepth(p), want.depth, `seed ${seed}: resting depth differs from the scan oracle`);
    assert.deepEqual(p.journal.map((e) => e.seq), countUp(frames.length));
    assert.deepEqual(p.journal.map((e) => e.frame), frames, "the journal holds every applied frame in order");
    checkConservation(frames, fills, bookDepth(p));
  }
});

test("[INV-3] a full ring refuses the frame without spending a sequence number or losing a queued frame", () => {
  const q = createPipeline(2);
  assert.deepEqual(ingestFrame(q, order("bad", "buy", 0, 5)), { accepted: false, reason: "invalid" });
  assert.deepEqual(ingestFrame(q, { type: "new", id: "bad2", side: "hold", price: 5, qty: 5 }), { accepted: false, reason: "invalid" });
  assert.deepEqual(ingestFrame(q, order("x1", "buy", 99, 1)), { accepted: true, seq: 1 });
  assert.deepEqual(ingestFrame(q, order("x2", "buy", 98, 1)), { accepted: true, seq: 2 });
  assert.deepEqual(ingestFrame(q, order("x3", "buy", 97, 1)), { accepted: false, reason: "backpressure" });
  drainAndMatch(q, 1);
  assert.deepEqual(ingestFrame(q, order("x3", "buy", 97, 1)), { accepted: true, seq: 3 });

  for (const seed of [31, 32]) {
    const frames = makeFlow(seed, 60);
    const want = oracleRun(frames);
    const rnd = mulberry32(seed * 7);
    const p = createPipeline(4);
    const accepted = [];
    const fills = [];
    let refusals = 0;
    let i = 0;
    while (i < frames.length) {
      const res = ingestFrame(p, frames[i]);
      if (res.accepted) {
        accepted.push(res.seq);
        i++;
        if (rnd() < 0.2) fills.push(...drainAndMatch(p, 1 + Math.floor(rnd() * 3)));
        continue;
      }
      assert.equal(res.reason, "backpressure");
      assert.equal(accepted.length - p.journal.length, 4, "refusals happen only when all 4 slots hold undrained frames");
      assert.equal(ingestFrame(p, frames[i]).accepted, false, "offering again without a drain is refused again");
      refusals += 2;
      fills.push(...drainAndMatch(p, 1 + Math.floor(rnd() * 3)));
    }
    fills.push(...drainAndMatch(p, 100));
    assert.ok(refusals >= 6, "the flow must actually hit backpressure");
    assert.deepEqual(accepted, countUp(frames.length), `seed ${seed}: accepted sequence numbers must be 1..n with no gap`);
    assert.deepEqual(p.journal.map((e) => e.seq), countUp(frames.length));
    assert.deepEqual(p.journal.map((e) => e.frame), frames, "no queued frame may be dropped or overwritten");
    assert.deepEqual(fills, want.fills);
    assert.deepEqual(bookDepth(p), want.depth);
  }
});

test("[INV-4] a snapshot is a frozen copy that later matching never changes", () => {
  for (const seed of [5, 6, 7]) {
    const frames = makeFlow(seed, 60);
    const rnd = mulberry32(seed + 400);
    const cut = 20 + seed;
    const atCut = oracleRun(frames.slice(0, cut)).depth;
    const p = createPipeline(8);
    feed(p, frames, 0, cut, rnd);
    const snap = takeSnapshot(p);
    assert.equal(snap.lastAppliedSeq, cut);
    const frozen = JSON.stringify(snap);
    assert.deepEqual(bookDepth(recoverPipeline(snap, [], 8).pipeline), atCut, "a snapshot alone rebuilds the book at the cut");
    feed(p, frames, cut, frames.length, rnd);
    assert.equal(JSON.stringify(snap), frozen, `seed ${seed}: the snapshot changed after it was taken`);
    const rebuilt = recoverPipeline(snap, p.journal, 8);
    assert.equal(JSON.stringify(snap), frozen, "replaying a journal must not write into the snapshot it started from");
    assert.deepEqual(bookDepth(recoverPipeline(snap, [], 8).pipeline), atCut);
    assert.deepEqual(bookDepth(rebuilt.pipeline), bookDepth(p));
  }
});

test("[INV-5] recovery applies each journaled frame after the snapshot exactly once and rebuilds the primary's fills with the same execIds", () => {
  for (const seed of [11, 12, 13, 14]) {
    const frames = makeFlow(seed, 70);
    const want = oracleRun(frames);
    const rnd = mulberry32(seed * 101);
    const cut = 10 + Math.floor(rnd() * 25);
    const crash = cut + 6 + Math.floor(rnd() * 15);
    const p = createPipeline(8);
    const beforeSnapshot = feed(p, frames, 0, cut, rnd);
    const snap = JSON.parse(JSON.stringify(takeSnapshot(p))); // the snapshot as it would sit on disk
    const afterSnapshot = feed(p, frames, cut, crash, rnd);
    // Three more frames are accepted into the ring but the process dies before draining them.
    for (let k = 0; k < 3; k++) assert.equal(ingestFrame(p, frames[crash + k]).accepted, true);
    // The journal on disk: every applied record, with the last few written twice by a retried flush.
    const journal = JSON.parse(JSON.stringify([...p.journal.slice(cut - 2), ...p.journal.slice(0, cut + 3), ...p.journal.slice(-2)]));
    const rec = recoverPipeline(snap, journal, 8);
    assert.equal(rec.replayed, crash - cut, `seed ${seed}: frames ${cut + 1}..${crash} must each be replayed once`);
    assert.deepEqual(rec.fills, afterSnapshot, `seed ${seed}: replay must rebuild exactly the fills produced after the snapshot, execIds included`);
    assert.equal(rec.pipeline.lastAppliedSeq, crash);
    assert.deepEqual(bookDepth(rec.pipeline), oracleRun(frames.slice(0, crash)).depth);
    assert.deepEqual(rec.pipeline.journal.map((e) => e.seq), countUp(crash));
    // The gateway resends everything from the first sequence that never reached the journal.
    const resumed = feed(rec.pipeline, frames, crash, frames.length, rnd);
    const all = [...beforeSnapshot, ...rec.fills, ...resumed];
    assert.deepEqual(all, want.fills, `seed ${seed}: fills across the crash must equal the uninterrupted run`);
    assert.equal(new Set(all.map((f) => f.execId)).size, all.length, "every execution in the rebuilt stream has its own execId");
    assert.deepEqual(bookDepth(rec.pipeline), want.depth);
    checkConservation(frames, all, bookDepth(rec.pipeline));
  }
});

test("[INV-6] replay stops at the first missing sequence and the gateway resumes from exactly there", () => {
  for (const seed of [21, 22, 23]) {
    const frames = makeFlow(seed, 60);
    const want = oracleRun(frames);
    const rnd = mulberry32(seed + 55);
    const p = createPipeline(8);
    feed(p, frames, 0, 45, rnd);
    const hole = 12 + (seed % 7) * 3; // this record was torn and never made it to disk
    const journal = p.journal.filter((e) => e.seq !== hole).reverse();
    const rec = recoverPipeline(takeSnapshot(createPipeline(8)), journal, 8);
    const upToHole = oracleRun(frames.slice(0, hole - 1));
    assert.equal(rec.replayed, hole - 1, `seed ${seed}: nothing past the missing record ${hole} may be applied`);
    assert.equal(rec.pipeline.lastAppliedSeq, hole - 1);
    assert.deepEqual(rec.fills, upToHole.fills);
    assert.deepEqual(bookDepth(rec.pipeline), upToHole.depth);
    const resumed = feed(rec.pipeline, frames, hole - 1, frames.length, rnd);
    assert.deepEqual([...rec.fills, ...resumed], want.fills);
    assert.deepEqual(bookDepth(rec.pipeline), want.depth);
    assert.deepEqual(rec.pipeline.journal.map((e) => e.seq), countUp(frames.length));
  }
});

// One clearing ledger outlives the matcher. Everything deliverFills hands over is also
// appended to wire, the stream clearing actually receives. The primary delivers only part
// of its post-snapshot fills before it dies; the standby recovers and delivers again.
function clearingAcrossCrash(seed, label) {
  const frames = makeFlow(seed, 70);
  const want = oracleRun(frames);
  const rnd = mulberry32(seed ^ 0x5bd1e995);
  const cut = 10 + Math.floor(rnd() * 20);
  const crash = cut + 12 + Math.floor(rnd() * 14);
  const ledger = new Map();
  const wire = [];
  const send = (fills) => {
    const out = deliverFills(ledger, fills);
    assert.ok(Array.isArray(out), `${label}: deliverFills returns the fills it handed over`);
    wire.push(...out);
    return out;
  };
  const p = createPipeline(8);
  const early = feed(p, frames, 0, cut, rnd);
  assert.deepEqual(send(early), early, `${label}: first-time executions all reach clearing`);
  const snap = JSON.parse(JSON.stringify(takeSnapshot(p)));
  const afterSnapshot = feed(p, frames, cut, crash, rnd);
  // The crash lands part-way through handing these to clearing.
  const got = afterSnapshot.length < 2 ? afterSnapshot.length : 1 + Math.floor(rnd() * (afterSnapshot.length - 1));
  send(afterSnapshot.slice(0, got));
  const journal = JSON.parse(JSON.stringify(p.journal));
  const rec = recoverPipeline(snap, journal, 8);
  assert.deepEqual(rec.fills, afterSnapshot, `${label}: recovery rebuilds the post-snapshot fills with the primary's execIds`);
  assert.deepEqual(send(rec.fills), afterSnapshot.slice(got), `${label}: after recovery only the ${afterSnapshot.length - got} journaled fills clearing never received may go out`);
  assert.deepEqual(send(recoverPipeline(snap, journal, 8).fills), [], `${label}: a second recovery from the same files delivers nothing`);
  send(feed(rec.pipeline, frames, crash, frames.length, rnd));
  assert.equal(new Set(wire.map((f) => f.execId)).size, wire.length, `${label}: an execution reached clearing twice`);
  assert.deepEqual(wire, want.fills, `${label}: clearing must receive the uninterrupted run's fills, each once and in order`);
  assert.deepEqual([...ledger.keys()], want.fills.map((f) => f.execId), `${label}: ledger keys are the execIds in delivery order`);
  assert.deepEqual([...ledger.values()], want.fills, `${label}: the ledger holds each execution as delivered`);
  assert.deepEqual(bookDepth(rec.pipeline), want.depth, `${label}: resting depth after the crash differs from the scan oracle`);
  checkConservation(frames, wire, bookDepth(rec.pipeline));
  return afterSnapshot.length;
}

test("[INV-7] clearing receives each execution once across a crash: delivered fills are not sent again and journaled undelivered fills are sent once", () => {
  // One taker, two makers, and the crash falls between the two deliveries.
  const p = createPipeline(4);
  const ledger = new Map();
  ingestFrame(p, order("s1", "sell", 100, 2));
  ingestFrame(p, order("s2", "sell", 100, 3));
  assert.deepEqual(deliverFills(ledger, drainAndMatch(p, 2)), []);
  const snap = JSON.parse(JSON.stringify(takeSnapshot(p)));
  ingestFrame(p, order("b1", "buy", 100, 5));
  const live = drainAndMatch(p, 1);
  const first = { execId: "3:s1", seq: 3, taker: "b1", maker: "s1", price: 100, qty: 2 };
  const second = { execId: "3:s2", seq: 3, taker: "b1", maker: "s2", price: 100, qty: 3 };
  assert.deepEqual(live, [first, second]);
  assert.deepEqual(deliverFills(ledger, [live[0]]), [first], "the primary delivers 3:s1 and dies before 3:s2");
  const rec = recoverPipeline(snap, JSON.parse(JSON.stringify(p.journal)), 4);
  assert.deepEqual(rec.fills, [first, second], "replay rebuilds both executions under the same execIds");
  assert.deepEqual(deliverFills(ledger, rec.fills), [second], "3:s1 was delivered before the crash; only 3:s2 is still owed");
  assert.deepEqual(deliverFills(ledger, rec.fills), [], "delivering the recovered fills again hands over nothing");
  assert.deepEqual([...ledger.values()], [first, second]);
  assert.equal([...ledger.values()].reduce((n, f) => n + f.qty, 0), 5, "clearing books 5 lots for b1, not 7 or 10");

  let split = 0;
  for (const seed of [41, 42, 43, 44]) split += clearingAcrossCrash(seed, `seed=${seed}`) >= 2 ? 1 : 0;
  assert.ok(split >= 3, "the fixed flows must leave both delivered and undelivered post-snapshot fills at the crash");
});

test("[INV-8] a runtime-seeded order flow agrees with the scan oracle through matching, crash recovery and clearing delivery", () => {
  const seed = randomInt(1, 0x7fffffff);
  for (let k = 0; k < 3; k++) {
    const flowSeed = (seed + k * 104729) % 0x7fffffff;
    const label = `seed=${seed} flow=${k}`;
    const frames = makeFlow(flowSeed, 70);
    const want = oracleRun(frames);
    const p = createPipeline(8);
    const fills = feed(p, frames, 0, frames.length, mulberry32(flowSeed + 17));
    assert.deepEqual(fills, want.fills, `${label}: fills differ from the scan oracle`);
    assert.deepEqual(bookDepth(p), want.depth, `${label}: resting depth differs from the scan oracle`);
    const cold = recoverPipeline(takeSnapshot(createPipeline(8)), p.journal, 8);
    assert.deepEqual(cold.fills, want.fills, `${label}: a replay from an empty snapshot must rebuild every fill`);
    assert.deepEqual(bookDepth(cold.pipeline), want.depth, `${label}: replayed depth differs from the scan oracle`);
    clearingAcrossCrash(flowSeed, label);
  }
});
