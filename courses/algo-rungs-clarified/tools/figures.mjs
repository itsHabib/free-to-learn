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
    "Five-by-five warehouse floor comparing pop-time marking (29 queue pushes with 11 duplicate corner entries) against push-time marking (18 queue pushes with 0 duplicates and an 8-move shortest route).",
    "Rung 1 \u00b7 Mark seen at push time",
    "Seen on pop: 29 pushes (11 duplicates)",
    "38% duplicate queue work on shared corners",
    "Seen on push: 18 pushes (0 duplicates)",
    "Shortest path: 8 moves \u00b7 1 push per tile"
  ],
  [
    "02.svg",
    "Five-tile badge hallway [K, ., S, D, G] comparing position-only seen (blocked at -1 on the return walk) against compound (tile, hasBadge) state keys (reaching G in 6 moves across 2 state layers).",
    "Rung 2 \u00b7 Compound (tile, badge) key",
    "Position-only seen: returns -1",
    "Outbound footprint blocks return from K",
    "Tuple key (tile, badge): 6 moves",
    "Layer 0 (false) -> grab K -> Layer 1 (true)"
  ],
  [
    "03.svg",
    "Ambulance road network comparing hop-count FIFO search (3 flooded blocks x 5 min = 15 minutes) against min-cost priority queue relaxation (5 dry avenue blocks x 1 min = 5 minutes).",
    "Rung 3 \u00b7 Min-cost queue relaxation",
    "FIFO by hop count: 15 minutes",
    "3 heavy blocks beat 5 fast blocks to goal",
    "Min-cost pop (Dijkstra): 5 minutes",
    "Finalize best[u] on pop \u00b7 skip stale entries"
  ],
  [
    "04.svg",
    "Thirteen-block city corridor comparing 1,000 separate single-source runs against seeding all 4 open stations at distance 0 in one shared queue (max wait 2 hops in 13 total pushes).",
    "Rung 4 \u00b7 Multi-source distance-0 seed",
    "Single-source loop: 1,000x repeated scans",
    "Re-walks the same street links per block",
    "Seed all stations at 0: 1 shared pass",
    "Waves meet at midpoints \u00b7 1 push per block"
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
