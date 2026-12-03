// course.js — renders lessons.js into the page. No inline styles,
// no inline handlers: every listener is attached here.
import { lessons } from './lessons.js';
import * as net from './net-transport.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const state = { lesson: 0 };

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
  const s = svg('svg', { class: 'diagram', viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': label });
  return s;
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
      const defs = svg('defs');
      const marker = svg('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' });
      marker.append(svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#1f4e79' }));
      defs.append(marker); s.append(defs);
      s.append(svg('text', { x: 20, y: 16, text: 'client' }), svg('text', { x: 300, y: 16, text: 'server' }));
      const steps = opts.stack === 'quic'
        ? (opts.resumed ? [] : ['Initial + TLS hello', 'Handshake + TLS keys'])
        : (opts.resumed ? ['TCP SYN', 'SYN-ACK'] : ['TCP SYN', 'SYN-ACK', 'TLS hello', 'TLS keys']);
      let y = 40;
      steps.forEach((label, i) => {
        const toServer = i % 2 === 0;
        s.append(svg('line', { class: 'ladder', x1: toServer ? 60 : 300, x2: toServer ? 300 : 60, y1: y, y2: y }));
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

// ---------- blocks ----------
function choiceBlock(block, kind) {
  const card = el('section', { class: 'card', id: block.id });
  card.append(el('h3', { text: kind === 'predict' ? 'Predict first' : 'Transfer check' }), el('p', { text: block.question }));
  const choices = el('div', { class: 'choices' });
  const fb = el('p', { class: 'feedback', hidden: '' });
  const buttons = block.options.map((o, i) => el('button', { type: 'button', class: 'choice', text: o }));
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

function renderLesson(i) {
  state.lesson = i;
  const L = lessons[i];
  const main = document.getElementById('lesson');
  main.replaceChildren(el('h2', { text: `${i + 1}. ${L.title}` }), ...L.blocks.map(renderBlock));
  document.querySelectorAll('#lesson-list button').forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
  document.getElementById('prev').disabled = i === 0;
  document.getElementById('next').disabled = i === lessons.length - 1;
  document.getElementById('pager-label').textContent = `Lesson ${i + 1} of ${lessons.length}`;
  if (location.hash !== `#${i + 1}`) history.replaceState(null, '', `#${i + 1}`);
}

function init() {
  const list = document.getElementById('lesson-list');
  lessons.forEach((L, i) => {
    const b = el('button', { type: 'button', text: String(i + 1), 'aria-label': `Lesson ${i + 1}: ${L.title}` });
    b.addEventListener('click', () => { renderLesson(i); document.getElementById('lesson').focus?.(); });
    list.append(el('li', {}, [b]));
  });
  document.getElementById('prev').addEventListener('click', () => renderLesson(Math.max(0, state.lesson - 1)));
  document.getElementById('next').addEventListener('click', () => renderLesson(Math.min(lessons.length - 1, state.lesson + 1)));
  const start = Number(location.hash.slice(1)) - 1;
  renderLesson(start >= 0 && start < lessons.length ? start : 0);
}
init();
