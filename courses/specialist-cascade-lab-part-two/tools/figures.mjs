#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  KNN_ANCHORS,
  PYRAMID_SUITE,
  ROUTE_IDS,
  committeeGate,
  createMemoryIndex,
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
    const r = runBudgetedLookahead(b, ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 });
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

const FIGURES = [
  ['committee-disagreement-gate.svg', committeeDisagreementGate],
  ['knn-failure-twin-guard.svg', knnFailureTwinGuard],
  ['multiscale-pyramid-patch.svg', multiscalePyramidPatch],
  ['budgeted-simulator-tier2.svg', budgetedSimulatorTier2],
  ['speculative-draft-verify.svg', speculativeDraftVerify],
  ['architecture-selection-matrix.svg', architectureSelectionMatrix],
  ['composed-ablation-pareto.svg', composedAblationPareto],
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
