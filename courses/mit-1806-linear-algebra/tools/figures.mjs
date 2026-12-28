#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIG_DIR = path.resolve(HERE, '..', 'lessons', 'figures');

const FIGURES = [
  [
    "01.svg",
    "Comparison of Cartesian (5, 4) coordinate overshoot to (14, 13) against tip-to-tail column combination 2 * (2, 1) + 1 * (1, 2) = (5, 4).",
    "Act 1 · Row Lines vs. Column Steering",
    "Cartesian habit x = (5, 4): (14, 13)",
    "Treats tilted columns like (1,0), (0,1)",
    "Tip-to-tail 2*a1 + 1*a2: (5, 4)",
    "Walks 2 along (2,1) + 1 along (1,2)"
  ],
  [
    "02.svg",
    "Unit square warped into a parallelogram of signed area a1x*a2y - a1y*a2x, contrasting +2.0 counterclockwise orientation against -2.0 inside-out flip.",
    "Act 2 · Space Warp & Signed Area",
    "Positive area +2.0: unflipped",
    "a2 stays counterclockwise of a1",
    "Negative area -2.0: mirror flip",
    "a2 crosses clockwise past a1"
  ],
  [
    "03.svg",
    "Collinear columns a1 = (2, 1) and a2 = (4, 2) collapsing 2D space onto a zero-area line with unreachable Beacon P and infinite nullspace on Beacon Q.",
    "Act 3 · Zero-Area Collapse & Nullspace",
    "Off-line Beacon P: 0 solutions",
    "Row lines turn parallel and never meet",
    "On-line Beacon Q: infinite nullspace",
    "Input slides while output stays frozen"
  ],
  [
    "04.svg",
    "Two-by-two linear solver comparing unguarded division by zero (NaN / Infinity) against Math.abs(area) < 1e-9 singularity classification.",
    "Act 4 · 6-Line Singularity-Safe Solver",
    "Naive / area: NaN or Infinity",
    "Crashes when det(A) collapses to 0",
    "Guard |area| < 1e-9 first",
    "Separates unique, infinite & none"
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
