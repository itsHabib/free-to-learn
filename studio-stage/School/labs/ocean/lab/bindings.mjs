import { moves, cards, calibration } from './calibration.mjs';
import { candidates, useIfVerified } from '../skills/replay-kit/calibrate.mjs';
import { inspect } from '../skills/replay-kit/host.mjs';
import { esc, download } from './record.mjs';
import { round } from './model.mjs';
const $ = (id) => document.getElementById(id);
let data,
  task,
  choice,
  key,
  num = 0;
const attempts = [];
function save(action, detail = {}) {
  const { seed, guided } = data[key].attempts[Number($('attempt').value)];
  attempts.push({
    camera: key,
    seed,
    guided,
    action,
    settings: { ...choice },
    observations: num,
    frame: Number($('moment').value) + 1,
    ...detail,
  });
}
const coordinates = (p) => xy(p).map(Math.round).join(', ');
const label = {
  target: 'Moving point',
  axis: 'Picture axis',
  positive: 'Positive means',
  clock: 'Recording clock',
};
const list = (items, active) =>
  items
    .map((v) => `<option ${v === active ? 'selected' : ''} value="${esc(v)}">${esc(v)}</option>`)
    .join('');
const opt = (title, arr, active) =>
  `<label>${label[title]}<select data-field="${title}">${list(arr, active)}</select></label>`;
function controls() {
  $('fields').innerHTML =
    opt('target', task.points, choice.target) +
    opt('axis', ['x', 'y'], choice.axis) +
    opt('positive', ['up', 'down', 'left', 'right'], choice.positive) +
    opt('clock', task.clocks, choice.clock);
}
function camera() {
  key = $('task').value;
  task = moves[key];
  $('story').textContent =
    data[key].story +
    (key === 'sail'
      ? ' Here, bow means the front of the boat and pennant means flag.'
      : key === 'drum'
        ? ' The kiln is a heated chamber.'
        : '');
  $('attempt').innerHTML = data[key].attempts
    .map(
      ({ seed, guided }, i) => `<option value="${i}">Seed ${seed} · ${guided ? 'Guide' : 'Brief'}</option>`
    )
    .join('');
  const { samples } = calibration(task)[0].frame;
  $('samples').innerHTML =
    `<p>Point positions give pixels from the left and top. Each clock starts at its own zero. A 7 on one device can come before a 5 on the other. Compare the elapsed seconds within each device. Which clock measures when the camera saw the scene?</p>` +
    samples
      .map(
        (s, n) =>
          `<p><b>Frame ${n + 1}</b> · ${task.points.map((name) => esc(name) + ' (' + coordinates(s[name]) + ')').join(' · ')}<br>${task.clocks.map((name) => esc(name) + ' ' + s[name] + ' s').join(' · ')}</p>`
      )
      .join('') +
    '<p>Elapsed fraction = (now − first) ÷ (last − first). The middle frame can be much closer in time to one end.</p>';
  reset();
}
function focus(el) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest' });
}
function reset() {
  num = 0;
  $('forecast').reset();
  $('labels').hidden = true;
  $('verdict').textContent = '';
  choice = { ...data[key].attempts[Number($('attempt').value)].settings };
  $('moment').value = 1;
  controls();
  render();
  save('start');
}
const baseColors = ['#87deff', '#fad080'];
const xy = (p) => [(p.x + 1) * 150, (1 - p.y) * 100];
function picture() {
  const i = Number($('moment').value);
  const frame = { ...calibration(task)[0].frame, index: i };
  const { samples } = frame;
  const o = inspect(frame, choice);
  const colors = key === 'canopy' ? ['#ff8e92', baseColors[1]] : baseColors;
  const series = task.points.map((name, k) => {
    const [x, y] = xy(samples[i][name]);
    const path = samples.map((s) => xy(s[name]).join(' ')).join(' L');
    return `<path d="M${path}" stroke="${colors[k]}" stroke-width="2" stroke-dasharray="4 5" fill="none"/>
      <circle cx="${x}" cy="${y}" r="9" fill="${colors[k]}"/><text x="${Math.max(42, Math.min(258, x))}" y="${y < 55 ? y + 24 : y - 16}" fill="${colors[k]}" stroke="#154551" stroke-width="4" paint-order="stroke">${esc(name)}</text>`;
  });
  const green =
    num > 0 && i === 1
      ? `<circle cx="${task.dot[0]}" cy="${task.dot[1]}" r="14" fill="none" stroke="#90f8b1" stroke-width="3"/>`
      : '';
  // Put the badge away from both named points in each of the three known frames.
  const [x0, y0] = [
    [
      [150, 158],
      [150, 42],
    ],
    [
      [246, 29],
      [54, 170],
    ],
    [
      [65, 29],
      [235, 171],
    ],
  ][i][task.points.indexOf(choice.target)];
  $('stage2').innerHTML =
    `<svg viewBox="0 0 300 223" aria-hidden="true" style="font:12px Plex,monospace;text-anchor:middle">
    <rect width="300" height="200" rx="6" fill="#154551"/>
    <path d="M0 100H300 M150 0V200" stroke="#6f9e9f" stroke-dasharray="3 4"/>
    <path d="M${o.x} ${o.y}L${x0} ${y0}" stroke="#ff975e" stroke-width="2"/>
    ${series.join('')}${green}
    <circle cx="${o.x}" cy="${o.y}" r="4" fill="#fb7235"/>
    <rect x="${x0 - 47}" y="${y0 - 12}" width="94" height="24" fill="#ff975e" rx="4"/><text x="${x0}" y="${y0 + 4}">${!i ? 'Start' : o.direction === 'still' ? 'Still on ' + choice.axis : o.direction}</text>
    <path d="M5 213H295" stroke="#78a7a1" stroke-width="2"/><path d="M${5 + o.cursor * 290} 206v13" stroke="#ff975e" stroke-width="4"/></svg>`;
  $('dots').textContent =
    'Pixels from left and top · ' +
    task.points.map((name) => name + ' (' + coordinates(samples[i][name]) + ')').join(' · ');
  $('live').textContent =
    'Frame ' +
    (i + 1) +
    ' · ' +
    choice.target +
    ' · ' +
    (i === 0 ? 'no earlier point' : o.direction === 'still' ? 'still on ' + choice.axis : o.direction) +
    ' · ' +
    round(100 * o.cursor, 1) +
    '% elapsed';
  $('moment').setAttribute('aria-valuetext', 'Frame ' + (i + 1) + ' of 3');
  $('back').disabled = i === 0;
  $('forth').disabled = i === 2;
}
function render(changed = '') {
  picture();
  const possible = candidates(...cards(key, num));
  const state = useIfVerified(choice, possible);
  const measured = [
    'Frame 2 · The dot belongs at (' + task.dot.join(', ') + ').',
    'Frame 2 · ' + round(task.part * 100, 2) + '% of the recording has passed.',
    'From frame 1 to 2 · ' + task.first + '.',
    'From frame 2 to 3 · ' + task.second + '.',
  ];
  const forecast = calibration(task).map(({ frame }) => inspect(frame, choice));
  const predictions = [
    '(' + [forecast[0].x, forecast[0].y].map(Math.round).join(', ') + ')',
    round(forecast[1].cursor * 100, 2) + '%',
    ...forecast.slice(2).map((x) => (x.direction === 'still' ? 'still on ' + choice.axis : x.direction)),
  ];
  $('prediction').textContent =
    `Current prediction · frame 2 at ${predictions[0]}, ${predictions[1]} elapsed. From 1 to 2, ${predictions[2]}. From 2 to 3, ${predictions[3]}.`;
  const agree = possible.some((p) => Object.keys(p).every((k) => choice[k] === p[k]));
  $('count').textContent = possible.length + (possible.length === 1 ? ' setup fits' : ' setups fit');
  $('observations').innerHTML = measured
    .slice(0, num)
    .map((m, i) => {
      const n = candidates(...cards(key, i + 1)).length;
      const hit = candidates({ targets: task.points, clocks: task.clocks }, [calibration(task)[i]]).some(
        (p) => Object.keys(p).every((k) => choice[k] === p[k])
      );
      return `<li>${m} <span>${n === 1 ? '1 setup remains' : n + ' setups remain'}</span><br><b class="${hit ? 'match' : 'mismatch'}">Your replay says ${esc(predictions[i])}. ${hit ? 'Match.' : 'Mismatch.'}</b></li>`;
    })
    .join('');
  $('decision').textContent =
    state.kind === 'confirmed'
      ? changed +
        (num === 4
          ? 'All four measurements agree. Try the second recording below.'
          : 'These settings fit so far. Predict the second movement, then check it.')
      : state.kind === 'replace'
        ? 'Your settings disagree with the observations. Try changing one field, or use the only setup that fits.'
        : state.kind === 'conflict'
          ? 'No setup matches. Check that both observations belong to the same recording.'
          : num === 0
            ? 'Start by predicting which point the line should follow. Add the position from a known frame.'
            : (agree ? 'Your settings still fit. ' : 'Your settings already disagree. ') +
              'More than one setup remains. What would separate them?';
  $('apply').hidden = state.kind !== 'replace';
  $('apply').onclick = () => {
    const before = { ...choice };
    choice = { ...state.verified };
    const changes = Object.keys(label)
      .filter((k) => before[k] !== choice[k])
      .map((k) => label[k] + ' changed from ' + before[k] + ' to ' + choice[k] + '.');
    save('use verified settings', { before, changes });
    controls();
    render(changes.join(' ') + ' ');
    focus($('decision'));
  };
  $('new-move').hidden = num !== 4 || state.kind !== 'confirmed';
  if (!$('new-move').hidden) nextClip(state.verified);
  $('add').disabled = num >= 4;
  $('add').textContent =
    num < 4
      ? ['Add position', 'Add time', 'Add first motion', 'Add second motion'][num]
      : 'All observations in';
}
function nextClip(settings) {
  const { target, axis, clock, positive } = settings;
  const { points, clocks } = task;
  const names = [...points, ...clocks];
  const rows = [
    [[80, 50], [210, 125], 52, 18],
    [[220, 130], [60, 75], 55, 19],
    [[260, 150], [30, 35], 57, 23],
  ];
  const samples = rows.map((row) =>
    Object.fromEntries(
      names.map((name, i) => {
        const value = row[i];
        return [name, i > 1 ? value : { x: value[0] / 150 - 1, y: 1 - value[1] / 100 }];
      })
    )
  );
  $('reading').textContent =
    `Track ${target} along ${axis}. An increase means ${positive}. Use the ${clock} clock. Both clocks give seconds from their own start. The points give pixels from the left and top.`;
  $('next-samples').innerHTML = rows
    .map(
      (row, i) =>
        `<p><b>Frame ${i + 1}</b><br>${points.map((p, k) => esc(p) + ' (' + row[k].join(', ') + ')').join(' · ')}<br>${clocks.map((c, k) => esc(c) + ' ' + row[k + 2] + ' s').join(' · ')}</p>`
    )
    .join('');
  $('forecast').onsubmit = (e) => {
    e.preventDefault();
    const { direction, cursor } = inspect({ ...calibration(task)[0].frame, samples, index: 1 }, settings);
    const move = $('move').value;
    const fraction = Number($('elapsed').value);
    const correct = direction === move && fraction === Math.round(100 * cursor);
    const [first, middle, end] = samples.map((s) => s[clock]);
    const [p, q] = rows.map((row) => row[points.indexOf(target)][axis === 'x' ? 0 : 1]);
    const change = samples[1][target][axis] > samples[0][target][axis] ? 'increases' : 'decreases';
    const note = correct
      ? `Exactly. The ${axis === 'y' ? 'row' : 'column'} goes from ${p} to ${q}, so picture ${axis} ${change}. That means ${direction} in the room. On ${clock}, (${middle} − ${first}) ÷ (${end} − ${first}) = ${fraction}%.`
      : (direction !== move
          ? `Check ${target} alone. ${axis === 'y' ? 'A bigger row number means a smaller picture y.' : 'A bigger column number means a bigger picture x.'} What does the camera do to that direction? `
          : 'The direction agrees. ') +
        (fraction !== Math.round(cursor * 100)
          ? `Use only ${clock}. Divide the seconds since the first frame by the seconds from first to last.`
          : 'The time agrees.');
    save('new motion', {
      move,
      fraction,
      correct,
      feedback: note,
      recording: 2,
      frame: 2,
    });
    $('verdict').textContent = note;
    $('labels').hidden = !correct;
    if (correct) {
      let swapped = false;
      const info = $('comparison');
      const labelTest = () => {
        const [card, observations] = cards(key, 4);
        if (swapped) observations[1].cursor = observations[1].cursor === 0.25 ? 2 / 3 : 0.25;
        const possible = candidates(card, observations);
        const trial = possible[0];
        const value = inspect({ ...observations[0].frame, samples, index: 1 }, trial);
        const tick = Math.round(100 * value.cursor);
        const row = (title, position, color) =>
          `<p>${esc(title)} · <b>${position}%</b></p><div class="clock-line" aria-hidden="true"><i style="left:${position}%;background:${color}"></i></div>`;
        $('swap').setAttribute('aria-pressed', String(swapped));
        $('swap').textContent = swapped ? 'Restore the original reading' : 'Try the other clock';
        info.innerHTML =
          `<p>First recording · ${round(100 * observations[1].cursor, 2)}% reported at frame 2. ${possible.length} setup fits. Its clock is <b>${esc(trial.clock)}</b>.</p>` +
          row('Second recording on ' + clock, fraction, '#187469') +
          row('What the setup shows on ' + trial.clock, tick, swapped ? '#bd552a' : '#187469') +
          (swapped
            ? `<p>A gap of ${Math.abs(tick - fraction)} percentage points. All four readings on the first recording agree with one setup, including the mistaken time. The second recording exposes the error because we checked the camera clock ourselves.</p>`
            : '');
        save('clock check', {
          swapped,
          recording: 2,
          frame: 2,
          practiceLabel: observations[1].cursor,
          remaining: possible.length,
          clock: trial.clock,
          tick,
          measured: fraction,
        });
      };
      $('swap').onclick = () => {
        swapped = !swapped;
        labelTest();
        info.scrollIntoView({ block: 'nearest' });
      };
      labelTest();
    }
    focus($('verdict'));
  };
}
async function start() {
  data = await (await fetch('lab/choices.json')).json();
  $('message').hidden = true;
  $('bench').hidden = false;
  $('task').onchange = camera;
  $('attempt').onchange = reset;
  $('reset').onclick = reset;
  $('moment').oninput = picture;
  $('back').onclick = () => {
    $('moment').stepDown();
    picture();
  };
  $('forth').onclick = () => {
    $('moment').stepUp();
    picture();
  };
  $('fields').onchange = (e) => {
    choice[e.target.dataset.field] = e.target.value;
    save('edit', { field: e.target.dataset.field });
    render();
  };
  $('add').onclick = () => {
    save('prediction');
    num++;
    $('moment').value = num === 4 ? 2 : 1;
    render();
    save('reveal', {
      measured: $('observations').lastElementChild.innerText,
      remaining: candidates(...cards(key, num)).length,
    });
    if ($('add').disabled) focus($('decision'));
    else $('add').scrollIntoView({ block: 'nearest' });
  };
  $('clear').onclick = () => {
    num = 0;
    $('forecast').reset();
    $('labels').hidden = true;
    $('verdict').textContent = '';
    save('clear observations');
    render();
  };
  $('save-run').onclick = () => download('camera-attempts.json', JSON.stringify(attempts, null, 2));
  $('summary-data').innerHTML =
    '<p>Each pair below gives the number of fully correct frames out of 45, brief alone followed by guide. Seeds run left to right. Scroll across the table for all five.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Complete frames by camera and seed"><table><thead><tr><th>Camera</th><th>17</th><th>67</th><th>89</th><th>163</th><th>223</th></tr></thead><tbody>' +
    Object.entries(data)
      .map(
        ([name, rec]) =>
          `<tr><td>${esc(name)}</td>${[17, 67, 89, 163, 223].map((seed) => '<td>' + [false, true].map((g) => rec.attempts.find((j) => j.guided === g && j.seed === seed).totals.all).join(' → ') + '</td>').join('')}</tr>`
      )
      .join('') +
    '</tbody></table></div>';
  camera();
}
start().catch((e) => {
  $('message').hidden = false;
  $('message').textContent = 'Open the complete project for the recordings. ' + e.message;
});
