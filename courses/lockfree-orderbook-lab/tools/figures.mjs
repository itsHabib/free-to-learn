// Generate and verify all figures/ SVG diagrams from lessons.js and cache-sim.js.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const lessons = require(join(root, 'lessons.js'));
const { CacheSim, tailTrial } = require(join(root, 'cache-sim.js'));
const check = process.argv.includes('--check');
const figDir = join(root, 'figures');
if (!check) mkdirSync(figDir, { recursive: true });

const MONO = 'font-family="ui-monospace, Menlo, monospace"';
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const svgWrap = (title, desc, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 504 204" role="img"><title>${esc(title)}</title><desc>${esc(desc)}</desc>${body}</svg>\n`;

function chip(x, title, sub, stroke) {
  let out = '';
  for (let i = 0; i < 9; i++) {
    const px = x + 19 + i * 7;
    out += `<path d="M${px} 30v-7 M${px} 92v7" stroke="${stroke}" stroke-width="3" fill="none"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const py = 40 + i * 8;
    out += `<path d="M${x} ${py}h-7 M${x + 94} ${py}h7" stroke="${stroke}" stroke-width="3" fill="none"/>`;
  }
  out += `<rect x="${x}" y="30" width="94" height="62" rx="5" fill="#eaece1" stroke="${stroke}" stroke-width="1.5"/>`;
  out += `<rect x="${x + 5}" y="35" width="84" height="52" rx="3" fill="#fbf9ef" stroke="${stroke}" stroke-width="1.5"/>`;
  out += `<text x="${x + 47}" y="57" text-anchor="middle" fill="${stroke}" ${MONO} font-size="17" font-weight="550">${esc(title)}</text>`;
  out += `<text x="${x + 47}" y="75" text-anchor="middle" fill="${stroke}" ${MONO} font-size="12" font-weight="550">${esc(sub)}</text>`;
  return out;
}

function rowCards(cards, y = 66, h = 74) {
  const n = cards.length;
  const gap = 14;
  const x0 = 25;
  const w = (454 - gap * (n - 1)) / n;
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (w + gap);
    const [head, sub, fill] = cards[i];
    if (i > 0) {
      out += `<path d="M${x - gap} ${y + 38}h${gap}" stroke="#253933" stroke-width="2" fill="none"/>`;
    }
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="#253933" stroke-width="1.5"/>`;
    out += `<text x="${x + w / 2}" y="${y + 32}" text-anchor="middle" fill="#253933" ${MONO} font-size="20" font-weight="550">${esc(head)}</text>`;
    out += `<text x="${x + w / 2}" y="${y + 57}" text-anchor="middle" fill="#253933" ${MONO} font-size="15" font-weight="550">${esc(sub)}</text>`;
  }
  return out;
}

function fig01() {
  const sim = new CacheSim(0);
  const { head, tail } = sim.offsets;
  let body = chip(67, 'CORE A', 'head + 1', '#15675a') + chip(342, 'CORE B', 'tail + 1', '#984728');
  body += '<path d="M114 99v19H59v22" stroke="#15675a" stroke-width="2" fill="none"/>';
  body += '<path d="M389 99v26H114v15" stroke="#984728" stroke-width="2" fill="none"/>';
  for (let i = 0; i < 64; i++) {
    const x = 32 + i * 6.9;
    const isHead = i >= head && i < head + 8;
    const isTail = i >= tail && i < tail + 8;
    const fill = isHead ? '#479784' : isTail ? '#d18459' : '#f1efe3';
    const stroke = isHead ? '#2f7768' : isTail ? '#955132' : '#abb0a1';
    body += `<rect x="${x}" y="145" width="6.9" height="22" rx="0" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  }
  body += `<text x="32" y="187" text-anchor="start" fill="#253933" ${MONO} font-size="13" font-weight="550">${head}</text>`;
  body += `<text x="87" y="187" text-anchor="start" fill="#253933" ${MONO} font-size="13" font-weight="550">${tail}</text>`;
  body += `<text x="473" y="187" text-anchor="end" fill="#253933" ${MONO} font-size="13" font-weight="550">63</text>`;
  body += `<text x="252" y="183" text-anchor="middle" fill="#253933" ${MONO} font-size="16" font-weight="550">64-byte line</text>`;
  return svgWrap(lessons[0].title, lessons[0].caption, body);
}

function fig02() {
  let body = rowCards([
    ['0', 'free', '#e1eee5'],
    ['1', 'ticket 1', '#f6e4d5'],
    ['2', 'ticket 2', '#e9e8dc'],
    ['3', 'ticket 3', '#e1eee5'],
  ]);
  body += '<path d="M430 146v18H78v-18" stroke="#15675a" stroke-width="2" fill="none"/>';
  body += `<text x="252" y="185" text-anchor="middle" fill="#253933" ${MONO} font-size="15" font-weight="550">ticket 4 wraps around</text>`;
  return svgWrap(lessons[1].title, lessons[1].caption, body);
}

function fig03() {
  let body = rowCards([
    ['slot ← 42', 'write value', '#e1eee5'],
    ['ready ← 1', 'raise flag', '#f6e4d5'],
  ]);
  body += `<text x="252" y="174" text-anchor="middle" fill="#253933" ${MONO} font-size="16" font-weight="550">Reader checks ready, then slot.</text>`;
  return svgWrap(lessons[2].title, lessons[2].caption, body);
}

function fig04() {
  let body = chip(66, 'WRITER A', 'expect 7', '#15675a') + chip(343, 'WRITER B', 'expect 7', '#984728');
  body += '<path d="M113 99v34H251 M390 99v34H251" stroke="#253933" stroke-width="2" fill="none"/>';
  body += '<rect x="187" y="119" width="130" height="52" rx="2" fill="#f5f3e8" stroke="#253933" stroke-width="1.5"/>';
  body += `<text x="252" y="151" text-anchor="middle" fill="#253933" ${MONO} font-size="19" font-weight="550">next = 7</text>`;
  return svgWrap(lessons[3].title, lessons[3].caption, body);
}

function fig05() {
  let body = rowCards([
    ['A', 'reader pauses', '#e1eee5'],
    ['B', 'worker pops', '#f6e4d5'],
    ['A', 'slot returns', '#e9e8dc'],
  ]);
  body += `<text x="252" y="177" text-anchor="middle" fill="#253933" ${MONO} font-size="16" font-weight="550">Same name at the front. Same history?</text>`;
  return svgWrap(lessons[4].title, lessons[4].caption, body);
}

function fig06() {
  let body = rowCards([
    ['Ada', '101 × 2', '#e1eee5'],
    ['Ben', '100 × 2', '#f6e4d5'],
    ['Cy', '100 × 2', '#e9e8dc'],
  ]);
  body += `<text x="252" y="177" text-anchor="middle" fill="#253933" ${MONO} font-size="16" font-weight="550">Arrival order  →</text>`;
  return svgWrap(lessons[5].title, lessons[5].caption, body);
}

function fig07() {
  let body = rowCards([
    ['Orders', 'input ring', '#e1eee5'],
    ['Book', 'one writer', '#f6e4d5'],
    ['Replies', 'output ring', '#e9e8dc'],
  ]);
  body += `<text x="252" y="177" text-anchor="middle" fill="#253933" ${MONO} font-size="16" font-weight="550">command  →  match  →  receipt</text>`;
  return svgWrap(lessons[6].title, lessons[6].caption, body);
}

function fig08() {
  const trial = tailTrial(0);
  let body = '';
  for (let row = 0; row < 4; row++) {
    const y = 43 + row * 25;
    for (let col = 0; col < 25; col++) {
      const idx = row * 25 + col;
      const x = 36 + col * 17.7;
      const fill = trial.samples[idx] > trial.p50 ? '#bd623d' : '#93baaa';
      body += `<rect x="${x}" y="${y}" width="12" height="16" rx="2" fill="${fill}" stroke="none" stroke-width="1.5"/>`;
    }
  }
  body += `<text x="252" y="180" text-anchor="middle" fill="#253933" ${MONO} font-size="16" font-weight="550">Each square is one message.</text>`;
  return svgWrap(lessons[7].title, lessons[7].caption, body);
}

const builders = {
  '01.svg': fig01,
  '02.svg': fig02,
  '03.svg': fig03,
  '04.svg': fig04,
  '05.svg': fig05,
  '06.svg': fig06,
  '07.svg': fig07,
  '08.svg': fig08,
  'mark.svg': () =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#185c50"/><path d="m6 10 8-2 5 3 7-2m-20 7 8-2 5 3 7-2m-20 7 8-2 5 3 7-2" fill="none" stroke="#faf8f4" stroke-width="2"/></svg>\n',
};

for (const [name, make] of Object.entries(builders)) {
  const path = join(figDir, name);
  const content = make();
  if (check) {
    const actual = readFileSync(path, 'utf8');
    if (actual !== content) {
      throw Error(`Figure ${name} differs from generator (expected ${content.length}B, got ${actual.length}B). Run node tools/figures.mjs`);
    }
  } else {
    writeFileSync(path, content);
  }
}
console.log(`All ${Object.keys(builders).length} figures match.`);
