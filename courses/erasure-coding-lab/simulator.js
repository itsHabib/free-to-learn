import { crc32, encode, mul, recover, verify } from './rs-engine.js';
import { examCase, gradeExam } from './exam.js';

const hex = value => value.toString(16).toUpperCase().padStart(2, '0');
const bytes = row => Array.from(row, hex).join(' ');
const check = value => value.toString(16).toUpperCase().padStart(8, '0');
const configs = [
  { text: 'RAID-6 · 4 data + 2 check', kind: 'raid6', k: 4, m: 2 },
  { text: 'RAID-5 · 4 data + 1 check', kind: 'xor', k: 4, m: 1 },
  { text: 'Vandermonde · 4 data + 2 check', kind: 'vandermonde', k: 4, m: 2 },
  { text: 'Cauchy · 4 data + 2 check', kind: 'cauchy', k: 4, m: 2 },
  { text: 'Vandermonde · 6 data + 3 check', kind: 'vandermonde', k: 6, m: 3 },
  { text: 'Cauchy · 6 data + 3 check', kind: 'cauchy', k: 6, m: 3 }
];

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}
function button(label, act, css = 'bench-button') {
  const b = el('button', css, label);
  b.type = 'button';
  b.addEventListener('click', act);
  return b;
}
function selector(label, choices, current, onChange) {
  const wrap = el('label', 'bench-select');
  const control = el('select');
  choices.forEach((choice, i) => {
    const option = el('option', '', choice);
    option.value = String(i);
    control.append(option);
  });
  control.selectedIndex = current;
  control.addEventListener('change', () => onChange(control.selectedIndex));
  wrap.append(el('span', '', label), control);
  return wrap;
}
function message(content, warn = false) {
  const p = el('p', 'bench-message' + (warn ? ' bench-warning' : ''), content);
  p.setAttribute('role', 'status');
  return p;
}
function fresh(config) {
  const { k, m, kind } = config;
  // A sector is scaled to four bytes, so every input to a repair fits on screen.
  const stripes = Array.from({ length: 3 }, (_, sector) => {
    const rows = Array.from({ length: k }, (_, drive) =>
      Uint8Array.from({ length: 4 }, (_, offset) => (29 + sector * 67 + drive * 53 + offset * 31) & 255));
    return encode(rows, m, kind);
  });
  return {
    stripes, checks: stripes.map(stripe => stripe.map(crc32)), down: new Set(),
    unreadable: stripes.map(() => new Set()), changed: stripes.map(() => new Set()),
    scanned: false, results: null, step: 0, drive: 0, sector: 0
  };
}
function shardName(config, i) {
  if (i < config.k) return 'D' + i;
  if (config.kind === 'raid6') return i === config.k ? 'P' : 'Q';
  if (config.kind === 'xor') return 'P';
  return 'C' + (i - config.k);
}
function readSector(state, sector) {
  return state.stripes[sector].map((saved, i) => {
    if (state.down.has(i) || state.unreadable[sector].has(i)) return null;
    const read = saved.slice();
    if (state.changed[sector].has(i)) read[0] ^= 1;
    return read;
  });
}
function solve(state, config, sector) {
  const observed = readSector(state, sector);
  const bad = verify(observed, state.checks[sector]);
  const sources = observed.map((row, i) => bad.includes(i) ? null : row);
  const lost = sources.flatMap((row, i) => row === null ? [i] : []);
  if (sources.length - lost.length < config.k) {
    return { lost, sources, error: (sources.length - lost.length) + ' verified sources remain. Recovery needs ' + config.k + '.' };
  }
  if (!lost.length) return { lost, sources, clean: true };
  const proof = recover(sources, config.k, config.m, config.kind, true);
  if (verify(proof.shards, state.checks[sector]).length) {
    return { lost, sources, error: 'A rebuilt value failed its saved check.' };
  }
  return { ...proof, sources, lost };
}
function matrixView(matrix, label) {
  const tab = el('table', 'bench-matrix');
  tab.append(el('caption', '', label));
  const body = el('tbody');
  for (const row of matrix) {
    const tr = el('tr');
    for (const value of row) tr.append(el('td', value ? 'bench-nonzero' : '', hex(value)));
    body.append(tr);
  }
  tab.append(body);
  return tab;
}
function renderTrace(parent, state, config, result) {
  const step = result.steps[state.step];
  const group = el('div', 'bench-trace');
  group.append(el('h4', '', 'How the bytes came back'),
    el('p', '', 'Read the source rows in this order: ' + result.selected.map(i => shardName(config, i)).join(', ') + '. The grids show bytes in base 16. Row numbers start at one. Apply each operation to both grids. When the left grid has ones down its diagonal and zeros elsewhere, the right grid gives the recovery weights.'));
  const frames = el('div', 'bench-matrices');
  frames.append(matrixView(step.matrix.map(row => row.slice(0, config.k)), 'Source weights'),
    matrixView(step.matrix.map(row => row.slice(config.k)), 'Recovery weights'));
  const status = el('p', 'bench-operation', (state.step + 1) + ' / ' + result.steps.length + ' · ' + step.label);
  status.setAttribute('aria-live', 'polite');
  const buttons = el('div', 'bench-actions');
  function move(amount) {
    state.step += amount;
    // Only replace the grids and labels, keeping the active step control in place.
    const now = result.steps[state.step];
    frames.replaceChildren(matrixView(now.matrix.map(row => row.slice(0, config.k)), 'Source weights'),
      matrixView(now.matrix.map(row => row.slice(config.k)), 'Recovery weights'));
    status.textContent = (state.step + 1) + ' / ' + result.steps.length + ' · ' + now.label;
    previous.disabled = state.step === 0;
    next.disabled = state.step === result.steps.length - 1;
    if (document.activeElement === previous && previous.disabled) next.focus();
    if (document.activeElement === next && next.disabled) previous.focus();
    calculation.hidden = !next.disabled;
  }
  const previous = button('Previous step', () => move(-1));
  const next = button('Next step', () => move(1));
  previous.disabled = state.step === 0;
  next.disabled = state.step === result.steps.length - 1;
  buttons.append(previous, next);
  const target = result.lost.find(i => i < config.k) ?? 0;
  const products = Array.from(result.inverse[target], (weight, j) => {
    const input = result.sources[result.selected[j]][0];
    return { weight, input, product: mul(weight, input) };
  });
  const calculation = el('div', 'bench-equation');
  calculation.append(el('h5', '', 'First byte of ' + shardName(config, target)),
    el('p', '', 'Multiply each source byte by its weight. XOR the products to recover the data byte.'),
    el('code', '', products.map(x => '(' + hex(x.weight) + ' × ' + hex(x.input) + ')').join(' ⊕ ')),
    el('code', '', products.map(x => hex(x.product)).join(' ⊕ ') + ' = ' + hex(result.shards[target][0])));
  if (result.lost.every(i => i >= config.k)) calculation.append(el('p', '', 'Only check rows were lost. Encoding the recovered data again restores those rows.'));
  calculation.hidden = !next.disabled;
  group.append(status, frames, buttons, calculation);
  parent.append(group);
}
function renderResult(parent, state, config) {
  if (!state.results) return;
  const result = state.results[state.sector];
  const blocked = state.results.flatMap((r, i) => r.error ? ['S' + i] : []);
  const touched = state.results.some(r => r.lost.length);
  const summary = blocked.length ? 'Cannot release this file. ' + blocked.join(', ') + ' could not be verified.'
    : touched ? 'Repair verified. Every sector now matches its saved check.' : 'Clean read. Every sector matches its saved check.';
  parent.append(message(summary + ' Faults stay in place so you can inspect the run.', blocked.length > 0));
  parent.append(el('h4', '', 'Sector S' + state.sector + ' result'));
  if (result.error) {
    parent.append(el('p', '', result.error + ' Restore one of the missing sources or obtain another copy.'));
    return;
  }
  if (result.clean) {
    parent.append(el('p', '', 'All drives supplied matching bytes here. This sector needs no repair.'));
    return;
  }
  for (const i of result.lost) {
    parent.append(el('p', 'bench-recovered', shardName(config, i) + '  →  ' + bytes(result.shards[i]) + '   ·   check ' + check(crc32(result.shards[i]))));
  }
  renderTrace(parent, state, config, result);
}

export function mountSimulator(container) {
  let configIndex = 0;
  let state = fresh(configs[0]);
  const panel = el('section', 'bench');
  const choices = el('div', 'bench-choices');
  const rack = el('div', 'bench-rack');
  rack.setAttribute('role', 'group');
  rack.setAttribute('aria-label', 'Select a drive to inspect or change');
  const detail = el('section', 'bench-detail');
  const actions = el('div', 'bench-actions');
  const output = el('div', 'bench-output');
  const layout = selector('Array layout', configs.map(c => c.text), 0, i => {
    configIndex = i;
    state = fresh(configs[i]);
    sectorSelect.querySelector('select').selectedIndex = 0;
    draw();
  });
  const sectorSelect = selector('Inspect sector', ['S0 · first sector', 'S1 · second sector', 'S2 · third sector'], 0, i => {
    state.sector = i;
    state.step = 0;
    draw();
  });
  choices.append(layout, sectorSelect);
  const scan = button('Scan saved checks', () => { state.scanned = true; draw(); });
  const repair = button('Run verified repair', () => {
    state.scanned = true;
    state.step = 0;
    state.results = state.stripes.map((_, i) => solve(state, configs[configIndex], i));
    draw();
  }, 'bench-button bench-primary');
  actions.append(scan, repair, button('Clear faults', () => {
    const oldSector = state.sector;
    state = fresh(configs[configIndex]);
    state.sector = oldSector;
    draw();
  }));
  panel.append(el('p', '', 'Each drive stores three small sectors, labeled S0 to S2. Select a drive, change a fault, then try a repair. A dead drive loses all three sectors. An unreadable sector loses just one.'), choices, rack, detail, actions, output);
  container.replaceChildren(panel);
  function draw(focusKey) {
    const config = configs[configIndex];
    const s = state.sector;
    const observation = readSector(state, s);
    rack.replaceChildren();
    observation.forEach((row, i) => {
      const tile = button('', () => { state.drive = i; draw('tile-' + i); }, 'bench-tile');
      const name = shardName(config, i);
      const isDown = state.down.has(i);
      const mismatch = row && state.scanned && crc32(row) !== state.checks[s][i];
      const status = isDown ? 'Offline' : !row ? 'Unreadable' : mismatch ? 'Mismatch' : state.scanned ? 'Checked' : 'Readable';
      tile.setAttribute('aria-pressed', String(i === state.drive));
      tile.setAttribute('aria-label', name + ', S' + s + ', ' + status);
      tile.dataset.focus = 'tile-' + i;
      if (!row || mismatch) tile.classList.add('bench-fault');
      tile.append(el('strong', '', name), el('span', 'bench-drive-type', i < config.k ? 'DATA' : 'CHECK'), el('span', 'bench-drive-status', status));
      rack.append(tile);
    });
    const d = state.drive;
    const observed = observation[d];
    const name = shardName(config, d);
    detail.replaceChildren(el('h4', '', name + ' · sector S' + s),
      el('p', 'bench-read', 'Bytes read   ' + (observed ? bytes(observed) : '—')));
    if (state.scanned) detail.append(el('p', 'bench-checks',
      'Saved check ' + check(state.checks[s][d]) + '   /   read check ' + (observed ? check(crc32(observed)) : 'unavailable')));
    const edit = el('div', 'bench-actions');
    function toggle(key, label, set, disabled = false) {
      const b = button(label, () => {
        if (set.has(d)) set.delete(d); else set.add(d);
        state.scanned = false;
        state.results = null;
        state.step = 0;
        draw(key);
      });
      b.setAttribute('aria-pressed', String(set.has(d)));
      b.disabled = disabled;
      b.dataset.focus = key;
      edit.append(b);
    }
    toggle('drive', 'Drive offline', state.down);
    toggle('ure', 'Sector unreadable', state.unreadable[s], state.down.has(d));
    toggle('rot', 'Flip one bit', state.changed[s], !observed);
    detail.append(edit);
    output.replaceChildren();
    if (state.scanned && !state.results) {
      const bad = verify(observation, state.checks[s]);
      const missing = observation.flatMap((x, i) => x === null ? [shardName(config, i)] : []);
      output.append(message('Sector S' + s + ' scan. Unreadable: ' + (missing.join(', ') || 'none') +
        '. Changed: ' + (bad.map(i => shardName(config, i)).join(', ') || 'none') + '. Repair sets both groups aside.', bad.length + missing.length > 0));
    }
    renderResult(output, state, config);
    if (focusKey) panel.querySelector('[data-focus="' + focusKey + '"]')?.focus();
  }
  draw();
}

const caseIds = ['invoice', 'archive'];
const examStorage = 'ftl.erasure.exam.v1';
const predictionLabels = { recover: 'Enough to recover', stop: 'Need another copy' };
const actionLabels = { repair: 'Repair and verify', hold: 'Hold the release' };

function readExamLog() {
  try {
    const saved = JSON.parse(localStorage.getItem(examStorage) || '[]');
    return Array.isArray(saved) ? saved.filter(entry => entry && caseIds.includes(entry.id) &&
      Object.hasOwn(predictionLabels, entry.prediction) && (entry.type === 'prediction' ||
      (entry.type === 'submission' && Object.hasOwn(actionLabels, entry.action) && Array.isArray(entry.quarantine)))) : [];
  } catch { return []; }
}

function renderEvidence(c, selections, toggleSelection) {
  const evidence = el('div', 'bench-evidence');
  evidence.append(el('h4', '', 'Compare the saved and read checks'),
    el('p', '', 'A check is a short value computed from the bytes. The saved value comes from a separate trusted manifest. Mark each readable drive whose two values differ.'));
  const table = el('table', 'bench-crcs');
  const head = el('thead');
  const header = el('tr');
  for (const title of ['Drive', 'Saved', 'Read', 'Set aside']) header.append(el('th', '', title));
  head.append(header);
  const body = el('tbody');
  c.observed.forEach((row, i) => {
    const tr = el('tr');
    const name = el('th', '', c.names[i]);
    name.scope = 'row';
    const inputCell = el('td');
    if (row) {
      const flag = el('input');
      flag.type = 'checkbox';
      flag.checked = selections.includes(i);
      flag.setAttribute('aria-label', 'Set aside ' + c.names[i]);
      flag.addEventListener('change', () => toggleSelection(i, flag.checked));
      inputCell.append(flag);
    } else inputCell.textContent = 'Offline';
    tr.append(name, el('td', '', check(c.checksums[i])), el('td', '', row ? check(crc32(row)) : '—'), inputCell);
    body.append(tr);
  });
  table.append(head, body);
  evidence.append(table);
  return evidence;
}

export function mountExam(container, onPass = () => {}) {
  const log = readExamLog();
  let saveWarning = false;
  function savedPass(id) {
    return log.some(entry => entry.id === id && entry.type === 'submission' && gradeExam(id, entry).passed);
  }
  let index = Math.max(0, caseIds.findIndex(id => !savedPass(id)));
  let choice = '', quarantine = [], status = null, everPassed = false;
  const panel = el('section', 'bench bench-exam');
  container.replaceChildren(panel);
  function record(entry) {
    log.push(entry);
    try { localStorage.setItem(examStorage, JSON.stringify(log)); } catch { saveWarning = true; }
  }
  function open(i) {
    index = i;
    const id = caseIds[index];
    const prior = log.filter(e => e.id === id);
    const latest = prior.at(-1);
    const completed = prior.find(e => e.type === 'submission' && gradeExam(id, e).passed);
    choice = latest?.prediction || '';
    quarantine = latest?.quarantine ? [...latest.quarantine] : [];
    status = completed ? gradeExam(id, completed) : null;
    everPassed = Boolean(completed);
    draw();
  }
  function draw(focusTarget) {
    const c = examCase(caseIds[index]);
    const prior = log.filter(e => e.id === c.id);
    const outcomes = el('div', 'bench-actions');
    panel.replaceChildren(el('h3', '', 'Case ' + (index + 1) + ' of 2 · ' + c.title), el('p', '', c.ticket));
    const rack = el('div', 'bench-exam-rack');
    c.observed.forEach((row, i) => {
      const item = el('div', 'bench-small-drive' + (row ? '' : ' bench-offline'));
      item.append(el('b', '', c.names[i]), el('small', '', row ? 'Reads' : 'Offline'));
      rack.append(item);
    });
    panel.append(rack, el('p', 'bench-caption', 'D holds data. C holds check bytes. A readable drive may still return changed bytes.'));
    panel.append(el('h4', '', prior.length ? 'Your prediction' : 'Can you recover every data byte?'));
    for (const [id, label] of Object.entries(predictionLabels)) {
      const b = button(label, () => {
        choice = id;
        status = null;
        record({ id: c.id, type: 'prediction', prediction: choice, question: c.ticket });
        draw('inspect');
      });
      b.setAttribute('aria-pressed', String(choice === id));
      b.disabled = everPassed;
      outcomes.append(b);
    }
    panel.append(outcomes);
    if (prior.length) {
      const evidence = renderEvidence(c, quarantine, (i, selected) => {
        quarantine = quarantine.filter(x => x !== i);
        if (selected) quarantine.push(i);
        status = null;
        const feedback = panel.querySelector('.bench-verdict');
        if (feedback) feedback.replaceChildren();
      });
      evidence.tabIndex = -1;
      evidence.dataset.examFocus = 'inspect';
      if (everPassed) evidence.querySelectorAll('input').forEach(input => { input.disabled = true; });
      panel.append(evidence, el('h4', '', 'Choose the release decision'));
      const actions = el('div', 'bench-actions');
      for (const [action, label] of Object.entries(actionLabels)) {
        const b = button(label, () => {
          const entry = { id: c.id, type: 'submission', prediction: choice, quarantine: [...quarantine], action, question: c.ticket };
          status = gradeExam(c.id, entry);
          everPassed = status.passed;
          record(entry);
          draw('verdict');
          if (everPassed && caseIds.every(savedPass)) onPass();
        }, 'bench-button' + (action === 'repair' ? ' bench-primary' : ''));
        b.disabled = everPassed;
        actions.append(b);
      }
      panel.append(actions);
    }
    const verdict = el('div', 'bench-verdict');
    verdict.tabIndex = -1;
    verdict.dataset.examFocus = 'verdict';
    if (status) {
      verdict.append(message(status.feedback, !status.passed));
      if (status.verified) {
        const data = status.shards.slice(0, c.k).map(row => String.fromCharCode(...row));
        verdict.append(el('p', 'bench-equation', data.join('   ')));
      }
    }
    panel.append(verdict);
    if (everPassed && index === 0) {
      panel.append(button('Open archive handoff', () => {
        open(1);
        const heading = panel.querySelector('h3');
        heading.tabIndex = -1;
        heading.focus();
      }, 'bench-button bench-primary'));
    }
    if (caseIds.every(savedPass)) {
      panel.append(message('Transfer exam passed. You released the verified invoice and held the incomplete archive.'));
      if (index === 1) panel.append(button('Review invoice restore', () => open(0)));
    }
    const attempts = log.filter(e => e.id === c.id);
    if (attempts.length) {
      const history = el('details', 'bench-history');
      history.append(el('summary', '', 'Your attempts (' + attempts.length + ')'));
      const entries = el('ol');
      for (const entry of attempts) {
        const guess = predictionLabels[entry.prediction];
        const outcome = entry.type === 'submission' ? gradeExam(c.id, entry) : null;
        const names = entry.quarantine?.map(i => c.names[i]).join(', ');
        const line = outcome ? guess + ' · Set aside ' + (names || 'none') + ' · ' + actionLabels[entry.action] + ' · ' + (outcome.passed ? 'Passed' : 'Revise')
          : 'Prediction · ' + guess;
        entries.append(el('li', '', line));
      }
      history.append(entries);
      panel.append(history);
    }
    if (saveWarning) panel.append(message('This browser could not save your attempts. They are available here until you leave this lesson.', true));
    if (focusTarget) panel.querySelector('[data-exam-focus="' + focusTarget + '"]')?.focus();
  }
  open(index);
}
