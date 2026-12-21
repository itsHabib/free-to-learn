#!/usr/bin/env node
// Deterministic phone-legible geometric SVG figure generator & verifier for Rung 4 (Algorithmic Thinking Lab).
// Supports:
//   node tools/figures.mjs                 (writes lessons/figures/*.svg + syncs inline SVGs in public/chapters.mjs)
//   node tools/figures.mjs --check         (verifies byte parity + viewBox + <desc> + zero <style> + >=13px at 334px width)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, "..", "lessons", "figures");
const CHAPTERS_PATH = join(HERE, "..", "public", "chapters.mjs");

const PAPER = "#F6F2E8";
const CARD = "#FFFFFF";
const INK = "#1F2328";
const MUTED = "#57606A";
const BORDER = "#D0C8B8";
const GREEN_BG = "#E8F5EC";
const GREEN_INK = "#165B33";
const RED_BG = "#FCEBEC";
const RED_INK = "#9E1C23";
const BLUE_BG = "#E9F1FA";
const BLUE_INK = "#184E88";
const AMBER_BG = "#FFF4DF";
const AMBER_INK = "#7D4908";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapSvg(width, height, desc, inner) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="Georgia, 'Times New Roman', serif">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect x="0" y="0" width="${width}" height="${height}" rx="10" fill="${PAPER}" stroke="${BORDER}" stroke-width="1.5" />`,
    inner.trimEnd(),
    `</svg>`,
    "",
  ].join("\n");
}

export function buildSystemMapSvg() {
  return wrapSvg(
    360,
    332,
    "Six-stage Algorithmic Thinking graph: raw inputs enter canonical ring signatures and sliding windows, merge into memoized DAG nodes, expand across product-state vertices and min-heap trees, and converge on a 1-minimal counterexample shrinker.",
    `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">6-Chapter State &amp; Invariant Pipeline</text>
  <circle cx="52" cy="78" r="22" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="52" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="${BLUE_INK}">1</text>
  <line x1="74" y1="78" x2="146" y2="78" stroke="${INK}" stroke-width="2" />
  <polygon points="142,73 151,78 142,83" fill="${INK}" />
  <circle cx="174" cy="78" r="22" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="174" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="${BLUE_INK}">2</text>
  <line x1="196" y1="78" x2="268" y2="78" stroke="${INK}" stroke-width="2" />
  <polygon points="264,73 273,78 264,83" fill="${INK}" />
  <circle cx="296" cy="78" r="22" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="2" />
  <text x="296" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="${AMBER_INK}">3</text>
  <text x="52" y="118" text-anchor="middle" font-size="14.5" fill="${INK}">Ring Key</text>
  <text x="174" y="118" text-anchor="middle" font-size="14.5" fill="${INK}">Window</text>
  <text x="296" y="118" text-anchor="middle" font-size="14.5" fill="${INK}">DP DAG</text>

  <path d="M296 126 C296 156, 52 146, 52 178" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="5 4" />
  <polygon points="47,174 57,174 52,183" fill="${MUTED}" />

  <circle cx="52" cy="208" r="22" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="52" y="213" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">4</text>
  <line x1="74" y1="208" x2="146" y2="208" stroke="${INK}" stroke-width="2" />
  <polygon points="142,203 151,208 142,213" fill="${INK}" />
  <circle cx="174" cy="208" r="22" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="174" y="213" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">5</text>
  <line x1="196" y1="208" x2="268" y2="208" stroke="${INK}" stroke-width="2" />
  <polygon points="264,203 273,208 264,213" fill="${INK}" />
  <circle cx="296" cy="208" r="22" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="296" y="213" text-anchor="middle" font-size="15" font-weight="700" fill="${RED_INK}">6</text>
  <text x="52" y="248" text-anchor="middle" font-size="14.5" fill="${INK}">V×2^K</text>
  <text x="174" y="248" text-anchor="middle" font-size="14.5" fill="${INK}">Min-Heap</text>
  <text x="296" y="248" text-anchor="middle" font-size="14.5" fill="${INK}">Shrinker</text>

  <rect x="20" y="270" width="320" height="46" rx="8" fill="${CARD}" stroke="${GREEN_INK}" stroke-width="1.5" />
  <text x="180" y="298" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">Output: 1-Page Algorithmic Field Card</text>
`
  );
}

export const FIGURES = {
  "01-ring-signatures.svg": () =>
    wrapSvg(
      360,
      292,
      "Geometric diagram of two 4-spoke circular rings R0 [1,2,4,3] and mirrored-and-rotated R2 [3,4,2,1] separated by a mirror-and-turn axis, both mapping via arrows into shared hash bucket 1,2,4,3.",
      `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">Ch 1 · Two Mirrored 4-Spoke Rings</text>
  <!-- Left Ring R0 [1,2,4,3] clockwise N,E,S,W -->
  <circle cx="88" cy="112" r="38" fill="none" stroke="${BLUE_INK}" stroke-width="2.5" />
  <circle cx="88" cy="74" r="13" fill="${CARD}" stroke="${BLUE_INK}" stroke-width="1.8" />
  <text x="88" y="79" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">1</text>
  <circle cx="126" cy="112" r="13" fill="${CARD}" stroke="${BLUE_INK}" stroke-width="1.8" />
  <text x="126" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">2</text>
  <circle cx="88" cy="150" r="13" fill="${CARD}" stroke="${BLUE_INK}" stroke-width="1.8" />
  <text x="88" y="155" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">4</text>
  <circle cx="50" cy="112" r="13" fill="${CARD}" stroke="${BLUE_INK}" stroke-width="1.8" />
  <text x="50" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">3</text>
  <text x="88" y="182" text-anchor="middle" font-size="14.5" font-weight="700" fill="${BLUE_INK}">R0 [1,2,4,3]</text>

  <!-- Mirror + quarter-turn axis -->
  <line x1="180" y1="54" x2="180" y2="172" stroke="${RED_INK}" stroke-width="2" stroke-dasharray="5 4" />
  <text x="180" y="48" text-anchor="middle" font-size="14.5" fill="${RED_INK}">mirror + 90°</text>

  <!-- Right Ring R2 [3,4,2,1] reflected -->
  <circle cx="272" cy="112" r="38" fill="none" stroke="${AMBER_INK}" stroke-width="2.5" />
  <circle cx="272" cy="74" r="13" fill="${CARD}" stroke="${AMBER_INK}" stroke-width="1.8" />
  <text x="272" y="79" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">3</text>
  <circle cx="310" cy="112" r="13" fill="${CARD}" stroke="${AMBER_INK}" stroke-width="1.8" />
  <text x="310" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">4</text>
  <circle cx="272" cy="150" r="13" fill="${CARD}" stroke="${AMBER_INK}" stroke-width="1.8" />
  <text x="272" y="155" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">2</text>
  <circle cx="234" cy="112" r="13" fill="${CARD}" stroke="${AMBER_INK}" stroke-width="1.8" />
  <text x="234" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">1</text>
  <text x="272" y="182" text-anchor="middle" font-size="14.5" font-weight="700" fill="${AMBER_INK}">R2 [3,4,2,1]</text>

  <!-- Converging hash arrows into shared canonical bucket -->
  <path d="M96 190 L152 224" stroke="${GREEN_INK}" stroke-width="2.2" />
  <polygon points="147,226 156,227 152,219" fill="${GREEN_INK}" />
  <path d="M264 190 L208 224" stroke="${GREEN_INK}" stroke-width="2.2" />
  <polygon points="208,219 204,227 213,226" fill="${GREEN_INK}" />

  <rect x="44" y="228" width="272" height="48" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.8" />
  <text x="180" y="257" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}" font-family="ui-monospace, Menlo, monospace">Bucket &quot;1,2,4,3&quot; → [0, 2]</text>
`
    ),

  "02-sliding-window-invariant.svg": () =>
    wrapSvg(
      360,
      284,
      "Array tape [4, 7, 2, 9, 5] with green bracket spanning [0..1] = 11 and blue bracket spanning [2..3] = 11, illustrating monotonic forward-only left and right pointers versus negative-number counterexample [6, -4, 11].",
      `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">Ch 2 · Array Tape &amp; Sliding Calipers</text>
  <text x="16" y="46" font-size="14.5" fill="${MUTED}">target = 11 · pointers move right &lt;= 2N times</text>

  <!-- 5 array cells -->
  <rect x="25" y="76" width="56" height="46" rx="6" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="53" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">4</text>
  <rect x="87" y="76" width="56" height="46" rx="6" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="115" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">7</text>
  <rect x="149" y="76" width="56" height="46" rx="6" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="177" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">2</text>
  <rect x="211" y="76" width="56" height="46" rx="6" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="2" />
  <text x="239" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">9</text>
  <rect x="273" y="76" width="56" height="46" rx="6" fill="${CARD}" stroke="${BORDER}" stroke-width="1.5" />
  <text x="301" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="${MUTED}">5</text>

  <!-- Upper caliper [0..1] = 11 -->
  <path d="M28 70 V60 H140 V70" fill="none" stroke="${GREEN_INK}" stroke-width="2.2" />
  <text x="84" y="144" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">[4,7]=11 (len 2)</text>

  <!-- Lower caliper [2..3] = 11 -->
  <path d="M152 128 V138 H264 V128" fill="none" stroke="${BLUE_INK}" stroke-width="2.2" />
  <text x="232" y="164" text-anchor="middle" font-size="14.5" font-weight="700" fill="${BLUE_INK}">[2,9]=11 (len 2)</text>

  <!-- Forward pointer arrow -->
  <line x1="36" y1="184" x2="316" y2="184" stroke="${INK}" stroke-width="2" />
  <polygon points="312,179 322,184 312,189" fill="${INK}" />
  <text x="180" y="204" text-anchor="middle" font-size="14.5" fill="${INK}">left &amp; right never back up when nums[i] &gt; 0</text>

  <rect x="20" y="218" width="320" height="50" rx="8" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="180" y="249" text-anchor="middle" font-size="14.5" font-weight="700" fill="${RED_INK}" font-family="ui-monospace, Menlo, monospace">Break: [6, -4, 11] halts before [11]</text>
`
    ),

  "03-recursion-to-dp-dag.svg": () =>
    wrapSvg(
      360,
      296,
      "Comparison between a branching recursion tree duplicating node (2,2) and a diamond memoized DAG where skip-T0-take-T1 and take-T0-skip-T1 merge into one shared (idx=2, rem=2) vertex.",
      `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">Ch 3 · Tree Split vs. Diamond DP DAG</text>
  <text x="16" y="46" font-size="14.5" fill="${MUTED}">Two prefixes converge on shared suffix (2, 2)</text>

  <!-- Root (0, 4) -->
  <rect x="132" y="58" width="96" height="34" rx="17" fill="${CARD}" stroke="${INK}" stroke-width="2" />
  <text x="180" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}" font-family="ui-monospace, Menlo, monospace">(0, rem=4)</text>

  <!-- Left & Right edges from root -->
  <line x1="154" y1="92" x2="86" y2="128" stroke="${BLUE_INK}" stroke-width="2" />
  <line x1="206" y1="92" x2="274" y2="128" stroke="${AMBER_INK}" stroke-width="2" />
  <text x="92" y="112" text-anchor="middle" font-size="14.5" fill="${BLUE_INK}">skip T0</text>
  <text x="268" y="112" text-anchor="middle" font-size="14.5" fill="${AMBER_INK}">take T0</text>

  <!-- Level 1 nodes -->
  <rect x="30" y="128" width="104" height="34" rx="17" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.8" />
  <text x="82" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="${BLUE_INK}" font-family="ui-monospace, Menlo, monospace">(1, rem=4)</text>

  <rect x="226" y="128" width="104" height="34" rx="17" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.8" />
  <text x="278" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="${AMBER_INK}" font-family="ui-monospace, Menlo, monospace">(1, rem=2)</text>

  <!-- Diamond convergence into shared DAG state (2, 2) -->
  <line x1="96" y1="162" x2="158" y2="202" stroke="${GREEN_INK}" stroke-width="2.4" />
  <polygon points="152,204 162,205 158,196" fill="${GREEN_INK}" />
  <line x1="264" y1="162" x2="202" y2="202" stroke="${GREEN_INK}" stroke-width="2.4" />
  <polygon points="202,196 198,205 208,204" fill="${GREEN_INK}" />
  <text x="94" y="190" text-anchor="middle" font-size="14.5" fill="${GREEN_INK}">take T1</text>
  <text x="266" y="190" text-anchor="middle" font-size="14.5" fill="${GREEN_INK}">skip T1</text>

  <rect x="112" y="204" width="136" height="38" rx="19" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2.4" />
  <text x="180" y="228" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}" font-family="ui-monospace, Menlo, monospace">(2, rem=2) ×1</text>

  <text x="180" y="272" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">27 tree calls → 16 DAG states · pick [0, 1]</text>
`
    ),

  "04-product-state-bfs.svg": () =>
    wrapSvg(
      360,
      300,
      "Top row shows room-only graph where 1->0 hits red X at visited[0]; bottom row shows lifted product-state vertices (0,0)->(1,1)->(0,1)->(2,1)->(3,1) reaching Goal 3 in 4 hops.",
      `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">Ch 4 · Room Graph vs. Lifted (v, mask)</text>

  <!-- Top: Room-only visited[0] trap -->
  <text x="16" y="54" font-size="14.5" font-weight="700" fill="${RED_INK}">Room-only visited[0] blocks return with key:</text>
  <circle cx="56" cy="92" r="20" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="2" />
  <text x="56" y="97" text-anchor="middle" font-size="15" font-weight="700" fill="${RED_INK}">0</text>
  <path d="M76 84 H146" stroke="${INK}" stroke-width="2" />
  <polygon points="142,79 151,84 142,89" fill="${INK}" />
  <circle cx="172" cy="92" r="20" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="2" />
  <text x="172" y="97" text-anchor="middle" font-size="15" font-weight="700" fill="${AMBER_INK}">1+k</text>
  <path d="M152 102 H84" stroke="${RED_INK}" stroke-width="2" stroke-dasharray="4 3" />
  <text x="114" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="${RED_INK}">✗ seen[0]</text>

  <circle cx="288" cy="92" r="20" fill="${CARD}" stroke="${BORDER}" stroke-width="2" stroke-dasharray="4 3" />
  <text x="288" y="97" text-anchor="middle" font-size="15" fill="${MUTED}">2→3</text>

  <!-- Bottom: Lifted (room, mask) 5-vertex path -->
  <text x="16" y="164" font-size="14.5" font-weight="700" fill="${GREEN_INK}">Product-state (room, mask) unlocks 0→2:</text>
  <rect x="14" y="184" width="54" height="36" rx="8" fill="${CARD}" stroke="${GREEN_INK}" stroke-width="1.8" />
  <text x="41" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="${INK}">0,0</text>
  <line x1="68" y1="202" x2="82" y2="202" stroke="${GREEN_INK}" stroke-width="2" />

  <rect x="82" y="184" width="54" height="36" rx="8" fill="${AMBER_BG}" stroke="${AMBER_INK}" stroke-width="1.8" />
  <text x="109" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="${AMBER_INK}">1,1</text>
  <line x1="136" y1="202" x2="150" y2="202" stroke="${GREEN_INK}" stroke-width="2" />

  <rect x="150" y="184" width="54" height="36" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2.2" />
  <text x="177" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">0,1</text>
  <line x1="204" y1="202" x2="218" y2="202" stroke="${GREEN_INK}" stroke-width="2" />

  <rect x="218" y="184" width="54" height="36" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="1.8" />
  <text x="245" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">2,1</text>
  <line x1="272" y1="202" x2="286" y2="202" stroke="${GREEN_INK}" stroke-width="2" />

  <rect x="286" y="184" width="58" height="36" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2.4" />
  <text x="315" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">3,1</text>

  <text x="180" y="256" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">(0,1) ≠ (0,0) · 4 unit hops · |V| × 2^K states</text>
`
    ),

  "05-weighted-dijkstra-heap.svg": () =>
    wrapSvg(
      360,
      298,
      "Weighted 4-node router graph showing heavy 1-hop top arc 0->3 (cost 18) versus 3-hop bottom path 0->1->2->3 (cost 2+2+1 = 5), paired with a binary min-heap popping (3,5) ahead of stale (3,18).",
      `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">Ch 5 · Weighted Graph &amp; Min-Heap</text>

  <!-- Direct heavy 1-hop arc 0 -> 3 (cost 18) -->
  <path d="M52 104 Q180 34 308 104" fill="none" stroke="${RED_INK}" stroke-width="2.4" stroke-dasharray="6 4" />
  <text x="180" y="58" text-anchor="middle" font-size="15" font-weight="700" fill="${RED_INK}">1 hop: +18 ms (BFS trap)</text>

  <!-- 3-hop cheap fiber path 0 -> 1 -> 2 -> 3 (2 + 2 + 1 = 5) -->
  <line x1="72" y1="122" x2="124" y2="152" stroke="${GREEN_INK}" stroke-width="2.6" />
  <line x1="160" y1="158" x2="204" y2="158" stroke="${GREEN_INK}" stroke-width="2.6" />
  <line x1="240" y1="152" x2="290" y2="122" stroke="${GREEN_INK}" stroke-width="2.6" />
  <text x="90" y="154" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">+2</text>
  <text x="182" y="150" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">+2</text>
  <text x="272" y="154" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}">+1</text>

  <!-- 4 router nodes -->
  <circle cx="52" cy="114" r="20" fill="${CARD}" stroke="${INK}" stroke-width="2" />
  <text x="52" y="119" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">0</text>
  <circle cx="142" cy="158" r="19" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="142" y="163" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">1</text>
  <circle cx="222" cy="158" r="19" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="222" y="163" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">2</text>
  <circle cx="308" cy="114" r="20" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2.5" />
  <text x="308" y="119" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}">3</text>

  <!-- Mini binary heap at bottom -->
  <line x1="180" y1="220" x2="112" y2="256" stroke="${INK}" stroke-width="1.8" />
  <line x1="180" y1="220" x2="248" y2="256" stroke="${RED_INK}" stroke-width="1.8" stroke-dasharray="4 3" />
  <rect x="134" y="196" width="92" height="32" rx="16" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="180" y="217" text-anchor="middle" font-size="14.5" font-weight="700" fill="${GREEN_INK}" font-family="ui-monospace, Menlo, monospace">pop (3, 5)</text>

  <rect x="46" y="248" width="116" height="32" rx="16" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.5" />
  <text x="104" y="269" text-anchor="middle" font-size="14.5" fill="${BLUE_INK}">dist[3] = 5</text>

  <rect x="194" y="248" width="132" height="32" rx="16" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.5" />
  <text x="260" y="269" text-anchor="middle" font-size="14.5" fill="${RED_INK}">skip (3, 18)</text>
`
    ),

  "06-shrinking-counterexample.svg": () =>
    wrapSvg(
      360,
      296,
      "Five-cell fuzz input [4, 2, 6, 1, 8] with diagonal strike lines deleting noise elements 4, 2, 1, and 8, converging via downward arrow to 1-minimal single-cell witness [6] and Rung-2 RIVER1-IB.",
      `
  <text x="16" y="26" font-size="16" font-weight="700" fill="${INK}">Ch 6 · 1-Minimal Deletion Lattice</text>
  <text x="16" y="46" font-size="14.5" fill="${MUTED}">Strike every item whose removal still fails</text>

  <!-- 5 input cells [4, 2, 6, 1, 8] -->
  <rect x="24" y="64" width="54" height="44" rx="6" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.6" />
  <text x="51" y="92" text-anchor="middle" font-size="16" fill="${MUTED}">4</text>
  <line x1="30" y1="102" x2="72" y2="70" stroke="${RED_INK}" stroke-width="2.2" />

  <rect x="88" y="64" width="54" height="44" rx="6" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.6" />
  <text x="115" y="92" text-anchor="middle" font-size="16" fill="${MUTED}">2</text>
  <line x1="94" y1="102" x2="136" y2="70" stroke="${RED_INK}" stroke-width="2.2" />

  <rect x="152" y="60" width="56" height="52" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2.6" />
  <text x="180" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="${GREEN_INK}">6</text>

  <rect x="218" y="64" width="54" height="44" rx="6" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.6" />
  <text x="245" y="92" text-anchor="middle" font-size="16" fill="${MUTED}">1</text>
  <line x1="224" y1="102" x2="266" y2="70" stroke="${RED_INK}" stroke-width="2.2" />

  <rect x="282" y="64" width="54" height="44" rx="6" fill="${RED_BG}" stroke="${RED_INK}" stroke-width="1.6" />
  <text x="309" y="92" text-anchor="middle" font-size="16" fill="${MUTED}">8</text>
  <line x1="288" y1="102" x2="330" y2="70" stroke="${RED_INK}" stroke-width="2.2" />

  <!-- Arrow down to 1-minimal [6] -->
  <line x1="180" y1="114" x2="180" y2="148" stroke="${GREEN_INK}" stroke-width="2.4" />
  <polygon points="174,144 186,144 180,154" fill="${GREEN_INK}" />

  <rect x="26" y="158" width="308" height="46" rx="8" fill="${GREEN_BG}" stroke="${GREEN_INK}" stroke-width="2" />
  <text x="180" y="187" text-anchor="middle" font-size="15" font-weight="700" fill="${GREEN_INK}" font-family="ui-monospace, Menlo, monospace">1-Minimal: [6] (4+1+1 vs 3+3)</text>

  <!-- Cross-Rung river cell shrink [W,W,I,B] -> [I,B] -->
  <rect x="26" y="220" width="308" height="54" rx="8" fill="${BLUE_BG}" stroke="${BLUE_INK}" stroke-width="1.6" />
  <text x="180" y="253" text-anchor="middle" font-size="15" font-weight="700" fill="${BLUE_INK}" font-family="ui-monospace, Menlo, monospace">Rung 2: [W,W,I,B] → [I,B] (frog)</text>
`
    ),
};

function stripXmlnsForHtml(svg) {
  return svg.trim().replace(' xmlns="http://www.w3.org/2000/svg"', "");
}

function syncChaptersFile(checkOnly) {
  if (!existsSync(CHAPTERS_PATH)) return [];
  let src = readFileSync(CHAPTERS_PATH, "utf8");
  const problems = [];

  const sysExpected = stripXmlnsForHtml(buildSystemMapSvg());
  const nextSys = src.replace(
    /export const SYSTEM_MAP_SVG = `<svg[\s\S]*?<\/svg>`;/,
    `export const SYSTEM_MAP_SVG = \`${sysExpected}\`;`
  );

  const orderedFiles = Object.keys(FIGURES).sort();
  let figIdx = 0;
  const nextAll = nextSys.replace(/workedFigureSvg: `<svg[\s\S]*?<\/svg>`,/g, (match) => {
    const fname = orderedFiles[figIdx++];
    if (!fname) return match;
    const inlineSvg = stripXmlnsForHtml(FIGURES[fname]());
    return `workedFigureSvg: \`${inlineSvg}\`,`;
  });

  if (figIdx !== orderedFiles.length) {
    problems.push(`chapters.mjs: expected ${orderedFiles.length} workedFigureSvg slots, found ${figIdx}`);
    return problems;
  }

  if (checkOnly) {
    if (nextAll !== src) {
      problems.push("public/chapters.mjs inline SVGs drifted from tools/figures.mjs");
    }
  } else if (nextAll !== src) {
    writeFileSync(CHAPTERS_PATH, nextAll, "utf8");
  }
  return problems;
}

export function validateSvgPhoneLegibility(svgText, label = "svg") {
  const problems = [];
  if (!/<svg\b[^>]*\bviewBox="0 0 (\d+) (\d+)"/.test(svgText)) {
    problems.push(`${label}: missing double-quoted viewBox="0 0 W H"`);
    return problems;
  }
  const vbMatch = svgText.match(/\bviewBox="0 0 (\d+) (\d+)"/);
  const vbWidth = Number(vbMatch[1]);
  if (!/<desc>[\s\S]+?<\/desc>/.test(svgText)) {
    problems.push(`${label}: missing <desc>...</desc>`);
  }
  if (/<style\b/i.test(svgText)) {
    problems.push(`${label}: forbidden <style> tag inside SVG`);
  }
  const strippedText = svgText.replace(/>[^<]*</g, "><");
  if (/\s[a-zA-Z:-]+='[^']*'/.test(strippedText)) {
    problems.push(`${label}: found single-quoted attribute (must use double quotes)`);
  }
  const textTags = [...svgText.matchAll(/<text\b([^>]*)>/g)];
  if (textTags.length === 0) {
    problems.push(`${label}: SVG contains zero <text> nodes`);
  }
  for (const m of textTags) {
    const attrs = m[1];
    const fsMatch = attrs.match(/\bfont-size="([0-9.]+)"/);
    if (!fsMatch) {
      problems.push(`${label}: <text> missing explicit font-size attribute`);
      continue;
    }
    const fontSize = Number(fsMatch[1]);
    const renderedAt334 = fontSize * (334 / vbWidth);
    if (renderedAt334 < 13.0) {
      problems.push(
        `${label}: <text font-size="${fontSize}"> renders at ${renderedAt334.toFixed(2)}px (< 13px) at 334px phone width`
      );
    }
  }
  return problems;
}

function main() {
  const checkOnly = process.argv.includes("--check");
  mkdirSync(OUT_DIR, { recursive: true });

  const allProblems = [];
  allProblems.push(...validateSvgPhoneLegibility(buildSystemMapSvg(), "system-map"));

  for (const [filename, builder] of Object.entries(FIGURES)) {
    const expected = builder();
    allProblems.push(...validateSvgPhoneLegibility(expected, filename));
    const fullPath = join(OUT_DIR, filename);

    if (checkOnly) {
      if (!existsSync(fullPath)) {
        allProblems.push(`${filename}: missing on disk at ${fullPath}`);
      } else {
        const actual = readFileSync(fullPath, "utf8");
        if (actual !== expected) {
          allProblems.push(`${filename}: on-disk SVG drifted from tools/figures.mjs`);
        }
      }
    } else {
      writeFileSync(fullPath, expected, "utf8");
    }
  }

  allProblems.push(...syncChaptersFile(checkOnly));

  if (allProblems.length > 0) {
    console.error("SVG figure check failed:\n" + allProblems.map((p) => "  - " + p).join("\n"));
    process.exitCode = 1;
    return;
  }

  console.log(
    checkOnly
      ? `Verified ${Object.keys(FIGURES).length} geometric SVGs + system map + chapters.mjs sync (>= 13px at 334px width).`
      : `Generated ${Object.keys(FIGURES).length} geometric SVGs in ${OUT_DIR} and synced public/chapters.mjs.`
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
