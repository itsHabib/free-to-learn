#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIG_DIR = path.resolve(HERE, '..', 'lessons', 'figures');

const FIGURES = [
  [
    "01.svg",
    "Moon Cafe Shelf M progression from subitizing 1-4 rearranged soup bowls to anchoring five-frames, hidden dome parts, and equal berry trays.",
    "Shelf M · Numbers & Structure (M1–M6)",
    "Rote counting one-by-one",
    "Loses track when bowls move",
    "Five-frame & hidden-part structure",
    "5 + 3 = 8 at a glance · equal groups"
  ],
  [
    "02.svg",
    "Moon Cafe Shelf R phonics progression withholding pictures during transfer so learners decode initial, medial vowel, and final sounds.",
    "Shelf R · Sounds & Decoding (R1–R6)",
    "Picture-assisted guessing",
    "Skips final letter in cap vs cat",
    "Picture withheld until choice",
    "Decodes m-a-p, cup/cap/cop & 3-word orders"
  ],
  [
    "03.svg",
    "Moon Cafe Shelf P logic progression from ordered van loading and rain-lid preconditions to building a three-item counterexample row.",
    "Shelf P · Rules & Counterexamples (P1–P6)",
    "Blind rule repetition",
    "Misses wet soup when rain starts",
    "If-rain guard & 3-item counterexample",
    "Tests boundary row that breaks bad rule"
  ],
  [
    "04.svg",
    "Moon Cafe Shelf C pre-calculus bridge comparing whole-trip 12 m/s average illusion against 24 m/s touchdown impact on 15 m/s legs.",
    "Shelf C · Rates, Torque & Touchdown (C1–C6)",
    "Dashboard trip average: 12 m/s",
    "Looks below 15 m/s leg limit",
    "Final 0.01 s slice: 24 m/s -> Brake!",
    "Hands directly into Visual Physics-Calculus Ch 1"
  ]
];

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSvg([, desc, title, leftHead, leftSub, rightHead, rightSub]) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 210" role="img">',
    `  <title>${esc(title)}</title>`,
    `  <desc>${esc(desc)}</desc>`,
    '  <rect x="0" y="0" width="680" height="210" rx="10" fill="#FAF8F4" stroke="#D8D2C5" stroke-width="1.5"/>',
    `  <text x="24" y="36" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#1F2328">${esc(title)}</text>`,
    '  <rect x="24" y="56" width="296" height="128" rx="8" fill="#FDF2F0" stroke="#B93829" stroke-width="1.5"/>',
    '  <text x="40" y="84" font-family="ui-monospace, Menlo, monospace" font-size="12" font-weight="700" fill="#B93829">FIRST TRY</text>',
    `  <text x="40" y="114" font-family="system-ui, sans-serif" font-size="14.5" font-weight="700" fill="#1F2328">${esc(leftHead)}</text>`,
    `  <text x="40" y="144" font-family="system-ui, sans-serif" font-size="13" fill="#57606A">${esc(leftSub)}</text>`,
    '  <path d="M 328 120 L 352 120" stroke="#57606A" stroke-width="2" fill="none"/>',
    '  <rect x="360" y="56" width="296" height="128" rx="8" fill="#EBF6EF" stroke="#186A3B" stroke-width="1.5"/>',
    '  <text x="376" y="84" font-family="ui-monospace, Menlo, monospace" font-size="12" font-weight="700" fill="#186A3B">WORKING RULE</text>',
    `  <text x="376" y="114" font-family="system-ui, sans-serif" font-size="14.5" font-weight="700" fill="#1F2328">${esc(rightHead)}</text>`,
    `  <text x="376" y="144" font-family="system-ui, sans-serif" font-size="13" fill="#57606A">${esc(rightSub)}</text>`,
    '</svg>',
    '',
  ].join('\n');
}

const checkOnly = process.argv.includes('--check');
fs.mkdirSync(FIG_DIR, { recursive: true });
for (const fig of FIGURES) {
  const outPath = path.join(FIG_DIR, fig[0]);
  const expected = renderSvg(fig);
  if (checkOnly) {
    if (!fs.existsSync(outPath) || fs.readFileSync(outPath, 'utf8') !== expected) {
      console.error(`Mismatch or missing SVG figure: ${outPath}`);
      process.exit(1);
    }
  } else {
    fs.writeFileSync(outPath, expected, 'utf8');
  }
}
