#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'lessons', 'figures', 'authoring-pipeline.svg');

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 140" role="img" aria-label="Four-stage Free to Learn course authoring pipeline">
  <desc>Four boxes connected left to right: 1. Spec and Hook, 2. Anti-Slop Compiler Gate, 3. Isolated Blob Worker Preview, and 4. Offline Export and Blind Cold-Read.</desc>
  <rect x="0" y="0" width="760" height="140" fill="#FAF8F4"/>
  <g>
    <rect x="16" y="24" width="164" height="88" rx="10" fill="#FFFFFF" stroke="#2B4C7E" stroke-width="2"/>
    <text x="98" y="56" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#1F2328">1. Spec &amp; Hook</text>
    <text x="98" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#4B5563">Front door &amp; 6-line lab</text>
  </g>
  <line x1="182" y1="68" x2="200" y2="68" stroke="#64748B" stroke-width="2"/>
  <polygon points="198,63 206,68 198,73" fill="#64748B"/>
  <g>
    <rect x="206" y="24" width="164" height="88" rx="10" fill="#FFF6EC" stroke="#B45309" stroke-width="2"/>
    <text x="288" y="56" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#1F2328">2. Anti-Slop Gate</text>
    <text x="288" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#4B5563">120w cap &amp; 0 eval</text>
  </g>
  <line x1="372" y1="68" x2="390" y2="68" stroke="#64748B" stroke-width="2"/>
  <polygon points="388,63 396,68 388,73" fill="#64748B"/>
  <g>
    <rect x="396" y="24" width="164" height="88" rx="10" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2"/>
    <text x="478" y="56" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#1F2328">3. Blob Worker</text>
    <text x="478" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#4B5563">Predict &amp; verify cases</text>
  </g>
  <line x1="562" y1="68" x2="580" y2="68" stroke="#64748B" stroke-width="2"/>
  <polygon points="578,63 586,68 578,73" fill="#64748B"/>
  <g>
    <rect x="586" y="24" width="158" height="88" rx="10" fill="#ECFDF5" stroke="#15803D" stroke-width="2"/>
    <text x="665" y="56" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#1F2328">4. Cold-Read</text>
    <text x="665" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#4B5563">Offline HTML &amp; transfer</text>
  </g>
</svg>
`;

if (process.argv.includes('--check')) {
  const existing = readFileSync(OUT, 'utf8');
  if (existing !== SVG) {
    console.error('authoring-pipeline.svg is out of date; run node tools/figures.mjs');
    process.exit(1);
  }
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, SVG);
}
