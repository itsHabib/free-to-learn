import { cameraWords, lanes, trace } from './warp-banks.mjs';

const el = id => document.getElementById(id);
const key = 'tiny-gpu.warp-banks.v1.';
let camera = false;
let run;
let tick = 0;

function cell(n, state, style, selected) {
  const box = document.createElement('span');
  box.className = ['cell', style, selected ? 'selected' : ''].join(' ');
  const mark = document.createElement('b');
  mark.textContent = state;
  box.append(String(n), mark);
  return box;
}

function count(n, noun) {
  return n + ' ' + noun + (n === 1 ? '' : 's');
}

function render() {
  const frame = run.frames[tick];
  const read = frame.kind === 'read';
  const x = Number(el('pixel').value);
  const stride = Number(el('stride').value);
  const split = Number(el('split').value);
  el('phase').textContent = read ? 'Shared read' : 'Colour adjustment';
  el('cycle').textContent = 'Cycle ' + (tick + 1) + ' of ' + run.frames.length;
  const lines = ['if (x < ' + split + ')    shade = shade + 1', 'else           shade = shade - 1',
    camera ? 'correction = table[cameraWord[x]]' : 'correction = table[x * ' + stride + ']'];
  el('live-code').replaceChildren(...lines.map((text, i) => {
    const span = document.createElement('span');
    span.textContent = text;
    if (['add', 'subtract', 'read'][i] === frame.kind) span.className = 'current';
    return span;
  }));
  el('seek').value = tick + 1;
  el('seek').setAttribute('aria-valuetext', el('cycle').textContent);
  el('prev').disabled = tick === 0;
  el('next').disabled = tick === run.frames.length - 1;
  const done = new Set(read ? run.frames.slice(run.arms, tick).flatMap(f => f.active) : []);
  el('lanes').replaceChildren(...lanes.map(n => {
    const active = frame.active.includes(n);
    let state = 'off';
    if (read) state = done.has(n) ? 'done' : 'wait';
    if (active) state = { add: '+1', subtract: '−1', read: 'read' }[frame.kind];
    return cell(n, state, active ? 'live' : state === 'wait' ? 'wait' : '', n === x);
  }));
  const bank = run.words[x] % 32;
  el('banks').replaceChildren(...run.queues.map((q, n) => {
    const serving = read && frame.round < q.length;
    return cell(n, read ? Math.max(0, q.length - frame.round - 1) : '—', serving ? 'live' : '', read && n === bank);
  }));
  if (read) {
    const service = frame.served.find(s => s.bank === bank);
    const verb = frame.active.includes(x) ? 'receives its word now' : done.has(x) ? 'already has its word' : 'is waiting';
    const word = run.words[x];
    el('detail').textContent = 'Pixel ' + x + ' wants word ' + word + ' in bank ' + bank + ' and ' + verb + '. ' +
      (service ? 'This bank serves word ' + service.word + ' to ' + count(service.readers.length, 'lane') +
        ' on this tick. Words still queued here: ' + Math.max(0, run.queues[bank].length - frame.round - 1) + '.' : 'Its bank is idle.');
    el('action').textContent = 'Read round ' + (frame.round + 1) + '. ' + count(frame.served.length, 'bank') +
      (frame.served.length === 1 ? ' sends to ' : ' send to ') + count(frame.active.length, 'lane') +
      '. All lanes joined this read after the branch.';
  } else {
    const verb = frame.kind === 'add' ? 'add' : 'subtract';
    const group = frame.active.length === 1 ? 'Lane ' + frame.active[0] + ' ' + verb + 's'
      : 'Lanes ' + frame.active[0] + '–' + frame.active.at(-1) + ' ' + verb;
    el('action').textContent = group + ' one. Only the marked lanes change shade. The banks are idle.';
    el('detail').textContent = 'Pixel ' + x + (frame.active.includes(x) ? ' changes shade on this tick.' : ' sits out this instruction.');
  }
}

function startTrace() {
  run = trace({ split: Number(el('split').value), stride: Number(el('stride').value), ...(camera && { words: cameraWords }) });
  tick = 0;
  el('seek').max = run.frames.length;
  el('bill').textContent = count(run.arms, 'occupied branch path') + ' + ' + count(run.rounds, 'read round') + ' = ' + run.frames.length + ' cycles.';
  render();
}

for (const n of lanes) el('pixel').add(new Option(String(n)));
el('pixel').onchange = render;
el('seek').oninput = () => { tick = Number(el('seek').value) - 1; render(); };
el('prev').onclick = () => { tick--; render(); };
el('next').onclick = () => { tick++; render(); };
el('split').onchange = startTrace;
el('stride').onchange = () => { camera = false; startTrace(); };
el('camera').onclick = () => {
  camera = true;
  el('split').value = '16';
  el('stride').value = 'camera';
  startTrace();
  tick = run.arms;
  render();
  el('cycle').scrollIntoView({ block: 'start' });
  el('seek').focus({ preventScroll: true });
};

const attempts = [];
function showRecord(record) {
  attempts.push(record);
  const li = document.createElement('li');
  li.textContent = record.question + ' Your count: ' + record.answer + '. Measured: ' + record.actual + '.';
  el('attempts').append(li);
}

function save(id, answer, actual) {
  const question = el(id + '-question').textContent;
  const record = { version: 1, id, question, answer, actual, time: new Date().toISOString(),
    kernel: id === 'transfer' ? 'if (x < 16) add one, else subtract one; read table[cameraWord[x]]'
      : el('kernel-title').closest('section').querySelector('pre').textContent,
    inputs: { split: 16, words: id === 'transfer' ? cameraWords : trace().words },
    assisted: attempts.some(prior => prior.id === id) };
  try {
    localStorage.setItem(key + crypto.randomUUID(), JSON.stringify(record));
    showRecord(record);
    el('error').textContent = '';
    return true;
  } catch {
    const message = 'This browser could not save your prediction. Allow local storage and submit again.';
    el(id === 'opening' ? 'error' : 'transfer-feedback').textContent = message;
    return false;
  }
}

function reveal(first) {
  el('work').hidden = false;
  el('opening').hidden = true;
  el('verdict').textContent = 'Your first count was ' + first + '. The strip takes ' + trace().frames.length +
    ' model cycles. Step through one tick at a time to find where the work goes.';
  startTrace();
}
el('opening').onsubmit = e => {
  e.preventDefault();
  const answer = Number(el('guess').value);
  if (!save('opening', answer, trace().frames.length)) return;
  reveal(answer);
  el('trace-title').focus();
};
el('transfer').onsubmit = e => {
  e.preventDefault();
  const answer = Number(el('answer').value);
  const actual = trace({ words: cameraWords }).frames.length;
  if (!save('transfer', answer, actual)) return;
  el('transfer-feedback').textContent = (answer === actual ? 'Your count matches. ' : 'You counted ' + answer + '. ') +
    'Two branch ticks, then two read ticks. Banks 0 and 1 work together. Each has two different words. ' +
    'Each word reaches eight pixels at once, a broadcast. Total: ' + actual + '.';
  el('camera').hidden = false;
};
el('export').onclick = () => {
  const blob = new Blob([JSON.stringify(attempts, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'warp-predictions.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const cameraOption = new Option('Camera table', 'camera');
cameraOption.disabled = true;
cameraOption.hidden = true;
el('stride').add(cameraOption);
try {
  const records = Object.keys(localStorage).filter(k => k.startsWith(key))
    .map(k => JSON.parse(localStorage.getItem(k))).sort((a, b) => a.time.localeCompare(b.time));
  for (const r of records) showRecord(r);
  const first = records.find(r => r.id === 'opening');
  if (first) reveal(first.answer);
  if (records.some(r => r.id === 'transfer')) el('camera').hidden = false;
} catch {
  el('error').textContent = 'Saved predictions could not be read on this device.';
}
