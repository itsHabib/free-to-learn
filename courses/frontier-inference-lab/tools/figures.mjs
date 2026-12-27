#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, '..', 'lessons', 'figures');

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCard([name, desc, title, badHead, badSub, okHead, okSub]) {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 264" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">',
    `  <desc>${esc(desc)}</desc>`,
    '  <rect x="0" y="0" width="420" height="264" rx="10" fill="#FAF8F4" stroke="#D8D2C5" stroke-width="1.5" />',
    `  <text x="18" y="30" font-size="18" font-weight="700" fill="#1F2328">${esc(title)}</text>`,
    '  <rect x="18" y="48" width="384" height="86" rx="8" fill="#FCECEC" stroke="#A62626" stroke-width="1.5" />',
    `  <text x="28" y="76" font-size="15" font-weight="700" fill="#A62626">${esc(badHead)}</text>`,
    `  <text x="28" y="104" font-size="14" fill="#1F2328">${esc(badSub)}</text>`,
    '  <path d="M210 138V154" stroke="#57606A" stroke-width="2" />',
    '  <polygon points="205,152 210,160 215,152" fill="#57606A" />',
    '  <rect x="18" y="164" width="384" height="84" rx="8" fill="#E7F4EC" stroke="#1F6E43" stroke-width="1.5" />',
    `  <text x="28" y="192" font-size="15" font-weight="700" fill="#1F6E43">${esc(okHead)}</text>`,
    `  <text x="28" y="220" font-size="14" fill="#1F2328">${esc(okSub)}</text>`,
    '</svg>',
    '',
  ].join('\n');
  return [name, svg];
}

const SPECS = [
  [
    "01.svg",
    "Roofline timeline comparing 3 separate Foreign Function Interface launches (45 microseconds launch cost plus 224 kilobytes DRAM traffic at 8 KB per microsecond = 73 microseconds) against 1 fused SRAM pass (15 microseconds launch plus 20 microseconds compute over 96 kilobytes DRAM = 35 microseconds).",
    "Step 1 \u00b7 Fused SRAM Pass vs. Separate Calls",
    "3 separate FFI calls: 73 us total",
    "3 x 15 us launches + 224 KB at 8 KB/us (28 us)",
    "1 fused SRAM kernel: 35 us (compute-bound)",
    "15 us launch + max(20 us math, 96 KB at 8 KB/us)"
  ],
  [
    "02.svg",
    "Cache-line weight arena and int8 quantization comparing a global tensor scale (outlier 12.7 sets step 0.1 and rounds 0.04 weights to zero, returning 1.27) against 64-byte aligned group-32 symmetric int8 scales (preserving 2.87 with under 0.01 logit error).",
    "Ch 2 \u00b7 64B Arena & Group-32 Symmetric Int8",
    "Global tensor int8: dot collapses 2.87 -> 1.27",
    "12.7 outlier sets scale 0.1 \u00b7 \u00b10.04 rounds to 0",
    "64B arena + group-32 int8: exact 2.87 (<0.01 err)",
    "(offset + 63) & ~63 \u00b7 0 hot allocs \u00b7 8.5 bits/wt"
  ],
  [
    "03.svg",
    "Attention memory comparison at 32,768 context tokens: three-pass materialized softmax writes 4,096 megabytes of N-by-N scores per head, whereas single-pass register-tiled online softmax rescales (m, l, acc) by exp(mOld - mNew) in 32 kilobytes of SRAM.",
    "Ch 3 \u00b7 Single-Pass Tiled Online Softmax",
    "Un-rescaled or 3-pass N x N: 43.33 bug / 4 GB RAM",
    "Materializes N x N scores or skips exp(m - mNew)",
    "1-pass online tile rescale: exact 94.73 in SRAM",
    "l = l * exp(m - mNew) + w \u00b7 0 MB DRAM scratch"
  ],
  [
    "04.svg",
    "Key-Value cache invalidation across modular prompt slabs when mid-prompt slab tool_a updates: flat positional prefix slicing drops 7 of 8 slabs, whereas Directed Acyclic Graph Epistemic Causal Slabs evict only tool_a, plan_a, and act_a while preserving 87.5% of warm file slabs.",
    "Ch 4 \u00b7 DAG-Indexed Causal KV-Cache Slabs",
    "Flat positional prefix: keeps 1 / 8 slabs (6.3%)",
    "Mid-prompt tool refresh evicts untouched files",
    "Causal DAG cone sweep: keeps 87.5% warm slabs",
    "Evicts only transitive deps cone (tool -> plan -> act)"
  ],
  [
    "05.svg",
    "Lossless speculative decoding and guarded micro-specialist routing: sampling raw verifier p on draft rejection biases over-drafted token 0 from 0.20 to 0.32, whereas min(1, p/q) plus residual norm(max(0, p - q)) gives 0.000 distribution drift alongside sub-0.2ms guarded specialists.",
    "Ch 5 \u00b7 Lossless Speculation & <0.2ms Guards",
    "Raw-p reject fallback: token 0 drifts 0.20 -> 0.32",
    "Over-drafted q=0.80 gets double-counted on reject",
    "min(1, p/q) + norm(max(0, p - q)): 0.000 drift",
    "Plus <25 KB pre/post-guarded specialist in 0.14 ms"
  ]
];
const checkMode = process.argv.includes('--check');
if (!checkMode) mkdirSync(OUT_DIR, { recursive: true });

let stale = false;
for (const spec of SPECS) {
  const [name, svg] = renderCard(spec);
  const outPath = join(OUT_DIR, name);
  if (checkMode) {
    let cur = '';
    try { cur = readFileSync(outPath, 'utf8'); } catch { cur = ''; }
    if (cur !== svg) {
      console.error(`STALE or MISSING: ${name}`);
      stale = true;
    }
  } else {
    writeFileSync(outPath, svg, 'utf8');
  }
}

if (checkMode && stale) process.exit(1);
