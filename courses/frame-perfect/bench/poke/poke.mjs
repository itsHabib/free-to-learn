// Rollback netcode in five steps. Each step asks for a prediction first,
// then opens a small model the learner can poke: a slider, a buggy/fixed rule toggle and one SVG picture.
// No network, no audio, no inline styles: every look comes from poke.css classes and SVG attributes.

const SVG = 'http://www.w3.org/2000/svg';
const FRAME_MS = 1000 / 60;

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function sv(tag, attrs = {}, text) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

// ---- Models: small pure functions the pictures and readouts share. ----

export const delayFrames = ping => Math.max(0, Math.ceil((ping / 2) / FRAME_MS - 1e-9));

export function jumpHeight(framesSinceJump) {
  let y = 0, vy = 5;
  for (let i = 0; i <= framesSinceJump; i++) { y = Math.max(0, y + vy); vy -= 1; }
  return y;
}

export const rivalHeight = (frame, jumpFrame) => (frame < jumpFrame ? 0 : jumpHeight(frame - jumpFrame));

export function dash(frames, rule) {
  if (rule === 'fixed') return { a: 10000 + 71 * frames, b: 10000 + 71 * frames, scale: 100 };
  let a = 100, b = Math.fround(100);
  const step = Math.SQRT1_2, step32 = Math.fround(step);
  for (let i = 0; i < frames; i++) { a += step; b = Math.fround(b + step32); }
  return { a, b, scale: 1 };
}

// The diagonal changes x and y equally. Hash the two positions in fighter order.
export function fingerprint(position) {
  const coordinates = [position, position, 800, 0].join(',');
  let hash = 2166136261;
  for (const digit of coordinates) hash = Math.imul(hash ^ digit.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function impactReplay(frames, rule, blocked) {
  const punchFrame = 3;
  const pause = rule === 'fixed' ? 4 : 0;
  // The first frame shows contact. Travel starts on the next unpaused frame.
  const travel = Math.max(0, frames - Math.max(1, pause));
  // The sound ledger is outside the position snapshot restored for replay.
  const played = new Set();
  const punchId = 'punch on frame ' + punchFrame;
  let sounds = 0;
  for (let pass = 0; pass < 2; pass++) {
    if (rule === 'fixed' && played.has(punchId)) continue;
    played.add(punchId);
    sounds++;
  }
  return { punchFrame, lastFrame: punchFrame + frames - 1, travel, correctedTravel: blocked ? 0 : travel, sounds, punchId };
}

// ---- Shared picture pieces. ----

function frameAxis(svg, count, x0, cell, y) {
  for (let f = 0; f < count; f++) svg.append(sv('text', { x: x0 + f * cell + cell / 2, y, class: 'pk-axis', 'text-anchor': 'middle' }, String(f)));
  svg.append(sv('text', { x: 4, y, class: 'pk-axis' }, 'frame'));
}

function rowLabel(svg, y, text) { svg.append(sv('text', { x: 4, y: y + 14, class: 'pk-label' }, text)); }

function cellBox(svg, x, y, w, kind, text) {
  svg.append(sv('rect', { x: x + 1, y, width: w - 2, height: 20, rx: 3, class: 'pk-cell ' + kind }));
  if (text) svg.append(sv('text', { x: x + w / 2, y: y + 14, class: 'pk-cell-text', 'text-anchor': 'middle' }, text));
}

// ---- Step 1: delay netcode. ----

function drawMud(svg, s) {
  const lag = s.rule === 'buggy' ? delayFrames(s.value) : 0;
  const x0 = 90, cell = 33, count = 8, press = 1;
  frameAxis(svg, count, x0, cell, 18);
  rowLabel(svg, 30, 'Your button');
  rowLabel(svg, 64, 'Your fighter');
  for (let f = 0; f < count; f++) {
    cellBox(svg, x0 + f * cell, 30, cell, f === press ? 'pk-mine' : 'pk-empty', f === press ? 'tap' : '');
    const moved = f === press + lag, waiting = f >= press && f < press + lag;
    cellBox(svg, x0 + f * cell, 64, cell, moved ? 'pk-mine' : waiting ? 'pk-wait' : 'pk-empty', moved ? 'go' : '');
  }
  if (lag > 0) svg.append(sv('text', { x: x0 + (press + lag / 2) * cell + cell / 2, y: 102, class: 'pk-note', 'text-anchor': 'middle' }, 'waiting ' + lag + ' frame' + (lag === 1 ? '' : 's')));
  const how = s.rule === 'buggy' ? 'The game waits for the rival’s press.' : 'The game guesses the rival’s press.';
  return 'At ' + s.value + ' ms round-trip ping, a message takes ' + s.value / 2 + ' ms one way. ' + how + ' You press on frame ' + press + ' and your fighter moves on frame ' + (press + lag) + '.';
}

// ---- Step 2: predict the rival. ----

function drawPredict(svg, s) {
  const L = s.value, now = 9, x0 = 96, cell = 22, count = 10;
  const arrived = f => f <= now - L;
  frameAxis(svg, count, x0, cell, 18);
  rowLabel(svg, 30, 'Rival sent');
  rowLabel(svg, 64, 'Your screen');
  for (let f = 0; f < count; f++) {
    cellBox(svg, x0 + f * cell, 30, cell, arrived(f) ? 'pk-rival' : 'pk-transit', arrived(f) ? '→' : '…');
    if (arrived(f)) cellBox(svg, x0 + f * cell, 64, cell, 'pk-rival', '→');
    else if (s.rule === 'fixed') cellBox(svg, x0 + f * cell, 64, cell, 'pk-guess', '→');
    else cellBox(svg, x0 + f * cell, 64, cell, 'pk-wait', '');
  }
  svg.append(sv('line', { x1: x0 + (now + 1) * cell, y1: 24, x2: x0 + (now + 1) * cell, y2: 90, class: 'pk-now' }));
  svg.append(sv('text', { x: x0 + (now + 1) * cell - 4, y: 104, class: 'pk-note', 'text-anchor': 'end' }, 'now: frame ' + now));
  if (L === 0) return 'Every rival input up to frame ' + now + ' has arrived, so there is nothing to wait for or guess. Raise the slider.';
  if (s.rule === 'buggy') return 'Your screen is stuck at frame ' + (now - L) + ' until the rival’s input for frame ' + (now - L + 1) + ' arrives. Your own press waits ' + L + ' frame' + (L === 1 ? '' : 's') + '.';
  return 'Your screen reaches frame ' + now + ' and your press shows now. The last ' + L + ' rival frame' + (L === 1 ? ' is a guess' : 's are guesses') + ': repeat the last button that arrived, →.';
}

// ---- Step 3: rewind and replay. ----

function drawRewind(svg, s) {
  const k = s.value, now = 10, x0 = 40, cell = 24, base = 100, unit = 4;
  const px = f => x0 + f * cell + cell / 2;
  frameAxis(svg, now + 1, x0, cell, 118);
  svg.append(sv('line', { x1: x0, y1: base, x2: x0 + (now + 1) * cell, y2: base, class: 'pk-ground' }));
  if (s.rule === 'fixed') svg.append(sv('rect', { x: x0 + k * cell, y: 8, width: (now - k + 1) * cell, height: base - 8, class: 'pk-replay' }));
  svg.append(sv('line', { x1: px(k - 1), y1: 8, x2: px(k - 1), y2: base, class: 'pk-snap' }));
  svg.append(sv('text', { x: px(k - 1) + 3, y: 18, class: 'pk-note' }, 'snapshot ' + (k - 1)));
  const truth = [], shown = [];
  for (let f = 0; f <= now; f++) {
    truth.push(px(f) + ',' + (base - rivalHeight(f, k) * unit));
    const mine = s.rule === 'fixed' ? rivalHeight(f, k) : f < now ? 0 : rivalHeight(f, now);
    shown.push(px(f) + ',' + (base - mine * unit));
  }
  svg.append(sv('polyline', { points: truth.join(' '), class: 'pk-true' }));
  svg.append(sv('polyline', { points: shown.join(' '), class: 'pk-shown' }));
  const theirs = rivalHeight(now, k), mine = s.rule === 'fixed' ? theirs : rivalHeight(now, now);
  svg.append(sv('circle', { cx: px(now), cy: base - mine * unit, r: 5, class: 'pk-dot' }));
  const verdict = mine === theirs ? 'The screens match.' : 'The screens disagree.';
  const work = s.rule === 'fixed' ? 'Rewind to snapshot ' + (k - 1) + ', then re-run frames ' + k + ' to ' + now + ' (' + (now - k + 1) + (now === k ? ' step' : ' steps') + ') before the next picture. ' : 'The jump is applied late, starting at frame ' + now + '. ';
  return work + 'At frame ' + now + ' the rival’s height on your screen is ' + mine + ' px; on the rival’s screen it is ' + theirs + ' px. ' + verdict;
}

// ---- Step 4: a sub-pixel dash and two machines' position fingerprints. ----

function drawDrift(svg, s) {
  const d = dash(s.value, s.rule);
  const a = fingerprint(d.a), b = fingerprint(d.b);
  svg.append(sv('text', { x: 14, y: 20, class: 'pk-diagram-label' }, 'One pixel, enlarged'));
  const left = 18, width = 322, y = 36;
  for (let unit = 0; unit <= 100; unit++) {
    const x = left + width * unit / 100;
    svg.append(sv('line', { x1: x, x2: x, y1: y, y2: y + (unit % 10 === 0 ? 10 : 4), class: 'pk-ruler' }));
  }
  svg.append(sv('line', { x1: left, y1: y, x2: left + width, y2: y, class: 'pk-ruler' }));
  const marker = left + width * 71 / 100;
  svg.append(sv('path', { d: 'M' + marker + ' 33 l-4 -7 h8 z', class: 'pk-dot' }));
  svg.append(sv('text', { x: left, y: 65, class: 'pk-diagram-label' }, '0'));
  const midLabel = s.rule === 'fixed' ? '71 sub-steps' : 'decimal step';
  svg.append(sv('text', { x: marker, y: 65, class: 'pk-diagram-label', 'text-anchor': 'middle' }, midLabel));
  svg.append(sv('text', { x: left + width, y: 65, class: 'pk-diagram-label', 'text-anchor': 'end' }, s.rule === 'fixed' ? '100' : '1 px'));
  svg.append(sv('text', { x: 14, y: 92, class: 'pk-diagram-label' }, 'Position fingerprints · frame ' + s.value));
  for (const [i, hash] of [a, b].entries()) {
    const x = 12 + i * 170;
    svg.append(sv('rect', { x, y: 102, width: 164, height: 30, rx: 4, class: 'pk-cell ' + (i === 0 ? 'pk-mine' : 'pk-rival') }));
    svg.append(sv('text', { x: x + 82, y: 122, class: 'pk-stamp', 'text-anchor': 'middle' }, (i === 0 ? 'You: ' : 'Rival: ') + hash));
  }
  if (s.rule === 'fixed') return 'Frame ' + s.value + ': both machines count ' + (d.a - 10000) + ' sub-steps from the start of the dash on each axis. Their fingerprints match.';
  if (s.value === 0) return 'At frame 0 both fighters start in the same places on both machines. The fingerprints match.';
  return 'Frame ' + s.value + ': your machine puts the fighter ' + d.a.toFixed(8) + ' pixels from the left edge. Your rival’s machine puts the fighter at ' + d.b.toFixed(8) + ' pixels. Different rounding changes the position fingerprint, even before you can see the gap.';
}

// ---- Step 5: compare a guessed hit with the corrected screen. ----

function fighters(svg, y, travel, blocked = false) {
  const attacker = 235 - travel * 5, rival = 250 + travel * 14;
  svg.append(sv('line', { x1: 150, x2: 345, y1: y + 10, y2: y + 10, class: 'pk-ground' }));
  for (const [x, facing, color] of [[attacker, 1, 'pk-attacker'], [rival, -1, 'pk-opponent']]) {
    svg.append(sv('circle', { cx: x, cy: y - 9, r: 4, class: color }));
    svg.append(sv('path', { d: 'M' + x + ' ' + (y - 3) + ' v6 m0 -5 l' + (facing * 7) + ' -2 M' + x + ' ' + (y + 3) + ' l-4 7 m4 -7 l4 7', class: 'pk-fighter ' + color }));
  }
  if (blocked) svg.append(sv('rect', { x: rival - 11, y: y - 15, width: 6, height: 24, rx: 2, class: 'pk-shield' }));
}

function drawPhantom(svg, s) {
  const fixed = s.rule === 'fixed', blocked = s.choice === 'blocked';
  const r = impactReplay(s.value, s.rule, blocked);
  svg.append(sv('text', { x: 12, y: 20, class: 'pk-diagram-label' }, 'Frame ' + r.lastFrame + ' · ' + (fixed ? 'Four-frame impact pause' : 'No impact pause')));
  svg.append(sv('text', { x: 12, y: 48, class: 'pk-diagram-label' }, 'Guessed hit'));
  fighters(svg, 46, r.travel);
  svg.append(sv('text', { x: 12, y: 80, class: 'pk-diagram-label' }, blocked ? 'Replayed block' : 'Confirmed hit'));
  fighters(svg, 78, r.correctedTravel, blocked);
  if (s.preview) {
    svg.append(sv('text', { x: 12, y: 116, class: 'pk-diagram-label' }, 'Both held their spots on frames 3–6.'));
    return 'On frames 3 through 6 the guessed hit and replayed block hold both fighters at the same positions.';
  }
  const soundLine = r.sounds === 1
    ? 'Played: “' + r.punchId + '” (skip)'
    : '“' + r.punchId + '” · played twice';
  svg.append(sv('text', { x: 12, y: 112, class: 'pk-diagram-label' }, soundLine));
  const bell = fixed ? (blocked ? 'silent after block' : 'plays when confirmed') : 'played on guessed hit';
  svg.append(sv('text', { x: 12, y: 135, class: 'pk-diagram-label' }, 'Round bell · ' + bell));
  const replay = r.punchFrame === r.lastFrame ? 'Replay frame ' + r.punchFrame + '. ' : 'Replay frames ' + r.punchFrame + '–' + r.lastFrame + '. ';
  const motion = !blocked ? 'The confirmed hit follows the guessed path.'
    : r.travel === 0 ? 'Both fighters are still at contact when the block arrives. The correction moves neither fighter.'
    : 'The guessed hit pushed the fighters apart. The block snaps them back to where they met.';
  const sound = fixed ? 'The played-sound list keeps “' + r.punchId + '” through the rewind, so the whoosh plays just once.' : 'Crossing the punch frame twice plays the same punch twice.';
  return replay + motion + ' ' + sound + ' Round bell: ' + bell + '.';
}

// ---- The five steps. ----

export const RUNGS = [
  {
    id: 'mud', tab: 'Waiting Lag', title: 'Waiting for Rival',
    intro: 'Each box is one screen picture (frame). It lasts about 17 milliseconds (ms), or 1/60 of a second. The network round-trip time is called ping. Here, the trip takes half that time each way. Your fighter moves at the start of a frame once the rival’s press arrives.',
    question: 'At 100 ms round-trip ping (50 ms one-way), how many frames does your punch wait?',
    options: [
      { value: 'zero', label: '0 frames', why: 'Your tap happens now, but this rule waits for the rival’s message.' },
      { value: 'three', label: '3 frames', why: '' },
      { value: 'six', label: '6 frames', why: 'Six frames cover the round trip. The rival’s press only travels one way.' },
    ],
    answer: 'three', truth: 'The message takes 50 ms one way. Three frames at 60 frames per second take 50 ms, so the fighter moves three frames after your tap.',
    control: { label: 'Round-trip ping', min: 0, max: 200, step: 10, value: 100, unit: 'ms' },
    rules: {
      buggy: { label: 'Wait (delay)', code: ['on my press at frame f:', '  send press to rival', '  wait for rival press (half ping)', '  step game; draw'] },
      fixed: { label: 'Don’t wait (predict)', code: ['on my press at frame f:', '  send press to rival', '  step game now, guessing the rival', '  draw'] },
    },
    key: ['Copper cells: you', 'Tan cells: waiting for the rival'],
    draw: drawMud,
  },
  {
    id: 'predict', tab: 'Instant Guess', title: 'Predict and keep moving',
    intro: 'Your fighter can move as soon as you press punch. While the rival’s next button press travels, your game guesses they’re still holding their last button. The guess keeps both fighters moving on your screen.',
    question: 'The rival has held → for the last five frames. Their next three button presses (inputs) are still travelling. What does your screen show the rival doing now?',
    options: [
      { value: 'freeze', label: 'Frozen until the inputs arrive', why: 'Freezing is what delay netcode does; rollback keeps the game running.' },
      { value: 'idle', label: 'Standing still with no buttons', why: 'This game repeats the last button it received. The rival was holding the right arrow.' },
      { value: 'right', label: 'Still moving right: a guess', why: '' },
    ],
    answer: 'right', truth: 'The game repeats the last button that arrived, →, for the frames still in transit.',
    control: { label: 'Rival frames in transit', min: 0, max: 6, step: 1, value: 3, unit: 'frames' },
    rules: {
      buggy: { label: 'Wait (delay)', code: ['each frame f:', '  wait until rival input for f arrives', '  step(f, mine, theirs)'] },
      fixed: { label: 'Guess (rollback)', code: ['each frame f:', '  theirs = arrived(f) or lastHeld()', '  step(f, mine, theirs)  # shows now', '  save snapshot(f)'] },
    },
    key: ['Blue: rival input that arrived', 'Dashed blue: a guess', '…: still travelling', 'Tan: waiting'],
    draw: drawPredict,
  },
  {
    id: 'rewind', tab: 'Rewind & Replay', title: 'Rewind and replay the jump',
    intro: 'Sometimes the guess is wrong. A late message says the rival really jumped some frames ago, but your screen showed them on the ground. Rollback keeps a snapshot, a saved copy of the game, for every frame. It can load the snapshot from just before the jump, swap in the real input and run forward again.',
    question: 'At frame 10 you learn the rival really jumped at frame 6. How many frames must the game re-run before it draws the next picture?',
    options: [
      { value: 'one', label: 'One: apply the jump to this frame', why: 'Applying it now starts the jump four frames late, so the two screens disagree.' },
      { value: 'five', label: 'Five: frames 6 to 10', why: '' },
      { value: 'ten', label: 'All ten, from the start', why: 'Frames 0 to 5 used correct inputs already, and the snapshot from frame 5 holds their result.' },
    ],
    answer: 'five', truth: 'Load the snapshot from frame 5, then re-run 6, 7, 8, 9 and 10 with the real jump, all before the next picture.',
    control: { label: 'Real jump frame', min: 3, max: 10, step: 1, value: 6, unit: '' },
    rules: {
      buggy: { label: 'Patch now', code: ['when input for frame k arrives late:', '  apply it to the current frame', '  step(now)'] },
      fixed: { label: 'Rewind and replay', code: ['when input for frame k arrives late:', '  state = snapshot(k - 1)   # rewind', '  for f from k to now:', '    state = step(state, mine[f], theirs[f])', '  draw(state)   # in one blink'] },
    },
    key: ['Solid blue: the rival’s real height', 'Dashed copper: the rival on your screen', 'Shaded: frames re-run'],
    draw: drawRewind,
  },
  {
    id: 'drift', tab: 'Whole Steps', title: 'Whole-Number Steps',
    intro: 'Diagonal dashes with decimals can round slightly differently on two machines, drifting fighters apart. Instead, split each pixel into 100 tiny sub-steps and add 71 whole sub-steps right and 71 up per frame—zero decimals. After every frame each machine stamps both positions into a numeric fingerprint (a checksum).',
    question: 'One machine adds 70 sub-steps instead of 71 on frame 1. When could the two players first detect the difference?',
    options: [
      { value: 'first', label: 'When they compare frame 1 fingerprints', why: '' },
      { value: 'pixel', label: 'When the fighters are a full pixel apart', why: 'The fingerprint uses the stored sub-steps, including a change smaller than a pixel.' },
      { value: 'end', label: 'Only after the whole dash ends', why: 'Each frame has its own fingerprint. The players can compare them during the dash.' },
    ],
    answer: 'first', truth: 'The stored positions differ by one sub-step on frame 1. A different fingerprint flags that frame even when the pictures look alike.',
    control: { label: 'Dash frame', min: 0, max: 600, step: 1, value: 1, unit: '' },
    rules: {
      buggy: { label: 'Round decimals', code: ['each frame, on both axes:', '  add the diagonal step', '  your machine keeps more decimals', '  your rival’s machine keeps fewer', 'compare both frame fingerprints'] },
      fixed: { label: 'Count whole sub-steps', code: ['each frame:', '  rightPos = rightPos + 71 sub-steps', '  upPos = upPos + 71 sub-steps', 'compare both frame fingerprints'] },
    },
    key: [],
    draw: drawDrift,
  },
  {
    id: 'phantom', tab: 'Impact Pause', title: 'Impact Pause & Sound',
    intro: 'Your punch looks like a knockout on frame 3. A late message says the rival blocked. Pause both fighters at contact for four frames. Neither travels down the wrong path, so a rewind within the pause can show the block without moving them.',
    question: 'The punch made a whoosh, even though it was blocked. Replaying frames 3–6 crosses the punch again. How can you hear it just once?',
    options: [
      { value: 'pause', label: 'Freeze the pictures for longer', why: 'Pausing motion holds the fighters still. The game still processes the sound event again.' },
      { value: 'id', label: 'Remember “punch on frame 3” in a played-sound list', why: '' },
      { value: 'clear', label: 'Clear the played-sound list on rewind', why: 'Clearing the list erases the evidence that this punch already played.' },
    ],
    answer: 'id', truth: 'When the whoosh first plays, add “punch on frame 3” to the played list. Keep that list through the rewind so replay skips the same whoosh. Hold the round-ending bell until the rival’s real move confirms a knockout.',
    control: { label: 'Frames to replay, starting at contact', min: 1, max: 6, step: 1, value: 4, unit: 'frames' },
    choice: { label: 'Real outcome', options: [{ value: 'blocked', label: 'Blocked' }, { value: 'hit', label: 'Knockout' }], value: 'blocked' },
    rules: {
      buggy: { label: 'Move and play again', code: ['on contact: play punch', 'on guessed knockout: play round bell', 'on replay: run those sounds again'] },
      fixed: { label: 'Pause and remember sounds', code: ['on contact: pause both for four frames', 'id = punch + its original frame', 'if id is new: play punch and save id', 'keep played IDs through the rewind', 'on confirmed knockout: play round bell'] },
    },
    key: [],
    draw: drawPhantom,
  },
];

// ---- Page wiring. ----

function rungView(rung, state, index, rerender) {
  const box = el('article', { class: 'pk-rung', 'aria-labelledby': 'pk-title-' + rung.id });
  box.append(el('p', { class: 'pk-kicker' }, 'Step ' + (index + 1) + ' of ' + RUNGS.length));
  box.append(el('h3', { id: 'pk-title-' + rung.id }, rung.title));
  box.append(el('p', {}, rung.intro));
  if (rung.id === 'mud' && !state.pick) {
    const sample = el('figure', { class: 'pk-sample' });
    sample.append(el('figcaption', {}, '50 ms ping: 25 ms one-way = 2 frames of wait.'));
    const svg = sv('svg', { viewBox: '0 0 360 112', class: 'pk-visual pk-timeline', role: 'img' });
    svg.setAttribute('aria-label', drawMud(svg, { rule: 'buggy', value: 50 }));
    sample.append(svg);
    box.append(sample);
  }
  if (!state.pick && (rung.id === 'drift' || rung.id === 'phantom')) {
    const svg = sv('svg', { viewBox: '0 0 360 144', class: 'pk-visual', role: 'img' });
    const example = rung.id === 'drift' ? { value: 0, rule: 'fixed' } : { value: 4, rule: 'fixed', choice: 'blocked', preview: true };
    svg.setAttribute('aria-label', rung.draw(svg, example));
    box.append(svg);
  }
  box.append(predictForm(rung, state, rerender));
  if (state.pick) box.append(pokePanel(rung, state, rerender));
  return box;
}

function predictForm(rung, state, rerender) {
  const form = el('form', { class: 'pk-predict' });
  const set = el('fieldset');
  set.append(el('legend', {}, rung.question));
  for (const option of rung.options) {
    const label = el('label');
    const input = el('input', { type: 'radio', name: 'pk-' + rung.id, value: option.value });
    if (state.pick === option.value) input.checked = true;
    if (state.pick) input.disabled = true;
    label.append(input, document.createTextNode(' ' + option.label));
    set.append(label);
  }
  form.append(set);
  if (state.pick) { form.append(verdict(rung, state.pick)); return form; }
  const hint = el('p', { class: 'pk-hint', 'aria-live': 'polite' });
  form.append(el('button', { type: 'submit', class: 'pk-commit' }, 'Lock in my answer'), hint);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const chosen = form.querySelector('input:checked');
    if (!chosen) { hint.textContent = 'Pick an answer first. A wrong guess is fine: it is what makes the reveal stick.'; return; }
    state.pick = chosen.value;
    rerender(true);
  });
  return form;
}

function verdict(rung, pick) {
  const right = pick === rung.answer;
  const box = el('div', { class: 'pk-verdict ' + (right ? 'pk-right' : 'pk-wrong'), tabindex: '-1' });
  box.append(el('p', { class: 'pk-verdict-head' }, right ? 'Right.' : 'Not quite.'));
  box.append(el('p', {}, rung.truth));
  const chosen = rung.options.find(option => option.value === pick);
  if (!right && chosen) box.append(el('p', { class: 'pk-why' }, 'Why your pick misses: ' + chosen.why));
  box.append(el('p', { class: 'pk-hint' }, 'Move the slider and switch rules to compare the results.'));
  return box;
}

// The poke panel redraws in place (no rebuild), so a slider keeps its drag and a toggle keeps focus.
function pokePanel(rung, state) {
  const panel = el('div', { class: 'pk-panel' });
  const svg = sv('svg', { viewBox: '0 0 360 144', class: 'pk-visual', role: 'img' });
  const readout = el('p', { class: 'pk-readout', 'aria-live': 'polite' });
  const code = el('code');
  const pre = el('pre', { class: 'pk-code', 'aria-label': 'The rule in use' });
  pre.append(code);
  const refresh = () => {
    svg.replaceChildren();
    const text = rung.draw(svg, state);
    svg.setAttribute('aria-label', text);
    readout.textContent = text;
    code.textContent = rung.rules[state.rule].code.join('\n');
    for (const button of panel.querySelectorAll('button[data-group]')) {
      button.setAttribute('aria-pressed', String(state[button.dataset.group] === button.dataset.value));
    }
  };
  const key = el('ul', { class: 'pk-key' });
  for (const item of rung.key) key.append(el('li', {}, item));
  panel.append(svg);
  if (key.childElementCount) panel.append(key);
  panel.append(readout, slider(rung, state, refresh));
  if (rung.choice) panel.append(buttonGroup(rung.choice.label, 'choice', rung.choice.options, state, refresh));
  const rules = [{ value: 'buggy', label: rung.rules.buggy.label }, { value: 'fixed', label: rung.rules.fixed.label }];
  panel.append(buttonGroup('Rule', 'rule', rules, state, refresh), pre);
  refresh();
  return panel;
}

function slider(rung, state, refresh) {
  const c = rung.control;
  const id = 'pk-slider-' + rung.id;
  const wrap = el('div', { class: 'pk-control' });
  const label = el('label', { for: id }, c.label + ': ');
  const output = el('output', { for: id });
  const show = () => { output.textContent = state.value + (c.unit ? ' ' + c.unit : ''); };
  label.append(output);
  const input = el('input', { type: 'range', id, min: c.min, max: c.max, step: c.step, value: state.value });
  input.addEventListener('input', () => { state.value = Number(input.value); show(); refresh(); });
  show();
  wrap.append(label, input);
  return wrap;
}

function buttonGroup(name, key, options, state, refresh) {
  const group = el('div', { class: 'pk-toggle', role: 'group', 'aria-label': name });
  group.append(el('span', { class: 'pk-toggle-name' }, name + ':'));
  for (const option of options) {
    const button = el('button', { type: 'button', 'data-group': key, 'data-value': option.value }, option.label);
    button.addEventListener('click', () => { state[key] = option.value; refresh(); });
    group.append(button);
  }
  return group;
}

function navigation(nav, current, go) {
  nav.replaceChildren();
  RUNGS.forEach((rung, index) => {
    const button = el('button', { type: 'button', class: 'pk-step' }, (index + 1) + '. ' + rung.tab);
    if (index === current) button.setAttribute('aria-current', 'step');
    button.addEventListener('click', () => go(index, true));
    nav.append(button);
  });
}

function pager(current, go) {
  const bar = el('div', { class: 'pk-pager' });
  const back = el('button', { type: 'button' }, '← Previous step');
  const next = el('button', { type: 'button' }, 'Next step →');
  back.disabled = current === 0;
  next.disabled = current === RUNGS.length - 1;
  back.addEventListener('click', () => go(current - 1, true));
  next.addEventListener('click', () => go(current + 1, true));
  bar.append(back, next);
  return bar;
}

export function start(section) {
  const nav = section.querySelector('#poke-rungs');
  const stage = section.querySelector('#poke-stage');
  if (!nav || !stage) return;
  const states = RUNGS.map(rung => ({ pick: null, value: rung.control.value, rule: 'buggy', choice: rung.choice?.value ?? null }));
  let current = 0;
  const render = focus => {
    navigation(nav, current, go);
    stage.replaceChildren(rungView(RUNGS[current], states[current], current, () => render('.pk-verdict')), pager(current, go));
    stage.querySelector('h3')?.setAttribute('tabindex', '-1');
    if (focus) stage.querySelector(focus)?.focus();
  };
  const go = (index, moveFocus) => { current = Math.max(0, Math.min(RUNGS.length - 1, index)); render(moveFocus ? 'h3' : null); };
  render(null);
}

const section = typeof document === 'undefined' ? null : document.getElementById('poke');
if (section) start(section);
