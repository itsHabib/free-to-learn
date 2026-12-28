#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIG_DIR = path.resolve(HERE, '..', 'lessons', 'figures');

const FIGURES = [
  [
    "01.svg",
    "Five-server cluster split into a 2-node West group and 3-node East group showing how a local-neighbor rule double-books seat 12A.",
    "Part 1 · Network Partition & Split-Brain",
    "Local rule: 2/2 and 3/3 confirm",
    "Both desks print seat 12A for two guests",
    "Majority rule: only 3/5 can confirm",
    "Minority side waits instead of double-selling"
  ],
  [
    "02.svg",
    "Two 3-server majority quorums chosen from a fixed 5-server roster intersecting at a shared witness server.",
    "Part 2 · Fixed Roster & Quorum Overlap",
    "Dynamic roster: each half thinks it is whole",
    "No server belongs to both competing halves",
    "Fixed 5-server roster: 3 + 3 > 5",
    "At least one witness server blocks two leaders"
  ],
  [
    "03.svg",
    "Comparison of an election vote before a request arrives versus per-entry storage receipts and higher-term rejection of a stale leader.",
    "Part 3 · Votes vs. Storage Receipts",
    "Counting old election votes: unsafe",
    "Ballots never prove a later write hit disk",
    "Per-entry receipts + term check",
    "Higher term forces any stale leader to stop"
  ],
  [
    "04.svg",
    "Booking checker comparing naive reply length counting duplicates against deduplicated Set server counting and term step-down.",
    "Part 4 · Deduplicated Quorum Checker",
    "replies.length >= 3: fooled by retries",
    "One follower sending twice fakes a quorum",
    "Set(distinct servers) + term guard",
    "Steps down on higher term, counts each disk once"
  ]
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
