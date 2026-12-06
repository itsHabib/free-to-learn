// Scoreboarded multi-warp tile kernel with a shared-memory reduction.
//
// Machine model
//   * One issue slot: every cycle the core issues at most one warp instruction, and an
//     instruction that costs k cycles holds the slot for k cycles.
//   * LOAD asks global memory for the warp's tile. The request costs 1 cycle and the pixels land
//     `latency` cycles after that. Until they land the warp's tile registers still read zero, so
//     the scoreboard keeps the warp off the issue slot.
//   * Shared memory is split into banks (bank = address % numBanks). A bank serves one distinct
//     address per cycle; lanes that ask for the same address ride on a single access.
//   * BARRIER parks a warp until every warp of the kernel has reached the barrier.
//
// Every warp runs the same five instructions:
//   LOAD     fetch this warp's tile (one pixel per lane)
//   GATHER   read one weight per lane out of shared memory, multiply, sum the lanes
//   STORE    lane 0 writes the warp's partial sum to shared[partialBase + warp]
//   BARRIER  wait for the other warps' partial sums
//   REDUCE   lane i reads partial sum i; the warp reports its own sum and the grand total
//
// Input contract: config.latency holds one integer per warp in 0..MAX_LATENCY. A slow load is
// valid work, so the scheduler's safety limit is derived from the workload instead of being fixed.

const PHASES = ["LOAD", "GATHER", "STORE", "BARRIER", "REDUCE"];
const MAX_LANES = 16;
const MAX_LATENCY = 65536;

// Upper bound on scheduler steps for an accepted workload. Each warp issues PHASES.length
// instructions and the core can idle no longer than the slowest load, so a run that needs more
// steps than this has warps that can never become runnable.
function stepLimit(latency) {
  const slowest = Math.max(0, ...latency);
  return (slowest + 64) * PHASES.length * latency.length + 4096;
}

// Chooses which warp owns the issue slot at `cycle`. Warps are tried round-robin, starting with
// the one after `lastWarp`. A warp is passed over when it has finished, is parked at the barrier,
// or is still waiting for its load (the last group is reported in `stalled`).
export function scheduleStep(scoreboard, cycle, lastWarp) {
  if (!Array.isArray(scoreboard) || scoreboard.length === 0) {
    throw new TypeError("scoreboard must list at least one warp");
  }
  const count = scoreboard.length;
  const stalled = [];
  let pick = -1;
  for (let k = 1; k <= count; k++) {
    const w = (lastWarp + k + count) % count;
    const entry = scoreboard[w];
    if (entry.done || entry.atBarrier) continue;
    const remaining = entry.readyAt - cycle;
    if (remaining > 1) {
      stalled.push(w);
      continue;
    }
    if (pick === -1) pick = w;
  }
  stalled.sort((a, b) => a - b);
  return { warp: pick, idle: pick === -1, stalled };
}

// Performs one shared-memory instruction for the lanes switched on in access.mask and bills it.
// access = { kind: "read" | "write", addrs: [address per lane], mask, data: [value per lane] }
// When several active lanes write one address, the highest lane's value is the one that stays.
export function executeSharedBankAccess(shared, access, numBanks) {
  if (!Number.isInteger(numBanks) || numBanks < 1) {
    throw new RangeError(`numBanks must be a positive integer, got ${numBanks}`);
  }
  const { kind, addrs, mask, data } = access;
  if (kind !== "read" && kind !== "write") throw new TypeError(`unknown access kind ${kind}`);
  const perBank = Array.from({ length: numBanks }, () => []);
  const values = new Array(addrs.length).fill(0);
  for (let lane = 0; lane < addrs.length; lane++) {
    if (((mask >>> lane) & 1) === 0) continue;
    const addr = addrs[lane];
    if (!Number.isInteger(addr) || addr < 0 || addr >= shared.length) {
      throw new RangeError(`lane ${lane} addresses shared[${addr}], outside 0..${shared.length - 1}`);
    }
    const queue = perBank[addr % numBanks];
    queue.push(addr);
    if (kind === "write") shared[addr] = data[lane];
    else values[lane] = shared[addr];
  }
  const bankLoad = perBank.map((queue) => queue.length);
  return { cycles: Math.max(0, ...bankLoad), bankLoad, values };
}

// One handler per instruction. Each returns the number of cycles the instruction holds the slot.
const ISSUE = {
  LOAD(kernel, w, cycle) {
    const landsAt = cycle + 1 + kernel.latency[w];
    kernel.warps[w].landsAt = landsAt;
    kernel.scoreboard[w].readyAt = landsAt;
    return 1;
  },
  GATHER(kernel, w, cycle) {
    const warp = kernel.warps[w];
    const landed = cycle >= warp.landsAt;
    const request = { kind: "read", addrs: kernel.picks[w], mask: laneMask(kernel.lanes) };
    const access = executeSharedBankAccess(kernel.shared, request, kernel.numBanks);
    warp.acc = 0;
    for (let lane = 0; lane < kernel.lanes; lane++) {
      const pixel = landed ? kernel.tiles[w][lane] : 0;
      warp.acc += pixel * access.values[lane];
    }
    return access.cycles;
  },
  STORE(kernel, w) {
    const slot = kernel.partialBase + w;
    const addrs = new Array(kernel.lanes).fill(slot);
    const data = new Array(kernel.lanes).fill(kernel.warps[w].acc);
    const access = executeSharedBankAccess(kernel.shared, { kind: "write", addrs, mask: 1, data }, kernel.numBanks);
    return access.cycles;
  },
  BARRIER(kernel, w, cycle, step) {
    kernel.scoreboard[w].atBarrier = true;
    kernel.arrived += 1;
    const expected = kernel.count - step.stalled.length;
    if (kernel.arrived >= expected) {
      for (const entry of kernel.scoreboard) entry.atBarrier = false;
    }
    return 1;
  },
  REDUCE(kernel, w) {
    const addrs = Array.from({ length: kernel.lanes }, (_, lane) => kernel.partialBase + (lane < kernel.count ? lane : 0));
    const request = { kind: "read", addrs, mask: laneMask(kernel.count) };
    const access = executeSharedBankAccess(kernel.shared, request, kernel.numBanks);
    kernel.sums[w] = access.values[w];
    kernel.totals[w] = access.values.reduce((sum, value) => sum + value, 0);
    kernel.scoreboard[w].done = true;
    return access.cycles;
  },
};

// Runs the five-instruction kernel on every warp. Returns the per-tile weighted sums, each warp's
// view of the grand total, the cycle count, and one trace row per issued instruction or idle cycle.
export function runTiledKernel(config) {
  const { tiles, weights, picks, latency, numBanks } = checkConfig(config);
  const count = tiles.length;
  const kernel = {
    tiles,
    picks,
    latency,
    numBanks,
    count,
    lanes: tiles[0].length,
    partialBase: weights.length,
    shared: [...weights, ...new Array(count).fill(0)],
    scoreboard: tiles.map(() => ({ readyAt: 0, atBarrier: false, done: false })),
    warps: tiles.map(() => ({ phase: 0, landsAt: 0, acc: 0 })),
    arrived: 0,
    sums: new Array(count).fill(0),
    totals: new Array(count).fill(0),
  };
  const trace = [];
  let cycle = 0;
  let lastWarp = -1;
  let finished = 0;
  const limit = stepLimit(latency);
  for (let steps = 0; finished < count; steps++) {
    if (steps >= limit) throw new Error("kernel did not finish: the remaining warps never became runnable");
    const step = scheduleStep(kernel.scoreboard, cycle, lastWarp);
    if (step.idle) {
      trace.push({ cycle, warp: -1, phase: "IDLE", cost: 1 });
      cycle += 1;
      continue;
    }
    const w = step.warp;
    const phase = PHASES[kernel.warps[w].phase];
    const cost = ISSUE[phase](kernel, w, cycle, step);
    trace.push({ cycle, warp: w, phase, cost });
    cycle += cost;
    kernel.warps[w].phase += 1;
    if (kernel.scoreboard[w].done) finished += 1;
    lastWarp = w;
  }
  return { sums: kernel.sums, totals: kernel.totals, cycles: cycle, trace };
}

function laneMask(lanes) {
  return (1 << lanes) - 1;
}

function checkConfig(config) {
  const { tiles, weights, picks, latency, numBanks } = config ?? {};
  if (!Array.isArray(tiles) || tiles.length === 0) throw new TypeError("config.tiles must hold one tile per warp");
  const lanes = tiles[0].length;
  if (lanes < 1 || lanes > MAX_LANES || tiles.length > lanes) {
    throw new RangeError(`need 1..${MAX_LANES} lanes per warp and no more warps than lanes`);
  }
  if (!Array.isArray(weights) || weights.length === 0) throw new TypeError("config.weights must be a non-empty table");
  for (let w = 0; w < tiles.length; w++) {
    if (tiles[w].length !== lanes || picks?.[w]?.length !== lanes) {
      throw new TypeError(`warp ${w} needs ${lanes} pixels and ${lanes} weight picks`);
    }
    if (!Number.isInteger(latency?.[w]) || latency[w] < 0 || latency[w] > MAX_LATENCY) {
      throw new RangeError(`warp ${w} needs an integer load latency in 0..${MAX_LATENCY}`);
    }
  }
  return { tiles, weights, picks, latency, numBanks };
}
