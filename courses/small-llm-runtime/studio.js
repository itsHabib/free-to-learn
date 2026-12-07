// Watch & Poke studio: five small experiments, one per rung of the course ladder.
// Each experiment waits for a prediction, then draws an SVG diagram from plain arithmetic.
const SVG_NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);

function el(tag, attrs = {}, text = '') {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text) node.textContent = text;
  return node;
}

function draw(svg, label, nodes) {
  svg.replaceChildren(...nodes);
  svg.setAttribute('aria-label', label);
}

const fmt = n => n.toLocaleString('en-US');
const signed = (n, digits = 2) => (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n).toFixed(digits);

// Rung 1: full re-reading versus saved bookmark notes.
function rung1(preview = false) {
  const n = Number($('r1-length').value);
  const notes = $('r1-notes').checked;
  const cell = Math.min(440 / n, 280 / n);
  const nodes = [];
  for (let row = 0; row < n; row++) {
    for (let col = 0; col <= row; col++) {
      const full = !notes || col === row;
      nodes.push(el('rect', {x: 20 + col * cell, y: 10 + row * cell, width: cell * 0.86, height: cell * 0.86, rx: 1.5,
        class: full ? 'cell-full' : 'cell-glance'}));
    }
  }
  const fullReads = notes ? n : n * (n + 1) / 2;
  nodes.push(el('text', {x: 470, y: 44, class: 'svg-big', 'text-anchor': 'end'}, fmt(fullReads)));
  nodes.push(el('text', {x: 470, y: 74, class: 'svg-label', 'text-anchor': 'end'}, 'full reads'));
  const what = notes ? 'Only the new word is read in full; earlier words are quick glances at notes.'
    : 'Every row re-reads all earlier words in full.';
  draw($('r1-svg'), `${n} words. ${fmt(fullReads)} full reads. ${what}`, nodes);
  if (preview) return;
  const total = n * (n + 1) / 2;
  $('r1-out').textContent = `Without notes the rows add up to 1 + 2 + … + ${n} = ${fmt(total)} full reads. With notes only the newest square in each row needs a full read, giving ${n} in all. The grid shows ${notes ? 'notes on' : 'notes off'}.`;
}

// Rung 2: each slot belongs to one shelf until its reservation is trimmed.
function rung2(preview = false) {
  const trimmed = $('r2-trim').checked;
  const shelf = trimmed ? 2 : 4;
  const admitted = trimmed ? 4 : 3;
  const nodes = [];
  for (let chat = 0; chat < 4; chat++) {
    const y = 20 + chat * 49;
    const name = 'Chat ' + 'ABCD'[chat];
    nodes.push(el('text', {x: 12, y: y + 24, class: 'svg-label'}, name));
    if (chat === admitted) {
      nodes.push(el('text', {x: 134, y: y + 24, class: 'status-bad'}, 'Waiting · no shelf'));
      continue;
    }
    for (let slot = 0; slot < shelf; slot++) {
      nodes.push(el('rect', {x: 134 + slot * 72, y, width: 66, height: 32, rx: 4,
        class: slot === 0 ? 'shelf-used' : 'shelf-empty'}));
    }
  }
  const reserved = admitted * shelf;
  nodes.push(el('text', {x: 12, y: 249, class: 'svg-label'}, `${reserved} of 12 spaces reserved`));
  const story = trimmed
    ? 'All four chats fit. Four two-space shelves reserve eight spaces and leave four free. Each shelf still has a fixed limit. In the pages experiment, a chat can grow as it writes.'
    : 'Chat D must wait. Three four-space shelves claim all 12 spaces, even though only three hold notes. Turn on “Trim each shelf” to try a smaller reservation.';
  draw($('r2-svg'), story, nodes);
  if (!preview) $('r2-out').textContent = story;
}

// Rung 3: four switches select a stored slot. Decode it in tenths.
function rung3(preview = false) {
  const cents = Number($('r3-weight').value);
  const weight = cents / 100;
  const slot = Math.round(cents / 10) + 8;
  const shift = $('r3-shift').checked;
  const steps = shift ? slot - 8 : slot;
  const back = signed(steps / 10, 1);
  const x = slotNumber => 40 + slotNumber * 26.5;
  const nodes = [
    el('text', {x: 14, y: 30, class: 'svg-label'}, `Stored slot ${slot} of 0–15`),
    el('line', {x1: x(0), y1: 115, x2: x(15), y2: 115, class: 'axis'}),
  ];
  for (let tick = 0; tick < 16; tick++) {
    nodes.push(el('line', {x1: x(tick), y1: 107, x2: x(tick), y2: 123, class: 'axis'}));
  }
  for (const tick of [0, 8, 15]) {
    nodes.push(el('text', {x: x(tick), y: 202, class: 'svg-small', 'text-anchor': 'middle'}, signed((tick - 8) / 10, 1)));
  }
  nodes.push(el('text', {x: 240, y: 232, class: 'svg-small', 'text-anchor': 'middle'}, 'Weight in tenths'));
  const labelX = position => Math.max(92, Math.min(385, position));
  const inputX = x(cents / 10 + 8);
  nodes.push(el('text', {x: labelX(inputX), y: 79, class: 'svg-label', 'text-anchor': 'middle'}, `Input ${signed(weight)}`));
  nodes.push(el('path', {d: `M${inputX} 105 l-8 -17 h16 z`, class: 'mark-in'}));
  if (preview) {
    draw($('r3-svg'), `Input ${signed(weight)} is stored in slot ${slot}. Slot 8 means 0.0. Run to see what the reader gets back.`, nodes);
    return;
  }
  if (steps <= 7) {
    const readX = x(steps + 8);
    nodes.push(el('path', {d: `M${readX} 125 l-8 17 h16 z`, class: shift ? 'mark-ok' : 'mark-bad'}));
    nodes.push(el('text', {x: labelX(readX), y: 168, class: 'svg-label', 'text-anchor': 'middle'}, `Read ${back}`));
  } else {
    nodes.push(el('text', {x: 240, y: 168, class: 'status-bad', 'text-anchor': 'middle'}, `Read ${back} · beyond this ruler`));
  }
  const rule = shift ? `Subtract 8 from slot ${slot} to get ${steps}.` : `With the center-shift rule off, use slot ${slot} directly.`;
  const story = `${rule} At 0.1 per step, the reader gets ${back}.`;
  draw($('r3-svg'), `Input ${signed(weight)}. ${story}`, nodes);
  $('r3-out').textContent = story;
}

// Rung 4: the six shared words fill a four-word page and half of page 2.
function rung4(preview = false) {
  const users = Number($('r4-users').value);
  const reply = preview ? 0 : Number($('r4-reply').value);
  const copy = $('r4-copy').checked && reply > 0;
  const overwritten = !copy && reply > 0;
  const extraPages = Math.ceil(Math.max(0, reply - 2) / 4);
  const ownPages = Number(copy) + extraPages;
  const privatePages = users * ownPages;
  const total = 2 + privatePages;
  const withoutSharing = users * Math.ceil((6 + reply) / 4);
  const nodes = [];
  for (let page = 1; page <= 2; page++) {
    const x = 12 + (page - 1) * 130;
    nodes.push(el('rect', {x, y: 15, width: 120, height: 42, rx: 4, class: overwritten && page === 2 ? 'page-bad' : 'page-shared'}));
    nodes.push(el('text', {x: x + 60, y: 42, class: 'page-text', 'text-anchor': 'middle'}, `shared ${page}`));
  }
  nodes.push(el('text', {x: 12, y: 89, class: overwritten ? 'status-bad' : 'svg-label'}, overwritten ? 'Page 2 overwritten' : 'Locked · read-only'));
  const shown = Math.min(users, 3);
  for (let user = 0; user < shown; user++) {
    const y = 107 + user * 45;
    nodes.push(el('text', {x: 12, y: y + 25, class: 'svg-small'}, `Chat ${user + 1}`));
    if (copy) {
      nodes.push(el('rect', {x: 111, y, width: 168, height: 35, rx: 4, class: 'page-own'}));
      nodes.push(el('text', {x: 195, y: y + 24, class: 'page-text', 'text-anchor': 'middle'}, 'private copy'));
    }
    if (extraPages) {
      nodes.push(el('text', {x: copy ? 291 : 111, y: y + 25, class: 'svg-small'}, `+ ${extraPages} new ${extraPages === 1 ? 'page' : 'pages'}`));
    } else if (!copy) {
      nodes.push(el('text', {x: 111, y: y + 25, class: 'svg-small'}, overwritten ? 'Writes on page 2' : 'Reads shared rules'));
    }
  }
  if (users > shown) nodes.push(el('text', {x: 12, y: 275, class: 'svg-small'}, `+ ${users - shown} more chats`));
  let story = 'Every chat reads the same six starting words from two locked pages.';
  if (copy) {
    const comparison = total < withoutSharing ? 'down from' : total > withoutSharing ? 'up from' : 'the same as';
    story = `Each chat writes in a private copy of page 2 and borrows more pages as needed. 2 shared rules pages + ${privatePages} private chat ${privatePages === 1 ? 'page' : 'pages'} = ${total} pages in use (${comparison} ${withoutSharing} without sharing).`;
  }
  if (overwritten) story = users > 1 ? `A reply changes shared page 2 for all ${users} chats. Turn on copying to keep their replies private.` : 'The lone chat wrote on shared page 2. A later chat would see its reply there.';
  draw($('r4-svg'), story, nodes);
  if (!preview) $('r4-out').textContent = story;
}

// Rung 5: the verifier scores the draft together. A correction ends this sweep.
function checkDraft(draft, verified) {
  const miss = draft.findIndex((word, i) => word !== verified[i]);
  const kept = miss < 0 ? draft.length : miss;
  // The same pass also scores the word after the draft if all guesses survive.
  const output = [...draft.slice(0, kept), verified[kept]];
  return { kept, output };
}

function rung5(preview = false) {
  const draft = ['time', $('r5-early').checked ? 'on' : 'in', 'a', 'quiet'];
  const verified = ['time', 'in', 'a', 'busy', 'town'];
  const {kept, output} = checkDraft(draft, verified);
  const nodes = [
    el('text', {x: 12, y: 32, class: 'svg-label'}, 'Already written · Once upon a'),
    el('text', {x: 12, y: 80, class: 'svg-small'}, 'Tiny sprinter’s four guesses'),
    el('text', {x: 12, y: 184, class: 'svg-small'}, 'Big chatbot · one sweep'),
  ];
  for (let i = 0; i < draft.length; i++) {
    const x = 12 + i * 114;
    nodes.push(el('rect', {x, y: 92, width: 105, height: 42, rx: 4, class: 'slot'}));
    nodes.push(el('text', {x: x + 52, y: 120, class: 'svg-label', 'text-anchor': 'middle'}, draft[i]));
    if (preview) continue;
    const label = i < kept ? 'keep' : i === kept ? 'correct' : 'skip';
    const color = i === kept ? 'page-own' : 'page-shared';
    if (i < output.length) {
      nodes.push(el('rect', {x, y: 193, width: 105, height: 42, rx: 4, class: color}));
      nodes.push(el('text', {x: x + 52, y: 221, class: 'svg-label', 'text-anchor': 'middle'}, output[i]));
    }
    nodes.push(el('text', {x: x + 52, y: 259, class: 'svg-small', 'text-anchor': 'middle'}, label));
  }
  const story = `“Once upon a ${output.join(' ')}” is now written. The big chatbot kept ${kept === 1 ? 'one guess' : 'three guesses'} and supplied “${verified[kept]}” in the same sweep. ${kept === 1 ? 'The last two guesses depend on “on,” so they are discarded.' : 'It would have taken four slow passes to write those four words one at a time.'}`;
  if (preview) {
    draw($('r5-svg'), `Draft: ${draft.join(' ')}. Run the sweep to see which words the big chatbot keeps.`, nodes);
    return;
  }
  draw($('r5-svg'), `Draft: ${draft.join(' ')}. ${story}`, nodes);
  $('r5-out').textContent = story;
}

const RUNGS = [rung1, rung2, rung3, rung4, rung5];
const WHY = [
  'Without notes, a chat twice as long has twice as many words to write, and each one re-reads twice as much: about four times the full reading. With notes the full reading only doubles; the cheap glances at notes still grow.',
  'Four chats with two spaces each need eight of the 12 spaces. Every chat keeps its own note.',
  'Without the center-shift rule, slot 7 reads as seven steps up (+0.7). Subtracting 8 gives one step down (−0.1).',
  'A writer first makes a private copy of shared page 2. Everyone else can keep reading the same starting rules.',
  'The first three guesses match. At the first miss the big chatbot supplies “busy” and the sweep ends.',
];

function predictionFor(panel, index) {
  const box = panel.querySelector('.predict');
  const verdict = box.querySelector('.verdict');
  const controls = panel.querySelectorAll('.poke input, .poke button');
  let chosen = null;
  box.querySelectorAll('.choices button').forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      chosen = button;
      box.querySelectorAll('.choices button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      verdict.textContent = `Prediction saved: “${button.textContent}”. Now press Run.`;
      controls.forEach(c => { c.disabled = false; });
    });
  });
  return () => {
    if (!chosen) return;
    const right = chosen.dataset.choice === box.dataset.answer;
    verdict.textContent = `${right ? 'Your prediction held.' : 'Not this time.'} ${WHY[index]}`;
    verdict.classList.toggle('right', right);
    verdict.classList.toggle('wrong', !right);
    if (typeof window.siteAnalytics === 'function') {
      const act = 'rung-' + (index + 1);
      window.siteAnalytics('exercise_attempted', 'small-llm-runtime', act);
      window.siteAnalytics(right ? 'exercise_passed' : 'exercise_failed', 'small-llm-runtime', act);
    }
  };
}

function label(input) {
  const value = Number(input.value);
  if (input.id === 'r3-weight') return signed(value / 100);
  return fmt(value);
}

function wireRung(index) {
  const panel = $(`rung-${index + 1}`);
  const reveal = predictionFor(panel, index);
  const run = $(`r${index + 1}-run`);
  let ran = false;
  run.addEventListener('click', () => { ran = true; RUNGS[index](); reveal(); });
  panel.querySelectorAll('.poke input').forEach(input => {
    const out = $(`${input.id}-out`);
    input.addEventListener('input', () => {
      if (out) out.textContent = label(input);
      if (input.id === 'r3-shift') $('r3-line').classList.toggle('off', !input.checked);
      if (ran) RUNGS[index]();
      else if (input.id === 'r3-weight') rung3(true);
    });
  });
}

function selectTab(tab, focus) {
  const tabs = [...document.querySelectorAll('.rung-tabs [role="tab"]')];
  for (const other of tabs) {
    const selected = other === tab;
    other.setAttribute('aria-selected', String(selected));
    other.tabIndex = selected ? 0 : -1;
    $(other.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();
}

function wireTabs() {
  const tabs = [...document.querySelectorAll('.rung-tabs [role="tab"]')];
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', event => {
      const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key];
      if (!step) return;
      event.preventDefault();
      selectTab(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
}

if (typeof document !== 'undefined' && $('studio')) {
  wireTabs();
  RUNGS.forEach((_, i) => wireRung(i));
  RUNGS.forEach(drawSetup => drawSetup(true));
}

export { checkDraft };
