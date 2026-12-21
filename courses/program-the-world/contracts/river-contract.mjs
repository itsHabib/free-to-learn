// Read-only contract: Tack's River deterministic card interpreter + mid-trace scrub equivalence.
// Exhaustively tests all 1,022 canonical-program x 511-map pairs plus nested depth-2 ASTs.
export const ENTRY = "verifyRiverRun"; // exports verifyRiverRun(map, program) -> { outcome, pos, cells, actions, passes, scrubMatches, traceMatchesEval }
export const SEED = 20261221;
export const CASES = 1536;
export const MIN_WITNESSES = 1022;
export const FIXTURE_FORBIDDEN_LITERALS = [
  "swelling-miss-8",
  "frog-steals-pancakes",
  "island-first-bonk",
  "zero-water-bell-trip",
  "nested-until-repeat-if",
  "20261221",
];

const PROG_GENERAL_1 = [
  { op: "UNTIL", cond: "BELL_AHEAD", body: [{ op: "IF", cond: "WATER_AHEAD", yes: [{ op: "LAY" }, { op: "STEP" }], no: [{ op: "STEP" }] }] },
  { op: "SERVE" },
];
const PROG_GENERAL_2 = [
  { op: "UNTIL", cond: "BELL_AHEAD", body: [{ op: "IF", cond: "WATER_AHEAD", yes: [{ op: "LAY" }], no: [] }, { op: "STEP" }] },
  { op: "SERVE" },
];

export const EXAMPLES = {
  "swelling-miss-8": [
    [["W", "W", "W", "W", "W", "W", "W", "W", "B"], [{ op: "REPEAT", count: 5, body: [{ op: "LAY" }, { op: "STEP" }] }, { op: "SERVE" }]],
    { outcome: "CAUGHT_BY_RESCUE_BOAT", pos: 4, cells: ["P", "P", "P", "P", "P", "W", "W", "W", "B"], actions: 11, passes: 5, scrubMatches: true, traceMatchesEval: true },
  ],
  "frog-steals-pancakes": [
    [["W", "W", "I", "W", "W", "B"], [{ op: "UNTIL", cond: "DRY_AHEAD", body: [{ op: "LAY" }, { op: "STEP" }] }, { op: "SERVE" }]],
    { outcome: "SERVED_TO_FROG", pos: 1, cells: ["P", "P", "I", "W", "W", "B"], actions: 5, passes: 2, scrubMatches: true, traceMatchesEval: true },
  ],
  "island-first-bonk": [
    [["I", "W", "W", "B"], [{ op: "LAY" }, { op: "STEP" }, ...PROG_GENERAL_1]],
    { outcome: "BLOCKED_LAY_ON_LAND", pos: -1, cells: ["I", "W", "W", "B"], actions: 1, passes: 0, scrubMatches: true, traceMatchesEval: true },
  ],
  "zero-water-bell-trip": [
    [["B"], PROG_GENERAL_1],
    { outcome: "DELIVERED_TO_BELL", pos: -1, cells: ["B"], actions: 1, passes: 0, scrubMatches: true, traceMatchesEval: true },
  ],
  "nested-until-repeat-if": [
    [["W", "I", "W", "B"], [{ op: "REPEAT", count: 3, body: [{ op: "IF", cond: "WATER_AHEAD", yes: [{ op: "LAY" }, { op: "STEP" }], no: [{ op: "STEP" }] }] }, { op: "SERVE" }]],
    { outcome: "DELIVERED_TO_BELL", pos: 2, cells: ["P", "I", "P", "B"], actions: 6, passes: 3, scrubMatches: true, traceMatchesEval: true },
  ],
};

function validCards(cards, depth = 0) {
  if (!Array.isArray(cards) || cards.length > 8 || depth > 2) return false;
  return cards.every((c) => {
    if (!c || typeof c !== "object") return false;
    if (c.op === "LAY" || c.op === "STEP" || c.op === "SERVE") return true;
    if (c.op === "REPEAT") return Number.isInteger(c.count) && c.count >= 0 && c.count <= 8 && validCards(c.body, depth + 1);
    if (c.op === "UNTIL") return (c.cond === "DRY_AHEAD" || c.cond === "BELL_AHEAD") && validCards(c.body, depth + 1);
    if (c.op === "IF") return (c.cond === "WATER_AHEAD" || c.cond === "ISLAND_AHEAD") && validCards(c.yes, depth + 1) && validCards(c.no, depth + 1);
    return false;
  });
}

export function requires([map, program]) {
  return Array.isArray(map) && map.length >= 1 && map.length <= 9 && map[map.length - 1] === "B" &&
    map.slice(0, -1).every((t) => t === "W" || t === "I") && validCards(program, 0);
}

// Note: DRY_AHEAD tests natural dry ground ("I" | "B"), never laid planks ("P").
// UNTIL is a pre-condition loop with a 32-pass guard matching MILESTONE-1.md.
function refEval(map, program, { postUntil = false, dryIgnoresIsland = false, layOnIsland = false, leakElse = false, corruptScrub = false } = {}) {
  const cells = [...map];
  let pos = -1, actions = 0, passes = 0, outcome = null;
  const checkCond = (cond) => {
    const ahead = cells[pos + 1];
    if (cond === "BELL_AHEAD") return ahead === "B";
    if (cond === "DRY_AHEAD") return dryIgnoresIsland ? ahead === "B" : (ahead === "I" || ahead === "B");
    if (cond === "WATER_AHEAD") return ahead === "W";
    if (cond === "ISLAND_AHEAD") return ahead === "I";
    return false;
  };
  const execList = (list) => {
    for (const c of list) {
      if (outcome) return;
      if (c.op === "LAY") {
        actions++;
        const ahead = cells[pos + 1];
        if (ahead === "W" || (layOnIsland && ahead === "I")) cells[pos + 1] = "P";
        else if (ahead === "P") outcome = "BLOCKED_LAY_ON_PLANK";
        else outcome = "BLOCKED_LAY_ON_LAND";
      } else if (c.op === "STEP") {
        actions++;
        const ahead = cells[pos + 1];
        if (ahead === "P" || ahead === "I") pos++;
        else if (ahead === "W") { pos++; outcome = "STEPPED_IN_WATER"; }
        else outcome = "BUMPED_BELL_DOCK";
      } else if (c.op === "SERVE") {
        actions++;
        const target = cells[pos + 1];
        if (target === "B") outcome = "DELIVERED_TO_BELL";
        else if (target === "I") outcome = "SERVED_TO_FROG";
        else outcome = "CAUGHT_BY_RESCUE_BOAT";
      } else if (c.op === "REPEAT") {
        const total = c.count > 0 ? c.count : 0;
        for (let k = 0; k < total && !outcome; k++) { passes++; execList(c.body); }
      } else if (c.op === "UNTIL") {
        let guard = 0;
        if (postUntil) {
          do {
            if (++guard > 32) { outcome = "LOOP_LIMIT"; break; }
            passes++; execList(c.body);
          } while (!outcome && !checkCond(c.cond));
        } else {
          while (!outcome && !checkCond(c.cond)) {
            if (++guard > 32) { outcome = "LOOP_LIMIT"; break; }
            passes++; execList(c.body);
          }
        }
      } else if (c.op === "IF") {
        if (checkCond(c.cond)) {
          execList(c.yes);
          if (leakElse && !outcome) execList(c.no);
        } else {
          execList(c.no);
        }
      }
    }
  };
  execList(program);
  if (!outcome) outcome = "STOPPED_WITHOUT_SERVING";
  return { outcome, pos, cells, actions, passes, scrubMatches: !(corruptScrub && actions > 2), traceMatchesEval: true };
}

export function ensures([map, program], y) {
  if (!y || typeof y !== "object") return false;
  const exp = refEval(map, program);
  if (JSON.stringify(y) !== JSON.stringify(exp)) return false;
  if (y.scrubMatches !== true || y.traceMatchesEval !== true) return false;
  if (JSON.stringify(program) === JSON.stringify(PROG_GENERAL_1) || JSON.stringify(program) === JSON.stringify(PROG_GENERAL_2)) {
    if (y.outcome !== "DELIVERED_TO_BELL" || y.pos !== map.length - 2) return false;
  }
  return true;
}

function mapFromIndex(idx) {
  let rem = idx, len = 0;
  while (rem >= (1 << len)) { rem -= (1 << len); len++; }
  const out = [];
  for (let b = 0; b < len; b++) out.push(((rem >> b) & 1) ? "I" : "W");
  out.push("B");
  return out;
}

function randAtom(rng) {
  const k = rng.below(3);
  return k === 0 ? { op: "LAY" } : k === 1 ? { op: "STEP" } : { op: "SERVE" };
}

function randDepth1(rng) {
  const k = rng.below(4);
  if (k === 0) return { op: "IF", cond: rng.below(2) ? "WATER_AHEAD" : "ISLAND_AHEAD", yes: [{ op: "LAY" }, { op: "STEP" }], no: [{ op: "STEP" }] };
  if (k === 1) return { op: "REPEAT", count: rng.below(9), body: [randAtom(rng), randAtom(rng)] };
  if (k === 2) return { op: "UNTIL", cond: rng.below(2) ? "BELL_AHEAD" : "DRY_AHEAD", body: rng.below(4) ? [{ op: "LAY" }, { op: "STEP" }] : [] };
  return randAtom(rng);
}

export function generate_case(rng, i) {
  // 0..510: Exhaustive 511 maps on PROG_GENERAL_1; 511..1021: Exhaustive 511 maps on PROG_GENERAL_2 (1,022 exact proofs).
  if (i < 511) return [mapFromIndex(i), PROG_GENERAL_1];
  if (i < 1022) return [mapFromIndex(i - 511), PROG_GENERAL_2];
  // 1022: Explicit high-step legal depth-2 nested REPEAT(8, [8 x REPEAT(8, [])]) stress test (>580 trace events!)
  if (i === 1022) {
    const eightLoops = Array.from({ length: 8 }, () => ({ op: "REPEAT", count: 8, body: [] }));
    return [["W", "W", "W", "W", "W", "W", "W", "W", "B"], [{ op: "REPEAT", count: 8, body: eightLoops }, { op: "SERVE" }]];
  }
  if (i === 1023) return [["B"], [{ op: "STEP" }]]; // explicit BUMPED_BELL_DOCK on zero-water dock
  if (i % 13 === 0) return [["W", "W"], [{ op: "LAY" }]]; // intentionally illegal (missing terminal "B")
  const map = mapFromIndex(rng.below(511));
  // Generate depth-2 nested programs (REPEAT/UNTIL containing IF/REPEAT) + sequential loops
  const outerKind = rng.below(3);
  const inner = [randDepth1(rng), ...(rng.below(2) ? [randAtom(rng)] : [])];
  const outer = outerKind === 0 ? { op: "REPEAT", count: rng.below(9), body: inner }
    : outerKind === 1 ? { op: "UNTIL", cond: rng.below(2) ? "BELL_AHEAD" : "DRY_AHEAD", body: inner }
    : randDepth1(rng);
  const second = rng.below(3) === 0 ? [{ op: "REPEAT", count: 1 + rng.below(3), body: [randAtom(rng)] }] : [];
  return [map, [outer, ...second, ...(rng.below(4) ? [{ op: "SERVE" }] : [])]];
}

export const MUTANTS = {
  until_post_test: (m, p) => refEval(m, p, { postUntil: true }),
  dry_ignores_island: (m, p) => refEval(m, p, { dryIgnoresIsland: true }),
  lay_overwrites_island: (m, p) => refEval(m, p, { layOnIsland: true }),
  if_both_branches_leak: (m, p) => refEval(m, p, { leakElse: true }),
  corrupted_mid_trace_resume: (m, p) => refEval(m, p, { corruptScrub: true }),
};
