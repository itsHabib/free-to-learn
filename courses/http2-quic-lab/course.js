// course.js — Interactive from-zero HTTP/2 & QUIC Head-of-Line Blocking course.
// Strict CSP safe: zero innerHTML, zero inline styles, zero inline handlers, zero fetch/eval.
import { startHere, lessons } from './lessons.js';
import * as net from './net-transport.js';
import { mountHttp2Quic3dStage } from './3d-stage.js';

let activeStages = [];
const clearStages = () => { for (const s of activeStages) s.destroy(); activeStages = []; };
const STAGE_LESSONS = new Set(['hol', 'quic']);
function stageBlock(intro, initial = {}) {
  const host = el('div', { class: 'stage-3d' });
  activeStages.push(mountHttp2Quic3dStage(host, initial));
  return el('div', { class: 'stage-3d-block' }, [el('p', { text: intro }), host]);
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const state = { lesson: -1 };

function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else n.setAttribute(k, v);
  }
  for (const c of [].concat(children)) n.append(c);
  return n;
}

function rich(parts) {
  const frag = document.createDocumentFragment();
  for (const p of parts) {
    if (typeof p === 'string') frag.append(document.createTextNode(p));
    else if (Array.isArray(p)) frag.append(el(p[0], { text: p[1] }));
  }
  return frag;
}

function svg(tag, attrs = {}, children = []) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') n.textContent = v;
    else n.setAttribute(k, v);
  }
  for (const c of [].concat(children)) n.append(c);
  return n;
}

function diagram(width, height, label) {
  return svg('svg', { class: 'diagram', viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': label });
}

// ---------- timeline diagram ----------
function timeline(streams, { maxMs = 700, label = 'timeline', rowLabel = s => `file ${s.id}` } = {}) {
  const W = 360, L = 62, R = 12, rowH = 24, top = 22;
  const H = top + streams.length * rowH + 22;
  const s = diagram(W, H, label);
  const x = ms => L + (W - L - R) * ms / maxMs;
  for (let ms = 0; ms <= maxMs; ms += 100) {
    s.append(svg('line', { class: 'axis', x1: x(ms), x2: x(ms), y1: top - 6, y2: H - 18 }));
    s.append(svg('text', { class: 'mono muted', x: x(ms), y: H - 4, 'text-anchor': 'middle', text: `${ms}` }));
  }
  streams.forEach((st, i) => {
    const y = top + i * rowH;
    s.append(svg('text', { x: 4, y: y + 15, text: rowLabel(st) }));
    if (st.restarted) {
      s.append(svg('rect', { class: 'bar restart', x: x(0), y: y + 4, width: Math.max(2, x(st.start) - x(0)), height: 14, rx: 2 }));
    }
    const cls = 'bar' + (st.lost ? ' lost' : st.stalled ? ' stalled' : st.held ? ' held' : '');
    s.append(svg('rect', { class: cls, x: x(st.start), y: y + 4, width: Math.max(2, x(st.end) - x(st.start)), height: 14, rx: 2 }));
    if (st.lost) {
      const tx = x(st.start + 40);
      s.append(svg('line', { class: 'tick', x1: tx, x2: tx, y1: y + 2, y2: y + 20 }));
    }
    s.append(svg('text', { class: 'mono', x: Math.min(x(st.end) + 4, W - 34), y: y + 15, text: `${st.end}` }));
  });
  return s;
}

// ---------- shared widgets ----------
function seg(name, options, value, onChange) {
  const wrap = el('div', { class: 'seg', role: 'group', 'aria-label': name });
  const buttons = options.map(o => el('button', { type: 'button', 'aria-pressed': String(o.value === value), text: o.label }));
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    buttons.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
    onChange(options[i].value);
  }));
  wrap.append(...buttons);
  return el('label', { text: name }, [wrap]);
}
function select(name, options, value, onChange) {
  const sel = el('select', { 'aria-label': name });
  for (const o of options) {
    const op = el('option', { value: String(o.value), text: o.label });
    if (o.value === value) op.selected = true;
    sel.append(op);
  }
  sel.addEventListener('change', () => onChange(sel.value));
  return el('label', { text: name }, [sel]);
}
function readout(items) {
  const ul = el('ul', { class: 'readout' });
  for (const [k, v, flip] of items) {
    const li = el('li');
    li.append(`${k} = `);
    li.append(el('b', { class: flip ? 'flip' : '', text: String(v) }));
    ul.append(li);
  }
  return ul;
}
const TRANSPORT_LABEL = { h1: 'HTTP/1.1', h2: 'HTTP/2', h3: 'HTTP/3 (QUIC)' };

// ---------- worked diagrams ----------
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 160', role: 'img', 'aria-label': `Worked example diagram for ${id}` });
  if (id === 'hol') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: '6 Files, 1 Dropped Packet (File 2): HTTP/2 vs. QUIC' }),
      svg('rect', { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad', text: 'HTTP/2 (1 Shared TCP Pipe)' }),
      svg('text', { x: 34, y: 92, class: 'lbl mono', text: 'Files 1,2,3,4,5,6 -> ALL 400 ms' }),
      svg('text', { x: 34, y: 114, class: 'lbl bad', text: '6 of 6 stall behind 1 gap' }),
      svg('rect', { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 344, y: 68, class: 'lbl ok', text: 'HTTP/3 / QUIC (6 Stream Lanes)' }),
      svg('text', { x: 344, y: 92, class: 'lbl mono', text: 'Files 1,3,4,5,6 -> 100 ms!' }),
      svg('text', { x: 344, y: 114, class: 'lbl ok', text: 'Only File 2 waits to 400 ms' }),
      svg('text', { x: 20, y: 148, class: 'lbl muted', text: 'QUIC keeps one reorder buffer per file instead of one global byte line.' }),
    );
  } else if (id === 'h1') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: '6 Files (100 ms RTT): Why Browsers Opened 6 Parallel Connections' }),
      svg('rect', { x: 18, y: 42, width: 192, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 30, y: 68, class: 'lbl bad', text: '1 Conn · Keep-Alive Off' }),
      svg('text', { x: 30, y: 92, class: 'lbl mono', text: '6 × (100 setup + 100)' }),
      svg('text', { x: 30, y: 114, class: 'lbl bad', text: '1,200 ms total' }),
      svg('rect', { x: 222, y: 42, width: 192, height: 84, rx: 6, fill: '#eef4ff', stroke: '#1f4e79' }),
      svg('text', { x: 234, y: 68, class: 'lbl cobalt', text: '1 Conn · Keep-Alive On' }),
      svg('text', { x: 234, y: 92, class: 'lbl mono', text: '100 ms setup + 6 × 100' }),
      svg('text', { x: 234, y: 114, class: 'lbl cobalt', text: '700 ms sequential' }),
      svg('rect', { x: 426, y: 42, width: 196, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 438, y: 68, class: 'lbl ok', text: '6 Conns · Keep-Alive On' }),
      svg('text', { x: 438, y: 92, class: 'lbl mono', text: 'All 6 run in parallel' }),
      svg('text', { x: 438, y: 114, class: 'lbl ok', text: '200 ms (5 of 6 fast)' }),
      svg('text', { x: 18, y: 148, class: 'lbl muted', text: '2 connections × 2 files each = 100 ms setup + 100 + 100 = 300 ms.' }),
    );
  } else if (id === 'framing') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: '9-Byte Binary Frame Header: DATA (4 bytes) on Stream 3' }),
      svg('rect', { x: 20, y: 46, width: 150, height: 52, rx: 4, fill: '#dbe8f5', stroke: '#1f4e79' }),
      svg('text', { x: 95, y: 69, 'text-anchor': 'middle', class: 'lbl mono', text: '00 00 04' }),
      svg('text', { x: 95, y: 89, 'text-anchor': 'middle', class: 'lbl muted', text: '3 B Length (4)' }),
      svg('rect', { x: 176, y: 46, width: 110, height: 52, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 231, y: 69, 'text-anchor': 'middle', class: 'lbl mono', text: '00' }),
      svg('text', { x: 231, y: 89, 'text-anchor': 'middle', class: 'lbl muted', text: '1 B Type (DATA)' }),
      svg('rect', { x: 292, y: 46, width: 96, height: 52, rx: 4, fill: '#fff', stroke: '#9a948a' }),
      svg('text', { x: 340, y: 69, 'text-anchor': 'middle', class: 'lbl mono', text: '00' }),
      svg('text', { x: 340, y: 89, 'text-anchor': 'middle', class: 'lbl muted', text: '1 B Flags' }),
      svg('rect', { x: 394, y: 46, width: 226, height: 52, rx: 4, fill: '#fef3c7', stroke: '#b7791f' }),
      svg('text', { x: 507, y: 69, 'text-anchor': 'middle', class: 'lbl mono', text: '00 00 00 03' }),
      svg('text', { x: 507, y: 89, 'text-anchor': 'middle', class: 'lbl muted', text: '4 B R + STREAM_ID (3)' }),
      svg('text', { x: 20, y: 134, class: 'lbl muted', text: 'Round-robin turns: s1, s3, s1, s3 let the receiver reassemble both streams.' }),
    );
  } else if (id === 'hpack') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: 'HPACK Dynamic Index #62 vs. QPACK Wait on requiredInsertCount' }),
      svg('rect', { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad', text: 'HPACK Out-of-Order (B before A)' }),
      svg('text', { x: 34, y: 92, class: 'lbl mono', text: 'Reads #62 before A inserts!' }),
      svg('text', { x: 34, y: 114, class: 'lbl bad', text: 'Hard error (or wrong header!)' }),
      svg('rect', { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 344, y: 68, class: 'lbl ok', text: 'QPACK (HTTP/3)' }),
      svg('text', { x: 344, y: 92, class: 'lbl mono', text: 'Needs 3 inserts, saw 2 -> wait' }),
      svg('text', { x: 344, y: 114, class: 'lbl ok', text: 'Safe pause until insert #3 lands' }),
      svg('text', { x: 20, y: 148, class: 'lbl muted', text: 'Separate encoder stream delivers inserts cleanly without blocking other streams.' }),
    );
  } else if (id === 'flow') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: 'Two Flow Budgets: Connection (32 KB) vs. Streams 1, 3, 5 (64 KB each)' }),
      svg('rect', { x: 20, y: 42, width: 186, height: 82, rx: 6, fill: '#eef4ff', stroke: '#1f4e79' }),
      svg('text', { x: 34, y: 68, class: 'lbl cobalt', text: 'Stream 1 Sends 16 KB' }),
      svg('text', { x: 34, y: 92, class: 'lbl mono', text: 'Conn left: 16 KB' }),
      svg('text', { x: 34, y: 112, class: 'lbl muted', text: 'Stream 1 left: 48 KB' }),
      svg('rect', { x: 224, y: 42, width: 186, height: 82, rx: 6, fill: '#eef4ff', stroke: '#1f4e79' }),
      svg('text', { x: 238, y: 68, class: 'lbl cobalt', text: 'Stream 3 Sends 16 KB' }),
      svg('text', { x: 238, y: 92, class: 'lbl mono', text: 'Conn left: 0 KB!' }),
      svg('text', { x: 238, y: 112, class: 'lbl muted', text: 'Stream 3 left: 48 KB' }),
      svg('rect', { x: 428, y: 42, width: 192, height: 82, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 442, y: 68, class: 'lbl bad', text: 'ALL 3 Deadlocked!' }),
      svg('text', { x: 442, y: 92, class: 'lbl mono', text: '0 of 3 finish (s5 = 0 B)' }),
      svg('text', { x: 442, y: 112, class: 'lbl bad', text: 'Only stream 0 update frees' }),
      svg('text', { x: 20, y: 148, class: 'lbl muted', text: 'Updating stream 1 alone cannot refill the shared connection window.' }),
    );
  } else if (id === 'quic') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: '12 UDP Packets (s1, s2, s3 rotation) · Packet 5 (s2) Dropped' }),
      svg('rect', { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad', text: 'TCP Reorder Buffer' }),
      svg('text', { x: 34, y: 92, class: 'lbl mono', text: 'Pkts 6..12 stuck behind #5' }),
      svg('text', { x: 34, y: 114, class: 'lbl bad', text: '0 of 3 streams readable' }),
      svg('rect', { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 344, y: 68, class: 'lbl ok', text: 'QUIC Per-Stream Buffers' }),
      svg('text', { x: 344, y: 92, class: 'lbl mono', text: 's1: 400 B · s3: 400 B (DONE)' }),
      svg('text', { x: 344, y: 114, class: 'lbl ok', text: '2 of 3 readable at 100 ms!' }),
      svg('text', { x: 20, y: 148, class: 'lbl muted', text: 'Packet numbers are XOR-masked (pn ^ mask) so middleboxes cannot interfere.' }),
    );
  } else if (id === 'handshake') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: 'Setup RTTs Before First Request (100 ms RTT)' }),
      svg('rect', { x: 20, y: 42, width: 186, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad', text: 'Fresh TCP + TLS 1.3' }),
      svg('text', { x: 34, y: 92, class: 'lbl mono', text: '1 TCP + 1 TLS = 2 RTT' }),
      svg('text', { x: 34, y: 114, class: 'lbl bad', text: 'Leaves at 200 ms' }),
      svg('rect', { x: 224, y: 42, width: 186, height: 84, rx: 6, fill: '#eef4ff', stroke: '#1f4e79' }),
      svg('text', { x: 238, y: 68, class: 'lbl cobalt', text: 'Fresh QUIC' }),
      svg('text', { x: 238, y: 92, class: 'lbl mono', text: 'Merged setup = 1 RTT' }),
      svg('text', { x: 238, y: 114, class: 'lbl cobalt', text: 'Leaves at 100 ms' }),
      svg('rect', { x: 428, y: 42, width: 192, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 442, y: 68, class: 'lbl ok', text: 'Resumed QUIC (0-RTT)' }),
      svg('text', { x: 442, y: 92, class: 'lbl mono', text: 'Saved key in pkt #1' }),
      svg('text', { x: 442, y: 114, class: 'lbl ok', text: 'GET/HEAD at 0 ms!' }),
      svg('text', { x: 20, y: 148, class: 'lbl muted', text: 'Unsafe methods like POST wait for 1-RTT keys so network replays cause 0 damage.' }),
    );
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl', text: 'Phone Leaves Wi-Fi for Cell at 50 ms (2% Loss, 100 ms RTT)' }),
      svg('rect', { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 34, y: 68, class: 'lbl bad', text: 'HTTP/1.1 & HTTP/2 (TCP)' }),
      svg('text', { x: 34, y: 92, class: 'lbl mono', text: 'Four-tuple breaks -> reset!' }),
      svg('text', { x: 34, y: 114, class: 'lbl bad', text: 'New 2-RTT + restart -> 650 ms' }),
      svg('rect', { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 344, y: 68, class: 'lbl ok', text: 'HTTP/3 (QUIC Connection ID)' }),
      svg('text', { x: 344, y: 92, class: 'lbl mono', text: 'Same ID + 100 ms path check' }),
      svg('text', { x: 344, y: 114, class: 'lbl ok', text: 'Zero restart -> 500 ms (wins!)' }),
      svg('text', { x: 20, y: 148, class: 'lbl muted', text: 'At 0% loss, QUIC finishes Wi-Fi -> Wi-Fi migration in 100 + 100 = 200 ms.' }),
    );
  }
  return pic;
}

// ---------- sims ----------
const sims = {
  pageload(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'Six files, one lost packet' }), el('p', { class: 'caption', text: block.caption }));
    const opts = { transport: 'h2', lossPct: 2 };
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const draw = () => {
      const r = net.simulatePageLoad(opts);
      view.replaceChildren(
        timeline(r.streams, { label: `${TRANSPORT_LABEL[r.transport]} timeline` }),
        readout([
          ['transport', TRANSPORT_LABEL[r.transport]],
          ['connections', r.connections],
          ['lostPackets', r.losses, r.losses > 0],
          ['stalledFiles', r.stalledCount, r.stalledCount > 1],
          ['pageComplete', `${r.pageComplete} ms`, r.pageComplete > r.rttMs],
        ]),
      );
    };
    controls.append(
      seg('Loss', [{ value: 0, label: '0%' }, { value: 2, label: '2%' }], 2, v => { opts.lossPct = v; draw(); }),
      seg('Transport', [{ value: 'h1', label: 'HTTP/1.1' }, { value: 'h2', label: 'HTTP/2' }, { value: 'h3', label: 'QUIC' }], 'h2', v => { opts.transport = v; draw(); }),
    );
    card.append(controls, view);
    draw();
    return card;
  },

  h1(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'HTTP/1.1 connection strategies' }), el('p', { class: 'caption', text: block.caption }));
    const opts = { connections: 1, keepAlive: true, pipelining: false, slowIndex: 1, assets: 6 };
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const draw = () => {
      const r = net.h1Timeline(opts);
      view.replaceChildren(
        timeline(r.streams, { maxMs: 1300, label: 'HTTP/1.1 timeline', rowLabel: s => `f${s.id} c${s.conn}` }),
        readout([
          ['connections', opts.pipelining ? 1 : opts.connections],
          ['keepAlive', opts.keepAlive],
          ['pipelining', opts.pipelining],
          ['heldByOrder', r.streams.filter(s => s.held).length, r.streams.some(s => s.held)],
          ['pageComplete', `${r.pageComplete} ms`, true],
        ]),
      );
    };
    controls.append(
      select('Connections', [1, 2, 6].map(v => ({ value: v, label: String(v) })), 1, v => { opts.connections = Number(v); draw(); }),
      seg('Keep-alive', [{ value: false, label: 'off' }, { value: true, label: 'on' }], true, v => { opts.keepAlive = v; draw(); }),
      seg('Pipelining', [{ value: false, label: 'off' }, { value: true, label: 'on' }], false, v => { opts.pipelining = v; draw(); }),
      seg('Slow file', [{ value: -1, label: 'none' }, { value: 1, label: 'file 2' }], 1, v => { opts.slowIndex = v; draw(); }),
    );
    card.append(controls, view);
    draw();
    return card;
  },

  frames(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'Frames on the wire' }), el('p', { class: 'caption', text: block.caption }));
    const streams = [
      { id: 1, bytes: [...'index.html'].map(c => c.charCodeAt(0)) },
      { id: 3, bytes: [...'app.js'].map(c => c.charCodeAt(0)) },
      { id: 5, bytes: [...'hero.png'].map(c => c.charCodeAt(0)) },
    ];
    let chunk = 4;
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const detail = el('p', { class: 'feedback', text: 'Tap a frame to decode its 9-byte header.' });
    const draw = () => {
      const frames = net.interleave(streams, chunk);
      const W = 360, H = 70;
      const s = diagram(W, H, 'interleaved frames');
      const w = Math.min(44, (W - 8) / frames.length);
      frames.forEach((f, i) => {
        const g = svg('g', { tabindex: '0', role: 'button', 'aria-label': `frame ${i + 1} stream ${f.streamId}` });
        g.append(svg('rect', { class: `frame s${f.streamId}`, x: 4 + i * w, y: 10, width: w - 3, height: 36, rx: 3 }));
        g.append(svg('text', { class: 'mono', x: 4 + i * w + (w - 3) / 2, y: 32, 'text-anchor': 'middle', text: `s${f.streamId}` }));
        g.append(svg('text', { class: 'mono muted', x: 4 + i * w + (w - 3) / 2, y: 62, 'text-anchor': 'middle', text: `${i + 1}` }));
        const show = () => {
          const bytes = net.encodeFrame(f);
          const hex = bytes.slice(0, 9).map(b => b.toString(16).padStart(2, '0')).join(' ');
          detail.textContent = `frame ${i + 1}: header ${hex} → length ${f.payload.length}, type DATA, stream ${f.streamId}, payload "${String.fromCharCode(...f.payload)}"`;
        };
        g.addEventListener('click', show);
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
        s.append(g);
      });
      const back = net.reassemble(frames.map(f => ({ ...f, type: net.FRAME_TYPES.DATA })));
      view.replaceChildren(s, readout([
        ['chunk', `${chunk} bytes`],
        ['frames', frames.length, true],
        ['stream1', String.fromCharCode(...back[1])],
        ['stream3', String.fromCharCode(...back[3])],
      ]));
    };
    controls.append(select('Chunk size', [2, 4, 8].map(v => ({ value: v, label: `${v} bytes` })), 4, v => { chunk = Number(v); draw(); }));
    card.append(controls, view, detail);
    draw();
    return card;
  },

  hpack(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'HPACK decode order' }), el('p', { class: 'caption', text: block.caption }));
    const enc = net.makeHpackTable();
    const blocks = [
      net.hpackEncode([[':method', 'GET'], [':path', '/'], ['cookie', 'id=7']], enc),
      net.hpackEncode([[':method', 'GET'], [':path', '/app.js'], ['cookie', 'id=7']], enc),
      net.hpackEncode([[':method', 'GET'], [':path', '/app.js'], ['cookie', 'id=7']], enc),
    ];
    const orders = { 'A, B, C': [0, 1, 2], 'B, A, C': [1, 0, 2], 'C, B, A': [2, 1, 0] };
    let order = 'A, B, C';
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const names = ['A', 'B', 'C'];
    const draw = () => {
      const results = net.hpackDecodeSequence(blocks, orders[order]);
      const t = el('table', { class: 'table' });
      t.append(el('tr', {}, [el('th', { text: 'block' }), el('th', { text: 'ops sent' }), el('th', { text: 'decoded' })]));
      for (const r of results) {
        const ops = blocks[r.block].map(o => o.kind === 'indexed' ? `#${o.index}` : `lit ${o.name}`).join(' ');
        const out = r.ok ? r.headers.map(h => h.join(':')).join(' ') : r.error;
        t.append(el('tr', {}, [el('td', { text: names[r.block] }), el('td', { class: 'mono', text: ops }), el('td', { class: r.ok ? 'ok' : 'bad', text: out })]));
      }
      const failed = results.filter(r => !r.ok).length;
      view.replaceChildren(t, readout([['order', order], ['failedBlocks', failed, failed > 0]]));
    };
    controls.append(select('Decode order', Object.keys(orders).map(k => ({ value: k, label: k })), order, v => { order = v; draw(); }));
    card.append(controls, view);
    draw();
    return card;
  },

  flow(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'Two windows, three streams' }), el('p', { class: 'caption', text: block.caption }));
    const KB = 1024;
    const opts = { connectionWindow: 32 * KB, streamWindow: 64 * KB, update: 'none' };
    const streams = [{ id: 1, bytes: 20 * KB }, { id: 3, bytes: 20 * KB }, { id: 5, bytes: 20 * KB }];
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const draw = () => {
      const updates = opts.update === 'conn' ? [{ streamId: null, increment: 64 * KB }]
        : opts.update === 'stream1' ? [{ streamId: 1, increment: 64 * KB }] : [];
      const r = net.flowControl({ connectionWindow: opts.connectionWindow, streamWindow: opts.streamWindow, streams, updates, chunk: 16 * KB });
      const W = 360, H = 118;
      const s = diagram(W, H, 'flow control windows');
      streams.forEach((st, i) => {
        const y = 10 + i * 26;
        const sent = r.sent[st.id], pct = sent / st.bytes;
        s.append(svg('text', { x: 4, y: y + 14, text: `stream ${st.id}` }));
        s.append(svg('rect', { class: 'win', x: 80, y: y + 2, width: 200, height: 16, rx: 2, fill: '#fff' }));
        s.append(svg('rect', { class: sent < st.bytes ? 'win empty' : 'win', x: 80, y: y + 2, width: Math.max(1, 200 * pct), height: 16, rx: 2 }));
        s.append(svg('text', { class: 'mono', x: 288, y: y + 14, text: `${Math.round(sent / KB)}/${st.bytes / KB} KB` }));
      });
      s.append(svg('text', { class: 'mono muted', x: 4, y: 104, text: `connection window ${opts.connectionWindow / KB} KB, stream window ${opts.streamWindow / KB} KB` }));
      const stalled = r.stalled.map(x => `s${x.id} (${x.reason})`).join(', ') || 'none';
      view.replaceChildren(s, readout([
        ['finished', r.done, !r.done],
        ['deadlock', r.deadlock, r.deadlock],
        ['stalled', stalled, r.stalled.length > 0],
      ]));
    };
    controls.append(
      select('Connection window', [16, 32, 64, 128].map(v => ({ value: v, label: `${v} KB` })), 32, v => { opts.connectionWindow = Number(v) * KB; draw(); }),
      select('Stream window', [8, 16, 64].map(v => ({ value: v, label: `${v} KB` })), 64, v => { opts.streamWindow = Number(v) * KB; draw(); }),
      select('WINDOW_UPDATE', [{ value: 'none', label: 'none' }, { value: 'conn', label: 'stream 0 +64 KB' }, { value: 'stream1', label: 'stream 1 +64 KB' }], 'none', v => { opts.update = v; draw(); }),
    );
    card.append(controls, view);
    draw();
    return card;
  },

  quicbuf(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'One buffer or three' }), el('p', { class: 'caption', text: block.caption }));
    const packets = Array.from({ length: 12 }, (_, i) => ({ pn: i + 1, streamId: (i % 3) + 1, bytes: new Array(100).fill(0) }));
    const lost = new Set([5]);
    const grid = el('div', { class: 'packet-grid', role: 'group', 'aria-label': 'packets' });
    const view = el('div');
    const draw = () => {
      const q = net.quicDeliver(packets, lost);
      const t = net.tcpDeliver(packets, lost);
      const tbl = el('table', { class: 'table' });
      tbl.append(el('tr', {}, [el('th', { text: 'stream' }), el('th', { text: 'TCP readable' }), el('th', { text: 'QUIC readable' })]));
      for (const id of [1, 2, 3]) {
        const tr = el('tr');
        tr.append(el('td', { text: `stream ${id}` }));
        tr.append(el('td', { class: t[id].waiting ? 'bad' : 'ok', text: `${t[id].readable} B, done ${t[id].done} ms` }));
        tr.append(el('td', { class: q[id].waiting ? 'bad' : 'ok', text: `${q[id].readable} B, done ${q[id].done} ms` }));
        tbl.append(tr);
      }
      const mask = 0x3a7c;
      const pn = lost.size ? Math.min(...lost) : 1;
      view.replaceChildren(tbl, readout([
        ['lostPackets', [...lost].sort((a, b) => a - b).join(',') || 'none', lost.size > 0],
        ['tcpStreamsWaiting', [1, 2, 3].filter(id => t[id].waiting).length, true],
        ['quicStreamsWaiting', [1, 2, 3].filter(id => q[id].waiting).length, true],
        ['pn', pn], ['onWire', '0x' + net.protectPacketNumber(pn, mask).toString(16)],
      ]));
    };
    packets.forEach(p => {
      const b = el('button', { type: 'button', 'aria-pressed': String(lost.has(p.pn)), text: `${p.pn}·s${p.streamId}` });
      b.addEventListener('click', () => {
        if (lost.has(p.pn)) lost.delete(p.pn); else lost.add(p.pn);
        b.setAttribute('aria-pressed', String(lost.has(p.pn)));
        draw();
      });
      grid.append(b);
    });
    card.append(grid, view);
    draw();
    return card;
  },

  handshake(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'Round trips before the first request' }), el('p', { class: 'caption', text: block.caption }));
    const opts = { stack: 'tcp+tls13', resumed: false, method: 'GET' };
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const draw = () => {
      const rtts = net.handshakeRtts(opts);
      const W = 360, rowH = 34, H = 30 + (rtts + 1) * rowH;
      const s = diagram(W, H, 'handshake ladder');
      s.append(svg('text', { x: 20, y: 16, text: 'client' }), svg('text', { x: 300, y: 16, text: 'server' }));
      const steps = opts.stack === 'quic'
        ? (opts.resumed ? [] : ['Initial + TLS hello', 'Handshake + TLS keys'])
        : (opts.resumed ? ['TCP SYN', 'SYN-ACK'] : ['TCP SYN', 'SYN-ACK', 'TLS hello', 'TLS keys']);
      let y = 40;
      steps.forEach((label) => {
        s.append(svg('line', { class: 'ladder', x1: 60, x2: 300, y1: y, y2: y }));
        s.append(svg('text', { class: 'mono', x: 180, y: y - 4, 'text-anchor': 'middle', text: label }));
        y += rowH / 2 + 2;
      });
      s.append(svg('line', { class: 'ladder', x1: 60, x2: 300, y1: y + 6, y2: y + 6 }));
      s.append(svg('text', { class: 'mono', x: 180, y: y + 2, 'text-anchor': 'middle', text: `${opts.method} request (${rtts === 0 ? '0-RTT' : '1-RTT'} keys)` }));
      const guard = net.zeroRttGuard({ zeroRtt: rtts === 0, method: opts.method, path: '/pay' });
      view.replaceChildren(s, readout([
        ['rttsBeforeRequest', rtts, true],
        ['requestLeavesAt', `${rtts * 100} ms`, true],
        ['serverAccepts', guard.accepted, !guard.accepted],
        ['why', guard.reason],
      ]));
    };
    controls.append(
      seg('Stack', [{ value: 'tcp+tls13', label: 'TCP + TLS 1.3' }, { value: 'quic', label: 'QUIC' }], 'tcp+tls13', v => { opts.stack = v; draw(); }),
      seg('Saved key', [{ value: false, label: 'no' }, { value: true, label: 'yes' }], false, v => { opts.resumed = v; draw(); }),
      select('Request', ['GET', 'HEAD', 'POST', 'DELETE'].map(m => ({ value: m, label: m })), 'GET', v => { opts.method = v; draw(); }),
    );
    card.append(controls, view);
    draw();
    return card;
  },

  capstone(block) {
    const card = el('section', { class: 'card', id: block.id });
    card.append(el('h3', { text: 'Wi-Fi to cell, with loss' }), el('p', { class: 'caption', text: block.caption }));
    const opts = { lossPct: 2, switchAtMs: 50 };
    const controls = el('div', { class: 'controls' });
    const view = el('div');
    const draw = () => {
      const r = net.capstone(opts);
      const parts = [];
      for (const t of ['h1', 'h2', 'h3']) {
        parts.push(el('p', { class: 'note', text: `${TRANSPORT_LABEL[t]}: ${r[t].migration.survives ? 'connection survives, path validated' : 'connection reset, new handshake, files restart'}` }));
        parts.push(timeline(r[t].streams, { maxMs: 900, label: `${TRANSPORT_LABEL[t]} after switch` }));
      }
      parts.push(readout([
        ['h1PageComplete', `${r.h1.pageComplete} ms`, true],
        ['h2PageComplete', `${r.h2.pageComplete} ms`, true],
        ['h3PageComplete', `${r.h3.pageComplete} ms`, true],
        ['h3ConnectionId', r.h3.migration.connectionId],
      ]));
      view.replaceChildren(...parts);
    };
    controls.append(
      seg('Loss', [{ value: 0, label: '0%' }, { value: 2, label: '2%' }], 2, v => { opts.lossPct = v; draw(); }),
      select('Switch at', [0, 50, 150].map(v => ({ value: v, label: `${v} ms` })), 50, v => { opts.switchAtMs = Number(v); draw(); }),
    );
    card.append(controls, view);
    draw();
    return card;
  },
};

// ---------- blocks & helpers ----------
function choiceBlock(block, kind) {
  const card = el('section', { class: 'card', id: block.id });
  card.append(el('h3', { text: kind === 'predict' ? 'Concept Check' : 'Apply It to a New Case' }), el('p', { text: block.question }));
  const choices = el('div', { class: 'choices' });
  const fb = el('p', { class: 'feedback', hidden: '' });
  const buttons = block.options.map((o) => el('button', { type: 'button', class: 'choice', text: o }));
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    buttons.forEach((x, j) => { x.classList.toggle('right', j === block.answer); x.classList.toggle('wrong', j === i && i !== block.answer); x.disabled = true; });
    const good = i === block.answer;
    fb.className = 'feedback ' + (good ? 'good' : 'miss');
    fb.textContent = (good ? 'Yes. ' : `You chose "${block.options[i]}". `) + (block.reveal || block.explain);
    fb.removeAttribute('hidden');
  }));
  choices.append(...buttons);
  card.append(choices, fb);
  return card;
}

function renderBlock(block) {
  switch (block.kind) {
    case 'p': return el('p', { text: block.text });
    case 'define': {
      const p = el('p', { class: 'define' });
      const idx = block.text.indexOf(block.term);
      if (idx < 0) { p.textContent = block.text; return p; }
      p.append(block.text.slice(0, idx), el('dfn', { text: block.term }), block.text.slice(idx + block.term.length));
      return p;
    }
    case 'code': {
      const f = el('figure', { class: 'code' });
      if (block.caption) f.append(el('figcaption', { class: 'caption', text: block.caption }));
      f.append(el('pre', {}, [el('code', { text: block.lines.join('\n') })]));
      return f;
    }
    case 'predict': return choiceBlock(block, 'predict');
    case 'transfer': return choiceBlock(block, 'transfer');
    case 'sim': return sims[block.sim](block);
    default: return el('p', { text: '' });
  }
}

function step(label, ...children) {
  return el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]);
}

function renderStartHere() {
  clearStages();
  state.lesson = -1;
  const main = document.getElementById('lesson');

  // Part 1: Why Web Transport Changed
  const p1Svg = svg('svg', { viewBox: '0 0 640 140', role: 'img', 'aria-label': 'Single TCP pipe vs QUIC independent lanes' }, [
    svg('rect', { x: 16, y: 16, width: 292, height: 108, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c', 'stroke-width': 2 }),
    svg('text', { x: 30, y: 42, class: 'lbl bad', text: 'HTTP/2 over TCP: 1 Shared Line' }),
    svg('text', { x: 30, y: 68, class: 'lbl mono', text: '6 files share 1 strict byte queue' }),
    svg('text', { x: 30, y: 92, class: 'lbl muted', text: '1 dropped packet freezes ALL 6 files' }),
    svg('text', { x: 30, y: 112, class: 'lbl bad', text: 'Stuck waiting on spotty Wi-Fi' }),

    svg('rect', { x: 332, y: 16, width: 292, height: 108, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 346, y: 42, class: 'lbl ok', text: 'HTTP/3 over QUIC: Independent Lanes' }),
    svg('text', { x: 346, y: 68, class: 'lbl mono', text: '6 files ride UDP in separate lanes' }),
    svg('text', { x: 346, y: 92, class: 'lbl muted', text: '1 dropped packet pauses only 1 file' }),
    svg('text', { x: 346, y: 112, class: 'lbl ok', text: '5 files finish right on time!' }),
  ]);

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · The Real-World Problem' }),
    el('h3', { text: 'Why Google, Cloudflare & Modern Browsers Rebuilt Web Transport on UDP' }),
    el('p', {}, rich(['When you tap a link on your phone, the browser downloads ', ['strong', '50+ small files'], ' (HTML, stylesheets, scripts, icons, and photos) to draw one webpage.'])),
    el('p', {}, rich(['For decades, web traffic rode on ', ['strong', 'TCP'], ', which delivers every byte in strict single-file order. When HTTP/2 combined all files onto one TCP connection, losing just ', ['strong', 'one Wi-Fi packet'], ' stalled the entire webpage—even files whose bytes arrived safely. So engineers built ', ['strong', 'QUIC (HTTP/3)'], ' on top of UDP to give each file its own lane.'])),
    p1Svg,
    stageBlock('Try it in 3D: six files share one ordered TCP pipe, and packet #12 is lost. Switch to QUIC to give each file its own lane.'),
  ]);

  // Part 2: Interactive 4-Stage Evolution
  let stageIdx = 0;
  const stageSvg = svg('svg', { viewBox: '0 0 640 170', role: 'img', 'aria-label': 'Interactive 4-stage web transport evolution' });
  const stageCaption = el('div', { class: 'stage-caption' });

  const drawStage = () => {
    const st = startHere.stages[stageIdx];
    stageSvg.replaceChildren(
      svg('rect', { x: 20, y: 44, width: 124, height: 68, rx: 6, fill: '#fff', stroke: '#1d1a16', 'stroke-width': 2 }),
      svg('text', { x: 82, y: 74, 'text-anchor': 'middle', class: 'lbl', text: 'Your Browser' }),
      svg('text', { x: 82, y: 96, 'text-anchor': 'middle', class: 'lbl muted', text: 'wants 6 files' }),
      svg('rect', { x: 496, y: 44, width: 124, height: 68, rx: 6, fill: '#fff', stroke: '#1d1a16', 'stroke-width': 2 }),
      svg('text', { x: 558, y: 74, 'text-anchor': 'middle', class: 'lbl', text: 'Web Server' }),
      svg('text', { x: 558, y: 96, 'text-anchor': 'middle', class: 'lbl muted', text: '100 ms away' }),
    );
    if (stageIdx === 0) {
      for (let k = 0; k < 6; k++) {
        const y = 46 + k * 12;
        stageSvg.append(svg('line', { x1: 144, y1: y, x2: 496, y2: y, stroke: '#1f4e79', 'stroke-width': 2 }));
      }
      stageSvg.append(svg('text', { x: 320, y: 146, 'text-anchor': 'middle', class: 'lbl cobalt', text: '6 separate TCP connections (6 handshakes)' }));
    } else if (stageIdx === 1) {
      stageSvg.append(
        svg('line', { x1: 144, y1: 78, x2: 496, y2: 78, stroke: '#1a6b2f', 'stroke-width': 8 }),
        svg('text', { x: 320, y: 146, 'text-anchor': 'middle', class: 'lbl ok', text: '1 shared TCP connection (HTTP/2 multiplexing)' }),
      );
    } else if (stageIdx === 2) {
      stageSvg.append(
        svg('line', { x1: 144, y1: 78, x2: 310, y2: 78, stroke: '#8a1c1c', 'stroke-width': 8 }),
        svg('line', { x1: 330, y1: 78, x2: 496, y2: 78, stroke: '#d9d3c7', 'stroke-width': 8, 'stroke-dasharray': '8 4' }),
        svg('rect', { x: 266, y: 46, width: 108, height: 34, rx: 4, fill: '#fdf2f2', stroke: '#8a1c1c' }),
        svg('text', { x: 320, y: 68, 'text-anchor': 'middle', class: 'lbl bad', text: '1 LOST PKT' }),
        svg('text', { x: 320, y: 146, 'text-anchor': 'middle', class: 'lbl bad', text: 'ALL 6 files stall behind 1 gap (Head-of-Line Blocking)' }),
      );
    } else {
      for (let k = 0; k < 6; k++) {
        const y = 46 + k * 12;
        const bad = k === 2;
        stageSvg.append(svg('line', { x1: 144, y1: y, x2: 496, y2: y, stroke: bad ? '#8a1c1c' : '#1a6b2f', 'stroke-width': 2.5, ...(bad ? { 'stroke-dasharray': '5 4' } : {}) }));
      }
      stageSvg.append(svg('text', { x: 320, y: 146, 'text-anchor': 'middle', class: 'lbl ok', text: 'QUIC over UDP: only lane 3 pauses; 5 lanes finish at 100 ms!' }));
    }
    stageCaption.replaceChildren(el('strong', { text: `${st.title}: ` }), document.createTextNode(`${st.body} (${st.badge})`));
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · From HTTP/1.1 to HTTP/3' }),
    el('h3', { text: 'Click Each Step of How Web Transport Evolved' }),
    el('div', { class: 'controls' }, [
      seg('Protocol Stage', startHere.stages.map((s, idx) => ({ value: idx, label: s.label })), stageIdx, (v) => { stageIdx = v; drawStage(); }),
    ]),
    stageSvg,
    stageCaption,
  ]);
  drawStage();

  // Part 3: Interactive 6-File Conveyor Belt vs. 6 Independent Lanes Visualizer
  let proto = 'h2';
  let droppedFile = 2; // 0 = none, 1..6 = file #
  const laneSvg = svg('svg', { viewBox: '0 0 640 185', role: 'img', 'aria-label': 'Interactive 6-file packet drop comparison' });
  const laneVerdict = el('div', { class: 'verdict-box' });

  const drawLanes = () => {
    laneSvg.replaceChildren();
    let lateCount = 0;
    for (let f = 1; f <= 6; f++) {
      const y = 16 + (f - 1) * 26;
      const isLost = droppedFile === f;
      const isStalled = droppedFile > 0 && (proto === 'h2' || isLost);
      if (isStalled) lateCount++;
      const w = isStalled ? 420 : 120;
      const fill = isLost ? '#cf7a7a' : isStalled ? '#e0b4b4' : '#7aa6cf';
      laneSvg.append(
        svg('text', { x: 18, y: y + 14, class: 'lbl mono', text: `File ${f}` }),
        svg('rect', { x: 86, y, width: w, height: 18, rx: 3, fill, stroke: isStalled ? '#8a1c1c' : '#1f4e79' }),
        svg('text', { x: 86 + w + 8, y: y + 14, class: isStalled ? 'lbl bad' : 'lbl ok', text: isStalled ? '400 ms (stalled)' : '100 ms (done)' }),
      );
    }
    const ok = lateCount <= 1;
    laneVerdict.className = 'verdict-box ' + (ok ? 'safe' : 'danger');
    if (droppedFile === 0) {
      laneVerdict.replaceChildren(el('strong', { text: '0% PACKET LOSS (100 ms): ' }), document.createTextNode('When zero packets drop, HTTP/2 and HTTP/3 both finish all 6 files in 100 ms.'));
    } else if (proto === 'h2') {
      laneVerdict.replaceChildren(el('strong', { text: 'HTTP/2 STALL (6 of 6 late): ' }), document.createTextNode(`Only File ${droppedFile} lost a packet, yet TCP’s single ordered pipe holds Files 1–6 hostage until 400 ms.`));
    } else {
      laneVerdict.replaceChildren(el('strong', { text: 'QUIC ISOLATED (only 1 of 6 late): ' }), document.createTextNode(`Only File ${droppedFile} waits for retransmission at 400 ms; the other 5 independent lanes finish on time at 100 ms.`));
    }
  };

  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Interactive Conveyor Belt vs. Independent Lanes' }),
    el('h3', { text: 'Drop One Packet and Watch HTTP/2 vs. QUIC React' }),
    el('div', { class: 'controls' }, [
      seg('Transport', [{ value: 'h2', label: 'HTTP/2 (1 Shared Pipe)' }, { value: 'h3', label: 'HTTP/3 QUIC (6 Lanes)' }], proto, (v) => { proto = v; drawLanes(); }),
      seg('Dropped Packet', [{ value: 0, label: 'None' }, ...[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `File ${n}` }))], droppedFile, (v) => { droppedFile = v; drawLanes(); }),
    ]),
    laneSvg,
    laneVerdict,
  ]);
  drawLanes();

  // Part 4: Zero-Jargon Field Guide
  const part4 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 4 · Four Terms You Will Use Throughout the Course' }),
    el('h3', { text: 'Zero-Jargon Field Guide' }),
    el('div', { class: 'primer-grid' }, startHere.glossary.map((g) =>
      el('div', { class: `primer-card ${g.tone}` }, [el('strong', { text: g.title }), el('p', { text: g.body })]),
    )),
  ]);

  // Part 5: 3-Act Roadmap + Start CTA
  const ctaBtn = el('button', { type: 'button', class: 'cta-btn', text: 'Start Lesson 1: Why Multiplexing Stalls Six Streams →' });
  ctaBtn.addEventListener('click', () => { renderLesson(0); document.getElementById('lesson').focus?.(); });
  const part5 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Your 8-Lesson Roadmap' }),
    el('h3', { text: 'What You Will Test Across Three Acts' }),
    el('div', { class: 'primer-grid three' }, startHere.acts.map((a) =>
      el('div', { class: 'primer-card info' }, [el('strong', { text: a.kicker }), el('p', {}, [el('b', { text: a.title })]), el('p', { text: a.desc })]),
    )),
    el('div', { class: 'cta-row' }, [ctaBtn]),
  ]);

  main.replaceChildren(
    el('span', { class: 'act-kicker', text: 'Start Here · 3-Minute Visual Primer' }),
    el('h2', { text: startHere.title }),
    el('p', { class: 'lesson-subtitle', text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
    part5,
  );
  updateNavUI(-1);
  if (location.hash !== '#start-here') history.replaceState(null, '', '#start-here');
}

function updateNavUI(idx) {
  document.querySelectorAll('#lesson-list button').forEach((b) => {
    b.setAttribute('aria-current', String(Number(b.dataset.i) === idx));
  });
  document.getElementById('prev').disabled = idx === -1;
  document.getElementById('next').disabled = idx === lessons.length - 1;
  document.getElementById('pager-label').textContent = idx === -1 ? 'Start Here · Visual Primer' : `Lesson ${idx + 1} of ${lessons.length}`;
}

function renderLesson(i) {
  clearStages();
  state.lesson = i;
  if (i === -1) { renderStartHere(); window.scrollTo(0, 0); return; }

  const L = lessons[i];
  const main = document.getElementById('lesson');

  const introBlocks = L.blocks.filter((b) => b.kind === 'p' || b.kind === 'define').map(renderBlock);
  const teachParas = L.teach.map((parts) => el('p', {}, rich(parts)));

  const workedCard = el('div', { class: 'worked-card' }, [
    workedDiagram(L.id),
    el('div', { class: 'worked-title', text: L.worked.title }),
    el('ol', { class: 'worked-steps' }, L.worked.steps.map((s) => el('li', { text: s }))),
    el('div', { class: 'worked-result' }, [el('strong', { text: 'Result: ' }), document.createTextNode(L.worked.result)]),
  ]);

  const tryBox = el('div', { class: 'try-box' }, [
    el('h3', { text: 'Try This 20-Second Experiment' }),
    el('ol', { class: 'try-steps' }, L.labSteps.map((s) => el('li', { text: s }))),
  ]);

  const simBlock = L.blocks.find((b) => b.kind === 'sim');
  const predictBlock = L.blocks.find((b) => b.kind === 'predict');
  const codeBlock = L.blocks.find((b) => b.kind === 'code');
  const transferBlock = L.blocks.find((b) => b.kind === 'transfer');

  const codeWalk = el('ul', { class: 'code-walkthrough' }, L.codeWalkthrough.map((w) =>
    el('li', {}, [el('code', { text: w.line }), document.createTextNode(` — ${w.note}`)]),
  ));

  const takeawayBox = el('div', { class: 'takeaway-box' }, [
    el('h3', { text: 'Key Takeaway & Next Up' }),
    el('p', { text: L.takeaway.summary }),
    el('p', {}, [el('strong', { text: 'Next: ' }), document.createTextNode(L.takeaway.next)]),
  ]);

  main.replaceChildren(
    el('span', { class: 'act-kicker', text: L.act }),
    el('h2', { text: `${i + 1}. ${L.title}` }),
    el('p', { class: 'lesson-subtitle', text: L.subtitle }),
    step('1 · The Big Idea', ...teachParas, ...introBlocks),
    step('2 · Worked Step-by-Step Example', workedCard),
    step('3 · Hands-On Lab: See It Live', tryBox, renderBlock(simBlock),
      ...(STAGE_LESSONS.has(L.id) ? [stageBlock('The same page load in 3D. Each colour is one file. Switch the transport and the loss, then drag to turn the view.', { proto: L.id === 'hol' ? 'h2' : 'h3' })] : [])),
    step('4 · Concept Check', renderBlock(predictBlock)),
    step('5 · How It Looks in Code', renderBlock(codeBlock), codeWalk),
    step('6 · Apply It to a New Case', renderBlock(transferBlock), takeawayBox),
  );

  updateNavUI(i);
  if (location.hash !== `#${i + 1}`) history.replaceState(null, '', `#${i + 1}`);
  window.scrollTo(0, 0);
}

function init() {
  const list = document.getElementById('lesson-list');
  const startBtn = el('button', { type: 'button', 'data-i': '-1', text: startHere.navLabel });
  startBtn.addEventListener('click', () => { renderLesson(-1); document.getElementById('lesson').focus?.(); });
  list.append(el('li', {}, [startBtn]));

  lessons.forEach((L, i) => {
    const b = el('button', { type: 'button', 'data-i': String(i), text: L.navLabel, 'aria-label': `Lesson ${i + 1}: ${L.title}` });
    b.addEventListener('click', () => { renderLesson(i); document.getElementById('lesson').focus?.(); });
    list.append(el('li', {}, [b]));
  });
  document.getElementById('prev').addEventListener('click', () => renderLesson(Math.max(-1, state.lesson - 1)));
  document.getElementById('next').addEventListener('click', () => renderLesson(Math.min(lessons.length - 1, state.lesson + 1)));
  const start = Number(location.hash.slice(1)) - 1;
  renderLesson(Number.isInteger(start) && start >= 0 && start < lessons.length ? start : -1);
}
// Keep earlier bookmarks to the primer and chapters. New visits start in the Studio.
if (!location.hash || /^#part-[1-5]$/.test(location.hash)) {
  location.replace('studio/index.html' + location.hash);
} else {
  document.getElementById('studio-entry').hidden = true;
  document.getElementById('chapters').hidden = false;
  init();
}
