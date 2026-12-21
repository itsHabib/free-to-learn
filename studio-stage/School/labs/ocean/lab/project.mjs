import { checkFrames, validate, compare, firstMiss } from '../skills/replay-kit/project/trace.mjs';
import { station, localView, rail, distance } from './project-picture.mjs';
import {
  original,
  tryEdit,
  codeWith,
  sidebar,
  pairOutcome,
  xy,
  displacement,
  findings,
  countMisses,
  suggestion,
} from './project-model.mjs';
import { download } from './record.mjs';
const $ = (id) => document.getElementById(id);
const brief = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text;
};
const show = (id, display) => {
  $(id).hidden = !display;
};
const focus = (el) => {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest' });
};
function tell(id, comment, bad = false) {
  const note = $(id);
  note.hidden = false;
  note.dataset.error = String(bad);
  brief(id, comment);
  focus(note);
}
const attempts = [];
const fixed = { index: 3, edits: false };
const local = { index: 0, edits: false };
let own = false,
  base,
  source,
  edited;
const note = (action, extra = {}) =>
  attempts.push({ action, at: new Date().toISOString(), frame: fixed.index + 1, ...extra });
const state = () => (own ? local : fixed);
const run = () => (own ? (local.edits ? local.after : local.before) : undefined);
const frames = () => (own ? run()?.frames : fixed.edits ? edited : base);
const decimals = (v, count = 3) => Number(v.toFixed(count));

function route() {
  own = location.hash === '#mine';
  for (const id of ['example-heading', 'case', 'save-bar']) show(id, !own);
  for (const id of ['my-heading', 'importer', 'insights']) show(id, own);
  for (const id of ['use-example', 'use-mine']) $(id).removeAttribute('aria-current');
  $(own ? 'use-mine' : 'use-example').setAttribute('aria-current', 'page');
  brief('station', own ? 'Local recording' : 'Summit line');
  brief('witness', own ? 'Measured' : 'Roof centre');
  brief(
    'axis',
    own
      ? 'The white ring is the point you measured. The gold dot is the function’s pin. The view fits both. Read exact pixels from the left and top in the table. The graph measures the gap over time.'
      : 'Positions are pixels from the left and top. The white ring marks the roof. The graph shows the gap between pin and roof over time. Stripes are outside the camera window.'
  );
  brief('show-after', own ? 'Second run' : 'My edit');
  render();
}
function readings(list) {
  const tbody = $('rows');
  tbody.replaceChildren();
  for (const [i, f] of list.entries()) {
    const row = tbody.insertRow();
    const pick = document.createElement('button');
    pick.textContent = i + 1;
    pick.setAttribute('aria-label', 'Show frame ' + (i + 1));
    pick.onclick = () => {
      seek(i);
      focus($('frame'));
    };
    row.insertCell().append(pick);
    for (const item of [
      f.ms + ' ms',
      xy(f.point),
      xy({ x: f.rect.left, y: f.rect.top }),
      f.rect.width + ' × ' + f.rect.height,
      xy(f.seen),
      xy(f.pin),
      decimals(distance(f)) + ' px',
    ]) {
      row.insertCell().textContent = item;
    }
  }
}
function seek(index) {
  const list = frames();
  if (!list) return;
  state().index = Math.max(0, Math.min(list.length - 1, index));
  render(false);
}
function render(rebuild = true) {
  const list = frames();
  show('explorer', !!list);
  show('table', !!list);
  if (!list) return;
  const { index, edits } = state(),
    f = list[index];
  if (rebuild) readings(list);
  $('frame').max = list.length;
  $('frame').value = index + 1;
  const frameLabel = `Frame ${index + 1} / ${list.length} · ${decimals(f.ms / 1000)} s`;
  brief('frame-label', frameLabel);
  $('frame').setAttribute('aria-valuetext', frameLabel);
  $('earlier').disabled = index === 0;
  $('later').disabled = index === list.length - 1;
  $('show-before').setAttribute('aria-pressed', String(!edits));
  $('show-after').setAttribute('aria-pressed', String(edits));
  const hasComparison = own ? !!local.after : !!edited;
  show('display-switch', hasComparison);
  $('show-after').disabled = !hasComparison;
  const outOfView = !own && (f.pin.x < 7 || f.pin.x > 593);
  $('view').innerHTML = own || outOfView ? localView(f) : station(f);
  $('rail').innerHTML = rail(list, index);
  brief('seen', xy(f.seen));
  brief('actual', xy(f.pin));
  brief('gap', displacement(f));
  brief('peak', 'Peak ' + decimals(Math.max(...list.map(distance))) + ' px');
  brief(
    'geometry',
    `Window ${f.rect.width} × ${f.rect.height} px · camera x = ${f.point.x} · y = ${f.point.y}` +
      (outOfView ? ' · Pin beyond the view. Diagram rescaled.' : '')
  );
  brief(
    'speak',
    frameLabel +
      '. ' +
      $('geometry').textContent +
      '. Measured position ' +
      xy(f.seen) +
      '. Pin ' +
      xy(f.pin) +
      '. Offset ' +
      displacement(f) +
      '.'
  );
  for (const [i, row] of Array.from($('rows').rows).entries()) {
    if (i === index) row.setAttribute('aria-current', 'step');
    else row.removeAttribute('aria-current');
  }
  if (own) insights();
  else if (!$('repair').hidden && edited) {
    const model = edited[index];
    brief(
      'current',
      `Frame ${index + 1} · x = ${model.point.x}, left = ${model.rect.left}, width = ${model.rect.width}. Your column is ${decimals(model.pin.x)}. The roof is at ${model.seen.x}.` +
        (edits ? '' : ' Viewing the first run.')
    );
  }
}
$('frame').oninput = (e) => seek(Number(e.target.value) - 1);
$('earlier').onclick = () => seek(state().index - 1);
$('later').onclick = () => seek(state().index + 1);
$('show-before').onclick = () => {
  state().edits = false;
  render();
};
$('show-after').onclick = () => {
  state().edits = true;
  render();
};
$('return-to-pin').onclick = () => {
  $('view').scrollIntoView({ block: 'start' });
  $('frame').focus({ preventScroll: true });
};
$('download-log').onclick = () => download('cabin-7-attempts.json', JSON.stringify(attempts, null, 2));
$('clue').onclick = () => {
  note('hint', { part: 'frames' });
  tell(
    'reply',
    'Look for the same x twice. Step back and forth across those frames. Does the width change?'
  );
};
$('predict').onsubmit = (e) => {
  e.preventDefault();
  const from = Number(e.target.elements.pair.value);
  const match = pairOutcome(from, base);
  note('pair', { from, to: from + 1, match });
  seek(from);
  if (!match) {
    const a = base[from - 1],
      b = base[from];
    return tell(
      'reply',
      `The window stays ${a.rect.width} pixels wide. Camera x changes from ${a.point.x} to ${b.point.x}. Try a pair with the same x.`,
      true
    );
  }
  show('detect', false);
  show('delay-test', true);
  focus($('delay-title'));
};
$('delayed').oninput = () => {
  show('repair-link', false);
  show('late-result', false);
};
$('delay-form').onsubmit = (e) => {
  e.preventDefault();
  const answer = Number($('delayed').value);
  const right = answer === base[3].seen.x;
  note('lag', { answer, right });
  if (!right)
    return tell(
      'late-result',
      answer === base[3].pin.x
        ? 'That was the pin’s column in frame 4. We need the roof itself. Which column did it occupy?'
        : 'Step to frame 4. Use the first number under Roof centre. The second number is the row.',
      true
    );
  seek(4);
  show('repair-link', true);
  tell(
    'late-result',
    `A one-frame delay would give ${answer}. The pin actually reads ${base[4].pin.x}. A single late frame cannot explain the whole recording. Check how the program converted the camera point to pixels.`
  );
};
$('repair-link').onclick = () => {
  show('delay-test', false);
  show('repair', true);
  refresh();
  focus($('repair-title'));
};
function refresh() {
  show('result', false);
  show('keep', false);
  show('transfer', false);
  show('transfer-reply', false);
  try {
    edited = tryEdit($('formula').value, base);
    fixed.edits = true;
  } catch (e) {
    fixed.edits = false;
    edited = undefined;
    brief('current', e.message + ' Viewing the first run.');
  }
  render();
}
$('formula').oninput = refresh;
$('show-clue').onclick = () => {
  note('hint', { part: 'code' });
  tell(
    'result',
    'At x = 0 the pin belongs halfway across the window. Which number in the formula stays 600 when you resize? Which name holds the width right now?'
  );
};
$('edit-pin').onsubmit = (e) => {
  e.preventDefault();
  refresh();
  const code = $('formula').value;
  if (!edited) {
    note('check', { code, valid: false });
    return tell('result', $('current').textContent, true);
  }
  const miss = edited.findIndex((f) => distance(f) > 0.51);
  note('check', { code, valid: true, miss: miss < 0 ? null : miss + 1 });
  if (miss >= 0) {
    seek(miss);
    const f = edited[miss];
    return tell(
      'result',
      `Frame ${miss + 1} · width ${f.rect.width}, x = ${f.point.x}. Your pin is at column ${decimals(f.pin.x)} and the roof is at ${f.seen.x}. Try this frame by hand. Could the same rule handle a change of window size?`,
      true
    );
  }
  show('transfer', true);
  tell(
    'result',
    'All seven pins meet the roof. We allow 0.51 pixels so rounding one column to the nearest pixel still counts. Every window here started at the left edge. Try the next screen.'
  );
};
$('test-transfer').onsubmit = (e) => {
  e.preventDefault();
  const guess = Number($('guess').value),
    code = $('formula').value;
  let row;
  try {
    row = tryEdit(code, [{ ...sidebar, pin: sidebar.seen }])[0];
  } catch (e) {
    note('sidebar', { guess, code, error: e.message });
    return tell('transfer-reply', 'Your expression could not run on the new screen. ' + e.message, true);
  }
  const right = guess === sidebar.seen.x,
    fits = distance(row) <= 0.51;
  note('sidebar', { guess, right, fits, code, returned: row.pin.x });
  if (!right) {
    return tell(
      'transfer-reply',
      guess === 240
        ? '240 is the distance from the picture’s own edge. What came before it on the full screen?'
        : 'Take three quarters of 320, then account for where the picture starts.',
      true
    );
  }
  if (!fits)
    return tell(
      'transfer-reply',
      `You found column 312, but your rule gives ${decimals(row.pin.x)}. Check what happens to left. Return to the expression and retest.`,
      true
    );
  show('keep', true);
  tell(
    'transfer-reply',
    '72 + 0.75 × 320 = 312 pixels. Your rule agrees. Keep the function or try the recorder with your own code.'
  );
};
$('guess').oninput = () => {
  show('keep', false);
  show('transfer-reply', false);
};
$('save-function').onclick = () => {
  try {
    download('label.mjs', codeWith($('formula').value, source), 'text/javascript');
    note('save edit');
  } catch (e) {
    tell('transfer-reply', e.message, true);
  }
};

function insights() {
  const trace = run(),
    miss = firstMiss(trace);
  const { name, line, sha256 } = trace.source;
  const n = countMisses(trace);
  brief('diagnosis', miss < 0 ? 'Every pin meets its mark' : 'The first miss is frame ' + (miss + 1));
  brief(
    'origin',
    `${name} starts at line ${line} · File fingerprint (SHA-256) starts ${sha256.slice(0, 12)}. ${n} of ${trace.frames.length} pins miss by more than 0.51 pixels.`
  );
  brief('why', suggestion(trace));
  $('miss').hidden = miss < 0;
  $('prior').hidden = miss <= 0;
  show('run-comparison', !!local.after);
  if (local.after) brief('run-comparison', findings(local.before, local.after, local.index));
  brief(
    'check-at-source',
    miss < 0
      ? `The measurement and ${name} agree on these ${trace.frames.length} frames. Keep the recording as a reference. Change just one input in a new experiment and take a fresh measurement.`
      : `In your editor find ${name} in the file you gave the recorder. Its path is in the terminal. At frame ${local.index + 1}, point (${xy(trace.frames[local.index].point)}) should land at (${xy(trace.frames[local.index].seen)}). Which value would you change to test your explanation?`
  );
}
$('miss').onclick = () => {
  seek(firstMiss(run()));
  focus($('frame'));
};
$('prior').onclick = () => {
  seek(firstMiss(run()) - 1);
  focus($('frame'));
};
let pending = 0;
function resetFiles(first, keepName = false) {
  pending++;
  if (first) {
    local.before = undefined;
    if (!keepName) $('before').value = '';
    $('after').disabled = true;
    brief('before-info', 'Create one with the recorder below.');
  }
  if (first || !keepName) $('after').value = '';
  brief(
    'after-info',
    first ? 'Open the first file to compare a change.' : 'Select another recording with the same inputs.'
  );
  local.after = undefined;
  local.edits = false;
  show('error', false);
  show('forget', !!local.before);
}
$('forget').onclick = () => {
  resetFiles(true);
  render();
  $('before').focus();
};
for (const key of ['before', 'after']) {
  $(key).onchange = async () => {
    const file = $(key).files[0];
    if (!file) return;
    const first = key === 'before';
    resetFiles(first, true);
    const job = pending;
    render();
    try {
      if (file.size > 192 * 1024 || !/\.json$/i.test(file.name))
        throw Error('Choose a .json recording up to 192 KB. Keep your source code in your editor.');
      const raw = await file.text();
      if (job !== pending) return;
      let input;
      try {
        input = JSON.parse(raw);
      } catch {
        throw Error('The viewer could not read JSON. Choose a recording made with record.mjs.');
      }
      if (Array.isArray(input))
        throw Error(
          'That looks like the frame inputs. Choose the output of record.mjs, for example before.json.'
        );
      const trace = validate(input);
      let change = '';
      if (!first) {
        const { sourceChanged } = compare(local.before, trace);
        change = sourceChanged ? ' · changed file' : ' · same file fingerprint';
      }
      local[key] = trace;
      local.edits = !first;
      const i = firstMiss(trace);
      local.index = i < 0 ? Math.max(0, firstMiss(local.before)) : i;
      const { name, line, sha256 } = trace.source;
      brief(
        key + '-info',
        `${name} · line ${line} · ${sha256.slice(0, 12)} · ${countMisses(trace)}/${trace.frames.length} misses${change}`
      );
      if (first) brief('after-info', 'Ready for another run with the same inputs.');
      $('after').disabled = false;
      show('forget', true);
    } catch (e) {
      if (job !== pending) return;
      $(key).value = '';
      brief('error', e.message + (first ? '' : ' The first recording is still open.'));
      show('error', true);
    }
    render();
  };
}

window.addEventListener('hashchange', () => {
  if (!['#mine', '#cabin', ''].includes(location.hash)) return;
  route();
  window.scrollTo(0, 0);
});
for (const id of ['use-mine', 'use-example']) {
  $(id).onclick = () => {
    if (location.hash === $(id).hash) window.scrollTo(0, 0);
  };
}
async function start() {
  const read = async (file) => {
    const r = await fetch('skills/replay-kit/project/' + file);
    if (!r.ok) throw Error('Missing ' + file + '. Extract the whole project before opening this page.');
    return r.text();
  };
  const inputs = JSON.parse(await read('frames.json'));
  checkFrames(inputs);
  base = original(inputs);
  source = await read('label.mjs');
  brief('example-source', source);
  route();
}
start().catch((e) => {
  brief('load-note', e.message + ' Open the complete offline edition, or serve this project locally.');
  show('load-note', true);
});
