// 5-Step Interactive Explorer (sections keep the internal name "rung"). Each step: watch a starting state, commit a
// prediction, then the key control unlocks and the reveal explains the outcome.
// No inline styles: state is shown with SVG attributes and CSS classes only.

const NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);

function svgEl(tag, attrs, text) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

function clear(svg) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
}

// Small seeded PRNG so every visit shows the same clouds and static.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setToggle(btn, on, onText, offText) {
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.textContent = on ? onText : offText;
}

// ---------- Prediction wiring (shared) ----------
// feedback[choice] = text shown after commit; correct = the right choice.
function wirePrediction(rung, correct, feedback, outcome, onCommit) {
  const section = $('rung-' + rung);
  const box = section.querySelector('[data-predict]');
  const reveal = section.querySelector('.reveal');
  const buttons = [...box.querySelectorAll('button[data-choice]')];
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      if (box.dataset.committed) return;
      box.dataset.committed = btn.dataset.choice;
      const right = btn.dataset.choice === correct;
      for (const b of buttons) {
        b.setAttribute('aria-disabled', 'true');
        if (b === btn) b.dataset.state = right ? 'right' : 'wrong';
        else if (b.dataset.choice === correct) b.dataset.state = 'right';
      }
      reveal.textContent = '';
      const verdict = document.createElement('p');
      verdict.className = right ? 'verdict ok' : 'verdict miss';
      verdict.textContent = (right ? 'You predicted it. ' : 'Not quite. ') + feedback[btn.dataset.choice];
      const why = document.createElement('p');
      why.className = 'why';
      why.textContent = 'What happened: ' + outcome;
      reveal.append(verdict, why);
      reveal.hidden = false;
      for (const control of section.querySelectorAll('.poke button[disabled]')) control.disabled = false;
      for (const note of section.querySelectorAll('[data-lock-note]')) note.hidden = true;
      onCommit();
      if (typeof window.siteAnalytics === 'function') {
        const act = 'rung-' + rung;
        window.siteAnalytics('exercise_attempted', 'post-quantum-cryptography', act);
        window.siteAnalytics(right ? 'exercise_passed' : 'exercise_failed', 'post-quantum-cryptography', act);
      }
    });
  }
}

// ---------- Rung 1: repeat finder ----------
const r1 = { filter: false };
const R1_CLASSICAL = Array.from({ length: 16 }, (_, i) => [0.35, 0.8, 0.55, 0.2][i % 4]);
const R1_GRID = (() => {
  const rand = mulberry32(11);
  return Array.from({ length: 16 }, () => 0.15 + rand() * 0.75);
})();

function drawBars(svg, x0, values, cls) {
  const w = 9;
  values.forEach((v, i) => {
    const h = v * 60;
    svg.append(svgEl('rect', { x: x0 + i * 10, y: 100 - h, width: w - 2, height: h, class: cls }));
  });
}

function drawR1() {
  const svg = $('r1-svg');
  clear(svg);
  const panels = [
    { x: 10, title: 'Classical lock', values: R1_CLASSICAL, opens: true },
    { x: 190, title: 'Noisy grid lock', values: R1_GRID, opens: false },
  ];
  for (const p of panels) {
    svg.append(svgEl('rect', { x: p.x, y: 8, width: 160, height: 184, class: 'panel' }));
    svg.append(svgEl('text', { x: p.x + 80, y: 28, 'text-anchor': 'middle', class: 'svg-title' }, p.title));
    drawBars(svg, p.x + 2, p.values, p.opens ? 'bar repeat' : 'bar noise');
    const open = r1.filter && p.opens;
    if (r1.filter) {
      const peak = p.opens ? 56 : 8;
      svg.append(svgEl('rect', { x: p.x + 20, y: 128, width: 120, height: 2, class: 'axis' }));
      svg.append(svgEl('rect', { x: p.x + 74, y: 128 - peak * 0.4, width: 12, height: peak * 0.4, class: p.opens ? 'spike hot' : 'spike' }));
      svg.append(svgEl('text', { x: p.x + 80, y: 143, 'text-anchor': 'middle', class: 'svg-small' }, 'repeat finder output'));
    }
    svg.append(svgEl('rect', { x: p.x + 30, y: 152, width: 100, height: 30, rx: 4, class: open ? 'badge broken' : 'badge safe' }));
    svg.append(svgEl('text', { x: p.x + 80, y: 172, 'text-anchor': 'middle', class: 'badge-text' }, open ? 'OPEN' : 'LOCKED'));
  }
  $('r1-readout').textContent = r1.filter
    ? 'Repeat finder on: the classical pattern repeats every 4 bars, so the finder spikes and that lock opens. The grid lock shows no spike and stays locked.'
    : 'Repeat finder off: both recordings sit on the disk, still locked.';
}

function initR1() {
  const btn = $('r1-filter');
  btn.addEventListener('click', () => {
    r1.filter = !r1.filter;
    setToggle(btn, r1.filter, 'Quantum repeat finder: on', 'Quantum repeat finder: off');
    drawR1();
  });
  wirePrediction(1, 'classical', {
    both: 'The finder needs a repeating pattern. The grid lock has none, so it stays shut.',
    classical: 'The classical pattern repeats, so the finder catches it. The grid has nothing to catch.',
    neither: 'A large quantum computer finds hidden repeats quickly, so the classical lock does open.',
  }, 'the classical lock\'s repeating pattern produced a spike and the lock opened; the noisy grid produced no spike and stayed locked.', () => {
    r1.filter = true;
    setToggle(btn, true, 'Quantum repeat finder: on', 'Quantum repeat finder: off');
    drawR1();
  });
  drawR1();
}

// ---------- Rung 2: noisy dial and compass hint ----------
const r2 = { noise: 40, hint: false };
const R2_TRUE = 80; // shared value in degrees, close to the 90° zone line of layout A

function r2Bits() {
  const phone = R2_TRUE - r2.noise / 2;
  const server = R2_TRUE + r2.noise / 2;
  // Layout A: bit 0 within 90° of 0°. Layout B (rotated 90°): bit 0 within 90° of 90°.
  // Phone's hint picks the layout that keeps ITS dot farther from a zone line.
  const distA = Math.abs(90 - Math.abs(phone));
  const distB = Math.min(Math.abs(phone), Math.abs(180 - phone));
  const layout = r2.hint && distB > distA ? 'B' : 'A';
  const centre = layout === 'A' ? 0 : 90;
  const bit = a => (Math.abs(((a - centre + 540) % 360) - 180) > 90 ? 1 : 0);
  return { phone, server, layout, centre, phoneBit: bit(phone), serverBit: bit(server) };
}

function polar(cx, cy, r, deg) {
  // 0° at the top, clockwise.
  const rad = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function halfDisc(cx, cy, r, from) {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, from + 180);
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
}

function drawR2() {
  const svg = $('r2-svg');
  clear(svg);
  const s = r2Bits();
  const cx = 120, cy = 110, r = 90;
  // Zone for bit 0 is centred on s.centre; it spans centre-90 .. centre+90.
  svg.append(svgEl('path', { d: halfDisc(cx, cy, r, s.centre - 90), class: 'zone zero' }));
  svg.append(svgEl('path', { d: halfDisc(cx, cy, r, s.centre + 90), class: 'zone one' }));
  const [l0x, l0y] = polar(cx, cy, r * 0.55, s.centre);
  const [l1x, l1y] = polar(cx, cy, r * 0.55, s.centre + 180);
  svg.append(svgEl('text', { x: l0x, y: l0y + 5, 'text-anchor': 'middle', class: 'zone-label' }, 'bit 0'));
  svg.append(svgEl('text', { x: l1x, y: l1y + 5, 'text-anchor': 'middle', class: 'zone-label' }, 'bit 1'));
  const [ax, ay] = polar(cx, cy, r - 12, s.phone);
  const [bx, by] = polar(cx, cy, r - 12, s.server);
  svg.append(svgEl('circle', { cx: ax, cy: ay, r: 9, class: 'dot alice' }));
  svg.append(svgEl('circle', { cx: bx, cy: by, r: 9, class: 'dot bob' }));
  const match = s.phoneBit === s.serverBit;
  const legendX = 232;
  svg.append(svgEl('circle', { cx: legendX, cy: 40, r: 7, class: 'dot alice' }));
  svg.append(svgEl('text', { x: legendX + 14, y: 45, class: 'svg-text' }, `Phone: bit ${s.phoneBit}`));
  svg.append(svgEl('circle', { cx: legendX, cy: 70, r: 7, class: 'dot bob' }));
  svg.append(svgEl('text', { x: legendX + 14, y: 75, class: 'svg-text' }, `Server: bit ${s.serverBit}`));
  const split = s.layout === 'A' ? '(horizontal split)' : '(vertical split)';
  svg.append(svgEl('text', { x: legendX - 8, y: 104, class: 'svg-small' }, r2.hint ? `Hint: Layout ${s.layout}` : `No hint: Layout ${s.layout}`));
  svg.append(svgEl('text', { x: legendX - 8, y: 122, class: 'svg-small' }, split));
  svg.append(svgEl('rect', { x: legendX - 8, y: 136, width: 120, height: 32, rx: 4, class: match ? 'badge safe' : 'badge broken' }));
  svg.append(svgEl('text', { x: legendX + 52, y: 157, 'text-anchor': 'middle', class: 'badge-text' }, match ? 'KEYS MATCH' : 'MISMATCH'));
  $('r2-noise-out').textContent = String(r2.noise);
  const layoutName = `Layout ${s.layout} ${split}`;
  $('r2-readout').textContent = match
    ? `Noise ${r2.noise}°, ${layoutName}: both dots sit in the bit-${s.phoneBit} zone, so the key bits agree.`
    : `Noise ${r2.noise}°, ${layoutName}: the dots straddle the dividing line, so Phone reads ${s.phoneBit} and Server reads ${s.serverBit}. The key fails.`;
}

function initR2() {
  const slider = $('r2-noise');
  slider.addEventListener('input', () => {
    r2.noise = Number(slider.value);
    drawR2();
  });
  const btn = $('r2-hint');
  btn.addEventListener('click', () => {
    r2.hint = !r2.hint;
    setToggle(btn, r2.hint, 'Compass hint: on', 'Compass hint: off');
    drawR2();
  });
  wirePrediction(2, 'agree-safe', {
    'agree-safe': 'The hint only names a layout, and either bit can sit in either layout.',
    'agree-leak': 'The hint names a dial layout, not a bit. Bit 0 and bit 1 both occur under each layout, so a listener learns nothing about the bit.',
    nothing: 'The noise stays, but the hint moves the zone line away from both dots, so the small gap no longer matters.',
  }, 'the dial switched to the way of splitting Phone named (Layout B, vertical split). Both dots now sit well inside one zone, so both read the same bit.', () => {
    r2.hint = true;
    setToggle(btn, true, 'Compass hint: on', 'Compass hint: off');
    drawR2();
  });
  drawR2();
}

// ---------- Rung 3: probing oracle ----------
const R3_SECRET = [1, 0, 1, 1, 0, 0, 1, 0];
const r3 = { silent: false, sent: 0, log: [], learned: new Map() };

// Silent rejection: the reply is made from a hidden server value and the exact capsule, so the
// same capsule always gets the same key-like reply, valid or bent.
function r3KeyLike(pos) {
  const rand = mulberry32(0x5EED + pos * 977);
  let hex = '';
  for (let i = 0; i < 4; i++) hex += Math.floor(rand() * 256).toString(16).padStart(2, '0');
  return hex + '…';
}

function r3Send() {
  const pos = r3.sent % R3_SECRET.length;
  r3.sent += 1;
  let reply;
  if (r3.silent) {
    reply = { kind: 'derived', text: 'key ' + r3KeyLike(pos) };
  } else {
    const complain = R3_SECRET[pos] === 1;
    reply = { kind: complain ? 'complain' : 'accept', text: complain ? 'ERROR: bad capsule' : 'OK' };
    r3.learned.set(pos, R3_SECRET[pos]);
  }
  r3.log.push({ n: r3.sent, pos, ...reply });
  if (r3.log.length > 6) r3.log.shift();
  drawR3();
}

function drawR3() {
  const svg = $('r3-svg');
  clear(svg);
  svg.append(svgEl('text', { x: 12, y: 22, class: 'svg-title' }, 'Bent capsule'));
  svg.append(svgEl('text', { x: 150, y: 22, class: 'svg-title' }, 'Server reply'));
  if (r3.log.length === 0) {
    svg.append(svgEl('text', { x: 12, y: 60, class: 'svg-text' }, 'No capsules sent yet. Press "Send".'));
    if (r3.silent) svg.append(svgEl('text', { x: 12, y: 84, class: 'svg-small' }, 'New log: silent rejection is on.'));
  }
  r3.log.forEach((row, i) => {
    const y = 34 + i * 26;
    svg.append(svgEl('rect', { x: 12, y, width: 22, height: 16, rx: 3, class: 'capsule' }));
    svg.append(svgEl('text', { x: 42, y: y + 13, class: 'svg-text' }, `#${row.n} bend ${row.pos + 1}`));
    svg.append(svgEl('rect', { x: 146, y: y - 2, width: 202, height: 20, rx: 3, class: 'reply ' + row.kind }));
    svg.append(svgEl('text', { x: 154, y: y + 13, class: 'svg-mono' }, row.text));
  });
  // Attacker's notebook: secret bits learned so far.
  svg.append(svgEl('text', { x: 12, y: 200, class: 'svg-small' }, 'Secret bits the attacker has learned:'));
  R3_SECRET.forEach((_, i) => {
    const known = r3.learned.has(i);
    svg.append(svgEl('rect', { x: 12 + i * 26, y: 206, width: 22, height: 20, class: known ? 'cell known' : 'cell' }));
    svg.append(svgEl('text', { x: 23 + i * 26, y: 221, 'text-anchor': 'middle', class: 'svg-mono' }, known ? String(r3.learned.get(i)) : '?'));
  });
  $('r3-readout').textContent = r3.silent
    ? `Silent rejection on: every reply looks like a normal key, never an error. It is always the exact same key-like value whenever that same capsule is sent again, so the notebook stays at ${r3.learned.size} of 8 bits.`
    : `Server complains or accepts: the attacker has read ${r3.learned.size} of 8 secret bits from the replies.`;
}

function initR3() {
  $('r3-send').addEventListener('click', r3Send);
  const btn = $('r3-silent');
  // Switching modes starts a fresh log so old OK/ERROR rows never sit beside key-like replies.
  const setSilent = on => {
    r3.silent = on;
    r3.log = [];
    setToggle(btn, on, 'Silent rejection: on', 'Silent rejection: off');
    drawR3();
  };
  btn.addEventListener('click', () => setSilent(!r3.silent));
  wirePrediction(3, 'nothing', {
    bit: 'The leak came from the difference between a complaint and an OK. Now every reply looks like a normal key, so there is no difference to read.',
    nothing: 'Every reply looks like a normal key, whatever the secret bit is. It is always the exact same key-like value whenever that same capsule is sent again.',
    all: 'Even the leaky server gave up one bit per reply, never the whole key. With silent rejection it gives up none.',
  }, 'with silent rejection every reply looked like a normal key and never an error: always the exact same key-like value whenever that same capsule is sent again. The attacker\'s notebook stopped filling.', () => {
    setSilent(true);
    r3Send();
    r3Send();
    r3Send();
  });
  r3Send();
  r3Send();
  r3Send();
}

// ---------- Rung 4: signature cloud and rejection ----------
const R4_SECRET = [0.34, -0.22]; // the secret's push, in plot units
const R4_BOUND = 1 - 0.36; // keep a signature only if every coordinate is inside this box
const r4 = { reject: false, draws: 300, rand: mulberry32(4), raw: [] };

function r4Grow(n) {
  for (let i = 0; i < n; i++) {
    const c = r4.rand() < 0.5 ? -1 : 1; // public challenge sign
    const y = [r4.rand() * 2 - 1, r4.rand() * 2 - 1];
    const z = [y[0] + c * R4_SECRET[0], y[1] + c * R4_SECRET[1]];
    // The attacker aligns each signature by its public challenge: z * c.
    r4.raw.push({ aligned: [z[0] * c, z[1] * c], z });
  }
}

function r4Kept() {
  if (!r4.reject) return r4.raw;
  return r4.raw.filter(p => Math.abs(p.z[0]) <= R4_BOUND && Math.abs(p.z[1]) <= R4_BOUND);
}

function drawR4() {
  const svg = $('r4-svg');
  clear(svg);
  const cx = 130, cy = 130, scale = 70;
  const X = v => cx + v * scale;
  const Y = v => cy - v * scale;
  svg.append(svgEl('rect', { x: X(-1.4), y: Y(1.4), width: 2.8 * scale, height: 2.8 * scale, class: 'panel' }));
  svg.append(svgEl('line', { x1: X(-1.4), y1: cy, x2: X(1.4), y2: cy, class: 'axis-line' }));
  svg.append(svgEl('line', { x1: cx, y1: Y(1.4), x2: cx, y2: Y(-1.4), class: 'axis-line' }));
  if (r4.reject) {
    svg.append(svgEl('rect', { x: X(-R4_BOUND), y: Y(R4_BOUND), width: 2 * R4_BOUND * scale, height: 2 * R4_BOUND * scale, class: 'keep-box' }));
  }
  const kept = r4Kept();
  for (const p of kept.slice(-900)) {
    svg.append(svgEl('circle', { cx: X(p.aligned[0]), cy: Y(p.aligned[1]), r: 1.6, class: 'sig-dot' }));
  }
  const mean = [0, 0];
  for (const p of kept) { mean[0] += p.aligned[0]; mean[1] += p.aligned[1]; }
  if (kept.length) { mean[0] /= kept.length; mean[1] /= kept.length; }
  const len = Math.hypot(mean[0], mean[1]);
  svg.append(svgEl('line', { x1: cx, y1: cy, x2: X(mean[0]), y2: Y(mean[1]), class: 'mean-arrow' }));
  svg.append(svgEl('circle', { cx: X(mean[0]), cy: Y(mean[1]), r: 5, class: 'mean-head' }));
  const tx = 246;
  svg.append(svgEl('text', { x: tx, y: 40, class: 'svg-text' }, `${kept.length} kept`));
  svg.append(svgEl('text', { x: tx, y: 62, class: 'svg-small' }, `of ${r4.raw.length} signed`));
  svg.append(svgEl('text', { x: tx, y: 100, class: 'svg-text' }, 'Arrow length'));
  svg.append(svgEl('text', { x: tx, y: 122, class: 'svg-mono' }, len.toFixed(3)));
  const leaks = len > 0.15;
  svg.append(svgEl('rect', { x: tx - 4, y: 140, width: 104, height: 32, rx: 4, class: leaks ? 'badge broken' : 'badge safe' }));
  svg.append(svgEl('text', { x: tx + 48, y: 161, 'text-anchor': 'middle', class: 'badge-text' }, leaks ? 'LEAKING' : 'HIDDEN'));
  $('r4-readout').textContent = leaks
    ? `Rejection off: the average of ${kept.length} signatures points ${len.toFixed(2)} units toward the secret's direction.`
    : `Rejection on: borderline signatures were thrown back. The ${kept.length} kept signatures average to almost nothing (${len.toFixed(3)}).`;
}

function initR4() {
  r4Grow(r4.draws);
  $('r4-more').addEventListener('click', () => { r4Grow(300); drawR4(); });
  const btn = $('r4-reject');
  btn.addEventListener('click', () => {
    r4.reject = !r4.reject;
    setToggle(btn, r4.reject, 'Rejection: on', 'Rejection: off');
    drawR4();
  });
  wirePrediction(4, 'vanish', {
    same: 'The arrow came from signatures near the edge, where the secret\'s push shows. Rejection removes exactly those.',
    vanish: 'The kept signatures fill a box that looks the same for any secret, so the average falls to the centre.',
    flip: 'Rejection does not push the other way. It throws back the revealing signatures, so the average falls to the centre.',
  }, 'every signature outside the dashed box was thrown back and re-made. The kept cloud is centred on zero, so the arrow nearly vanished.', () => {
    r4.reject = true;
    setToggle(btn, true, 'Rejection: on', 'Rejection: off');
    drawR4();
  });
  drawR4();
}

// ---------- Rung 5: hybrid braid ----------
const r5 = { classical: false, grid: false };

function drawInput(svg, y, label, sub, cls) {
  svg.append(svgEl('rect', { x: 4, y, width: 178, height: 56, rx: 6, class: cls }));
  svg.append(svgEl('text', { x: 14, y: y + 23, class: 'svg-title' }, label));
  svg.append(svgEl('text', { x: 14, y: y + 44, class: 'svg-small' }, sub));
}

function drawR5() {
  const svg = $('r5-svg');
  clear(svg);
  drawInput(svg, 6, 'Classic lock (X25519)', r5.classical ? 'broken: secret known' : 'holding', r5.classical ? 'lock broken' : 'lock');
  drawInput(svg, 70, 'Grid lock (ML-KEM)', r5.grid ? 'broken: secret known' : 'holding', r5.grid ? 'lock broken' : 'lock');
  drawInput(svg, 134, 'Conversation record', 'messages + public keys', 'lock record');
  // Blender starts at x 210, a 28-unit gap after the 182 edge of the left boxes, so the record's
  // wire bends out well clear of the grid lock's border before it rises.
  svg.append(svgEl('path', { d: 'M 182 34 C 198 34, 196 66, 210 66', class: r5.classical ? 'wire hot' : 'wire' }));
  svg.append(svgEl('path', { d: 'M 182 98 C 198 98, 196 78, 210 78', class: r5.grid ? 'wire hot' : 'wire' }));
  svg.append(svgEl('path', { d: 'M 182 162 C 204 162, 194 90, 210 90', class: 'wire' }));
  svg.append(svgEl('rect', { x: 210, y: 50, width: 146, height: 56, rx: 6, class: 'hash' }));
  svg.append(svgEl('text', { x: 283, y: 73, 'text-anchor': 'middle', class: 'svg-title' }, 'One-way blender'));
  svg.append(svgEl('text', { x: 283, y: 94, 'text-anchor': 'middle', class: 'svg-text' }, '(hash)'));
  svg.append(svgEl('line', { x1: 283, y1: 106, x2: 283, y2: 128, class: 'wire' }));
  const exposed = r5.classical && r5.grid;
  svg.append(svgEl('rect', { x: 210, y: 128, width: 146, height: 56, rx: 6, class: exposed ? 'badge broken' : 'badge safe' }));
  svg.append(svgEl('text', { x: 283, y: 151, 'text-anchor': 'middle', class: 'badge-text' }, 'Session key'));
  svg.append(svgEl('text', { x: 283, y: 172, 'text-anchor': 'middle', class: 'badge-text' }, exposed ? 'EXPOSED' : 'SAFE'));
  const missing = [!r5.classical && 'classic', !r5.grid && 'grid'].filter(Boolean);
  $('r5-readout').textContent = exposed
    ? 'Both locks broken: the attacker has both secrets and the recorded conversation, rebuilds the blender output and reads the traffic.'
    : `Session key safe: the attacker is still missing the ${missing.join(' and the ')} secret.`;
}

function initR5() {
  const bc = $('r5-classical');
  const bg = $('r5-grid');
  bc.addEventListener('click', () => {
    r5.classical = !r5.classical;
    setToggle(bc, r5.classical, 'Break classic lock: yes', 'Break classic lock: no');
    drawR5();
  });
  bg.addEventListener('click', () => {
    r5.grid = !r5.grid;
    setToggle(bg, r5.grid, 'Break grid lock: yes', 'Break grid lock: no');
    drawR5();
  });
  wirePrediction(5, 'safe', {
    exposed: 'The key is a one-way blend (hash) of both secrets and the conversation record. Knowing one secret still leaves the other unknown, so the blend cannot be rebuilt.',
    safe: 'Your prediction for one broken lock was right: breaking only the grid lock leaves the classic secret unknown, keeping the session key safe. (Toggle both locks above to watch what changes when both secrets are known.)',
  }, 'with only the grid lock broken, the session key stayed safe. Break the classic lock too and it is exposed.', () => {
    r5.grid = true;
    setToggle(bg, true, 'Break grid lock: yes', 'Break grid lock: no');
    drawR5();
  });
  drawR5();
}

initR1();
initR2();
initR3();
initR4();
initR5();
