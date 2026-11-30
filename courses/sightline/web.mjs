// The local browser view: lessons, practice and the API page, served on 127.0.0.1 only.
// A lesson is split at each {{gate:ID}} line. The lesson page is served holding only the text
// before the first gate, and its script fetches the part after a gate once every question of
// practice item ID has a committed answer in this browser. A gate paces the page; it is not a lock: the server
// keeps no record of commits and serves /lesson/NN/part/K to any request for it.
// Practice answers are graded here, so an item's answer and its feedback reach the page only
// in the reply to a commit.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderCode } from './reader/code-example.mjs';
import { LEVELS } from './levels.mjs';

const root = dirname(fileURLToPath(import.meta.url));
// The shared listing style, copied into reader/ by the repository's example sync.
const CODE_CSS = readFileSync(join(root, 'reader', 'code-example.css'), 'utf8');
const config = JSON.parse(readFileSync(join(root, 'course.json'), 'utf8'));

export const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = s => escape(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
// A heading's id, so feedback after a miss can link to the section that teaches the item.
export const slug = s => String(s).toLowerCase().replace(/[`'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Split lesson markdown into segments at {{gate:ID}} lines.
export function splitLesson(md) {
  const segments = [{ gate: null, lines: [] }];
  for (const line of md.split('\n')) {
    const m = line.match(/^\{\{gate:([a-z0-9-]+)\}\}\s*$/);
    if (m) segments.push({ gate: m[1], lines: [] });
    else segments.at(-1).lines.push(line);
  }
  return segments.map(s => ({ gate: s.gate, text: s.lines.join('\n') }));
}

// Markdown subset used by the lessons and API.md. Consecutive text lines join into one
// paragraph (or one list item); code blocks are kept exactly, line for line. A fence with
// an info string (```js {"file":...}) goes through the shared code display, which labels
// the listing with its file and region; a bare fence stays a plain block. The comment
// lines that mark a listing extracted from a source file are not shown.
export const exampleMarker = line => /^<!-- (code-example \{.*\}|\/code-example) -->$/.test(line);
export function renderMarkdown(md, practice) {
  const parts = [];
  let code = null, info = '', para = null, list = null, item = null;
  const block = () => info ? renderCode(code.join('\n'), info) : '<pre class="code"><code>' + escape(code.join('\n')) + '</code></pre>';
  const flushItem = () => { if (item !== null) { list.items.push(item.join(' ')); item = null; } };
  const flushList = () => { flushItem(); if (list) { parts.push(`<${list.tag}>` + list.items.map(x => '<li>' + inline(x) + '</li>').join('') + `</${list.tag}>`); list = null; } };
  const flushPara = () => { if (para) { parts.push('<p>' + inline(para.join(' ')) + '</p>'); para = null; } };
  for (const line of md.split('\n')) {
    if (code) {
      if (line.startsWith('```')) { parts.push(block()); code = null; }
      else code.push(line);
      continue;
    }
    if (line.startsWith('```')) { flushPara(); flushList(); code = []; info = line.slice(3).trim(); continue; }
    if (exampleMarker(line)) continue;
    if (!line.trim()) { flushPara(); flushItem(); continue; }
    const h = line.match(/^(#{1,4}) (.*)$/);
    if (h) { flushPara(); flushList(); parts.push(`<h${h[1].length} id="${slug(h[2])}">${inline(h[2])}</h${h[1].length}>`); continue; }
    const fg = line.match(/^\{\{figure:([a-z0-9-]+)\}\}$/);
    if (fg) { flushPara(); flushList(); parts.push(figureHtml(fg[1])); continue; }
    const p = line.match(/^\{\{practice:([a-z0-9-]+)\}\}$/);
    if (p) { flushPara(); flushList(); parts.push(practiceHtml(p[1], practice)); continue; }
    const li = line.match(/^(?:[-*]|(\d+)\.) (.*)$/);
    if (li) {
      flushPara();
      const tag = li[1] ? 'ol' : 'ul';
      if (list && list.tag !== tag) flushList();
      flushItem();
      list ??= { tag, items: [] };
      item = [li[2]];
      continue;
    }
    if (item !== null) { item.push(line.trim()); continue; }
    flushList();
    (para ??= []).push(line.trim());
  }
  flushPara();
  flushList();
  if (code) parts.push(block());
  return parts.join('\n');
}

// figureDesc(name): the figure's <desc>, what it shows in words, or null when the file is missing.
// The terminal lesson (node lab.mjs lesson) prints it where the page shows the drawing.
export function figureDesc(name) {
  const file = join(root, 'lessons', 'figures', `${name}.svg`);
  if (!existsSync(file)) return null;
  return ((readFileSync(file, 'utf8').match(/<desc[^>]*>([\s\S]*?)<\/desc>/) ?? [])[1] ?? '').trim();
}
// A figure is an SVG file in lessons/figures with a <title> (its short name) and a
// <desc> (what it shows, in words). The caption under it is the desc's opening sentence, or
// sentences until it reaches 40 characters; the whole desc stays the figure's description for
// screen readers (aria-describedby), with the title as its name, so it is read once.
function figureHtml(name) {
  const file = join(root, 'lessons', 'figures', `${name}.svg`);
  if (!existsSync(file)) return `<p><em>Figure ${escape(name)} is missing.</em></p>`;
  let svg = readFileSync(file, 'utf8').replace(/<\?xml[^>]*\?>\s*/, '');
  const desc = figureDesc(name);
  const sentences = desc.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? [desc];
  let caption = '';
  for (const x of sentences) { caption += (caption ? ' ' : '') + x.trim(); if (caption.length >= 40) break; }
  svg = svg.replace(/aria-labelledby="([\w-]+) ([\w-]+)"/, 'aria-labelledby="$1" aria-describedby="$2"');
  return `<figure>${svg}<figcaption>${caption}</figcaption></figure>`;
}

function practiceHtml(id, practice) {
  const items = practice[id];
  if (!items) return `<p><em>Practice item ${escape(id)} is missing.</em></p>`;
  const prompts = items.map((it, v) => `<div class="variant" data-variant="${v}"${v ? ' hidden' : ''}><p class="prompt">${inline(it.prompt)}</p>
<label>Your answer (${answerLabel(it.answer)}) <input name="answer" autocomplete="off"></label> <button type="button" class="commit">Commit answer</button>
<p class="feedback" aria-live="polite" tabindex="-1"></p></div>`).join('\n');
  const kind = practiceKind(id);
  return `<section class="practice" data-practice="${escape(id)}" data-variants="${items.length}"><h3 class="kind">${kind}</h3>${prompts}${items.length > 1 ? '<button type="button" class="next" hidden>Another question like this</button>' : ''}</section>`;
}

// Ids starting with p and a digit are predictions; the rest are practice.
export const practiceKind = id => /^p\d/.test(id) ? 'Predict, then commit' : 'Practice';

// ----- answers (same rules as the example course kit) -----
// The browser view and the terminal commands (node lab.mjs question and answer) both grade here.
export function answerFormat(expected) {
  if (typeof expected === 'boolean') return 'Answer yes or no.';
  if (typeof expected === 'number') return 'Answer with a number.';
  if (Array.isArray(expected)) return 'Answer with a list of numbers, such as 1, 2, 3.';
  return 'Answer with one word.';
}
export const answerLabel = e => typeof e === 'boolean' ? 'yes or no' : typeof e === 'number' ? 'a number' : Array.isArray(e) ? 'numbers separated by commas' : 'one word';
export function parseAnswer(text, expected) {
  // A minus sign may be typed as the typographic one the lessons print (U+2212) or as an en
  // dash. Before a digit either is a minus sign, so "\u20135" is never read as 5.
  const raw = String(text ?? '').trim().replace(/[\u2212\u2013]\s*(?=[\d.])/g, '-');
  const problem = () => ({ ok: false, hint: `That answer could not be read. ${answerFormat(expected)} Nothing was recorded; correct it and commit again.` });
  if (!raw) return problem();
  // A word may come wrapped in punctuation, brackets, quotes or backticks: "A.", "(a)", "`ArrowLeft`".
  // A sign in front of a digit stays, so a number typed where a word is the key is still read as typed.
  const word = raw.replace(/^[^\p{L}\p{N}_]*?(?=[-+]?\.?\d|[\p{L}_])/u, '').replace(/[^\p{L}\p{N}_]+$/u, '').toLowerCase();
  if (typeof expected === 'boolean') {
    if (word === 'yes' || word === 'true') return { ok: true, value: true };
    if (word === 'no' || word === 'false') return { ok: true, value: false };
    return problem();
  }
  const numbers = /[-+]?(\d+(\.\d*)?|\.\d+)(e[-+]?\d+)?/gi;
  if (typeof expected === 'number') {
    // Words around the number are fine as long as there is exactly one number: "word 3", "30 paces".
    // Commas that group thousands are dropped first, so 1,973,696 is one number.
    const found = raw.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(numbers) ?? [];
    return found.length === 1 ? { ok: true, value: Number(found[0]) } : problem();
  }
  if (Array.isArray(expected)) {
    const parts = raw.match(numbers) ?? [];
    return parts.length ? { ok: true, value: parts.map(Number) } : problem();
  }
  return word && !/\s/.test(word) ? { ok: true, value: word } : problem();
}
const sameAnswer = (a, b) => JSON.stringify(typeof b === 'string' ? String(a).toLowerCase() : a) === JSON.stringify(typeof b === 'string' ? b.toLowerCase() : b);
// A more precise answer counts when it rounds to the key at the key's own precision, so 0.8333
// answers 0.83. A whole-number key needs the whole number itself, so 101.5 does not answer 102,
// unless the item is marked round: true (a question that asks for a rounded value), and then
// 656.06 answers 656. Rounding is tried only after the exact key and the listed wrong answers.
// The key's precision is its last written decimal place, exponent included (5.96046448e-8 is
// written to the 16th place), and the only slack beyond half a unit there is a millionth of it,
// for binary rounding, so a less precise answer such as 6e-8 or 0.0166666667 never counts.
const places = (n) => { const [m, e] = String(n).toLowerCase().split('e'); return Math.max(0, (m.split('.')[1] ?? '').length - Number(e ?? 0)); };
const closeTo = (a, key, round) => { if (typeof a !== 'number' || typeof key !== 'number') return false; if (Number.isInteger(key) && !round) return a === key; const tol = 0.5 * 10 ** -places(key); return Math.abs(a - key) <= tol * (1 + 1e-6); };
const roundsTo = (a, b, round) => (typeof b === 'number' ? closeTo(a, b, round) : Array.isArray(b) && Array.isArray(a) && a.length === b.length && b.every((x, i) => closeTo(a[i], x, round)));

// Whether the section a miss points to goes on in text that opens only after item id: the
// item's own gate falls inside that section, or before it. Re-reading such a section before
// the item's questions are answered shows nothing new, so the pointer says when it opens.
const sectionCache = new Map();
export function explainedAfterGate(id, objective, section) {
  const key = `${id}|${objective}|${section}`;
  if (sectionCache.has(key)) return sectionCache.get(key);
  let after = false;
  const file = lessonFile(objective);
  if (file && existsSync(file)) {
    const lines = readFileSync(file, 'utf8').split('\n');
    let fence = false, start = -1, end = lines.length, gate = -1;
    lines.forEach((line, n) => {
      if (line.startsWith('```')) fence = !fence;
      if (!fence && line.startsWith('## ')) { if (line.slice(3).trim() === section) start = n; else if (start >= 0 && n > start && end === lines.length) end = n; }
      if (line.trim() === `{{gate:${id}}}`) gate = n;
    });
    after = gate >= 0 && start >= 0 && gate < end;
  }
  sectionCache.set(key, after);
  return after;
}

export function grade(practice, id, variant, text) {
  const item = practice[id]?.[variant];
  if (!item) return { ok: false, hint: 'Unknown practice item.' };
  const parsed = parseAnswer(text, item.answer);
  if (!parsed.ok) return parsed;
  // anyOrder: a list answer where the order carries no meaning.
  const inOrder = (v) => (item.anyOrder && Array.isArray(v) ? [...v].sort((a, b) => a - b) : v);
  const exact = sameAnswer(inOrder(parsed.value), inOrder(item.answer));
  const wrong = exact ? null : (item.wrong ?? []).find(w => sameAnswer(inOrder(parsed.value), inOrder(w.answer)));
  const correct = exact || (!wrong && roundsTo(inOrder(parsed.value), inOrder(item.answer), item.round === true));
  const shown = Array.isArray(item.answer) ? item.answer.join(', ') : typeof item.answer === 'boolean' ? (item.answer ? 'yes' : 'no') : String(item.answer);
  // Feedback that opens by stating the answer would say it twice.
  const why = (wrong ? wrong.feedback : item.feedback).replace(new RegExp(`^${shown.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.\\s+`), '');
  // The page sets the verdict apart from the reason, and links the section a miss points to.
  const verdict = correct ? 'Right.' : `Not quite: the answer is ${shown}.`;
  // The page and the terminal show an item's questions in order, so another one comes next
  // only before the last. A committed answer is never replaced, so there is no second try.
  const another = variant < (practice[id]?.length ?? 1) - 1;
  const opensAfter = Boolean(item.section) && explainedAfterGate(id, item.objective, item.section);
  const pointer = !correct && item.section ? { text: `lesson ${item.objective}, under "${item.section}"`, href: `/lesson/${item.objective}#${slug(item.section)}`, section: item.section, objective: item.objective, opensAfter, opensNow: opensAfter && !another } : null;
  const when = !pointer?.opensAfter ? '' : another ? ', in the text that opens once every question of this item has an answer' : ', in the text this answer opens';
  return {
    ok: true, correct, verdict, pointer,
    text: correct ? `${verdict} ${item.feedback}` : `${verdict} ${why}${pointer ? ` This is taught in ${pointer.text}${when}.` : ''}${another ? ' The next question of this item is on the same idea.' : ''}`,
  };
}

// Light only: the page declares a light colour scheme and has no dark styles, so it stays
// light when the system asks for dark. Prose is held to a reading width; code blocks may
// run wider than the column where the window has room, and scroll sideways where it has not.
const CSS = `:root{color-scheme:only light;--bg:#fff;--ink:#1b1f24;--muted:#57606a;--line:#d0d7de;--accent:#254edb;--accent-soft:#eef2ff;--soft:#f6f8fa;--surface:#f8fafc;--emerald:#116329;--emerald-bg:#eaf7ee;--crimson:#b42318;--crimson-bg:#fef2f2;--amber:#9a6700;--amber-bg:#fff8e1}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,-apple-system,sans-serif;margin:0}
.topbar{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.96);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.topbar-in{max-width:68rem;margin:0 auto;padding:.65rem 16px;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1.25rem}
.brand{font-weight:700;color:var(--ink);text-decoration:none;letter-spacing:-.01em}
.topbar nav{display:flex;flex-wrap:wrap;gap:.35rem 1rem;align-items:center}
.topbar nav a{color:var(--muted);text-decoration:none;font-size:.95rem;font-weight:500;padding:.2rem .45rem;border-radius:6px}
.topbar nav a:hover,.topbar nav a[aria-current="page"]{color:var(--accent);background:var(--accent-soft)}
.badge{margin-left:auto;font-size:.82rem;font-weight:600;color:var(--muted);background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:.18rem .65rem;font-variant-numeric:tabular-nums}
main{max-width:48rem;margin:0 auto;padding:1.5rem 16px 4rem}
main.hud-main{max-width:68rem}
main:not(.hud-main) :is(p,ul,ol,h1,h2,h3,h4,figcaption){max-width:38rem}
h1,h2,h3{line-height:1.25;letter-spacing:-.01em}
a{color:var(--accent)}
.code-example pre{width:auto;min-width:0}
code{background:var(--soft);padding:0 .28em;border-radius:4px;font-size:.9em;overflow-wrap:anywhere}
pre{box-sizing:border-box;width:max-content;min-width:100%;max-width:calc(100% + (100vw - 100%) / 2 - 32px);padding:.75rem;overflow-x:auto;border:1px solid var(--line);border-radius:8px;line-height:1.45;font-size:.9rem;background:linear-gradient(to right,var(--soft) 30%,rgba(246,248,250,0)) left/40px 100% no-repeat local,linear-gradient(to left,var(--soft) 30%,rgba(246,248,250,0)) right/40px 100% no-repeat local,radial-gradient(farthest-side at 0 50%,rgba(0,0,0,.16),transparent) left/12px 100% no-repeat scroll,radial-gradient(farthest-side at 100% 50%,rgba(0,0,0,.16),transparent) right/12px 100% no-repeat scroll,var(--soft)}
pre code{background:none;padding:0;font-size:1em}
.scroll-cue{margin:-.9rem 0 1rem;font-size:.8rem;color:var(--muted)}
@media (max-width:480px){pre{font-size:.72rem;padding:.5rem}}
.practice{border:1px solid var(--line);border-radius:10px;padding:.9rem 1.05rem;margin:1.35rem 0;background:var(--surface)}
.practice .kind{margin:0 0 .35rem;color:var(--accent);font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.variant+.variant{border-top:1px solid var(--line);margin-top:.85rem;padding-top:.65rem}
figure{margin:1.35rem 0;border:1px solid var(--line);border-radius:10px;padding:.75rem;background:var(--bg)}
figure.code-example{padding:0}
figure svg{width:100%;height:auto;display:block}
figcaption{color:var(--muted);font-size:.9rem;margin-top:.5rem}
input,button,select{font:inherit}
input{padding:.28rem .5rem;border:1px solid var(--line);border-radius:6px;max-width:100%;background:#fff;color:var(--ink)}
input:disabled{color:var(--ink);-webkit-text-fill-color:var(--ink);opacity:1;background:var(--soft);border:1px solid var(--line)}
button,.btn-link{display:inline-flex;align-items:center;justify-content:center;gap:.35rem;padding:.38rem .85rem;border:1px solid var(--line);border-radius:7px;background:#fff;color:var(--ink);cursor:pointer;text-decoration:none;font-weight:600;font-size:.92rem;min-height:38px}
button:hover:not(:disabled),.btn-link:hover{background:var(--soft);border-color:#94a3b8}
button:disabled{opacity:.48;cursor:default}
button.primary,.btn-link.primary{background:var(--accent);border-color:var(--accent);color:#fff}
button.primary:hover:not(:disabled),.btn-link.primary:hover{background:#1d40b8;border-color:#1d40b8}
button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.feedback{color:var(--muted);margin:.5rem 0 0}.feedback:empty{margin:0}
.verdict{color:var(--ink);font-weight:700}.gate-note{color:var(--muted);font-style:italic}
.after{margin-top:2rem;padding-top:1rem;border-top:1px solid var(--line);font-weight:600}
.hero-card{border:1px solid var(--line);border-radius:12px;padding:1.1rem 1.25rem;background:var(--surface);margin:1.25rem 0 1.75rem}
.hero-actions{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-top:.85rem}
.section-head{margin:2rem 0 .75rem;font-size:1.2rem}
.card-grid{list-style:none;padding:0;margin:0 0 1.5rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:.75rem;max-width:none !important}
.card-item{border:1px solid var(--line);border-radius:10px;padding:.85rem 1rem;background:#fff;display:flex;flex-direction:column;gap:.3rem}
.card-item a{font-weight:700;text-decoration:none;font-size:1rem}
.card-item a:hover{text-decoration:underline}
.card-meta{font-size:.82rem;color:var(--muted);font-family:ui-monospace,Menlo,monospace}
.card-desc{font-size:.9rem;color:var(--muted);margin:0;line-height:1.45}
.ladder{list-style:none;padding:0;margin:0;display:grid;gap:.5rem;max-width:none !important}
.ladder li{display:grid;grid-template-columns:auto 1fr auto;gap:.25rem .85rem;align-items:baseline;border:1px solid var(--line);border-radius:9px;padding:.65rem .9rem;background:#fff}
.ladder .lvl{font-weight:700;font-family:ui-monospace,Menlo,monospace;color:var(--accent);font-size:.9rem}
.ladder .lvl-meta{font-size:.82rem;color:var(--muted);font-family:ui-monospace,Menlo,monospace;white-space:nowrap}
.ladder .lvl-about{grid-column:2 / -1;font-size:.9rem;color:var(--muted)}
@media (max-width:600px){.ladder li{grid-template-columns:auto 1fr}.ladder .lvl-meta{grid-column:2}}
/* Live HUD Inspector */
.hud-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:.75rem;margin-bottom:1rem}
.hud-head h1{margin:0;font-size:1.5rem}
.hud-head p{margin:.2rem 0 0;color:var(--muted);font-size:.95rem;max-width:44rem}
.hud-modes,.hud-controls{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;margin:.65rem 0}
.hud-status{font:600 .95rem/1.4 ui-monospace,Menlo,monospace;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:.55rem .85rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5rem;margin:.65rem 0}
.hud-pill{display:inline-flex;align-items:center;padding:.12rem .55rem;border-radius:999px;font-size:.8rem;font-weight:700;border:1px solid var(--line);background:#fff}
.hud-pill.hit{color:var(--emerald);background:var(--emerald-bg);border-color:#a7d7b8}
.hud-pill.miss{color:var(--crimson);background:var(--crimson-bg);border-color:#f5c2c0}
.hud-pill.warn{color:var(--amber);background:var(--amber-bg);border-color:#f3d280}
.hud-canvas{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:10px;background:#e8f1fb}
.hud-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:1rem;margin-top:1rem}
@media (max-width:880px){.hud-grid{grid-template-columns:1fr}}
.hud-panel{border:1px solid var(--line);border-radius:10px;padding:.9rem 1rem;background:#fff;min-width:0}
.hud-panel h2{margin:0 0 .5rem;font-size:1.05rem}
.hud-sub{margin:0 0 .65rem;color:var(--muted);font-size:.86rem}
.mem-list{display:grid;gap:.4rem}
.mem-row{display:grid;grid-template-columns:3.2rem 1fr auto;gap:.35rem .65rem;align-items:center;padding:.45rem .6rem;border:1px solid var(--line);border-radius:7px;background:var(--surface);font-family:ui-monospace,Menlo,monospace;font-size:.8rem}
.mem-row.changed{background:var(--emerald-bg);border-color:#8fd1a6}
.mem-row.relocated{background:var(--amber-bg);border-color:#eab308}
.mem-off{font-weight:700;color:var(--accent)}
.mem-bytes{color:var(--ink);overflow-wrap:anywhere}
.mem-views{color:var(--muted);text-align:right}
.mem-tag{grid-column:1 / -1;font-family:system-ui,sans-serif;font-size:.8rem;color:var(--muted);display:flex;justify-content:space-between;gap:.5rem}
@media (max-width:480px){.mem-row{grid-template-columns:2.8rem 1fr}.mem-views{grid-column:2;text-align:left}}
.lift-box{font-family:ui-monospace,Menlo,monospace;font-size:.82rem;line-height:1.55;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:.65rem .8rem;overflow-x:auto}
.lift-step{padding:.25rem 0;border-bottom:1px dashed var(--line)}.lift-step:last-child{border-bottom:0}
.lift-k{color:var(--accent);font-weight:700}.lift-v{color:var(--emerald);font-weight:700}`;

// A code block that is wider than its box scrolls sideways, takes keyboard focus and says so
// in a line under it. All three are taken back when the block fits again after a resize.
const WIDE = '<script>function markWide(root){for(const p of root.querySelectorAll("pre")){if(p.closest(".code-example"))continue;const over=p.scrollWidth>p.clientWidth+2,n=p.nextElementSibling,cue=n&&n.classList.contains("scroll-cue")?n:null;if(over){p.tabIndex=0;p.setAttribute("role","region");p.setAttribute("aria-label","Code, scrolls sideways");if(!cue){const c=document.createElement("p");c.className="scroll-cue";c.textContent="This block is wider than the column: scroll it sideways.";p.after(c)}}else{if(document.activeElement!==p)p.removeAttribute("tabindex");p.removeAttribute("role");p.removeAttribute("aria-label");if(cue)cue.remove()}}}addEventListener("load",()=>markWide(document));addEventListener("resize",()=>markWide(document));</script>';
function page(title, body, script = '', { active = '', badge = 'Offline Lab', wide = false } = {}) {
  const nav = [['/', 'Course'], ['/hud', 'Live HUD'], ['/api', 'API']]
    .map(([href, label]) => `<a href="${href}"${active === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><title>${escape(title)}</title><style>${CSS}\n${CODE_CSS}</style></head><body><header class="topbar"><div class="topbar-in"><a class="brand" href="/">Sightline</a><nav aria-label="Course">${nav}</nav><span class="badge" id="topbar-badge">${escape(badge)}</span></div></header><main${wide ? ' class="hud-main"' : ''}>${body}</main>${WIDE}${script}</body></html>`;
}

// The lesson page's script. A committed answer is kept in this browser's storage with the
// reply it got, so a reload shows it again and reopens the gates it opened.
const CLIENT = `<script type="module">
const key='sightline-practice';let store={};try{store=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(store));return true}catch{return false}};
const lesson=document.body.dataset.lesson,gates=JSON.parse(document.body.dataset.gates||'[]');let next=1,first=true;
function updateBadge(){const b=document.getElementById('topbar-badge');if(!b)return;const n=document.querySelectorAll('.practice .variant input:disabled').length;const t=document.querySelectorAll('.practice .variant').length;b.textContent='Lesson '+lesson+' · '+n+'/'+t+' answered';}
// The verdict is set in bold with a mark before it; the section a miss points to is a link.
function say(fb,r){const head=r.verdict||(r.text.match(/^(Right[.]|Not quite:)/)||[''])[0],rest=r.text.slice(head.length);
 const b=document.createElement('strong');b.className='verdict';b.textContent=(r.correct?'✓ ':'✗ ')+head;fb.replaceChildren(b);
 const at=r.pointer?rest.indexOf(r.pointer.text):-1;if(at<0){fb.append(rest);return}
 const a=document.createElement('a');a.href=r.pointer.href;a.textContent=r.pointer.text;fb.append(rest.slice(0,at),a,rest.slice(at+r.pointer.text.length));}
function wire(scope){for(const sec of scope.querySelectorAll('.practice')){const id=sec.dataset.practice,nx=sec.querySelector('.next'),vs=[...sec.querySelectorAll('.variant')],gated=gates.includes(id);
 // Another question is offered only while one is left and every question shown has its answer.
 // A prediction that a gate waits on shows its questions one after another instead, and the
 // gate opens only once every one has an answer, so no question is asked below text that answers it.
 const answered=()=>vs.every(x=>x.hidden||x.querySelector('input').disabled);
 const offer=()=>{if(gated){const v=vs.find(x=>x.hidden);if(v&&answered())v.hidden=false;if(nx)nx.hidden=true;return}if(nx)nx.hidden=!(vs.some(x=>x.hidden)&&answered())};
 for(const v of vs){const btn=v.querySelector('.commit'),inp=v.querySelector('input'),fb=v.querySelector('.feedback'),k=id+':'+v.dataset.variant;let busy=false;
  const lock=()=>{inp.disabled=true;btn.disabled=true};
  const commit=async()=>{if(busy||btn.disabled)return;busy=true;let r;try{r=await fetch('/practice/'+id+'/'+v.dataset.variant,{method:'POST',body:inp.value}).then(r=>r.json())}catch{r={ok:false,hint:'The course server did not answer. Check that it is still running, then commit again.'}}busy=false;
   if(!r.ok){fb.textContent=r.hint;return;}
   // An answer counts as committed only once it is saved; one that cannot be saved stays editable.
   const before=store[k];store[k]={answer:inp.value,text:r.text,correct:r.correct,verdict:r.verdict,pointer:r.pointer};
   if(!save()){if(before===undefined)delete store[k];else store[k]=before;fb.textContent='This browser could not save your answer, so it is not committed. Allow this page to store data (or free some space), then commit again. Answers saved earlier are kept.';return;}
   lock();say(fb,r);fb.focus();offer();openGates();updateBadge();};
  btn.onclick=commit;inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();commit()}};
  const done=store[k];if(done){inp.value=done.answer;lock();say(fb,done);v.hidden=false;}}
 offer();
 if(nx)nx.onclick=()=>{const v=vs.find(x=>x.hidden);if(v){v.hidden=false;v.querySelector('input').focus();}offer();};}}
const committed=id=>{const sec=document.querySelector('.practice[data-practice="'+id+'"]'),n=sec?+sec.dataset.variants:1;for(let v=0;v<n;v++)if(!store[id+':'+v])return false;return true};
async function openGates(){const gates=JSON.parse(document.body.dataset.gates);
 while(next<=gates.length&&committed(gates[next-1])){const html=await fetch('/lesson/'+lesson+'/part/'+next).then(r=>r.text());
  const div=document.createElement('div');div.innerHTML=html;document.getElementById('note')?.remove();document.getElementById('lesson').append(div);wire(div);if(window.markWide)markWide(div);next++;}
 if(next<=gates.length&&!document.getElementById('note')){const p=document.createElement('p');p.id='note';p.className='gate-note';p.textContent='Commit an answer to each question above to continue the lesson.';document.getElementById('lesson').append(p);}
 // The link onward appears once the whole lesson is open.
 if(next>gates.length)document.getElementById('after').hidden=false;
 updateBadge();
 // A link from another page to a section lands on it once the parts before it are open.
 if(first){first=false;if(location.hash.length>1)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();}}
wire(document);openGates();
</script>`;

const HUD_BODY = `
<div class="hud-head">
  <div>
    <h1>Sightline Live HUD Inspector</h1>
    <p>Inspect Lob's exact linear memory, watch pointers relocate and XOR keys scramble values across rounds, and compare naive memory fitting against lifted WebAssembly expressions and the moving-flag slice.</p>
  </div>
</div>
<div class="hud-modes" role="group" aria-label="Defence mode">
  <button type="button" class="hud-mode" data-mode="l1" aria-pressed="false">Level 1 · Plain memory</button>
  <button type="button" class="hud-mode" data-mode="l2" aria-pressed="false">Level 2 · Bullseye</button>
  <button type="button" class="hud-mode" data-mode="l3" aria-pressed="false">Level 3 · Moving pointer</button>
  <button type="button" class="hud-mode" data-mode="l4" aria-pressed="true">Level 4 · XOR scrambled</button>
  <button type="button" class="hud-mode" data-mode="l6" aria-pressed="false">Level 6 · Moving flag + Slice</button>
</div>
<div class="hud-controls">
  <button type="button" id="h-ang-dn">Angle -1°</button>
  <button type="button" id="h-ang-up">Angle +1°</button>
  <button type="button" id="h-pow-dn">Power -1</button>
  <button type="button" id="h-pow-up">Power +1</button>
  <button type="button" class="primary" id="h-fire">Fire Shell</button>
  <button type="button" id="h-round">New Round</button>
  <span class="hud-pill" id="h-aim-wrap">Aimbot Lock:
    <button type="button" class="aim-btn" data-aim="off" aria-pressed="true">Off</button>
    <button type="button" class="aim-btn" data-aim="mem" aria-pressed="false">Memory Fit</button>
    <button type="button" class="aim-btn" data-aim="lift" aria-pressed="false">Lifted WASM + Slice Lead</button>
  </span>
</div>
<div class="hud-status">
  <span id="h-line">ANGLE 46  POWER 60  WIND +2.5  SCORE 0/0</span>
  <span class="hud-pill" id="h-verdict">ROUND 1 · ±12 paces</span>
</div>
<canvas id="h-cv" class="hud-canvas" width="960" height="420" role="img" aria-label="Artillery field showing the cannon, predicted trajectories, moving flag lead markers, and shell flight."></canvas>
<div class="hud-grid">
  <section class="hud-panel" aria-labelledby="mem-h">
    <h2 id="mem-h">Live 4-Byte Memory Diff Strip</h2>
    <p class="hud-sub" id="h-mem-sub"></p>
    <div class="mem-list" id="h-mem"></div>
  </section>
  <section class="hud-panel" aria-labelledby="lift-h">
    <h2 id="lift-h">Lifted WebAssembly Expression HUD</h2>
    <p class="hud-sub" id="h-lift-sub"></p>
    <div class="lift-box" id="h-lift"></div>
  </section>
</div>`;

const HUD_SCRIPT = `<script type="module">
const MODES={
 l1:{label:'Level 1 · Plain memory',radius:12,movingPtr:false,scrambled:false,movingFlag:false},
 l2:{label:'Level 2 · Bullseye',radius:3,movingPtr:false,scrambled:false,movingFlag:false},
 l3:{label:'Level 3 · Moving state pointer',radius:12,movingPtr:true,scrambled:false,movingFlag:false},
 l4:{label:'Level 4 · XOR-scrambled state',radius:12,movingPtr:true,scrambled:true,movingFlag:false},
 l6:{label:'Level 6 · Moving flag + Slice Lead',radius:12,movingPtr:true,scrambled:true,movingFlag:true},
};
const C={X0:80,MUZ:18,BAR:22,G:300,SPP:6,WA:12,DT:Math.fround(1/60),FMIN:420,FMAX:900,BASE:0x10200,SLOTS:120};
const f32=Math.fround,buf=new ArrayBuffer(4),dv=new DataView(buf),u8=new Uint8Array(buf);
const fToU=v=>{dv.setFloat32(0,f32(v),true);return dv.getUint32(0,true)};
const uToF=u=>{dv.setUint32(0,u>>>0,true);return dv.getFloat32(0,true)};
const uToI=u=>{dv.setUint32(0,u>>>0,true);return dv.getInt32(0,true)};
const hex8=u=>'0x'+(u>>>0).toString(16).toUpperCase().padStart(8,'0');
const leBytes=u=>{dv.setUint32(0,u>>>0,true);return [...u8].map(b=>b.toString(16).toUpperCase().padStart(2,'0')).join(' ')};
const fmtF=v=>{if(!Number.isFinite(v))return String(v);if(Math.abs(v)>0&&(Math.abs(v)<1e-3||Math.abs(v)>=1e6))return v.toExponential(2);return Number(v.toFixed(2)).toString()};
const xorshift=x=>{x=x>>>0;x^=(x<<13)>>>0;x^=x>>>17;x^=(x<<5)>>>0;return x>>>0};
const rndf=rng=>(rng>>>8)/16777216;

let modeKey='l4',aimMode='off',S=null,prevSnap=null,changed=new Set(),ptrChanged=false,stalePtr=0,memNote='';
let anim=null,aimQueue=null;

function makeRound(prev,keepStats=true){
 const m=MODES[modeKey];
 let rng=prev?xorshift(prev.rng):0x41a2b3c4;
 let ptr=C.BASE+0x840;
 if(m.movingPtr&&prev){const slot=rng%C.SLOTS;ptr=C.BASE+16*slot;if(ptr===prev.ptr)ptr=C.BASE+16*((slot+37)%C.SLOTS);}
 else if(!m.movingPtr)ptr=C.BASE+0x800;
 rng=xorshift(rng);
 const key=m.scrambled?((prev?((rng|1)>>>0):0xD506CFB5)>>>0):0;
 const angle=prev?prev.angle:46;
 const power=prev?prev.power:60;
 rng=xorshift(rng);
 const target=f32(prev?C.FMIN+rndf(rng)*(C.FMAX-C.FMIN):712);
 rng=xorshift(rng);
 const wind=f32(prev?(-5+rndf(rng)*10):2.5);
 rng=xorshift(rng);
 const flagV=m.movingFlag?f32((rndf(rng)*2-1)*140):0;
 rng=xorshift(rng);
 const flagTimer=m.movingFlag?(120+(rng%180)):0;
 return {
  ptr,key,rng,angle,power,wind,target,flagV,flagTimer,
  round:keepStats&&prev?prev.round+1:1,score:keepStats&&prev?prev.score:0,shots:keepStats&&prev?prev.shots:0,
  flying:false,px:0,py:0,vx:0,vy:0,trail:[],lastShot:null,firedTarget:target,msg:'',
 };
}

function encodeSlots(s){
 return {
  ptr:s.ptr,
  slots:[
   {off:'+0',name:'angle_raw',u:((fToU(s.angle)^s.key)>>>0),kind:'f32',truth:s.angle+'°'},
   {off:'+4',name:'power_raw',u:(((s.power|0)^s.key)>>>0),kind:'i32',truth:String(s.power)},
   {off:'+8',name:'wind_raw',u:((fToU(s.wind)^s.key)>>>0),kind:'f32',truth:(s.wind>=0?'+':'')+s.wind.toFixed(1)},
   {off:'+16',name:'target_raw',u:((fToU(s.target)^s.key)>>>0),kind:'f32',truth:s.target.toFixed(1)},
   {off:'+92',name:'key',u:(s.key>>>0),kind:'u32',truth:s.key?hex8(s.key):'0 (plain)'},
  ],
 };
}

function snapshotDiff(label){
 const cur=encodeSlots(S);
 changed=new Set();
 if(prevSnap){
  ptrChanged=cur.ptr!==prevSnap.ptr;
  cur.slots.forEach((sl,i)=>{if(sl.u!==prevSnap.slots[i].u)changed.add(sl.off);});
 }else{ptrChanged=false;}
 prevSnap=cur;
 memNote=label;
}

function stepFlagState(st){
 let rng=st.rng,tx=f32(st.target+f32(st.flagV*C.DT)),fv=st.flagV,tm=st.flagTimer;
 if(tx<C.FMIN){tx=C.FMIN;fv=f32(-fv);}
 if(tx>C.FMAX){tx=C.FMAX;fv=f32(-fv);}
 tm--;
 if(tm<=0){rng=xorshift(rng);fv=f32((rndf(rng)*2-1)*140);rng=xorshift(rng);tm=120+(rng%180);}
 return {target:tx,flagV:fv,flagTimer:tm,rng};
}

function simulateTrajectory(angle,power,wind,movingState=null){
 const rad=f32(angle*Math.PI/180),c=f32(Math.cos(rad)),sn=f32(Math.sin(rad)),v=f32(power*C.SPP);
 let px=f32(C.X0+C.BAR*c),py=f32(C.MUZ+C.BAR*sn),vx=f32(v*c),vy=f32(v*sn);
 const ax=f32(C.WA*wind),ay=f32(-C.G),pts=[[px,py]],flagPts=[];
 let ms=movingState?{...movingState}:null,frames=0,maxPy=py,impact=px;
 if(ms)flagPts.push(ms.target);
 while(frames<900){
  frames++;
  if(ms){ms=stepFlagState(ms);flagPts.push(ms.target);}
  const ny=f32(py+f32(vy*C.DT)+f32(0.5*ay*C.DT*C.DT));
  if(ny<=0){
   const A=f32(0.5*ay),B=vy,disc=f32(B*B-4*A*py);
   const t=f32((-B-Math.sqrt(Math.max(0,disc)))/(2*A));
   impact=f32(px+f32(vx*t)+f32(0.5*ax*t*t));
   pts.push([impact,0]);
   break;
  }
  px=f32(px+f32(vx*C.DT)+f32(0.5*ax*C.DT*C.DT));
  py=ny;if(py>maxPy)maxPy=py;
  vx=f32(vx+f32(ax*C.DT));vy=f32(vy+f32(ay*C.DT));
  pts.push([px,py]);
 }
 return {pts,impact,frames,maxPy,endFlag:ms?ms.target:null,flagPts};
}

function solveAim(useLifted){
 const m=MODES[modeKey];
 if(!useLifted){
  if(m.scrambled)return {ok:false,reason:'Float scan found 0 matches: XOR scrambles every bit'};
  if(m.movingPtr&&S.ptr!==stalePtr)return {ok:true,angle:45,power:52,impact:simulateTrajectory(45,52,S.wind).impact,stale:true,reason:'Pointer *0x13120 moved to '+hex8(S.ptr)+'; static fit read stale slot '+hex8(stalePtr)};
 }
 let best=null;
 const baseFlag=m.movingFlag?{target:S.target,flagV:S.flagV,flagTimer:S.flagTimer,rng:S.rng}:null;
 for(let a=15;a<=78;a++){
  for(let p=25;p<=100;p++){
   const sim=simulateTrajectory(a,p,S.wind,useLifted?baseFlag:null);
   const want=useLifted&&sim.endFlag!==null?sim.endFlag:S.target;
   const err=Math.abs(sim.impact-want);
   if(!best||err<best.err)best={ok:true,angle:a,power:p,impact:sim.impact,want,err,sim};
  }
 }
 return best;
}

function fireNow(){
 if(S.flying)return;
 S.firedTarget=S.target;
 S.shots++;
 const m=MODES[modeKey];
 const sim=simulateTrajectory(S.angle,S.power,S.wind,m.movingFlag?{target:S.target,flagV:S.flagV,flagTimer:S.flagTimer,rng:S.rng}:null);
 S.flying=true;S.trail=[];
 let idx=0;
 const tick=()=>{
  if(!S.flying)return;
  const pt=sim.pts[Math.min(idx,sim.pts.length-1)];
  S.px=pt[0];S.py=pt[1];
  if(m.movingFlag&&idx<sim.flagPts.length)S.target=sim.flagPts[idx];
  if(idx%2===0)S.trail.push(pt);
  idx++;
  if(idx>=sim.pts.length){
   S.flying=false;
   const d=sim.impact-S.target,hit=Math.abs(d)<=m.radius;
   if(hit)S.score++;
   S.lastShot={impact:sim.impact,was:S.firedTarget,flag:S.target,hit,diff:d,pts:sim.pts,maxPy:sim.maxPy};
   S.msg=hit?'HIT!':(d<0?'SHORT BY '+Math.round(Math.abs(d)):'LONG BY '+Math.round(Math.abs(d)));
   snapshotDiff('Shell landed ('+S.msg+')');
   render();
   return;
  }
  render();
  anim=requestAnimationFrame(tick);
 };
 anim=requestAnimationFrame(tick);
}

function triggerAimbot(){
 clearTimeout(aimQueue);
 if(aimMode==='off'||S.flying){render();return;}
 const sol=solveAim(aimMode==='lift');
 if(!sol.ok){render();return;}
 const stepAim=()=>{
  if(S.flying||aimMode==='off')return;
  if(S.angle<sol.angle){S.angle++;snapshotDiff('Aimbot raised angle');render();aimQueue=setTimeout(stepAim,45);return;}
  if(S.angle>sol.angle){S.angle--;snapshotDiff('Aimbot lowered angle');render();aimQueue=setTimeout(stepAim,45);return;}
  if(S.power<sol.power){S.power++;snapshotDiff('Aimbot raised power');render();aimQueue=setTimeout(stepAim,45);return;}
  if(S.power>sol.power){S.power--;snapshotDiff('Aimbot lowered power');render();aimQueue=setTimeout(stepAim,45);return;}
  fireNow();
 };
 aimQueue=setTimeout(stepAim,120);
}

function renderCanvas(){
 const cv=document.getElementById('h-cv'),g=cv.getContext('2d'),W=960,H=420,G=356;
 const m=MODES[modeKey];
 const predLifted=simulateTrajectory(S.angle,S.power,S.wind,m.movingFlag?{target:S.target,flagV:S.flagV,flagTimer:S.flagTimer,rng:S.rng}:null);
 const sol=aimMode==='off'?null:solveAim(aimMode==='lift');
 const maxPy=Math.max(220,predLifted.maxPy,S.lastShot?S.lastShot.maxPy:0,sol&&sol.sim?sol.sim.maxPy:0);
 const yScale=Math.min(1,(G-28)/maxPy);
 const toY=py=>G-py*yScale;

 g.clearRect(0,0,W,H);
 g.fillStyle='#e8f1fb';g.fillRect(0,0,W,G);
 g.fillStyle='#efe7d4';g.fillRect(0,G,W,H-G);
 g.strokeStyle='#cbd5e1';g.lineWidth=1;
 for(let x=100;x<=900;x+=100){
  g.beginPath();g.moveTo(x,G);g.lineTo(x,G+7);g.stroke();
  g.fillStyle='#64748b';g.font='600 12px ui-monospace,Menlo,monospace';g.textAlign='center';
  g.fillText(String(x),x,G+22);
 }
 // Wind badge
 g.fillStyle='#ffffff';g.strokeStyle='#d0d7de';g.lineWidth=1;
 g.fillRect(16,14,228,34);g.strokeRect(16,14,228,34);
 g.fillStyle='#1b1f24';g.font='600 13px ui-monospace,Menlo,monospace';g.textAlign='left';
 g.fillText('WIND '+(S.wind>=0?'+':'')+S.wind.toFixed(1)+' · '+m.label.split('·')[0].trim(),26,36);

 // Radius bracket around current flag
 const tx=S.target;
 g.fillStyle='rgba(17,99,41,.14)';g.fillRect(tx-m.radius,G-5,m.radius*2,10);

 // Predicted path (current barrel or lifted solve)
 g.save();g.strokeStyle=aimMode==='mem'?'#64748b':'#254edb';g.lineWidth=2;g.setLineDash(aimMode==='mem'?[6,5]:[4,4]);
 g.beginPath();predLifted.pts.forEach(([x,y],i)=>{if(i===0)g.moveTo(x,toY(y));else g.lineTo(x,toY(y));});g.stroke();
 g.restore();
 g.fillStyle=aimMode==='mem'?'#64748b':'#254edb';
 g.beginPath();g.arc(predLifted.impact,G,5,0,Math.PI*2);g.fill();

 // Moving flag lead markers
 if(m.movingFlag){
  const firedX=S.flying?S.firedTarget:S.target;
  const landX=S.flying?(S.lastShot?S.lastShot.flag:predLifted.endFlag):predLifted.endFlag;
  if(landX!==null){
   g.save();g.strokeStyle='#64748b';g.lineWidth=1.5;g.setLineDash([5,4]);
   g.strokeRect(firedX+1,G-46,18,11);g.beginPath();g.moveTo(firedX,G-46);g.lineTo(firedX,G);g.stroke();
   g.setLineDash([]);g.strokeStyle='#116329';g.strokeRect(landX+1,G-46,18,11);g.beginPath();g.moveTo(landX,G-46);g.lineTo(landX,G);g.stroke();
   if(Math.abs(landX-firedX)>24){
    const d=Math.sign(landX-firedX);g.strokeStyle='#254edb';g.fillStyle='#254edb';g.lineWidth=2;
    g.beginPath();g.moveTo(firedX+d*4,G-58);g.lineTo(landX-d*10,G-58);g.stroke();
    g.beginPath();g.moveTo(landX-d*2,G-58);g.lineTo(landX-d*12,G-63);g.lineTo(landX-d*12,G-53);g.closePath();g.fill();
   }
   g.fillStyle='#1b1f24';g.font='600 12px system-ui,sans-serif';g.textAlign='center';
   g.fillText('fired',firedX,G-54);g.fillText('landing',landX,G-70);
   g.restore();
  }
 }

 // Last shot trail & mark
 if(S.lastShot&&!S.flying){
  g.fillStyle=S.lastShot.hit?'#116329':'#b42318';
  g.beginPath();g.arc(S.lastShot.impact,G,7,0,Math.PI*2);g.fill();
  g.font='700 13px system-ui,sans-serif';g.textAlign='center';
  g.fillText(S.lastShot.hit?'HIT':'MISS',S.lastShot.impact,G+38);
 }

 // Live flag
 g.fillStyle='#334155';g.fillRect(tx-1,G-48,2,48);
 g.fillStyle='#dc2626';g.fillRect(tx+1,G-48,20,13);

 // Cannon
 const rad=S.angle*Math.PI/180;
 g.strokeStyle='#334155';g.lineWidth=7;g.lineCap='round';
 g.beginPath();g.moveTo(C.X0,G-18);g.lineTo(C.X0+28*Math.cos(rad),G-18-28*Math.sin(rad));g.stroke();
 g.fillStyle='#475569';g.beginPath();g.arc(C.X0,G-10,12,0,Math.PI*2);g.fill();

 // Shell in air
 if(S.flying){
  g.fillStyle='rgba(37,78,219,.45)';
  for(const [x,y] of S.trail)g.fillRect(x-2,toY(y)-2,4,4);
  g.fillStyle='#0f172a';g.beginPath();g.arc(S.px,toY(S.py),5,0,Math.PI*2);g.fill();
 }
}

function render(){
 const m=MODES[modeKey];
 document.getElementById('h-line').textContent='ANGLE '+S.angle+'  POWER '+S.power+'  WIND '+(S.wind>=0?'+':'')+S.wind.toFixed(1)+'  SCORE '+S.score+'/'+S.shots;
 const vp=document.getElementById('h-verdict');
 vp.className='hud-pill '+(S.msg.startsWith('HIT')?'hit':S.msg?'miss':'');
 vp.textContent=(S.msg?S.msg+' · ':'')+'ROUND '+S.round+' · ±'+m.radius+' paces';

 // Memory Diff Strip
 const enc=encodeSlots(S);
 const naiveMsg=m.scrambled
  ?'Naive float scanner at *0x13120 reads '+fmtF(uToF(enc.slots[0].u))+' (0 matches for +1.0 on ArrowRight).'
  :m.movingPtr&&ptrChanged
  ?'Pointer *0x13120 relocated to '+hex8(enc.ptr)+' on New Round.'
  :'Plain values at '+hex8(enc.ptr)+' match the status line directly.';
 document.getElementById('h-mem-sub').textContent='Pointer *0x13120 -> '+hex8(enc.ptr)+' ('+memNote+'). '+naiveMsg;
 const memEl=document.getElementById('h-mem');
 memEl.replaceChildren();
 const ptrRow=document.createElement('div');ptrRow.className='mem-row'+(ptrChanged?' relocated':'');
 ptrRow.innerHTML='<span class="mem-off">*0x13120</span><span class="mem-bytes">'+hex8(enc.ptr)+' ('+leBytes(enc.ptr)+')</span><span class="mem-views">struct base</span>';
 memEl.append(ptrRow);
 for(const sl of enc.slots){
  const row=document.createElement('div');row.className='mem-row'+(changed.has(sl.off)?' changed':'');
  const fStr=fmtF(uToF(sl.u)),iStr=String(uToI(sl.u));
  row.innerHTML='<span class="mem-off">'+sl.off+'</span><span class="mem-bytes">'+hex8(sl.u)+' · '+leBytes(sl.u)+'</span><span class="mem-views">f32 '+fStr+' · i32 '+iStr+'</span><div class="mem-tag"><span>'+sl.name+'</span><span>truth: '+sl.truth+'</span></div>';
  memEl.append(row);
 }

 // Lifted WASM Expression HUD
 const sol=aimMode==='off'?null:solveAim(aimMode==='lift');
 document.getElementById('h-lift-sub').textContent=aimMode==='mem'&&sol&&!sol.ok
  ?sol.reason
  :aimMode==='mem'&&sol&&sol.stale
  ?sol.reason
  :m.movingFlag
  ?'Decodes *0x13120 with +92 key and runs moverOf(game_tick) 6-store slice ahead of impact.'
  :'Live evaluation of lifted game_key / game_tick expressions against current memory.';
 const liftEl=document.getElementById('h-lift');
 liftEl.replaceChildren();
 const angWord=enc.slots[0].u,keyWord=enc.slots[4].u,decAng=(angWord^keyWord)>>>0;
 const powWord=enc.slots[1].u,decPow=(powWord^keyWord)|0;
 const tgtWord=enc.slots[3].u,decTgt=(tgtWord^keyWord)>>>0;
 const steps=[
  ['ptr = i*0x13120',hex8(enc.ptr)],
  ['angle = asfloat((i*0x13120 ^ i*0x13120+92))',hex8(angWord)+' ^ '+hex8(keyWord)+' = '+hex8(decAng)+' -> '+uToF(decAng).toFixed(1)+'°'],
  ['power = (i*0x13120+4 ^ i*0x13120+92)',hex8(powWord)+' ^ '+hex8(keyWord)+' -> '+decPow],
  ['flag  = asfloat((i*0x13120+16 ^ i*0x13120+92))',hex8(tgtWord)+' ^ '+hex8(keyWord)+' -> '+uToF(decTgt).toFixed(1)+' paces'],
 ];
 if(m.movingFlag){
  const sim=simulateTrajectory(S.angle,S.power,S.wind,{target:S.target,flagV:S.flagV,flagTimer:S.flagTimer,rng:S.rng});
  steps.push(['moverOf(game_tick)','6 stores (+96, +16, +100, +96, +80, +100) · v='+S.flagV.toFixed(1)+'/s · timer='+S.flagTimer+'f']);
  steps.push(['slice lead ('+sim.frames+' frames)','flag '+S.target.toFixed(1)+' -> '+(sim.endFlag??S.target).toFixed(1)+' (dx '+(sim.endFlag-S.target).toFixed(1)+')']);
 }
 for(const [k,v] of steps){
  const d=document.createElement('div');d.className='lift-step';
  const ks=document.createElement('div');ks.className='lift-k';ks.textContent=k;
  const vs=document.createElement('div');vs.className='lift-v';vs.textContent=v;
  d.append(ks,vs);liftEl.append(d);
 }
 renderCanvas();
}

function setMode(k){
 cancelAnimationFrame(anim);clearTimeout(aimQueue);
 modeKey=k;prevSnap=null;S=makeRound(null,false);stalePtr=S.ptr;
 for(const b of document.querySelectorAll('.hud-mode'))b.setAttribute('aria-pressed',String(b.dataset.mode===k));
 snapshotDiff('Loaded '+MODES[k].label);render();
 if(aimMode!=='off')triggerAimbot();
}

document.querySelectorAll('.hud-mode').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
document.querySelectorAll('.aim-btn').forEach(b=>b.onclick=()=>{
 aimMode=b.dataset.aim;
 document.querySelectorAll('.aim-btn').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 triggerAimbot();
});
const adj=(da,dp)=>{if(S.flying)return;S.angle=Math.max(5,Math.min(85,S.angle+da));S.power=Math.max(10,Math.min(100,S.power+dp));snapshotDiff(da?'Adjusted angle':'Adjusted power');render();};
document.getElementById('h-ang-dn').onclick=()=>adj(-1,0);
document.getElementById('h-ang-up').onclick=()=>adj(1,0);
document.getElementById('h-pow-dn').onclick=()=>adj(0,-1);
document.getElementById('h-pow-up').onclick=()=>adj(0,1);
document.getElementById('h-fire').onclick=fireNow;
document.getElementById('h-round').onclick=()=>{if(S.flying)return;S=makeRound(S,true);snapshotDiff('New round');render();if(aimMode!=='off')triggerAimbot();};
addEventListener('keydown',e=>{
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;
 if(e.key==='ArrowLeft'){e.preventDefault();adj(-1,0);}
 else if(e.key==='ArrowRight'){e.preventDefault();adj(1,0);}
 else if(e.key==='ArrowDown'){e.preventDefault();adj(0,-1);}
 else if(e.key==='ArrowUp'){e.preventDefault();adj(0,1);}
 else if(e.key===' '){e.preventDefault();fireNow();}
 else if(e.key==='n'||e.key==='N'){e.preventDefault();document.getElementById('h-round').click();}
});
setMode('l4');
</script>`;

export async function loadPractice() {
  const mod = await import(pathToFileURL(join(root, 'lessons', 'practice.mjs')).href);
  return mod.practice;
}

export function lessonFile(id) {
  const l = config.lessons.find(x => x.id === id);
  return l ? join(root, l.file) : null;
}

export async function createCourseServer() {
  const practice = await loadPractice();
  const server = createServer((req, res) => {
    const send = (status, type, body) => { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(body); };
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const path = url.pathname;
      if (req.method === 'POST') {
        const m = path.match(/^\/practice\/([a-z0-9-]+)\/(\d+)$/);
        if (!m) return send(404, 'text/plain', 'Not found');
        let body = '';
        req.on('data', d => { if (body.length < 2000) body += d; });
        req.on('end', () => send(200, 'application/json', JSON.stringify(grade(practice, m[1], Number(m[2]), body))));
        return;
      }
      if (path === '/') {
        const modules = config.lessons.map(l => `<li class="card-item"><a href="/lesson/${l.id}">${escape(l.id)} · ${escape(l.title)}</a><span class="card-meta">${escape(l.files.join(', '))}</span><p class="card-desc">${escape(l.objective)}</p></li>`).join('');
        const ladder = LEVELS.map(l => `<li><span class="lvl">L${l.n}</span><strong>${escape(l.name)}</strong><span class="lvl-meta">${l.game === 'lob2' ? 'Lob II' : 'Lob'} · ±${l.radius} paces · ${l.pass}/${l.rounds} · ${l.budget.rounds}r/${l.budget.shots}s</span><span class="lvl-about">${escape(l.about)}</span></li>`).join('');
        const body = `<h1>${escape(config.title)}</h1><p>${escape(config.lead)}</p>`
          + `<div class="hero-card"><p>Start your work folder with <code>node lab.mjs start ./work</code>, check a module with <code>node lab.mjs check 01 ./work</code>, and play a level with <code>node lab.mjs level 1 ./work</code>.</p><div class="hero-actions"><a class="btn-link primary" href="/hud">Open Live HUD Inspector</a><a class="btn-link" href="/lesson/01">Start Lesson 01</a><a class="btn-link" href="/api">API Reference</a></div></div>`
          + `<h2 class="section-head">8 Modules</h2><ol class="card-grid">${modules}</ol>`
          + `<h2 class="section-head">10-Level Defence Ladder</h2><ol class="ladder">${ladder}</ol>`;
        return send(200, 'text/html', page(config.title, body, '', { active: '/', badge: '8 modules · 10 levels' }));
      }
      if (path === '/hud') {
        return send(200, 'text/html', page('Sightline Live HUD Inspector', HUD_BODY, HUD_SCRIPT, { active: '/hud', badge: 'Live HUD · Offline', wide: true }));
      }
      if (path === '/api') return send(200, 'text/html', page('API', renderMarkdown(readFileSync(join(root, 'API.md'), 'utf8'), practice), '', { active: '/api', badge: 'API Reference' }));
      const lm = path.match(/^\/lesson\/(\d\d)(?:\/part\/(\d+))?$/);
      if (lm && lessonFile(lm[1]) && existsSync(lessonFile(lm[1]))) {
        const segments = splitLesson(readFileSync(lessonFile(lm[1]), 'utf8'));
        if (lm[2] !== undefined) {
          const k = Number(lm[2]);
          if (!(k >= 1 && k < segments.length)) return send(404, 'text/plain', 'No such part');
          return send(200, 'text/html', renderMarkdown(segments[k].text, practice));
        }
        const gates = JSON.stringify(segments.slice(1).map(s => s.gate));
        const at = config.lessons.findIndex(x => x.id === lm[1]), following = config.lessons[at + 1];
        const onward = following ? `<a href="/lesson/${following.id}">Next: ${escape(following.id)} · ${escape(following.title)}</a>` : '<a href="/">Back to the course page</a>';
        const html = page(`Lesson ${lm[1]}: ${config.lessons[at].title}`, `<div id="lesson">${renderMarkdown(segments[0].text, practice)}</div><nav id="after" class="after" hidden>${onward}</nav>`, CLIENT, { active: '/', badge: `Lesson ${lm[1]} / ${String(config.lessons.length).padStart(2, '0')}` })
          .replace('<body>', `<body data-lesson="${lm[1]}" data-gates='${escape(gates)}'>`);
        return send(200, 'text/html', html);
      }
      return send(404, 'text/plain', 'Not part of the course pages');
    } catch (error) {
      return send(500, 'text/plain', 'The page could not be built: ' + error.message);
    }
  });
  return server;
}
