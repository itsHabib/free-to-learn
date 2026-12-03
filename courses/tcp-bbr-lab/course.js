// course.js — renders the lessons and wires up every live control.
import { simulate, bdpPackets, pktsPerMs, burstQueueTrace, Cubic } from './net-sim.js';
import { PROBE_BW_GAINS } from './bbr.js';
import { lessons } from './lessons.js';
import { mountTcpBbr3dStage } from './3d-stage.js';

let activeStage3d = null;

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
const svg = (tag, attrs = {}) => { const n = document.createElementNS(svgNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

// Toggle: each button closes over its own node (no shared `b`).
function toggle(label, options, value, onchange) {
  const wrap = el('div', { class: 'toggle', role: 'group', 'aria-label': label });
  const buttons = options.map(([v, text]) => {
    const btn = el('button', { type: 'button', text, 'aria-pressed': String(v === value), 'data-toggle': label });
    btn.addEventListener('click', () => { for (const o of buttons) o.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-pressed', 'true'); onchange(v); });
    return btn;
  });
  wrap.append(...buttons);
  return el('div', {}, [el('span', { class: 'toggle-label', text: label }), wrap]);
}
function slider(label, min, max, step, value, oninput, show = (v) => String(v)) {
  const input = el('input', { type: 'range', min, max, step, value, 'data-slider': label });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => { val.textContent = show(+input.value); oninput(+input.value); });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}
const newCanvas = (label) => el('canvas', { width: 640, height: 240, role: 'img', 'aria-label': label });

// Minimal line chart: series = [{ys, color, max, dash, fill}], all over the same x range.
function chart(canvas, series, { xLabel = '', bands = [], hlines = [] } = {}) {
  const c = canvas.getContext('2d'); const W = canvas.width, H = canvas.height, L = 44, B = 24, T = 10;
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  const n = Math.max(...series.map((s) => s.ys.length));
  const x = (i) => L + (i / Math.max(n - 1, 1)) * (W - L - 8);
  for (const b of bands) { c.fillStyle = b.color; c.fillRect(x(b.from), T, x(b.to) - x(b.from), H - T - B); }
  c.strokeStyle = '#d9d3c6'; c.beginPath(); c.moveTo(L, T); c.lineTo(L, H - B); c.lineTo(W - 8, H - B); c.stroke();
  for (const s of series) {
    const y = (v) => H - B - (Math.min(v, s.max) / s.max) * (H - T - B);
    c.strokeStyle = s.color; c.lineWidth = 2; c.setLineDash(s.dash || []); c.beginPath();
    s.ys.forEach((v, i) => (i ? c.lineTo(x(i), y(v)) : c.moveTo(x(i), y(v))));
    c.stroke(); c.setLineDash([]);
    if (s.fill) { c.lineTo(x(n - 1), H - B); c.lineTo(x(0), H - B); c.fillStyle = s.fill; c.fill(); }
    c.fillStyle = s.color; c.font = 'bold 20px Helvetica, Arial'; c.textAlign = 'left';
    c.fillText(`${s.label}`, L + 6 + (s.labelOffset || 0) * 1.6, T + 20);
  }
  for (const h of hlines) { const s = series[0]; const y = H - B - (h.at / s.max) * (H - T - B); c.strokeStyle = h.color; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(L, y); c.lineTo(W - 8, y); c.stroke(); c.setLineDash([]); c.fillStyle = h.color; c.fillText(h.label, W - 110, y - 3); }
  c.fillStyle = '#6a645a'; c.font = '18px Helvetica, Arial'; c.textAlign = 'right'; c.fillText(xLabel, W - 8, H - 8);
}
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

const stateColors = { startup: '#fde9c9', drain: '#f9d2d2', probe_bw: '#dff0e2', probe_rtt: '#d6e4f7' };

// ---------- the labs ----------
const labs = {
  bufferbloat(root) {
    const stageHost = el('div');
    const stage3d = mountTcpBbr3dStage(stageHost, { cc: 'cubic', queuePkts: 16, bufferPkts: 16, rttMs: 80, bwMbps: 10 });
    activeStage3d = stage3d;
    const queueCanvas = newCanvas('Router queue depth over time'), rttCanvas = newCanvas('Round-trip time over time');
    const readout = el('div', { class: 'readout' });
    let buffer = 16, cc = 'cubic';
    const draw = () => {
      const r = simulate({ bw: 10, rtt: 80, buffer, flows: [{ cc }], durationMs: 12000, sampleEvery: 20 });
      const f = r.flows[0];
      const peakQ = Math.round(Math.max(...r.trace.queue));
      stage3d.update({ cc, queuePkts: cc === 'bbr' ? 0 : peakQ, bufferPkts: buffer, rttMs: Math.round(f.steady.avgRtt), bwMbps: 10 });
      chart(queueCanvas, [{ ys: r.trace.queue, color: '#8a1c1c', max: 520, label: 'queue, packets', fill: 'rgba(138,28,28,.12)' }], { xLabel: '0 to 12 s' });
      chart(rttCanvas, [{ ys: f.trace.rtt, color: '#1d1b16', max: 720, label: 'RTT, ms' }], { xLabel: '0 to 12 s', hlines: [{ at: 80, color: '#1a6b2f', label: '80 ms path' }] });
      readout.innerHTML = `buffer <b>${buffer}</b> pkts, controller <b>${cc}</b><br>upload: <b>${f1(f.steady.throughputMbps)} Mbps</b> (link 10)<br>RTT a video packet sees: avg <b>${Math.round(f.steady.avgRtt)} ms</b>, peak <b>${f.maxRtt} ms</b><br>drops in 12 s: ${r.drops}`;
    };
    root.append(stageHost, queueCanvas, rttCanvas, el('div', { class: 'controls' }, [
      toggle('Router buffer', [[16, '16 pkts'], [64, '64 pkts'], [512, '512 pkts']], buffer, (v) => { buffer = v; draw(); }),
      toggle('Controller', [['cubic', 'Cubic'], ['reno', 'Reno'], ['bbr', 'BBR']], cc, (v) => { cc = v; draw(); }),
      readout]));
    draw();
  },

  bdp(root) {
    const stageHost = el('div');
    const stage3d = mountTcpBbr3dStage(stageHost, { cc: 'cubic', queuePkts: 0, bufferPkts: 67, rttMs: 80, bwMbps: 10 });
    activeStage3d = stage3d;
    const pic = svg('svg', { viewBox: '0 0 640 200', role: 'img', 'aria-label': 'Pipe and queue box' });
    const readout = el('div', { class: 'readout' });
    let bw = 10, rtt = 80, inflight = 67;
    const draw = () => {
      pic.replaceChildren();
      const bdp = bdpPackets(bw, rtt), inPipe = Math.min(inflight, bdp), queue = Math.max(0, inflight - bdp);
      const liveRtt = Math.round(rtt + queue / pktsPerMs(bw));
      stage3d.update({ cc: queue === 0 ? 'bbr' : 'cubic', queuePkts: Math.round(queue), bufferPkts: Math.max(67, Math.round(bdp)), rttMs: liveRtt, bwMbps: bw });
      pic.append(svg('rect', { x: 20, y: 110, width: 600, height: 50, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }));
      pic.append(svg('rect', { x: 22, y: 112, width: 596 * (inPipe / bdp), height: 46, fill: '#8a1c1c', opacity: .35 }));
      const qH = Math.min(100, queue / Math.max(bdp, 1) * 50);
      pic.append(svg('rect', { x: 20, y: 110 - qH, width: 60, height: qH, fill: '#1d1b16', opacity: .5 }));
      const t = (x, y, s, extra = {}) => { const n = svg('text', { x, y, 'font-size': 16, 'font-family': 'Georgia', ...extra }); n.textContent = s; pic.append(n); };
      t(24, 180, `pipe holds ${Math.round(bdp)} packets (BDP)`); t(90, 100, `queue box: ${Math.round(queue)} waiting`);
      t(330, 180, `${bw} Mbps × ${rtt} ms`, {});
      readout.innerHTML = `BDP = ${f1(pktsPerMs(bw))} pkts/ms × ${rtt} ms = <b>${Math.round(bdp)} packets</b> (${Math.round(bdp * 1.5)} KB)<br>in flight ${inflight}: pipe <b>${Math.round(inPipe)}</b>, queue <b>${Math.round(queue)}</b><br>delivery rate <b>${f1(Math.min(bw, bw * inflight / bdp))} Mbps</b>, RTT <b>${Math.round(rtt + queue / pktsPerMs(bw))} ms</b>`;
    };
    root.append(stageHost, pic, el('div', { class: 'controls' }, [
      slider('Bottleneck bandwidth, Mbps', 1, 100, 1, bw, (v) => { bw = v; draw(); }),
      slider('No-queue RTT, ms', 10, 300, 10, rtt, (v) => { rtt = v; draw(); }),
      slider('Packets in flight', 0, 400, 1, inflight, (v) => { inflight = v; draw(); }),
      readout]));
    draw();
  },

  reno(root) {
    const canvas = newCanvas('Reno cwnd sawtooth against the BDP line');
    const readout = el('div', { class: 'readout' });
    let buffer = 512;
    const draw = () => {
      const r = simulate({ bw: 10, rtt: 80, buffer, flows: [{ cc: 'reno' }], durationMs: 15000, sampleEvery: 25 });
      const f = r.flows[0], max = buffer > 100 ? 620 : 120;
      chart(canvas, [{ ys: f.trace.cwnd, color: '#1d1b16', max, label: 'cwnd, packets' }, { ys: r.trace.queue, color: '#8a1c1c', max, label: 'queue', fill: 'rgba(138,28,28,.15)', labelOffset: 160 }], { xLabel: '0 to 15 s', hlines: [{ at: 67, color: '#1a6b2f', label: 'BDP 67' }] });
      readout.innerHTML = `buffer <b>${buffer}</b>: cwnd peaks near ${Math.round(Math.max(...f.trace.cwnd))}, halves to ${Math.round(Math.max(...f.trace.cwnd) / 2)}<br>queue never below <b>${Math.min(...r.trace.queue.slice(r.trace.queue.length / 2))}</b> in the second half<br>throughput <b>${f1(f.steady.throughputMbps)} Mbps</b>, avg RTT <b>${Math.round(f.steady.avgRtt)} ms</b>`;
    };
    root.append(canvas, el('div', { class: 'controls' }, [toggle('Router buffer', [[16, '16 pkts'], [64, '64 pkts'], [512, '512 pkts']], buffer, (v) => { buffer = v; draw(); }), readout]));
    draw();
  },

  cubic(root) {
    const curve = newCanvas('Cubic window function W(t)');
    const live = newCanvas('Live cwnd on the 512-packet buffer');
    const readout = el('div', { class: 'readout' }), readout2 = el('div', { class: 'readout' });
    let wMax = 100, cc = 'reno';
    const drawCurve = () => {
      const K = Math.cbrt(wMax * 0.3 / 0.4), span = Math.max(2 * K, 1), n = 200;
      const ys = Array.from({ length: n }, (_, i) => Math.max(0, Cubic.window((i / (n - 1)) * span, wMax)));
      const reno = Array.from({ length: n }, (_, i) => 0.5 * wMax + ((i / (n - 1)) * span) * (1000 / 80));
      chart(curve, [{ ys, color: '#8a1c1c', max: Math.ceil(wMax * 1.6), label: 'Cubic W(t)' }, { ys: reno, color: '#6a645a', max: Math.ceil(wMax * 1.6), label: 'Reno at 80 ms RTT', dash: [3, 3], labelOffset: 150 }], { xLabel: `0 to ${f1(span)} s`, hlines: [{ at: wMax, color: '#1a6b2f', label: 'Wmax' }] });
      readout.innerHTML = `W<sub>max</sub> = <b>${wMax}</b>: cut to ${Math.round(wMax * 0.7)}, flat again at K = <b>${f1(K)} s</b>`;
    };
    const drawLive = () => {
      const r = simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc }], durationMs: 15000, sampleEvery: 25 });
      const f = r.flows[0];
      chart(live, [{ ys: f.trace.cwnd, color: '#1d1b16', max: 620, label: `${cc} cwnd` }], { xLabel: '0 to 15 s', hlines: [{ at: 67, color: '#1a6b2f', label: 'BDP 67' }] });
      readout2.innerHTML = `${cc} on 512 buffer: avg RTT <b>${Math.round(f.steady.avgRtt)} ms</b>, throughput ${f1(f.steady.throughputMbps)} Mbps`;
    };
    root.append(curve, el('div', { class: 'controls' }, [slider('Wmax, packets', 10, 2000, 10, wMax, (v) => { wMax = v; drawCurve(); }), readout]),
      live, el('div', { class: 'controls' }, [toggle('Live controller', [['reno', 'Reno'], ['cubic', 'Cubic']], cc, (v) => { cc = v; drawLive(); }), readout2]));
    drawCurve(); drawLive();
  },

  pacing(root) {
    const canvas = newCanvas('Router queue during one round trip');
    const readout = el('div', { class: 'readout' });
    let n = 10, mode = 'burst', buffer = 512;
    const draw = () => {
      const trace = burstQueueTrace(n, 10, 80, mode);
      const peak = Math.max(...trace), dropped = Math.max(0, peak - buffer);
      chart(canvas, [{ ys: trace.map((q) => Math.min(q, buffer)), color: '#8a1c1c', max: 50, label: 'queue, packets', fill: 'rgba(138,28,28,.15)' }], { xLabel: '0 to 80 ms', hlines: buffer < 50 ? [{ at: buffer, color: '#1d1b16', label: `buffer ${buffer}` }] : [] });
      readout.innerHTML = `${n} packets, <b>${mode}</b>: peak queue <b>${Math.min(peak, buffer)}</b>, last packet waits <b>${Math.round(Math.min(peak, buffer) / pktsPerMs(10))} ms</b><br>dropped at a ${buffer}-packet buffer: <b>${dropped}</b>`;
    };
    root.append(canvas, el('div', { class: 'controls' }, [
      toggle('Send pattern', [['burst', 'Burst'], ['paced', 'Paced']], mode, (v) => { mode = v; draw(); }),
      slider('Packets per round trip', 1, 60, 1, n, (v) => { n = v; draw(); }),
      toggle('Router buffer', [[512, '512 pkts'], [16, '16 pkts']], buffer, (v) => { buffer = v; draw(); }), readout]));
    draw();
  },

  'operating-point'(root) {
    const canvas = newCanvas('Delivery rate and RTT against packets in flight');
    const readout = el('div', { class: 'readout' });
    let inflight = 67; const bdp = 67, bw = 10, rtt = 80;
    const draw = () => {
      const n = 300;
      const rate = Array.from({ length: n }, (_, i) => Math.min(bw, bw * i / bdp));
      const rtts = Array.from({ length: n }, (_, i) => Math.max(rtt, i / pktsPerMs(bw)));
      chart(canvas, [{ ys: rate, color: '#1a6b2f', max: 12, label: 'delivery rate, Mbps' }, { ys: rtts, color: '#8a1c1c', max: 400, label: 'RTT, ms', labelOffset: 170 }], { xLabel: 'packets in flight, 0 to 300', bands: [{ from: inflight - 2, to: inflight + 2, color: '#d6e4f7' }] });
      const q = Math.max(0, inflight - bdp);
      readout.innerHTML = `in flight <b>${inflight}</b> (BDP ${bdp})<br>rate reading <b>${f1(Math.min(bw, bw * inflight / bdp))} Mbps</b>: ${inflight >= bdp ? 'honest' : 'too low, pipe not full'}<br>RTT reading <b>${Math.round(rtt + q / pktsPerMs(bw))} ms</b>: ${inflight <= bdp ? 'honest' : 'too high, includes queue'}`;
    };
    root.append(canvas, el('div', { class: 'controls' }, [slider('Packets in flight', 0, 300, 1, inflight, (v) => { inflight = v; draw(); }), readout]));
    draw();
  },

  'state-machine'(root) {
    const canvas = newCanvas('BBR state bands, pacing gain and queue');
    const readout = el('div', { class: 'readout' });
    let duration = 25000;
    const draw = () => {
      const every = duration > 5000 ? 25 : 5;
      const r = simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc: 'bbr' }], durationMs: duration, sampleEvery: every });
      const f = r.flows[0]; const states = f.trace.state; const bands = [];
      for (let i = 0, s = 0; i <= states.length; i++) if (i === states.length || states[i] !== states[s]) { bands.push({ from: s, to: i, color: stateColors[states[s]] }); s = i; }
      chart(canvas, [{ ys: f.trace.gain, color: '#1d1b16', max: 3, label: 'pacing gain' }, { ys: r.trace.queue, color: '#8a1c1c', max: 120, label: 'queue, packets', fill: 'rgba(138,28,28,.15)', labelOffset: 130 }], { xLabel: `0 to ${duration / 1000} s`, bands });
      const h = f.controller.history.map((x) => `${x.state} at ${f1(x.now / 1000)} s`).join(', ');
      readout.innerHTML = `bands: <span class="band-chip band-startup">startup</span> <span class="band-chip band-drain">drain</span> <span class="band-chip band-probe_bw">probe_bw</span> <span class="band-chip band-probe_rtt">probe_rtt</span><br>transitions: ${h}<br>max_bw <b>${f1(f.controller.maxBw * 1.5 * 8)} Mbps</b>, min_rtt <b>${f.controller.minRtt} ms</b>, gain cycle ${PROBE_BW_GAINS.join(' ')}`;
    };
    root.append(canvas, el('div', { class: 'controls' }, [toggle('Run length', [[25000, '25 s'], [3000, '3 s']], duration, (v) => { duration = v; draw(); }), readout]));
    draw();
  },

  coexist(root) {
    const canvas = newCanvas('Throughput of each flow over time');
    const rttCanvas = newCanvas('RTT each flow sees');
    const readout = el('div', { class: 'readout' });
    let bw = 10, rtt = 80, buffer = 16, a = 'cubic', b = 'bbr';
    const draw = () => {
      const every = 100;
      const r = simulate({ bw, rtt, buffer, flows: [{ cc: a }, { cc: b, startAt: 3000 }], durationMs: 20000, sampleEvery: every });
      const thr = (f) => f.trace.delivered.map((d, i) => (i < 5 ? 0 : (d - f.trace.delivered[i - 5]) * 1500 * 8 / (5 * every / 1000) / 1e6));
      const [fa, fb] = r.flows;
      chart(canvas, [{ ys: thr(fa), color: '#8a1c1c', max: Math.ceil(bw * 1.2), label: `flow A ${a}, Mbps` }, { ys: thr(fb), color: '#1a6b2f', max: Math.ceil(bw * 1.2), label: `flow B ${b} (starts 3 s)`, labelOffset: 150 }], { xLabel: '0 to 20 s' });
      const rmax = Math.ceil((rtt + buffer / pktsPerMs(bw)) * 1.1);
      chart(rttCanvas, [{ ys: fa.trace.rtt, color: '#8a1c1c', max: rmax, label: 'A RTT, ms' }, { ys: fb.trace.rtt.map((v, i) => (i * every < 3000 ? rtt : v)), color: '#1a6b2f', max: rmax, label: 'B RTT, ms', labelOffset: 120 }], { xLabel: '0 to 20 s' });
      readout.innerHTML = `${bw} Mbps, ${rtt} ms, buffer ${buffer} (BDP ${Math.round(bdpPackets(bw, rtt))})<br>A ${a}: <b>${f1(fa.steady.throughputMbps)} Mbps</b>, drops ${fa.drops}, avg RTT ${Math.round(fa.steady.avgRtt)} ms<br>B ${b}: <b>${f1(fb.steady.throughputMbps)} Mbps</b>, drops ${fb.drops}, avg RTT ${Math.round(fb.steady.avgRtt)} ms`;
    };
    root.append(canvas, rttCanvas, el('div', { class: 'controls' }, [
      toggle('Flow A', [['cubic', 'Cubic'], ['reno', 'Reno'], ['bbr', 'BBR']], a, (v) => { a = v; draw(); }),
      toggle('Flow B', [['bbr', 'BBR'], ['cubic', 'Cubic'], ['reno', 'Reno']], b, (v) => { b = v; draw(); }),
      toggle('Router buffer', [[16, '16 pkts'], [64, '64 pkts'], [512, '512 pkts']], buffer, (v) => { buffer = v; draw(); }),
      slider('Bottleneck bandwidth, Mbps', 2, 50, 1, bw, (v) => { bw = v; draw(); }),
      slider('No-queue RTT, ms', 20, 200, 10, rtt, (v) => { rtt = v; draw(); }),
      readout]));
    draw();
  },
};

// ---------- lesson rendering ----------
const main = document.getElementById('main'), nav = document.getElementById('nav');
let current = Math.max(0, lessons.findIndex((l) => '#' + l.id === location.hash));

function quiz(p, kind) {
  const box = el('div', { class: 'predict' }, [el('div', { class: 'q', html: p.q })]);
  const reveal = el('div', { class: 'reveal', html: p.reveal || p.why, hidden: '' });
  const opts = el('div', { class: 'options' });
  const buttons = p.options.map((o, i) => {
    const btn = el('button', { type: 'button', html: o, 'data-quiz': kind });
    btn.addEventListener('click', () => { buttons.forEach((x, j) => x.setAttribute('data-state', j === p.answer ? 'right' : j === i ? 'wrong' : 'none')); reveal.removeAttribute('hidden'); });
    return btn;
  });
  opts.append(...buttons); box.append(opts, reveal);
  return box;
}
function step(label, ...children) { return el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]); }

function render() {
  if (activeStage3d) { activeStage3d.destroy(); activeStage3d = null; }
  const l = lessons[current];
  history.replaceState(null, '', '#' + l.id);
  nav.replaceChildren(...lessons.map((x, i) => el('button', { type: 'button', text: String(i + 1), 'aria-label': x.title, 'aria-current': String(i === current), onclick: () => { current = i; render(); window.scrollTo(0, 0); } })));
  const labRoot = el('div', { class: 'lab' });
  const art = el('article', {}, [
    el('h2', { text: l.title }),
    el('div', { html: l.hook }),
    step('Predict first', quiz(l.predict, 'predict')),
    step('Lab', el('p', { html: l.labIntro }), labRoot),
    step('The code that matters', ...(l.codeNote ? [el('p', { class: 'note', html: l.codeNote })] : []), el('pre', { text: l.code.join('\n') })),
    step('Flip it', el('p', { html: l.flip })),
    step('Transfer check', quiz(l.transfer, 'transfer')),
    el('div', { class: 'pager' }, [
      el('button', { type: 'button', text: 'Previous lesson', ...(current === 0 ? { disabled: '' } : {}), onclick: () => { current--; render(); window.scrollTo(0, 0); } }),
      el('button', { type: 'button', text: 'Next lesson', ...(current === lessons.length - 1 ? { disabled: '' } : {}), onclick: () => { current++; render(); window.scrollTo(0, 0); } }),
    ]),
  ]);
  main.replaceChildren(art);
  labs[l.lab](labRoot);
}
render();
