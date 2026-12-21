import { challenge, expected, simple, checks, layouts } from './traces.mjs';
import { esc, download } from './record.mjs';
import { round } from './model.mjs';

const $ = (id) => document.getElementById(id);
const keys = ['', 'ArrowLeft', 'ArrowRight'];
const testNames = {
  step: 'Frame',
  pin: 'Dot',
  time: 'Cursor',
  direction: 'Direction',
  label: 'Label',
};
const votes = new Map();
const shown = new Set();
const snapshots = new Map();
const firstView = new Map();
const numbersOpened = new Set();
function context(input, index) {
  return {
    start: n('sample') + 1,
    key: input.key || 'none',
    width: input.rect.width,
    frame: index + 1,
    numbersOpen: $('brief').open,
  };
}
function verdict(results) {
  const [a, b] = results.map((row) => Object.values(row).every(Boolean));
  return a ? (b ? 'Both' : 'A') : b ? 'B' : 'Neither';
}
let book, pairs;
const n = (id) => Number($(id).value);
const pin = '#ff9568',
  light = '#faffe9',
  mint = '#83f8d7',
  ink = '#073438';
const rectangle = (a, b, w, h, fill, extra = '') =>
  `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const line = (p, c, w = 2, dash = '') =>
  `<path d="${p}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round" fill="none"/>`;
const circle = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="1.5"/>`;
const word = (x, y, s, c = light, font = 12) =>
  `<text x="${x}" y="${y}" fill="${c}" font-family="Plex,monospace" font-size="${font}" text-anchor="middle">${esc(s)}</text>`;
const finite = Number.isFinite;
const printable = (x) =>
  finite(x) ? String(Math.abs(x) > 100000 ? x.toExponential(1) : round(x, 2)) : 'missing';
function recorded(row, i) {
  const frame = row.frames[i];
  if (typeof frame === 'string') return { error: frame };
  const [index, x, y, cursor, direction, left, top] = frame;
  return { index, x, y, cursor, direction, left, top };
}

function draw(kind, input, o, label, tag = '') {
  const ideal = expected(input, kind);
  const { rect: r, label: b, samples } = input;
  const x = (v) => (r.width * (v.x + 1)) / 2,
    y = (v) => (r.height * (1 - v.y)) / 2;
  const pos = ideal.index,
    w = r.width,
    h = r.height;
  const u = x(samples[pos]),
    v = y(samples[pos]);
  const prev = samples[pos - 1];
  const xt = o.x - r.left,
    yt = o.y - r.top,
    left = o.left - r.left,
    top = o.top - r.top;
  const showsPin = finite(o.x) && finite(o.y) && Math.abs(xt) < w * 3 && Math.abs(yt) < h * 3;
  const showsLabel = finite(o.left) && finite(o.top) && Math.abs(left) < w * 3 && Math.abs(top) < h * 3;
  const cursor = o.cursor;
  const delta = kind === 'lift' ? 'elevator' : 'tram';
  const basis = o.error
    ? 'No usable output. ' + o.error
    : 'Frame ' +
      (Number.isInteger(o.index) ? printable(o.index + 1) : 'missing') +
      ' · ' +
      (o.direction || 'direction missing') +
      ' · cursor ' +
      (finite(cursor) ? printable(cursor * 100) + '%' : 'missing');
  const caption = o.error
    ? basis
    : basis +
      '. Dot (' +
      printable(o.x) +
      ', ' +
      printable(o.y) +
      '). Label (' +
      printable(o.left) +
      ', ' +
      printable(o.top) +
      ').';
  const coords = (s) => `(${printable(r.left + x(s))}, ${printable(r.top + y(s))})`;
  const aria =
    `Paused ${delta}. Current centre ${coords(samples[pos])}. ` +
    (prev ? 'Previous centre ' + coords(prev) + '. ' : 'No earlier sample. ') +
    `Recorded at ${samples[pos].time} s, from ${samples[0].time} to ${samples.at(-1).time} s. ` +
    caption;
  const parts = [];
  parts.push(rectangle(0, 0, w, h, '#16444e'));
  for (let i = 1; i < 8; i++) {
    parts.push(line(`M0 ${(i * h) / 8}H${w}`, '#66919c58', 1, '3 5'));
    parts.push(line(`M${(i * w) / 8} 0V${h}`, '#66919c35', 1));
  }
  if (kind === 'lift') {
    for (const dx of [-18, 18]) parts.push(line(`M${u + dx} 0V${h}`, '#8bb6b3', 2));
    parts.push(line(`M${u + 23} ${h * 0.5}H${w}`, '#c6e2d1', 2, '6 5'));
    parts.push(word(w - 44, h * 0.5 - 8, 'Floor 4', '#deeee0'));
  } else {
    parts.push(line('M' + samples.map((s) => [x(s), y(s)].join(' ')).join(' L'), '#9bcac3', 4));
    parts.push(line(`M${w * 0.6} 18V${h - 30}`, '#fde8b9', 1.6, '6 5'));
    parts.push(word(w * 0.6 + 27, h - 49, 'Stop', '#fde8b9'));
  }
  if (prev)
    parts.push(
      rectangle(
        x(prev) - 17,
        y(prev) - 17,
        34,
        34,
        'none',
        'rx="5" stroke="#feffed" stroke-dasharray="4 4" stroke-width="1.5"'
      )
    );
  parts.push(rectangle(u - 17, v - 17, 34, 34, mint, 'rx="5"'));
  for (let i = 0; i < 2; i++) parts.push(rectangle(u - 12 + i * 13, v - 12, 11, 17, '#0e5a5c', 'rx="1"'));
  parts.push(circle(u, v, 3, light));
  for (const [i, a] of input.avoid.entries()) {
    const px = a.left - r.left,
      py = a.top - r.top;
    if (!i)
      parts.push(
        rectangle(px, py, a.width, a.height, 'none', 'rx="5" stroke="#bdedcb" stroke-width="1"')
      );
    else
      parts.push(
        rectangle(px, py, a.width, a.height, '#0c303b', 'rx="5"'),
        word(px + a.width / 2, py + 22, i === 1 ? '‹   PAUSE   ›' : 'RESET', '#bbe3db')
      );
  }
  if (showsPin && showsLabel)
    parts.push(line(`M${xt} ${yt}L${left + b.width / 2} ${top + b.height / 2}`, pin, 2.5));
  if (showsPin) parts.push(circle(xt, yt, 5, pin));
  if (showsLabel)
    parts.push(
      rectangle(left, top, b.width, b.height, pin, 'rx="5"'),
      word(left + b.width / 2, top + 21, o.direction ?? '?', ink, 14)
    );
  parts.push(line(`M10 ${h + 18}H${w - 10}`, '#769fa1', 2));
  for (const s of samples) {
    const mark = 10 + ((w - 20) * (s.time - samples[0].time)) / (samples.at(-1).time - samples[0].time);
    parts.push(circle(mark, h + 18, 4, mint));
  }
  if (finite(cursor) && cursor >= 0 && cursor <= 1)
    parts.push(rectangle(8 + (w - 20) * cursor, h + 7, 4, 22, pin));
  return `<article class="figure"><div class="pairhead">${esc(label)}<span>${esc(tag)}</span></div>
    <div class="diagram"><svg role="img" viewBox="0 0 ${w} ${h + 34}" aria-label="${esc(aria)}">
    <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="hidden">${parts.slice(0, -(samples.length + 1 + (finite(cursor) && cursor >= 0 && cursor <= 1 ? 1 : 0))).join('')}</svg>
    ${parts.slice(-(samples.length + 1 + (finite(cursor) && cursor >= 0 && cursor <= 1 ? 1 : 0))).join('')}</svg></div><p class="figcap">${esc(caption)}</p></article>`;
}
function explain(pair, kind, input, outputs) {
  const ideal = expected(input, kind);
  const before = input.samples[ideal.index - 1];
  const { rect } = input;
  const avoid = [...input.avoid];
  if (before)
    avoid.push({
      left: rect.left + (rect.width * (before.x + 1)) / 2 - 20,
      top: rect.top + (rect.height * (1 - before.y)) / 2 - 20,
      width: 40,
      height: 40,
    });
  const reference = expected({ ...input, avoid }, kind);
  const fixed = simple(input, kind);
  const all = outputs.map((o) => checks(input, o, kind));
  const status = (v) => (v ? '<span class="pass">Pass</span>' : '<span class="miss">Miss</span>');
  $('answer').innerHTML = draw(kind, input, reference, 'Reference', 'Five checks');
  const bad = fixed.left + input.label.width > input.rect.left + input.rect.width;
  $('details').innerHTML = `<table class="checks" aria-label="Checks for each attempt">
  <thead><tr><th scope="col">Now</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>
  ${Object.entries(testNames)
    .map(
      ([k, label]) =>
        `<tr><th scope="row">${label}</th>${all.map((score) => '<td>' + status(score[k]) + '</td>').join('')}</tr>`
    )
    .join('')}
  <tr><th scope="row">All frames</th>${pair.map((r) => `<td>${r.totals.all} / 54</td>`).join('')}</tr></tbody></table>
  <p>${reference.index ? `At frame ${reference.index + 1} compare with frame ${reference.index}, even when you stepped back. Direction here is <b>${reference.direction}</b>.` : 'There is no earlier observation at the start. Direction is unknown.'} The reference searches for a free label position.</p>
  <p>Even a correct dot can have a bad label. Placing the box 32 pixels right of the dot ${checks(input, fixed, kind).label ? 'works on this frame' : bad ? 'runs off the right edge' : 'fails the space check here'}. It passed ${book.controls.find((v) => v.kind === kind && v.model === 'simple').totals.all} of 54 frames for this ride.</p>`;
  const recorded = snapshots.get(n('pair'));
  const choice = votes.get(n('pair'));
  const here = verdict(all);
  const currentResult =
    here === 'Neither' ? 'Neither passes' : here === 'Both' ? 'Both pass' : here + ' passes';
  $('announcement').textContent =
    (choice
      ? `You chose ${choice} at frame ${recorded.frame}, ${recorded.width}px. ${choice === recorded.answer ? 'Correct.' : 'That view scored ' + recorded.answer + '.'} `
      : 'No vote recorded. ') +
    currentResult +
    ' all five checks on the current frame. Attempt ' +
    (pair[0].assisted ? 'A' : 'B') +
    ' received the three guides. Both used ' +
    pair[0].model +
    ' with seed ' +
    pair[0].seed +
    '.';
  $('source-ids').innerHTML =
    `<p>SHA-256 of each original response</p>A · ${pair[0].digest}<br>B · ${pair[1].digest}`;
}
function render() {
  const id = n('pair'),
    pair = pairs[id],
    kind = pair[0].kind;
  const size = n('size'),
    key = n('key'),
    sample = n('sample');
  const input = challenge(kind, size, sample, keys[key]);
  const expectedFrame = expected(input, kind),
    current = input.samples[expectedFrame.index];
  const outputs = pair.map((row) => recorded(row, (size * 6 + sample) * 3 + key));
  if (!firstView.has(id)) firstView.set(id, context(input, expectedFrame.index));
  if (!shown.has(id) && $('brief').open) numbersOpened.add(id);
  $('sample-num').textContent = sample + 1 + ' / 6';
  $('sample').setAttribute('aria-valuetext', 'Frame ' + (sample + 1) + ' of 6');
  const { samples, rect, label } = input;
  const before = samples[expectedFrame.index - 1];
  const point = (s) =>
    `(${printable(rect.left + (rect.width * (s.x + 1)) / 2)}, ${printable(rect.top + (rect.height * (1 - s.y)) / 2)})`;
  const [first, last] = [samples[0].time, samples.at(-1).time];
  $('scene-copy').textContent =
    (kind === 'lift' ? 'Lift · Judge up or down.' : 'Tram · Judge left or right, even on a hill.') +
    ` Compare ${before ? 'the dashed outline with the green car' : 'the first frame with no earlier sample'}. ` +
    `Frame ${expectedFrame.index + 1} is at ${current.time} s of a recording from ${first} to ${last} s. ` +
    'The orange line connects a label to its dot. The orange tick below should mark elapsed time. Missing values and marks outside the picture can leave gaps.';
  $('requested').textContent =
    (before ? `Previous centre ${point(before)}. ` : 'The first direction is unknown. ') +
    `Current centre ${point(current)}. Read (across, down) in screen pixels. Equal readings on the chosen axis mean still. ` +
    'A key changes the requested frame. Always compare it with the frame before it in the recording.';
  $('clock-math').textContent =
    `Elapsed fraction = (${current.time} − ${first}) ÷ (${last} − ${first}). Multiply by 100 for the percentage. Check the tick against the row of sample times.`;
  $('space-rule').textContent =
    `The dot belongs on the centre. Keep the ${label.width} × ${label.height} label inside x = ${rect.left} to ${rect.left + rect.width}, y = ${rect.top} to ${rect.top + rect.height}. The listed label position is its top left. ` +
    'Leave these rectangles clear (left, top, width, height in pixels). ' +
    input.avoid
      .map(
        (box, i) =>
          `${['Car', 'Pause', 'Reset'][i]} (${[box.left, box.top, box.width, box.height].map(printable).join(', ')})`
      )
      .join(' · ');
  const revealed = shown.has(id);
  $('attempts').innerHTML = pair
    .map((row, i) =>
      draw(
        kind,
        input,
        outputs[i],
        i ? 'Attempt B' : 'Attempt A',
        revealed ? (row.assisted ? 'With guides' : 'Brief only') : ''
      )
    )
    .join('');
  $('results').hidden = !revealed;
  $('vote').hidden = revealed;
  $('announcement').textContent = '';
  if (revealed) explain(pair, kind, input, outputs);
}
function reveal(vote) {
  const id = n('pair');
  if (!shown.has(id)) {
    const kind = pairs[id][0].kind,
      input = challenge(kind, n('size'), n('sample'), keys[n('key')]);
    const wanted = expected(input, kind);
    const outputs = pairs[id].map((row) => recorded(row, (n('size') * 6 + n('sample')) * 3 + n('key')));
    const answer = verdict(outputs.map((o) => checks(input, o, kind)));
    snapshots.set(id, {
      ...context(input, wanted.index),
      revealedNumbers: numbersOpened.has(id) || $('brief').open,
      answer,
      correct: vote ? answer === vote : null,
    });
    if (vote) votes.set(id, vote);
  }
  shown.add(id);
  render();
  $('announcement').tabIndex = -1;
  $('announcement').focus({ preventScroll: true });
  if ($('announcement').getBoundingClientRect().bottom > innerHeight)
    $('announcement').scrollIntoView({ block: 'start' });
}
function report() {
  const rows = [];
  for (const model of Object.keys(book.models))
    for (const kind of ['lift', 'tram']) {
      const matches = pairs.filter((p) => p[0].model === model && p[0].kind === kind);
      const shifts = matches.map((pair) =>
        Math.sign(pair.find((a) => a.assisted).totals.all - pair.find((a) => !a.assisted).totals.all)
      );
      const label = (kind === 'lift' ? 'Lift' : 'Tram') + ' · ' + model;
      rows.push(
        `<tr><td>${label}</td><td colspan="6">Guide wins ${shifts.filter((v) => v > 0).length} · losses ${shifts.filter((v) => v < 0).length} · ties ${shifts.filter((v) => !v).length}</td></tr>`
      );
      for (const cond of [false, true]) {
        const list = matches.flat().filter((p) => p.assisted === cond);
        const scores = Object.keys(testNames)
          .concat('all')
          .map((k) => list.reduce((a, r) => a + r.totals[k], 0));
        rows.push(
          `<tr><td>${cond ? 'With guides' : 'Brief only'}</td>${scores.map((x) => '<td>' + x + '</td>').join('')}</tr>`
        );
      }
    }
  $('study').innerHTML =
    `<p>No attempt passed all 54 frames. One Qwen lift attempt with guides passed every check on three frames. Nineteen pairs tied at zero. The label often covered something or left the picture even when the cursor was right.</p>
    <p>Each row adds five runs of 54 related frames. The numbers count passes out of 270. All means all five checks on the same frame.</p>
    <p>At a narrow width, scroll across the table to see the last checks. On a keyboard, tab to the table and use the arrow keys.</p>
    <div class="table-wrap" role="region" aria-label="All 20 pairs by model and ride" tabindex="0"><table><thead><tr><th>Input</th>${Object.values(
      testNames
    )
      .concat('All')
      .map((l) => '<th>' + l + '</th>')
      .join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
async function load() {
  const r = await fetch('lab/observations.json');
  if (!r.ok) throw Error('Recordings unavailable');
  book = await r.json();
  pairs = book.pairs;
  $('pair').innerHTML = pairs
    .map(([a], i) => `<option value="${i}">${i + 1} · ${a.kind === 'lift' ? 'Lift' : 'Tram'}</option>`)
    .join('');
  for (const id of ['pair', 'size', 'sample', 'key']) $(id).oninput = render;
  for (const b of document.querySelectorAll('[data-use]')) b.onclick = () => reveal(b.dataset.use);
  $('brief').ontoggle = () => {
    if ($('brief').open && !shown.has(n('pair'))) numbersOpened.add(n('pair'));
  };
  $('reveal').onclick = () => reveal();
  $('keep').onclick = () =>
    download(
      'replay-comparisons.json',
      JSON.stringify(
        [...shown].map((i) => ({
          pair: i + 1,
          choice: votes.get(i) ?? null,
          firstView: firstView.get(i),
          atReveal: snapshots.get(i),
          model: pairs[i][0].model,
          seed: pairs[i][0].seed,
          kind: pairs[i][0].kind,
          guide: pairs[i][0].assisted ? 'A' : 'B',
        })),
        null,
        2
      )
    );
  $('more').onclick = () => {
    $('pair').value = (n('pair') + 1) % pairs.length;
    render();
    $('pair').focus();
    $('test').scrollIntoView({ block: 'start' });
  };
  report();
  $('loading').hidden = true;
  $('test').hidden = false;
  render();
}
load().catch((error) => {
  $('loading').textContent = 'Open the complete local course to compare recordings. ' + error.message;
});
