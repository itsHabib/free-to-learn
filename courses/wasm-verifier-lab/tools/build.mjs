import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startHere, lessons } from '../lessons.js';
import { analyze } from '../wasm-verifier.js';
import { bench, escapeHTML as e, pad } from '../view.js';
import './figures.mjs';
import { goals } from './lesson-source.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const title = 'Free to Learn: Build a WebAssembly Stack-Machine Verifier & Linear-Memory Sandbox Lab';
const file = i => i === 0 ? 'index.html' : 'lesson-' + pad(i + 1) + '.html';
const lessonHref = i => i === 0 ? 'index.html#lesson-1' : 'lesson-' + pad(i + 1) + '.html';
const parts = ['Stack & control', 'Memory & calls', 'Verification'];
const partsAt = [0, 4, 6];
const group = i => parts[i < 4 ? 0 : i < 6 ? 1 : 2];
const figuresAlt = ['The four target bytes, with address 65536 beyond the page edge.',
  'Two decimal inputs for the first addition. A single whole number for the last addition.',
  'Three nested regions, with depths 0, 1 and 2 counted from the inside.',
  'A stack with a saved value below the entry height and a temporary value above it.',
  'Adding one to 4,294,967,295 produces 4,294,967,296.',
  'Two host functions in slots 0 and 1 with different input and result types.',
  'Two arms diverge at a condition and meet at the result check.',
  'Select a slot, call its host function, then write its result.'];
const workshopRules = [
  ['fits', 'Check that every byte of a write fits.'],
  ['take', 'Remove a value of the expected type. Report an empty stack or a mismatched type.'],
  ['labelArgs', 'Find the branch destination and return its required types. A loop uses its inputs. An exit uses its results.'],
  ['takeAtFloor', 'Keep every value below the saved height. Only a missing input at an unreachable floor can match any type.'],
  ['fits32', 'Read the base as unsigned, then add the offset without wrapping and call your range check.'],
  ['requireSlot', 'Check the selected table slot and its signature before allowing the call.'],
  ['agrees', 'Compare every incoming type list with the list promised at the join.'],
  ['audit', 'Use your requireSlot and fits32 functions in execution order. Return the status and the number of completed calls and writes.'],
];

function nav(i, startActive = false) {
  const startLink = '<a href="index.html#start-here" data-nav="start-here"' + (i === 0 && startActive ? ' aria-current="page"' : '') + '><span>00</span>' + e(startHere.navLabel) + (i === 0 && startActive ? '<b aria-hidden="true">→</b>' : '') + '</a>';
  return '<nav aria-label="Course lessons">' + startLink + lessons.map((l, j) => {
    const groupTitle = partsAt.includes(j) ? '<h3>' + parts[partsAt.indexOf(j)] + '</h3>' : '';
    const isCur = j === i && !(i === 0 && startActive);
    return groupTitle + '<a href="' + lessonHref(j) + '" data-nav="lesson-' + (j + 1) + '"' + (isCur ? ' aria-current="page"' : '') + '><span>' + pad(j + 1) + '</span>' + e(l.shortTitle) + (isCur ? '<b aria-hidden="true">→</b>' : '') + '</a>';
  }).join('') + '</nav>';
}

function workedDiagramSvg(i) {
  const bodies = [
    '<text x="18" y="24" class="lbl">Verifier accepts unreachable i32.add; Runner traps at byte 65536</text>' +
      '<rect x="18" y="40" width="290" height="64" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="30" y="64" class="lbl ok">Verifier: block -&gt; br 0 -&gt; i32.add</text><text x="30" y="86" class="lbl mono">Unreachable empty stack -> PASS</text>' +
      '<rect x="328" y="40" width="294" height="64" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="340" y="64" class="lbl bad">Runner: i32.store @ 65533..65536</text><text x="340" y="86" class="lbl mono">Hits 65536 wall -> TRAP (0 bytes)</text>' +
      '<text x="18" y="132" class="lbl muted">Set offset=0 so 4 bytes land cleanly inside 65532..65535.</text>',
    '<text x="18" y="24" class="lbl">Stack Machine Tray: [f32, f32] -&gt; f32.add -&gt; drop -&gt; [i32] -&gt; i32.add</text>' +
      '<rect x="18" y="40" width="188" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="112" y="64" text-anchor="middle" class="lbl ok">[1.5, 2.25] f32</text><text x="112" y="84" text-anchor="middle" class="lbl mono">f32.add + drop -&gt; []</text>' +
      '<rect x="224" y="40" width="188" height="58" rx="5" fill="#fffdfa" stroke="#d7d5cb"/><text x="318" y="64" text-anchor="middle" class="lbl mono">i32.const 7 -&gt; [7]</text><text x="318" y="84" text-anchor="middle" class="lbl muted">Only 1 item on tray</text>' +
      '<rect x="430" y="40" width="192" height="58" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="526" y="64" text-anchor="middle" class="lbl bad">i32.add needs 2!</text><text x="526" y="84" text-anchor="middle" class="lbl mono">Underflow -&gt; REJECT</text>' +
      '<text x="18" y="128" class="lbl muted">Push i32.const 3 after 7 so both pops get i32 (result = 10).</text>',
    '<text x="18" y="24" class="lbl">Counting Labels Outward From Inside else: 0=if, 1=loop, 2=block</text>' +
      '<rect x="18" y="40" width="188" height="58" rx="5" fill="#fffdfa" stroke="#d7d5cb"/><text x="112" y="64" text-anchor="middle" class="lbl mono">Depth 0: if</text><text x="112" y="84" text-anchor="middle" class="lbl muted">exits to end of if</text>' +
      '<rect x="224" y="40" width="188" height="58" rx="5" fill="#eef4ff" stroke="#2b4c7e"/><text x="318" y="64" text-anchor="middle" class="lbl cobalt">Depth 1: loop</text><text x="318" y="84" text-anchor="middle" class="lbl muted">repeats start (0 params)</text>' +
      '<rect x="430" y="40" width="192" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="526" y="64" text-anchor="middle" class="lbl ok">Depth 2: block</text><text x="526" y="84" text-anchor="middle" class="lbl mono">exits needing [i32]</text>' +
      '<text x="18" y="128" class="lbl muted">Push i32.const 23 before br 2 to satisfy outer block exit [i32].</text>',
    '<text x="18" y="24" class="lbl">Entry Height Floor = 1 ([11 i32] Protected Below Line)</text>' +
      '<rect x="18" y="40" width="142" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="89" y="64" text-anchor="middle" class="lbl ok">Floor h=1</text><text x="89" y="84" text-anchor="middle" class="lbl mono">[11 i32] safe</text>' +
      '<rect x="176" y="40" width="214" height="58" rx="5" fill="#fffdfa" stroke="#d7d5cb"/><text x="283" y="64" text-anchor="middle" class="lbl mono">br 0 -&gt; f32.const 1</text><text x="283" y="84" text-anchor="middle" class="lbl muted">Stack: [11 i32 | 1 f32]</text>' +
      '<rect x="406" y="40" width="216" height="58" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="514" y="64" text-anchor="middle" class="lbl bad">i32.add sees f32!</text><text x="514" y="84" text-anchor="middle" class="lbl mono">Concrete mismatch -&gt; REJECT</text>' +
      '<text x="18" y="128" class="lbl muted">Only missing items at the floor are polymorphic; real f32 above it fails.</text>',
    '<text x="18" y="24" class="lbl">Widened Unsigned Address Math Defeats 32-Bit Wraparound</text>' +
      '<rect x="18" y="40" width="290" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="30" y="64" class="lbl ok">Page 0: bytes 0..65535</text><text x="30" y="84" class="lbl mono">Valid end &lt;= 65536</text>' +
      '<rect x="328" y="40" width="294" height="58" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="340" y="64" class="lbl bad">(-1 &gt;&gt;&gt; 0) + 1 = 4,294,967,296</text><text x="340" y="84" class="lbl mono">Does NOT wrap to 0 -&gt; TRAP</text>' +
      '<text x="18" y="128" class="lbl muted">Base 65529 + offset 2 = 65531..65534 (fits inside 65536).</text>',
    '<text x="18" y="24" class="lbl">call_indirect Checks Table Slot Signature Before Entering Function</text>' +
      '<rect x="18" y="40" width="190" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="113" y="64" text-anchor="middle" class="lbl ok">Stack: [0 i32, 0 slot]</text><text x="113" y="84" text-anchor="middle" class="lbl mono">Verifier: PASS</text>' +
      '<rect x="224" y="40" width="190" height="58" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="319" y="64" text-anchor="middle" class="lbl bad">Table[0] = echo64</text><text x="319" y="84" text-anchor="middle" class="lbl mono">i64-&gt;i64 != i32-&gt;i32</text>' +
      '<rect x="430" y="40" width="192" height="58" rx="5" fill="#eef4ff" stroke="#2b4c7e"/><text x="526" y="64" text-anchor="middle" class="lbl cobalt">Table[1] = echo32</text><text x="526" y="84" text-anchor="middle" class="lbl mono">Fix: slot 1 -&gt; 1 call</text>' +
      '<text x="18" y="128" class="lbl muted">Slot 0 traps cleanly with 0 host calls; slot 1 matches echo32.</text>',
    '<text x="18" y="24" class="lbl">Both Arms of if/else Must Match Promised [i32] Join Shape</text>' +
      '<rect x="18" y="40" width="190" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="113" y="64" text-anchor="middle" class="lbl ok">Then arm: 7 (i32)</text><text x="113" y="84" text-anchor="middle" class="lbl mono">Matches [i32]</text>' +
      '<rect x="224" y="40" width="190" height="58" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="319" y="64" text-anchor="middle" class="lbl bad">Else arm: 8 (f64)</text><text x="319" y="84" text-anchor="middle" class="lbl mono">[f64] != [i32] -&gt; REJECT</text>' +
      '<rect x="430" y="40" width="192" height="58" rx="5" fill="#eef4ff" stroke="#2b4c7e"/><text x="526" y="64" text-anchor="middle" class="lbl cobalt">Join expects [i32]</text><text x="526" y="84" text-anchor="middle" class="lbl mono">Then + 1 -&gt; i32.add</text>' +
      '<text x="18" y="128" class="lbl muted">Change else value to i32.const 8 so both incoming paths agree.</text>',
    '<text x="18" y="24" class="lbl">Audit Plugin: Fix Table Slot (0 = echo32) AND Store Offset (2)</text>' +
      '<rect x="18" y="40" width="190" height="58" rx="5" fill="#fdf2ed" stroke="#98401f"/><text x="113" y="64" text-anchor="middle" class="lbl bad">Original: slot 1, off 3</text><text x="113" y="84" text-anchor="middle" class="lbl mono">echo64 traps (0 calls)</text>' +
      '<rect x="224" y="40" width="190" height="58" rx="5" fill="#fffdfa" stroke="#98401f"/><text x="319" y="64" text-anchor="middle" class="lbl bad">Partial: slot 0, off 3</text><text x="319" y="84" text-anchor="middle" class="lbl mono">1 call, traps @ 65536</text>' +
      '<rect x="430" y="40" width="192" height="58" rx="5" fill="#edf3f1" stroke="#285a65"/><text x="526" y="64" text-anchor="middle" class="lbl ok">Patch: slot 0, off 2</text><text x="526" y="84" text-anchor="middle" class="lbl mono">1 call, 1 write @ 65532</text>' +
      '<text x="18" y="128" class="lbl ok">Writes 2a 00 00 00 (42) into bytes 65532..65535 and finishes cleanly.</text>',
  ];
  return '<svg viewBox="0 0 640 145" role="img" aria-label="Worked example diagram for lesson ' + (i + 1) + '"><desc>Step-by-step worked trace for lesson ' + (i + 1) + '</desc>' + bodies[i] + '</svg>';
}

function startHereHtml() {
  return '<section id="start-here-view">' +
    '<div class="hero"><div class="hero-text"><p class="eyebrow orange"><span class="line"></span>Start Here <span class="slash">/</span> 3-Minute Visual Primer</p><h1>' + e(startHere.title) + '</h1><p class="intro">' + e(startHere.subtitle) + '</p></div>' +
    '<figure class="drawing"><div class="drawing-label"><span class="cross">+</span> Sandbox Model</div><img src="figures/lesson-1.svg" alt="Untrusted plugin bytecode verified before running inside a 64 KiB page."><figcaption>Pre-flight verifier + 64 KiB isolated memory</figcaption></figure></div>' +
    '<div data-wasm-stage></div>' +
    '<section class="primer-section"><span class="primer-kicker">Part 1 · Why WebAssembly Exists</span><h2>How Do Browsers &amp; Edge Clouds Run Untrusted C++ and Rust Safely?</h2>' +
    '<p>When you open a Figma canvas, run code on Cloudflare Workers, or load a desktop app plugin, that code may have been compiled from C++ or Rust by a stranger. Running raw machine code directly on your CPU could read passwords out of neighboring memory or crash the app.</p>' +
    '<p><strong>WebAssembly (Wasm)</strong> solves this in two steps: first, a fast <strong>bytecode verifier</strong> scans every instruction once <em>before</em> execution to guarantee stack types and jump targets are legal. Second, all memory reads and writes stay trapped inside one isolated <strong>64 KiB memory wall</strong> (bytes <code>0..65535</code>).</p>' +
    '<div class="primer-grid"><div class="primer-card danger"><strong>Raw Native Plugin (Unsafe)</strong>Can jump to arbitrary addresses, misread floats as pointers, or write past buffers into host application memory.</div>' +
    '<div class="primer-card safe"><strong>Verified Wasm Sandbox (Safe &amp; Fast)</strong>Checked in one linear pass before running; structured jumps + out-of-bounds memory checks guarantee zero sandbox escapes.</div></div></section>' +
    '<section class="primer-section"><span class="primer-kicker">Part 2 · Interactive Stack Machine Tray Walkthrough</span><h3>Click Each Step to Watch the Wasm Operand Stack Work</h3>' +
    '<p>WebAssembly has no CPU register names like <code>r1</code>. Instead, values live on an <strong>operand stack</strong> (a push/pop tray where new items enter at the right). Try stepping through <code>10 + 20</code>:</p>' +
    '<div class="primer-controls" id="sh-stack-btns">' +
    startHere.stackSteps.map((s, idx) => '<button type="button" class="primer-btn" data-sh-step="' + idx + '" aria-pressed="' + (idx === 0) + '">' + e(s.label) + '</button>').join('') +
    '</div><div class="stack-tray" id="sh-stack-tray"><span class="empty">[ ] Empty Tray</span></div>' +
    '<div class="primer-note" id="sh-stack-note">' + e(startHere.stackSteps[0].note) + '</div></section>' +
    '<section class="primer-section"><span class="primer-kicker">Part 3 · Interactive 64 KiB Memory Wall</span><h3>Why Byte 65,536 Traps Immediately</h3>' +
    '<p>Every Wasm module gets its own byte array starting at <code>0</code>. One page holds <code>65,536</code> bytes (indices <code>0..65535</code>). Click below to test a 4-byte <code>i32.store</code> near the wall:</p>' +
    '<div class="primer-controls" id="sh-mem-btns">' +
    '<button type="button" class="primer-btn" data-sh-mem="fit" aria-pressed="true">Write 4 bytes @ 65532 (fits 65532..65535)</button>' +
    '<button type="button" class="primer-btn" data-sh-mem="trap" aria-pressed="false">Write 4 bytes @ 65533 (hits 65536 wall!)</button>' +
    '</div><div class="primer-note" id="sh-mem-note"><strong>ALLOWED:</strong> Bytes 65532, 65533, 65534, and 65535 all sit inside page 0 (&lt; 65536). Value 42 (0x2A) is written cleanly.</div></section>' +
    '<section class="primer-section"><span class="primer-kicker">Part 4 · Plain-English Glossary &amp; 8-Chapter Roadmap</span><h3>Six Terms You Will Use Across All 8 Chapters</h3>' +
    '<div class="primer-grid three">' + startHere.glossary.map(g => '<div class="primer-card ' + g.kind + '"><strong>' + e(g.term) + '</strong>' + e(g.desc) + '</div>').join('') + '</div>' +
    '<div class="primer-grid three">' + startHere.acts.map(a => '<div class="primer-card info"><strong>' + e(a.kicker) + '</strong><p><b>' + e(a.title) + '</b></p><p>' + e(a.desc) + '</p></div>').join('') + '</div>' +
    '<div class="cta-row"><a class="cta-btn" href="#lesson-1">Start Chapter 1: A Skipped Add &amp; a Four-Byte Write →</a></div></section>' +
    '</section>';
}

function cfg(prog) {
  const [condition, branch, upper, , lower] = prog.code;
  const expected = branch.results[0];
  const type = ins => ins.op.split('.')[0];
  return '<details class="cfg"><summary>Compare the two-pass graph check</summary><p>Pass 1 builds the arrows. From the condition, one arrow reaches instruction 02 and the other reaches 04. Both paths then join before instruction 06.</p><p>Pass 2 compares what each arrow carries with the promised ' + e(expected) + '. The test value ' + e(condition.value) + ' selects a path only when the program runs.</p><table><thead><tr><th>Incoming path</th><th>Stack at join</th><th>Match</th></tr></thead><tbody>' +
    [upper, lower].map((ins, n) => '<tr><td>' + ['Then', 'Else'][n] + '</td><td>[' + type(ins) + ']</td><td>' + (type(ins) === expected ? 'yes' : 'no') + '</td></tr>').join('') + '</tbody></table></details>';
}
function machine(id, program, no) {
  const result = analyze(program);
  const count = result.runtime.trace.length;
  if (count > 24) result.runtime = { ...result.runtime, trace: result.runtime.trace.slice(0, 24), truncated: true };
  return bench(id, program, result) + (count > 24 ? '<p class="notice">The loop repeated. Showing the first 24 of ' + count + ' executed steps. The lab paused the run at its step limit.</p>' : '') +
    (no === 7 ? cfg(program) : '');
}
function answers(options, id) {
  return options.map((a, n) => '<div class="option"><input type="radio" name="' + id + '" id="' + id + n + '" value="' + n + '"><label for="' + id + n + '">' + e(a.text) + '</label>' +
    '<p class="reply" aria-live="polite"><b>' + (a.correct ? 'Prediction confirmed.' : 'Compare your prediction.') + '</b> ' + e(a.feedback) + '</p></div>').join('');
}
function repair(l, n) {
  return '<section class="card repair"><div class="section-name"><span class="shape repair-shape" aria-hidden="true">↗</span><h2>5 · Repair the program</h2></div><fieldset><legend>' + e(l.repairPrompt) + '</legend>' +
    l.repairs.map((a, j) => {
      const r = analyze(a.program);
      return '<div class="option"><input type="radio" id="patch' + j + '" name="patch" value="' + j + '"><label for="patch' + j + '">' + e(a.text) + '</label><div class="reply"><b>' + (a.correct ? 'Repair confirmed.' : 'Inspect this edit.') + '</b> ' + e(a.feedback) +
        '<div class="result-strip"><span>Types <b>' + (r.validation.ok ? 'accepted' : 'rejected') + '</b></span><span>Run <b>' + e(({ done: 'finished', trap: 'trapped', invalid: 'blocked', limit: 'paused' })[r.runtime.status]) + '</b></span><span>Calls <b>' + r.runtime.calls + '</b></span><span>Writes <b>' + r.runtime.writes + '</b></span></div><details><summary>Step through this edit</summary>' + machine('patch-' + j, a.program, n) + '</details></div></div>';
    }).join('') + '</fieldset></section>';
}
function lessonBody(l, i) {
  const no = i + 1;
  const workedSteps = (l.worked?.steps || []).map(s => '<li>' + s + '</li>').join('');
  return '<section class="hero"><div class="hero-text"><p class="eyebrow orange"><span class="line"></span>Lesson ' + pad(no) + ' <span class="slash">/</span> ' + group(i) + '</p><h1>' + e(l.title) + '</h1><p class="intro">' + e([l.intro, goals[i]].filter(Boolean).join(' ')) + '</p></div>' +
    '<figure class="drawing"><div class="drawing-label"><span class="cross">+</span> Figure ' + pad(no) + '</div><img src="figures/lesson-' + no + '.svg" alt="' + e(figuresAlt[i]) + '"><figcaption>' + e(l.figure.title) + '</figcaption></figure></section>' +
    '<div data-wasm-stage></div>' +
    '<section class="teach-box"><div class="section-name"><span class="shape trace-shape" aria-hidden="true">i</span><h2>1 · The big idea</h2></div><div class="teach-prose">' + (l.teach || '') + '</div></section>' +
    '<section class="worked-card"><div class="section-name"><span class="shape" aria-hidden="true">→</span><h2>2 · Worked step-by-step example</h2></div>' +
    workedDiagramSvg(i) +
    '<div class="worked-title">' + e(l.worked?.title || l.figure.title) + '</div><ol class="worked-steps">' + workedSteps + '</ol>' +
    '<div class="worked-result"><strong>Result:</strong> ' + e(l.worked?.result || '') + '</div></section>' +
    '<div class="read-path"><div class="spec"><h2>' + (i === 0 ? 'Instruction path' : 'Read the case') + '</h2>' + l.figure.lines.map(s => '<p>' + e(s) + '</p>').join('') + '</div>' +
    '<section class="trace"><div class="section-name"><span class="shape trace-shape" aria-hidden="true">≡</span><h2>3 · Bytecode stepper (explore before quizzing)</h2></div><p>' + e(l.rule) + '</p><p class="helper">Bytecode is the list of machine instructions below. Step through Check types and Run values before answering the prediction below.</p>' + machine('original', l.program, no) + '</section>' +
    '<section class="card predict"><div class="section-name"><span class="shape" aria-hidden="true">?</span><h2>4 · Make a prediction</h2></div><fieldset><legend>' + e(l.question) + '</legend>' + answers(l.choices, 'predict') + '</fieldset></section>' +
    '<div class="after-prediction">' + repair(l, no) + '</div></div>' +
    '<section id="build" class="workshop"><div class="section-name"><span class="shape trace-shape" aria-hidden="true">{ }</span><h2>Code workshop</h2></div><p>Implement <code>' + workshopRules[i][0] + '</code> in <code>my-rules.mjs</code>. ' + workshopRules[i][1] + ' The first command makes your own copy of <a href="workshop/starter.mjs">the starter</a> if needed. Edit the named function, then run the second command.</p><pre><code>' + 'cp -n workshop/starter.mjs my-rules.mjs\n' + 'node workshop/check.mjs ' + no + ' ./my-rules.mjs</code></pre><details><summary>Optional worked example in a separate file</summary><p>' + e(l.build.task) + '</p><pre><code>' + e(l.build.code) + '</code></pre><p>' + e(l.build.explain) + '</p></details></section>' +
    '<div class="takeaway-box"><h3>Key Takeaway &amp; Next Up</h3><p>' + e(l.takeaway?.summary || '') + '</p><p><strong>Next:</strong> ' + e(l.takeaway?.next || '') + '</p></div>' +
    '<details id="editor" hidden class="workshop"><summary>Edit the bytecode</summary><p>Change the numbered inputs or instructions and run the checker again. Each run starts with a fresh page. This editor accepts a JSON object containing the decoded instructions.</p><label for="program">Program</label><textarea id="program" spellcheck="false"></textarea><button type="button">Check and run</button><p role="status"></p><div class="experiment-output"></div></details>' +
    '<div class="turn-page">' + (i ? '<a href="' + lessonHref(i - 1) + '">← Previous lesson</a>' : '<a href="#start-here">← Back to Start Here</a>') + (i < 7 ? '<a class="next" href="' + lessonHref(i + 1) + '">Next · ' + e(lessons[i + 1].shortTitle) + ' →</a>' : '<a class="next" href="index.html#start-here">Return to Start Here →</a>') + '</div>';
}

function source(l, i) {
  const no = i + 1;
  const startActive = i === 0;
  const chips = Array.from({ length: 8 }, (_, j) => '<a href="' + lessonHref(j) + '" aria-label="Lesson ' + (j + 1) + '" class="' + (j === i && !startActive ? 'active' : '') + '"></a>').join('');
  const mainContent = i === 0
    ? startHereHtml() + '<div id="lesson-1-view" hidden>' + lessonBody(l, i) + '</div>'
    : lessonBody(l, i);
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src ' + "'none'; script-src 'self'; style-src 'self' file:; img-src 'self' file:; font-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'" + '"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="description" content="Learn WebAssembly bytecode verification from zero and step through eight small Wasm programs."><title>' + e(i ? l.shortTitle + ' | ' + title : title) + '</title><link rel="icon" href="figures/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="styles.css"><script type="module" src="app.js"></script></head><body data-lesson="' + no + '">' +
    '<a class="skip" href="#main">Skip to lesson</a><header class="mast"><div class="mast-inner"><a class="wordmark" href="index.html#start-here"><img src="figures/mark.svg" alt="" width="32" height="32">Free to Learn</a><span class="mast-divider"></span><span class="mast-sub">Systems fieldbooks</span><a class="mast-link" href="' + (i === 0 ? '#lesson-1' : '#build') + '">' + (i === 0 ? 'Lesson 1' : 'Code workshop') + ' <span aria-hidden="true">↘</span></a></div></header>' +
    '<div class="layout"><aside class="rail"><p class="eyebrow">Course fieldbook</p><p class="course-name">WebAssembly<br>Verifier Lab</p><div class="rail-rule"></div><p class="rail-caption">Lesson index</p>' + nav(i, startActive) + '<div class="rail-foot"><p>' + (i === 0 ? 'Start Here + 08 chapters' : 'Lesson ' + pad(no) + ' of 08') + '</p><div class="rail-progress">' + chips + '</div></div></aside>' +
    '<main id="main"><div class="crumb"><span>Fieldbooks</span><i>/</i><span>WebAssembly</span><i>/</i><strong id="crumb-label">' + (i === 0 ? 'Start Here' : 'Lesson ' + pad(no)) + '</strong></div><details class="mobile-nav"><summary>' + (i === 0 ? '00 · Start Here &amp; Course index' : 'Lesson ' + pad(no) + ' of 08 · Course index') + '</summary>' + nav(i, startActive) + '</details>' +
    mainContent +
    '<footer>' + e(title) + '</footer></main></div></body></html>\n';
}

mkdirSync(root + 'figures', { recursive: true });
writeFileSync(root + 'figures/mark.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><desc>Three pages of an open fieldbook</desc><rect width="36" height="36" rx="7" fill="#a74324"/><path d="M7 13l11-5 11 5-11 5zM7 18l11 5 11-5M7 23l11 5 11-5" fill="none" stroke="#fff9ef" stroke-width="2.1" stroke-linejoin="round"/></svg>');
lessons.forEach((lesson, i) => writeFileSync(root + file(i), source(lesson, i)));
