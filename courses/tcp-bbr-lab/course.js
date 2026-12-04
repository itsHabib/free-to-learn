// course.js — Interactive from-zero TCP Congestion & BBR Bufferbloat course.
// Strict CSP safe: zero inline styles or style-attribute mutations, zero inline handlers, zero fetch/eval.
import { simulate, bdpPackets, pktsPerMs, burstQueueTrace, Cubic } from './net-sim.js';
import { PROBE_BW_GAINS } from './bbr.js';
import { startHere, lessons } from './lessons.js';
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
    btn.addEventListener('click', () => { for (const o of buttons) o.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-pressed', 'true'); onchange(v); });
    return btn;
  });
  wrap.append(...buttons);
  return el('div', {}, [el('span', { class: 'toggle-label', text: label }), wrap]);
}
function slider(label, min, max, stepSize, value, oninput, show = (v) => String(v)) {
  const input = el('input', { type: 'range', min, max, step: stepSize, value, 'data-slider': label });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => { val.textContent = show(+input.value); oninput(+input.value); });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}
const newCanvas = (label) => el('canvas', { width: 640, height: 240, role: 'img', 'aria-label': label });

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

// ---------- worked diagrams ----------
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 160', role: 'img', 'aria-label': `Worked example diagram for ${id}` });
  if (id === 'bufferbloat') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '10 Mbps Link (0.83 pkts/ms) + 80 ms Base Path: Bigger Buffer = Pure Lag'),
      svg('rect', { x: 20, y: 42, width: 270, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 34, y: 68, class: 'lbl ok' }, '16-Packet Buffer (Cubic)'),
      svg('text', { x: 34, y: 92, class: 'lbl mono' }, '10.0 Mbps · Queue wait: 19 ms'),
      svg('text', { x: 34, y: 114, class: 'lbl ok' }, 'Total RTT: 99 ms (Call Smooth)'),
      svg('rect', { x: 318, y: 42, width: 302, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 332, y: 68, class: 'lbl bad' }, '512-Packet Buffer (Cubic)'),
      svg('text', { x: 332, y: 92, class: 'lbl mono' }, '10.0 Mbps · Queue wait: 614 ms'),
      svg('text', { x: 332, y: 114, class: 'lbl bad' }, 'Total RTT: 694 ms (7x Worse Lag)'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'Cubic keeps pushing until the buffer overflows—regardless of how big the buffer is.'),
    );
  } else if (id === 'bdp') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '134 Packets in Flight on a 67-Packet Pipe (10 Mbps × 80 ms)'),
      svg('rect', { x: 20, y: 46, width: 290, height: 48, rx: 4, fill: '#dff0e2', stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('text', { x: 165, y: 75, 'text-anchor': 'middle', class: 'lbl ok' }, 'Moving Pipe: 67 pkts (80 ms)'),
      svg('rect', { x: 318, y: 46, width: 290, height: 48, rx: 4, fill: '#f9d2d2', stroke: '#8a1c1c', 'stroke-width': 2 }),
      svg('text', { x: 463, y: 75, 'text-anchor': 'middle', class: 'lbl bad' }, 'Router Queue: 67 pkts (+80 ms)'),
      svg('text', { x: 20, y: 126, class: 'lbl mono' }, 'Total RTT = 80 + 80 = 160 ms · Delivery rate stays capped at 10.0 Mbps'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'Any packet beyond 1 BDP sits parked in the waiting box.'),
    );
  } else if (id === 'reno') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Reno on a 512-Packet Buffer (Pipe = 67 pkts): Halving Never Clears the Queue'),
      svg('rect', { x: 20, y: 44, width: 120, height: 46, rx: 4, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 80, y: 72, 'text-anchor': 'middle', class: 'lbl ok' }, 'Pipe: 67'),
      svg('rect', { x: 144, y: 44, width: 240, height: 46, rx: 4, fill: '#f9d2d2', stroke: '#8a1c1c' }),
      svg('text', { x: 264, y: 72, 'text-anchor': 'middle', class: 'lbl bad' }, 'Stuck in Queue: 223 pkts!'),
      svg('rect', { x: 388, y: 44, width: 230, height: 46, rx: 4, fill: '#fff', stroke: '#9a948a', 'stroke-dasharray': '4 3' }),
      svg('text', { x: 503, y: 72, 'text-anchor': 'middle', class: 'lbl muted' }, 'Freed by cut: 579 -> 290'),
      svg('text', { x: 20, y: 124, class: 'lbl bad' }, '290 - 67 = 223 packets still standing in line immediately after halving!'),
      svg('text', { x: 20, y: 146, class: 'lbl muted' }, 'Only when buffer ≈ BDP (64 pkts) does halving touch the empty-queue floor.'),
    );
  } else if (id === 'cubic') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Cubic Curve W(t) = 0.4(t - K)^3 + W_max for W_max = 1,000'),
      svg('rect', { x: 20, y: 42, width: 186, height: 84, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 34, y: 68, class: 'lbl cobalt' }, 't = 0 s (After Drop)'),
      svg('text', { x: 34, y: 92, class: 'lbl mono' }, 'Cut 30% -> 700 pkts'),
      svg('text', { x: 34, y: 114, class: 'lbl muted' }, 'Climbs fast at first'),
      svg('rect', { x: 224, y: 42, width: 196, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 238, y: 68, class: 'lbl ok' }, 't = K = 9.09 s'),
      svg('text', { x: 238, y: 92, class: 'lbl mono' }, 'cbrt(1000×0.3/0.4)'),
      svg('text', { x: 238, y: 114, class: 'lbl muted' }, 'Flat plateau at 1,000'),
      svg('rect', { x: 438, y: 42, width: 182, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 452, y: 68, class: 'lbl bad' }, 't > 9.09 s'),
      svg('text', { x: 452, y: 92, class: 'lbl mono' }, 'Steep climb > W_max'),
      svg('text', { x: 452, y: 114, class: 'lbl muted' }, 'Probes higher speeds'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'Higher W_max plateau (70% floor vs 50%) keeps deep buffers fuller on average.'),
    );
  } else if (id === 'pacing') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Sending 40 Packets on a 10 Mbps Link with a 16-Packet Buffer'),
      svg('rect', { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad' }, 'Burst (All 40 at t = 0)'),
      svg('text', { x: 34, y: 92, class: 'lbl mono' }, '1 leaves + 16 wait = 17 fit'),
      svg('text', { x: 34, y: 114, class: 'lbl bad' }, '23 Packets DROPPED!'),
      svg('rect', { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 344, y: 68, class: 'lbl ok' }, 'Paced (1 every 2.0 ms)'),
      svg('text', { x: 344, y: 92, class: 'lbl mono' }, 'Router drains every 1.2 ms'),
      svg('text', { x: 344, y: 114, class: 'lbl ok' }, 'Queue <= 1 · 0 Drops!'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'Same 40 packets, same 80 ms average speed—only spacing changed.'),
    );
  } else if (id === 'operating-point') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Why max_bw and min_rtt Must Be Measured at Different Times'),
      svg('rect', { x: 20, y: 42, width: 186, height: 84, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 34, y: 68, class: 'lbl cobalt' }, 'Below Knee (< 67)'),
      svg('text', { x: 34, y: 92, class: 'lbl ok' }, 'min_rtt = 80 ms (TRUE)'),
      svg('text', { x: 34, y: 114, class: 'lbl bad' }, 'Rate < 10 Mbps (LOW)'),
      svg('rect', { x: 224, y: 42, width: 186, height: 84, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('text', { x: 317, y: 68, 'text-anchor': 'middle', class: 'lbl ok' }, 'KNEE = BDP (67)'),
      svg('text', { x: 317, y: 94, 'text-anchor': 'middle', class: 'lbl mono' }, '10 Mbps & 80 ms'),
      svg('text', { x: 317, y: 114, 'text-anchor': 'middle', class: 'lbl ok' }, 'max_bw × min_rtt'),
      svg('rect', { x: 428, y: 42, width: 192, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 442, y: 68, class: 'lbl bad' }, 'Above Knee (200)'),
      svg('text', { x: 442, y: 92, class: 'lbl ok' }, 'max_bw = 10 Mbps (TRUE)'),
      svg('text', { x: 442, y: 114, class: 'lbl bad' }, 'RTT = 240 ms (BLOATED)'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'BBR tracks max(rate, 10 RTTs) and min(RTT, 10 s), then multiplies them.'),
    );
  } else if (id === 'state-machine') {
    const states = [
      ['Startup', '2.89× gain', '#fde9c9', '#b45309'],
      ['Drain', '0.35× gain', '#f9d2d2', '#8a1c1c'],
      ['ProbeBW', '1.25 / .75 / 1×', '#dff0e2', '#1a6b2f'],
      ['ProbeRTT', 'cwnd=4 (2%)', '#d6e4f7', '#1d4ed8'],
    ];
    pic.append(svg('text', { x: 18, y: 24, class: 'lbl' }, 'BBR Four-State Loop'));
    states.forEach(([name, sub, fill, stroke], idx) => {
      const x = 20 + idx * 154;
      pic.append(
        svg('rect', { x, y: 44, width: 138, height: 68, rx: 6, fill, stroke, 'stroke-width': 1.5 }),
        svg('text', { x: x + 69, y: 74, 'text-anchor': 'middle', class: 'lbl' }, name),
        svg('text', { x: x + 69, y: 98, 'text-anchor': 'middle', class: 'lbl mono' }, sub),
      );
      if (idx < 3) pic.append(svg('line', { x1: x + 138, y1: 78, x2: x + 154, y2: 78, stroke: '#1d1b16', 'stroke-width': 2 }));
    });
    pic.append(svg('text', { x: 20, y: 142, class: 'lbl muted' }, 'Startup doubles 10 -> 20 -> 40 -> 80 in 3 RTTs; Drain clears queue; ProbeRTT costs 200 ms / 10 s (2%).'));
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Cubic + BBR on a 10 Mbps Bottleneck: Shallow vs. Deep Buffer'),
      svg('rect', { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad' }, '16-Packet Shallow Buffer'),
      svg('text', { x: 34, y: 92, class: 'lbl mono' }, 'Cubic cuts 30% on drops'),
      svg('text', { x: 34, y: 114, class: 'lbl bad' }, 'BBR ~9 Mbps · Cubic ~1 Mbps'),
      svg('rect', { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 344, y: 68, class: 'lbl cobalt' }, '512-Packet Deep Buffer'),
      svg('text', { x: 344, y: 92, class: 'lbl mono' }, 'Cubic holds queue -> caps BBR'),
      svg('text', { x: 344, y: 114, class: 'lbl cobalt' }, 'BBR ~6 Mbps · Cubic ~4 Mbps'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'Two loss-based Reno flows on 512 pkts share evenly, yet both pay 400-600 ms RTT.'),
    );
  }
  return pic;
}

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
      pic.append(svg('text', { x: 24, y: 180, 'font-size': 16, 'font-family': 'Georgia' }, `pipe holds ${Math.round(bdp)} packets (BDP)`));
      pic.append(svg('text', { x: 90, y: 100, 'font-size': 16, 'font-family': 'Georgia' }, `queue box: ${Math.round(queue)} waiting`));
      pic.append(svg('text', { x: 330, y: 180, 'font-size': 16, 'font-family': 'Georgia' }, `${bw} Mbps × ${rtt} ms`));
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
const initialIdx = location.hash === '#start-here'
  ? -1
  : lessons.findIndex((l) => '#' + l.id === location.hash);
let current = initialIdx >= 0 ? initialIdx : -1;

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
  history.replaceState(null, '', '#start-here');

  // Part 1: Why Speed Isn't Lag
  const p1Svg = svg('svg', { viewBox: '0 0 640 140', role: 'img', 'aria-label': 'Throughput vs latency on a bottleneck pipe' });
  p1Svg.append(
    svg('rect', { x: 16, y: 16, width: 292, height: 108, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 30, y: 42, class: 'lbl ok' }, 'Full Pipe (Zero Queue)'),
    svg('text', { x: 30, y: 68, class: 'lbl mono' }, '10 Mbps speed · 80 ms lag'),
    svg('text', { x: 30, y: 92, class: 'lbl muted' }, 'Uploads fly AND Zoom calls stay crisp'),
    svg('text', { x: 30, y: 112, class: 'lbl ok' }, 'Target: 67 packets in flight'),

    svg('rect', { x: 332, y: 16, width: 292, height: 108, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c', 'stroke-width': 2 }),
    svg('text', { x: 346, y: 42, class: 'lbl bad' }, 'Bufferbloat (512-Pkt Queue Full)'),
    svg('text', { x: 346, y: 68, class: 'lbl mono' }, 'Still 10 Mbps · 694 ms lag!'),
    svg('text', { x: 346, y: 92, class: 'lbl muted' }, 'Same speed, 8x worse video delay'),
    svg('text', { x: 346, y: 112, class: 'lbl bad' }, 'Cause: waiting for drops to slow down'),
  );

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · The Real-World Problem' }),
    el('h3', { text: 'Why Fast Downloads Often Freeze Zoom Calls and Games' }),
    el('p', { html: 'When you upload a file or start a backup, your laptop wants to use all available speed—without knowing how narrow your internet link is. That guessing game is called <strong>congestion control</strong>.' }),
    el('p', { html: 'For thirty years, internet senders kept speeding up until packets actually spilled out of a router’s waiting room (a packet drop). When router makers built bigger waiting rooms to prevent drops, speeds stayed flat while lag exploded by 8x—a bug called <strong>bufferbloat</strong>.' }),
    p1Svg,
  ]);

  // Part 2: Interactive 4-Stage Packet Journey
  let stageIdx = 0;
  const stageSvg = svg('svg', { viewBox: '0 0 640 175', role: 'img', 'aria-label': 'Interactive 4-stage packet bottleneck journey' });
  const stageCaption = el('div', { class: 'stage-caption' });

  const drawStage = () => {
    const st = startHere.stages[stageIdx];
    stageSvg.replaceChildren(
      svg('rect', { x: 20, y: 46, width: 130, height: 68, rx: 6, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('text', { x: 85, y: 76, 'text-anchor': 'middle', class: 'lbl' }, 'Your Laptop'),
      svg('text', { x: 85, y: 98, 'text-anchor': 'middle', class: 'lbl muted' }, '1,000 Mbps Wi-Fi'),
      svg('rect', { x: 248, y: 36, width: 150, height: 88, rx: 6, fill: stageIdx === 2 ? '#fdf2f2' : '#eef6ef', stroke: stageIdx === 2 ? '#8a1c1c' : '#1a6b2f', 'stroke-width': 2 }),
      svg('text', { x: 323, y: 70, 'text-anchor': 'middle', class: stageIdx === 2 ? 'lbl bad' : 'lbl ok' }, 'Router Queue'),
      svg('text', { x: 323, y: 96, 'text-anchor': 'middle', class: 'lbl mono' }, stageIdx === 2 ? '512 waiting!' : stageIdx === 3 ? '0-1 waiting' : '10 Mbps pipe'),
      svg('rect', { x: 490, y: 46, width: 130, height: 68, rx: 6, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('text', { x: 555, y: 76, 'text-anchor': 'middle', class: 'lbl' }, 'Remote Server'),
      svg('text', { x: 555, y: 98, 'text-anchor': 'middle', class: 'lbl muted' }, '80 ms away'),
      svg('line', { x1: 150, y1: 80, x2: 248, y2: 80, stroke: '#1d4ed8', 'stroke-width': 4 }),
      svg('line', { x1: 398, y1: 80, x2: 490, y2: 80, stroke: stageIdx === 2 ? '#8a1c1c' : '#1a6b2f', 'stroke-width': 2.5 }),
      svg('text', { x: 320, y: 154, 'text-anchor': 'middle', class: stageIdx === 2 ? 'lbl bad' : 'lbl cobalt' }, st.badge),
    );
    stageCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}`;
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · How Traffic Flows Through One Bottleneck' }),
    el('h3', { text: 'Click Each Stage From Laptop Wi-Fi to Google BBR' }),
    toggle('Packet Stage', startHere.stages.map((s, idx) => [idx, s.label]), stageIdx, (v) => { stageIdx = v; drawStage(); }),
    stageSvg,
    stageCaption,
  ]);
  drawStage();

  // Part 3: Interactive Highway Pipe vs. Waiting Line (Bufferbloat) Explorer
  let bufPkts = 256;
  let algo = 'cubic';
  const bloatSvg = svg('svg', { viewBox: '0 0 640 135', role: 'img', 'aria-label': 'Interactive bufferbloat pipe vs waiting line meter' });
  const bloatVerdict = el('div', { class: 'verdict-box' });

  const drawBloatCalc = () => {
    const qPkts = algo === 'bbr' ? 2 : bufPkts;
    const extraWait = Math.round(qPkts / pktsPerMs(10));
    const totalRtt = 80 + extraWait;
    const barW = Math.min(480, Math.round((totalRtt / 700) * 480));

    bloatSvg.replaceChildren(
      svg('text', { x: 24, y: 26, class: 'lbl' }, `10 Mbps Link · 80 ms Base Path · Router Buffer Capacity: ${bufPkts} packets`),
      svg('rect', { x: 24, y: 44, width: 480, height: 26, rx: 4, fill: '#eee9de', stroke: '#d9d3c6' }),
      svg('rect', { x: 24, y: 44, width: Math.max(24, barW), height: 26, rx: 4, fill: algo === 'bbr' ? '#1a6b2f' : '#8a1c1c' }),
      svg('text', { x: 514, y: 63, class: algo === 'bbr' ? 'lbl ok' : 'lbl bad' }, `${totalRtt} ms RTT`),
      svg('text', { x: 24, y: 98, class: 'lbl mono' }, `Upload speed: 10.0 Mbps · Standing queue: ${qPkts} packets (+${extraWait} ms wait)`),
      svg('text', { x: 24, y: 120, class: 'lbl muted' }, 'Notice: sliding router buffer higher never raises upload speed—it only stretches lag.'),
    );

    bloatVerdict.className = 'verdict-box ' + (algo === 'bbr' || extraWait < 40 ? 'safe' : 'danger');
    bloatVerdict.innerHTML = algo === 'bbr'
      ? `<strong>SMOOTH CALL (${totalRtt} ms RTT):</strong> BBR ignores full-buffer drops and paces right near the <code>67</code>-packet pipe capacity. Even with a huge ${bufPkts}-packet router buffer sitting in front of it, Zoom packets glide straight through.`
      : `<strong>BUFFERBLOAT (${totalRtt} ms RTT):</strong> Cubic keeps speeding up until all <b>${bufPkts}</b> waiting-room slots overflow. Your upload still runs at <b>10.0 Mbps</b>, yet every voice and game packet sits in line for <b>+${extraWait} ms</b>.`;
  };

  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Interactive Bufferbloat vs. BBR Explorer' }),
    el('h3', { text: 'Slide Router Queue Size: See Why Bigger Buffers Add Lag, Not Speed' }),
    el('div', { class: 'controls' }, [
      toggle('Sender Rule', [['cubic', 'Classic Loss Rule (Cubic)'], ['bbr', 'Google BBR (Smooth Pacing)']], algo, (v) => { algo = v; drawBloatCalc(); }),
      slider('Router Waiting Line Size (packets)', 16, 512, 16, bufPkts, (v) => { bufPkts = v; drawBloatCalc(); }),
    ]),
    bloatSvg,
    bloatVerdict,
  ]);
  drawBloatCalc();

  // Part 4: Plain-English Visual Glossary
  const part4 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 4 · Four Terms You Will Use Throughout the Course' }),
    el('h3', { text: 'Zero-Jargon Field Guide' }),
    el('div', { class: 'primer-grid' }, startHere.glossary.map((g) =>
      el('div', { class: `primer-card ${g.tone}`, html: `<strong>${g.title}</strong><p>${g.body}</p>` }),
    )),
  ]);

  // Part 5: 3-Act Roadmap + Start CTA
  const part5 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Your 8-Lesson Roadmap' }),
    el('h3', { text: 'What You Will Simulate Across Three Acts' }),
    el('div', { class: 'primer-grid three' }, startHere.acts.map((a) =>
      el('div', { class: 'primer-card info', html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` }),
    )),
    el('div', { class: 'cta-row' }, [
      el('button', {
        type: 'button',
        class: 'cta-btn',
        text: 'Start Lesson 1: Why Bigger Router RAM Freezes Video Calls →',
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
    part5,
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
    el('li', { html: `<code>${w.line}</code> — ${w.note}` }),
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
    step('1 · The Big Idea', el('div', { class: 'teach-prose', html: l.hook + l.teach })),
    step('2 · Worked Step-by-Step Example', workedCard),
    step('3 · Hands-On Lab: See It Live', tryBox, el('p', { html: l.labIntro }), labRoot),
    step('4 · Concept Check', quiz(l.predict, 'predict')),
    step('5 · How It Looks in Code', el('pre', { text: l.code.join('\n') }), ...(l.codeNote ? [el('p', { class: 'note', html: l.codeNote })] : []), el('p', { class: 'flip', html: l.flip }), codeWalk),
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
  labs[l.lab](labRoot);
}

function render() {
  if (activeStage3d) { activeStage3d.destroy(); activeStage3d = null; }
  renderNav();
  if (current === -1) renderStartHere();
  else renderLesson();
}

render();
