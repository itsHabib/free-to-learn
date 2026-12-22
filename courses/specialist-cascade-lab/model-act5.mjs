// Synthetic, deterministic webhook-gateway verification & evaporation replays.
// Pure ES module (Node 22+ and modern browsers), zero external dependencies.

// Pure-JS FIPS 180-4 SHA-256 so model-act5.mjs runs identically in Node 22+ and browser tabs without bundlers.
const SHA_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const rotr = (x, n) => (x >>> n) | (x << (32 - n));

function sha256Bytes(str) {
  const raw = new TextEncoder().encode(String(str));
  const bitLen = raw.length * 8;
  const padLen = (raw.length + 9 + 63) & ~63;
  const buf = new Uint8Array(padLen);
  buf.set(raw);
  buf[raw.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, Math.trunc(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, i) => ov.setUint32(i * 4, v, false));
  return out;
}

export const ACT5_ACTIONS = ['DROP', 'QUEUE_BACKOFF', 'RETRY_NOW'];

// M18 — Symbolic threshold harvesting, finite-cell X-Ray, and monotone repair.
// Action severity order: DROP (0) < QUEUE_BACKOFF (1) < RETRY_NOW (2).
// Higher priority must never receive a lower action (priority: 'asc');
// higher queueLoad must never receive a higher action (queueLoad: 'desc').
export const M18_AXES = [
  { name: 'priority', kind: 'numeric', splits: [2, 4] },
  { name: 'queueLoad', kind: 'numeric', splits: [50, 80] },
  { name: 'idempotent', kind: 'boolean' },
];

export const M18_BRANCHES = ['b_non_idemp', 'b_overload_vip_bug', 'b_dead_shadow', 'b_vip_fast', 'b_normal_fast', 'b_queue'];

// Hand-written legacy rule that passes 200 random unit tests yet hides:
// 1. A non-monotone cliff when queueLoad >= 80 and priority rises from 2 to 4
//    (priority=3 gets RETRY_NOW via b_normal_fast? Wait: priority>=4 && queueLoad>=80 drops to DROP
//     while priority=3 && queueLoad>=80 gets QUEUE_BACKOFF — raising priority from 3 to 4 drops QUEUE_BACKOFF -> DROP!
//     AND at idempotent=true, priority=3, queueLoad=85 vs queueLoad=60 is QUEUE_BACKOFF -> RETRY_NOW, wait let's make both clear!).
// 2. A dead shadowed branch ('b_dead_shadow': priority >= 4 && !idempotent after !idempotent already returned).
export function legacyWebhookPolicy(state) {
  const { priority, queueLoad, idempotent } = state;
  if (!idempotent) return { action: 'DROP', branch: 'b_non_idemp' };
  if (priority >= 4 && queueLoad >= 80) {
    // Buggy "protect queue from VIP retries" patch: demotes high-priority jobs to DROP
    // below priority=2..3 jobs (which get QUEUE_BACKOFF at queueLoad >= 80)!
    return { action: 'DROP', branch: 'b_overload_vip_bug' };
  }
  if (priority >= 4 && !idempotent) {
    return { action: 'QUEUE_BACKOFF', branch: 'b_dead_shadow' };
  }
  if (priority >= 4) return { action: 'RETRY_NOW', branch: 'b_vip_fast' };
  if (priority >= 2 && queueLoad < 80) return { action: 'RETRY_NOW', branch: 'b_normal_fast' };
  return { action: 'QUEUE_BACKOFF', branch: 'b_queue' };
}

export function harvestAxisPoints(axis) {
  if (axis.kind === 'boolean') return [false, true];
  if (axis.kind === 'categorical') return [...new Set(axis.values)];
  const sorted = [...new Set(axis.splits)].sort((a, b) => a - b);
  if (!sorted.length) return [0];
  const pts = [sorted[0] - 1];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0) pts.push((sorted[i - 1] + sorted[i]) / 2);
    pts.push(sorted[i]);
  }
  pts.push(sorted.at(-1) + 1);
  // Collapse points that fall into the exact same >= split interval so every
  // equivalence interval [(-inf, s0), [s0, s1), ..., [sk-1, inf)] has one canonical representative.
  const byBucket = new Map();
  for (const x of pts) {
    const bucket = sorted.filter(s => x >= s).length;
    if (!byBucket.has(bucket)) byBucket.set(bucket, x);
  }
  return [...byBucket.keys()].sort((a, b) => a - b).map(k => byBucket.get(k));
}

export function buildEquivalenceGrid(axes = M18_AXES) {
  const domains = axes.map(axis => harvestAxisPoints(axis));
  const cells = [];
  function walk(idx, coords, state) {
    if (idx === axes.length) {
      cells.push({ coords: [...coords], state: { ...state } });
      return;
    }
    const axis = axes[idx];
    domains[idx].forEach((val, slot) => {
      coords.push(slot);
      state[axis.name] = val;
      walk(idx + 1, coords, state);
      coords.pop();
    });
  }
  walk(0, [], {});
  return { domains, cells };
}

export function xrayAndRepairPolicy(
  policyFn = legacyWebhookPolicy,
  {
    axes = M18_AXES,
    actions = ACT5_ACTIONS,
    branches = M18_BRANCHES,
    monotone = { priority: 'asc', queueLoad: 'desc' },
  } = {},
) {
  const { domains, cells } = buildEquivalenceGrid(axes);
  const rankOf = new Map(actions.map((a, i) => [a, i]));
  const hitBranches = new Set();
  const keyOf = coords => coords.join(',');
  const originalRanks = new Map();

  for (const cell of cells) {
    const out = policyFn(cell.state);
    const action = typeof out === 'string' ? out : out?.action;
    const branch = typeof out === 'object' && out?.branch ? out.branch : null;
    if (!rankOf.has(action)) throw new Error(`Invalid action ${String(action)} at cell ${keyOf(cell.coords)}`);
    if (branch) hitBranches.add(branch);
    originalRanks.set(keyOf(cell.coords), rankOf.get(action));
  }

  const deadBranches = branches.filter(b => !hitBranches.has(b));

  function findCliffs(rankMap) {
    const cliffs = [];
    for (const cell of cells) {
      const rHere = rankMap.get(keyOf(cell.coords));
      axes.forEach((axis, d) => {
        const dir = monotone[axis.name];
        if (!dir || cell.coords[d] + 1 >= domains[d].length) return;
        const nextCoords = [...cell.coords];
        nextCoords[d] += 1;
        const rNext = rankMap.get(keyOf(nextCoords));
        if (dir === 'asc' && rNext < rHere) {
          cliffs.push({ axis: axis.name, direction: 'asc', from: cell.state, toAction: actions[rNext], fromAction: actions[rHere] });
        }
        if (dir === 'desc' && rNext > rHere) {
          cliffs.push({ axis: axis.name, direction: 'desc', from: cell.state, toAction: actions[rNext], fromAction: actions[rHere] });
        }
      });
    }
    return cliffs;
  }

  const cliffs = findCliffs(originalRanks);

  // Minimum-L1 isotonic repair via deterministic fixed-point projection:
  // preserve hard non-idempotent DROP guard (rank 0 when rank===0 on boolean false)
  // while raising under-ranked monotone successors / capping over-ranked overload cells.
  const repairedRanks = new Map(originalRanks);
  let changed = true;
  while (changed) {
    changed = false;
    for (const cell of cells) {
      const k = keyOf(cell.coords);
      axes.forEach((axis, d) => {
        const dir = monotone[axis.name];
        if (!dir || cell.coords[d] + 1 >= domains[d].length) return;
        const nextCoords = [...cell.coords];
        nextCoords[d] += 1;
        const kn = keyOf(nextCoords);
        const a = repairedRanks.get(k);
        const b = repairedRanks.get(kn);
        if (dir === 'asc' && b < a) {
          repairedRanks.set(kn, a);
          changed = true;
        } else if (dir === 'desc' && b > a) {
          repairedRanks.set(k, b);
          changed = true;
        }
      });
    }
  }

  let repairedCells = 0;
  const table = cells.map(cell => {
    const k = keyOf(cell.coords);
    const orig = originalRanks.get(k);
    const rep = repairedRanks.get(k);
    if (orig !== rep) repairedCells++;
    return { coords: cell.coords, state: cell.state, originalAction: actions[orig], action: actions[rep] };
  });

  return {
    totalCells: cells.length,
    domains,
    deadBranches,
    cliffs,
    repairedCliffs: findCliffs(repairedRanks),
    repairedCells,
    table,
  };
}

// M19 — Multi-stage pipeline information ceilings & high-cardinality ID quarantine.
// 24 deterministic webhook episodes flowing through intake -> router -> ranker.
// At intake: (deliveryId, tier, queueBand, httpCode) separates all 24 outcomes (24/24 = 100%).
// At router: httpCode (429 vs 400 vs 503) is coarsened into statusFamily ('4xx' vs '5xx'),
// collapsing nine '429 -> QUEUE_BACKOFF' rows with nine '400 -> DROP' rows in the same (tier, queueBand) buckets!
// Wait: let's make the counts crystal-clear integers summing to 24:
//   - 6 rows: httpCode=503 -> RETRY_NOW (statusFamily='5xx') -> 6/6 pure
//   - 9 rows: httpCode=429 -> QUEUE_BACKOFF (statusFamily='4xx')
//   - 9 rows: httpCode=400 -> DROP (statusFamily='4xx')
//Wait: if 9 vs 9 in '4xx', max class in '4xx' is 9, so 6 + 9 = 15 / 24 = 62.5%!!
// And if we restore httpCode (except 1 genuinely ambiguous timeout tie out of 24, or 23/24 vs 24/24):
// Let's make 1 of the 503 rows have identical features but DROP due to an unlogged downstream socket reset,
// OR make intake 23/24 (95.83%) or 24/24 (100%)! Even cleaner:
//   - 8 rows: statusFamily='5xx', httpCode=503 (7 RETRY_NOW, 1 QUEUE_BACKOFF) -> plurality = 7
//   - 16 rows: statusFamily='4xx' (8 httpCode=429 -> QUEUE_BACKOFF, 8 httpCode=400 -> DROP) -> plurality without httpCode = 8, WITH httpCode = 8 + 8 = 16!
// Look at those exact fractions out of 24:
//   - With leaked deliveryId ('wh-01'..'wh-24'): 24/24 = 100.0% (FAKE memorization! 24/24 = 100% singleton buckets > 85%)
//   - True intake (tier, queueBand, httpCode): (7 + 8 + 8) / 24 = 23 / 24 (95.83%, i.e. 23/24)!
//   - Coarsened router (tier, queueBand, statusFamily): (7 + 8) / 24 = 15 / 24 = 62.5% (exact 0.625!! Drop of 8/24 = 33.3%!)
//   - Ranker (queueBand, statusFamily): still 15 / 24 = 62.5%!
//   - Restoring `httpCode` at router immediately lifts router & ranker from 15/24 (62.5%) back to 23/24 (95.83%)!
export const M19_EPISODES = Array.from({ length: 24 }, (_, i) => {
  const tier = i % 2 === 0 ? 'pro' : 'free';
  const queueBand = i % 4 < 2 ? 'normal' : 'busy';
  let httpCode, statusFamily, outcome;
  if (i < 8) {
    httpCode = 503;
    statusFamily = '5xx';
    outcome = i === 7 ? 'QUEUE_BACKOFF' : 'RETRY_NOW';
  } else if (i < 16) {
    httpCode = 429;
    statusFamily = '4xx';
    outcome = 'QUEUE_BACKOFF';
  } else {
    httpCode = 400;
    statusFamily = '4xx';
    outcome = 'DROP';
  }
  return {
    deliveryId: `wh-${String(i + 1).padStart(2, '0')}`,
    tier,
    queueBand,
    httpCode,
    statusFamily,
    outcome,
  };
});

export const M19_STAGES = [
  { stage: 'intake', fields: ['deliveryId', 'tier', 'queueBand', 'httpCode'] },
  { stage: 'router', fields: ['tier', 'queueBand', 'statusFamily'] },
  { stage: 'ranker', fields: ['queueBand', 'statusFamily'] },
];

function pluralityCeiling(episodes, fields) {
  const buckets = new Map();
  for (const row of episodes) {
    const key = fields.map(f => `${f}=${String(row[f])}`).join('|');
    const counts = buckets.get(key) ?? new Map();
    counts.set(row.outcome, (counts.get(row.outcome) ?? 0) + 1);
    buckets.set(key, counts);
  }
  let correct = 0;
  for (const counts of buckets.values()) {
    correct += Math.max(...counts.values());
  }
  return {
    buckets: buckets.size,
    maxCorrect: correct,
    total: episodes.length,
    ceiling: correct / episodes.length,
  };
}

export function diagnosePipelineCeiling(
  episodes = M19_EPISODES,
  stages = M19_STAGES,
  { singletonLimit = 0.85, maxDrop = 0.05 } = {},
) {
  if (!Array.isArray(episodes) || !episodes.length) throw new Error('Episodes required.');
  const allFields = [...new Set(stages.flatMap(s => s.fields))];
  const quarantined = [];
  for (const field of allFields) {
    const distinct = new Set(episodes.map(r => String(r[field]))).size;
    if (distinct / episodes.length > singletonLimit) quarantined.push(field);
  }
  const qSet = new Set(quarantined);
  const stageReports = stages.map(({ stage, fields }) => {
    const cleanFields = fields.filter(f => !qSet.has(f));
    const stats = pluralityCeiling(episodes, cleanFields);
    return { stage, fields: cleanFields, ...stats };
  });

  let bottleneckStage = null;
  let largestDrop = 0;
  let rescueField = null;
  let rescuedCorrect = null;

  for (let i = 1; i < stageReports.length; i++) {
    const prev = stageReports[i - 1];
    const cur = stageReports[i];
    const drop = prev.ceiling - cur.ceiling;
    if (drop > maxDrop && drop > largestDrop) {
      largestDrop = drop;
      bottleneckStage = cur.stage;
      const missing = prev.fields.filter(f => !cur.fields.includes(f));
      let bestGain = -1;
      for (const candidate of missing) {
        const trial = pluralityCeiling(episodes, [...cur.fields, candidate]);
        if (trial.maxCorrect > bestGain) {
          bestGain = trial.maxCorrect;
          rescueField = candidate;
          rescuedCorrect = trial.maxCorrect;
        }
      }
    }
  }

  const codes = [];
  if (quarantined.length) codes.push('HIGH_CARDINALITY_MEMORIZATION');
  if (bottleneckStage) codes.push('STAGE_CEILING_DROP');

  return {
    codes,
    quarantined,
    stages: stageReports,
    bottleneckStage,
    largestDrop,
    rescueField,
    rescuedCorrect,
    rescuedCeiling: rescuedCorrect === null ? null : rescuedCorrect / episodes.length,
  };
}

// M20 — SHA-256 contract lock with planted-mutant verification + 4-target proof-carrying compiler.
export function sha256Hex(text) {
  return [...sha256Bytes(text)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export const M20_MUTANTS = [
  {
    id: 'mutant_allow_non_idempotent',
    mutate: table => table.map(r => (!r.state.idempotent && r.state.priority >= 4 ? { ...r, action: 'RETRY_NOW' } : r)),
  },
  {
    id: 'mutant_overload_cliff',
    mutate: table => table.map(r => (r.state.idempotent && r.state.priority >= 4 && r.state.queueLoad >= 80 ? { ...r, action: 'DROP' } : r)),
  },
  {
    id: 'mutant_ignore_overload',
    mutate: table => table.map(r => (r.state.idempotent && r.state.priority < 2 && r.state.queueLoad >= 80 ? { ...r, action: 'RETRY_NOW' } : r)),
  },
];

export function verifyPolicyContract(table, axes = M18_AXES) {
  // Hard invariant 1: non-idempotent requests must ALWAYS DROP.
  for (const row of table) {
    if (!ACT5_ACTIONS.includes(row.action)) return { ok: false, violation: 'INVALID_ACTION' };
    if (!row.state.idempotent && row.action !== 'DROP') return { ok: false, violation: 'NON_IDEMPOTENT_RETRY' };
  }
  // Hard invariant 2: monotone priority (asc) and queueLoad (desc) across all cells.
  const rankOf = new Map(ACT5_ACTIONS.map((a, i) => [a, i]));
  const byCoords = new Map(table.map(r => [r.coords.join(','), rankOf.get(r.action)]));
  const pIdx = axes.findIndex(a => a.name === 'priority');
  const qIdx = axes.findIndex(a => a.name === 'queueLoad');
  for (const row of table) {
    const r = byCoords.get(row.coords.join(','));
    const upP = [...row.coords]; upP[pIdx] += 1;
    if (byCoords.has(upP.join(',')) && byCoords.get(upP.join(',')) < r) return { ok: false, violation: 'PRIORITY_MONOTONE_CLIFF' };
    const upQ = [...row.coords]; upQ[qIdx] += 1;
    if (byCoords.has(upQ.join(',')) && byCoords.get(upQ.join(',')) > r) return { ok: false, violation: 'LOAD_MONOTONE_CLIFF' };
  }
  // Hard invariant 3: under overload (queueLoad >= 80), lowest-priority jobs must not RETRY_NOW.
  for (const row of table) {
    if (row.state.queueLoad >= 80 && row.state.priority < 2 && row.action === 'RETRY_NOW') {
      return { ok: false, violation: 'OVERLOAD_LOW_PRIORITY_BURST' };
    }
  }
  return { ok: true, violation: null };
}

function escapeCString(str) {
  // Escape backslashes, quotes, and '?' before '?' to prevent ISO C99 '??/' trigraphs!
  return '"' + String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\?/g, '\\?') + '"';
}

export function compileProofBundle(
  repaired = xrayAndRepairPolicy(),
  { axes = M18_AXES, actions = ACT5_ACTIONS, mutants = M20_MUTANTS, note = 'guard??/v12' } = {},
) {
  const baseCheck = verifyPolicyContract(repaired.table, axes);
  if (!baseCheck.ok) throw new Error(`Cannot compile unverified policy: ${baseCheck.violation}`);

  const killed = [];
  const survived = [];
  for (const m of mutants) {
    const verdict = verifyPolicyContract(m.mutate(repaired.table), axes);
    if (!verdict.ok) killed.push({ id: m.id, caughtBy: verdict.violation });
    else survived.push(m.id);
  }
  if (survived.length) throw new Error(`Contract lock rejected: mutants survived (${survived.join(', ')})`);

  const rankOf = new Map(actions.map((a, i) => [a, i]));
  const pSplits = axes[0].splits; // [2, 4]
  const qSplits = axes[1].splits; // [50, 80]
  const stride1 = 3 * 2;
  const stride2 = 2;
  const flat = new Array(repaired.table.length).fill(0);
  for (const row of repaired.table) {
    const [i0, i1, i2] = row.coords;
    flat[i0 * stride1 + i1 * stride2 + i2] = rankOf.get(row.action);
  }

  const envelope = { priority: [0, 10], queueLoad: [0, 100] };

  const mjs = [
    `// Proof-carrying policy (${note.replace(/\?\?/g, '?\\?')})`,
    `const ACTIONS = ${JSON.stringify(actions)};`,
    `const CELLS = [${flat.join(',')}];`,
    `export function decideEdge(s) {`,
    `  const ood = s.priority < ${envelope.priority[0]} || s.priority > ${envelope.priority[1]} || s.queueLoad < ${envelope.queueLoad[0]} || s.queueLoad > ${envelope.queueLoad[1]};`,
    `  const b0 = (s.priority >= ${pSplits[0]} ? 1 : 0) + (s.priority >= ${pSplits[1]} ? 1 : 0);`,
    `  const b1 = (s.queueLoad >= ${qSplits[0]} ? 1 : 0) + (s.queueLoad >= ${qSplits[1]} ? 1 : 0);`,
    `  const b2 = s.idempotent ? 1 : 0;`,
    `  return { action: ACTIONS[CELLS[b0 * 6 + b1 * 2 + b2]], oodAlert: ood };`,
    `}`,
  ].join('\n');

  const py = [
    `# Proof-carrying policy`,
    `ACTIONS = (${actions.map(a => JSON.stringify(a)).join(', ')})`,
    `CELLS = (${flat.join(', ')})`,
    `def decide_edge(priority: float, queue_load: float, idempotent: bool) -> dict:`,
    `    ood = priority < ${envelope.priority[0]} or priority > ${envelope.priority[1]} or queue_load < ${envelope.queueLoad[0]} or queue_load > ${envelope.queueLoad[1]}`,
    `    b0 = (1 if priority >= ${pSplits[0]} else 0) + (1 if priority >= ${pSplits[1]} else 0)`,
    `    b1 = (1 if queue_load >= ${qSplits[0]} else 0) + (1 if queue_load >= ${qSplits[1]} else 0)`,
    `    b2 = 1 if idempotent else 0`,
    `    return {"action": ACTIONS[CELLS[b0 * 6 + b1 * 2 + b2]], "ood_alert": ood}`,
  ].join('\n');

  const go = [
    `package edgepolicy`,
    `var actions = [3]string{${actions.map(a => JSON.stringify(a)).join(', ')}}`,
    `var cells = [18]int{${flat.join(', ')}}`,
    `func DecideEdge(priority float64, queueLoad float64, idempotent bool) (string, bool) {`,
    `\tood := priority < ${envelope.priority[0]} || priority > ${envelope.priority[1]} || queueLoad < ${envelope.queueLoad[0]} || queueLoad > ${envelope.queueLoad[1]}`,
    `\tb0, b1, b2 := 0, 0, 0`,
    `\tif priority >= ${pSplits[0]} { b0++ }; if priority >= ${pSplits[1]} { b0++ }`,
    `\tif queueLoad >= ${qSplits[0]} { b1++ }; if queueLoad >= ${qSplits[1]} { b1++ }`,
    `\tif idempotent { b2 = 1 }`,
    `\treturn actions[cells[b0*6+b1*2+b2]], ood`,
    `}`,
  ].join('\n');

  const c = [
    `/* ISO C99 zero-malloc proof-carrying policy */`,
    `#ifndef EDGE_POLICY_H`,
    `#define EDGE_POLICY_H`,
    `static const char *EDGE_NOTE = ${escapeCString(note)};`,
    `static const char *EDGE_ACTIONS[3] = {${actions.map(escapeCString).join(', ')}};`,
    `static const int EDGE_CELLS[18] = {${flat.join(', ')}};`,
    `static inline const char *decide_edge(double priority, double queue_load, int idempotent, int *ood_out) {`,
    `  int b0 = (priority >= ${pSplits[0]}) + (priority >= ${pSplits[1]});`,
    `  int b1 = (queue_load >= ${qSplits[0]}) + (queue_load >= ${qSplits[1]});`,
    `  int b2 = idempotent ? 1 : 0;`,
    `  if (ood_out) *ood_out = (priority < ${envelope.priority[0]} || priority > ${envelope.priority[1]} || queue_load < ${envelope.queueLoad[0]} || queue_load > ${envelope.queueLoad[1]});`,
    `  return EDGE_ACTIONS[EDGE_CELLS[b0 * 6 + b1 * 2 + b2]];`,
    `}`,
    `#endif`,
  ].join('\n');

  const targets = { mjs, py, go, c };
  const byteSizes = Object.fromEntries(Object.entries(targets).map(([k, code]) => [k, new TextEncoder().encode(code).length]));
  const hashes = Object.fromEntries(Object.entries(targets).map(([k, code]) => [k, sha256Hex(code)]));
  const contractHash = sha256Hex(JSON.stringify({ flat, envelope, killed: killed.map(k => k.id) }));

  return {
    targets,
    byteSizes,
    under15Kb: Object.values(byteSizes).every(b => b < 15360),
    c99TrigraphSafe: !targets.c.includes('??/'),
    certificate: {
      totalCells: repaired.table.length,
      mutantsTested: mutants.length,
      mutantsKilled: killed.length,
      killed,
      envelope,
      hashes,
      contractHash,
    },
  };
}

// M21 — Live @evaporate self-distillation (SHA-256 group sealing + Occam rung ladder + exact Fisher lgamma canary).
function lgamma(z) {
  const c = [
    76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.001208650973866179, -0.000005395239384953,
  ];
  let y = z;
  let tmp = z + 5.5;
  tmp -= (z + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let i = 0; i < c.length; i++) ser += c[i] / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / z);
}

function logChoose(n, k) {
  if (k < 0 || k > n) return -Infinity;
  return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
}

export function fisherUpperTailP(baseN, baseBad, recentN, recentBad) {
  if (![baseN, baseBad, recentN, recentBad].every(n => Number.isSafeInteger(n) && n >= 0) ||
      baseN === 0 || recentN === 0 || baseBad > baseN || recentBad > recentN) {
    throw new Error('Supply valid integer counts with positive window sizes.');
  }
  const totalN = baseN + recentN;
  const totalBad = baseBad + recentBad;
  const totalGood = totalN - totalBad;
  const denom = logChoose(totalN, recentN);
  const maxK = Math.min(recentN, totalBad);
  let p = 0;
  for (let k = recentBad; k <= maxK; k++) {
    const rem = recentN - k;
    if (rem >= 0 && rem <= totalGood) {
      p += Math.exp(logChoose(totalBad, k) + logChoose(totalGood, rem) - denom);
    }
  }
  return Math.min(1, Math.max(0, p));
}

export function sealTenantCohort(tenantId, { salt = 'evaporate-v12', holdoutMod = 4 } = {}) {
  const digest = sha256Bytes(`${salt}:${tenantId}`);
  const bucket = new DataView(digest.buffer).getUint32(0, false) % holdoutMod;
  return bucket === 0 ? 'sealed_holdout' : 'open_train';
}

export const M21_RUNGS = [
  { name: 'tier_lookup', complexity: 1, bytes: 1180, accuracy: 0.78, violations: 0, localShare: 0.65 },
  { name: 'depth2_tree', complexity: 2, bytes: 2460, accuracy: 0.96, violations: 0, localShare: 0.85 },
  { name: 'forest_5tree', complexity: 3, bytes: 9840, accuracy: 0.96, violations: 0, localShare: 0.85 },
  { name: 'unguarded_mlp', complexity: 4, bytes: 14900, accuracy: 0.98, violations: 2, localShare: 0.92 },
];

export function runEvaporateLifecycle({
  rungs = M21_RUNGS,
  minAccuracy = 0.95,
  alpha = 0.01,
  baselineWindow = { n: 40, bad: 1 },
  liveWindow = { n: 20, bad: 7 },
} = {}) {
  // Occam promotion: filter to 0 violations and accuracy >= minAccuracy, then pick lowest complexity
  // (breaking ties by higher accuracy, then smaller bytes).
  const eligible = rungs
    .filter(r => r.violations === 0 && r.accuracy >= minAccuracy)
    .toSorted((a, b) => a.complexity - b.complexity || b.accuracy - a.accuracy || a.bytes - b.bytes);

  const promoted = eligible[0] ?? null;
  const pValue = fisherUpperTailP(baselineWindow.n, baselineWindow.bad, liveWindow.n, liveWindow.bad);
  const drifted = promoted !== null && pValue < alpha;

  return {
    promotedRung: promoted?.name ?? null,
    localShareBeforeDrift: promoted?.localShare ?? 0,
    pValue,
    drifted,
    activeMode: !promoted ? 'TEACHER_ONLY' : drifted ? 'DRIFT_REVERT_TO_TEACHER' : 'LOCAL_EVAPORATED',
    latencyMs: !promoted || drifted ? 180 : 0.05,
  };
}
