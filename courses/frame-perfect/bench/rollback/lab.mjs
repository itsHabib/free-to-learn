import { ROOM, PRESSES, RESIDUE, FIELDS, makeTape, checksum } from './tape.mjs';

const el = id => document.getElementById(id);
const prefix = 'frame-perfect/rollback/1/';
const names = ['Copper', 'Blue'];
const fieldNames = { x: 'left edge', height: 'height', speed: 'rightward speed', rise: 'upward speed' };
const config = { fixed: false, mode: 'rollback', residue: RESIDUE };
let tape = makeTape(config);
let tick = 47;
let opened = false;
let records = [];

function readRecords() {
  return Object.keys(localStorage).filter(k => k.startsWith(prefix))
    .map(k => JSON.parse(localStorage.getItem(k))).sort((a, b) => a.at.localeCompare(b.at));
}

function record(question, answer, result) {
  try {
    const attempt = { version: 1, question, answer, result, at: new Date().toISOString(),
      priorFeedback: records.filter(r => r.question === question).length, viewed: { tick, ...config, sample: el('sample').value } };
    localStorage.setItem(prefix + crypto.randomUUID(), JSON.stringify(attempt));
    records = readRecords();
    drawRecords();
    el('save-status').textContent = '';
    return true;
  } catch {
    el('save-status').textContent = 'Your browser could not save this prediction. Allow local browser storage or free some space, then submit it again.';
    return false;
  }
}

function drawRecords() {
  el('attempts').replaceChildren(...records.map(r => {
    const li = document.createElement('li');
    const run = r.viewed.residue < 0 ? 'slower copy' : 'original exchange';
    const precision = r.viewed.fixed ? 'whole sixteenths' : 'keep the fraction';
    li.textContent = `${r.question} (${run}, ${r.viewed.mode}, ${precision}). Your answer: ${r.answer}. Result: ${r.result}`;
    return li;
  }));
}

// Draw both views through the same camera. Character bodies and the wall share
// world coordinates with the collision test. Round only for drawing the screen.
function runner(player, index, camera) {
  const x = Math.round(player.x / tape.units) - camera;
  const y = 53 - Math.round(player.height / tape.units);
  const color = index ? '#427489' : '#b96533';
  return `<g transform="translate(${x} ${y})"><ellipse cx="3" cy="${54-y}" rx="4" ry=".7" fill="#766f5d" opacity=".4"/>
    <path d="M0 -5.7 Q3 -7 6 -5.7 L6 -1 Q5.8 0 4.8 0 H1 Q0 0 0 -1Z" fill="${color}" stroke="#372e25" stroke-width=".55"/>
    <path d="M.4 -6.1h5.2 M2.2 -6.8h1.6 M4 -3.8h1" stroke="#372e25" stroke-width=".8"/></g>`;
}

function drawScreen(index, row, camera) {
  const svg = el(index ? 'screen-b' : 'screen-a');
  const state = row.peers[index].shown;
  const left = ROOM.wall - camera;
  const wall = left < 138 ? `<rect x="${left}" y="4" width="${ROOM.thickness}" height="49" fill="url(#brick${index})" stroke="#686254" stroke-width=".7"/>
    <path d="M${left+18} 4v49" stroke="#6b6255" stroke-dasharray="2 2" stroke-width=".65"/>` : '';
  svg.innerHTML = `<defs><pattern id="brick${index}" width="12" height="8" patternUnits="userSpaceOnUse">
    <rect width="12" height="8" fill="#bdb8a5"/><path d="M0 0h12M0 4h12M4 0v4m6 0v4" stroke="#a49d89" stroke-width=".55"/></pattern></defs>
    <rect width="138" height="66" fill="#efedde"/>
    <path d="M0 40l18 -8 12 5 19 -11 16 7 21 -10 27 13 25 -5v23H0" fill="#dedfcf"/>
    <path d="M0 46l27 -9 15 6 18 -6 23 5 18 -7 37 6v13H0" fill="#d0d4c2"/>
    <path d="M0 53h138v13H0" fill="#d3c8ae"/><path d="M0 53h138" stroke="#5e644c" stroke-width="1"/>
    ${wall}${state.players.map((p,i) => runner(p,i,camera)).join('')}`;
  const x = Math.round(state.players[0].x / tape.units);
  const height = Math.round(state.players[0].height / tape.units);
  const blueHeight = Math.round(state.players[1].height / tape.units);
  const side = x >= ROOM.wall + ROOM.thickness ? 'beyond the wall' : 'before the wall';
  svg.setAttribute('aria-label', `Copper is ${side}, ${height} pixels above the floor. Blue is ${blueHeight} pixels above the floor.`);
  el(index ? 'readout-b' : 'readout-a').textContent = `Copper’s left edge: ${x}`;
}

function drawInspector(row) {
  const sample = el('sample').value;
  const [a,b] = row.peers.map(p => p[sample]);
  const hashes = [a,b].map(s => checksum(s, tape.fixed));
  el('hash-summary').textContent = `Game frame ${a.frame} · ${sample === 'settled' ? 'both button records known' : 'screen as it appeared'} · Checksums ${hashes[0] === hashes[1] ? 'match' : 'differ'}.`;
  el('units').textContent = tape.fixed ? 'Saved whole counts. 16 counts = 1 pixel. Speeds are counts per game step.' :
    'Saved pixels, including fractions. Speeds are pixels per game step.';
  const lines = [['Checksum', ...hashes]];
  a.players.forEach((p,i) => {
    for (const field of FIELDS) lines.push([names[i] + ' · ' + fieldNames[field], p[field], b.players[i][field]]);
  });
  el('diff').replaceChildren(...lines.map(([label,x,y]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = label + (x !== y ? ' (differs)' : '');
    tr.append(th);
    if (x !== y) tr.className = 'changed';
    for (const value of [x,y]) {
      const td = document.createElement('td');
      td.textContent = String(value);
      tr.append(td);
    }
    return tr;
  }));
}

function describe(row) {
  const timing = `45 milliseconds each way. At 60 steps per second, the next whole tick is ${tape.lag} ticks later.`;
  if (tape.mode === 'delay') return `${timing} Both computers have buttons through frame ${row.confirmed}. Both draw frame ${row.frame}. Copper’s press on tick ${PRESSES[0]} appears on tick ${PRESSES[0]+tape.lag}.`;
  const corrections = row.peers.flatMap((p,i) => p.restored === null ? [] :
    [`Peer ${i ? 'B' : 'A'} got ${names[1-i]}’s ${row.confirmed === PRESSES[1-i] ? 'press' : 'release'} for frame ${row.confirmed}, restored frame ${p.restored} and replayed ${p.replayed} earlier steps.`]);
  if (corrections.length) return corrections.join(' ');
  if (row.tick === PRESSES[0]) return `Copper just pressed jump. Peer A draws it now. Peer B still guesses Copper’s last button (released). Watch Peer B when the press arrives on tick ${row.tick+tape.lag}.`;
  return `${timing} Both draw frame ${row.frame}. ${row.confirmed === row.frame ? 'Both know all buttons for this frame.' : `Remote buttons are known through frame ${row.confirmed}. Later steps use guesses.`}`;
}

function draw() {
  const row = tape.rows[tick];
  const camera = Math.min(ROOM.wall-61, Math.round(row.peers[0].shown.players[0].x/tape.units)-53);
  drawScreen(0,row,camera);
  drawScreen(1,row,camera);
  el('frame-label').textContent = `Game frame ${row.frame} of ${ROOM.ticks}`;
  if (!opened) return;
  el('scene-label').textContent = config.residue > 0 ? 'Original exchange' : 'Slower copy exchange';
  el('clock').textContent = `${tick} of ${tape.rows.length-1}`;
  el('tick').max = tape.rows.length-1;
  el('tick').value = tick;
  el('back').disabled = tick === 0;
  el('next').disabled = tick === tape.rows.length-1;
  const [a,b] = row.peers.map(p => Math.round(p.shown.players[0].x / tape.units));
  el('positions').textContent = `Copper on screen · A: pixel ${a} · B: pixel ${b} · ${Math.abs(a-b)} pixels apart.`;
  el('exchange').textContent = describe(row);
  drawInspector(row);
  const impact = el('impact');
  impact.hidden = row.frame !== ROOM.ticks;
  if (!impact.hidden) {
    const approach = tape.rows.find(r => r.frame === ROOM.ticks - 1);
    const depths = approach.peers.map(p => {
      const { x, speed } = p.shown.players[0];
      return (x + speed) / tape.units + ROOM.width - ROOM.wall;
    });
    impact.textContent = `At impact, Copper’s front edge reaches ${depths[0]} pixels into the wall on A and ${depths[1]} on B. Halfway is ${ROOM.thickness / 2} pixels. Only a front edge past halfway exits on the far side.`;
  }
}

const seek = value => { tick = value; draw(); };
function rerun() {
  config.mode = document.querySelector('input[name=mode]:checked').value;
  config.fixed = document.querySelector('input[name=precision]:checked').value === 'fixed';
  tape = makeTape(config);
  el('cause').value = '';
  el('diagnosis-result').textContent = '';
  draw();
}
const openingPrompt = el('opening').querySelector('legend').textContent;
function reveal(guess) {
  opened = true;
  el('opening').hidden = true;
  el('workbench').hidden = false;
  const [a,b] = tape.rows[48].peers.map(p => p.shown.players[0].x);
  el('verdict').textContent = `Your first run: you picked “${guess}.” At frame 48, Copper stops at pixel ${a} on Peer A. On Peer B it passes through the solid wall to pixel ${b}. That is a wall clip. The screens disagree by ${b-a} pixels. Was the late button responsible?`;
  seek(48);
}

el('opening').addEventListener('submit', e => {
  e.preventDefault();
  const answer = e.submitter.textContent;
  if (!record(openingPrompt, answer, 'Opposite sides')) return;
  reveal(answer);
  el('verdict').focus();
});
el('tick').oninput = e => seek(Number(e.target.value));
el('back').onclick = () => seek(tick-1);
el('next').onclick = () => seek(tick+1);
el('initial').onclick = () => seek(0);
el('press').onclick = () => seek(PRESSES[0]);
el('arrival').onclick = () => seek(PRESSES[0]+tape.lag);
el('finish').onclick = () => seek(tape.rows.length-1);
el('sample').onchange = draw;
for (const input of document.querySelectorAll('input[type=radio]')) input.onchange = rerun;

for (const [index, name] of names.entries()) {
  for (const field of FIELDS) el('cause').add(new Option(name + ' · ' + fieldNames[field], index + '/' + field));
}
el('diagnose').onsubmit = e => {
  e.preventDefault();
  const first = tape.rows.find(r => {
    const [a,b] = r.peers.map(p => checksum(p.settled,tape.fixed));
    return a !== b;
  });
  let diffs = [];
  if (first) {
    const [a,b] = first.peers.map(p => p.settled.players);
    diffs = a.flatMap((player,i) => FIELDS.filter(f => player[f] !== b[i][f]).map(f => i + '/' + f));
  }
  const selected = el('cause').value;
  const right = first ? diffs.includes(selected) : selected === 'none';
  const evidence = first ? `Compare frame ${first.confirmed}. Copper’s rightward speed is ${first.peers[0].settled.players[0].speed} on A and ${first.peers[1].settled.players[0].speed} on B.` :
    'After the repair every confirmed frame matches, including during the jump exchange.';
  const result = (right ? 'That fits the saved values. ' : 'Take another look. ') + evidence;
  if (!record(el('diagnose').querySelector('label').textContent, el('cause').selectedOptions[0].text, result)) return;
  el('diagnosis-result').textContent = result;
};

el('transfer').onsubmit = e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const trial = makeTape({ residue: -RESIDUE });
  const starts = trial.rows[0].peers.map(p => checksum(p.settled,false));
  const ends = trial.rows.at(-1).peers.map(p => p.settled.players[0].x);
  const start = starts[0] === starts[1] ? 'same' : 'apart';
  const wall = ends[0] === ends[1] ? 'same' : 'apart';
  const answer = `Starting checksums: ${data.get('start')}. Final sides: ${data.get('wall')}.`;
  const result = `${data.get('start') === start ? 'Starting checksums correct.' : 'Check the starting speeds.'} ${data.get('wall') === wall ? 'Final sides correct.' : 'Check the midpoint rule.'} The starting checksums differ. Both copies stop at pixel ${ends[0]}: one ties the midpoint and the slower one falls short.`;
  if (!record(el('new-title').nextElementSibling.textContent + ' Starting checksums? Final sides of the wall?', answer, result)) return;
  config.residue = -RESIDUE;
  document.querySelector('[value=rollback]').checked = true;
  document.querySelector('[value=float]').checked = true;
  tick = trial.rows.length-1;
  rerun();
  el('transfer-result').textContent = result + ' The tape now holds your slower run. Compare Start with All inputs received.';
  el('original').hidden = false;
};
el('original').onclick = () => {
  config.residue = RESIDUE;
  rerun();
  el('original').hidden = true;
  el('transfer-result').textContent = 'The tape shows the original exchange again.';
};
el('download').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(records,null,2)], { type:'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'jump-predictions.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
try {
  records = readRecords();
  drawRecords();
  const first = records.find(r => r.question === openingPrompt);
  if (first) reveal(first.answer);
} catch { el('save-status').textContent = 'Could not read saved predictions in this browser.'; }
draw();
