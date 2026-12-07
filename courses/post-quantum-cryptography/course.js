// course.js — Interactive from-zero Post-Quantum Cryptography course.
// Strict CSP safe: zero inline styles or style-attribute mutations, zero inline handlers, zero fetch/eval.
import {
  Q_LWE, Q_KEM, DEFAULT_LWE_A, DEFAULT_LWE_S,
  GOOD_BASIS_2D, BAD_BASIS_2D,
  analyzeCycleVsAes, solveLwe, testLatticeDecode, latticeSuccessRate,
  polyMul, nttMul8, mlkemClockStep,
  kemKeygen, runCcaOracleAttack,
  mldsaSampleBatch,
  wotsNibbleKeygen, wotsNibbleSign, wotsAttemptForge, merkleBuild, merkleProof, merkleVerify,
  simulateTlsWire, runHybridHandshake,
} from './pqc-engine.js';
import { startHere, lessons } from './lessons.js';
import { mountPqc3dStage } from './pqc-3d-stage.js';

let activeStage3D = null;

const el = (tag, attrs = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'html') n.innerHTML = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of children) n.append(c);
  return n;
};
const svgNS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, text) => {
  const n = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
};

function toggle(label, options, value, onchange) {
  const wrap = el('div', { class: 'toggle', role: 'group', 'aria-label': label });
  const buttons = options.map(([v, text]) => {
    const btn = el('button', { type: 'button', text, 'aria-pressed': String(v === value), 'data-toggle': label });
    btn.addEventListener('click', () => {
      for (const o of buttons) o.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-pressed', 'true');
      onchange(v);
    });
    return btn;
  });
  wrap.append(...buttons);
  return el('div', {}, [el('span', { class: 'toggle-label', text: label }), wrap]);
}

function slider(label, min, max, stepSize, value, oninput, show = (v) => String(v)) {
  const input = el('input', { type: 'range', min, max, step: stepSize, value, 'data-slider': label });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => {
    val.textContent = show(Number(input.value));
    oninput(Number(input.value));
  });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}

// Bespoke inline DOM SVG diagram for each lesson's Worked Step-by-Step Example.
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 160', role: 'img', 'aria-label': `Worked example diagram for ${id}` });
  if (id === 'quantum-cycles') {
    const vals = [1, 2, 4, 8, 1, 2, 4, 8];
    pic.append(svg('text', { x: 18, y: 24, class: 'lbl' }, '2^x mod 15 repeats every 4 steps (r = 4)'));
    vals.forEach((v, i) => {
      const x = 22 + i * 74;
      const isReset = i === 4;
      pic.append(
        svg('rect', { x, y: 42, width: 60, height: 42, rx: 6, fill: isReset ? '#f9d2d2' : '#eef4ff', stroke: isReset ? '#8a1c1c' : '#1d4ed8', 'stroke-width': 1.5 }),
        svg('text', { x: x + 30, y: 68, 'text-anchor': 'middle', class: 'lbl mono' }, String(v)),
        svg('text', { x: x + 30, y: 102, 'text-anchor': 'middle', class: 'lbl muted' }, `x=${i}`),
      );
    });
    pic.append(svg('text', { x: 18, y: 138, class: 'lbl ok' }, 'Cycle length r = 4 -> QFT waves interfere peak-to-peak at k/4'));
  } else if (id === 'lwe-trap') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'How one +1 error spreads through A^(-1) mod 17'),
      svg('rect', { x: 18, y: 40, width: 170, height: 64, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 103, y: 66, 'text-anchor': 'middle', class: 'lbl mono' }, 'e = [1, 0, 0, 0]'),
      svg('text', { x: 103, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, 'tiny +1 wobble'),
      svg('line', { x1: 188, y1: 72, x2: 230, y2: 72, stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('rect', { x: 232, y: 40, width: 184, height: 64, rx: 6, fill: '#fff', stroke: '#1d4ed8' }),
      svg('text', { x: 324, y: 66, 'text-anchor': 'middle', class: 'lbl mono' }, '× Column 0 of inv(A)'),
      svg('text', { x: 324, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, '[6, 12, 3, 9] mod 17'),
      svg('line', { x1: 416, y1: 72, x2: 454, y2: 72, stroke: '#8a1c1c', 'stroke-width': 2 }),
      svg('rect', { x: 456, y: 40, width: 166, height: 64, rx: 6, fill: '#f9d2d2', stroke: '#8a1c1c' }),
      svg('text', { x: 539, y: 66, 'text-anchor': 'middle', class: 'lbl mono' }, '[10, 2, 5, 3]'),
      svg('text', { x: 539, y: 88, 'text-anchor': 'middle', class: 'lbl bad' }, 'all 4 scrambled'),
      svg('text', { x: 18, y: 138, class: 'lbl muted' }, 'True secret s = [4, 7, 2, 11]; (4+6) mod 17 = 10, (7+12) mod 17 = 2.'),
    );
  } else if (id === 'lattice-basis') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Target (5.9, 4.2) = True dot (5, 5) + Noise (+0.9, -0.8)'),
      svg('rect', { x: 18, y: 38, width: 290, height: 106, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 32, y: 62, class: 'lbl ok' }, 'Good Basis [(4,1), (1,4)]'),
      svg('text', { x: 32, y: 88, class: 'lbl mono' }, 'u = [1.29, 0.73] -> round [1, 1]'),
      svg('text', { x: 32, y: 118, class: 'lbl ok' }, 'Snaps to (5, 5) · Error = 0'),
      svg('rect', { x: 332, y: 38, width: 290, height: 106, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 346, y: 62, class: 'lbl bad' }, 'Skewed Public [(16,19), (11,14)]'),
      svg('text', { x: 346, y: 88, class: 'lbl mono' }, 'u = [2.43, -3.00] -> round [2, -3]'),
      svg('text', { x: 346, y: 118, class: 'lbl bad' }, 'Leaps to (-1, -4) · Miss: 10.8'),
    );
  } else if (id === 'poly-ntt') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Negacyclic Wrap: (3 + 2X)(1 + X) = 3 + 5X + 2X^2'),
      svg('rect', { x: 18, y: 42, width: 188, height: 52, rx: 6, fill: '#fff', stroke: '#b45309' }),
      svg('text', { x: 112, y: 73, 'text-anchor': 'middle', class: 'lbl mono' }, '3 + 5X + 2X^2'),
      svg('line', { x1: 206, y1: 68, x2: 248, y2: 68, stroke: '#8a1c1c', 'stroke-width': 2 }),
      svg('rect', { x: 250, y: 42, width: 156, height: 52, rx: 6, fill: '#fef3c7', stroke: '#b45309' }),
      svg('text', { x: 328, y: 73, 'text-anchor': 'middle', class: 'lbl mono' }, 'X^2 -> -1'),
      svg('line', { x1: 406, y1: 68, x2: 448, y2: 68, stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('rect', { x: 450, y: 42, width: 170, height: 52, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 535, y: 73, 'text-anchor': 'middle', class: 'lbl ok' }, '1 + 5X'),
      svg('text', { x: 18, y: 132, class: 'lbl muted' }, '3 + 2(-1) = 1. With NTT, 256-term multiplication drops from 65,536 muls to 256.'),
    );
  } else if (id === 'mlkem-clock') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '3,329-Step Clock Decision Zones'),
      svg('rect', { x: 16, y: 44, width: 150, height: 48, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 91, y: 73, 'text-anchor': 'middle', class: 'lbl ok' }, '0..832 -> Bit 0'),
      svg('rect', { x: 176, y: 44, width: 282, height: 48, rx: 6, fill: '#dbeafe', stroke: '#1d4ed8' }),
      svg('text', { x: 317, y: 73, 'text-anchor': 'middle', class: 'lbl cobalt' }, '833..2496 -> Bit 1 (center 1665)'),
      svg('rect', { x: 468, y: 44, width: 156, height: 48, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 546, y: 73, 'text-anchor': 'middle', class: 'lbl ok' }, '2497..3328 -> Bit 0'),
      svg('circle', { cx: 162, cy: 118, r: 6, fill: '#1a6b2f' }),
      svg('text', { x: 174, y: 123, class: 'lbl mono' }, 'v = 820 (dist 820 to 0 < 845 to 1665) -> 0'),
      svg('circle', { cx: 332, cy: 144, r: 6, fill: '#1d4ed8' }),
      svg('text', { x: 344, y: 149, class: 'lbl mono' }, 'v = 1712 -> Bit 1'),
    );
  } else if (id === 'fo-cca') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Active Probe Attack: Explicit Error vs. Silent FO Fallback'),
      svg('rect', { x: 18, y: 40, width: 290, height: 100, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 64, class: 'lbl bad' }, 'Naive: probe c -> ERR_INVALID_CT'),
      svg('text', { x: 32, y: 92, class: 'lbl mono' }, '1 bit leaked per boundary probe'),
      svg('text', { x: 32, y: 118, class: 'lbl bad' }, '33 queries -> full s[0] stolen'),
      svg('rect', { x: 332, y: 40, width: 290, height: 100, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 64, class: 'lbl ok' }, 'FO: bad c -> silent H(z || c)'),
      svg('text', { x: 346, y: 92, class: 'lbl mono' }, 'No error, constant-time compare'),
      svg('text', { x: 346, y: 118, class: 'lbl ok' }, '0 secret bits leaked'),
    );
  } else if (id === 'mldsa-reject') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Mask y in [-100, +100], c*s = +12, Safe Box (-88, +88)'),
      svg('line', { x1: 30, y1: 86, x2: 610, y2: 86, stroke: '#9a948a', 'stroke-width': 2 }),
      svg('rect', { x: 110, y: 58, width: 404, height: 56, fill: '#dff0e2', stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('text', { x: 312, y: 91, 'text-anchor': 'middle', class: 'lbl ok' }, 'Safe Keep Zone: -87 .. +87 (mean = 0)'),
      svg('rect', { x: 518, y: 58, width: 86, height: 56, fill: '#f9d2d2', stroke: '#8a1c1c', 'stroke-width': 2 }),
      svg('text', { x: 561, y: 82, 'text-anchor': 'middle', class: 'lbl bad' }, '>= +88'),
      svg('text', { x: 561, y: 102, 'text-anchor': 'middle', class: 'lbl bad' }, 'DROP'),
      svg('text', { x: 18, y: 142, class: 'lbl muted' }, 'z = +91 lies in the red edge zone -> discard and retry with a fresh mask y.'),
    );
  } else if (id === 'slh-dsa') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'WOTS+ Dual Chain: Message d = 6 & Checksum 15 - d = 9'),
      svg('rect', { x: 20, y: 42, width: 270, height: 44, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 34, y: 69, class: 'lbl mono' }, 'Msg chain: 6 -> 9 (3 fwd OK)'),
      svg('rect', { x: 330, y: 42, width: 290, height: 44, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 344, y: 69, class: 'lbl bad' }, 'Checksum: 9 -> 6 (blocked)'),
      svg('text', { x: 20, y: 126, class: 'lbl ok' }, 'Raising d lowers checksum; lowering d reverses msg chain. Neither works.'),
    );
  } else if (id === 'tls-wire') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'ClientHello Budget: 240 B headers + 32 B X25519 + 1,184 B ML-KEM = 1,456 B'),
      svg('rect', { x: 20, y: 44, width: 88, height: 34, fill: '#6a645a' }),
      svg('text', { x: 64, y: 66, 'text-anchor': 'middle', class: 'lbl', fill: '#fff' }, '240 B'),
      svg('rect', { x: 108, y: 44, width: 22, height: 34, fill: '#059669' }),
      svg('rect', { x: 130, y: 44, width: 416, height: 34, fill: '#1d4ed8' }),
      svg('text', { x: 338, y: 66, 'text-anchor': 'middle', class: 'lbl', fill: '#fff' }, '1,184 B ML-KEM-768'),
      svg('line', { x1: 548, y1: 36, x2: 548, y2: 92, stroke: '#8a1c1c', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }),
      svg('text', { x: 554, y: 66, class: 'lbl bad' }, '1,460 B'),
      svg('text', { x: 20, y: 126, class: 'lbl ok' }, '4 bytes under 1 TCP packet! Server + ECDSA (2,522 B) finishes in 1 RTT.'),
    );
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Hybrid Vault: HKDF(X25519 || Baby-ML-KEM) + ML-DSA + HMAC'),
      svg('rect', { x: 20, y: 44, width: 150, height: 48, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 95, y: 73, 'text-anchor': 'middle', class: 'lbl bad' }, 'X25519 (broken)'),
      svg('rect', { x: 186, y: 44, width: 165, height: 48, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 268, y: 73, 'text-anchor': 'middle', class: 'lbl ok' }, 'ML-KEM (intact)'),
      svg('line', { x1: 351, y1: 68, x2: 392, y2: 68, stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('rect', { x: 394, y: 44, width: 226, height: 48, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 507, y: 73, 'text-anchor': 'middle', class: 'lbl ok' }, 'HKDF Key Safe (0 leak)'),
      svg('text', { x: 20, y: 128, class: 'lbl muted' }, 'Tamper ct -> FO returns H(z || ct) -> HKDF mismatch -> ERR_HMAC_TAMPERED.'),
    );
  }
  return pic;
}

const labs = {
  'quantum-cycles'(root) {
    const stageHost = el('div');
    const stage3d = mountPqc3dStage(stageHost, { mode: 'shor', shorMode: 'rsa', basisMode: 'both' });
    activeStage3D = stage3d;
    const pic = svg('svg', { viewBox: '0 0 640 240', role: 'img', 'aria-label': 'Sequence values and QFT frequency spectrum' });
    const readout = el('div', { class: 'readout' });
    let mode = 'rsa', pair = '2,15';
    const pairs = { '2,15': [2, 15], '2,21': [2, 21], '3,35': [3, 35] };

    const draw = () => {
      const [a, N] = pairs[pair];
      const res = analyzeCycleVsAes({ a, N, length: 32, mode });
      stage3d.update({ mode: 'shor', shorMode: mode });
      pic.replaceChildren();
      pic.append(
        svg('text', { x: 18, y: 24, class: 'lbl' }, mode === 'rsa' ? `Sequence: ${a}^x mod ${N} (Repeating Loop)` : `SHA-256 Hash Stream mod ${N} (No Loop)`),
        svg('text', { x: 18, y: 128, class: 'lbl' }, 'Quantum Wave Frequency Spectrum (k = 1..31)'),
      );
      const maxSeq = Math.max(...res.seq, 1);
      res.seq.forEach((v, i) => {
        const h = Math.max(4, Math.round((v / maxSeq) * 65));
        pic.append(svg('rect', { x: 18 + i * 19, y: 102 - h, width: 13, height: h, fill: mode === 'rsa' ? '#1d4ed8' : '#6a645a' }));
      });
      res.spectrum.slice(1).forEach((m, idx) => {
        const h = Math.max(2, Math.round(m * 75));
        const spike = m > 0.6;
        pic.append(svg('rect', { x: 18 + idx * 19, y: 222 - h, width: 13, height: h, fill: spike ? '#8a1c1c' : '#9a948a' }));
      });
      readout.innerHTML = mode === 'rsa'
        ? `Repeating loop length (period) <b>r = ${res.period}</b> | first 8 values: [${res.seq.slice(0, 8).join(', ')}]<br>Wave spike ratio (tallest / avg bar): <b>${res.peakRatio}x</b> (sharp spikes at k/${res.period} leak r to Shor’s algorithm)`
        : `Repeating loop: <span class="ok">none</span> | first 8 values: [${res.seq.slice(0, 8).join(', ')}]<br>Wave spike ratio (tallest / avg bar): <span class="ok">${res.peakRatio}x</span> (flat static: quantum search only halves 256-bit strength to 128 bits)`;
    };

    root.append(stageHost, pic, el('div', { class: 'controls' }, [
      toggle('Target System', [['rsa', 'Modular Power (RSA/DH)'], ['aes', 'AES-256 Output']], mode, (v) => { mode = v; draw(); }),
      toggle('Parameters (a, N)', [['2,15', 'a=2, N=15 (r=4)'], ['2,21', 'a=2, N=21 (r=6)'], ['3,35', 'a=3, N=35 (r=12)']], pair, (v) => { pair = v; draw(); }),
      readout,
    ]));
    draw();
  },

  'lwe-trap'(root) {
    const grid = el('div', { class: 'matrix-grid' });
    const readout = el('div', { class: 'readout' });
    let e = [0, 0, 0, 0];

    const renderState = () => {
      const res = solveLwe({ A: DEFAULT_LWE_A, s: DEFAULT_LWE_S, e, q: Q_LWE });
      grid.replaceChildren();
      res.recovered.forEach((val, idx) => {
        const ok = val === res.s[idx];
        grid.append(el('div', { class: 'matrix-cell ' + (ok ? 'good' : 'bad'), text: `guess[${idx}]=${val} (true ${res.s[idx]})` }));
      });
      readout.innerHTML = `true secret s = [${res.s.join(', ')}] | tiny noise e = [${res.e.join(', ')}]<br>` +
        `public b = (A*s + e) mod 17 = [${res.b.join(', ')}]<br>` +
        `amplified error A^(-1)*e mod 17 = [${res.amplifiedNoise.join(', ')}]<br>` +
        (res.exact ? `<span class="ok">EXACT RECOVERY:</span> attacker guess matches true secret s with 0 error` : `<b>CORRUPTED:</b> max coordinate error = ${res.maxErr} mod 17`);
    };

    const rowControls = el('div', { class: 'stepper' });
    const makeBump = (idx, delta) => {
      const btn = el('button', { type: 'button', text: `e[${idx}] ${delta > 0 ? '+1' : '-1'}` });
      btn.addEventListener('click', () => {
        e[idx] = Math.max(-1, Math.min(1, e[idx] + delta));
        renderState();
      });
      return btn;
    };
    [0, 1, 2, 3].forEach((idx) => rowControls.append(makeBump(idx, 1), makeBump(idx, -1)));

    root.append(grid, el('div', { class: 'controls' }, [
      toggle('Noise Preset', [['zero', 'e = [0,0,0,0] (Clean)'], ['tiny', 'e = [1,0,-1,1] (±1 LWE)']], 'zero', (v) => {
        e = v === 'zero' ? [0, 0, 0, 0] : [1, 0, -1, 1];
        renderState();
      }),
      rowControls,
      readout,
    ]));
    renderState();
  },

  'lattice-basis'(root) {
    const stageHost = el('div');
    const stage3d = mountPqc3dStage(stageHost, { mode: 'lattice', basisMode: 'good', noiseRadius: 1.25 });
    activeStage3D = stage3d;
    const pic = svg('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': '2D lattice basis grid' });
    const readout = el('div', { class: 'readout' });
    let basisMode = 'good', radius = 1.25, noise = [0.9, -0.8];

    const toPx = (x, y) => [240 + x * 16, 175 - y * 16];
    const fromPx = (px, py) => [(px - 240) / 16, (175 - py) / 16];

    const draw = () => {
      const basis = basisMode === 'good' ? GOOD_BASIS_2D : BAD_BASIS_2D;
      const res = testLatticeDecode({ basis, originInt: [1, 1], noise });
      const stats = latticeSuccessRate(basis, radius, 200);
      stage3d.update({ mode: 'lattice', basisMode, noiseRadius: radius, hit: res.hit });
      pic.replaceChildren();

      for (let u = -4; u <= 6; u++) {
        for (let v = -4; v <= 6; v++) {
          const lx = GOOD_BASIS_2D[0][0] * u + GOOD_BASIS_2D[1][0] * v;
          const ly = GOOD_BASIS_2D[0][1] * u + GOOD_BASIS_2D[1][1] * v;
          const [px, py] = toPx(lx, ly);
          if (px < 10 || px > 630 || py < 10 || py > 290) continue;
          const isTrue = lx === res.truePoint[0] && ly === res.truePoint[1];
          const isSnap = lx === res.point[0] && ly === res.point[1];
          pic.append(svg('circle', {
            cx: px, cy: py, r: isTrue || isSnap ? 7 : 3.5,
            fill: isSnap ? (res.hit ? '#1a6b2f' : '#8a1c1c') : isTrue ? '#1d4ed8' : '#9a948a',
          }));
        }
      }

      const [ox, oy] = toPx(0, 0);
      const [v1x, v1y] = toPx(basis[0][0], basis[0][1]);
      const [v2x, v2y] = toPx(basis[1][0], basis[1][1]);
      pic.append(
        svg('line', { x1: ox, y1: oy, x2: v1x, y2: v1y, stroke: basisMode === 'good' ? '#1a6b2f' : '#8a1c1c', 'stroke-width': 3 }),
        svg('line', { x1: ox, y1: oy, x2: v2x, y2: v2y, stroke: basisMode === 'good' ? '#1a6b2f' : '#8a1c1c', 'stroke-width': 3 }),
      );

      const [tx, ty] = toPx(res.target[0], res.target[1]);
      const [sx, sy] = toPx(res.point[0], res.point[1]);
      pic.append(
        svg('line', { x1: tx, y1: ty, x2: sx, y2: sy, stroke: res.hit ? '#1a6b2f' : '#8a1c1c', 'stroke-width': 2, 'stroke-dasharray': '4 3' }),
        svg('circle', { cx: tx, cy: ty, r: 5.5, fill: '#b45309', stroke: '#1d1b16', 'stroke-width': 1.5 }),
        svg('rect', { x: 8, y: 6, width: 610, height: 26, rx: 6, fill: '#FAF8F4', stroke: '#d9d3c6' }),
        svg('text', { x: 16, y: 24, class: 'lbl' }, `${basisMode === 'good' ? 'Good Basis [(4,1),(1,4)]' : 'Skewed Public [(16,19),(11,14)]'} · 200-trial hit rate: ${stats.pct}%`),
      );

      readout.innerHTML = `true lattice dot: (${res.truePoint.join(', ')}) | noisy target: (${res.target.map((n) => n.toFixed(2)).join(', ')})<br>` +
        `arrow counts u = [${res.coeffs.map((c) => c.toFixed(2)).join(', ')}] -> rounded [${res.rounded.join(', ')}]<br>` +
        (res.hit ? `<span class="ok">SNAPPED TO TRUE DOT (5, 5)</span>` : `<b>MISSED BY ${res.errorDist} UNITS</b> (landed on (${res.point.join(', ')}))`) +
        ` | 200-trial success at radius ${radius.toFixed(2)}: <b>${stats.pct}%</b>`;
    };

    pic.addEventListener('click', (ev) => {
      const rect = pic.getBoundingClientRect();
      const px = ((ev.clientX - rect.left) / rect.width) * 640;
      const py = ((ev.clientY - rect.top) / rect.height) * 300;
      const [gx, gy] = fromPx(px, py);
      noise = [Number((gx - 5).toFixed(2)), Number((gy - 5).toFixed(2))];
      draw();
    });

    root.append(stageHost, pic, el('div', { class: 'controls' }, [
      toggle('Basis Choice', [['good', 'Good Basis (Orthogonal)'], ['bad', 'Skewed Public Basis']], basisMode, (v) => { basisMode = v; draw(); }),
      slider('Noise Radius', 0.3, 1.8, 0.05, radius, (v) => { radius = v; noise = [Number((v * 0.72).toFixed(2)), Number((-v * 0.64).toFixed(2))]; draw(); }, (v) => v.toFixed(2)),
      readout,
    ]));
    draw();
  },

  'poly-ntt'(root) {
    const readout = el('div', { class: 'readout' });
    let negacyclic = true;
    const a = [3, 2, 1, 5, 7, 4, 2, 1];
    const b = [1, 1, 4, 2, 0, 3, 1, 2];

    const draw = () => {
      const sb = polyMul(a, b, { q: Q_KEM, negacyclic });
      const ntt = nttMul8(a, b, Q_KEM);
      const exactMatch = negacyclic && ntt.coeffs.every((v, i) => v === sb.coeffs[i]);
      readout.innerHTML = `a(X) = [${a.join(', ')}]<br>b(X) = [${b.join(', ')}]<br>` +
        `schoolbook (${sb.mulOps} scalar multiplies, X^8 = ${negacyclic ? '-1' : '+1'}):<br>  [${sb.coeffs.join(', ')}]<br>` +
        `NTT domain (${ntt.mulOps} slot-by-slot single-number multiplies, wrap number w = 2642 mod 3329):<br>  [${ntt.coeffs.join(', ')}]<br>` +
        (negacyclic
          ? `<span class="ok">EXACT NTT MATCH: ${exactMatch}</span> (8x fewer ops at n=8, 256x fewer at n=256)`
          : `<b>CYCLIC MODE (X^8 = +1):</b> wrapped signs flipped, so negacyclic NTT differs`);
    };

    const bumpRow = el('div', { class: 'stepper' });
    const b0 = el('button', { type: 'button', text: 'Inc a[0] (+1)' });
    b0.addEventListener('click', () => { a[0] = (a[0] + 1) % 20; draw(); });
    const b1 = el('button', { type: 'button', text: 'Inc b[7] (+1)' });
    b1.addEventListener('click', () => { b[7] = (b[7] + 1) % 20; draw(); });
    bumpRow.append(b0, b1);

    root.append(el('div', { class: 'controls' }, [
      toggle('Wrap Rule', [[true, 'Negacyclic (X^8 = -1)'], [false, 'Cyclic (X^8 = +1)']], negacyclic, (v) => { negacyclic = v; draw(); }),
      bumpRow,
      readout,
    ]));
    draw();
  },

  'mlkem-clock'(root) {
    const stageHost = el('div');
    const stage3d = mountPqc3dStage(stageHost, { mode: 'clock', basisMode: 'good' });
    activeStage3D = stage3d;
    const pic = svg('svg', { viewBox: '0 0 640 280', role: 'img', 'aria-label': 'ML-KEM mod 3329 reconciliation clock' });
    const readout = el('div', { class: 'readout' });
    let bit = 1, noise = 47;

    const draw = () => {
      const res = mlkemClockStep({ bit, noise });
      stage3d.update({ mode: 'clock', clockRes: res, hit: res.match, noiseRadius: Math.min(1.8, Math.abs(noise) / 550) });
      pic.replaceChildren();
      const cx = 190, cy = 140, R = 104;
      const angleFor = (v) => ((v / Q_KEM) * 2 * Math.PI) - Math.PI / 2;
      const pt = (v, r = R) => [cx + r * Math.cos(angleFor(v)), cy + r * Math.sin(angleFor(v))];

      pic.append(
        svg('circle', { cx, cy, r: R, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
        svg('path', { d: `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`, fill: '#dff0e2', opacity: 0.55 }),
        svg('path', { d: `M ${cx - R} ${cy} A ${R} ${R} 0 0 0 ${cx + R} ${cy} Z`, fill: '#dbeafe', opacity: 0.55 }),
        svg('line', { x1: cx - R - 14, y1: cy, x2: cx + R + 14, y2: cy, stroke: '#8a1c1c', 'stroke-width': 2, 'stroke-dasharray': '5 4' }),
        svg('text', { x: cx, y: cy - R - 10, 'text-anchor': 'middle', class: 'lbl ok' }, '0 (Bit 0)'),
        svg('text', { x: cx, y: cy + R + 22, 'text-anchor': 'middle', class: 'lbl cobalt' }, '1665 (Bit 1)'),
        svg('text', { x: cx + R + 18, y: cy + 5, class: 'lbl bad' }, '832'),
        svg('text', { x: cx - R - 52, y: cy + 5, class: 'lbl bad' }, '2497'),
      );

      const [ax, ay] = pt(res.encoded, R - 14);
      const [bx, by] = pt(res.noisy, R - 14);
      pic.append(
        svg('circle', { cx: ax, cy: ay, r: 7, fill: '#1d4ed8' }),
        svg('circle', { cx: bx, cy: by, r: 8, fill: res.match ? '#1a6b2f' : '#8a1c1c', stroke: '#fff', 'stroke-width': 2 }),
        svg('text', { x: 350, y: 78, class: 'lbl' }, `Alice sent bit: ${res.bit} -> ${res.encoded}`),
        svg('text', { x: 350, y: 112, class: 'lbl' }, `Noise added: ${res.noise >= 0 ? '+' : ''}${res.noise}`),
        svg('text', { x: 350, y: 146, class: 'lbl' }, `Bob got: ${res.noisy} mod 3329`),
        svg('text', { x: 350, y: 184, class: res.match ? 'lbl ok' : 'lbl bad' }, `compress_1(${res.noisy}) = ${res.decoded} (${res.match ? 'MATCH' : 'BIT FLIP'})`),
      );

      readout.innerHTML = `Alice encodes <code>decompress_1(${res.bit}) = ${res.encoded}</code> | Bob receives <code>v = ${res.noisy}</code><br>` +
        `distance to 0 = ${res.distTo0} | distance to 1665 = ${res.distToHalf} -> ` +
        (res.match ? `<span class="ok">decoded ${res.decoded} (correct)</span>` : `<b>BIT FLIP! decoded ${res.decoded} instead of ${res.bit}</b>`);
    };

    root.append(stageHost, pic, el('div', { class: 'controls' }, [
      toggle('Alice Shared Bit', [[0, 'Bit 0 (0)'], [1, 'Bit 1 (1665)']], bit, (v) => { bit = v; draw(); }),
      slider('Channel Noise', -1000, 1000, 1, noise, (v) => { noise = v; draw(); }, (v) => (v >= 0 ? '+' : '') + v),
      readout,
    ]));
    draw();
  },

  'fo-cca'(root) {
    const readout = el('div', { class: 'readout' });
    let mode = 'naive', lastRun = null;
    const kp = kemKeygen('lesson-6-fo-oracle');

    const draw = () => {
      if (!lastRun) lastRun = runCcaOracleAttack(kp, { mode });
      readout.innerHTML = `decapsulation rule: <b>${mode === 'naive' ? 'Naive Explicit Error (Passive-only)' : 'FIPS 203 FO Transform (Silent Fallback)'}</b><br>` +
        `true secret s[0]:      [${lastRun.trueS0.join(', ')}]<br>` +
        `recovered by attacker: [${lastRun.recoveredS0.map((v) => (v === null ? '?' : v)).join(', ')}]<br>` +
        `queries sent: ${lastRun.queries} | ` +
        (mode === 'naive'
          ? `<b>KEY LEAKED: ${lastRun.leakedCount}/8 secret entries (${lastRun.leakedBits} secret bits)</b>`
          : `<span class="ok">0 BITS LEAKED:</span> every forged packet returns random-looking H(z || c)`);
    };

    const runBtn = el('button', { type: 'button', text: 'Run CCA Probe Attack' });
    runBtn.addEventListener('click', () => { lastRun = runCcaOracleAttack(kp, { mode }); draw(); });

    root.append(el('div', { class: 'controls' }, [
      toggle('Decapsulation Policy', [['naive', 'Naive Explicit Error'], ['fo', 'FIPS 203 FO (Implicit H(z||c))']], mode, (v) => { mode = v; lastRun = null; draw(); }),
      el('div', { class: 'stepper' }, [runBtn]),
      readout,
    ]));
    draw();
  },

  'mldsa-reject'(root) {
    const pic = svg('svg', { viewBox: '0 0 640 220', role: 'img', 'aria-label': 'ML-DSA signature coefficient histogram' });
    const readout = el('div', { class: 'readout' });
    let reject = false, s = 3, seed = 1;

    const draw = () => {
      const res = mldsaSampleBatch({ count: 1000, reject, gamma1: 100, beta: 12, c: 4, s, seed });
      pic.replaceChildren();
      const maxBin = Math.max(...res.bins.map((b) => b.count), 1);
      pic.append(svg('text', { x: 18, y: 24, class: 'lbl' }, `1,000 Signatures z = y + c*s (c = 4, s = ${s}, safe cutoff = ±${res.bound})`));
      res.bins.forEach((b, i) => {
        const h = Math.round((b.count / maxBin) * 130);
        const x = 44 + i * 52;
        pic.append(
          svg('rect', { x, y: 176 - h, width: 42, height: h, fill: reject ? '#1a6b2f' : '#8a1c1c' }),
          svg('text', { x: x + 21, y: 196, 'text-anchor': 'middle', class: 'lbl muted' }, String(Math.round((b.lo + b.hi) / 2))),
        );
      });
      readout.innerHTML = `kept rate: ${res.acceptRatePct}% (${res.count}/${res.attempts} tries) | range: [${res.minZ}, ${res.maxZ}]<br>` +
        `average mean(z) = <b>${res.meanZ}</b> -> attacker estimate s_est = mean(z)/c = <b>${res.estSecret}</b> (true s = ${s})<br>` +
        (res.leaksSecret ? `<b>SECRET LEAKED:</b> average shifts directly onto c*s` : `<span class="ok">CENTERED UNIFORM BOX:</span> average ~ 0, zero information about s`);
    };

    const reseed = el('button', { type: 'button', text: 'Sample 1,000 Fresh Signatures' });
    reseed.addEventListener('click', () => { seed++; draw(); });

    root.append(pic, el('div', { class: 'controls' }, [
      toggle('Rejection Sampling', [[false, 'OFF (Naive Leak)'], [true, 'ON (|z| < 88)']], reject, (v) => { reject = v; draw(); }),
      slider('Secret Key s', -4, 4, 1, s, (v) => { s = v; draw(); }),
      el('div', { class: 'stepper' }, [reseed]),
      readout,
    ]));
    draw();
  },

  'slh-dsa'(root) {
    const pic = svg('svg', { viewBox: '0 0 640 190', role: 'img', 'aria-label': '8-leaf Merkle authentication tree' });
    const readout = el('div', { class: 'readout' });
    let digit = 6, forgeDigit = 9, useChecksum = true, leafIdx = 2;
    const kp = wotsNibbleKeygen('lesson-8-wots');
    const leaves = ['pk0', 'pk1', 'pk2', 'pk3', 'pk4', 'pk5', 'pk6', 'pk7'];
    const tree = merkleBuild(leaves);

    const draw = () => {
      const sig = wotsNibbleSign(kp.sk, digit);
      const forgeRes = wotsAttemptForge(kp.pk, digit, forgeDigit, sig, { useChecksum });
      const proof = merkleProof(tree, leafIdx);
      const proofOk = merkleVerify(tree.root, leaves[leafIdx], proof);

      pic.replaceChildren();
      pic.append(svg('text', { x: 16, y: 22, class: 'lbl' }, `Merkle Root: ${tree.root.slice(0, 12)}... (Click any leaf L0..L7)`));
      const coords = [[], [], []];
      for (let i = 0; i < 8; i++) coords[0].push([45 + i * 78, 154]);
      for (let i = 0; i < 4; i++) coords[1].push([84 + i * 156, 98]);
      for (let i = 0; i < 2; i++) coords[2].push([162 + i * 312, 54]);

      for (let i = 0; i < 8; i++) {
        const p = coords[1][i >> 1];
        pic.append(svg('line', { x1: coords[0][i][0], y1: coords[0][i][1], x2: p[0], y2: p[1], stroke: '#9a948a' }));
      }
      for (let i = 0; i < 4; i++) {
        const p = coords[2][i >> 1];
        pic.append(svg('line', { x1: coords[1][i][0], y1: coords[1][i][1], x2: p[0], y2: p[1], stroke: '#9a948a' }));
      }
      const sibSet = new Set([`0:${leafIdx ^ 1}`, `1:${(leafIdx >> 1) ^ 1}`, `2:${(leafIdx >> 2) ^ 1}`]);
      [0, 1, 2].forEach((lvl) => {
        coords[lvl].forEach(([cx, cy], idx) => {
          const isLeaf = lvl === 0 && idx === leafIdx;
          const isSib = sibSet.has(`${lvl}:${idx}`);
          const g = svg('g', { class: 'node', role: lvl === 0 ? 'button' : 'img' });
          g.append(svg('circle', {
            cx, cy, r: 15,
            fill: isLeaf ? '#1d4ed8' : isSib ? '#f5e3c6' : '#fff',
            stroke: isSib ? '#b45309' : '#1d1b16',
            'stroke-width': isLeaf || isSib ? 2.5 : 1.5,
          }));
          g.append(svg('text', {
            x: cx, y: cy + 5, 'text-anchor': 'middle',
            class: 'lbl mono',
            fill: isLeaf ? '#fff' : '#1d1b16',
          }, lvl === 0 ? `L${idx}` : 'H'));
          if (lvl === 0) g.addEventListener('click', () => { leafIdx = idx; draw(); });
          pic.append(g);
        });
      });

      readout.innerHTML = `signed digit d = ${digit} (checksum = ${15 - digit}) | forging d' = ${forgeDigit} (checksum = ${15 - forgeDigit})<br>` +
        (forgeRes.valid
          ? `<b>FORGED!</b> attacker stepped message hash forward from ${digit} to ${forgeDigit} with checksum OFF`
          : `<span class="ok">FORGERY BLOCKED:</span> message chain OK=${forgeRes.msgOk}, checksum chain OK=${forgeRes.csumOk} (cannot run SHA-256 backward)`) +
        `<br>Merkle leaf L${leafIdx} verification path: 3 amber sibling hashes -> verified against root: <span class="ok">${proofOk}</span>`;
    };

    root.append(pic, el('div', { class: 'controls' }, [
      toggle('Checksum Chain', [[true, 'ON (15 - d)'], [false, 'OFF (Vulnerable)']], useChecksum, (v) => { useChecksum = v; draw(); }),
      slider('Signed Digit d', 1, 14, 1, digit, (v) => { digit = v; draw(); }),
      slider('Attacker Forges d\'', 1, 15, 1, forgeDigit, (v) => { forgeDigit = v; draw(); }),
      readout,
    ]));
    draw();
  },

  'tls-wire'(root) {
    const pic = svg('svg', { viewBox: '0 0 640 165', role: 'img', 'aria-label': 'TLS 1.3 wire byte budget vs TCP MSS and initcwnd' });
    const readout = el('div', { class: 'readout' });
    let kex = 'hybrid', sig = 'ecdsa';

    const draw = () => {
      const res = simulateTlsWire({ kex, sig });
      pic.replaceChildren();
      const chScale = 580 / 1600;
      const sfScale = 580 / Math.max(20000, res.serverFlightBytes + 1000);
      const cwndX = 24 + res.initcwndBytes * sfScale;
      const mssX = 24 + 1460 * chScale;
      const certBytes = res.serverFlightBytes - 180 - res.serverShareBytes;

      pic.append(
        svg('text', { x: 24, y: 22, class: 'lbl' }, `ClientHello (${res.clientHelloBytes} B vs 1,460 B single-packet MSS limit)`),
        svg('rect', { x: 24, y: 30, width: Math.round(240 * chScale), height: 24, fill: '#6a645a' }),
        svg('rect', { x: 24 + Math.round(240 * chScale), y: 30, width: Math.round(res.clientShareBytes * chScale), height: 24, fill: '#1d4ed8' }),
        svg('line', { x1: mssX, y1: 26, x2: mssX, y2: 60, stroke: '#8a1c1c', 'stroke-width': 2, 'stroke-dasharray': '4 3' }),
        svg('text', { x: mssX - 4, y: 74, 'text-anchor': 'end', class: 'lbl bad' }, '1,460 B MSS'),

        svg('text', { x: 24, y: 102, class: 'lbl' }, `ServerHello + Certs (${res.serverFlightBytes} B vs 14,600 B 10-packet initcwnd)`),
        svg('rect', { x: 24, y: 110, width: Math.max(4, Math.round(180 * sfScale)), height: 24, fill: '#6a645a' }),
        svg('rect', { x: 24 + Math.max(4, Math.round(180 * sfScale)), y: 110, width: Math.max(4, Math.round(res.serverShareBytes * sfScale)), height: 24, fill: '#1d4ed8' }),
        svg('rect', { x: 24 + Math.max(4, Math.round(180 * sfScale)) + Math.max(4, Math.round(res.serverShareBytes * sfScale)), y: 110, width: Math.round(certBytes * sfScale), height: 24, fill: res.serverExceedsInitcwnd ? '#8a1c1c' : '#1a6b2f' }),
        svg('line', { x1: cwndX, y1: 106, x2: cwndX, y2: 140, stroke: '#8a1c1c', 'stroke-width': 2, 'stroke-dasharray': '4 3' }),
        svg('text', { x: Math.min(616, cwndX + 4), y: 155, class: 'lbl bad' }, '14,600 B initcwnd'),
      );

      readout.innerHTML = `ClientHello: <b>${res.clientHelloBytes} B</b> (${res.clientPackets} TCP packet @ 1,460 B MSS)<br>` +
        `Server Flight: <b>${res.serverFlightBytes} B</b> (${res.serverPackets} packets vs 10-packet initcwnd = 14,600 B)<br>` +
        (res.serverExceedsInitcwnd
          ? `<b>INITCWND EXCEEDED:</b> stalls for TCP ACK (+1 RTT -> ${res.handshakeRtts} RTTs)`
          : `<span class="ok">FITS IN 10-PACKET BURST:</span> completes in ${res.handshakeRtts} RTT`);
    };

    root.append(
      pic,
      el('div', { class: 'controls' }, [
        toggle('Key Exchange', [['x25519', 'X25519 (32 B)'], ['mlkem768', 'ML-KEM-768 (1184 B)'], ['hybrid', 'X25519MLKEM768 (1216 B)']], kex, (v) => { kex = v; draw(); }),
        toggle('Certificate Signatures', [['ecdsa', 'ECDSA P-256 (64 B)'], ['mldsa65', 'ML-DSA-65 (3,309 B)'], ['slhdsa128s', 'SLH-DSA-128s (7,856 B)']], sig, (v) => { sig = v; draw(); }),
        readout,
      ]),
    );
    draw();
  },

  capstone(root) {
    const stageHost = el('div');
    const stage3d = mountPqc3dStage(stageHost, { mode: 'hybrid', basisMode: 'both' });
    activeStage3D = stage3d;
    const readout = el('div', { class: 'readout' });
    let breakX25519 = false, breakMlkem = false, tamperCiphertext = false, tamperSig = false;

    const draw = () => {
      const r = runHybridHandshake({ breakX25519, breakMlkem, tamperCiphertext, tamperSig });
      stage3d.update({ mode: 'hybrid', x25519Broken: breakX25519, mlkemBroken: breakMlkem, hit: !r.attackerCanDeriveSessionKey });
      readout.innerHTML =
        `X25519 match: ${r.ecdhMatch} | ML-KEM FO rejected: <b>${r.kemRejected}</b> | ML-DSA signature valid: <b>${r.sigValid}</b><br>` +
        `Alice HKDF key: <code>${r.aliceKeyHex}</code> | Bob HKDF key: <code>${r.bobKeyHex}</code><br>` +
        `Attacker knows X25519=${r.attackerKnowsEcdh}, ML-KEM=${r.attackerKnowsMlkem} -> session key broken: ` +
        (r.attackerCanDeriveSessionKey ? `<b>YES (both broken)</b>` : `<span class="ok">NO (hybrid safe)</span>`) +
        `<br>Authenticated channel: ` +
        (r.channelOk ? `<span class="ok">DECRYPTED: "${r.decrypted}"</span>` : `<b>REJECTED (${r.channelError})</b>`);
    };

    const dlLink = el('a', {
      class: 'dl-btn primary',
      href: 'post-quantum-cryptography.zip',
      download: 'post-quantum-cryptography.zip',
      text: 'Download Runnable Hybrid Project (.zip · 65 Node Tests)',
    });

    root.append(stageHost, el('div', { class: 'controls' }, [
      toggle('Break X25519 (Quantum)', [[false, 'Intact'], [true, 'Broken']], breakX25519, (v) => { breakX25519 = v; draw(); }),
      toggle('Break Baby-ML-KEM', [[false, 'Intact'], [true, 'Broken']], breakMlkem, (v) => { breakMlkem = v; draw(); }),
      toggle('Tamper Ciphertext Byte', [[false, 'Clean'], [true, 'Flip v[0]+1']], tamperCiphertext, (v) => { tamperCiphertext = v; draw(); }),
      toggle('Tamper ML-DSA Signature', [[false, 'Clean'], [true, 'Flip z[0]+5']], tamperSig, (v) => { tamperSig = v; draw(); }),
      readout,
      el('div', { class: 'stepper' }, [dlLink]),
    ]));
    draw();
  },
};

const main = document.getElementById('main');
const nav = document.getElementById('nav');
const wantExplorer = location.hash === '#explorer';
const initialIdx = location.hash === '' || location.hash === '#start-here' || wantExplorer
  ? -1
  : lessons.findIndex((l) => '#' + l.id === location.hash);
let current = initialIdx >= 0 ? initialIdx : -1;

function quiz(p, kind) {
  const box = el('div', { class: 'predict' }, [el('div', { class: 'q', html: p.q })]);
  const reveal = el('div', { class: 'reveal', html: p.reveal || p.why, hidden: '' });
  const opts = el('div', { class: 'options' });
  const buttons = p.options.map((o, i) => {
    const btn = el('button', { type: 'button', html: o, 'data-quiz': kind });
    btn.addEventListener('click', () => {
      const right = i === p.answer;
      buttons.forEach((x, j) => x.setAttribute('data-state', j === p.answer ? 'right' : j === i ? 'wrong' : 'none'));
      reveal.removeAttribute('hidden');
      if (typeof window.siteAnalytics === 'function') {
        const act = kind === 'transfer' ? 'transfer' : 'quiz';
        window.siteAnalytics('exercise_attempted', 'post-quantum-cryptography', act);
        window.siteAnalytics(right ? 'exercise_passed' : 'exercise_failed', 'post-quantum-cryptography', act);
      }
    });
    return btn;
  });
  opts.append(...buttons);
  box.append(opts, reveal);
  return box;
}

function step(label, ...children) {
  return el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]);
}

function renderNav() {
  const startBtn = el('button', {
    type: 'button',
    text: startHere.navLabel,
    'aria-current': String(current === -1),
    onclick: () => { current = -1; render(); window.scrollTo(0, 0); },
  });
  const lessonBtns = lessons.map((x, i) => el('button', {
    type: 'button',
    text: x.navLabel,
    'aria-label': x.title,
    'aria-current': String(i === current),
    onclick: () => { current = i; render(); window.scrollTo(0, 0); },
  }));
  nav.replaceChildren(startBtn, ...lessonBtns);
}

function renderStartHere() {
  if (location.hash !== '#explorer') history.replaceState(null, '', '#start-here');

  // Part 1: Myth #1 Busted — Normal CPU Software vs Quantum Hardware
  const p1Svg = svg('svg', { viewBox: '0 0 640 140', role: 'img', 'aria-label': 'Post-quantum cryptography runs on ordinary phone CPUs, unlike quantum laser hardware' });
  p1Svg.append(
    svg('rect', { x: 16, y: 16, width: 292, height: 108, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 32, y: 42, class: 'lbl ok' }, 'Post-Quantum Crypto (PQC)'),
    svg('text', { x: 32, y: 68, class: 'lbl mono' }, 'Normal C/JS/Rust math on CPU'),
    svg('text', { x: 32, y: 92, class: 'lbl muted' }, 'Runs on iPhone, Chrome & Wi-Fi'),
    svg('text', { x: 32, y: 112, class: 'lbl ok' }, 'Zero quantum hardware needed'),

    svg('rect', { x: 332, y: 16, width: 292, height: 108, rx: 6, fill: '#fff', stroke: '#9a948a', 'stroke-width': 1.5 }),
    svg('text', { x: 348, y: 42, class: 'lbl' }, 'Quantum Key Lasers (QKD)'),
    svg('text', { x: 348, y: 68, class: 'lbl mono' }, 'Lasers + dedicated fiber cable'),
    svg('text', { x: 348, y: 92, class: 'lbl muted' }, 'Cannot run over coffee-shop Wi-Fi'),
    svg('text', { x: 348, y: 112, class: 'lbl bad' }, 'Different tech (not PQC)'),
  );

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · Myth #1 Busted' }),
    el('h3', { text: 'Wait: Does “Post-Quantum” Run on Quantum Computers?' }),
    el('p', { html: '<strong>No.</strong> <strong>Post-Quantum Cryptography (PQC)</strong> is <strong>normal software math</strong> (ordinary addition, multiplication, and remainders) running on the regular CPU inside your phone or laptop right now.' }),
    el('p', { html: 'Think of an <em>earthquake-proof bridge</em>: you build it out of ordinary steel today so it survives a future earthquake. Similarly, <em>post-quantum cryptography</em> is built out of ordinary code today so it survives a future quantum computer. (Unlike <em>Quantum Key Distribution</em>, which requires special lasers and dedicated fiber cables, PQC runs over ordinary Wi-Fi and cellular networks.)' }),
    p1Svg,
  ]);

  // Part 2: Interactive 4-Stage Coffee-Shop Wi-Fi Padlock Diagram
  let wifiIdx = 0;
  const wifiSvg = svg('svg', { viewBox: '0 0 640 180', role: 'img', 'aria-label': 'How internet padlocks work on public Wi-Fi' });
  const wifiCaption = el('div', { class: 'stage-caption' });

  const drawWifi = () => {
    const st = startHere.wifiStages[wifiIdx];
    wifiSvg.replaceChildren();
    wifiSvg.append(
      svg('rect', { x: 16, y: 34, width: 130, height: 84, rx: 8, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('text', { x: 81, y: 70, 'text-anchor': 'middle', class: 'lbl' }, 'Your Phone'),
      svg('text', { x: 81, y: 94, 'text-anchor': 'middle', class: 'lbl muted' }, 'in a café'),

      svg('rect', { x: 494, y: 34, width: 130, height: 84, rx: 8, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('text', { x: 559, y: 70, 'text-anchor': 'middle', class: 'lbl' }, 'Your Bank'),
      svg('text', { x: 559, y: 94, 'text-anchor': 'middle', class: 'lbl muted' }, 'remote server'),
    );

    if (wifiIdx === 0) {
      wifiSvg.append(
        svg('line', { x1: 146, y1: 76, x2: 494, y2: 76, stroke: '#8a1c1c', 'stroke-width': 3, 'stroke-dasharray': '6 4' }),
        svg('rect', { x: 215, y: 120, width: 210, height: 42, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
        svg('text', { x: 320, y: 146, 'text-anchor': 'middle', class: 'lbl bad' }, 'Sniffer records Wi-Fi'),
      );
    } else if (wifiIdx === 1) {
      wifiSvg.append(
        svg('line', { x1: 146, y1: 76, x2: 494, y2: 76, stroke: '#b45309', 'stroke-width': 3 }),
        svg('rect', { x: 180, y: 48, width: 280, height: 52, rx: 6, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2 }),
        svg('text', { x: 320, y: 72, 'text-anchor': 'middle', class: 'lbl' }, 'Public Handshake Lock'),
        svg('text', { x: 320, y: 92, 'text-anchor': 'middle', class: 'lbl bad' }, 'RSA / Diffie-Hellman (Vulnerable)'),
      );
    } else if (wifiIdx === 2) {
      wifiSvg.append(
        svg('line', { x1: 146, y1: 76, x2: 494, y2: 76, stroke: '#1a6b2f', 'stroke-width': 5 }),
        svg('rect', { x: 180, y: 48, width: 280, height: 52, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 320, y: 72, 'text-anchor': 'middle', class: 'lbl ok' }, 'AES-256 Shared Blender'),
        svg('text', { x: 320, y: 92, 'text-anchor': 'middle', class: 'lbl ok' }, 'Quantum-safe once key is shared'),
      );
    } else {
      wifiSvg.append(
        svg('line', { x1: 146, y1: 76, x2: 494, y2: 76, stroke: '#1d4ed8', 'stroke-width': 3 }),
        svg('rect', { x: 180, y: 48, width: 280, height: 52, rx: 6, fill: '#dbeafe', stroke: '#1d4ed8', 'stroke-width': 2 }),
        svg('text', { x: 320, y: 72, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Bank Digital ID Badge'),
        svg('text', { x: 320, y: 92, 'text-anchor': 'middle', class: 'lbl muted' }, 'Signed proof of real server'),
      );
    }

    wifiCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}<br><span class="note">${st.badge}</span>`;
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · How Internet Padlocks Actually Work Today' }),
    el('h3', { text: 'Click Each Stage of a Coffee-Shop Wi-Fi Connection' }),
    toggle(
      'Connection Stage',
      startHere.wifiStages.map((s, idx) => [idx, s.label]),
      wifiIdx,
      (v) => { wifiIdx = v; drawWifi(); },
    ),
    wifiSvg,
    wifiCaption,
  ]);
  drawWifi();

  // Part 3: Harvest Now, Decrypt Later Interactive Calculator
  let scenarioId = 'messages';
  let quantumYear = 2035;
  const harvestSvg = svg('svg', { viewBox: '0 0 640 135', role: 'img', 'aria-label': 'Harvest Now Decrypt Later timeline' });
  const harvestVerdict = el('div', { class: 'verdict-box' });

  const drawHarvest = () => {
    const sc = startHere.harvestScenarios.find((s) => s.id === scenarioId);
    const expireYear = 2026 + sc.shelfYears;
    const exposed = quantumYear < expireYear;
    const minY = 2026, maxY = 2076;
    const xOf = (yr) => 36 + ((Math.min(maxY, Math.max(minY, yr)) - minY) / (maxY - minY)) * 568;
    const qX = xOf(quantumYear);
    const expX = xOf(expireYear);

    harvestSvg.replaceChildren();
    harvestSvg.append(
      svg('text', { x: 36, y: 24, class: 'lbl' }, `2026 Recording -> Secret needed until ${sc.shelfYears < 1 ? '2026 (+1 min)' : Math.round(expireYear)}`),
      svg('rect', { x: 36, y: 40, width: 568, height: 22, rx: 4, fill: '#eee9de', stroke: '#d9d3c6' }),
      svg('rect', { x: 36, y: 40, width: Math.max(8, expX - 36), height: 22, rx: 4, fill: exposed ? '#f9d2d2' : '#dff0e2', stroke: exposed ? '#8a1c1c' : '#1a6b2f' }),
      svg('line', { x1: qX, y1: 30, x2: qX, y2: 80, stroke: '#1d4ed8', 'stroke-width': 3 }),
      svg('text', { x: qX, y: 98, 'text-anchor': 'middle', class: 'lbl cobalt' }, `Quantum arrives: ${quantumYear}`),
      svg('text', { x: 36, y: 120, class: 'lbl muted' }, '2026 (Saved to disk)'),
      svg('text', { x: 604, y: 120, 'text-anchor': 'end', class: 'lbl muted' }, '2076'),
    );

    harvestVerdict.className = 'verdict-box ' + (exposed ? 'danger' : 'safe');
    harvestVerdict.innerHTML = exposed
      ? `<strong>EXPOSED WHILE STILL SECRET:</strong> Traffic recorded onto $15/TB hard drives in 2026 needs privacy for <b>${sc.shelfText}</b> (until ${Math.round(expireYear)}). If a large quantum computer arrives in <b>${quantumYear}</b>, old RSA and Elliptic-Curve handshakes get cracked <b>${(expireYear - quantumYear).toFixed(0)} years</b> before your secret expires.`
      : `<strong>ALREADY EXPIRED BEFORE CRACK:</strong> Your <b>${sc.label}</b> only matters for <b>${sc.shelfText}</b>. By ${quantumYear}, the secret is stale—though upgrading handshakes still protects long-term data.`;
  };

  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Why Anyone Cares Before Big Quantum Computers Exist' }),
    el('h3', { text: '“Harvest Now, Decrypt Later” Interactive Calculator' }),
    el('p', { html: 'To be completely honest: today’s noisy lab quantum computers <strong>cannot</strong> break real internet encryption yet. Still, storing recorded Wi-Fi traffic costs pennies per terabyte. Secrets recorded in 2026 only stay safe if their handshake math—both <strong>RSA</strong> and <strong>Elliptic-Curve</strong> locks (another smooth clock-like loop used alongside RSA)—cannot be cracked years later.' }),
    el('p', { html: 'That is why <strong>handshake locks</strong> had to upgrade immediately (already live in Apple iMessage <code>PQ3</code> (Apple’s post-quantum iMessage upgrade), Signal, Chrome, and Cloudflare). By contrast, <strong>digital signatures</strong> cannot retroactively forge a past 2026 handshake—they only need upgrading before real quantum attackers appear.' }),
    el('div', { class: 'controls' }, [
      toggle(
        'What You’re Sending Today (2026)',
        startHere.harvestScenarios.map((s) => [s.id, `${s.label} [${s.shelfText}]`]),
        scenarioId,
        (v) => { scenarioId = v; drawHarvest(); },
      ),
      slider('Year a Large Quantum Computer Arrives', 2030, 2042, 1, quantumYear, (v) => { quantumYear = v; drawHarvest(); }),
    ]),
    harvestSvg,
    harvestVerdict,
  ]);
  drawHarvest();

  // Part 4: Myth #2 Busted — How Quantum Computers Actually Break Old Locks
  const p4Svg = svg('svg', { viewBox: '0 0 640 165', role: 'img', 'aria-label': 'Myth vs Reality of how quantum computers work' });
  p4Svg.append(
    svg('rect', { x: 16, y: 16, width: 292, height: 132, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c', 'stroke-width': 2 }),
    svg('text', { x: 32, y: 40, class: 'lbl bad' }, 'MYTH: “Tries all keys at once”'),
    svg('text', { x: 32, y: 66, class: 'lbl muted' }, 'Measuring a quantum blend'),
    svg('text', { x: 32, y: 86, class: 'lbl muted' }, '(superposition) gives 1 random guess.'),
    svg('text', { x: 32, y: 116, class: 'lbl bad' }, 'False: does NOT break AES-256!'),

    svg('rect', { x: 332, y: 16, width: 292, height: 132, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 348, y: 40, class: 'lbl ok' }, 'REALITY: Wave interference'),
    svg('text', { x: 348, y: 66, class: 'lbl muted' }, 'Wrong answers cancel (+ meets -).'),
    svg('text', { x: 348, y: 86, class: 'lbl muted' }, 'Hidden repeating loops spike high.'),
    svg('text', { x: 348, y: 116, class: 'lbl ok' }, 'Noisy grids have ZERO loops!'),
  );

  const part4 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 4 · Myth #2 Busted' }),
    el('h3', { text: 'How Quantum Computers Actually Break Old Locks' }),
    el('p', { html: 'A quantum computer does <em>not</em> try every password in parallel—measuring a <strong>superposition</strong> (a quantum blend of many states at once) just collapses to one random wrong guess. Instead, it uses wave interference to spot hidden repeating cycles. Meanwhile, <strong>SHA-256</strong> (a one-way digital fingerprint blender), <strong>lattices</strong> (regular multi-dimensional grids of points), and <strong>hash ladders</strong> (chains of one-way fingerprints) have zero repeating loops for waves to lock onto.' }),
    p4Svg,
    el('div', { class: 'primer-grid three' }, [
      el('div', { class: 'primer-card danger', html: '<strong>Breaks: RSA &amp; Elliptic Curves</strong>Built on smooth repeating number circles. A quantum wave filter (Shor’s algorithm) finds the hidden loop length and cracks the key.' }),
      el('div', { class: 'primer-card safe', html: '<strong>Survives: AES-256 &amp; SHA-256</strong>Chaotic bit blenders with zero repeating loops. Quantum search only halves strength from 256 to 128 bits (~3×10^38 steps).' }),
      el('div', { class: 'primer-card info', html: '<strong>New Replacements: Lattices &amp; Hash Ladders</strong>Post-quantum handshakes and signatures built from noisy grids and one-way fingerprint chains with zero repeating cycles.' }),
    ]),
  ]);

  // 3-Act Map & CTA
  const actMap = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Your 10-Chapter Roadmap' }),
    el('h3', { text: 'What You Will Build Across Three Acts' }),
    el('div', { class: 'primer-grid three' }, startHere.acts.map((a) =>
      el('div', { class: 'primer-card info', html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` })
    )),
    el('div', { class: 'cta-row' }, [
      el('button', {
        type: 'button',
        class: 'cta-btn',
        text: 'Start Lesson 1: Watch Quantum Waves Crack a Toy Lock →',
        onclick: () => { current = 0; render(); window.scrollTo(0, 0); },
      }),
    ]),
  ]);

  const art = el('article', {}, [
    el('span', { class: 'act-kicker', text: 'Start Here · 3-Minute Visual Primer' }),
    el('h2', { text: startHere.title }),
    el('p', { class: 'lesson-subtitle', text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
    actMap,
  ]);
  main.replaceChildren(art);
}

function renderLesson() {
  const l = lessons[current];
  history.replaceState(null, '', '#' + l.id);

  const labRoot = el('div', { class: 'lab' });
  const workedCard = el('div', { class: 'worked-card' }, [
    workedDiagram(l.id),
    el('div', { class: 'worked-title', text: l.worked.title }),
    el('ol', { class: 'worked-steps' }, l.worked.steps.map((s) => el('li', { html: s }))),
    el('div', { class: 'worked-result', html: `<strong>Result:</strong> ${l.worked.result}` }),
  ]);

  const tryBox = el('div', { class: 'try-box' }, [
    el('h3', { text: 'Try This 20-Second Experiment' }),
    el('ol', { class: 'try-steps' }, l.labSteps.map((s) => el('li', { html: s }))),
  ]);

  const codeWalk = el('ul', { class: 'code-walkthrough' }, l.codeWalkthrough.map((w) =>
    el('li', { html: `<code>${w.line}</code> — ${w.note}` })
  ));

  const takeawayBox = el('div', { class: 'takeaway-box' }, [
    el('h3', { text: 'Key Takeaway & Next Up' }),
    el('p', { text: l.takeaway.summary }),
    el('p', { html: `<strong>Next:</strong> ${l.takeaway.next}` }),
  ]);

  const art = el('article', {}, [
    el('span', { class: 'act-kicker', text: l.act }),
    el('h2', { text: l.title }),
    el('p', { class: 'lesson-subtitle', text: l.subtitle }),
    step('1 · The Big Idea', el('div', { class: 'teach-prose', html: l.teach })),
    step('2 · Worked Step-by-Step Example', workedCard),
    step('3 · Hands-On Lab: See It Live', tryBox, el('p', { html: l.labIntro }), labRoot),
    step('4 · Concept Check', quiz(l.predict, 'predict')),
    step('5 · How It Looks in Code', el('pre', { text: l.code.join('\n') }), el('p', { class: 'note', html: l.codeNote }), codeWalk),
    step('6 · Apply It to a New Case', quiz(l.transfer, 'transfer'), takeawayBox),
    el('div', { class: 'pager' }, [
      el('button', {
        type: 'button',
        text: current === 0 ? '← Back to Start Here' : '← Previous lesson',
        onclick: () => { current--; render(); window.scrollTo(0, 0); },
      }),
      el('button', {
        type: 'button',
        text: 'Next lesson →',
        ...(current === lessons.length - 1 ? { disabled: '' } : {}),
        onclick: () => { current++; render(); window.scrollTo(0, 0); },
      }),
    ]),
  ]);
  main.replaceChildren(art);
  labs[l.lab || l.id](labRoot);
}

function render() {
  if (activeStage3D) { activeStage3D.destroy(); activeStage3D = null; }
  renderNav();
  if (current === -1) {
    renderStartHere();
    if (typeof window.siteAnalytics === 'function') window.siteAnalytics('lesson_viewed', 'post-quantum-cryptography', 'start-here');
  } else {
    renderLesson();
    const l = lessons[current];
    if (l && typeof window.siteAnalytics === 'function') window.siteAnalytics('lesson_viewed', 'post-quantum-cryptography', String(l.id || ('lesson-' + (current + 1))).toLowerCase().replace(/[^a-z0-9_-]+/g, '-'));
  }
}

render();
if (wantExplorer) document.getElementById('explorer')?.scrollIntoView();
