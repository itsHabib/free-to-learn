#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALIAS_PAIR,
  GRID_SIZE,
  buildOccupancyPatch16x16,
  evaluateNumbersVsPatch,
  extractBoardSummary,
  extractPatchDescriptors,
} from '../model.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, '..', 'lessons', 'figures');

const BG = '#FAF8F4';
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

function wrapSvg(width, height, desc, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect x="0" y="0" width="${width}" height="${height}" fill="${BG}" rx="12" />`,
    body,
    '</svg>',
    '',
  ].join('\n');
}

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
  <text x="358" y="188" font-size="17" font-weight="700" fill="${RED_INK}">ERR_CLEARANCE_SHORT (22/24 violations)</text>

  <rect x="340" y="216" width="508" height="108" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="358" y="248" font-size="18" font-weight="700" fill="${GREEN_INK}">Guard ON: maskLegalActions + verifyRoute</text>
  <text x="358" y="278" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${INK}">masks direct_north -&gt; dual_via_underpass (0.57)</text>
  <text x="358" y="308" font-size="17" font-weight="700" fill="${GREEN_INK}">OK verified (0/24 hard violations)</text>

  <rect x="32" y="340" width="816" height="42" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="440" y="367" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">Filter illegal routes before top-score selection, then run post-output verifier</text>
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
  // Highlight north corridor band (rows 2..4, cols 1..14)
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
  // Route arrow across row 3 for open or blocked bar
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

const FIGURES = [
  ['constraint-guard-gate.svg', constraintGuardGate],
  ['counterfactual-repair-loop.svg', counterfactualRepairLoop],
  ['self-shrinking-cascade.svg', selfShrinkingCascade],
  ['numbers-vs-spatial-patch.svg', numbersVsSpatialPatch],
  ['walk-forward-leakage.svg', walkForwardLeakage],
  ['edge-compiler-pipeline.svg', edgeCompilerPipeline],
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
