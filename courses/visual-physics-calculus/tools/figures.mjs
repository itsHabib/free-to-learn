#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIG_DIR = path.resolve(HERE, '..', 'lessons', 'figures');

const FIGURES = [
  [
    "01.svg",
    "Four-second lunar lander drop along pos(t) = 3 * t * t comparing whole-trip average speed (12 m/s, false SAFE) against shrinking dt = 0.0001 s tangent speed (24 m/s touchdown impact).",
    "Ch 1 · Shrinking dt Secant to Tangent",
    "Whole-trip average: 12 m/s",
    "48 m / 4 s hides final plunge",
    "Tiny slice dt = 0.0001 s: 24 m/s",
    "(pos(t) - pos(t - dt)) / dt catches impact"
  ],
  [
    "02.svg",
    "Speed-versus-time thrust slices comparing coarse 1-second bars (several meters of pad error) against thin dt = 0.01 s Riemann slices landing within 0.12 m of the pad.",
    "Ch 2 · Accumulating Thin v * dt Slices",
    "Coarse 1.0 s steps: misses pad",
    "Stale speed across wide step",
    "Thin 0.01 s slices: 0.12 m error",
    "v += a * dt; y += v * dt sums area"
  ],
  [
    "03.svg",
    "Spring-mass bounce rule a = -(k / m) * x showing zero pull at center x = 0 paired with peak momentum that carries the block into a smooth sine wave.",
    "Ch 3 · Spring Acceleration Invents Sine",
    "Stop at x = 0? False intuition",
    "Zero force means zero acceleration",
    "a = -(k / m) * x: pure wave",
    "Built-up speed coasts past center"
  ],
  [
    "04.svg",
    "Two-dimensional inverse-square orbit comparing Forward Euler outward energy spiral against symplectic velocity-first stepping that locks closed orbits with zero energy drift.",
    "Ch 4 · Velocity-First Symplectic Orbit",
    "Forward Euler: outward spiral",
    "Old velocity leaks fake energy",
    "Update v before x: closed orbit",
    "ax = -x / r^3 · conserved energy E < 0"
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
