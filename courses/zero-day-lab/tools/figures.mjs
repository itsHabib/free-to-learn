#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

function headerWraparound() {
  return wrapSvg(
    880,
    390,
    'Wire bytes fc ff decode in little-endian as 0xfffc. Signed int16_t is -4, which passes if (len > 64) and casts to 65532 bytes. Casting to uint16_t before comparing blocks 65532 and returns 0.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">16-bit Wire Header: fc ff (Little-Endian 0xfffc)</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">Same 16 bits, two integer interpretations across the length guard</text>

  <!-- Wire bytes box -->
  <rect x="32" y="96" width="210" height="190" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="50" y="128" font-size="17" font-weight="700" fill="${INK}">Wire Bytes</text>
  <rect x="50" y="144" width="78" height="54" rx="6" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="89" y="177" text-anchor="middle" font-size="22" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${BLUE_INK}">fc</text>
  <rect x="142" y="144" width="78" height="54" rx="6" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="181" y="177" text-anchor="middle" font-size="22" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${BLUE_INK}">ff</text>
  <text x="89" y="218" text-anchor="middle" font-size="16" fill="${SOFT}">low byte</text>
  <text x="181" y="218" text-anchor="middle" font-size="16" fill="${SOFT}">high byte</text>
  <text x="50" y="254" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">16-bit: 0xfffc</text>
  <text x="50" y="276" font-size="16" fill="${SOFT}">bit 15 (sign) = 1</text>

  <!-- Arrows -->
  <line x1="242" y1="152" x2="294" y2="152" stroke="${RED_INK}" stroke-width="3" />
  <polygon points="294,145 308,152 294,159" fill="${RED_INK}" />
  <line x1="242" y1="262" x2="294" y2="262" stroke="${GREEN_INK}" stroke-width="3" />
  <polygon points="294,255 308,262 294,269" fill="${GREEN_INK}" />

  <!-- Top path: Buggy signed guard -->
  <rect x="312" y="96" width="536" height="114" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="332" y="128" font-size="18" font-weight="700" fill="${RED_INK}">Buggy Signed Guard: if (len &gt; 64) return 0;</text>
  <text x="332" y="158" font-size="17" font-family="ui-monospace, Menlo, monospace" fill="${INK}">int16_t len = -4   -&gt;   -4 &gt; 64 is FALSE</text>
  <text x="332" y="190" font-size="18" font-weight="700" fill="${RED_INK}">Returns (uint16_t)len = 65,532 bytes planned</text>

  <!-- Bottom path: Fixed unsigned guard -->
  <rect x="312" y="230" width="536" height="114" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="332" y="262" font-size="18" font-weight="700" fill="${GREEN_INK}">Fixed Unsigned Guard: if ((uint16_t)len &gt; 64) return 0;</text>
  <text x="332" y="292" font-size="17" font-family="ui-monospace, Menlo, monospace" fill="${INK}">(uint16_t)-4 = 65532 -&gt; 65532 &gt; 64 is TRUE</text>
  <text x="332" y="324" font-size="18" font-weight="700" fill="${GREEN_INK}">Blocked at gate: returns 0 bytes planned</text>
`,
  );
}

function arm64NzcvFlags() {
  const flags = [
    { name: 'N = 1', sub: 'bit 31 is 1 (negative)', fill: AMBER_BG, stroke: AMBER_INK },
    { name: 'Z = 0', sub: 'result != 0', fill: CARD, stroke: LINE },
    { name: 'C = 1', sub: 'no unsigned borrow', fill: BLUE_BG, stroke: BLUE_INK },
    { name: 'V = 0', sub: 'no signed overflow', fill: CARD, stroke: LINE },
  ];
  const flagBoxes = flags
    .map((f, i) => {
      const x = 32 + i * 208;
      return `
  <rect x="${x}" y="96" width="192" height="88" rx="10" fill="${f.fill}" stroke="${f.stroke}" stroke-width="2" />
  <text x="${x + 96}" y="134" text-anchor="middle" font-size="24" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${INK}">${f.name}</text>
  <text x="${x + 96}" y="166" text-anchor="middle" font-size="16" fill="${SOFT}">${f.sub}</text>`;
    })
    .join('');

  return wrapSvg(
    880,
    410,
    'Apple Silicon arm64 instruction cmp w0, #0x40 on w0 = 0xfffffffc (-4) sets flags N=1, Z=0, C=1, V=0. Signed condition gt checks Z==0 and N==V and evaluates false, keeping 65532. Unsigned condition hi checks C==1 and Z==0 and evaluates true, selecting 0.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">arm64 Flags for cmp w0, #0x40 (len = -4)</text>
  <text x="32" y="68" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${SOFT}">w0 = 0xfffffffc (-4)   0xfffffffc - 0x00000040 = 0xffffffbc</text>
  ${flagBoxes}

  <rect x="32" y="210" width="400" height="168" rx="10" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="52" y="244" font-size="18" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${RED_INK}">csel w8, wzr, w0, gt</text>
  <text x="52" y="274" font-size="16" fill="${INK}">Signed gt rule: Z == 0 and N == V</text>
  <text x="52" y="304" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">N (1) != V (0)  -&gt;  gt is FALSE</text>
  <text x="52" y="336" font-size="17" font-weight="700" fill="${RED_INK}">Keeps w0 -&gt; and x0, x8, #0xffff -&gt; 65532</text>

  <rect x="448" y="210" width="400" height="168" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="468" y="244" font-size="18" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${GREEN_INK}">csel w8, wzr, w0, hi</text>
  <text x="468" y="274" font-size="16" fill="${INK}">Unsigned hi rule: C == 1 and Z == 0</text>
  <text x="468" y="304" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">1 == 1 and 0 == 0  -&gt;  hi is TRUE</text>
  <text x="468" y="336" font-size="17" font-weight="700" fill="${GREEN_INK}">Selects wzr (0) -&gt; returns 0 bytes</text>
`,
  );
}

function frameMemoryMap() {
  const blocks = [
    { label: 'payload[8]', range: '0..7 (8B)', x: 32, w: 220, fill: GREEN_BG, stroke: GREEN_INK },
    { label: 'role_tag', range: '8..9 (2B)', x: 262, w: 112, fill: AMBER_BG, stroke: AMBER_INK },
    { label: 'status', range: '10..11 (2B)', x: 384, w: 112, fill: AMBER_BG, stroke: AMBER_INK },
    { label: 'pad', range: '12..15', x: 506, w: 72, fill: '#EFECE6', stroke: LINE },
    { label: 'x29 (fp)', range: '16..23 (8B)', x: 588, w: 125, fill: BLUE_BG, stroke: BLUE_INK },
    { label: 'x30 (lr)', range: '24..31 (8B)', x: 723, w: 125, fill: BLUE_BG, stroke: BLUE_INK },
  ];
  const cells = blocks
    .map(
      b => `
  <rect x="${b.x}" y="106" width="${b.w}" height="96" rx="8" fill="${b.fill}" stroke="${b.stroke}" stroke-width="2" />
  <text x="${b.x + b.w / 2}" y="144" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${b.label}</text>
  <text x="${b.x + b.w / 2}" y="176" text-anchor="middle" font-size="16" fill="${SOFT}">${b.range}</text>`,
    )
    .join('');

  return wrapSvg(
    880,
    410,
    'Memory layout of packet_frame_t (12 bytes: payload at offsets 0..7, role_tag at 8..9, status at 10..11) beside saved arm64 frame registers x29 and x30. An unguarded 65532-byte plan crosses offset 8 into role_tag, status, and 65520 bytes past the struct.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">packet_frame_t and Adjacent arm64 Frame Record</text>
  <text x="32" y="68" font-size="16" fill="${SOFT}">Exact byte offsets from offsetof() beside saved caller registers x29 (fp) and x30 (lr)</text>
  ${cells}

  <!-- Bracket lines -->
  <line x1="32" y1="224" x2="252" y2="224" stroke="${GREEN_INK}" stroke-width="4" />
  <text x="142" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">Safe capacity: 8 bytes</text>

  <line x1="262" y1="224" x2="848" y2="224" stroke="${RED_INK}" stroke-width="4" />
  <text x="555" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="${RED_INK}">Unguarded plan = 65,532 -&gt; 65,524 bytes past payload</text>

  <rect x="32" y="276" width="816" height="106" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="52" y="308" font-size="17" font-weight="700" fill="${INK}">Arithmetic Bound Audit (frame_layout 65532)</text>
  <text x="52" y="338" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">payload_ok = 8/8   role_tag = 2/2   status = 2/2   past_frame = 65520 bytes</text>
  <text x="52" y="366" font-size="16" fill="${SOFT}">Diagnostic audit computes exact overlap counts without performing any out-of-bounds write.</text>
`,
  );
}

function coverageEdges() {
  const edges = [
    { id: 'Edge 0', cond: 'len == 0', happy: 'MISSED', mut: 'HIT', hFill: RED_BG, hInk: RED_INK },
    { id: 'Edge 1', cond: '1 <= len <= 63', happy: 'HIT (4,16,32,60)', mut: 'HIT', hFill: GREEN_BG, hInk: GREEN_INK },
    { id: 'Edge 2', cond: 'len == 64', happy: 'MISSED', mut: 'HIT', hFill: RED_BG, hInk: RED_INK },
    { id: 'Edge 3', cond: 'len < 0 (signed)', happy: 'MISSED', mut: 'HIT (-32708)', hFill: RED_BG, hInk: RED_INK },
  ];
  const rows = edges
    .map((e, i) => {
      const y = 96 + i * 54;
      return `
  <rect x="32" y="${y}" width="240" height="44" rx="6" fill="${CARD}" stroke="${LINE}" stroke-width="1.5" />
  <text x="48" y="${y + 28}" font-size="16" font-weight="700" fill="${INK}">${e.id}: ${e.cond}</text>

  <rect x="288" y="${y}" width="268" height="44" rx="6" fill="${e.hFill}" stroke="${e.hInk}" stroke-width="1.5" />
  <text x="422" y="${y + 28}" text-anchor="middle" font-size="16" font-weight="700" fill="${e.hInk}">Happy tests: ${e.happy}</text>

  <rect x="572" y="${y}" width="276" height="44" rx="6" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="710" y="${y + 28}" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">Mutator: ${e.mut}</text>`;
    })
    .join('');

  return wrapSvg(
    880,
    390,
    'Four branch edges for header length testing. Happy-path inputs 4, 16, 32, and 60 hit only 1 of 4 edges and miss len < 0. A boundary mutator hits all 4 edges in 4 iterations. Exhaustive 16-bit sweep proves 32768 unsafe plans in buggy code and 0 in patched code.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">4-Edge Branch Coverage and Exhaustive 16-bit Sweep</text>
  <text x="32" y="68" font-size="16" fill="${SOFT}">Why happy-path tests miss signed wraparound until boundary mutation runs</text>
  ${rows}

  <rect x="32" y="320" width="816" height="50" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="440" y="351" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">All 65,536 inputs: buggy_unsafe = 32,768   |   fixed_unsafe = 0 (max = 64)</text>
`,
  );
}

function patchPipeline() {
  return wrapSvg(
    880,
    370,
    'Three-stage defense pipeline: Stage 1 reads untrusted wire bytes into a 16-bit header, Stage 2 enforces an unsigned single-check range gate ((uint16_t)len > 64), and Stage 3 passes only 0 to 64 validated bytes to the bounded copy sink.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Single-Check Unsigned Range Gate Pipeline</text>
  <text x="32" y="68" font-size="16" fill="${SOFT}">Convert to unsigned once before comparing so negative values cannot slip below 64</text>

  <!-- Stage 1 -->
  <rect x="32" y="106" width="238" height="210" rx="10" fill="${CARD}" stroke="${LINE}" stroke-width="2" />
  <text x="151" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">1. Untrusted Source</text>
  <text x="151" y="172" text-anchor="middle" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${BLUE_INK}">wire bytes: fc ff</text>
  <text x="151" y="204" text-anchor="middle" font-size="16" fill="${SOFT}">Signed view: -4</text>
  <text x="151" y="232" text-anchor="middle" font-size="16" fill="${SOFT}">Unsigned view: 65,532</text>
  <text x="151" y="274" text-anchor="middle" font-size="16" font-weight="700" fill="${RED_INK}">Any 0x0000..0xffff</text>

  <line x1="272" y1="211" x2="306" y2="211" stroke="${INK}" stroke-width="3" />
  <polygon points="306,204 320,211 306,218" fill="${INK}" />

  <!-- Stage 2 -->
  <rect x="322" y="106" width="248" height="210" rx="10" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="2" />
  <text x="446" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="${AMBER_INK}">2. Unsigned Gate</text>
  <text x="446" y="174" text-anchor="middle" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">(uint16_t)len &gt; 64</text>
  <text x="446" y="208" text-anchor="middle" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">arm64: csel ... hi</text>
  <text x="446" y="244" text-anchor="middle" font-size="16" fill="${SOFT}">Rejects 65..65535</text>
  <text x="446" y="274" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">-4 becomes 65532 -&gt; 0</text>

  <line x1="572" y1="211" x2="606" y2="211" stroke="${INK}" stroke-width="3" />
  <polygon points="606,204 620,211 606,218" fill="${INK}" />

  <!-- Stage 3 -->
  <rect x="622" y="106" width="226" height="210" rx="10" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="735" y="138" text-anchor="middle" font-size="18" font-weight="700" fill="${GREEN_INK}">3. Bounded Sink</text>
  <text x="735" y="174" text-anchor="middle" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${INK}">size_t n in [0..64]</text>
  <text x="735" y="208" text-anchor="middle" font-size="16" fill="${SOFT}">0 unsafe values out</text>
  <text x="735" y="236" text-anchor="middle" font-size="16" fill="${SOFT}">of all 65,536 headers</text>
  <text x="735" y="274" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">Safe copy invariant</text>
`,
  );
}

function traceScrubArena() {
  const fields = [
    { label: 'payload[8]', range: '+0x00..07', buggyVal: 'aa..aa', fixedVal: '00..00', x: 32, w: 158 },
    { label: 'role_tag', range: '+0x08..09', buggyVal: '0xaaaa', fixedVal: '0x1001', x: 198, w: 108 },
    { label: 'status', range: '+0x0a..0b', buggyVal: '0xaaaa', fixedVal: '0x0001', x: 314, w: 108 },
    { label: 'pad', range: '+0x0c..0f', buggyVal: 'aa..aa', fixedVal: '00..00', x: 430, w: 92 },
    { label: 'x29 (fp)', range: '+0x10..17', buggyVal: '0xaaaa..', fixedVal: '0x7ffe..', x: 530, w: 154 },
    { label: 'x30 (lr)', range: '+0x18..1f', buggyVal: '0xaaaa..', fixedVal: '0x1000..', x: 692, w: 156 },
  ];

  const buggyCells = fields
    .map(
      f => `
  <rect x="${f.x}" y="196" width="${f.w}" height="78" rx="8" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="${f.x + f.w / 2}" y="218" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">${f.label}</text>
  <text x="${f.x + f.w / 2}" y="238" text-anchor="middle" font-size="12" font-family="ui-monospace, Menlo, monospace" fill="${SOFT}">${f.range}</text>
  <text x="${f.x + f.w / 2}" y="261" text-anchor="middle" font-size="15" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${RED_INK}">${f.buggyVal}</text>`,
    )
    .join('');

  const fixedCells = fields
    .map(
      (f, idx) => `
  <rect x="${f.x}" y="324" width="${f.w}" height="78" rx="8" fill="${idx === 0 ? GREEN_BG : idx < 3 ? AMBER_BG : idx === 3 ? '#EFECE6' : BLUE_BG}" stroke="${idx === 0 ? GREEN_INK : idx < 3 ? AMBER_INK : idx === 3 ? LINE : BLUE_INK}" stroke-width="2" />
  <text x="${f.x + f.w / 2}" y="346" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">${f.label}</text>
  <text x="${f.x + f.w / 2}" y="366" text-anchor="middle" font-size="12" font-family="ui-monospace, Menlo, monospace" fill="${SOFT}">${f.range}</text>
  <text x="${f.x + f.w / 2}" y="389" text-anchor="middle" font-size="15" font-weight="700" font-family="ui-monospace, Menlo, monospace" fill="${INK}">${f.fixedVal}</text>`,
    )
    .join('');

  return wrapSvg(
    880,
    436,
    'Step 0 to Step 4 execution trace of diag_arena_t (32 bytes) on len = -4. Buggy csel gt plans 65532 bytes and floods all 32 bytes with 0xaa across role_tag, status, saved_fp_slot (x29), and saved_lr_slot (x30). Patched csel hi plans 0 bytes and preserves every starting value.',
    `
  <text x="32" y="40" font-size="22" font-weight="700" fill="${INK}">Step 0 -&gt; Step 4 Scrub: 32-Byte diag_arena_t Diff (len = -4)</text>
  <text x="32" y="66" font-size="16" fill="${SOFT}">Recorded arm64 registers and struct byte offsets (+0x00 .. +0x1f, sizeof = 32)</text>

  <!-- Step strip -->
  <rect x="32" y="88" width="190" height="58" rx="8" fill="${CARD}" stroke="${LINE}" stroke-width="1.5" />
  <text x="127" y="112" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">1. cmp w0, #0x40</text>
  <text x="127" y="134" text-anchor="middle" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${SOFT}">N=1 Z=0 C=1 V=0</text>

  <rect x="234" y="88" width="196" height="58" rx="8" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.5" />
  <text x="332" y="112" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">2. csel gt vs hi</text>
  <text x="332" y="134" text-anchor="middle" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${INK}">w8: 0xfffffffc vs 0</text>

  <rect x="442" y="88" width="210" height="58" rx="8" fill="${CARD}" stroke="${LINE}" stroke-width="1.5" />
  <text x="547" y="112" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">3. and x0, x8, #0xffff</text>
  <text x="547" y="134" text-anchor="middle" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${SOFT}">plan: 65532 vs 0</text>

  <rect x="664" y="88" width="184" height="58" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="756" y="112" text-anchor="middle" font-size="15" font-weight="700" fill="${BLUE_INK}">4. diag_arena_fill</text>
  <text x="756" y="134" text-anchor="middle" font-size="14" font-family="ui-monospace, Menlo, monospace" fill="${BLUE_INK}">clamp min(plan, 32)</text>

  <!-- Buggy row -->
  <text x="32" y="182" font-size="17" font-weight="700" fill="${RED_INK}">Buggy (csel gt): 32/32 bytes filled with 0xaa (CORRUPTED past +0x08)</text>
  ${buggyCells}

  <!-- Fixed row -->
  <text x="32" y="310" font-size="17" font-weight="700" fill="${GREEN_INK}">Patched (csel hi): 0/32 bytes written (all fields INTACT)</text>
  ${fixedCells}
`,
  );
}

const FIGURES = [
  ['header-wraparound.svg', headerWraparound],
  ['arm64-nzcv-flags.svg', arm64NzcvFlags],
  ['frame-memory-map.svg', frameMemoryMap],
  ['coverage-edges.svg', coverageEdges],
  ['patch-pipeline.svg', patchPipeline],
  ['trace-scrub-arena.svg', traceScrubArena],
];

const checkMode = process.argv.includes('--check');
mkdirSync(OUT_DIR, { recursive: true });

let mismatch = false;
for (const [name, render] of FIGURES) {
  const path = join(OUT_DIR, name);
  const content = render();
  if (checkMode) {
    let existing = null;
    try {
      existing = readFileSync(path, 'utf8');
    } catch {
      existing = null;
    }
    if (existing !== content) {
      console.error(`MISMATCH: ${name} differs from generator output`);
      mismatch = true;
    }
  } else {
    writeFileSync(path, content, 'utf8');
    console.log(`wrote ${name}`);
  }
}

if (checkMode && mismatch) {
  process.exitCode = 1;
} else if (checkMode) {
  console.log(`PASS: all ${FIGURES.length} SVG figures match generator.`);
}
