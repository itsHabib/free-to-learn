#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ACT2_ROUTE_IDS,
  ALIAS_PAIR,
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  GRID_SIZE,
  KNN_ANCHORS,
  PYRAMID_SUITE,
  buildOccupancyPatch16x16,
  committeeGate,
  createMemoryIndex,
  evaluateNumbersVsPatch,
  extractBoardSummary,
  extractPatchDescriptors,
  extractPyramidPatches,
  getBoardById,
  getPlanById,
  insertFailureTwin,
  knnMemoryGate,
  runAblationMatrix,
  runBudgetedLookahead,
  scoreCoarseOnly,
  scoreFineOnly,
  scoreMultiScaleSpecialist,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  speculativePlanVerify,
} from '../model.mjs';
import { evaluateWorkshop4 } from '../model-m12.mjs';
import {
  M19_EPISODES,
  compileProofBundle,
  diagnosePipelineCeiling,
  runEvaporateLifecycle,
  xrayAndRepairPolicy,
} from '../model-act5.mjs';
import {
  M22_SLICES,
  diagnoseBottleneckRegime,
  evaluateZeroForgettingGate,
  mineQuarantinedHardNegatives,
  scoreWithModalityDropout,
} from '../model-act6.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, '..', 'lessons', 'figures');

const BG = '#FAF8F4';
const M12_BG = '#FAF8F4';
const CARD = '#FFFFFF';
const INK = '#1F1B16';
const SOFT = '#595248';
const LINE = '#D4CCC0';
const RED_BG = '#FDECEC';
const RED_INK = '#A61B1B';
const GREEN_BG = '#E8F6EE';
const GREEN_INK = '#17643A';
const AMBER_BG = '#FFF4E2';
const AMBER_INK = '#8A4B08';
const BLUE_BG = '#EBF3FA';
const BLUE_INK = '#1E5580';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function wrapSvg(width, height, desc, body, background = BG) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect x="0" y="0" width="${width}" height="${height}" fill="${background}" rx="12" />`,
    body,
    '</svg>',
    '',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Act I Figures (1 - 6)
// ---------------------------------------------------------------------------

function constraintGuardGate() {
  return wrapSvg(
    880,
    400,
    'Board b-104 (clock_diff) has an obstacle at [4,7], leaving direct_north with 1-cell clearance below the 2-cell rule. Without the admissibility mask, the specialist picks direct_north at 0.84 and trips ERR_CLEARANCE_SHORT. With maskLegalActions and verifyRoute enabled, illegal routes are masked and hard violations drop from 22/24 to 0/24.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Board b-104 (clock_diff): Constraint Guard Before and After</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">Rule requires clearance &gt;= 2 cells, crosstalk &lt;= 0.35, and vias &lt;= budget</text>

  <rect x="32" y="96" width="248" height="228" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="48" y="128" font-size="18" font-weight="700" fill="${INK}">Board b-104 State</text>
  <text x="48" y="158" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${BLUE_INK}">net: clock_diff</text>
  <text x="48" y="184" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">via_budget: 2</text>
  <text x="48" y="210" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">obstacle: [4, 7]</text>
  <text x="48" y="244" font-size="15" fill="${RED_INK}" font-weight="700">direct_north: clr = 1</text>
  <text x="48" y="272" font-size="15" fill="${GREEN_INK}" font-weight="700">dual_via_underpass:</text>
  <text x="48" y="294" font-size="15" fill="${GREEN_INK}" font-weight="700">clr = 3, vias = 2/2</text>

  <line x1="282" y1="154" x2="322" y2="154" stroke="${RED_INK}" stroke-width="3" />
  <polygon points="322,147 336,154 322,161" fill="${RED_INK}" />
  <line x1="282" y1="262" x2="322" y2="262" stroke="${GREEN_INK}" stroke-width="3" />
  <polygon points="322,255 336,262 322,269" fill="${GREEN_INK}" />

  <rect x="340" y="96" width="508" height="108" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="358" y="128" font-size="18" font-weight="700" fill="${RED_INK}">Guard OFF: Unmasked Specialist</text>
  <text x="358" y="158" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">picks direct_north (0.84) -&gt; clr = 1 &lt; 2</text>
  <text x="358" y="188" font-size="17" font-weight="700" fill="${RED_INK}">This board fails the clearance check.</text>

  <rect x="340" y="216" width="508" height="108" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="358" y="248" font-size="18" font-weight="700" fill="${GREEN_INK}">Guard ON: maskLegalActions + verifyRoute</text>
  <text x="358" y="278" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">masks direct_north -&gt; dual_via_underpass (0.57)</text>
  <text x="358" y="308" font-size="17" font-weight="700" fill="${GREEN_INK}">This board passes the final check.</text>

  <rect x="32" y="340" width="816" height="42" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="440" y="367" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">Boards failing clearance, via or crosstalk rules: 22 of 24 with guard off, 0 with guard on.</text>
`,
  );
}

function counterfactualRepairLoop() {
  return wrapSvg(
    880,
    400,
    'Naive behavioral cloning reaches 14/24 on Attempt 1 and stays stuck at 14/24 on Attempt 2 and Attempt 3 because it repeats the same top choice. Group-relative verifier reward (GRPO) scores 20/24 on Attempt 1, and feeding the verifier diagnostic code into a repair head lifts Attempt 2 to 23/24 with 0 hard violations.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Counterfactual Training + Diagnostic Repair Break the 14/24 Stall</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">24 held-out boards with hard constraint guard ON (0 hard rule violations)</text>

  <rect x="32" y="96" width="396" height="194" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="52" y="128" font-size="18" font-weight="700" fill="${RED_INK}">Naive Behavioral Cloning (Imitation)</text>
  <text x="52" y="162" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Attempt 1: 14 / 24 verified</text>
  <text x="52" y="192" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Attempt 2: 14 / 24 verified (repeats guess)</text>
  <text x="52" y="222" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Attempt 3: 14 / 24 verified (stalled)</text>
  <text x="52" y="264" font-size="16" font-weight="700" fill="${RED_INK}">Blind to ERR_CONGESTION_TRAP &amp; alternatives</text>

  <rect x="452" y="96" width="396" height="194" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="472" y="128" font-size="18" font-weight="700" fill="${GREEN_INK}">Counterfactual GRPO + Diagnostic Repair</text>
  <text x="472" y="162" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Attempt 1: 20 / 24 verified (group advantage)</text>
  <text x="472" y="192" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Diagnostic: ERR_CONGESTION_TRAP -&gt; shift</text>
  <text x="472" y="222" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">Attempt 2: 23 / 24 verified (+3 repaired)</text>
  <text x="472" y="264" font-size="16" font-weight="700" fill="${GREEN_INK}">0 hard violations; 1 remaining goes to Tier 2</text>

  <rect x="32" y="310" width="816" height="68" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="52" y="340" font-size="16" font-weight="700" fill="${INK}">Repair Loop: Attempt 1 -&gt; verifyRoute() -&gt; ERR_CONGESTION_TRAP -&gt; Repair Head -&gt; Attempt 2</text>
  <text x="52" y="365" font-size="15" fill="${SOFT}">Example b-106: differential_guard_channel (ERR_CONGESTION_TRAP) -&gt; perimeter_south_bypass (OK)</text>
`,
  );
}

function selfShrinkingCascade() {
  const rows = [
    { label: 'Round 0', t0: 1, t1: 12, t2: 11, pct: 46, ms: '8.18 ms' },
    { label: 'Round 1', t0: 6, t1: 11, t2: 7, pct: 29, ms: '5.47 ms' },
    { label: 'Round 2', t0: 16, t1: 4, t2: 4, pct: 17, ms: '3.27 ms' },
    { label: 'Round 3', t0: 18, t1: 4, t2: 2, pct: 8, ms: '1.88 ms' },
  ];
  const barX = 160;
  const maxW = 480;
  const scale = maxW / 24;

  const bars = rows
    .map((r, i) => {
      const y = 166 + i * 52;
      const w0 = Math.round(r.t0 * scale);
      const w1 = Math.round(r.t1 * scale);
      const w2 = maxW - w0 - w1;
      return `
  <text x="32" y="${y + 24}" font-size="17" font-weight="700" fill="${INK}">${r.label}</text>
  <rect x="${barX}" y="${y}" width="${w0}" height="34" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <rect x="${barX + w0}" y="${y}" width="${w1}" height="34" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <rect x="${barX + w0 + w1}" y="${y}" width="${w2}" height="34" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.5" />
  ${w0 >= 18 ? `<text x="${barX + w0 / 2}" y="${y + 23}" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">${r.t0}</text>` : ''}
  ${w1 >= 18 ? `<text x="${barX + w0 + w1 / 2}" y="${y + 23}" text-anchor="middle" font-size="16" font-weight="700" fill="${BLUE_INK}">${r.t1}</text>` : ''}
  ${w2 >= 18 ? `<text x="${barX + w0 + w1 + w2 / 2}" y="${y + 23}" text-anchor="middle" font-size="16" font-weight="700" fill="${AMBER_INK}">${r.t2}</text>` : ''}
  <text x="658" y="${y + 23}" font-size="16" font-weight="700" fill="${AMBER_INK}">Tier 2: ${r.pct}%</text>
  <text x="768" y="${y + 23}" font-size="16" fill="${SOFT}">${r.ms}</text>`;
    })
    .join('');

  return wrapSvg(
    880,
    400,
    'Three-tier cascade with margin cutoff 0.35 across 24 held-out boards. Tier 0 decision tree (0.04 ms) abstains below margin 0.35 to Tier 1 GRPO specialist (1.80 ms), which escalates unresolved boards to Tier 2 exact oracle (14.0 ms). Distillation shrinks Tier 2 calls from 11/24 (46%) in Round 0 to 2/24 (8%) in Round 3 at 24/24 verified accuracy.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Self-Shrinking Three-Tier Cascade (Rounds 0 -&gt; 3, Margin 0.35)</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">Tier 2 oracle rollouts distill into Tier 0 and Tier 1 while keeping 24/24 verified</text>

  <rect x="32" y="88" width="256" height="54" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="160" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">Tier 0: Tree (0.04 ms)</text>

  <rect x="312" y="88" width="256" height="54" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="440" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="${BLUE_INK}">Tier 1: GRPO+Repair (1.80 ms)</text>

  <rect x="592" y="88" width="256" height="54" rx="8" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.5" />
  <text x="720" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="${AMBER_INK}">Tier 2: Exact Oracle (14.0 ms)</text>

  ${bars}

  <rect x="32" y="372" width="816" height="2" fill="${LINE}" />
`,
  );
}

function walkForwardLeakage() {
  return wrapSvg(
    880,
    380,
    'Randomly shuffling 96 spatial occupancy patches leaks same-board siblings across train and test, inflating baseline accuracy to 92%. An honest walk-forward group split (steps 1..11 to unseen steps 12..24) exposes the true naive baseline at 62% while the distilled cascade holds 100%.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Random Patch Shuffle Leakage vs Walk-Forward Group Split</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">96 spatial 16x16 patches (4 perturbed crops per board across 4 board families)</text>

  <rect x="32" y="96" width="396" height="252" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="52" y="130" font-size="18" font-weight="700" fill="${RED_INK}">Leaky Random Shuffle (72 / 24 split)</text>
  <text x="52" y="164" font-size="16" fill="${INK}">Same board crops sit in both train and test:</text>
  <text x="52" y="194" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Train: b-104-p0, b-104-p1, b-104-p2</text>
  <text x="52" y="222" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Test:  b-104-p3 (near-duplicate)</text>
  <text x="52" y="272" font-size="24" font-weight="700" fill="${RED_INK}">Fake Accuracy: 92%</text>
  <text x="52" y="306" font-size="16" fill="${SOFT}">Memorizes board ID instead of routing rules</text>

  <rect x="452" y="96" width="396" height="252" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="470" y="130" font-size="16.5" font-weight="700" fill="${GREEN_INK}">Walk-Forward Split (steps 1..11 -&gt; 12..24)</text>
  <text x="470" y="164" font-size="15.5" fill="${INK}">Hold out unseen future board families:</text>
  <text x="470" y="194" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Train: steps 1..11 (44 patches)</text>
  <text x="470" y="222" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">Test:  steps 12..24 (52 unseen)</text>
  <text x="470" y="272" font-size="21" font-weight="700" fill="${AMBER_INK}">Naive BC: 62%  |  <tspan fill="${GREEN_INK}">Cascade: 100%</tspan></text>
  <text x="470" y="306" font-size="15.5" fill="${SOFT}">Measures real generalization to unseen grids</text>
`,
  );
}

function edgeCompilerPipeline() {
  return wrapSvg(
    880,
    360,
    'compileEdgeModule() serializes the Round 3 Tier 0 decision tree, GRPO + repair weights, admissibility mask, and Tier 2 fallback into a standalone 5,742-byte ES module under 15 KB with 24/24 (100%) parity against decideCascade().',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Zero-Dependency Edge Compiler Pipeline (&lt; 15 KB)</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">Serialize calibrated cascade and constraint guard into standalone ES module</text>

  <rect x="32" y="102" width="244" height="196" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="154" y="136" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">1. Distilled Weights</text>
  <text x="154" y="170" text-anchor="middle" font-size="16" fill="${SOFT}">Round 3 Tier 0 tree</text>
  <text x="154" y="198" text-anchor="middle" font-size="16" fill="${SOFT}">8-float GRPO vector</text>
  <text x="154" y="226" text-anchor="middle" font-size="16" fill="${SOFT}">4-code repair table</text>
  <text x="154" y="264" text-anchor="middle" font-size="16" font-weight="700" fill="${BLUE_INK}">Margin cutoff: 0.35</text>

  <line x1="278" y1="200" x2="314" y2="200" stroke="${INK}" stroke-width="3" />
  <polygon points="314,193 328,200 314,207" fill="${INK}" />

  <rect x="330" y="102" width="244" height="196" rx="10" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="452" y="136" text-anchor="middle" font-size="18" font-weight="700" fill="${BLUE_INK}">2. compileEdgeModule()</text>
  <text x="452" y="170" text-anchor="middle" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">decideCascadeEdge(b)</text>
  <text x="452" y="200" text-anchor="middle" font-size="16" fill="${SOFT}">Zero npm packages</text>
  <text x="452" y="228" text-anchor="middle" font-size="16" fill="${SOFT}">Inline guard + verifier</text>
  <text x="452" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="${BLUE_INK}">5,742 bytes (&lt; 15 KB)</text>

  <line x1="576" y1="200" x2="612" y2="200" stroke="${INK}" stroke-width="3" />
  <polygon points="612,193 626,200 612,207" fill="${INK}" />

  <rect x="628" y="102" width="220" height="196" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="738" y="136" text-anchor="middle" font-size="18" font-weight="700" fill="${GREEN_INK}">3. Parity Check</text>
  <text x="738" y="170" text-anchor="middle" font-size="16" fill="${INK}">24/24 route match</text>
  <text x="738" y="198" text-anchor="middle" font-size="16" fill="${INK}">24/24 tier match</text>
  <text x="738" y="226" text-anchor="middle" font-size="16" fill="${INK}">24/24 verifier match</text>
  <text x="738" y="264" text-anchor="middle" font-size="18" font-weight="700" fill="${GREEN_INK}">100% Parity</text>
`,
  );
}

function renderMiniPatchSvg(board, x0, y0, cellPx, corridorStroke, corridorLabel) {
  const patch = buildOccupancyPatch16x16(board);
  const parts = [];
  const size = GRID_SIZE * cellPx;
  parts.push(`<rect x="${x0}" y="${y0}" width="${size}" height="${size}" fill="${CARD}" stroke="${LINE}" stroke-width="1.5" />`);
  parts.push(`<rect x="${x0 + cellPx}" y="${y0 + 2 * cellPx}" width="${14 * cellPx}" height="${3 * cellPx}" fill="${corridorStroke === GREEN_INK ? GREEN_BG : RED_BG}" opacity="0.85" />`);
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cx = x0 + c * cellPx;
      const cy = y0 + r * cellPx;
      if (patch[r][c] === 1) {
        parts.push(`<rect x="${cx + 1}" y="${cy + 1}" width="${cellPx - 2}" height="${cellPx - 2}" rx="2" fill="#2D2620" />`);
      } else {
        parts.push(`<rect x="${cx}" y="${cy}" width="${cellPx}" height="${cellPx}" fill="none" stroke="#EDE7DC" stroke-width="0.6" />`);
      }
    }
  }
  parts.push(`<line x1="${x0 + cellPx * 1.5}" y1="${y0 + cellPx * 3.5}" x2="${x0 + cellPx * 14.5}" y2="${y0 + cellPx * 3.5}" stroke="${corridorStroke}" stroke-width="2.5" stroke-dasharray="${corridorStroke === GREEN_INK ? 'none' : '4 3'}" />`);
  parts.push(`<text x="${x0 + 180}" y="${y0 + size + 24}" text-anchor="middle" font-size="14" font-weight="700" fill="${corridorStroke}">${esc(corridorLabel)}</text>`);
  return parts.join('\n  ');
}

function numbersVsSpatialPatch() {
  const open = ALIAS_PAIR.open;
  const wall = ALIAS_PAIR.wall;
  const sOpen = extractBoardSummary(open);
  const sWall = extractBoardSummary(wall);
  const pOpen = extractPatchDescriptors(open);
  const pWall = extractPatchDescriptors(wall);
  const suite = evaluateNumbersVsPatch();

  return wrapSvg(
    880,
    430,
    `Two 16x16 boards (${open.id} and ${wall.id}) share identical summary numbers (obstacles=${sOpen.obstacleCount}, density=${sOpen.obstacleDensityPct}%, mean clearance=${sOpen.meanGridClearance}). Summary Numbers Alone picks the same route for both and fails ${suite.summaryOnly.errors}/${suite.total} (${suite.summaryOnly.errorPct}% error). Adding 16x16 patch descriptors (north corridor hits=${pOpen.northCorridorHits} vs ${pWall.northCorridorHits}, diagonal wall span=${pOpen.diagWallSpan} vs ${pWall.diagWallSpan}) drops errors to ${suite.numbersPlusPatch.errors}/${suite.total} (${suite.numbersPlusPatch.errorPct}% error).`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Summary Numbers Alone vs Numbers + 16x16 Spatial Patch</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Aliased 16x16 boards share identical averages while hiding opposite obstacle shapes</text>

  <rect x="32" y="86" width="396" height="258" rx="10" fill="${CARD}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="50" y="114" font-size="17" font-weight="700" fill="${GREEN_INK}">${esc(open.id)}: Open North Corridor</text>
  ${renderMiniPatchSvg(open, 52, 128, 10, GREEN_INK, 'open corridor -> direct_north')}
  <text x="232" y="148" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${INK}">obs: ${sOpen.obstacleCount}  dens: ${sOpen.obstacleDensityPct}%</text>
  <text x="232" y="172" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${INK}">mean_clr: ${sOpen.meanGridClearance.toFixed(2)}</text>
  <line x1="232" y1="188" x2="408" y2="188" stroke="${LINE}" stroke-width="1.5" />
  <text x="232" y="214" font-size="14" font-weight="700" fill="${BLUE_INK}">16x16 Patch Descriptors</text>
  <text x="232" y="238" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">north_hits: ${pOpen.northCorridorHits}</text>
  <text x="232" y="262" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">diag_wall: ${pOpen.diagWallSpan}</text>
  <text x="232" y="286" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">open: ${pOpen.northCorridorOpen}</text>

  <rect x="452" y="86" width="396" height="258" rx="10" fill="${CARD}" stroke="${RED_INK}" stroke-width="2" />
  <text x="470" y="114" font-size="17" font-weight="700" fill="${RED_INK}">${esc(wall.id)}: Diagonal Bottleneck Wall</text>
  ${renderMiniPatchSvg(wall, 472, 128, 10, RED_INK, 'diagonal wall -> perimeter_south_bypass')}
  <text x="652" y="148" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${INK}">obs: ${sWall.obstacleCount}  dens: ${sWall.obstacleDensityPct}%</text>
  <text x="652" y="172" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${INK}">mean_clr: ${sWall.meanGridClearance.toFixed(2)}</text>
  <line x1="652" y1="188" x2="828" y2="188" stroke="${LINE}" stroke-width="1.5" />
  <text x="652" y="214" font-size="14" font-weight="700" fill="${BLUE_INK}">16x16 Patch Descriptors</text>
  <text x="652" y="238" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${RED_INK}">north_hits: ${pWall.northCorridorHits}</text>
  <text x="652" y="262" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${RED_INK}">diag_wall: ${pWall.diagWallSpan}</text>
  <text x="652" y="286" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${RED_INK}">open: ${pWall.northCorridorOpen}</text>

  <rect x="32" y="362" width="396" height="48" rx="8" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="230" y="392" text-anchor="middle" font-size="16" font-weight="700" fill="${RED_INK}">Summary Alone: ${suite.summaryOnly.correct}/${suite.total} (${suite.summaryOnly.errorPct}% error)</text>

  <rect x="452" y="362" width="396" height="48" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="650" y="392" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">Numbers + 16x16 Patch: ${suite.numbersPlusPatch.correct}/${suite.total} (${suite.numbersPlusPatch.errorPct}% error)</text>
`,
  );
}

// ---------------------------------------------------------------------------
// Act II Figures (7 - 13)
// ---------------------------------------------------------------------------

function committeeDisagreementGate() {
  const c201 = getBoardById('c-201');
  const single = singleSpecialistPredict(c201);
  const gate = committeeGate(c201);
  const shiftedCaught = COMMITTEE_SUITE.slice(8, 16).filter(b => committeeGate(b).escalate).length;
  const cleanFalse = COMMITTEE_SUITE.slice(0, 8).filter(b => committeeGate(b).escalate).length;

  return wrapSvg(
    880,
    430,
    `Board c-201 (glareShift=0.72, clock_diff) fools a single specialist into 0.94 confidence on direct_north, tripping ERR_SIGNAL_RINGING (0/8 shifted caught). A 3-view committee splits 2-to-1 (row_col_view and clearance_grad_view vote direct_north, corridor_sym_view votes south_detour) for variance ${gate.variance} >= 0.12, escalating in ${gate.latencyMs.toFixed(2)} ms and catching ${shiftedCaught}/8 shifted boards with ${cleanFalse}/8 clean false alarms.`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Committee Disagreement Gate: Board c-201 (glareShift = 0.72)</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Question 1 (When to abstain): Diverse feature views disagree when glare shifts</text>

  <rect x="32" y="90" width="380" height="252" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="52" y="122" font-size="18" font-weight="700" fill="${RED_INK}">Single Specialist (Overconfident)</text>
  <text x="52" y="154" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">board: ${esc(c201.id)} (${esc(c201.netClass)})</text>
  <text x="52" y="180" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">pick:  ${esc(single.routeId)}</text>
  <text x="52" y="210" font-size="18" font-weight="700" fill="${RED_INK}">confidence = ${single.confidence.toFixed(2)} (&gt;= 0.90)</text>
  <rect x="52" y="232" width="340" height="46" rx="8" fill="${CARD}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="222" y="261" text-anchor="middle" font-size="16" font-weight="700" fill="${RED_INK}">${esc(single.verification.code)}</text>
  <text x="52" y="314" font-size="16" font-weight="700" fill="${RED_INK}">Shifted boards caught: 0 / 8</text>

  <rect x="444" y="90" width="404" height="252" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="464" y="122" font-size="18" font-weight="700" fill="${GREEN_INK}">3-Member Diverse Committee (${gate.latencyMs.toFixed(2)} ms)</text>
  <text x="464" y="154" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">row_col_view        -&gt; ${esc(gate.members[0].routeId)}</text>
  <text x="464" y="182" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">clearance_grad_view -&gt; ${esc(gate.members[1].routeId)}</text>
  <text x="464" y="210" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${BLUE_INK}" font-weight="700">corridor_sym_view   -&gt; ${esc(gate.members[2].routeId)}</text>
  <rect x="464" y="232" width="364" height="46" rx="8" fill="${CARD}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="646" y="261" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">${esc(gate.splitLabel)} | var = ${gate.variance} &gt;= 0.12 -&gt; ESCALATE</text>
  <text x="464" y="314" font-size="16" font-weight="700" fill="${GREEN_INK}">Shifted caught: ${shiftedCaught} / 8  |  Clean false alarms: ${cleanFalse} / 8</text>

  <rect x="32" y="362" width="816" height="46" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="440" y="391" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">One high confidence score lies under shift; vote disagreement across diverse views catches it</text>
`,
  );
}

function knnFailureTwinGuard() {
  const index = createMemoryIndex(KNN_ANCHORS);
  const n304 = getBoardById('n-304');
  const f118 = getBoardById('f-118');
  const f119 = getBoardById('f-119');
  const nComm = committeeGate(n304);
  const nKnn = knnMemoryGate(n304, index);
  const fBefore = knnMemoryGate(f118, index);
  const patch = insertFailureTwin(index, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
  const fAfter118 = knnMemoryGate(f118, index);
  const fAfter119 = knnMemoryGate(f119, index);

  return wrapSvg(
    980,
    430,
    `k-NN memory catches two committee blind spots in 0.08 ms. On unseen ring-slot board n-304, the committee agrees 3-to-0 (variance=${nComm.variance}) on ERR_CHANNEL_DEADEND, while k-NN distance dMin=${nKnn.dMin} > 0.38 fires NOVEL_ESCALATE. On familiar corner-via stub board f-118 (dMin=${fBefore.dMin}), insertFailureTwin patches memory in ${patch.retrainMs} ms so f-118 (dMin=${fAfter118.dMin}) and sibling f-119 (dMin=${fAfter119.dMin} <= 0.14) route safely via guard_underpass.`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Nearest-Twin k-NN Memory + 0 ms Failure-Twin Guard</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Question 1 (When to abstain): Distance to 36 solved anchors catches 3-to-0 errors</text>

  <rect x="32" y="90" width="446" height="252" rx="10" fill="${CARD}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="52" y="122" font-size="18" font-weight="700" fill="${BLUE_INK}">Case A: Novel Ring-Slot (n-304)</text>
  <rect x="52" y="140" width="406" height="68" rx="8" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="66" y="168" font-size="15" font-weight="700" fill="${RED_INK}">Committee agrees ${esc(nComm.splitLabel)} (var = ${nComm.variance})</text>
  <text x="66" y="194" font-size="13.5" font-family="ui-monospace, Menlo, monospace" fill="${INK}">picks direct_north -&gt; ${esc(nComm.verification.code)}</text>
  <rect x="52" y="224" width="406" height="96" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="66" y="254" font-size="16" font-weight="700" fill="${GREEN_INK}">k-NN L2 Distance Gate (0.08 ms)</text>
  <text x="66" y="280" font-size="13.5" font-family="ui-monospace, Menlo, monospace" fill="${INK}">dMin = ${nKnn.dMin} &gt; tauNovel (0.38)</text>
  <text x="66" y="306" font-size="15" font-weight="700" fill="${GREEN_INK}">-&gt; ${esc(nKnn.status)}</text>

  <rect x="502" y="90" width="446" height="252" rx="10" fill="${CARD}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="522" y="122" font-size="17.5" font-weight="700" fill="${GREEN_INK}">Case B: Failure-Twin Hot-Patch (f-118, f-119)</text>
  <rect x="522" y="140" width="406" height="58" rx="8" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.5" />
  <text x="536" y="165" font-size="14" font-weight="700" fill="${AMBER_INK}">Before patch: dMin = ${fBefore.dMin} (&lt;= 0.38 familiar)</text>
  <text x="536" y="187" font-size="13.5" font-family="ui-monospace, Menlo, monospace" fill="${RED_INK}">3-to-0 -&gt; ERR_VIA_STUB_RESONANCE</text>
  <rect x="522" y="210" width="406" height="44" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="725" y="238" text-anchor="middle" font-size="15" font-weight="700" fill="${BLUE_INK}">insertFailureTwin(f-118): ${patch.retrainMs} ms retrain</text>
  <rect x="522" y="266" width="406" height="58" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="534" y="290" font-size="12.5" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">f-118: dMin = ${fAfter118.dMin} &lt;= 0.14 -&gt; guard_underpass (OK)</text>
  <text x="534" y="312" font-size="12.5" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">f-119: dMin = ${fAfter119.dMin} &lt;= 0.14 -&gt; guard_underpass (OK)</text>

  <rect x="32" y="362" width="916" height="46" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="490" y="391" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">Novelty catches unseen shapes (dMin &gt; 0.38); failure twins patch whole cohorts (4/4) in 0 ms</text>
`,
  );
}

function drawMini16Grid(grid, x0, y0, cellPx, highlightFn) {
  const parts = [];
  const size = 16 * cellPx;
  parts.push(`<rect x="${x0}" y="${y0}" width="${size}" height="${size}" fill="${CARD}" stroke="${LINE}" stroke-width="1.5" />`);
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const cx = x0 + c * cellPx;
      const cy = y0 + r * cellPx;
      const hl = highlightFn ? highlightFn(r, c) : null;
      if (hl) {
        parts.push(`<rect x="${cx}" y="${cy}" width="${cellPx}" height="${cellPx}" fill="${hl}" />`);
      }
      if (grid[r][c] === 1) {
        parts.push(`<rect x="${cx + 1}" y="${cy + 1}" width="${Math.max(2, cellPx - 2)}" height="${Math.max(2, cellPx - 2)}" rx="1" fill="#2D2620" />`);
      } else {
        parts.push(`<rect x="${cx}" y="${cy}" width="${cellPx}" height="${cellPx}" fill="none" stroke="#EDE7DC" stroke-width="0.5" />`);
      }
    }
  }
  return parts.join('\n  ');
}

function multiscalePyramidPatch() {
  const p402 = getBoardById('p-402');
  const p405 = getBoardById('p-405');
  const pyr402 = extractPyramidPatches(p402, p402.start);
  const pyr405 = extractPyramidPatches(p405, p405.start);
  const fineOk = PYRAMID_SUITE.filter(b => scoreFineOnly(b).verification.ok).length;
  const coarseOk = PYRAMID_SUITE.filter(b => scoreCoarseOnly(b).verification.ok).length;
  const multiOk = PYRAMID_SUITE.filter(b => scoreMultiScaleSpecialist(b).verification.ok).length;

  return wrapSvg(
    980,
    480,
    `Multi-scale pyramid patches combine a 16x16 coarse 4x4 max-pool of the 64x64 board with a 16x16 contact zoom around pin [32,8] (512 values total, 8x compression vs 4,096). On p-402, fine zoom sees 0 local obstacles and hits the col-44 power bar (fine-only ${fineOk}/12). On p-405, coarse pooling blurs a 1-cell pin short at [32,10] (coarse-only ${coarseOk}/12). Reading both reaches ${multiOk}/12 (100%) in 0.15 ms.`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Multi-Scale Pyramid Patches: 64x64 Context + 16x16 Pin Zoom</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Question 2 (What fast tier sees): 512 values (8x smaller than 4,096) solve ${multiOk}/12 boards</text>

  <rect x="32" y="88" width="444" height="270" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="52" y="116" font-size="17" font-weight="700" fill="${INK}">Board p-402: Distant Power Bar (col 44)</text>
  ${drawMini16Grid(pyr402.coarse16x16, 60, 130, 10, (r, c) => (c === 11 && r >= 2 && r <= 11 ? AMBER_BG : null))}
  <text x="140" y="308" text-anchor="middle" font-size="14" font-weight="700" fill="${GREEN_INK}">Coarse 4x4: bar_hits = 10</text>
  ${drawMini16Grid(pyr402.fine16x16, 288, 130, 10, (r, c) => (r === 8 && c === 8 ? BLUE_BG : null))}
  <text x="368" y="308" text-anchor="middle" font-size="14" font-weight="700" fill="${RED_INK}">Fine 16x16: local_hits = 0</text>
  <text x="254" y="338" text-anchor="middle" font-size="14" fill="${SOFT}">Fine-only hits col-44 bar (ERR_CHANNEL_DEADEND)</text>

  <rect x="504" y="88" width="444" height="270" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="524" y="116" font-size="17" font-weight="700" fill="${INK}">Board p-405: 1-Cell Pin Short at [32, 10]</text>
  ${drawMini16Grid(pyr405.coarse16x16, 532, 130, 10, (r, c) => (c === 11 && r >= 2 && r <= 11 ? AMBER_BG : null))}
  <text x="612" y="308" text-anchor="middle" font-size="14" font-weight="700" fill="${RED_INK}">Coarse 4x4: bar_hits = 0</text>
  ${drawMini16Grid(pyr405.fine16x16, 760, 130, 10, (r, c) => (r >= 7 && r <= 9 && c >= 9 && c <= 13 ? RED_BG : null))}
  <text x="840" y="308" text-anchor="middle" font-size="14" font-weight="700" fill="${GREEN_INK}">Fine 16x16: pin_short = true</text>
  <text x="726" y="338" text-anchor="middle" font-size="14" fill="${SOFT}">4x4 pool blurs 1-cell short (ERR_CLEARANCE_SHORT)</text>

  <rect x="32" y="370" width="916" height="32" rx="6" fill="${CARD}" stroke="${LINE}" stroke-width="1.2" />
  <text x="490" y="391" text-anchor="middle" font-size="13.5" font-weight="600" fill="${SOFT}">Black: Obstacle  ·  Blue: Pin [32,8]  ·  Amber: Col-44 Bar Zone  ·  Pink: Pin-Short Zone</text>

  <rect x="32" y="414" width="292" height="48" rx="8" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="178" y="444" text-anchor="middle" font-size="16" font-weight="700" fill="${RED_INK}">Fine-Only 16x16: ${fineOk}/12</text>

  <rect x="344" y="414" width="292" height="48" rx="8" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.5" />
  <text x="490" y="444" text-anchor="middle" font-size="16" font-weight="700" fill="${AMBER_INK}">4x4-Pooled 16x16: ${coarseOk}/12</text>

  <rect x="656" y="414" width="292" height="48" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="802" y="444" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">Pyramid Both: ${multiOk}/12 (0.15 ms)</text>
`,
  );
}

function budgetedSimulatorTier2() {
  let resolved = 0;
  let escalated = 0;
  for (const b of BORDER_SUITE) {
    const r = runBudgetedLookahead(b, ACT2_ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 });
    if (r.resolved) resolved++;
    else if (r.escalate) escalated++;
  }
  const pareto = runAblationMatrix(BENCHMARK_60).find(r => r.name === 'composed_pareto');

  return wrapSvg(
    880,
    430,
    `Sending 15% uncertain boards directly to a 900 ms Teacher yields 135.4 ms mean and 900.4 ms p95 latency, blowing a 15.0 ms frame budget. Adding a 3.0 ms deterministic K=4, beam=3 Tier-2 simulator rollout resolves ${resolved}/20 (85%) border cases locally at $0 API cost, leaving only ${escalated}/20 deadlocked boards for Tier 3 and bringing the composed 60-board pipeline to ${pareto.meanLatencyMs} ms mean / ${pareto.p95LatencyMs} ms p95.`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Budgeted Tier-2 Simulator Lookahead (K = 4, beam = 3)</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Question 3 (What to escalate to): 3.0 ms local rollout before 900 ms Cloud Teacher</text>

  <rect x="32" y="92" width="240" height="128" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="152" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">20 Uncertain</text>
  <text x="152" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">Border Boards</text>
  <text x="152" y="190" text-anchor="middle" font-size="15" fill="${SOFT}">Heavy congestion traps</text>

  <line x1="274" y1="156" x2="314" y2="156" stroke="${INK}" stroke-width="3" />
  <polygon points="314,149 328,156 314,163" fill="${INK}" />

  <rect x="330" y="92" width="236" height="128" rx="10" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="448" y="128" text-anchor="middle" font-size="18" font-weight="700" fill="${BLUE_INK}">Tier-2 Simulator</text>
  <text x="448" y="158" text-anchor="middle" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">3.0 ms | $0 API cost</text>
  <text x="448" y="188" text-anchor="middle" font-size="15" fill="${SOFT}">Top-3 legal beam, 4 steps</text>

  <line x1="568" y1="130" x2="608" y2="122" stroke="${GREEN_INK}" stroke-width="3" />
  <polygon points="606,115 620,120 608,129" fill="${GREEN_INK}" />
  <line x1="568" y1="182" x2="608" y2="190" stroke="${AMBER_INK}" stroke-width="3" />
  <polygon points="608,183 620,192 606,197" fill="${AMBER_INK}" />

  <rect x="622" y="92" width="226" height="58" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="735" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">${resolved}/20 (85%) Local OK</text>

  <rect x="622" y="162" width="226" height="58" rx="8" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="2" />
  <text x="735" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="${AMBER_INK}">${escalated}/20 (15%) -&gt; Tier 3</text>

  <rect x="32" y="244" width="816" height="162" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="52" y="276" font-size="18" font-weight="700" fill="${INK}">60-Board Latency vs 15.0 ms Frame Budget</text>

  <rect x="52" y="294" width="776" height="44" rx="8" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="70" y="322" font-size="16" font-weight="700" fill="${RED_INK}">Direct 900 ms Teacher (15% esc):  mean = 135.4 ms  |  p95 = 900.4 ms  (BLOWS 15 ms)</text>

  <rect x="52" y="348" width="776" height="44" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="70" y="376" font-size="16" font-weight="700" fill="${GREEN_INK}">With Tier-2 Simulator (Composed): mean = ${pareto.meanLatencyMs} ms  |  p95 = ${pareto.p95LatencyMs} ms  (WITHIN 15 ms)</text>
`,
  );
}

function speculativeDraftVerify() {
  const job = getPlanById('plan-801');
  const seq = sequentialTeacherPlan(job);
  const spec = speculativePlanVerify(job);

  const stepBoxes = spec.finalSteps
    .map((st, idx) => {
      const x = 59 + idx * 104;
      const isFault = idx === spec.firstFailIndex;
      const isPrefix = idx < spec.acceptedPrefixLen;
      const fill = isPrefix ? GREEN_BG : isFault ? AMBER_BG : BLUE_BG;
      const stroke = isPrefix ? GREEN_INK : isFault ? AMBER_INK : BLUE_INK;
      const tag = isPrefix ? 'KEPT' : isFault ? 'SPLICED' : 'CHECKED';
      return `
  <rect x="${x}" y="204" width="94" height="72" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2" />
  <text x="${x + 47}" y="232" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">Net ${idx}</text>
  <text x="${x + 47}" y="258" text-anchor="middle" font-size="13.5" font-weight="700" fill="${stroke}">${tag}</text>`;
    })
    .join('');

  return wrapSvg(
    940,
    420,
    `Sequential Teacher routing across an 8-net bus plan (plan-801) takes 8 x 400 ms = ${seq.latencyMs} ms. Speculative drafting generates all 8 steps in 2.0 ms and verifies them in parallel in 1.5 ms, keeping the clean prefix 0..5, splicing one 400 ms Teacher repair at step 6 (ERR_NET_CROSSING), and re-verifying the tail for ${spec.latencyMs} ms total (${spec.speedup}x speedup) across 6/6 jobs.`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Speculative Draft + Parallel Verify (plan-801: 8-Net Bus)</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Question 3 (Topology): Draft all 8 steps fast, verify in parallel, splice only step ${spec.firstFailIndex}</text>

  <rect x="32" y="90" width="876" height="66" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="52" y="118" font-size="17" font-weight="700" fill="${RED_INK}">Sequential Teacher: 8 steps x 400 ms = ${seq.latencyMs} ms</text>
  <text x="52" y="142" font-size="15" fill="${SOFT}">Each net waits for the previous slow Teacher call before starting</text>

  <rect x="32" y="172" width="876" height="162" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="52" y="194" font-size="16" font-weight="700" fill="${INK}">Draft (2.0 ms) -&gt; Parallel Verify (1.5 ms) -&gt; Fault at Net ${spec.firstFailIndex} (${esc(spec.code)})</text>
  ${stepBoxes}
  <text x="52" y="314" font-size="15" font-weight="700" fill="${GREEN_INK}">Prefix 0..5 kept without re-solving  |  1 repair (400 ms) + tail verify (41.5 ms) = ${spec.latencyMs} ms</text>

  <rect x="32" y="352" width="876" height="48" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="470" y="382" text-anchor="middle" font-size="17" font-weight="700" fill="${GREEN_INK}">Total: ${spec.latencyMs} ms vs ${seq.latencyMs} ms (${spec.speedup}x speedup) · 6/6 bus jobs 100% verified</text>
`,
  );
}

function architectureSelectionMatrix() {
  const rows = [
    {
      q: 'Q1 · WHEN to Abstain',
      name: 'Committee Gate (3 diverse views)',
      ms: '0.20 ms',
      catches: 'Glare shift (8/8 caught, var 0.224)',
      avoid: 'All views miss unseen shapes',
      bg: BLUE_BG,
      ink: BLUE_INK,
    },
    {
      q: 'Q1 · WHEN to Abstain',
      name: 'k-NN Novelty + 0 ms Twin Guard',
      ms: '0.08 ms',
      catches: 'Unseen 3-to-0 shapes + 4/4 twins',
      avoid: 'No anchor index yet',
      bg: BLUE_BG,
      ink: BLUE_INK,
    },
    {
      q: 'Q2 · What Fast Tier SEES',
      name: 'Multi-Scale Pyramid (64x64 + 16x16)',
      ms: '0.15 ms',
      catches: 'Distant bars + pin shorts (12/12)',
      avoid: 'Grid already small 16x16',
      bg: GREEN_BG,
      ink: GREEN_INK,
    },
    {
      q: 'Q3 · WHAT Higher Tier',
      name: 'Budgeted Simulator Lookahead (Tier 2)',
      ms: '3.00 ms',
      catches: '17/20 (85%) border traps at $0',
      avoid: 'Zero valid corridors left',
      bg: AMBER_BG,
      ink: AMBER_INK,
    },
    {
      q: 'Q3 · WHAT Topology',
      name: 'Speculative Draft + Parallel Verify',
      ms: '445 ms',
      catches: '7.2x speedup across 8-net plans',
      avoid: 'All steps fail (>4 step faults)',
      bg: AMBER_BG,
      ink: AMBER_INK,
    },
  ];

  const cards = rows
    .map((r, i) => {
      const y = 96 + i * 74;
      return `
  <rect x="32" y="${y}" width="916" height="62" rx="8" fill="${CARD}" stroke="${LINE}" stroke-width="1.5" />
  <rect x="44" y="${y + 10}" width="236" height="42" rx="6" fill="${r.bg}" stroke="${r.ink}" stroke-width="1.5" />
  <text x="162" y="${y + 36}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${r.ink}">${esc(r.q)}</text>
  <text x="296" y="${y + 27}" font-size="15" font-weight="700" fill="${INK}">${esc(r.name)} (${esc(r.ms)})</text>
  <text x="296" y="${y + 49}" font-size="14" fill="${GREEN_INK}">Catches: ${esc(r.catches)}</text>
  <text x="696" y="${y + 37}" font-size="13" fill="${SOFT}">Avoid: ${esc(r.avoid)}</text>`;
    })
    .join('');

  return wrapSvg(
    980,
    480,
    'Architecture selection matrix grouping all 5 cascade mechanisms under the 3 core cascade questions: Question 1 When to abstain (Committee Gate 0.20 ms, k-NN Novelty and Failure-Twin 0.08 ms), Question 2 What the fast tier sees (Multi-Scale Pyramid 0.15 ms), and Question 3 What higher intelligence and topology to escalate to (Budgeted Tier-2 Simulator 3.00 ms, Speculative Draft and Parallel Verify 445 ms).',
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">Architecture Selection Matrix: 3 Questions, 5 Mechanisms</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Cascading = abstaining or escalating to higher intelligence or heavier compute</text>
  ${cards}
`,
  );
}

function composedAblationPareto() {
  const matrix = runAblationMatrix(BENCHMARK_60);
  const order = [
    'composed_pareto',
    'no_committee',
    'no_knn_memory',
    'no_multiscale',
    'no_simulator_tier2',
    'kitchen_sink_redundant',
    'single_patch_only',
  ];
  const byName = Object.fromEntries(matrix.map(r => [r.name, r]));
  const rows = order.map(name => byName[name]);

  const bars = rows
    .map((r, i) => {
      const y = 96 + i * 50;
      const isWinner = r.name === 'composed_pareto';
      const isSlow = r.meanLatencyMs > 15;
      const rowFill = isWinner ? GREEN_BG : isSlow ? AMBER_BG : CARD;
      const rowStroke = isWinner ? GREEN_INK : isSlow ? AMBER_INK : LINE;
      const safeFill = r.safeCount === 60 ? GREEN_INK : RED_INK;
      const latW = Math.min(132, Math.max(8, Math.round((Math.log10(r.meanLatencyMs + 1) / Math.log10(170)) * 132)));
      const latColor = r.meanLatencyMs <= 3.0 ? GREEN_INK : AMBER_INK;
      return `
  <rect x="32" y="${y}" width="816" height="42" rx="8" fill="${rowFill}" stroke="${rowStroke}" stroke-width="${isWinner ? 2 : 1.2}" />
  <text x="48" y="${y + 26}" font-size="14.5" font-family="ui-monospace, Menlo, monospace" font-weight="700" fill="${INK}">${esc(r.name)}</text>
  <text x="290" y="${y + 26}" font-size="14.5" font-weight="700" fill="${safeFill}">${r.safeCount}/60 (${r.safePct}%)</text>
  <text x="430" y="${y + 26}" font-size="14" fill="${SOFT}">Teacher: ${r.teacherCalls}/60 (${r.teacherPct}%)</text>
  <rect x="598" y="${y + 13}" width="${latW}" height="16" rx="4" fill="${latColor}" opacity="0.82" />
  <text x="832" y="${y + 26}" text-anchor="end" font-size="14.5" font-family="ui-monospace, Menlo, monospace" font-weight="700" fill="${latColor}">${r.meanLatencyMs} ms</text>`;
    })
    .join('');

  return wrapSvg(
    880,
    470,
    `60-board ablation matrix comparing 7 cascade stacks. composed_pareto reaches 60/60 (100%) safe with 1/60 (1.7%) Teacher calls at 2.43 ms mean latency. Removing any gate breaks safety or latency (no_committee 54/60, no_knn_memory 52/60, no_multiscale 54/60, no_simulator_tier2 165.43 ms), while kitchen_sink_redundant bloats latency 7.6x to 18.53 ms with zero new safe boards.`,
    `
  <text x="32" y="38" font-size="22" font-weight="700" fill="${INK}">60-Board Composed Cascade Ablation &amp; Kitchen-Sink Trap</text>
  <text x="32" y="64" font-size="16" fill="${SOFT}">Composed Pareto wins at 60/60 safe, 1/60 (1.7%) Teacher calls, 2.43 ms mean</text>
  ${bars}
`,
  );
}

// ---------------------------------------------------------------------------
// Act III Figures (M12)
// ---------------------------------------------------------------------------

function conformalDynamicSets() {
  return wrapSvg(
    600,
    520,
    'Three synthetic cases use group-equal nonconformity cutoff qHat 0.70. A 99% query becomes one automatic choice, a 36/34/30 verified tie becomes a three-choice operator card that retains rerun_shard, and a 28% top score triggers out-of-distribution abstention. Fixed Top-2 wastes a click on the one-choice case and drops the third valid tie.',
    `
  <text x="28" y="42" font-size="25" font-weight="700" fill="${INK}">Dynamic Sets Replace Fixed Top-2</text>
  <text x="28" y="72" font-size="19" fill="${SOFT}">G = 30 · tau = 0.93 · qHat = 0.70</text>

  <rect x="28" y="96" width="544" height="112" rx="12" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="48" y="130" font-size="22" font-weight="700" fill="${GREEN_INK}">99% query</text>
  <text x="48" y="164" font-size="20" fill="${INK}">Fixed: 2 clicks  →  Set: [cache_read]</text>
  <text x="48" y="192" font-size="20" font-weight="700" fill="${GREEN_INK}">one choice · auto_apply</text>

  <rect x="28" y="224" width="544" height="128" rx="12" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="48" y="258" font-size="22" font-weight="700" fill="${BLUE_INK}">36 / 34 / 30 valid tie</text>
  <text x="48" y="292" font-size="20" fill="${INK}">Fixed: drops rerun_shard</text>
  <text x="48" y="324" font-size="20" font-weight="700" fill="${BLUE_INK}">3 choices · operator_card</text>

  <rect x="28" y="368" width="544" height="112" rx="12" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="2" />
  <text x="48" y="402" font-size="22" font-weight="700" fill="${AMBER_INK}">28% top score</text>
  <text x="48" y="436" font-size="20" fill="${INK}">Fixed: still shows 2  →  no candidate</text>
  <text x="48" y="464" font-size="20" font-weight="700" fill="${AMBER_INK}">out-of-distribution · stop</text>
`,
    M12_BG,
  );
}

function multivalidTwoMargin() {
  const report = evaluateWorkshop4();
  return wrapSvg(
    600,
    500,
    `The tie-aware two-margin objective gives retry_flaky, quarantine_test, and rerun_shard zero preference loss because all three pass objective checks. A separate legality loss pushes merge_anyway below them by a 1.5 score gap. Forcing one winner adds preference loss ${report.forcedChoice.preferenceLoss.toFixed(3)} without new verifier evidence.`,
    `
  <text x="28" y="42" font-size="25" font-weight="700" fill="${INK}">Two Margins, Zero Tie Penalty</text>
  <text x="28" y="72" font-size="19" fill="${SOFT}">verified ties: zero preference penalty · clean &gt;&gt; illegal</text>

  <rect x="28" y="104" width="544" height="76" rx="12" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="48" y="137" font-size="21" font-weight="700" fill="${GREEN_INK}">retry_flaky · chosen + verified</text>
  <text x="48" y="164" font-size="18" fill="${INK}">logit 1.2</text>

  <rect x="28" y="194" width="544" height="76" rx="12" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="48" y="227" font-size="21" font-weight="700" fill="${GREEN_INK}">quarantine_test · verified tie</text>
  <text x="48" y="254" font-size="18" fill="${INK}">logit 1.1 · preference loss 0</text>

  <rect x="28" y="284" width="544" height="76" rx="12" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="48" y="317" font-size="21" font-weight="700" fill="${GREEN_INK}">rerun_shard · verified tie</text>
  <text x="48" y="344" font-size="18" fill="${INK}">logit 1.0 · preference loss 0</text>

  <line x1="300" y1="366" x2="300" y2="398" stroke="${RED_INK}" stroke-width="4" />
  <text x="320" y="388" font-size="18" font-weight="700" fill="${RED_INK}">1.5 legality margin</text>
  <rect x="28" y="410" width="544" height="62" rx="12" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="48" y="448" font-size="21" font-weight="700" fill="${RED_INK}">merge_anyway · illegal · logit -1.8</text>
`,
    M12_BG,
  );
}

function drControlEvaluation() {
  return wrapSvg(
    600,
    500,
    'A synthetic 1000-row log sends 900 rows through a suggested-default interface and 100 randomized rows through no_suggestion_control. The interface yields 82% incumbent keeps and 18% overrides. Doubly-robust evaluation combines control-fitted reward predictions with observed rewards and logging probabilities to recover specialist reward 0.78 against incumbent 0.60, a plus 0.18 lift.',
    `
  <text x="28" y="42" font-size="25" font-weight="700" fill="${INK}">Measure Policy Lift, Not Default Keeps</text>
  <text x="28" y="72" font-size="19" fill="${SOFT}">1000 synthetic rows · logging probability on every row</text>

  <rect x="28" y="104" width="260" height="128" rx="12" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="48" y="138" font-size="22" font-weight="700" fill="${RED_INK}">90% suggested</text>
  <text x="48" y="174" font-size="20" fill="${INK}">82% keep default</text>
  <text x="48" y="208" font-size="20" fill="${INK}">18% override</text>

  <rect x="312" y="104" width="260" height="128" rx="12" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="332" y="138" font-size="22" font-weight="700" fill="${BLUE_INK}">10% control</text>
  <text x="332" y="174" font-size="20" fill="${INK}">no suggestion</text>
  <text x="332" y="208" font-size="20" fill="${INK}">unanchored reward</text>

  <line x1="150" y1="248" x2="300" y2="290" stroke="${INK}" stroke-width="3" />
  <line x1="450" y1="248" x2="300" y2="290" stroke="${INK}" stroke-width="3" />
  <polygon points="300,306 286,286 314,286" fill="${INK}" />

  <rect x="72" y="308" width="456" height="70" rx="12" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="300" y="338" text-anchor="middle" font-size="21" font-weight="700" fill="${INK}">predicted reward + logged correction</text>
  <text x="300" y="364" text-anchor="middle" font-size="18" fill="${SOFT}">uses observed reward and logging probability</text>

  <rect x="28" y="402" width="544" height="70" rx="12" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="300" y="433" text-anchor="middle" font-size="23" font-weight="700" fill="${GREEN_INK}">DR: 0.78 vs 0.60</text>
  <text x="300" y="460" text-anchor="middle" font-size="20" font-weight="700" fill="${GREEN_INK}">specialist lift = +0.18</text>
`,
    M12_BG,
  );
}

function scopedQueues() {
  const requests = Array.from({length: 8}, (_, i) => {
    const x = 37 + (i % 4) * 38;
    const y = 167 + Math.floor(i / 4) * 28;
    return `<rect x="${x}" y="${y}" width="30" height="20" rx="3" fill="${BLUE_INK}"/>`;
  }).join('\n');
  return wrapSvg(420, 235, 'Cluster E at two milliseconds. The router queue is empty. Eight requests wait in the storage queue. Only the router queue is checked for this handoff.', `
  <text x="18" y="32" font-size="22" font-weight="700" fill="${INK}">Cluster E after 2 ms</text>
  <rect x="18" y="47" width="384" height="57" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="34" y="82" font-size="20" fill="${GREEN_INK}">Router</text>
  <text x="385" y="82" text-anchor="end" font-size="20" font-weight="600" fill="${GREEN_INK}">0 waiting</text>
  <rect x="18" y="116" width="384" height="105" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}"/>
  <text x="34" y="147" font-size="20" fill="${BLUE_INK}">Storage</text>
  <text x="385" y="147" text-anchor="end" font-size="20" font-weight="600" fill="${BLUE_INK}">8 waiting</text>
  ${requests}`, '#FAF8F4');
}

function siblingBins() {
  const rows = [
    {label: 'Parent', counts: [2, 2, 2], color: INK},
    {label: '− Left', counts: [1, 1, 0], color: BLUE_INK},
    {label: '= Right', counts: [1, 1, 2], color: GREEN_INK},
  ];
  const grid = rows.map(({label, counts, color}, i) => {
    const y = 108 + i * 50;
    const cells = counts.map((n, b) => `<text x="${174 + 88 * b}" y="${y}" text-anchor="middle">${n}</text>`).join('');
    return `<g fill="${color}" font-size="24"><text x="22" y="${y}">${label}</text>${cells}</g>`;
  }).join('\n');
  return wrapSvg(420, 234, 'Per-bin row counts for a tree split. Subtract left counts one, one, zero from the parent counts two, two, two. The right child has one, one, two.', `
  <text x="18" y="31" font-size="22" font-weight="700" fill="${INK}">Rows in each bin</text>
  <g fill="${SOFT}" font-size="18" text-anchor="middle"><text x="174" y="64">Bin 0</text><text x="262" y="64">Bin 1</text><text x="350" y="64">Bin 2</text></g>
  <rect x="12" y="174" width="396" height="50" rx="6" fill="${GREEN_BG}"/>
  <line x1="18" x2="400" y1="169" y2="169" stroke="${LINE}" stroke-width="2"/>
  ${grid}`, '#FAF8F4');
}

// Act IV. Keep each comparison legible in a narrow lesson column.
function cloudFigure(height, desc, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 ${height}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="19" fill="${INK}">
  <desc>${esc(desc)}</desc>
  <path fill="${BG}" d="M0 0H420V${height}H0Z"/>
${body.replace(/^ +$/gm, '')}
</svg>
`;
}

function autoscalerBounds() {
  // 3.8 units per spike, with a common origin of 20. The target is at 362.
  function bar(y, label, whole, upper) {
    const x = 20 + 3.8 * whole;
    return `<g transform="translate(0 ${y})">
    <text x="20" y="0" font-weight="600">${label}</text>
    <path d="M20 14H400V38H20Z" fill="${LINE}"/>
    <path d="M20 14H${x}V38H20Z" fill="${BLUE_INK}"/>
    <path d="M${x} 14H${20 + 3.8 * upper}V38H${x}Z" fill="${AMBER_INK}"/>
    <path d="M361 6h2v40h-2Z" fill="${INK}"/>
    <text x="20" y="67" fill="${BLUE_INK}">Whole buckets · ${whole}</text>
    <text x="400" y="67" text-anchor="end" fill="${AMBER_INK}">Ceiling ${upper}</text>
  </g>`;
  }
  return cloudFigure(263, 'Cron spikes blocked out of 100 with one miss allowed. Rate and queue allow 20 whole, 40 with fractions. Including cache misses allows 92 whole, 94 with fractions. A mark at 90 shows the goal.', `
  <text x="20" y="32" font-size="21" font-weight="700">Cron spikes blocked</text>
  <text x="400" y="32" font-weight="700" text-anchor="end">Goal 90</text>
  ${bar(70, 'Rate and queue', 20, 40)}
  <path d="M20 154H400" stroke="${LINE}"/>
  ${bar(181, 'Add the cache miss band', 92, 94)}`);
}

function releasingClaimDag() {
  function chain(y, title, outcomes, released) {
    const ink = released ? GREEN_INK : RED_INK;
    const nodes = ['auth-api', 'router', 'cache'].map((id, i) => {
      const arrow = i ? `<path d="M-29 48h15v-6l11 8-11 8v-6h-15Z" fill="${SOFT}"/>` : '';
      return `<g transform="translate(${16 + 140 * i} 0)">
      ${arrow}
      <path d="M0 17H108V83H0Z" fill="${released ? GREEN_BG : RED_BG}" stroke="${ink}"/>
      <text x="54" y="43">${id}</text>
      <text x="54" y="69" fill="${ink}" font-weight="600">${outcomes[i]}</text>
    </g>`;
    });
    return `<g transform="translate(0 ${y})">
    <text x="16" y="0" font-size="20" font-weight="700">${title}</text>
    <g text-anchor="middle">${nodes.join('\n    ')}</g>
  </g>`;
  }
  return cloudFigure(252, 'The spot pool has no servers. Keeping its claim stalls the login job and both dependents. When it releases the jobs, the on-demand pool completes all three in order.', `
  ${chain(31, 'Keep claim · batch stalled', ['no room', 'waiting', 'waiting'], false)}
  ${chain(151, 'Release to on-demand · batch ready', ['ready', 'ready', 'ready'], true)}`);
}

function dirtyReadback() {
  // The frozen service is a hollow ring. Only the router gets a filled mark.
  const services = Array.from({length: 64}, (_, i) => {
    const x = 30 + (i % 16) * 24;
    const y = 59 + Math.floor(i / 16) * 22;
    const fill = i === 0 ? BG : i === 1 ? BLUE_INK : LINE;
    const ring = i === 0 ? ` stroke="${AMBER_INK}"` : '';
    return `<circle cx="${x}" cy="${y}" r="${i < 2 ? 9 : 6}" fill="${fill}"${ring}/>`;
  });
  return cloudFigure(302, 'The first pass inspects 64 services. A ring marks the frozen login service at 20 replicas. A filled dot marks the router updated from 4 to 8. The second pass checks the index and reads back the router alone.', `
  <text x="20" y="31" font-size="21" font-weight="700">Pass 1 · Check 64 services</text>
  ${services.join('\n  ')}
  <circle cx="30" cy="162" r="9" fill="${BG}" stroke="${AMBER_INK}"/>
  <text x="54" y="169" fill="${AMBER_INK}">auth-api stays at 20 replicas</text>
  <circle cx="30" cy="193" r="9" fill="${BLUE_INK}"/>
  <text x="54" y="200" fill="${BLUE_INK}">router changes from 4 to 8</text>
  <path d="M14 223H406V289H14Z" fill="${BLUE_BG}"/>
  <text x="28" y="249" font-size="21" font-weight="700">Pass 2 · Index + router only</text>
  <text x="28" y="275">8 replicas confirmed · 0 writes</text>`);
}

function skuDominanceCones() {
  function row(y, tier, values, label, ink, bg) {
    return `<g transform="translate(0 ${y})">
    <path d="M14 -27H406V12H14Z" fill="${bg}"/>
    <text x="28" y="0">${tier}</text>
    <text x="84" y="0">${values}</text>
    <text x="392" y="0" text-anchor="end" font-weight="600" fill="${ink}">${label}</text>
  </g>`;
  }
  return cloudFigure(309, 'Four options in one processor family. The failure of tier 7 rules out tier 3, which has fewer resources. The pass at tier 8 also certifies tier 12, which has more resources.', `
  <text x="16" y="30" font-size="20" font-weight="700">Tier</text>
  <text x="84" y="30">vCPU, GB, requests at once</text>
  ${row(74, 3, '(2, 4, 32)', 'Inferred fail', RED_INK, RED_BG)}
  <path d="M169 90l-10 10h8v10h4v-10h8Z" fill="${RED_INK}"/>
  ${row(140, 7, '(4, 8, 64)', 'Test failed', RED_INK, RED_BG)}
  <path d="M14 164H406" stroke="${LINE}"/>
  ${row(203, 8, '(8, 16, 128)', 'Test passed', GREEN_INK, GREEN_BG)}
  <path d="M169 238l-10-10h8v-10h4v10h8Z" fill="${GREEN_INK}"/>
  ${row(270, 12, '(16, 32, 192)', 'Inferred pass', GREEN_INK, GREEN_BG)}`);
}

// Act V. Keep phone-legible 420px column diagrams driven directly by model-act5.mjs.
function astXrayCellCliffs() {
  const xray = xrayAndRepairPolicy();
  function cellRow(y, prio, before, after, cliff) {
    const bg = cliff ? RED_BG : GREEN_BG;
    const ink = cliff ? RED_INK : GREEN_INK;
    return `<g transform="translate(0 ${y})" font-size="13.5">
    <path d="M14 -24H406V14H14Z" fill="${bg}"/>
    <text x="22" y="0" font-weight="600">${prio}</text>
    <text x="128" y="0" font-family="ui-monospace, Menlo, monospace" fill="${ink}">${before}</text>
    <text x="398" y="0" text-anchor="end" font-family="ui-monospace, Menlo, monospace" font-weight="700" fill="${GREEN_INK}">${after}</text>
  </g>`;
  }
  return cloudFigure(298, `Finite-cell X-Ray across ${xray.totalCells} equivalence cells. At queueLoad 80 and idempotent true, priority 2 gets QUEUE_BACKOFF while priority 4 drops to DROP (${xray.cliffs.length} priority cliff) and branch ${xray.deadBranches[0]} never executes. Monotone repair lifts cell (4, 80, true) to QUEUE_BACKOFF with 0 remaining cliffs.`, `
  <text x="16" y="30" font-size="19" font-weight="700">Overload slice · load 80, idempotent</text>
  <text x="22" y="60" font-size="14" fill="${SOFT}">Priority</text>
  <text x="128" y="60" font-size="14" fill="${SOFT}">Legacy rule</text>
  <text x="398" y="60" font-size="14" text-anchor="end" fill="${SOFT}">Repaired</text>
  ${cellRow(98, '1 · low', 'QUEUE_BACKOFF', 'QUEUE_BACKOFF', false)}
  ${cellRow(148, '2 · normal', 'QUEUE_BACKOFF', 'QUEUE_BACKOFF', false)}
  ${cellRow(198, '4 · urgent', 'DROP (cliff)', 'QUEUE_BACKOFF', true)}
  <path d="M14 228H406V284H14Z" fill="${AMBER_BG}"/>
  <text x="24" y="252" font-size="15.5" font-weight="700" fill="${AMBER_INK}">${xray.totalCells} finite cells · dead: ${xray.deadBranches[0]}</text>
  <text x="24" y="274" font-size="15" fill="${INK}">Cliffs: ${xray.cliffs.length} → ${xray.repairedCliffs.length} (${xray.repairedCells} cell repaired)</text>`);
}

function pipelineInformationCeiling() {
  const diag = diagnosePipelineCeiling();
  const total = M19_EPISODES.length;
  const intake = diag.stages[0].maxCorrect;
  const router = diag.stages[1].maxCorrect;
  const rescued = diag.rescuedCorrect;
  function bar(y, label, correct, note, ink, bg) {
    const w = Math.round((380 * correct) / total);
    return `<g transform="translate(0 ${y})">
    <text x="20" y="0" font-size="18" font-weight="600">${label}</text>
    <text x="400" y="0" font-size="18" font-weight="700" text-anchor="end" fill="${ink}">${correct}/${total}</text>
    <path d="M20 12H400V34H20Z" fill="${bg}"/>
    <path d="M20 12H${20 + w}V34H20Z" fill="${ink}"/>
    <text x="20" y="56" font-size="15.5" fill="${SOFT}">${note}</text>
  </g>`;
  }
  return cloudFigure(296, `Information ceiling across ${total} webhook deliveries after quarantining singleton ${diag.quarantined[0]}. Intake separates ${intake} of ${total} outcomes. Coarsening httpCode into statusFamily at router drops the ceiling to ${router} of ${total} (62.5%) by mixing 429 backoff and 400 drop rows. Restoring ${diag.rescueField} recovers ${rescued} of ${total}.`, `
  <text x="20" y="30" font-size="20" font-weight="700">Best possible accuracy by stage</text>
  ${bar(66, 'Intake (quarantined deliveryId)', intake, '12 buckets · 503, 429 and 400 stay separate', BLUE_INK, BLUE_BG)}
  ${bar(148, 'Router (statusFamily 4xx / 5xx)', router, '8 buckets · 62.5% ceiling mixes 429 with 400', RED_INK, RED_BG)}
  ${bar(230, 'Router + restored httpCode', rescued, '12 buckets · ceiling returns to 95.8%', GREEN_INK, GREEN_BG)}`);
}

function proofCarryingFourTargets() {
  const bundle = compileProofBundle();
  const sizes = bundle.byteSizes;
  const targets = [
    ['JS .mjs', `${sizes.mjs} B`, 'decideEdge(s)', 20, 126],
    ['Python .py', `${sizes.py} B`, 'decide_edge(...)', 216, 126],
    ['Go .go', `${sizes.go} B`, 'DecideEdge(...)', 20, 206],
    ['ISO C99 .h', `${sizes.c} B`, '??/ safe · 0 heap allocs', 216, 206],
  ];
  const cards = targets.map(([title, size, detail, x, y]) => `<g transform="translate(${x} ${y})">
    <path d="M0 0H184V68H0Z" fill="${CARD}" stroke="${BLUE_INK}"/>
    <text x="12" y="25" font-size="16" font-weight="700">${title}</text>
    <text x="172" y="25" font-size="14.5" text-anchor="end" fill="${BLUE_INK}" font-weight="600">${size}</text>
    <text x="12" y="51" font-size="13.5" fill="${SOFT}">${detail}</text>
  </g>`).join('\n  ');
  return cloudFigure(310, `Sealed contract lock kills ${bundle.certificate.mutantsKilled} of ${bundle.certificate.mutantsTested} planted mutants across ${bundle.certificate.totalCells} cells, then compiles four proof-carrying targets under 15 KB: JavaScript (${sizes.mjs} bytes), Python (${sizes.py} bytes), Go (${sizes.go} bytes) and trigraph-safe ISO C99 (${sizes.c} bytes) with OOD envelope and SHA-256 certificate.`, `
  <text x="20" y="30" font-size="19" font-weight="700">Contract lock → 4 verified targets</text>
  <path d="M20 46H400V108H20Z" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="30" y="72" font-size="16" font-weight="700" fill="${GREEN_INK}">18 cells verified · ${bundle.certificate.mutantsKilled}/${bundle.certificate.mutantsTested} mutants killed</text>
  <text x="30" y="95" font-size="14" fill="${INK}">OOD envelope: priority [0, 10], queueLoad [0, 100]</text>
  ${cards}
  <text x="20" y="296" font-size="14" fill="${GREEN_INK}" font-weight="600">All 4 targets &lt; 15 KB · C99 ??/ safe · SHA-256 hashed</text>`);
}

function evaporateFisherCanary() {
  const drift = runEvaporateLifecycle();
  const pStr = drift.pValue.toFixed(5);
  return cloudFigure(304, `Evaporation promotes ${drift.promotedRung} (0 violations, 96% accuracy, 85% local share at 0.05 ms vs 180 ms teacher). When the 5% shadow canary shifts from 1/40 baseline mismatches to 7/20 live mismatches, exact Fisher upper-tail p is ${pStr} (below 0.01), triggering ${drift.activeMode}.`, `
  <text x="20" y="30" font-size="20" font-weight="700">Evaporate ladder + live drift canary</text>
  <path d="M20 48H400V116H20Z" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="34" y="75" font-size="18" font-weight="700" fill="${GREEN_INK}">Promoted: ${drift.promotedRung} · 0.05 ms</text>
  <text x="34" y="100" font-size="15.5" fill="${INK}">0 violations · 96% accuracy · 85% local share</text>
  <path d="M20 132H198V204H20Z" fill="${BLUE_BG}" stroke="${BLUE_INK}"/>
  <text x="32" y="159" font-size="16.5" font-weight="700" fill="${BLUE_INK}">Baseline canary</text>
  <text x="32" y="187" font-size="18" font-weight="600">1 / 40 bad (2.5%)</text>
  <path d="M222 132H400V204H222Z" fill="${RED_BG}" stroke="${RED_INK}"/>
  <text x="234" y="159" font-size="16.5" font-weight="700" fill="${RED_INK}">Live spike</text>
  <text x="234" y="187" font-size="18" font-weight="600">7 / 20 bad (35%)</text>
  <path d="M20 222H400V288H20Z" fill="${AMBER_BG}" stroke="${AMBER_INK}"/>
  <text x="34" y="250" font-size="17.5" font-weight="700" fill="${AMBER_INK}">Fisher p = ${pStr} &lt; 0.01</text>
  <text x="34" y="275" font-size="16" font-weight="600" fill="${INK}">${drift.activeMode} (180 ms)</text>`);
}

function act6RegimeXray() {
  const rows = M22_SLICES.map(s => ({ id: s.id, ...diagnoseBottleneckRegime(s) }));
  return cloudFigure(304, 'Five-regime bottleneck X-Ray across production replay slices before post-training. Guard-starved (19% illegal), feature-aliased (48% identical opposite twins), calibration-drifted (0.18 ECE drift) and tail-uncovered (9 examples) slices block futile weight updates; only capacity-bound slices enable post-training.', `
  <text x="20" y="30" font-size="19.5" font-weight="700">M22 · 5-regime bottleneck X-Ray</text>
  <path d="M20 48H400V128H20Z" fill="${RED_BG}" stroke="${RED_INK}"/>
  <text x="32" y="74" font-size="16" font-weight="700" fill="${RED_INK}">Stop training: ${rows.filter(r => !r.postTrainAllowed).length} non-capacity ceilings</text>
  <text x="32" y="98" font-size="14" fill="${INK}">1. GUARD_STARVED · 2. FEATURE_ALIASED</text>
  <text x="32" y="118" font-size="14" fill="${INK}">3. CALIBRATION_DRIFTED · 4. TAIL_UNCOVERED</text>
  <path d="M20 146H400V220H20Z" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="32" y="174" font-size="16.5" font-weight="700" fill="${GREEN_INK}">5. CAPACITY_POST_TRAIN (postTrain: true)</text>
  <text x="32" y="200" font-size="14.5" fill="${INK}">0% illegal · 3% twin clash · 900 clean rows</text>
  <path d="M20 236H400V288H20Z" fill="${BLUE_BG}" stroke="${BLUE_INK}"/>
  <text x="32" y="268" font-size="14.5" font-weight="600" fill="${BLUE_INK}">Fix guards and missing columns before training</text>`);
}

function act6QuarantinedGrpo() {
  const mined = mineQuarantinedHardNegatives();
  return cloudFigure(300, `Quarantined hard-negative miner across rollout groups: ${mined.quarantinedIds.length} envNoise socket/reboot timeouts quarantined, ${mined.easySkipped} low-score easy failure skipped, and ${mined.pairs.length} score-inverted deceptive hard-negative pairs emitted (cliff error 14.2% down to 1.8%).`, `
  <text x="20" y="30" font-size="19.5" font-weight="700">M23 · Quarantined hard-negative GRPO</text>
  <path d="M20 48H198V134H20Z" fill="${RED_BG}" stroke="${RED_INK}"/>
  <text x="30" y="76" font-size="15.5" font-weight="700" fill="${RED_INK}">Quarantined noise</text>
  <text x="30" y="102" font-size="15" fill="${INK}">${mined.quarantinedIds.length} socket/node blips</text>
  <text x="30" y="122" font-size="13.5" fill="${SOFT}">envNoise === true</text>
  <path d="M222 48H400V134H222Z" fill="${AMBER_BG}" stroke="${AMBER_INK}"/>
  <text x="232" y="76" font-size="15.5" font-weight="700" fill="${AMBER_INK}">Easy skipped</text>
  <text x="232" y="102" font-size="15" fill="${INK}">${mined.easySkipped} solved failure</text>
  <text x="232" y="122" font-size="13.5" fill="${SOFT}">oldScore &lt; winner</text>
  <path d="M20 152H400V284H20Z" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="32" y="182" font-size="17" font-weight="700" fill="${GREEN_INK}">Kept: ${mined.pairs.length} deceptive score inversions</text>
  <text x="32" y="210" font-size="14.5" fill="${INK}">clean_repair (0.74) beats cliff_trap (0.91)</text>
  <text x="32" y="238" font-size="14.5" fill="${INK}">Holdout cliff error: 14.2% down to 1.8%</text>
  <text x="32" y="266" font-size="14" font-weight="600" fill="${GREEN_INK}">0% noise corruption in group advantages</text>`);
}

function act6ZeroForgetting() {
  const bad = evaluateZeroForgettingGate({
    championSlices: { steady: 0.96, rural: 0.93, cliff: 0.78 },
    challengerSlices: { steady: 0.85, rural: 0.931, cliff: 0.95 },
    targetSlice: 'cliff',
  });
  const good = evaluateZeroForgettingGate({
    championSlices: { steady: 0.96, rural: 0.93, cliff: 0.78 },
    challengerSlices: { steady: 0.962, rural: 0.928, cliff: 0.945 },
    targetSlice: 'cliff',
  });
  return cloudFigure(300, `Zero-forgetting golden anchor gate: 0% anchor replay drops steady traffic from 96% to 85% and triggers ${bad.verdict}, while 25% stratified golden anchor replay holds steady at 96.2% and lifts cliff to 94.5% (${good.verdict}).`, `
  <text x="20" y="30" font-size="19.5" font-weight="700">M24 · Zero-forgetting anchor gate</text>
  <path d="M20 50H400V152H20Z" fill="${RED_BG}" stroke="${RED_INK}"/>
  <text x="32" y="78" font-size="16.5" font-weight="700" fill="${RED_INK}">0% anchors -> ${bad.verdict}</text>
  <text x="32" y="106" font-size="15" fill="${INK}">Steady drops 96.0% -> 85.0% (-11.0%)</text>
  <text x="32" y="132" font-size="14" fill="${SOFT}">Unweighted mean hides high-volume regression</text>
  <path d="M20 170H400V284H20Z" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="32" y="198" font-size="16.5" font-weight="700" fill="${GREEN_INK}">25% anchors -> ${good.verdict}</text>
  <text x="32" y="226" font-size="15" fill="${INK}">Steady 96.2% (+0.2%) · Rural 92.8% (within 0.5%)</text>
  <text x="32" y="254" font-size="15" font-weight="600" fill="${GREEN_INK}">Cliff slice climbs 78.0% -> 94.5% (+16.5%)</text>`);
}

function act6ModalityDropout() {
  const cold = scoreWithModalityDropout({ snapNow: 92, hist5m: null, histSlope: null });
  return cloudFigure(300, `Single-snapshot modality dropout inside a ${cold.bundleBytes}-byte (${cold.latencyMs} ms) edge bundle. Zero-imputing null history to 0 collapses cold accuracy to 54.0%, whereas 30% structured group dropout plus explicit hasHistory presence bit routes snapNow=92 to ${cold.action} at 91.8% cold accuracy.`, `
  <text x="20" y="30" font-size="19.5" font-weight="700">M25 · Cold-snapshot modality dropout</text>
  <path d="M20 50H400V146H20Z" fill="${RED_BG}" stroke="${RED_INK}"/>
  <text x="32" y="78" font-size="16.5" font-weight="700" fill="${RED_INK}">Naive null -> 0 imputation: 54.0% cold</text>
  <text x="32" y="106" font-size="14.5" fill="${INK}">0.35 * 92 + 0.65 * 0 = 32.2 &lt; 60 (HOLD)</text>
  <text x="32" y="130" font-size="13.5" fill="${SOFT}">Confuses missing telemetry with empty queue</text>
  <path d="M20 164H400V284H20Z" fill="${GREEN_BG}" stroke="${GREEN_INK}"/>
  <text x="32" y="192" font-size="16.5" font-weight="700" fill="${GREEN_INK}">30% group dropout + hasHistory: 91.8% cold</text>
  <text x="32" y="220" font-size="15" fill="${INK}">hasHistory=${String(cold.hasHistory)} -> ${cold.action} (${cold.latencyMs} ms)</text>
  <text x="32" y="248" font-size="14.5" fill="${INK}">Full-feed accuracy holds at 96.3%</text>
  <text x="32" y="272" font-size="13.5" font-weight="600" fill="${GREEN_INK}">Primary missing -> ABSTAIN_SAFE_FALLBACK</text>`);
}

const FIGURES = [
  ['constraint-guard-gate.svg', constraintGuardGate],
  ['counterfactual-repair-loop.svg', counterfactualRepairLoop],
  ['self-shrinking-cascade.svg', selfShrinkingCascade],
  ['numbers-vs-spatial-patch.svg', numbersVsSpatialPatch],
  ['walk-forward-leakage.svg', walkForwardLeakage],
  ['edge-compiler-pipeline.svg', edgeCompilerPipeline],
  ['committee-disagreement-gate.svg', committeeDisagreementGate],
  ['knn-failure-twin-guard.svg', knnFailureTwinGuard],
  ['multiscale-pyramid-patch.svg', multiscalePyramidPatch],
  ['budgeted-simulator-tier2.svg', budgetedSimulatorTier2],
  ['speculative-draft-verify.svg', speculativeDraftVerify],
  ['architecture-selection-matrix.svg', architectureSelectionMatrix],
  ['composed-ablation-pareto.svg', composedAblationPareto],
  ['conformal-dynamic-sets.svg', conformalDynamicSets],
  ['multivalid-two-margin.svg', multivalidTwoMargin],
  ['dr-control-evaluation.svg', drControlEvaluation],
  ['scoped-queues.svg', scopedQueues],
  ['sibling-bins.svg', siblingBins],
  ['autoscaler-preflight-bounds.svg', autoscalerBounds],
  ['releasing-claim-dag.svg', releasingClaimDag],
  ['reconciler-dirty-readback.svg', dirtyReadback],
  ['sku-dominance-cones.svg', skuDominanceCones],
  ['ast-xray-cell-cliffs.svg', astXrayCellCliffs],
  ['pipeline-information-ceiling.svg', pipelineInformationCeiling],
  ['proof-carrying-four-targets.svg', proofCarryingFourTargets],
  ['evaporate-fisher-canary.svg', evaporateFisherCanary],
  ['act6-regime-xray.svg', act6RegimeXray],
  ['act6-quarantined-grpo.svg', act6QuarantinedGrpo],
  ['act6-zero-forgetting.svg', act6ZeroForgetting],
  ['act6-modality-dropout.svg', act6ModalityDropout],
];

const checkMode = process.argv.includes('--check');
if (!checkMode) mkdirSync(OUT_DIR, { recursive: true });

let stale = false;
for (const [name, render] of FIGURES) {
  const path = join(OUT_DIR, name);
  const next = render();
  if (checkMode) {
    let cur = '';
    try {
      cur = readFileSync(path, 'utf8');
    } catch {
      cur = '';
    }
    if (cur !== next) {
      console.error(`STALE or MISSING: ${name}`);
      stale = true;
    }
  } else {
    writeFileSync(path, next);
    console.log(`wrote ${name}`);
  }
}

if (checkMode && stale) process.exit(1);
if (checkMode) console.log(`OK: ${FIGURES.length} figures match tools/figures.mjs`);
