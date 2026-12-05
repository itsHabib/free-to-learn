// Five-step Watch & Poke studio. Predict first, then run the real model.
import { STEPS, SUM_DRIVES } from './studio-steps.js';
import { curveRepair, lagrange, copiesVersusChecks, byteMath, bitRot } from './studio-model.js';

const studio = document.getElementById('studio');
const room = document.getElementById('lesson-room');
const wantsLessons = room !== null && (new URLSearchParams(location.search).has('lessons') || location.hash !== '');
if (!wantsLessons) {
  studio.hidden = false;
  if (room) room.hidden = true;
  mount();
}

function mount() {
  const $ = id => document.getElementById(id);
  const svg = $('picture');
  const key = 'ftl.erasure-studio.attempts.v1';
  let attempts = [];
  try { attempts = JSON.parse(localStorage.getItem(key) ?? '[]').filter(a => a && typeof a.step === 'string'); } catch { attempts = []; }
  let index = 0, ran = null;

  STEPS.forEach((step, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = (i + 1) + '. ' + step.title;
    b.addEventListener('click', () => show(i));
    $('studio-tabs').append(b);
  });
  $('knob').addEventListener('input', () => { clear(); draw(); });
  $('toggle').addEventListener('change', () => { clear(); draw(); });
  $('run').addEventListener('click', run);

  function state() { return { value: Number($('knob').value), toggle: $('toggle').checked }; }

  function show(i) {
    index = i;
    const step = STEPS[i];
    [...$('studio-tabs').children].forEach((b, j) => b.setAttribute('aria-current', j === i ? 'step' : 'false'));
    $('part-number').textContent = 'Part ' + (i + 1) + ' of 5';
    $('step-title').textContent = step.title;
    $('step-intro').innerHTML = step.intro;
    $('knob-label').textContent = step.knob.label;
    Object.assign($('knob'), { min: step.knob.min, max: step.knob.max, step: 1, value: step.knob.value });
    $('toggle-row').hidden = !step.toggle;
    $('toggle').checked = false;
    $('toggle-label').textContent = step.toggle ?? '';
    $('question').textContent = step.question;
    $('choices').replaceChildren(...step.choices.map(choice));
    clear();
    draw();
  }

  function choice(c) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    Object.assign(input, { type: 'radio', name: 'answer', value: c.id });
    input.addEventListener('change', () => { $('need-prediction').textContent = ''; });
    label.append(input, ' ' + c.label);
    return label;
  }

  function clear() {
    ran = null;
    $('outcome').hidden = true;
    $('need-prediction').textContent = '';
    $('knob-value').textContent = $('knob').value;
    document.querySelectorAll('input[name=answer]').forEach(r => { r.checked = false; });
  }

  function run() {
    const picked = document.querySelector('input[name=answer]:checked');
    if (!picked) { $('need-prediction').textContent = 'Pick a prediction first. The result stays hidden until you commit.'; return; }
    const step = STEPS[index];
    ran = step.run(state());
    const held = picked.value === ran.answer;
    $('verdict').textContent = held ? 'Your prediction held.' : 'Your prediction failed. Look at what happened instead.';
    $('verdict').className = 'verdict ' + (held ? 'held' : 'failed');
    $('observed').textContent = ran.observed;
    $('explain').innerHTML = ran.explain;
    $('outcome').hidden = false;
    attempts.push({ step: step.id, setting: state(), prediction: picked.value, result: ran.answer, held, at: new Date().toISOString() });
    try { localStorage.setItem(key, JSON.stringify(attempts)); $('history-status').textContent = ''; } catch { $('history-status').textContent = 'Predictions are kept for this visit only.'; }
    history();
    draw();
  }

  function history() {
    $('history-count').textContent = 'Your predictions (' + attempts.length + ')';
    $('history').replaceChildren(...attempts.slice(-20).map(a => {
      const li = document.createElement('li');
      const step = STEPS.find(s => s.id === a.step);
      li.textContent = (step ? step.title : a.step) + ', setting ' + a.setting.value + ': ' + (a.held ? 'held' : 'failed');
      return li;
    }));
  }

  function draw() {
    svg.replaceChildren();
    const s = state();
    const caption = [drawCopies, drawSum, drawCurve, drawWheel, drawRot][index](s);
    $('picture-caption').textContent = caption;
    svg.setAttribute('aria-label', caption);
  }

  function node(tag, attrs, text) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    svg.append(n);
    return n;
  }

  function drawCopies({ value }) {
    const r = copiesVersusChecks(value);
    const rows = [['Three copies of ' + value + ' drives', r.copyDrives, () => 'copy'], [value + ' data drives + 2 check slices', r.checkDrives, i => i >= value ? 'check' : 'data']];
    rows.forEach(([name, count, kind], row) => {
      const y = 30 + row * 90;
      node('text', { x: 10, y, class: 'svg-label' }, name + ': ' + count + ' drives');
      const w = Math.min(26, 340 / count);
      for (let i = 0; i < count; i++) node('rect', { x: 10 + i * w, y: y + 12, width: w - 3, height: 34, rx: 3, class: 'drive ' + kind(i) });
    });
    return `Top row: ${r.copyDrives} drives for three copies. Bottom row: ${value} data drives and 2 check drives.`;
  }

  function drawSum({ value }) {
    const lost = value === 1 ? [1] : [1, 2];
    const total = SUM_DRIVES.reduce((a, b) => a + b, 0);
    [...SUM_DRIVES, total].forEach((v, i) => {
      const x = 14 + i * 68, dead = lost.includes(i);
      node('rect', { x, y: 50, width: 58, height: 70, rx: 5, class: 'drive ' + (i === 4 ? 'check' : 'data') + (dead ? ' dead' : '') });
      node('text', { x: x + 29, y: 96, class: 'svg-value', 'text-anchor': 'middle' }, dead ? '?' : String(v));
      node('text', { x: x + 29, y: 145, class: 'svg-label', 'text-anchor': 'middle' }, i === 4 ? 'sum' : 'drive ' + (i + 1));
    });
    return `Four data drives and one sum drive holding ${total}. ${lost.length === 1 ? 'Drive 2 is dead.' : 'Drives 2 and 3 are dead.'}`;
  }

  function drawCurve({ value }) {
    const r = curveRepair(value);
    const X = x => 30 + x * 60, Y = y => 180 - y * 28;
    const path = f => Array.from({ length: 51 }, (_, i) => { const x = i / 10; return (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Math.max(4, Math.min(196, Y(f(x)))).toFixed(1); }).join(' ');
    node('line', { x1: 20, y1: 180, x2: 350, y2: 180, class: 'axis' });
    node('path', { d: path(x => lagrange(r.all.slice(0, 4), x)), class: 'curve' });
    if (ran && r.rival) node('path', { d: path(r.rival), class: 'curve rival' });
    r.all.forEach(([x, y], i) => {
      const lost = r.lost.includes(i);
      node('circle', { cx: X(x), cy: Y(y), r: 8, class: 'dot ' + (i < 4 ? 'data' : 'check') + (lost ? ' lost' : '') });
      node('text', { x: X(x), y: 194, class: 'svg-small', 'text-anchor': 'middle' }, i < 4 ? 'data' : 'check');
    });
    return `Six dots on one curve: four data dots, two check dots. ${r.lost.length} lost, drawn hollow.` + (ran && r.rival ? ' A dashed rival curve also fits the survivors.' : '');
  }

  function drawWheel({ value }) {
    const r = byteMath(200, value);
    const cx = 100, cy = 100, rad = 78;
    node('circle', { cx, cy, r: rad, class: 'wheel' });
    node('line', { x1: cx, y1: cy - rad - 9, x2: cx, y2: cy - rad + 9, class: 'origin' });
    node('text', { x: cx, y: cy - rad + 26, class: 'svg-small', 'text-anchor': 'middle' }, '0');
    const mark = (v, cls, label) => {
      const a = (v / 256) * 2 * Math.PI - Math.PI / 2;
      node('circle', { cx: cx + rad * Math.cos(a), cy: cy + rad * Math.sin(a), r: 7, class: 'mark ' + cls });
      node('text', { x: cx + (rad - 26) * Math.cos(a), y: cy + (rad - 26) * Math.sin(a) + 5, class: 'svg-small', 'text-anchor': 'middle' }, label);
    };
    mark(200, 'start', '200');
    if (ran) mark(r.wheel, 'answer', String(r.wheel));
    node('text', { x: cx, y: cy + 5, class: 'svg-small', 'text-anchor': 'middle' }, '0 to 255');
    const scale = 150 / Math.max(r.ordinary, 255);
    node('text', { x: 200, y: 40, class: 'svg-label' }, 'Ordinary product');
    node('rect', { x: 200, y: 52, width: Math.max(4, r.ordinary * scale), height: 22, class: 'bar over' });
    node('line', { x1: 200 + 255 * scale, y1: 46, x2: 200 + 255 * scale, y2: 82, class: 'limit' });
    node('text', { x: 200, y: 102, class: 'svg-small' }, 'red mark =');
    node('text', { x: 200, y: 127, class: 'svg-small' }, '255 ceiling');
    return `The byte wheel holds 0 to 255, starting from the 0 tick at the top, with 200 marked. The ordinary product ${r.ordinary} overshoots the red 255 ceiling mark.` + (ran ? ` Wheel product ${r.wheel} is marked too.` : '');
  }

  function drawRot({ value, toggle }) {
    const r = ran ? bitRot(value - 1, toggle) : null;
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 58, rot = i === value - 1;
      const used = r && r.used.includes(i);
      node('rect', { x, y: 50, width: 50, height: 80, rx: 5, class: 'drive ' + (i < 4 ? 'data' : 'check') + (used ? ' used' : '') });
      node('text', { x: x + 25, y: 98, class: 'svg-value', 'text-anchor': 'middle' }, 'OK');
      node('text', { x: x + 25, y: 150, class: 'svg-small', 'text-anchor': 'middle' }, (i < 4 ? 'data ' : 'check ') + (i + 1));
      if (rot) node('text', { x: Math.min(318, Math.max(46, x + 25)), y: 38, class: 'svg-small warn', 'text-anchor': 'middle' }, 'bit flipped');
    }
    return `Four data slices and two check slices, all reporting OK. Slice ${value} has a flipped bit, yet still says OK.` + (r ? ` Thick outlines mark the four slices the rebuild used.` : '');
  }

  history();
  show(0);
}
