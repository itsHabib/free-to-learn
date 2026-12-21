import { historyPrefix } from './personal.mjs';
import { createScene } from '../scene/index.mjs';
import { select } from '../skills/link-replay-time/scripts/example.mjs';
import { makePixelCheck, boardPose } from './pixels.mjs';
import { pin } from '../skills/pin-a-label/scripts/example.mjs';
import { place } from '../skills/place-callouts/scripts/example.mjs';
import { recording, practices, grade } from './practices.mjs';
import { icon } from './icons.mjs';
import { round, clamp } from './model.mjs';
import { calculate } from './expression.mjs';
import { esc, download } from './record.mjs';

const $ = (id) => document.getElementById(id);
const green = '#7af1ca',
  orange = '#ff8c50',
  ink = '#072e34';
const fix = (number) => round(number, 2);
const stamp = (x, y, text, fill = 'white') =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}">${esc(text)}</text>`;
const point = (x, y, r, fill) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="2"/>`;
const line = (x, y, a, b, stroke, width = 2) =>
  `<path d="M${x},${y}L${a},${b}" stroke="${stroke}" stroke-width="${width}"/>`;
const input = $('formula'),
  step = $('step'),
  player = $('player');
let task,
  selected = 0,
  target = false,
  frame = 1;
let used = [],
  drafts = [],
  scene,
  pixelCheck;
const prefix = historyPrefix;
const scratch = [];
function remember(kind, extra = {}) {
  const record = {
    id: task.slug,
    kind,
    brief: task.story + ' ' + task.aim,
    at: new Date().toISOString(),
    frame,
    used: [...used],
    code: input.value,
    ...extra,
  };
  try {
    const key = prefix + crypto.randomUUID();
    localStorage.setItem(key, JSON.stringify(record));
  } catch {
    scratch.push(record);
    $('recovery').textContent =
      'Can’t save in this browser. Export your work before you close the page.';
  }
}
function entries() {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .map((k) => JSON.parse(localStorage.getItem(k)))
      .concat(scratch)
      .sort((a, b) => a.at.localeCompare(b.at));
  } catch {
    return scratch;
  }
}
function assist(kind) {
  if (!used.includes(kind)) {
    used.push(kind);
    remember('help', { help: kind });
  }
}
function graph(instant, fraction) {
  const svg = $('film'),
    w = svg.clientWidth,
    h = svg.clientHeight;
  const x = (c) => 22 + c * (w - 44),
    y = (height) => 10 + ((h - 40) * (32 - height)) / 32;
  const dots = recording.map((r, i) => [x(select(recording, i).cursor), y(r.height)]);
  let parts = `<path d="M${dots.map((p) => p.join(',')).join(' L')}" stroke="${green}" stroke-width="2" fill="none"/>`;
  dots.forEach(([a, b], i) => {
    parts += point(a, b, 4, green);
    if (w > 350 || [0, 2, 4].includes(i))
      parts += stamp(a, h - 4, String(recording[i].time) + 's', '#d6e9df');
  });
  const here = x(instant.cursor);
  parts += line(here, 4, here, h - 19, green) + point(here, y(instant.current.height), 7, green);
  if (Number.isFinite(fraction)) {
    const cursor = x(clamp(fraction, -0.1, 1.1));
    parts +=
      line(cursor, 4, cursor, h - 19, orange, 2.5) + point(cursor, y(instant.current.height), 4, orange);
  }
  svg.innerHTML = parts;
}
function renderInstant(current) {
  return scene.render(boardPose(current));
}

function draw() {
  if (!scene || !task) return;
  const instant = select(recording, frame);
  const { current } = instant;
  const { board } = renderInstant(current);
  const svg = $('projection'),
    w = svg.clientWidth,
    h = svg.clientHeight;
  if (!w || !h) return;
  const rect = { left: 0, top: 0, width: w, height: h };
  const camera = scene.boardPoint() ?? { x: (2 * board[0]) / w - 1, y: 1 - (2 * board[1]) / h };
  if (selected === 0) pixelCheck?.refresh(frame);
  const truth = pin(camera, rect);
  const landing = { left: Math.floor(w * 0.59), top: h * 0.68, width: w * 0.34, height: 46 };
  const values = [
    { y: camera.y, height: h },
    {
      index: frame,
      last: recording.length - 1,
      time: current.time,
      start: recording[0].time,
      end: recording.at(-1).time,
    },
    { edge: landing.left, size: 94, gap: 10 },
  ][selected];
  const answer = [truth.y, instant.cursor, landing.left - 104][selected];
  let value;
  try {
    value = target ? answer : calculate(input.value, values);
    $('feedback').textContent =
      (target ? 'Target · ' : 'Preview · ') + round(value, 3) + [' px', ' of the plot', ' px'][selected];
  } catch (error) {
    $('feedback').textContent = error.message;
  }
  const display = (v) => (Math.abs(v) >= 1e5 ? v.toExponential(2) : round(v, 3));
  $('inputs').innerHTML = Object.entries(values)
    .map(([k, v]) => `<span>${k} = ${display(v)}</span>`)
    .join('');
  const { x, y } = truth;
  const measured = selected === 0 ? value : y;
  let output = '';
  const bounds = { left: 7, top: 64, width: w - 14, height: h - 72 };
  const fallback = { left: x - 36, top: y - 25, width: 72, height: 50 };
  let box = place(truth, bounds, { width: 94, height: 32 }, [fallback], {
    x: w > 440 ? 107 : 70,
    y: 66,
  });
  if (selected === 2) {
    output =
      `<defs><pattern id="zones" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="10" height="10" fill="#194948"/><rect width="4" height="10" fill="#397368"/></pattern></defs>
    <rect x="${landing.left}" y="${landing.top}" width="${landing.width}" height="46" rx="4" stroke="${green}" stroke-width="2" fill="url(#zones)"/>` +
      stamp(landing.left + landing.width / 2, landing.top + 27, 'LAND');
    box = Number.isFinite(value) ? { left: clamp(value, -140, w + 4), top: landing.top + 7 } : null;
  }
  output += point(x, y, 9, green);
  if (Number.isFinite(measured)) {
    const z = clamp(measured, -10, h + 10);
    if (box) {
      const left = box.left,
        top = box.top;
      const wire = (colour, width) => line(x, z, left + 47, top + 16, colour, width);
      output +=
        wire(ink, 4) +
        wire(orange, 2) +
        `<rect x="${left}" y="${top}" width="94" height="32" rx="6" fill="${ink}" stroke="${orange}" stroke-width="1.6"/>` +
        stamp(left + 47, top + 20, 'Gap ' + current.height + ' cm');
    }
    output += point(x, z, 5, orange);
  }
  svg.innerHTML = output;
  $('view-size').textContent = w + ' × ' + h + ' CSS px';
  $('elapsed').textContent = fix(current.time - recording[0].time) + ' s';
  const delta = Math.abs(answer - value);
  $('summary').textContent = !Number.isFinite(value)
    ? 'Waiting for a value'
    : selected === 1
      ? `Cursor error · ${fix(delta * 100)}%`
      : `Offset · ${fix(delta)} px`;
  if (Number.isFinite(value)) $('feedback').textContent += ' · ' + $('summary').textContent;
  $('at-frame').textContent = `Frame ${frame + 1} of ${recording.length}`;
  $('at-time').textContent = `Recorded at ${current.time} s · Gap ${current.height} cm`;
  $('earlier').disabled = frame === 0;
  $('later').disabled = frame === recording.length - 1;
  step.value = frame;
  step.setAttribute(
    'aria-valuetext',
    `Sample ${frame + 1}, ${current.time} seconds, gap ${current.height} cm, ${$('summary').textContent}`
  );
  graph(instant, selected === 1 ? value : instant.cursor);
}
function compare(active) {
  target = active;
  $('mine').setAttribute('aria-pressed', String(!active));
  $('compare').setAttribute('aria-pressed', String(active));
  if (active) assist('Target');
  draw();
}
function revealReply(element) {
  const box = element.getBoundingClientRect();
  if (box.bottom > innerHeight - 16 || box.top < 0) element.scrollIntoView({ block: 'center' });
}
function feedback(title, comment, ok) {
  $('message').innerHTML =
    `<div class="feedback" data-pass="${ok}"><strong>${esc(title)}</strong><p>${esc(comment)}</p></div>`;
  revealReply($('message'));
}
function change(i) {
  if (task) drafts[selected] = input.value;
  selected = i;
  task = practices[i];
  frame = 1;
  $('explore').open = false;
  const historyOfTask = entries().filter((e) => e.id === task.slug);
  input.value = drafts[i] ?? historyOfTask.findLast((e) => e.kind === 'test')?.code ?? task.start;
  used = [...new Set(historyOfTask.flatMap((e) => e.used))];
  for (const k of ['story', 'aim', 'line']) $(k).textContent = task[k];
  $('headline').textContent = task.title;
  $('mission').textContent = [
    'The rider wants to know the gap over the water. Can you line up the orange and green dots?',
    'Can you put the orange line at the right time? Step through the ride and check the green point.',
    'The rider needs to see where to land. Can you move the label clear of the stripes?',
  ][selected];
  $('marker').hidden = $('marker-link').hidden = i !== 0;
  $('pixel-intro').hidden = i !== 0 || !openPixelCheck;
  $('mission').hidden = !$('pixel-intro').hidden;
  $('test-note').textContent =
    i === 0
      ? 'Test my change checks five example inputs. To test the actual picture, use the pixel check below.'
      : 'Test my change checks five example inputs. Try a different frame in the picture above too.';
  $('space-quiz').hidden = i !== 2;
  $('space-result').replaceChildren();
  $('example').textContent = task.example;
  $('take').href = 'skills/' + task.slug + '/SKILL.md';
  $('take').download = task.slug + '.md';
  $('example-link').href = 'skills/' + task.slug + '/scripts/example.mjs';
  $('example-link').download = task.slug + '.mjs';
  $('source').textContent = '';
  $('forward').textContent = i === 2 ? 'Use saved rules' : 'Next practice →';
  $('message').replaceChildren();
  document.querySelectorAll('[data-stage]').forEach((b) => {
    if (Number(b.dataset.stage) === i) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });
  history.replaceState(null, '', '#' + (i === 0 && openPixelCheck ? 'pixels' : task.slug));
  compare(false);
}
$('explore').ontoggle = async () => {
  if (!$('explore').open) return;
  assist('Example');
  const slug = task.slug;
  try {
    const result = await fetch($('example-link').href);
    if (!result.ok) throw Error();
    const code = await result.text();
    if (task.slug === slug) $('source').textContent = code;
  } catch {
    $('source').textContent = 'Example unavailable. Try the copy in the project.';
  }
};
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('patch').requestSubmit();
  }
};
input.oninput = () => {
  $('message').replaceChildren();
  compare(false);
};
$('patch').onsubmit = (e) => {
  e.preventDefault();
  compare(false);
  const result = grade(task, input.value);
  remember('test', result);
  feedback(result.ok ? 'Matches the target' : 'One case to fix', result.comment, result.ok);
};
$('hint').onclick = () => {
  assist('Hint');
  let note = $('practice-hint');
  if (!note) {
    note = document.createElement('p');
    note.className = 'box';
    note.id = 'practice-hint';
    $('message').append(note);
  }
  note.textContent = task.hint;
  revealReply($('message'));
};
$('undo').onclick = () => {
  input.value = task.start;
  input.oninput();
};
$('export').onclick = () =>
  download(
    'my-inspector.json',
    JSON.stringify({ entries: entries(), current: { task: task.slug, code: input.value } }, null, 2)
  );
$('take').onclick = () => assist('Guide');
$('mine').onclick = () => compare(false);
$('compare').onclick = () => compare(true);
$('forward').onclick = () => {
  if (selected === 2) {
    location.href = 'index.html#lesson-1-build';
    return;
  }
  change(selected + 1);
  $('headline').focus({ preventScroll: true });
  if (matchMedia('(max-width:940px)').matches) $('mission').scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
};
$('width').onclick = () => {
  const narrow = player.classList.toggle('narrow');
  $('width').textContent = narrow ? 'Full width' : 'Phone width';
  $('width').setAttribute('aria-pressed', String(narrow));
};
step.oninput = () => {
  frame = Number(step.value);
  draw();
};
for (const [id, shape] of [
  ['earlier', 'previous'],
  ['later', 'forward'],
  ['reset', 'reset'],
])
  $(id).innerHTML = icon(shape);
function advance(key) {
  frame = select(recording, frame, key).index;
  draw();
}
$('earlier').onclick = () => advance('ArrowLeft');
$('later').onclick = () => advance('ArrowRight');
$('bay').onkeydown = (e) => {
  if (
    (scene.renderer === 'profile' || e.shiftKey) &&
    !(e.metaKey || e.ctrlKey || e.altKey) &&
    ['ArrowRight', 'ArrowLeft'].includes(e.key)
  ) {
    e.preventDefault();
    advance(e.key);
  }
};
$('reset').onclick = () => scene.resetCamera();
for (const b of document.querySelectorAll('[data-side]'))
  b.onclick = () => {
    const choice = b.dataset.side;
    const comment =
      choice === 'above'
        ? 'Yes. Both dimensions fit, leaving 6 pixels across and 8 vertically.'
        : choice === 'right'
          ? 'A 94 pixel label would stick out by 14 pixels. Try the other strip.'
          : 'A separate row works if all strips are blocked. Here you can still keep the label inside the picture.';
    $('space-result').textContent = comment;
    remember('placement', { choice, comment });
  };
$('finish-reading').onsubmit = (e) => {
  e.preventDefault();
  const at = Number($('finish-time').value),
    gap = Number($('finish-gap').value);
  const least = recording.reduce((a, b) => (a.height < b.height ? a : b));
  const ok = gap === least.height && at === least.time;
  const comment = ok
    ? `At ${at} s the gap was ${gap} cm. We measured five instants. A smaller gap between them would escape this test.`
    : gap !== least.height
      ? 'Step all the way to the last green dot. Which of the five gap readings is smallest?'
      : at === least.time - recording[0].time
        ? 'That is the elapsed time. Add the recording time of the first frame.'
        : 'That gap is right. Move to its frame and read the time marked Recorded at.';
  $('finish-reply').textContent = comment;
  remember('rider', { time: at, gap, ok, comment });
  revealReply($('finish-reply'));
};
for (const id of ['finish-time', 'finish-gap'])
  $(id).oninput = () => $('finish-reply').replaceChildren();
document
  .querySelectorAll('[data-stage]')
  .forEach((button) => (button.onclick = () => change(Number(button.dataset.stage))));
scene = createScene($('bay'), { onChange: draw });
pixelCheck = makePixelCheck({
  scene,
  renderInstant,
  recording,
  restore: () => draw(),
  select: (index) => {
    frame = index;
    draw();
  },
  remember,
});
if (scene.renderer === 'profile') {
  $('reset').hidden = true;
  $('camera-keys').textContent =
    'Side view. Use left and right arrows on the picture to step one frame. The plot uses seconds in the recording.';
  $('recovery').textContent = 'Side view. You can still step or resize. Orbit needs WebGL 2.';
}
new ResizeObserver(() => {
  scene.resize();
  draw();
}).observe($('stage'));
const openPixelCheck = location.hash === '#pixels';
change(
  Math.max(
    0,
    practices.findIndex((t) => t.slug === location.hash.slice(1))
  )
);
if (openPixelCheck) {
  $('marker').open = true;
  if (scene.renderer === 'profile') $('measure-now').textContent = 'Inspect saved pixels ↓';
  $('measure-now').onclick = () => {
    $('marker').open = true;
    $('take-pixels').click();
    $('marker').scrollIntoView({ block: 'start' });
  };
}
