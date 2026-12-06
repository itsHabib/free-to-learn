import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { scheduleStep, executeSharedBankAccess, runTiledKernel } from "./solution.mjs";

const NAMES = ["LOAD", "GATHER", "STORE", "BARRIER", "REDUCE"];
const row = (length, make) => Array.from({ length }, make);

// One seed is drawn fresh on every run, so a table of memorised answers for the fixed seeds
// cannot pass. A failing check prints `seed=...` so the same kernels can be replayed.
const RUNTIME_SEED = crypto.randomInt(1, 0x7fffffff);

// Deterministic xorshift generator: one seed always draws the same scoreboards, accesses and kernels.
function dice(seed) {
  let s = seed >>> 0;
  return (sides) => {
    s = (s ^ (s << 13)) >>> 0;
    s = (s ^ (s >>> 17)) >>> 0;
    s = (s ^ (s << 5)) >>> 0;
    return s % sides;
  };
}

// Pixels and weights are always >= 1, so a warp that computes on registers that still read zero
// can never land on the right sum by accident.
function makeKernel(roll, { warps, lanes, table, numBanks, maxLatency }) {
  return {
    tiles: row(warps, () => row(lanes, () => 1 + roll(9))),
    weights: row(table, () => 1 + roll(7)),
    picks: row(warps, () => row(lanes, () => roll(table))),
    latency: row(warps, () => roll(maxLatency + 1)),
    numBanks,
  };
}

function seededKernels(seed, rounds) {
  const roll = dice(seed);
  return row(rounds, () => {
    const lanes = roll(2) === 0 ? 4 : 8;
    const shape = {
      lanes,
      warps: 1 + roll(Math.min(lanes, 6)),
      table: 3 + roll(6),
      numBanks: [1, 2, 4, 8][roll(4)],
      maxLatency: roll(10),
    };
    return makeKernel(roll, shape);
  });
}

// Scalar oracle: each tile's weighted sum with no warps, banks or scheduling involved.
function scalarSums(cfg) {
  return cfg.tiles.map((tile, w) => tile.reduce((acc, pixel, lane) => acc + pixel * cfg.weights[cfg.picks[w][lane]], 0));
}

// Bank oracle: how many distinct addresses each bank must serve for the active lanes.
function bankLoads(addrs, mask, numBanks) {
  return row(numBanks, (_, bank) => {
    const seen = new Set();
    addrs.forEach((addr, lane) => {
      if ((mask >>> lane) & 1 && addr % numBanks === bank) seen.add(addr);
    });
    return seen.size;
  });
}
const bankCycles = (addrs, mask, numBanks) => Math.max(0, ...bankLoads(addrs, mask, numBanks));

// Timeline oracle: an independent cycle-by-cycle account of the whole kernel.
function timeline(cfg) {
  const n = cfg.tiles.length;
  const lanes = cfg.tiles[0].length;
  const base = cfg.weights.length;
  const pc = new Array(n).fill(0);
  const ready = new Array(n).fill(0);
  const parked = new Array(n).fill(false);
  const reduceAddrs = row(lanes, (_, lane) => base + (lane < n ? lane : 0));
  const rows = [];
  let now = 0;
  let last = -1;
  let arrivals = 0;
  while (pc.some((p) => p < NAMES.length)) {
    let pick = -1;
    for (let k = 1; k <= n && pick < 0; k++) {
      const w = (last + k) % n;
      if (pc[w] < NAMES.length && !parked[w] && ready[w] <= now) pick = w;
    }
    if (pick < 0) {
      rows.push({ cycle: now, warp: -1, phase: "IDLE", cost: 1 });
      now += 1;
      continue;
    }
    const phase = NAMES[pc[pick]];
    let cost = 1;
    if (phase === "LOAD") ready[pick] = now + 1 + cfg.latency[pick];
    if (phase === "GATHER") cost = bankCycles(cfg.picks[pick], (1 << lanes) - 1, cfg.numBanks);
    if (phase === "BARRIER") {
      parked[pick] = true;
      arrivals += 1;
      if (arrivals === n) parked.fill(false);
    }
    if (phase === "REDUCE") cost = bankCycles(reduceAddrs, (1 << n) - 1, cfg.numBanks);
    rows.push({ cycle: now, warp: pick, phase, cost });
    now += cost;
    pc[pick] += 1;
    last = pick;
  }
  return { rows, cycles: now };
}

const rowsOf = (run, phase) => run.trace.filter((r) => r.phase === phase);

// Runs `check` on every kernel drawn from `seed`, and names the seed if any of them fails.
function forSeed(seed, rounds, check) {
  try {
    for (const cfg of seededKernels(seed, rounds)) check(cfg, `seed=${seed}`);
  } catch (err) {
    console.error(`seed=${seed}`);
    throw err;
  }
}

test("[INV-1] Two warps with instant loads and conflict-free weights report the scalar sums, one shared total and a 10-cycle trace", () => {
  const cfg = {
    tiles: [[1, 2, 3, 4], [5, 6, 7, 8]],
    weights: [2, 3, 5, 7],
    picks: [[0, 1, 2, 3], [3, 2, 1, 0]],
    latency: [0, 0],
    numBanks: 4,
  };
  const run = runTiledKernel(structuredClone(cfg));
  assert.deepEqual(run.sums, [51, 102]);
  assert.deepEqual(run.totals, [153, 153]);
  assert.equal(run.cycles, 10);
  assert.deepEqual(
    run.trace.map((r) => `${r.warp}:${r.phase}`),
    ["0:LOAD", "1:LOAD", "0:GATHER", "1:GATHER", "0:STORE", "1:STORE", "0:BARRIER", "1:BARRIER", "0:REDUCE", "1:REDUCE"],
  );

  const fresh = () => ({ readyAt: 0, atBarrier: false, done: false });
  assert.deepEqual(scheduleStep([fresh(), fresh()], 0, 0), { warp: 1, idle: false, stalled: [] });

  const shared = [10, 20, 30, 40];
  const access = executeSharedBankAccess(shared, { kind: "read", addrs: [3, 2, 1, 0], mask: 0b1111 }, 4);
  assert.deepEqual(access.values, [40, 30, 20, 10]);
  assert.equal(access.cycles, 1);
});

test("[INV-2] The scoreboard keeps a warp off the issue slot until its tile load has landed, even after a 4096-cycle wait, and the core idles when no warp is ready", () => {
  const roll = dice(0x51ab);
  for (let round = 0; round < 300; round++) {
    const count = 1 + roll(5);
    const cycle = roll(12);
    const last = roll(count + 1) - 1;
    const board = row(count, () => ({ readyAt: roll(14), atBarrier: roll(5) === 0, done: roll(6) === 0 }));
    const live = (w) => !board[w].done && !board[w].atBarrier;
    let want = -1;
    for (let k = 1; k <= count && want < 0; k++) {
      const w = (last + k) % count;
      if (live(w) && board[w].readyAt <= cycle) want = w;
    }
    const waiting = board.map((_, w) => w).filter((w) => live(w) && board[w].readyAt > cycle);
    const got = scheduleStep(structuredClone(board), cycle, last);
    const label = `round ${round}: cycle ${cycle}, last ${last}, board ${JSON.stringify(board)}`;
    assert.equal(got.warp, want, `wrong warp issued, ${label}`);
    assert.equal(got.idle, want === -1, `wrong idle flag, ${label}`);
    assert.deepEqual([...got.stalled].sort((a, b) => a - b), waiting, `wrong stalled list, ${label}`);
  }

  // One warp, three cycles of load latency: the pixels land at cycle 4 and nothing may issue before.
  const solo = { tiles: [[4, 5, 6, 7]], weights: [3, 1, 2, 5], picks: [[0, 1, 2, 3]], latency: [3], numBanks: 4 };
  const run = runTiledKernel(structuredClone(solo));
  assert.deepEqual(
    run.trace.slice(0, 5).map((r) => `${r.cycle}:${r.phase}`),
    ["0:LOAD", "1:IDLE", "2:IDLE", "3:IDLE", "4:GATHER"],
  );
  assert.deepEqual(run.sums, [64]);

  // A slow load is still a valid load. With 4096 cycles of latency the core idles through cycles
  // 1..4096, the GATHER issues at 4097, and the kernel must finish instead of giving up early.
  const far = runTiledKernel({ ...structuredClone(solo), latency: [4096] });
  assert.equal(rowsOf(far, "IDLE").length, 4096, "the core idles for the whole 4096-cycle wait");
  assert.deepEqual(far.trace.slice(-4).map((r) => `${r.cycle}:${r.phase}`), ["4097:GATHER", "4098:STORE", "4099:BARRIER", "4100:REDUCE"]);
  assert.equal(far.cycles, 4101);
  assert.deepEqual(far.sums, [64]);
  assert.deepEqual(far.totals, [64]);

  for (const cfg of seededKernels(0x10ad, 40)) {
    const seeded = runTiledKernel(structuredClone(cfg));
    cfg.tiles.forEach((_, w) => {
      const load = rowsOf(seeded, "LOAD").find((r) => r.warp === w);
      const gather = rowsOf(seeded, "GATHER").find((r) => r.warp === w);
      assert.ok(load && gather, `warp ${w} must issue LOAD and GATHER`);
      const landsAt = load.cycle + 1 + cfg.latency[w];
      assert.ok(gather.cycle >= landsAt, `warp ${w} issued GATHER at cycle ${gather.cycle}; its pixels land at ${landsAt}`);
    });
  }
});

test("[INV-3] A shared access costs the largest count of distinct addresses in one bank; same-address lanes share an access and inactive lanes are free", () => {
  const roll = dice(0xb4a7);
  for (let round = 0; round < 200; round++) {
    const lanes = 8;
    const numBanks = [1, 2, 4, 8][roll(4)];
    const size = 4 + roll(13);
    const shared = row(size, () => roll(1000));
    const addrs = row(lanes, () => roll(size));
    const mask = roll(256);
    const kind = roll(3) === 0 ? "write" : "read";
    const data = row(lanes, () => 1000 + roll(1000));
    const before = [...shared];
    const got = executeSharedBankAccess(shared, { kind, addrs: [...addrs], mask, data: [...data] }, numBanks);
    const label = `round ${round}: ${kind} addrs ${addrs} mask ${mask.toString(2)} banks ${numBanks}`;
    assert.equal(got.cycles, bankCycles(addrs, mask, numBanks), `wrong cycle bill, ${label}`);
    assert.deepEqual(got.bankLoad, bankLoads(addrs, mask, numBanks), `wrong per-bank load, ${label}`);
    const after = [...before];
    const read = new Array(lanes).fill(0);
    for (let lane = 0; lane < lanes; lane++) {
      if (((mask >>> lane) & 1) === 0) continue;
      if (kind === "write") after[addrs[lane]] = data[lane];
      else read[lane] = before[addrs[lane]];
    }
    assert.deepEqual(shared, after, `wrong shared memory contents, ${label}`);
    assert.deepEqual(got.values, read, `wrong lane values, ${label}`);
  }

  const table = [7, 8, 9, 10, 11, 12, 13, 14];
  const bill = (addrs, mask, banks) => executeSharedBankAccess([...table], { kind: "read", addrs, mask }, banks).cycles;
  assert.equal(bill(new Array(8).fill(5), 0xff, 4), 1, "eight lanes reading one address share a single access");
  assert.equal(bill([0, 4, 0, 4, 0, 4, 0, 4], 0xff, 4), 2, "two distinct addresses in bank 0 take two cycles");
  assert.equal(bill([0, 1, 2, 3, 4, 5, 6, 7], 0xff, 1), 8, "one bank serves eight distinct addresses one per cycle");
  assert.equal(bill([0, 1, 2, 3, 4, 5, 6, 7], 0xff, 8), 1, "one address per bank is conflict-free");
  assert.equal(bill([0, 4, 0, 4, 0, 4, 0, 4], 0, 4), 0, "a warp with no active lane is not billed");
});

test("[INV-4] The barrier opens only after every warp has arrived, so every warp reduces the full set of partial sums", () => {
  const checkBarrier = (cfg, run) => {
    const n = cfg.tiles.length;
    const total = scalarSums(cfg).reduce((a, b) => a + b, 0);
    const arrivals = rowsOf(run, "BARRIER");
    assert.equal(arrivals.length, n, "every warp arrives at the barrier exactly once");
    const lastArrival = Math.max(...arrivals.map((r) => r.cycle));
    for (const r of rowsOf(run, "REDUCE")) {
      assert.ok(r.cycle > lastArrival, `warp ${r.warp} reduced at cycle ${r.cycle}; the last warp reached the barrier at ${lastArrival}`);
    }
    assert.deepEqual(run.totals, new Array(n).fill(total), `every warp must see the full total ${total}`);
  };

  // Warp 2 waits 7 cycles for its tile while warps 0 and 1 race ahead to the barrier.
  const slow = {
    tiles: [[1, 2, 3, 4], [2, 2, 2, 2], [9, 8, 7, 6]],
    weights: [1, 2, 3, 4],
    picks: [[0, 1, 2, 3], [0, 1, 2, 3], [3, 2, 1, 0]],
    latency: [0, 0, 7],
    numBanks: 4,
  };
  const run = runTiledKernel(structuredClone(slow));
  assert.deepEqual(run.totals, [130, 130, 130]);
  checkBarrier(slow, run);

  for (const cfg of seededKernels(0xba77, 60)) checkBarrier(cfg, runTiledKernel(structuredClone(cfg)));
});

test("[INV-5] Total cycles and the per-cycle trace match an independent cycle-accounting oracle on 80 fixed-seed kernels, 40 runtime-seeded kernels and a 4096-cycle load", () => {
  const check = (cfg, origin) => {
    const want = timeline(cfg);
    const run = runTiledKernel(structuredClone(cfg));
    const label = `${origin}, latency ${cfg.latency}, banks ${cfg.numBanks}, picks ${JSON.stringify(cfg.picks)}`;
    let clock = 0;
    for (const r of run.trace) {
      assert.equal(r.cycle, clock, `trace rows must be contiguous in time, ${label}`);
      assert.ok(Number.isInteger(r.cost) && r.cost >= 1, `every row holds the slot at least one cycle, ${label}`);
      clock += r.cost;
    }
    assert.equal(run.cycles, clock, `cycles must equal the summed cost of the trace, ${label}`);
    assert.equal(run.cycles, want.cycles, `wrong total cycle count, ${label}`);
    assert.deepEqual(run.trace, want.rows, `trace differs, ${label}`);
  };
  forSeed(0xc1c1e, 80, check);
  forSeed(RUNTIME_SEED, 40, check);

  // Three warps where two wait a long time: the trace still has one row per idle cycle.
  const slowPair = {
    tiles: [[1, 2, 3, 4], [5, 6, 7, 8], [2, 4, 6, 8]],
    weights: [3, 1, 4, 1, 5],
    picks: [[0, 1, 2, 3], [4, 4, 0, 1], [2, 2, 2, 2]],
    latency: [4096, 0, 2500],
    numBanks: 2,
  };
  check(slowPair, "slow-load fixture");
});

test("[INV-6] 120 fixed-seed and 60 runtime-seeded kernels with slow loads, bank conflicts and uneven warp counts match the scalar oracle end to end", () => {
  let warpsChecked = 0;
  const check = (cfg, origin) => {
    const sums = scalarSums(cfg);
    const total = sums.reduce((a, b) => a + b, 0);
    const run = runTiledKernel(structuredClone(cfg));
    const label = `${origin}, latency ${cfg.latency}, banks ${cfg.numBanks}`;
    assert.deepEqual(run.sums, sums, `per-tile sums differ, ${label}`);
    assert.deepEqual(run.totals, new Array(sums.length).fill(total), `grand totals differ, ${label}`);
    for (const phase of NAMES) assert.equal(rowsOf(run, phase).length, sums.length, `each warp issues ${phase} once, ${label}`);
    warpsChecked += sums.length;
  };
  forSeed(0x5ca1a2, 120, check);
  assert.ok(warpsChecked > 200);
  forSeed(RUNTIME_SEED, 60, check);
});
