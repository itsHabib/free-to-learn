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
    `  <text x="18" y="30" font-size="18.5" font-weight="700" fill="#1F2328">${esc(title)}</text>`,
    '  <rect x="18" y="48" width="384" height="86" rx="8" fill="#FCECEC" stroke="#A62626" stroke-width="1.5" />',
    `  <text x="30" y="76" font-size="15.5" font-weight="700" fill="#A62626">${esc(badHead)}</text>`,
    `  <text x="30" y="104" font-size="14" fill="#1F2328">${esc(badSub)}</text>`,
    '  <path d="M210 138V154" stroke="#57606A" stroke-width="2" />',
    '  <polygon points="205,152 210,160 215,152" fill="#57606A" />',
    '  <rect x="18" y="164" width="384" height="84" rx="8" fill="#E7F4EC" stroke="#1F6E43" stroke-width="1.5" />',
    `  <text x="30" y="192" font-size="15.5" font-weight="700" fill="#1F6E43">${esc(okHead)}</text>`,
    `  <text x="30" y="220" font-size="14" fill="#1F2328">${esc(okSub)}</text>`,
    '</svg>',
    '',
  ].join('\n');
  return [name, svg];
}

const SPECS = [
  [
    "01.svg",
    "Comparison of prompt page caching across 28 agent turns: a top timestamp or mid-prompt edit breaks causal KV prefix reuse (0% to 41.5%), whereas freezing L0 rules and L1 snapshots with tail appends reaches 90.4% page reuse (14.6x faster prefill).",
    "ECS Rung 1 \u00b7 Append-only KV prefix slab",
    "Byte-0 clock or mid-edit: cache miss",
    "Every page after first changed token recomputes",
    "Frozen L0/L1 + tail delta: 90.4% reuse",
    "Turn-28 GPU prefill drops 1,420 ms -> 98 ms"
  ],
  [
    "02.svg",
    "Causal claim Directed Acyclic Graph when database fact updates from db@1 to db@2: shallow fact checking leaves child plan p_kill_pg active, whereas transitive claimDeps propagation quarantines the whole stale branch via a tail ledger.",
    "ECS Rung 2 \u00b7 Causal fact-revision graph",
    "Shallow check leaks child plan p_kill_pg",
    "Child cites c_db with empty direct factDeps",
    "Transitive tail quarantine: 100% safe",
    "Prefix stays untouched \u00b7 NAT branch stays live"
  ],
  [
    "03.svg",
    "In-memory causal cone sweep latency across 64 claims: string hash sets allocate 140 heap objects in 165 microseconds, whereas 64-bit integer bitmasks sweep registers with lsb = front & -front in 80 nanoseconds and 0 allocations.",
    "ECS Rung 3 \u00b7 64-bit bitmask cone sweep",
    "String hash sets: 165,000 ns / sweep",
    "~140 heap object allocations per revision",
    "64-bit integer bitmasks: ~80 ns / sweep",
    "lsb = front & -front \u00b7 0 heap allocations"
  ],
  [
    "04.svg",
    "Subagent 3.6 KB handover capsule packing: reverse-time tail slicing fills budget with verbose logs (42% solve rate, 2.8 repeated dead ends), whereas Tier-0 rules plus Tier-1 tombstones first reaches 100% solve rate with 0 repeated bugs.",
    "ECS Rung 4 \u00b7 Tombstone-first 3.6 KB capsule",
    "Newest-first tail slice: 42% solve rate",
    "Raw logs crowd out L0 rules and dead ends",
    "Tier 0 rules + Tier 1 tombstones first",
    "100% fresh-agent solve \u00b7 0 repeated dead ends"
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
