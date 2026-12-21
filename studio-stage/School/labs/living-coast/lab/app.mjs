import { chapters, practice, assess, hintsFor, raceForecast } from '../practice.mjs';
import { el, glyph, pad, safe, text, escapeMessage, download } from './dom.mjs';
import { notebook } from './log.mjs';
import { missingInput } from './readout.mjs';
import { setupPlayer } from './player.mjs';
import { helpSummary, logPanel, projectPanel, openDrawer, sections } from './guide.mjs';

for (const node of document.querySelectorAll('[data-icon]'))
  node.insertAdjacentHTML('afterbegin', glyph(node.dataset.icon));
let storage;
try {
  storage = window.localStorage;
} catch {
  /* The log reports disabled storage. */
}
const book = notebook(storage);
const memoryHelp = new Set();
// Keep each unfinished form in this tab, including its exact case and visible hint.
// Only a successfully recorded answer retires the form.
const drafts = new Map();
let unit = 1,
  page = 'predict',
  kind = 'prediction',
  currentKey = '';
let dialogGeneration = 0;
const current = () => chapters[unit - 1];
const player = setupPlayer({ begin, loaded });
const choices = el('chapter');
choices.innerHTML = chapters
  .map((x, i) => '<option value="' + (i + 1) + '">' + pad(i + 1) + ' · ' + x.title + '</option>')
  .join('');

function tell(message) {
  text('status', message);
}
function help(note) {
  const token = unit + '-' + note;
  if (memoryHelp.has(token)) return;
  try {
    book.append({ type: 'help', unit, note });
    memoryHelp.add(token);
  } catch (error) {
    escapeMessage(error.message);
  }
}
function forecasting() {
  return unit === 5 && Boolean(player.snapshot().traceId);
}

function draftKey() {
  if (page !== 'predict' || !forecasting()) return page + unit;
  const { traceId, config } = player.snapshot();
  return 'forecast-' + traceId + JSON.stringify(config);
}

function beforePrediction(note) {
  if (forecasting()) {
    const { traceId, missing, config } = player.snapshot();
    const answered = book.answers(5, 'forecast').some(({ scene }) =>
      scene.traceId === traceId && scene.missing === missing &&
      JSON.stringify(scene.config) === JSON.stringify(config),
    );
    if (!answered) help(note + ' on the imported race, input ' + missing);
    return;
  }
  if (book.answers(unit, 'prediction').length) return;
  const source = unit === 6 && player.snapshot().traceId ? ' (imported race)' : '';
  help(note + source);
}
function begin() {
  if (page === 'predict') openPage('inspect', false);
}
function heading() {
  choices.value = unit;
  el('chapter-name').innerHTML = '<b>' + pad(unit) + ' / 06</b>' + current().title;
  el('prev').disabled = unit === 1;
  el('next').disabled = unit === chapters.length;
  document.title = current().title + ' · Build a Living Coast';
}

function navigate(next) {
  if (!Number.isInteger(next) || next < 1 || next > chapters.length) return;
  unit = next;
  heading();
  player.setLesson(unit);
  openPage('predict', false);
  escapeMessage(book.warning);
}

function loaded(next, section) {
  unit = next;
  history.replaceState(null, '', '#lesson-' + unit);
  heading();
  player.setLesson(unit, true);
  openPage(section, false);
}

function openPage(next, focus = true) {
  if (next !== 'predict')
    beforePrediction('Opened ' + (next === 'inspect' ? 'Inspect' : 'Apply') + ' before predicting');
  page = next;
  if (focus) player.pause();
  for (const button of document.querySelectorAll('[data-page]')) {
    if (button.dataset.page === next) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
  const draft = drafts.get(draftKey());
  if (draft) {
    currentKey = draft.key;
    kind = draft.kind;
    el('task').replaceChildren(...draft.nodes);
    if (kind === 'forecast' && el('miss').valueAsNumber !== player.snapshot().missing) ask('f5');
  } else if (page === 'predict' && forecasting()) {
    kind = 'forecast';
    ask('f5');
  } else if (page === 'predict') {
    kind = 'prediction';
    const existing = book.answers(unit, kind)[0];
    if (existing) showResult(existing);
    else ask('p' + unit);
  } else if (page === 'inspect') {
    const ch = current();
    el('task').innerHTML =
      '<h1>' +
      ch.title +
      '</h1><p class="intro">' +
      ch.task +
      '</p>' +
      '<div class="instrument"><p class="eyebrow" id="live-state"></p><h2 id="live-title"></h2>' +
      '<div class="instrument-controls" id="instruments"></div></div>' +
      '<p class="question" id="experiment">' +
      ch.try +
      '</p><p class="body">' +
      ch.principle +
      '</p>' +
      '<div class="buttons"><button class="primary" data-go="apply">Try a new case ' +
      glyph('right') +
      '</button></div>' +
      '<button class="link" data-open="guide">Read the worked example</button>';
  } else {
    const last = book.answers(unit, 'practice').at(-1);
    if (last?.correct) {
      kind = 'transfer';
      const transfer = book.answers(unit, kind).at(-1);
      if (transfer) showResult(transfer);
      else ask('t' + unit);
    } else {
      kind = 'practice';
      if (last) showResult(last);
      else ask('a' + unit);
    }
  }
  player.setMode(page);
  if (focus) focusTask();
}

function focusTask() {
  const head = el('task').querySelector('h1,h2');
  if (!head) return;
  head.tabIndex = -1;
  head.focus({ preventScroll: true });
  if (matchMedia('(max-width:870px)').matches)
    el(page === 'inspect' ? 'stage' : 'activity').scrollIntoView({ block: 'start' });
}

function ask(key) {
  currentKey = key;
  const forecast = key === 'f5';
  const { trace, missing } = player.snapshot();
  const q = forecast ? raceForecast(missing) : practice[key],
    ch = current();
  const prediction = q.predict;
  const repair = key.endsWith('b');
  const title = prediction
    ? ch.headline
    : kind === 'transfer'
      ? 'Try a different case'
      : repair
        ? 'Try the repair'
        : 'Check the rule';
  const lead = forecast
    ? '<p class="intro">Your imported race gives both riders’ positions at each step. Riders push nearby fish away. Suppose one player misses both pushes for a step. State 0 comes before input 0.</p>'
    : prediction
      ? '<p class="intro">' + (unit === 6 ? 'This question uses the starter school. ' : '') +
        ch.lead + '</p>'
      : '';
  const item = q.options
    ? '<p class="question" id="prompt">' +
      q.prompt +
      '</p><fieldset aria-labelledby="prompt">' +
      q.options
        .map(
          (opt, i) =>
            '<label class="choice"><input type="radio" name="answer" value="' +
            i +
            '" required><span>' +
            safe(opt) +
            '</span></label>',
        )
        .join('') +
      '</fieldset>'
    : '<label class="numeric question">' +
      safe(q.prompt) +
      '<input type="text" name="answer" aria-describedby="answer-error" autocomplete="off" placeholder="Your number" required></label>' +
      '<p id="answer-error" class="note" role="alert" hidden></p>';
  el('task').innerHTML =
    '<h1>' +
    title +
    '</h1>' +
    lead +
    '<form id="answer-form">' +
    (forecast
      ? missingInput(trace.frames.length, missing) +
        '<button type="button" id="preview-input" class="outline">Show the school before this input</button>'
      : '') +
    item +
    '<div class="buttons"><button class="primary" type="submit">' +
    (prediction ? 'Record prediction' : 'Check answer') +
    ' ' +
    glyph('right') +
    '</button>' +
    '<button id="hint" type="button" aria-controls="hint-text">' +
    glyph('hint') +
    'Hint</button></div></form>' +
    '<p class="hint" id="hint-text" role="status" hidden></p>' +
    (forecast ? '<button type="button" class="link" id="drop">Drop input without predicting</button>' : '') +
    (prediction
      ? '<p class="subtle">This prediction is unscored. Follow only changes the view. Using Play, Range or Inspect before predicting records help.</p>'
      : '<button class="link" data-open="guide">Review “' + ch.section + '”</button>');
  drafts.set(draftKey(), { key, kind, nodes: [...el('task').children], hint: 0 });
  if (forecast) el('answer-form').oninput = updateForecast;
}

function updateForecast(event) {
  const field = el('miss');
  if (event.target !== field || !field.validity.valid) return;
  const q = raceForecast(field.valueAsNumber);
  text('prompt', q.prompt);
  for (const choice of el('answer-form').querySelectorAll('[name=answer]')) {
    choice.checked = false;
    choice.nextElementSibling.textContent = q.options[choice.value];
  }
}

function showResult(entry) {
  const q = entry;
  const t = q.prediction
    ? 'Your prediction'
    : q.correct
      ? 'Your answer fits'
      : 'Check the difference';
  const btn = (action, label) =>
    '<button data-action="' +
    action +
    '" class="primary">' +
    label +
    ' ' +
    glyph('right') +
    '</button>';
  const forward = () => {
    if (q.kind === 'forecast') return btn('inspect-forecast', 'Inspect this step');
    if (q.prediction) return btn('inspect', 'Inspect this step');
    if (!q.correct) return btn('repair', 'Try a fresh case');
    if (kind === 'practice') return btn('transfer', 'Apply the idea');
    return unit < 6 ? btn('next', 'Next lesson') : btn('project', 'Open the project');
  };
  el('task').innerHTML =
    '<h1>' +
    t +
    '</h1><p class="body">' +
    safe(q.prompt) +
    '</p>' +
    '<div class="result ' +
    (q.correct || q.prediction ? '' : 'repair') +
    '">' +
    '<p class="eyebrow">Attempt ' +
    q.try +
    '</p>' +
    (q.help.length ? '<p class="note">' + safe(helpSummary(q)) + '</p>' : '') +
    '<p>Your choice · <strong>' +
    safe(q.answer) +
    '</strong></p>' +
    '<p>Result · <strong>' +
    safe(q.expected) +
    '</strong></p><p>' +
    safe(q.explanation) +
    '</p></div>' +
    forward() +
    '<button class="link" data-open="guide">Review “' +
    current().section +
    '”</button>';
  currentKey = q.key;
  tell(t + '. ' + q.explanation);
}

function showAnswerError(form, error) {
  const message = el('answer-error');
  if (!message) throw error;
  message.hidden = false;
  message.textContent = error.message;
  const field = form.elements.answer;
  field.setAttribute('aria-invalid', 'true');
  field.oninput = () => {
    field.removeAttribute('aria-invalid');
    message.hidden = true;
  };
  field.focus({ preventScroll: true });
  message.scrollIntoView({ block: 'center' });
}

async function submit(event) {
  event.preventDefault();
  const form = event.target;
  try {
    const value = new FormData(form).get('answer');
    const { tick, config, fish, traceId, trace, missing } = player.snapshot();
    const scene = { tick, config, fish };
    let question;
    if (kind === 'forecast') {
      const measured = await player.compareInput(missing);
      if (!measured || !form.isConnected) return;
      Object.assign(scene, { traceId, inputs: trace.frames.length, missing, first: measured.first });
      question = raceForecast(missing, measured.first);
    }
    let result;
    try {
      result = assess(currentKey, value, question);
    } catch (error) {
      return showAnswerError(form, error);
    }
    const prior = book.answers(unit, kind);
    const assistance = book.assistance(unit);
    if (kind === 'forecast' && book.answers(unit, 'prediction').length)
      assistance.push('Saw the starter prediction result');
    if (kind === 'prediction' && book.answers(unit, 'forecast').length)
      assistance.push('Saw a result on an imported race');
    if (prior.length) assistance.push('Saw feedback on an earlier case');
    const item = book.append({
      type: 'answer',
      unit,
      kind,
      ...result,
      try: prior.length + 1,
      help: assistance,
      scene,
    });
    drafts.delete(draftKey());
    escapeMessage('');
    showResult(item);
    focusTask();
  } catch (error) {
    escapeMessage(error.message);
    event.target.elements.answer?.focus?.();
  }
}

function suggest() {
  const draft = drafts.get(draftKey());
  const hints = hintsFor(currentKey);
  const note = hints[draft.hint];
  const source = kind === 'forecast'
    ? 'input ' + player.snapshot().missing + ' in an imported race'
    : currentKey;
  help('Hint on ' + source + ' · ' + note);
  el('hint-text').hidden = false;
  text('hint-text', note);
  draft.hint = (draft.hint + 1) % hints.length;
  text('hint', draft.hint ? 'Next hint' : 'First hint');
  el('hint-text').scrollIntoView({ block: 'nearest' });
}

async function open(kindToOpen) {
  player.pause();
  const ticket = ++dialogGeneration;
  if (kindToOpen === 'log') {
    openDrawer('Logbook', logPanel(book));
    return;
  }
  if (kindToOpen === 'project') {
    beforePrediction('Opened the project before predicting');
    openDrawer('Edit the project', projectPanel(unit));
    return;
  }
  help('Opened the field guide');
  const title = pad(unit) + ' · ' + current().title;
  openDrawer(title, '<p>Opening the local guide…</p>');
  try {
    const response = await fetch('./lessons/' + pad(unit) + '.md');
    if (!response.ok) throw new Error();
    const source = await response.text();
    if (ticket !== dialogGeneration || !el('drawer').open) return;
    openDrawer(
      title,
      sections(source) + '<button class="primary" data-action="close">Return to the lab</button>',
    );
  } catch {
    if (ticket === dialogGeneration && el('drawer').open)
      openDrawer(title, '<p>Open lessons/' + pad(unit) + '.md from your local course folder.</p>');
  }
}

function changeLesson(number) {
  history.pushState(null, '', '#lesson-' + number);
  navigate(number);
  window.scrollTo(0, 0);
}
function fromURL() {
  const number = Number(location.hash.match(/^#lesson-([1-6])$/)?.[1] ?? 1);
  navigate(number);
}
window.addEventListener('popstate', fromURL);
el('prev').onclick = () => changeLesson(unit - 1);
el('next').onclick = () => changeLesson(unit + 1);
choices.onchange = () => changeLesson(Number(choices.value));
el('task').addEventListener('submit', submit);
el('dismiss').onclick = () => escapeMessage('');
for (const id of ['guide', 'project', 'log']) el(id).onclick = () => open(id);
el('close').onclick = () => el('drawer').close();

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'hint') suggest();
  if (b.hasAttribute('data-zoom')) {
    const diagram = b.previousElementSibling;
    const zoom = diagram.classList.toggle('zoom');
    b.setAttribute('aria-expanded', String(zoom));
    b.textContent = zoom ? 'Fit diagram to page' : 'Enlarge diagram';
    if (zoom) diagram.focus();
  }
  if (b.id === 'capture-step') player.captureStep();
  if (b.id === 'save-log') download('coast-log.json', book.exportText());
  if (b.dataset.page || b.dataset.go) openPage(b.dataset.page || b.dataset.go);
  if (b.dataset.open) open(b.dataset.open);
  switch (b.dataset.action) {
    case 'close':
      el('drawer').close();
      break;
    case 'inspect-forecast': {
      const { missing } = player.snapshot();
      openPage('inspect');
      player.dropInput(missing, missing + 1);
      break;
    }
    case 'inspect':
      openPage('inspect');
      break;
    case 'project':
      open('project');
      break;
    case 'next':
      changeLesson(unit + 1);
      break;
    case 'transfer':
      kind = 'transfer';
      ask('t' + unit);
      focusTask();
      break;
    case 'repair':
      ask(currentKey.endsWith('b') ? currentKey.slice(0, -1) : currentKey + 'b');
      focusTask();
      break;
  }
});
fromURL();
