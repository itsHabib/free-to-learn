// Generated practice reader. Rebuild from the authoring spec.
(() => {
'use strict';
function readerCodec() {
  const encoder = new TextEncoder();
  const sha = async parts => new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(parts))));
  const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  const choiceHash = async (salt, id, option) => hex(await sha(['choice', salt, id, option]));

  async function transform(bytes, salt, id, option) {
    const seed = hex(await sha(['feedback', salt, id, option]));
    const blocks = Array.from({ length: Math.ceil(bytes.length / 32) }, (_, i) => sha([seed, i]));
    const stream = await Promise.all(blocks);
    return bytes.map((b, i) => b ^ stream[Math.floor(i / 32)][i % 32]);
  }

  async function open(item, option) {
    const { id, salt, commitment, boxes } = item;
    if (!Number.isInteger(option) || option < 0 || option >= boxes.length) throw Error('Select an option first.');
    const encoded = Uint8Array.from(atob(boxes[option]), c => c.charCodeAt(0));
    const bytes = await transform(encoded, salt, id, option);
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const matches = commitment === await choiceHash(salt, id, option);
    if (!Number.isInteger(data.pick) || data.pick < 0 || data.pick >= boxes.length
      || typeof data.reason !== 'string' || typeof data.rule !== 'string'
      || matches !== (data.pick === option)) throw Error('The feedback does not match this question.');
    return { ...data, matches };
  }
  return { choiceHash, transform, open };
}

function historyFor(course, storage) {
  const prefix = 'ftl.practice.v1.' + course + '.';

  function append(event) {
    const store = storage();
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    const key = prefix + id;
    const row = { ...event, id, at: new Date().toISOString() };
    const json = JSON.stringify(row);
    if (store.getItem(key) !== null) throw Error('An attempt id was already in use. Try again.');
    store.setItem(key, json);
    if (store.getItem(key) !== json) throw Error('The browser could not verify the save.');
    return row;
  }

  function read() {
    const store = storage(), entries = [], unreadable = [];
    for (let i = 0; i < store.length; ++i) {
      const key = store.key(i);
      if (!key?.startsWith(prefix)) continue;
      const text = store.getItem(key);
      try {
        const row = JSON.parse(text);
        if (prefix + row.id !== key || !['response', 'result'].includes(row.type)
          || typeof row.at !== 'string') throw Error('Unexpected practice record');
        entries.push(row);
      } catch (error) {
        unreadable.push({ key, text, error: error.message });
      }
    }
    entries.sort((a, b) => a.at.localeCompare(b.at) || a.order - b.order);
    return { course, entries, unreadable };
  }

  function begin(snapshot) {
    const saved = read();
    if (saved.unreadable.length) throw Error('An earlier record is unreadable. Export your history to keep the original data.');
    // Another tab may have saved an answer since this page was opened.
    const attempts = saved.entries.filter(r => r.type === 'response' && r.chapter === snapshot.chapter
      && r.item === snapshot.item && r.version === snapshot.version);
    const graded = new Set(saved.entries.filter(r => r.type === 'result' && typeof r.matches === 'boolean')
      .map(r => r.response));
    const afterFeedback = attempts.some(a => graded.has(a.id));
    const response = append({ ...snapshot, afterFeedback, type: 'response', order: saved.entries.length });
    return { response, attempts: [...attempts, response] };
  }

  function finish(response, result) {
    return append({ ...result, type: 'result', response: response.id, order: response.order + 1 });
  }

  return { begin, finish, read };
}

function checkedResult(raw) {
  const text = v => typeof v === 'string' && v.length > 0 && v.length <= 64;
  const number = v => Number.isFinite(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER;
  const scalar = v => text(v) || number(v) || typeof v === 'boolean';
  if (scalar(raw)) return raw;

  function invalid() {
    throw Error('Please return a short string, a number, true or false, or a value with a bounded state snapshot.');
  }
  let entries = 0;
  function field(object, key) {
    if (++entries > 512) throw Error('Keep the snapshot within 512 fields and array entries.');
    const d = Object.getOwnPropertyDescriptor(object, key);
    if (!d?.enumerable || !Object.hasOwn(d, 'value')) invalid();
    return d.value;
  }

  // Authored examples may come from a separate Node VM realm. Its native
  // Object and Array prototypes have different identities from ours.
  function plain(value, type) {
    if (!value || typeof value !== 'object' || Array.isArray(value) !== (type === Array)) invalid();
    const proto = Object.getPrototypeOf(value);
    if (proto === type.prototype || (type === Object && proto === null)) return;
    const ctor = proto && Object.getOwnPropertyDescriptor(proto, 'constructor')?.value;
    if (typeof ctor !== 'function' || Object.getOwnPropertyDescriptor(ctor, 'prototype')?.value !== proto
      || Function.prototype.toString.call(ctor) !== Function.prototype.toString.call(type)) invalid();
  }

  const record = (shape, required = Object.keys(shape)) => object => {
    plain(object, Object);
    const keys = Reflect.ownKeys(object);
    if (keys.length > Object.keys(shape).length || required.some(k => !keys.includes(k))) invalid();
    const copy = {};
    for (const key of keys) {
      if (!Object.hasOwn(shape, key)) invalid();
      copy[key] = shape[key](field(object, key));
    }
    return copy;
  };

  const list = (max, check) => array => {
    plain(array, Array);
    const n = Object.getOwnPropertyDescriptor(array, 'length').value;
    if (n > max || Reflect.ownKeys(array).length !== n + 1) invalid();
    return Array.from({ length: n }, (_, i) => check(field(array, i)));
  };

  const requireValue = predicate => value => predicate(value) ? value : invalid();
  const word = requireValue(text), numeric = requireValue(number), integer = requireValue(Number.isSafeInteger);
  const flag = requireValue(v => typeof v === 'boolean');
  const state = record({
    bytes: list(256, requireValue(v => Number.isInteger(v) && v >= 0 && v <= 255)),
    offset: integer, carry: requireValue(v => v === 0 || v === 1),
    spans: list(16, record({ start: integer, end: integer, label: word, kind: word })),
    nodes: list(32, record({ id: word, label: word, status: word }, ['id', 'status'])),
    edges: list(64, record({ from: word, to: word, broken: flag }, ['from', 'to'])),
    frames: list(32, record({
      tick: integer, value: requireValue(scalar), checkpoint: flag, page: integer, copied: flag, watch: flag,
    }, ['tick', 'value'])),
    cursor: integer, direction: word, capacity: integer, unit: requireValue(v => v === 'entry' || v === 'tick'),
    points: list(96, record({
      x: numeric, y: numeric, comparison: numeric, role: requireValue(v => v === 'sample' || v === 'boundary'),
    }, ['x', 'y'])),
    secant: list(2, integer), tangent: record({ at: integer, slope: numeric }), slices: flag,
    xLabel: word, yLabel: word,
    cells: list(5, record({ label: word, value: word, tone: word })),
  }, []);
  const result = record({ value: requireValue(scalar), state })(raw);
  if (!['bytes', 'nodes', 'edges', 'frames', 'points', 'cells'].some(key => result.state[key]?.length)) invalid();

  // Count UTF-8 bytes of the actual JSON, including escapes. A lone surrogate
  // is already escaped by JSON.stringify before URI encoding.
  const encoded = encodeURIComponent(JSON.stringify(result)).replace(/%../g, '.');
  if (encoded.length > 16384) throw Error('Keep the snapshot within 16 KiB.');
  return result;
}

function lessonScript(source, worker = false) {
  if (typeof source !== 'string' || source.length > 65536 || new TextEncoder().encode(source).length > 65536) {
    throw Error('Keep the complete program within 64 KiB.');
  }
  if (/\bimport\s*[(\/]/u.test(source)) throw Error('Use only the code in this lesson. Module loading is disabled.');

  function drive(check, lesson, worker) {
    if (!worker) globalThis.self = globalThis;
    const send = worker ? self.postMessage.bind(self) : null;
    const stringify = JSON.stringify;
    const descriptor = Object.getOwnPropertyDescriptor;
    // Keep calculation and plain data APIs. Remove configurable platform
    // capabilities (including inherited ones) rather than assuming a fixed
    // list of browser channels. The page CSP applies to this Blob as well.
    const available = new Set((
      'globalThis self lesson structuredClone TextEncoder TextDecoder atob btoa ' +
      'Object Array Function Boolean Number BigInt String Symbol Math JSON Date RegExp ' +
      'Map Set WeakMap WeakSet Proxy Reflect Promise ArrayBuffer DataView Intl Iterator ' +
      'Error TypeError RangeError EvalError ReferenceError SyntaxError URIError AggregateError ' +
      'isNaN isFinite parseInt parseFloat encodeURI decodeURI encodeURIComponent decodeURIComponent ' +
      'undefined Infinity NaN'
    ).split(' '));
    for (let target = self; Object.getPrototypeOf(target); target = Object.getPrototypeOf(target)) {
      for (const key of Object.getOwnPropertyNames(target)) {
        if (available.has(key) || /^(?:Uint|Int|Float|BigInt|BigUint)(?:8|16|32|64)(?:Clamped)?Array$/.test(key)) continue;
        if (!descriptor(target, key)?.configurable) continue;
        Object.defineProperty(target, key, { value: undefined, writable: false, configurable: false });
      }
    }
    for (const key of ['Object', 'Array', 'Function', 'String', 'Number', 'RegExp', 'JSON', 'Reflect', 'Math', 'encodeURIComponent']) {
      const intrinsic = globalThis[key];
      if (intrinsic.prototype) Object.freeze(intrinsic.prototype);
      Object.freeze(intrinsic);
      Object.defineProperty(globalThis, key, { value: intrinsic, writable: false, configurable: false });
    }

    if (!worker) return stringify(check(lesson()));
    try {
      const data = stringify(check(lesson()));
      if (typeof data !== 'string' || data.length > 16384) throw Error('The result exceeds 16 KiB.');
      send('=' + data);
    } catch (error) {
      const reason = error && descriptor(error, 'message')?.value;
      send('!' + (typeof reason === 'string' ? reason.slice(0, 200) : 'The worker could not run the code.'));
    }
  }

  return '"use strict";\n(' + drive + ')(' + checkedResult + ', lesson, ' + worker + ');\n'
    + 'function lesson() {\n' + source + '\n}\n';
}

function runner() {
  let cancel;
  function run(source, { program = false } = {}) {
    cancel?.();
    const script = lessonScript(source, true);
    const lines = program ? [] : source.split(/\r\n?|\n|\u2028|\u2029/u);
    if (lines.length > 6 || lines.some(line => !line.trim() || line.length > 72)) {
      throw Error('Keep one to six lines, each with 1–72 characters.');
    }
    return new Promise((resolve, reject) => {
      // Run the driver before any submitted statement can execute. The
      // submitted code is part of a worker script, never a page script.
      const blob = new Blob([script], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const now = () => globalThis.performance?.now() ?? Date.now();
      const deadline = now() + 250;
      const timeout = () => Error('Each run has up to 250 ms to finish. Check for a loop that keeps running.');
      // Leave room for browser dispatch and teardown. Check the deadline
      // separately in case a busy page defers the watchdog callback.
      const timer = setTimeout(() => settle(timeout()), 240);
      let worker, closed = false;
      function settle(error, output) {
        if (closed) return;
        closed = true;
        cancel = null;
        clearTimeout(timer);
        worker?.terminate();
        URL.revokeObjectURL(url);
        if (!error && now() >= deadline) error = timeout();
        if (error) reject(error);
        else resolve(output);
      }
      cancel = () => settle(Error('A newer run replaced this one.'));
      const unreadable = () => Error('The worker returned an unreadable result.');
      try {
        worker = new Worker(url);
        worker.onmessage = ({ data }) => {
          if (closed) return;
          if (now() >= deadline) return settle(timeout());
          if (typeof data !== 'string' || data.length > 16385) return settle(unreadable());
          if (data[0] === '!') return settle(Error(data.slice(1, 201)));
          if (data[0] !== '=') return settle(unreadable());
          try { settle(null, checkedResult(JSON.parse(data.slice(1)))); }
          catch (error) { settle(error); }
        };
        worker.onerror = event => {
          event.preventDefault();
          settle(Error(event.message?.slice(0, 200) || 'The worker could not run the code.'));
        };
        worker.onmessageerror = () => settle(unreadable());
      } catch (error) {
        settle(error);
      }
    });
  }
  return { run };
}

function stateDrawing(kind = 'cell_strip', title, stateOrCells, before, after, focusIds = [], version = 'repair') {
  const state = Array.isArray(stateOrCells) ? { cells: stateOrCells } : stateOrCells;
  const width = 320, cells = state.cells ?? [];
  const paper = '#FAF8F4', ink = '#173135', teal = '#096256', rust = '#933c22';
  const muted = '#476260', rule = '#9bada6', amber = '#874315', signal = '#af450c';
  const lines = [], tones = {
    focus: ['#f9e5c2', '#714009'], warning: ['#fae2d7', rust],
    neutral: ['#f0eee9', ink], good: ['#d9eee7', teal],
  };
  const ids = new Map([['starter', 'starter'], ['repair', 'repair']]);
  const focused = id => focusIds.includes(id);
  const strip = ['cells', 'cell_strip', 'range', 'timeline', 'stack'].includes(kind);
  function mark(id, name = id) {
    ids.set(id, name);
    // Keep unhighlighted v1 proof sheets byte-for-byte identical.
    if (strip && !focusIds.length) return {};
    return { 'data-focus-id': id, ...(focused(id) ? { 'data-focused': 'true' } : {}) };
  }
  function outline(id, name) {
    const attrs = mark(id, name);
    return focused(id) ? { ...attrs, stroke: signal, 'stroke-width': 4 } : attrs;
  }
  function line(d, stroke = ink, extra = {}) {
    lines.push(['path', { d, stroke, fill: 'none', 'stroke-width': 2, ...extra }]);
  }
  function box(x, y, w, h, fill, extra = {}) {
    lines.push(['rect', { x, y, width: w, height: h, fill, ...extra }]);
  }
  function text(x, y, value, color = ink, size = 16, anchor = 'start', weight = 500, extra = {}) {
    lines.push(['text', {
      x, y, fill: color, 'text-anchor': anchor, 'font-weight': weight,
      'font-size': size, 'font-family': 'ui-monospace, Menlo, monospace', ...extra,
    }, String(value)]);
  }
  const center = (x, y, value, color, size, weight) => text(x, y, value, color, size, 'middle', weight);
  const round = n => +n.toFixed(3);
  const describe = [];
  function cellStrip() {
    if (kind === 'timeline') line('M15 60 V' + (60 + 50 * (cells.length - 1)), '#64837e');
    if (kind === 'range') line('M24 38 H10 V' + (50 * cells.length + 31) + ' H24', '#64837e');
    for (const [i, cell] of cells.entries()) {
      const [wash, accent] = tones[cell.tone];
      const y = 60 + i * 50;
      const x = kind === 'stack' ? 5 + i * 4 : 30;
      if (kind === 'timeline') lines.push(['circle', { cx: 15, cy: y, r: 6, fill: paper, stroke: accent, 'stroke-width': 3 }]);
      if (kind === 'range') line('M10 ' + y + ' h14', accent);
      if (kind === 'cells' || kind === 'cell_strip') box(6, y - 8, 16, 16, wash, { stroke: accent, 'stroke-width': 2 });
      lines.push(['rect', { x, y: y - 21, width: 316 - x, height: 42, rx: 4, fill: wash, ...outline('cell-' + i, cell.label) }]);
      text(x + 8, y + 5, cell.label);
      text(306, y + 5, cell.value, accent, 16, 'end', 700);
    }
    return 50 * cells.length + 50;
  }

  function byteWire() {
    const { bytes, offset = 0, spans = [], carry } = state;
    const hex = byte => byte.toString(16).padStart(2, '0').toUpperCase();
    if (carry !== undefined) {
      box(222, 3, 91, 27, tones[carry ? 'warning' : 'neutral'][0], { rx: 3, ...outline('carry') });
      center(267, 22, 'Carry ' + carry, carry ? rust : ink, 16, 700);
      describe.push('Carry ' + carry);
    }
    text(8, 51, 'Offset  Hex  Bits 7→0  ■=1 □=0', muted);
    describe.push('Bits run from seven to zero, with each filled square marking a one');
    function byteAt(x, y, i) {
      const span = spans.find(s => s.start <= i && i < s.end);
      const warn = ['checksum', 'carry'].includes(span?.kind);
      const tone = warn ? 'warning' : span?.kind === 'payload' ? 'good' : 'neutral';
      const [wash, color] = tones[tone], byte = bytes[i];
      center(x + 38, y + 15, offset + i, muted);
      box(x + 1, y + 23, 74, 54, wash, { stroke: rule, ...outline('byte-' + i, 'byte at offset ' + (offset + i)) });
      center(x + 38, y + 48, hex(byte), color, 22, 700);
      for (let bit = 7; bit >= 0; bit--) {
        box(x + 7 + (7 - bit) * 8, y + 58, 6, 10, (byte >> bit) & 1 ? color : paper, { stroke: color });
      }
      describe.push('Offset ' + (offset + i) + ' holds hexadecimal ' + hex(byte));
    }
    function spanText({ label, kind, start, end }) {
      if (kind === 'field') return label;
      if (!['be', 'le'].includes(kind)) return label.toLowerCase() === kind ? label : label + ' · ' + kind;
      const group = bytes.slice(start, end);
      if (kind === 'le') group.reverse();
      const order = kind === 'be' ? 'high first' : 'low first';
      const value = group.length > 4 ? '' : ' · ' + group.reduce((n, b) => n * 256 + b, 0);
      const orderText = order + value;
      return label.length + orderText.length > 28 ? label + '\n' + orderText : label + ' · ' + orderText;
    }
    // A bracket starts and ends at byte boundaries, even across a line break.
    // Draw its label only at the start so a continued payload stays compact.
    let y = 66;
    for (let row = 0; row < bytes.length; row += 4) {
      const end = Math.min(row + 4, bytes.length);
      const x = i => 160 + (i - row - (end - row) / 2) * 76;
      for (let i = row; i < end; i++) byteAt(x(i), y, i);
      y += 83;
      for (const [i, span] of spans.entries()) {
        if (span.end <= row || span.start >= end) continue;
        const id = 'span-' + i, hot = focused(id);
        const from = x(Math.max(row, span.start)) + 2, to = x(Math.min(end, span.end)) - 2;
        const color = hot ? signal : ['checksum', 'carry'].includes(span.kind) ? rust : teal;
        const start = span.start < row ? 'M' + from + ' ' + (y + 6) : 'M' + from + ' ' + y + ' v6';
        line(start + ' H' + to + (span.end > end ? '' : ' v-6'), color, { 'stroke-width': hot ? 5 : 2, ...mark(id, span.label) });
        y += 13;
        if (span.start < row) continue;
        const labels = spanText(span).split('\n');
        const half = Math.max(...labels.map(s => s.length)) * 4.9;
        const mid = Math.max(8 + half, Math.min(312 - half, (from + to) / 2));
        labels.forEach(label => {
          center(mid, y + 12, label, color, 16, hot ? 700 : 500);
          y += 22;
        });
        describe.push(labels.join(' · ') + ' covers offsets ' + (span.start + offset) + ' through ' + (span.end + offset - 1));
      }
      y += 9;
    }
    return evidence(y);
  }

  function timelineArena() {
    const { frames, cursor, direction = 'forward', capacity = Math.max(2, frames.length) } = state;
    const unit = state.unit ?? 'tick', prefix = unit === 'tick' ? 't' : 'e';
    const step = 2 * Math.PI / capacity, cy = 194;
    const point = (r, a) => [round(160 + r * Math.sin(a)), round(cy - r * Math.cos(a))];
    const arc = (r, a, forward) => ' A' + r + ' ' + r + ' 0 0 ' + forward + ' ' + point(r, a);
    text(312, 23, capacity + ' slots', muted, 16, 'end');
    describe.push('Ring buffer with ' + capacity + ' slots. Direction ' + direction + '. Cursor at ' + unit + ' ' + cursor);
    for (let i = 0; i < capacity; i++) {
      const frame = frames.find(f => f.tick % capacity === i);
      const active = frame?.tick === cursor;
      const a = i * step, left = a - step / 2 + 0.023, right = a + step / 2 - 0.023;
      const d = 'M' + point(145, left) + arc(145, right, 1) + ' L' + point(69, right) + arc(69, left, 0) + ' Z';
      const [wash, accent] = tones[active ? 'good' : frame?.watch ? 'warning' : frame?.checkpoint ? 'focus' : 'neutral'];
      const attrs = frame ? outline('frame-' + frame.tick, unit + ' ' + frame.tick) : { 'stroke-dasharray': '4 4' };
      line(d, active ? teal : rule, { fill: frame ? wash : paper, 'stroke-width': active ? 3 : 1, ...attrs });
      const [x, y] = point(106, a);
      if (!frame) {
        center(x, y + 5, 'free', muted);
        continue;
      }
      // A watch point and a checkpoint remain visible on the current
      // sector, where the cursor already uses the strongest fill.
      if (frame.checkpoint) {
        const [mx, my] = point(153, a - (frame.watch ? 0.05 : 0));
        line('M' + mx + ' ' + my + ' m-5 0 l5 -5 5 5 -5 5 Z', amber, { fill: amber });
      }
      if (frame.watch) {
        const [cx, cy] = point(153, a + (frame.checkpoint ? 0.05 : 0));
        lines.push(['circle', { cx, cy, r: 4, fill: paper, stroke: rust, 'stroke-width': 3 }]);
      }
      if (active) line('M' + point(69, a) + ' L' + point(53, a - 0.16) + ' ' + point(53, a + 0.16) + ' Z', teal, { fill: teal });
      center(x, y - 4, prefix + frame.tick, muted);
      center(x, y + 16, frame.value, accent, 16, 700);
    }
    const forward = direction === 'forward';
    const arrow = forward ? 'M145 161 Q160 150 175 161 l-3 -9 M175 161 l-10 1' : 'M175 161 Q160 150 145 161 l3 -9 M145 161 l10 1';
    line(arrow, teal, { 'stroke-width': 3 });
    center(160, cy - 4, forward ? 'Forward' : 'Reverse', teal, 16, 700);
    center(160, cy + 16, (unit === 'entry' ? 'Entry ' : 'Tick ') + cursor, ink);
    center(160, cy + 36, 'Slot ' + cursor % capacity, muted);
    let y = 356;
    for (const f of forward ? frames : frames.slice().reverse()) {
      const page = f.page === undefined ? '' : 'Page ' + f.page;
      const copy = f.copied ? (page ? page + ' copied' : 'Copy')
        : page && f.copied === false ? page + ' shared' : page;
      const notes = [f.checkpoint && '◆ Checkpoint', f.watch && '○ Watch', copy].filter(Boolean);
      describe.push('Slot ' + f.tick % capacity + ', ' + unit + ' ' + f.tick + ', value ' + f.value + (notes.length ? ', ' + notes.join(', ').replace(/[◆○] /g, '') : ''));
      if (!notes.length) continue;
      text(8, y + 13, prefix + f.tick, muted);
      const labels = notes.join(' · ');
      const parts = labels.length <= 25 ? [labels] : [notes.slice(0, -1).join(' · '), notes.at(-1)];
      for (const label of parts) {
        text(70, y + 13, label, label.startsWith('◆') ? amber : label.startsWith('○') ? rust : teal);
        y += 22;
      }
    }
    return evidence(y) + 6;
  }

  function evidence(y) {
    for (const [i, cell] of cells.entries()) {
      const [wash, accent] = tones[cell.tone];
      box(6, y + 2, 308, 28, wash, { rx: 3, ...outline('cell-' + i, cell.label) });
      text(12, y + 21, cell.label);
      text(308, y + 21, cell.value, accent, 16, 'end', 700);
      y += 32;
    }
    return y;
  }

  function graph() {
    const { nodes, edges } = state, heap = kind === 'pointer_graph';
    const places = new Map();
    const by = id => places.get(id);
    const label = node => node.label ?? node.id;
    function placeRow(row, y, left, span, w) {
      row.forEach((node, i) => {
        const x = round(left + (i + 0.5) * span / row.length);
        places.set(node.id, { node, x, y, w });
      });
    }
    function stackAndHeap() {
      text(8, 54, 'Stack roots', muted);
      text(159, 54, 'Heap', muted);
      const roots = nodes.filter(n => n.status === 'root');
      const objects = nodes.filter(n => n.status !== 'root');
      roots.forEach((n, i) => placeRow([n], 97 + i * 71, 6, 110, 110));
      objects.forEach((n, i) => placeRow([n], 97 + i * 71, 158, 106, 106));
      return 71 * Math.max(roots.length, objects.length) + 67;
    }
    // Place a shared child only when all its parents have a row. The input
    // order decides ties, so authors can group siblings from left to right.
    function layers() {
      let y = 68;
      while (places.size < nodes.length) {
        const row = nodes.filter(n => !places.has(n.id)
          && edges.every(e => e.to !== n.id || places.has(e.from)));
        if (!row.length) throw Error('tree_dag diagram: cycle in edges');
        if (!places.size && row.length !== 1) throw Error('tree_dag diagram: expected a single root');
        if (row.length > 3) throw Error('tree_dag diagram: at most three nodes per layer');
        placeRow(row, y, 10, 300, row.length === 3 ? 90 : 112);
        y += 96;
      }
      return y - 52;
    }
    function drawNode({ node, x, y, w }) {
      const { id, status } = node;
      const live = ['live', 'active'].includes(status);
      const removed = ['pruned', 'dangling', 'swept'].includes(status);
      const tone = live ? 'good' : removed ? 'warning' : status === 'frontier' ? 'focus' : 'neutral';
      const [wash, accent] = tones[tone];
      const style = removed ? { 'stroke-dasharray': '5 4' } : {};
      box(x - w / 2, y - 27, w, 54, wash,
        { stroke: live || removed ? accent : rule, 'stroke-width': live ? 2.5 : 1.5, rx: 5, ...style, ...outline(id, label(node)) });
      center(x, y - 4, label(node), ink, 16, 700);
      center(x, y + 17, status, tone === 'neutral' ? muted : accent);
      describe.push(label(node) + ' is ' + status);
    }
    // Branches that skip a layer travel around it. Place each incoming
    // arrowhead on its own port so a shared value keeps all its parents.
    function branch(a, b) {
      const y1 = a.y + 27, y2 = b.y - 29;
      const local = b.y - a.y === 96, left = a.x + b.x <= 320;
      const parents = edges.filter(e => e.to === b.node.id).map(e => by(e.from));
      const order = p => b.y - p.y === 96 ? p.x : p.x + b.x <= 320 ? 0 : 320;
      parents.sort((p, q) => order(p) - order(q));
      const port = parents.indexOf(a) - (parents.length - 1) / 2;
      const end = b.x + port * Math.min(22, (b.w - 14) / Math.max(1, parents.length - 1));
      const start = local ? a.x : a.x + (left ? -1 : 1) * (a.w / 2 - 10);
      const route = local ? ' c0 14 ' + (end - start) + ' 16 ' + (end - start) + ' 31'
        : ' v14 H' + (left ? 7 : 313) + ' V' + (y2 - 16) + ' H' + end + ' v7';
      return ['M' + start + ' ' + y1 + route, 'M' + end + ' ' + y2 + ' l-4 -8 h8 Z'];
    }
    function pointer(edge) {
      const { from, to } = edge, a = by(from), b = by(to);
      const root = e => by(e.from).node.status === 'root';
      const port = (p, links) => {
        const rank = links.indexOf(edge) - (links.length - 1) / 2;
        return p.y + rank * Math.min(14, 40 / Math.max(1, links.length - 1));
      };
      if (root(edge)) {
        const y1 = port(a, edges.filter(e => e.from === from));
        const y2 = port(b, edges.filter(e => e.to === to && root(e)));
        const d = 'M116 ' + y1 + ' C136 ' + y1 + ' 130 ' + y2 + ' 148 ' + y2;
        return [d, 'M156 ' + y2 + ' l-8 -4 v8 Z'];
      }
      // Nest shorter links in the heap gutter. Separate incoming and
      // outgoing ports also make cycles and links back to oneself legible.
      const distance = e => Math.abs(by(e.from).y - by(e.to).y);
      const heapLinks = edges.filter(e => !root(e)).sort((p, q) => distance(p) - distance(q));
      const lane = 278 + heapLinks.indexOf(edge) * Math.min(15, 36 / Math.max(1, heapLinks.length - 1));
      const ends = id => heapLinks.flatMap(e => [
        ...(e.from === id ? [{ e, source: true, y: by(e.to).y }] : []),
        ...(e.to === id ? [{ e, source: false, y: by(e.from).y }] : []),
      ]).sort((p, q) => p.y - q.y || (p.y < by(id).y ? 1 : -1) * (heapLinks.indexOf(p.e) - heapLinks.indexOf(q.e)));
      const inlet = (id, source) => {
        const ports = ends(id);
        const index = ports.findIndex(p => p.e === edge && p.source === source);
        return by(id).y + (index - (ports.length - 1) / 2) * Math.min(20, 40 / Math.max(1, ports.length - 1));
      };
      const y1 = inlet(from, true), y2 = inlet(to, false);
      return ['M264 ' + y1 + ' H' + lane + ' V' + y2 + ' H274', 'M266 ' + y2 + ' l8 -4 v8 Z'];
    }
    let y = heap ? stackAndHeap() : layers();
    for (const [i, edge] of edges.entries()) {
      const id = 'edge-' + i, a = by(edge.from), b = by(edge.to);
      const [route, head] = heap ? pointer(edge) : branch(a, b);
      const active = !heap && a.node.status === 'active' && b.node.status === 'active';
      const cut = edge.broken || a.node.status === 'pruned' || b.node.status === 'pruned';
      const color = focused(id) ? signal : cut ? rust : active ? teal : muted;
      const dashed = cut ? { 'stroke-dasharray': '5 4' } : {};
      line(route, color, { ...dashed, 'stroke-width': active ? 3 : 2, ...outline(id, label(a.node) + ' to ' + label(b.node)) });
      line(head, color, { fill: color });
      const relation = label(a.node) + ' → ' + label(b.node);
      describe.push(label(a.node) + (edge.broken ? ' has a broken link to ' : ' points to ') + label(b.node));
      if (!edge.broken) continue;
      text(8, y + 12, 'Broken · ' + relation, rust);
      y += 25;
    }
    for (const place of places.values()) drawNode(place);
    return y + 4;
  }

  function phasePlot() {
    const { points, secant, tangent, slices, xLabel = 'x', yLabel = 'y' } = state;
    const start = points[0].x, end = points.at(-1).x;
    const values = points.flatMap(p => [p.y, p.comparison ?? 0]);
    const low = Math.min(0, ...values);
    const high = Math.max(0, ...values) || (low === 0 ? 1 : 0);
    const Y = y => round(235 - (y - low) / (high - low) * 164);
    const label = n => {
      const result = String(round(n));
      if (result.length <= 7 && (n === 0 || round(n))) return result;
      return n.toExponential(1).replace('e+', 'e');
    };
    const measurement = n => Number(label(n)) === n ? label(n) : '≈' + label(n);
    const left = Math.max(34, Math.max(label(low).length, label(high).length) * 10 + 15);
    const X = x => round(left + (x - start) / (end - start) * (302 - left));
    const stroke = (id, dash) => ({
      'stroke-width': focused(id) ? 5 : 2.5, 'stroke-dasharray': dash, ...mark(id),
    });
    const notes = [];
    function note(id, copy, color, dash) {
      notes.push({ id, copy, color, dash });
      describe.push(copy);
    }
    text(8, 51, yLabel + ' ↑', muted);
    text(312, 51, xLabel + ' →', muted, 16, 'end');
    describe.push(xLabel + ' horizontally, ' + yLabel + ' vertically. Points '
      + points.map(p => '(' + p.x + ', ' + p.y + ')').join(', '));
    if (slices) {
      let area = 0;
      for (const [i, p] of points.slice(0, -1).entries()) {
        const next = points[i + 1].x;
        area += (next - p.x) * p.y;
        box(X(p.x), Math.min(Y(0), Y(p.y)), round(X(next) - X(p.x)), round(Math.abs(Y(0) - Y(p.y))),
          p.y < 0 ? '#f6e2d5' : '#d2eae0', { stroke: focused('slices') ? signal : '#64837e', ...mark('slices') });
      }
      note('slices', 'Left slice sum ' + measurement(area), teal);
    }
    // Use a shared zero baseline for both paths and signed areas.
    for (const y of new Set([low, 0, high])) {
      line('M' + (left - 4) + ' ' + Y(y) + ' H306', y === 0 ? muted : rule, { 'stroke-width': y === 0 ? 2 : 1 });
      if (y === 0 || Math.abs(Y(y) - Y(0)) >= 19) text(left - 9, Y(y) + 5, label(y), muted, 16, 'end');
    }
    for (const x of [start, end]) {
      line('M' + X(x) + ' 71 V240', rule, { 'stroke-width': 1 });
      text(X(x) + (x === start ? -4 : 4), 261, label(x), muted, 16, x === start ? 'start' : 'end');
    }
    if (start < 0 && end > 0) {
      line('M' + X(0) + ' 71 V240', muted, { 'stroke-width': 1.5 });
      if (X(0) > left + 77 && X(0) < 225) center(X(0), 261, '0', muted);
    }
    const path = key => 'M' + points.map(p => [X(p.x), Y(p[key])]).join(' L');
    line(path('y'), teal, { 'stroke-width': 3 });
    if (points[0].comparison !== undefined) {
      line(path('comparison'), rust, stroke('comparison', '8 5'));
      note('comparison', 'Other path', rust, '8 5');
      describe.push('Comparison values ' + points.map(p => p.comparison).join(', '));
    }
    if (secant) {
      const a = points[secant[0]], b = points[secant[1]];
      const slope = (b.y - a.y) / (b.x - a.x);
      const color = '#604181';
      line('M' + X(a.x) + ' ' + Y(a.y) + ' L' + X(b.x) + ' ' + Y(b.y), color, stroke('secant', '4 3'));
      note('secant', 'Secant slope ' + measurement(slope), color, '4 3');
      describe.push('Between ' + a.x + ' and ' + b.x);
    }
    if (tangent) {
      const { at, slope } = tangent, p = points[at];
      const clip = x => {
        const y = p.y + (x - p.x) * slope;
        const bound = Math.max(low, Math.min(high, y));
        return [X(y === bound ? x : p.x + (bound - p.y) / slope), Y(bound)];
      };
      line('M' + clip(start) + ' L' + clip(end), amber, stroke('tangent', '12 4 2 4'));
      note('tangent', 'Tangent slope ' + measurement(slope), amber, '12 4 2 4');
      describe.push('At ' + p.x);
    }
    const samples = points.filter(p => p.role === 'sample').map(p => label(p.x));
    for (const [i, p] of points.entries()) {
      const id = 'point-' + i;
      const selected = samples.length ? p.role === 'sample' : tangent?.at === i || secant?.includes(i);
      if (p.role === 'boundary') {
        const r = focused(id) ? 7 : 5;
        box(X(p.x) - r, Y(p.y) - r, r * 2, r * 2, paper,
          { stroke: rust, 'stroke-width': 2, ...outline(id, 'end at ' + p.x) });
        continue;
      }
      lines.push(['circle', { cx: X(p.x), cy: Y(p.y), r: focused(id) ? 7 : selected ? 5 : 3,
        fill: selected ? paper : teal, stroke: teal, 'stroke-width': 2, ...outline(id, 'point (' + p.x + ', ' + p.y + ')') }]);
    }
    let y = 288;
    if (samples.length) {
      const copy = samples.length <= 2 ? 'Read at ' + samples.join(', ') : samples.length + ' readings';
      lines.push(['circle', { cx: 26, cy: y - 5, r: 5, fill: paper, stroke: teal, 'stroke-width': 2 }]);
      text(53, y, copy, teal);
      describe.push('Samples at ' + samples.join(', '));
      y += 25;
    }
    if (points.at(-1).role === 'boundary') {
      box(21, y - 10, 10, 10, paper, { stroke: rust, 'stroke-width': 2 });
      text(53, y, 'End of last step', rust);
      describe.push('The final point marks the end of the last step and contributes no sample');
      y += 25;
    }
    for (const { id, copy, color, dash } of notes) {
      if (dash) line('M10 ' + (y - 5) + ' h32', color, { 'stroke-dasharray': dash, 'stroke-width': 3 });
      else box(10, y - 15, 32, 12, '#d2eae0', { stroke: teal });
      text(53, y, copy, color, 16, 'start', focused(id) ? 700 : 500);
      y += 25;
    }
    return y - 3;
  }

  if (version !== 'starter' && version !== 'repair') throw Error('Expected the starter or the repair');
  const heading = 'Inside the ' + version;
  text(8, 23, heading, version === 'starter' ? rust : teal, 16, 'start', 700);
  const drawers = {
    byte_wire: byteWire, timeline_arena: timelineArena, pointer_graph: graph, tree_dag: graph, phase_plot: phasePlot,
  };
  if (!strip && !Object.hasOwn(drawers, kind)) throw Error('Unknown diagram kind ' + kind);
  const draw = strip ? cellStrip : drawers[kind];
  const bottom = draw(), height = bottom + 60;
  lines.unshift(['rect', { width, height, fill: paper }]);
  line('M6 ' + bottom + ' H314');
  if (focused('starter')) box(4, bottom + 4, 151, 53, tones.focus[0], outline('starter'));
  if (focused('repair')) box(165, bottom + 4, 151, 53, tones.focus[0], outline('repair'));
  text(8, bottom + 22, 'Starter', ink, 16, 'start', 500, focused('starter') ? {} : mark('starter'));
  text(312, bottom + 22, 'Repair', ink, 16, 'end', 500, focused('repair') ? {} : mark('repair'));
  const size = Math.max(String(before).length, String(after).length) > 11 ? 16 : 20;
  text(8, bottom + 49, before, before === after ? ink : rust, size, 'start', 700);
  text(312, bottom + 49, after, teal, size, 'end', 700);
  const summary = [...describe, ...cells.map(c => c.label + ' ' + c.value)].join('. ');
  const desc = heading + '. ' + summary + '. The starter returns ' + before + '. The repair returns ' + after + '.';
  for (const id of focusIds) if (!ids.has(id)) throw Error('Unknown diagram focus ' + id);
  const focus = focusIds.length ? ' Look at ' + focusIds.map(id => ids.get(id)).join(', ') + '.' : '';
  return { width, height, title, desc: desc + focus, lines, ids: [...ids.keys()] };
}

function atValue(code, value) {
  if (!Number.isSafeInteger(value) || value < 0) throw Error('Expected a non-negative input');
  if (!/^const [a-zA-Z]\w* = \d+;/.test(code)) throw Error('Missing first integer declaration');
  return code.replace(/^const ([a-zA-Z]\w*) = \d+;/, (_, name) => 'const ' + name + ' = ' + value + ';');
}

function inputOf(source) {
  const value = Number(/^const [a-zA-Z]\w* = (0|[1-9]\d*);/.exec(source)?.[1]);
  if (!Number.isSafeInteger(value)) throw Error('Expected a single integer input.');
  return value;
}

function checkStageCode(code, where, symbol) {
  if (typeof code !== 'string' || !code.trim() || code.length > 4096
      || code.split(/\r\n?|\n|\u2028|\u2029/u).length > 48
      || code.split(/\r\n?|\n|\u2028|\u2029/u).some(line => line.length > 112)) {
    throw Error(where + ' needs up to 48 lines of 112 characters, 4096 characters in all.');
  }
  if (symbol && (!code.startsWith('function ' + symbol + '(') || !code.trimEnd().endsWith('}'))) {
    throw Error(where + ' must define function ' + symbol + '(…).');
  }
  if (!symbol && !/^const [a-zA-Z]\w* = (0|[1-9]\d*);/.test(code)) {
    throw Error(where + ' needs an initial integer input, such as const size = 4;');
  }
}

function linkedStages(stages, id) {
  const sorted = new Map(), path = new Set();
  function visit(key) {
    if (sorted.has(key)) return;
    const stage = stages.get(key);
    if (!stage || path.has(key)) throw Error('Unknown or cyclic stage ' + key);
    path.add(key);
    stage.imports.forEach(visit);
    path.delete(key);
    sorted.set(key, stage);
  }
  visit(id);
  return [...sorted.values()];
}

function programFor(stages, input, asModule = false) {
  if (!Number.isSafeInteger(input) || input < 0) throw Error('Expected a non-negative input');
  const target = stages.at(-1);
  if (!target) throw Error('A program needs a final stage.');
  const names = new Map(), factories = [], body = [];
  for (const stage of stages) {
    const { id, symbol, imports, code, example } = stage;
    checkStageCode(code, 'Lesson ' + id, example ? symbol : null);
    const params = imports.map(key => {
      if (!names.has(key)) throw Error('Missing earlier lesson ' + key);
      return names.get(key);
    }).join(', ');
    names.set(id, symbol);
    const definition = example ? code
      : code.replace(/^const (\w+) = (\d+);/, 'function ' + symbol + '($1 = $2) {') + '\n}';
    body.push('  const ' + symbol + ' = $stages[' + factories.length + '](' + params + ');');
    factories.push('  // Lesson ' + id + '\n  (' + params + ') => (\n' + definition + '\n  )');
  }
  const example = target.example ? atValue(target.example, input)
    : 'return ' + target.symbol + '(' + input + ');';
  const inputs = [target.symbol, ...target.imports.map(key => names.get(key))].join(', ');
  const symbols = [...names.values()].join(', ');
  body.push('  const $example = () => $stages[' + factories.length + '](' + inputs + ');');
  body.push('  return { ' + symbols + ', $example };');
  factories.push('  (' + inputs + ') => {\n' + example + (target.snapshot ? '\n' + target.snapshot : '') + '\n  }');
  const linked = '((...$stages) => {\n' + body.join('\n') + '\n})(\n' + factories.join(',\n') + '\n)';
  // A single source for the Blob worker and the portable ES module. Keep
  // exported names behind a namespace, outside the factories' lexical scope.
  const source = asModule
    ? 'export const program = ' + linked + ';\nconsole.log(JSON.stringify(program.$example(), null, 2));\n'
    : 'return ' + linked + '.$example();';
  if (new TextEncoder().encode(source).length > 65536) throw Error('The program exceeds 64 KiB.');
  return source;
}

function sameState(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key) && sameState(a[key], b[key]));
}

function scalarOf(result) {
  return result && typeof result === 'object' ? result.value : result;
}

function compareRun(result, stop, starter = false) {
  const value = scalarOf(result);
  const expected = starter ? stop.starter_output : stop.expected_output;
  if (value !== expected) throw Error('Input ' + stop.value + ' returned ' + JSON.stringify(value) + ', expected ' + JSON.stringify(expected) + '.');
  const state = starter ? stop.starter_state : stop.diagram_state;
  if ((result?.state || stop.starter_state) && !sameState(result?.state, state)) {
    throw Error('Input ' + stop.value + ' returned the right value, but its state differs from the checked diagram.');
  }
  return value;
}

function workshop(book, codec, makeRunner, saved, history) {
  const lessons = new Map(book.chapters.map(ch => [ch.id, ch]));
  const specs = new Map(), loading = new Map(), verified = new Map(), candidates = new Map();
  const results = new Map(saved.filter(r => r.type === 'result').map(r => [r.response, r]));
  for (const r of saved) {
    const result = results.get(r.id);
    if (r.type !== 'response' || r.item !== 'edit' || !lessons.has(r.chapter)
      || r.version !== lessons.get(r.chapter).version || typeof r.code !== 'string'
      || r.code.length > 4096 || result?.verified !== true) continue;
    candidates.set(r.chapter, { code: r.code, receipt: r.id });
  }

  async function load(data) {
    const stage = data.stage;
    if (!stage) return;
    if (loading.has(stage.id)) return loading.get(stage.id);
    const ready = Promise.all(stage.imports.map(async key => {
      if (!loading.has(key)) await load(await codec.open(lessons.get(key).prediction, 0));
      else await loading.get(key);
    }));
    loading.set(stage.id, ready);
    specs.set(stage.id, { ...stage, code: data.repair, stops: data.model.stops });
    await ready;
  }

  const provenance = stack => stack.slice(0, -1).map(s => ({ lesson: s.id, receipt: s.receipt ?? null }));
  function ownFor(stack, available = verified) {
    const edit = available.get(stack.at(-1).id);
    return edit && sameState(edit.upstream, provenance(stack)) ? edit : null;
  }

  function plan(id, mine = false, available = verified) {
    const stack = linkedStages(specs, id);
    if (!mine) return stack;
    const used = new Map();
    for (const stage of stack) {
      // Match the actual dependency tree. A sibling can never affect whether
      // this function was checked with the chosen inputs.
      const deps = linkedStages(specs, stage.id).map(s => used.get(s.id) ?? s);
      const edit = stage.id !== id && ownFor(deps, available);
      used.set(stage.id, edit ? { ...stage, ...edit } : stage);
    }
    return [...used.values()];
  }

  async function check(stack, code, attempts) {
    const stage = stack.at(-1);
    const candidate = [...stack.slice(0, -1), { ...stage, code }];
    const runner = makeRunner();
    for (const stop of stage.stops) {
      const raw = await runner.run(programFor(candidate, stop.value), { program: true });
      attempts.push({ input: stop.value, output: scalarOf(raw), ...(raw?.state ? { state: raw.state } : {}) });
      compareRun(raw, stop);
    }
  }

  let generation = 0;
  function accept(id, response) {
    ++generation;
    verified.set(id, { code: response.code, receipt: response.id, upstream: response.upstream });
    candidates.delete(id);
  }

  async function useSaved(id) {
    // Stage the whole dependency set. While these workers are running, an
    // unrelated view must never see a partly checked selection. Individual
    // attempts are still part of the append-only practice history.
    const batch = pending(plan(id));
    const start = generation, staged = new Map(verified);
    for (const edit of batch) {
      const stack = plan(edit.id, true, staged);
      const upstream = provenance(stack);
      const recheckOf = edit.recheckOf ?? edit.receipt;
      const { response } = history.begin({
        item: 'recheck', chapter: edit.id, version: lessons.get(edit.id).version,
        recheckOf, upstream, code: edit.code,
      });
      const checks = [];
      try {
        await check(stack, edit.code, checks);
      } catch (error) {
        history.finish(response, { verified: false, error: error.message, checks });
        throw Error('Lesson ' + edit.id + ' needs a fresh repair. ' + error.message);
      }
      history.finish(response, { verified: true, checks });
      if (start !== generation) throw Error('Your repairs changed during this check. Review them and try again.');
      staged.set(edit.id, { code: edit.code, receipt: response.id, recheckOf, upstream });
    }
    ++generation;
    for (const { id: key } of batch) {
      verified.set(key, staged.get(key));
      candidates.delete(key);
    }
  }

  function pending(stack) {
    // Each receipt lists all transitive dependencies. Walk them in build
    // order, including edits whose earlier receipts will change during this
    // very batch. An edit still works with the selection it was checked on.
    const batch = new Map();
    for (const { id } of stack.slice(0, -1)) {
      const edit = candidates.get(id) ?? verified.get(id);
      if (!edit) continue;
      if (!edit.upstream || edit.upstream.some(({ lesson, receipt }) =>
        batch.has(lesson) || receipt !== (verified.get(lesson)?.receipt ?? null))) {
        batch.set(id, { id, ...edit });
      }
    }
    return [...batch.values()];
  }

  return { load, plan, check, accept, useSaved, pending, verified, ownFor, provenance };
}

function startBook(book, codec, history, makeRunner, drawing, atValue) {
  const el = id => document.getElementById(id);
  const completed = new Set();
  const list = (node, selector) => Array.from(node.querySelectorAll(selector));
  const status = el('storage-status');
  const plain = text => text.replace(/`([^`]+)`/g, '$1');
  const supported = Boolean(globalThis.crypto?.subtle && globalThis.Worker);
  if (!supported) {
    status.textContent = 'This reader needs Web Crypto and workers. Open the downloaded files in a current browser or use an HTTPS page.';
  }

  function warn(error) {
    status.textContent = 'Could not use local history. ' + error.message
      + ' Keep the page open and try exporting your work. Allow site storage before submitting again.';
  }

  function progress(id, rule) {
    completed.add(id);
    const note = el('runcard-' + id);
    note.textContent = plain(rule);
    el('done-' + id).textContent = 'Practised';
    el('course-progress').textContent = completed.size + ' of ' + book.chapters.length + ' lessons practised';
  }

  function draw(node, state) {
    const svgNode = (type, attrs, value) => {
      const part = document.createElementNS('http://www.w3.org/2000/svg', type);
      for (const [key, v] of Object.entries(attrs)) part.setAttribute(key, v);
      if (value !== undefined) part.textContent = value;
      return part;
    };
    node.setAttribute('viewBox', '0 0 ' + state.width + ' ' + state.height);
    node.replaceChildren(svgNode('title', {}, state.title), svgNode('desc', {}, state.desc),
      ...state.lines.map(args => svgNode(...args)));
  }

  const views = new Map();
  function download(name, text, type) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function execute(task, stack, source, input) {
    if (!stack) return task.run(atValue(source, input));
    const modules = [...stack.slice(0, -1), { ...stack.at(-1), code: source }];
    return task.run(programFor(modules, input), { program: true });
  }

  async function updateViews(except) {
    // A check can change what was used in more than one already-open lesson.
    await Promise.all([...views].filter(([key]) => key !== except).map(([, panel]) => panel.update()));
  }

  function modelControls(id, stage, restore, refresh) {
    const save = el('download-' + id);
    const button = stage.imports.length ? el('upstream-' + id) : null;
    let own = !restore && !project.pending(project.plan(id)).length && project.plan(id, true).some(s => s.receipt);
    let stack = project.plan(id, own);
    let input, file, checking = false;
    function describe() {
      const earlier = stack.slice(0, -1);
      const repair = project.ownFor(stack);
      const modules = repair ? [...earlier, { ...stack.at(-1), ...repair }] : stack;
      const authors = modules.map(s => s.id + ' ' + s.symbol + (s.receipt ? ' (yours)' : ' (course)'));
      el('sources-' + id).textContent = authors.join(' · ') + (project.verified.has(id) && !repair
        ? '. Your edit passed with different earlier functions. Run it again to use it with this selection.' : '');
      file = '// ' + authors.join(' · ') + '\n' + programFor(modules, input, true);
      el('program-source-' + id).textContent = file;
      if (!button) return;
      const pending = project.pending(stack);
      el('pending-' + id).hidden = !pending.length || own;
      el('saved-code-' + id).textContent = pending.map(s =>
        '// Lesson ' + s.id + '\n' + s.code).join('\n\n');
      button.textContent = own ? 'Use course code' : pending.length ? 'Recheck and use my repairs' : 'Use my repairs';
      button.setAttribute('aria-pressed', String(own));
      button.disabled = checking || (!own && !pending.length && !earlier.some(s => project.verified.has(s.id)));
      const hint = !own && button.disabled ? 'You can start here. Repair an earlier function to use your version.'
        : pending.length && !own ? 'This will run saved code from lesson ' + pending.map(s => s.id).join(', ') + '. Only run code you trust.'
        : 'Switch the earlier functions and run this input again. Your saved work stays intact.';
      el('upstream-note-' + id).textContent = hint;
    }
    if (button) button.onclick = async () => {
      if (button.disabled) return;
      button.disabled = checking = true;
      try {
        if (!own) {
          el('upstream-note-' + id).textContent = 'Checking your earlier repairs…';
          if (project.pending(stack).length) {
            await project.useSaved(id);
            await updateViews(id);
          }
        }
        own = !own;
        stack = project.plan(id, own);
        await refresh();
      } catch (error) {
        el('upstream-note-' + id).textContent = 'Using course code. ' + error.message;
      } finally {
        button.disabled = checking = false;
      }
    };
    save.onclick = () => {
      if (!save.disabled) download(book.id + '-' + id + '.mjs', file, 'text/javascript');
    };
    return {
      get stack() { return stack; },
      ready() { save.disabled = false; },
      update() {
        // When an earlier edit changes, keep the picture only if it still
        // describes this program. Require a tap to run any saved candidate.
        if (own && project.pending(stack).length) own = false;
        const next = project.plan(id, own);
        const changed = !sameState(project.provenance(next), project.provenance(stack));
        stack = next;
        if (changed) return refresh();
        describe();
      },
      select(value) {
        save.disabled = true;
        input = value;
        if (own) stack = project.plan(id, true);
        describe();
      },
    };
  }

  async function showModel(ch, starter, response, restoring) {
    const { id } = ch;
    const { repair, model, stage } = response;
    await project.load(response);
    const section = el('beat2-' + id);
    const buttons = list(section, '[data-stop-index]');
    const chart = el('svg-b2-' + id);
    const readout = el('inv-' + id);
    const toggle = model.stops[0].starter_state && el('view-state-' + id);
    let failing = false;
    const left = makeRunner(), right = makeRunner();
    let selection = 0, index = model.stops.findIndex(s => s.value === inputOf(stage?.example ?? starter));
    const view = stage && modelControls(id, stage, restoring, () => change(index));
    if (view) views.set(id, view);
    async function change(i, fromHistory = false) {
      const ticket = ++selection;
      index = i;
      const stop = model.stops[i];
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      el('before-' + id).textContent = stage?.example ? starter : atValue(starter, stop.value);
      el('after-' + id).textContent = stage?.example ? repair : atValue(repair, stop.value);
      if (stage?.example) el('case-' + id).textContent = atValue(stage.example, stop.value);
      chart.setAttribute('hidden', '');
      if (toggle) toggle.disabled = true;
      readout.textContent = 'Running both versions…';
      try {
        view?.select(stop.value);
        // Restoration draws the compiler-checked pair. No worker runs here.
        let before = stop.starter_output, after = stop.expected_output, state = stop.diagram_state;
        let failure = stop.starter_state;
        if (!fromHistory) {
          const [a, b] = await Promise.all([
            execute(left, view?.stack, starter, stop.value), execute(right, view?.stack, repair, stop.value),
          ]);
          if (ticket !== selection) return;
          before = compareRun(a, stop, true);
          after = compareRun(b, stop);
          failure = a?.state ?? failure;
          state = b?.state ?? state;
        }
        function paint() {
          draw(chart, drawing(chart.dataset.kind, model.param_label + ' · ' + stop.value,
            failing ? failure : state, before, after, [], failing ? 'starter' : 'repair'));
          const outputs = 'Starter returned ' + before + '. Repair returned ' + after + '.';
          readout.textContent = failing ? 'Starter diagram. ' + outputs : stop.invariant_value + ' ' + outputs;
          if (toggle) toggle.textContent = failing ? 'Show repair diagram' : 'Show starter diagram';
        }
        paint();
        if (toggle) {
          toggle.disabled = false;
          toggle.onclick = () => { failing = !failing; paint(); };
        }
        chart.removeAttribute('hidden');
        view?.ready();
      } catch (error) {
        if (ticket === selection) readout.textContent = 'No diagram for this run. ' + error.message
          + (view?.stack.some(s => s.receipt) ? ' Try “Use course code” to compare.' : '');
      }
    }
    buttons.forEach((button, i) => { button.onclick = () => change(i); });
    el('explanation-' + id).textContent = plain(model.explanation);
    if (model.diagram_guide) el('guide-' + id).textContent = plain(model.diagram_guide);
    section.hidden = false;
    el('beat3-' + id).hidden = false;
    return change(index, restoring);
  }

  function bindEditor(ch, starter, saved) {
    const { id } = ch, editor = el('editor-' + id), output = el('worker-out-' + id);
    const button = el('run-btn-' + id), task = makeRunner();
    const prior = saved.findLast(a => a.type === 'response' && a.chapter === id && a.item === 'edit' && a.version === ch.version && typeof a.code === 'string');
    editor.value = prior?.code ?? starter;
    if (prior) {
      output.hidden = false;
      output.textContent = 'Your last saved edit is here. Run it to check the result.';
    }
    editor.oninput = () => { output.hidden = true; };
    button.onclick = async () => {
      if (button.disabled || el('beat2-' + id).hidden || !supported) return;
      const code = editor.value, view = views.get(id), stack = view?.stack;
      const checks = [];
      let response;
      button.disabled = true;
      editor.readOnly = true;
      output.hidden = false;
      output.textContent = 'Saving the edit…';
      try {
        response = history.begin({
          chapter: id, version: ch.version, item: 'edit', code, assistance: el('help-' + id).value, repairAvailable: true,
          prompt: el('prompt-pred-' + id).textContent, original: starter,
          ...(stack ? { upstream: project.provenance(stack) } : {}),
        }).response;
        if (stack) await project.check(stack, code, checks);
        const value = stack ? checks.find(r => r.input === inputOf(stack.at(-1).example ?? starter)).output
          : scalarOf(await task.run(code));
        const completed = response;
        response = null;
        history.finish(completed, { output: value, ...(stack ? { verified: true, checks } : {}) });
        if (stack) {
          project.accept(id, completed);
          await updateViews();
          output.textContent = 'Your repair passed all ' + checks.length + ' inputs. '
            + (project.ownFor(view.stack) ? 'You can see which functions are selected under “Your program”.'
              : 'It passed with a different selection of earlier functions. Choose those functions or recheck your edit.');
        } else output.textContent = 'Your edit returned ' + value + '. This run is for practice and is not graded.';
      } catch (error) {
        if (response) {
          try { history.finish(response, { error: error.message, ...(stack ? { verified: false, checks } : {}) }); }
          catch (saveError) { warn(saveError); }
        } else warn(error);
        output.textContent = (stack ? 'Repair not saved to your program. ' : 'No result. ') + error.message;
      } finally {
        button.disabled = false;
        editor.readOnly = false;
      }
    };
  }

  function bindChapter(ch, saved, outcomes) {
    const { id, version, prediction, questions } = ch;
    const starter = el('starter-' + id).textContent;
    const answered = new Set();
    const restoreChecks = [];
    let note, modelOpen = false;
    const priorHelp = saved.findLast(a => a.chapter === id && a.version === version && typeof a.assistance === 'string');
    if (priorHelp) el('help-' + id).value = priorHelp.assistance;
    bindEditor(ch, starter, saved);

    function bind(item, label, isPrediction) {
      const form = el('form-' + label), submit = el('submit-' + label);
      const inputs = list(form, 'input[type="radio"]');
      const options = list(form, '.option').map(n => n.textContent);
      const prompt = el('prompt-' + label).textContent;
      const feedback = el('feedback-' + label), info = el('receipt-' + label);
      let attempts = saved.filter(r => r.type === 'response' && r.chapter === id && r.item === item.id && r.version === version);
      const describe = () => {
        if (!attempts.length) return;
        info.textContent = 'First choice · ' + attempts[0].choice + ' · Saved attempts ' + attempts.length;
      };
      const show = async (attempt, data, restoring = false) => {
        const choice = 'You chose “' + attempt.choice + '”. ';
        const result = isPrediction ? 'The starter returned ' + options[data.pick] + '. '
          : data.matches ? 'That matches the rule. ' : 'The best choice is “' + options[data.pick] + '”. ';
        const reason = data.matches ? data.reason : data.reason + ' ' + data.rule;
        const trap = isPrediction && data.trap.choice === attempt.index
          ? 'Compare this idea with the run. “' + data.trap.claim + '” ' : '';
        const related = trap && data.related ? data.related.map(ref => {
          const course = ref.skill.split('/')[0].replaceAll('-', ' ');
          return ' Related practice in ' + course + ', lesson ' + ref.lesson.slice(7) + '. ' + ref.reason;
        }).join('') : '';
        feedback.textContent = choice + result + plain(trap + reason + related);
        feedback.hidden = false;
        submit.textContent = isPrediction ? 'Save revision and run' : 'Save revision';
        describe();
        if (!isPrediction) {
          answered.add(item.id);
          if (data.takeaway) note = data.takeaway;
          if (answered.size === questions.length && note) progress(id, note);
        } else if (!modelOpen) {
          modelOpen = true;
          await Promise.all([showModel(ch, starter, data, restoring), ...restoreChecks.map(resume => resume())]);
        }
      };
      function busy(value) {
        submit.disabled = value;
        for (const radio of inputs) radio.disabled = value;
      }
      form.onsubmit = async event => {
        event.preventDefault();
        if (submit.disabled || !supported || (!isPrediction && !modelOpen)) return;
        const index = inputs.findIndex(input => input.checked);
        if (index < 0) {
          inputs[0].focus();
          return;
        }
        busy(true);
        let attempt;
        try {
          const current = history.begin({
            chapter: id, version, item: item.id, prompt, options, index, choice: options[index],
            assistance: el('help-' + id).value, repairAvailable: modelOpen,
            ...(isPrediction ? { code: starter } : {}),
          });
          attempt = current.response;
          attempts = current.attempts;
          describe();
          const data = await codec.open(item, index);
          const result = { matches: data.matches };
          if (isPrediction) {
            await project.load(data);
            const stack = data.stage && project.plan(id);
            const input = inputOf(data.stage?.example ?? starter);
            const raw = await execute(makeRunner(), stack, starter, input);
            result.output = compareRun(raw, data.model.stops.find(s => s.value === input), true);
            if (raw?.state) result.state = raw.state;
            if (String(result.output) !== options[data.pick]) throw Error('The run did not match the exercise.');
          }
          history.finish(attempt, result);
          status.textContent = '';
          await show(attempt, data);
        } catch (error) {
          if (!attempt) warn(error);
          feedback.hidden = false;
          feedback.textContent = (attempt ? 'Saved your choice, but could not record a result. ' : 'Could not save this choice. ') + error.message;
        } finally {
          busy(false);
        }
      };

      describe();
      if (!supported) {
        busy(true);
        return;
      }
      const prior = attempts.findLast(a => outcomes.has(a.id));
      if (!prior) return;
      async function restore() {
        const result = outcomes.get(prior.id);
        const data = await codec.open(item, prior.index);
        if (prior.prompt !== prompt || prior.choice !== options[prior.index]
          || JSON.stringify(prior.options) !== JSON.stringify(options)
          || data.matches !== result.matches) throw Error('Stored work differs from this lesson.');
        if (isPrediction) {
          const initial = data.model.stops.find(s => s.value === inputOf(data.stage?.example ?? starter));
          if (prior.code !== starter || !initial || result.output !== initial.starter_output
            || !sameState(result.state, initial.starter_state)) {
            throw Error('Stored run differs from this lesson.');
          }
        }
        inputs[prior.index].checked = true;
        return show(prior, data, true);
      }
      function resume() {
        busy(true);
        return restore().catch(warn).finally(() => busy(false));
      }
      // If a prediction was interrupted or damaged, keep the saved checks
      // closed until a new, verified run opens the model in this same tab.
      if (isPrediction) return resume();
      restoreChecks.push(resume);
    }
    questions.forEach((q, i) => bind(q, 'q-' + id + '-' + i, false));
    bind(prediction, 'pred-' + id, true);
  }

  function route() {
    const chapter = book.chapters.find(c => location.hash === '#lesson-' + c.id);
    const notes = location.hash === '#notes';
    el('contents').hidden = Boolean(chapter) || notes;
    el('notes').hidden = !notes;
    for (const ch of book.chapters) el('lesson-' + ch.id).hidden = chapter !== ch;
    const target = chapter ? 'lesson-' + chapter.id : notes ? 'notes' : 'contents';
    el(target).focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  const projectLink = el('project-link');
  if (location.pathname === '/courses/' + book.id + '/interactive/'
      || location.pathname === '/courses/' + book.id + '/interactive/index.html') {
    projectLink.href = '/' + book.id + '.html';
    projectLink.hidden = false;
    if (book.id === 'packet-analyser') el('multilingual-link').hidden = false;
  }
  el('export').onclick = () => {
    try {
      const data = history.read();
      download(book.id + '-practice.json', JSON.stringify(data, null, 2), 'application/json');
    } catch (error) { warn(error); }
  };
  let saved = [];
  try {
    const snapshot = history.read();
    saved = snapshot.entries;
    if (snapshot.unreadable.length) warn(Error('Some entries are unreadable. Your export includes them.'));
  } catch (error) { warn(error); }
  const project = workshop(book, codec, makeRunner, saved, history);
  const outcomes = new Map(saved.filter(e => e.type === 'result').map(e => [e.response, e]));
  for (const ch of book.chapters) bindChapter(ch, saved, outcomes);
  window.addEventListener('hashchange', route);
  route();
}
const book = {"id":"epistemic-causal-slab","chapters":[{"id":"01","version":"4703563b79463bfee6da08ac3b662b8e28ec9766d51d550ff12d6d0fd79161a7","prediction":{"id":"4703563b79463bfee6da08ac3b662b8e28ec9766d51d550ff12d6d0fd79161a7/prediction","salt":"adb780a5c2a352959602981aa20784a6d1ff491ebba62840d23bca4c0d6fd1e3","commitment":"07fc40d0d54c84044d6e1f0e97c52dee9eb825b4eae3dfe5ac08bf7ee86c8111","boxes":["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"]},"questions":[{"id":"4703563b79463bfee6da08ac3b662b8e28ec9766d51d550ff12d6d0fd79161a7/0","salt":"e8ccc0c69222ae51b92ac76cbbd04ef8495ce75157b863e3a875f94f9ff6e7ab","commitment":"7ca976764c58fd88455867631efa6bb8f3891ca8a7db307e7d5894054293d63f","boxes":["UwyRDEgyK+q3PAc0Tzb48WUiSmQvIWzGFBEHFUifbewMq7nSDz9bRAvedhIgElLuRyU2MW9den3ozxCjkchE4m8MMFDXz31JHERJapCUJLt18L07oa0a/Y39GH+2+OLVrxTU0iIdLASTBIagmPo8LNztQnvQPSd6uG1FGk/x3IfrYWiCUymj/P8z5c2dIwqszjIw/OQJuF9rNjnqkZTyuEX80EymH4NVaByNNxMI54Ej+vyoehqYG8b7loWKpSbYjgozli+2MJBCCfFfNx8Eas8j6lw2A+mgE5raCcl3Ub4i1pb6bUzUeRz0H8se3mB3aQ0cEs8YGKh4uS9lARDJVi/BQE8kwucOABF73tDKma0zml6iI/o+3ZYf","8uwpkyzP7fje4mRYDB3TSrsk79o2zwT+O7aQjY4G7eLC3bgOD8KXaw+1lnD3MKn+ppvLwmV5hTUmlEQRdlyES2fTeg5Hjt5y2JtIACerznTD7PEOU20j4ZsHTM74ABwEOG10Jn7HcQneE0UusHzgoWRHdBu6qOL8v+/ErDr909p5iQrABST2TPzfqbrDcna6SP3EMn7n9X/aTpLaLHOoUgTCqV9qITC45EkoMPPEtWQayzN/UmaBv5yHzDN27K+2r/ocMsf+vtNFmo4QUv6X5lVDErWS5jok002+z+rW989X/EPtE+fbtzV5uZzD9A5FvfG9PWzuAp7DJlDCLfnOLob+Y7RAjz0Rsqr/OIULoKwH7YFPJ8Eqtn8t","6MUERyhXfFg6yc//9I0stFXmG4Yvb/tfjevONyyPAIxHJgP1dZM+7ulu7DoHLsmaz/8tLyANRZZMkLmQVwiLrek4HybRdSy1SScaBiT6ivfjzMSb7zhHquQ1fNPJgWjOeOOyAl5XAuB2eDf56OuFiYCQKsiHhykhwz+dhbZ8dxqOoqu08Au3GULgBoZspUHuXhhdYBZ4/l5tbp+Zuc71ba8dOEd/wsL7rYFzUA08+jqCxN13vvb8nAIH/Cxr507pNbJwhF/DycBq6MTLJB/3Y1phhtjhWMV0d9UciUc2Kxt1d9Lth7OucJxoNBhXkMnoahcgXCB92vkKKm8x1MACCkH91hPuwmNTqx5PS1ax03woHCJqCPB2NQ0I"]},{"id":"4703563b79463bfee6da08ac3b662b8e28ec9766d51d550ff12d6d0fd79161a7/1","salt":"f62c1fcc14d3ef1bb00d5c63ab19cc7322c8f2b83b5bd3792de747a02f191252","commitment":"71422c76cc111530a594334289956aab0e4a2e5c271f23d57437a243348df4e9","boxes":["O0+7OYMucJFEleVVi3LymifGDRKJ+6WPeG06Fv7yB8G9IeXRoAme7YCRxpG3hDtH5dr1Af+K99RH1tWhPaneqSZ8A48ZwMnfpV49s/zABMP17p6qYFgKFGgI3vzYKFXM0UQG9bq2Nv+mux9wzAXMe6kE2eh09Ax/K/mmqw+SGmWygkmGRH5rSicCih/em42CMbmBjdN4cQduqCx0kQBjYDaXDXLKrrTeOKj8dzHU3dLcYdmgx9HyCrp3RilOPghp7Bao440RPvmIDlIddRxO6iWVRbu46BLWeQmcUyFIfVzPle4Dx9b3MBToK7BDiH2QS1wQuRit","dACy7+NOYeYCT3CnmIfN1iS/4GyL90lW/tb56Ek/flIIR9esJ0BDWLVti5hpG6r0bv/LF88+g0Wc0IQXyajhtIhPvW6QaOgghdq/rB4HY6r8XcBEGQIYYdeHncl7jYAbcJQXQ/g8aRgsdHNpwczchjvuVyMOdfDRtu6cKeDeQ7gjeOwaOCTaK/xBDIxh7M3dHoUoaZ/eRpxVthLubLg5ShuJvOFGWD/qI4SPtnzFn1uKsc05iRBVre2oFEflLkSAuJP9/KvxK1I6OUB2UOfgliiJR0V5E63Pk3DWDqB/A9SQ+RjOOcdxZP5jYWgu8zk1JfyPcczB","knsb3BOS2I8JaqY9Yg/DRlZHGRyR1x3/4NV30V7A1snEF2G5iHex1MKEhGic16yWjZ/MKrrUKiyYjnpVdJ9w+p431jZCrO8rEGZzGHJO0y1296W4qBq85vx9fyaRynHONgbMFMP9LVEYNH8oN3gw/ExV4an++io3hMe+QUhrixZeaC5AS/2tUk2YVFoAF0wq7WMzFgmL0BQTGGIEohPU/Jnu9UQqihSS2zYMHhbl4IbzQxFIEybKzDdaKB90Un3c20So2srQUpC2te9exm9V7t9LnYZ9Wb1QhnFomYCn6pXs7ZBX4SFcjnKKce7UTbaqT3cAshaA"]},{"id":"4703563b79463bfee6da08ac3b662b8e28ec9766d51d550ff12d6d0fd79161a7/2","salt":"735e3ca017ae866d2b22478312e473d957d9b11849990fe1c612a12cd5cc8d0a","commitment":"9d0c851c42ef21392cc03d0ce0e38bfc235d0e87dbd193f8f3e6e819949c202e","boxes":["k22hmtPa961C2zNlh8lxrqrC+AVqIBSXpwoi6qWZlqXlQSRHyaKdD4oc8r5EXW2YnicrbIWsZ6NLKCEJfvM9BRB93V/EikeIVVI6u8q4P9kouldi7+WN2ze/6aiB37cb1YeKn8xBGUPlvGNPT8f/Th4S78Gm0qGB1YRE7vwNi0FTr2mCEh/JBBsx6SkzZNJrW2MhalUbH3S7gvbka6uqpR0CK0B4g5Y0mAkS2vCKIGtLO+Dfb/DVSyW5zC43y+L8jdOKL5Oa7w6s/TGF","4onS11wFqzDIBvMT2wVE5ehMz5g4a/98RBN17K8ClEyElqd6fH1IwCMOd4ayKVo/Ar9nyW9QCUz3lOHP/zjLbc0aJLW1SpFIfRQP5pP2AXOQYpCWzpUbF/wM1CZ/yugZYgl5+lcRALaFNjasFLtHN7n2UCQq8JMjH5NW7Gs5CrgnMnS9cNflnWg7Y9hofQOEvqszUxoTIiho83ATXwp3G2z81K0QbagPcA5Z3HM5BZaI4M3jBBGBmYCJg7V2wwt+2MUg2FjTCfFgVUJv","ILVRKicv0il8FMYom0A4dBmuZJUgUD+801NUCdqZWgq84zHGHubw/P9ET3cKzvP4JfLQHxXKoMlxLdVSIErjsejHnp9jWlHUnZm50+x3CFQcj8kNul514+LQXYF7FDD/NQYZv3gi1ytpR7GH+V/Xi3ZtlYKcflYuWFSzXmS04DK/iDRvCZWybPl3iqWrWlqKVvq1Arn/n2A57/smb8HVnOmB1QjDjNQpp3dgRFLoakrNPRqUOK2NRqTRj6yxinGMbPu9E5/+Sh+iamhZ"]},{"id":"4703563b79463bfee6da08ac3b662b8e28ec9766d51d550ff12d6d0fd79161a7/3","salt":"7bb3a5dba592a9e39de844824ec3d1ff00f34c12adee6e9671805fe8cfd3cdf4","commitment":"9bc93831eed45ad48e1d4129a44141a9db623dc1222020f1d4028c1bd54fdd33","boxes":["fY61NYsEjgDKQlePV8boAuugI2DLwA3jtFOUcXTTOWZ30NsrWXNIinI4wCgVque23Ca/Glu3Gs0TuUM/JCd/n9RcKMXrCOihxDNemQ3BfNSS9ZP6RntGjrFl5WhiZxDBegCUQtcKnNqXRPuug5QvZfKCcXktMri3BXsDjdB4vXuFBVvweBr8PYApKvYW53EH1gIzOB9cPehckA2Cnsrn2u2oUgW5iZiGGcCWqsKLVBteytdUQyOter4yHih68i8BEgvNe5SmDT/kMLOlZExV5RAlf8YH3f1vuAAxwvSkIJbkMwwtJD7TG+JZKfL9Y3UX7I+2qB2liy5xcDfYuzcXyfvBqVYKpcWUzIc7cQ0KdmgrCa6ciWvVeSKtiu5SuOo60FzB8nQPXQKXavHDaH5jv1M2sF3NqfwyqnuiCnlZ52rax9TEpqfRW2jc90VnRU36OA64WVezvw/8YmysXcm2Bca9odY=","ioC314ZumTFPgUnVb6anrrB0pmeWPVZp/6+ph2cFpROTNJTtsadjahpx4Ykmh+fzQtic1JzIRPR32DKUtNTB3cmCyEvCh1lr2KZ1GVrIdtgDUtvFUZotBTKI0+PzDiE0GTuUtiqxDcdWuk16/ZKTBasOibEaKg3KE3RhrIDpu/yO9k4Dz11ptm7QPf+wKRMsehwFq8XXfJ8Ay80STscBxWjYa9AER3a7psH/30rjKH1i2+MAHFu9ML4H5QRzrv0I6ebhBSZc6NzOgbNbqp31DzpEd29UIzkzVPW57BHhVS3Yo9GsI0h1Y+GxbIqP1uGOcLD/L42qxFVkBSD/2s6oZ7KwKb4qtcmG8EZ+SOxVmvc1cQD3k3gyl1nnzp0fgDEqWXeWiwcfmnmalOnWzFSCabgep8OvzLPWB7NAngq0vF/2k3lyKulTLWYw2YRo3liNMAOp3+RPkjbeHNEvl+vzX/cpzDg=","E4MDsX3iJzo8zwHEfICFE/0vKNs18f5jXJ/WHlyC/BiWWQLL6qBX1EtbT/a9a0sDeIfHZPmm1IpwFQPkTzUSkEb7/+ov8pb8X/mB0Wu5CLvxEkQ7H19T3vHFKkbKEfGkOANoITkR2ZnbS7d00biSbp2F1Fi1Fjp+H5QD379ferQgcYyVFrRw7+oGYdX/lbVj9cmR66D7ARQfcYtpxqg346lBB2w5QDYuuXxUU7M4Z1COtO0a8gdgJMQKegLDe5W3gaMfnhCcuh5GRQwjEamTu4jG3rJbRQBv8vTGUcgAq1ZZDqkp6z1GT80/CSXbbMReYG5njEcwi99QpOCNM8GN1trITJTYTFfL0nLAIxU/D2bjeS94eW3fFGP/ofYjWAd73I8YjxXDp61uAWI1p+fwPF7jt3WLYfe+Bqv90NEo3WP/dpPUVAbr5+wYvBpZhRCGwXONUVdbWVMiAfNvDS4jqlIOP54="]}]},{"id":"02","version":"b84f65dca16db708e743ee6a3b19cc7a3d9b5b67fe67bdbde0a625f1937d478a","prediction":{"id":"b84f65dca16db708e743ee6a3b19cc7a3d9b5b67fe67bdbde0a625f1937d478a/prediction","salt":"dabbe8de84d5e05c0b3d45b81804de6c643f62307561d437998a14495e9f4983","commitment":"8b7e85a82c3793ca1786eb81eb2fc51fdec6f4b4b4db2ad4669b32d06238c43b","boxes":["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"]},"questions":[{"id":"b84f65dca16db708e743ee6a3b19cc7a3d9b5b67fe67bdbde0a625f1937d478a/0","salt":"908b512d38e50a54046ef7bd132368b0aae887d4e3e775a951a1ae2696e7174f","commitment":"cb642779447defc9312ef93a1db1c07a0544ce2e58cc55ea004594e4c84ca754","boxes":["v1Sj79BUMPYhDDxLLokjlqQVTeLMBIejMdLEYwIhtXmiL+vIcxeXaKyYJP9oWqOPNRpXbscbbAJn7TFSjhC/d+UQOQ0CXJzeQQ27fY9hpmp3KeMXK+ToS2dPnxtTy5yngdcpR0vpBOmUrHCrvHxQ+tSSXNTQg0GL5sjb3JU4mANYfinC+U0gNuCountW7kOaVxUmqDBEFufwwxi8n8knqv51WdX2KkKlzvuPSA28yhXU6bkHqhAgBq7NLRVWxLBBSRQ20PUcg40qObEseCxNixOI","Bx2OQTxGOX/ovUA+b09macbSq4bUxlEZJg4A8FG303woO3jTgMSbbPHKHygsXVnc7Fu2IhvXGUu3ooc3RcVgkW2HufXU0T9t/pFizE6j7G0kt1Xh5viC6BnovOrDliEM8dtpq5+aOe3CB4vgtM0k0yFfYUkBPSAWANQAEBdfjJOlYHka7QwoexvLQd1lKg6wd/OM+Hl7/yhuCPXTrEnl/YG0BrLA+U/dUwb8pNUf67wDBopSkqXOWA02Kx+zCvHs5YCf5S2HixESAs7z/w1OZW+n","jL8HsyQZ8DityvszqA2UthkcARpR9ng0LA1STkgtUTS2nmm6SMAPov4XlMsN38xK8gvTHR3iwPFy2DgudG4D1kpUvTNJsN5WLOih6+6UjqN3oqIPqUkFUIrUGA8zgL8SUa7jZ+hJNy7FigHI2kMu44pE6RSqBdZqFE2No3CYzT0U2viyZlBRltFPwEdbPPtskz29SuZ7CHx2RrMhNPBNbme5XuuIUFrRQ9CUzBtzYGf1gt8K4F3whD2AetzhgiqyzGMUf4Q2iZ9pMxGp1Xn2WyOD"]},{"id":"b84f65dca16db708e743ee6a3b19cc7a3d9b5b67fe67bdbde0a625f1937d478a/1","salt":"6be32cce6e58842f0f984629c4f058002e422a0a538761fd59e260531181f7ca","commitment":"a8379f07c27837f8af198023b683de22fbfb5e8126db48811a1030647efade7a","boxes":["Yik4kN+BB6jzKHY6BGLRP2np8JLPg4gVOj0P+QngzHP1hvpmxF7CACwb9kKQRZW6pTtFzQG39S9NxbvzxOvRJV0N7l5RFDYQhtPw3LqVsHrAdcmtaISaNoHtEZESE0qW1VjYFUw5poqzW5kVkMrlqc1xABnfw8GSZgmZ/az9+sOdPAR01/WTEPwaGAtWgWtw9CXF7yhkp4zkh10JB/+iafOXQtFoP0tLny6Emu1vxs/skqucA4K4rrGNWx/mLkwKHdVrGSjyNd6h80ZC88LmaLJQF0c+JQSR/g/AwJan5bnVMsgYmkWaxyMI+zxzmbZWd2lQZqHtE2dlXqcRLkOTmm3D","23Y53ND9XmnBSJOfFKRBLZi02mEQip84QnT9ZV68DbYZ7sayf6BLiRHFK7Oh29jiZqYH1vj6u8zA6cq/FBJzmNbJLZIYT9rBOzO3j9obr6TqIDmJsHatmHCzCkvEBI9FktrjoKM6TxucpOYCq7rqgf+X094yjWWGEnDL04VuKX9S61n/JEh4HiGkPbsk4u3tdJy+SM5mAJrRZZsIA9nhFUbI7JUkXuQVfAw7P4bErWnwfy9cOJ7rHh4f8yeQLyV2hZsVO2P9k9s1/ZTs0+Swu65NLGYdJ/bdCJtX7Ds31nqfpGpqsqJKi/Efo6pnzCG+DkQVuPA7mqDrJkJQfVqJ9AVa","MBjMxLvUZHeYdpgXnc3KiRfCohuTSTkujRVCNOcdu/KxVgolWbR5qDTihiqswm17H8cS+ZmhNSDg4UkSxx0wI7x1A1ZHp6hiVsGSi8cW0dm7ZIc2jE2Z6lyk7MgISvHGXPys+SKQLw0q43AIixiWgOhxvHy3ncpK6PKfLey+q9ZyG9r2obtY9N30LNFG9yU/UO7QgVoVUzeWj6Kv2bD8KxXmiETY27I+hkWFJXbtSgh0NEdld9nhw/QcSRWeultLyBA48Up+b+TIK6E7kVO6evhCPgy8HCpKQHFUDBLNPkCTPXQwYNvM5LCvDqR/U/ihkSysQ+BudQ2Vt/ORuj5FCgU3"]},{"id":"b84f65dca16db708e743ee6a3b19cc7a3d9b5b67fe67bdbde0a625f1937d478a/2","salt":"2178549ec8dc39d38a22e659022cda85d54e448ff9d8a752358fdcc2aa0def0a","commitment":"6ee89ea6507db5a1f3cff3597a268a35d5d28bb430f017577e6be07d04292d0f","boxes":["kzJejcx0TikQZ/gAlKH7+NiDPlVuHrv2Il9pFnxYjkD6ir3R/cKIgntZiY/CWyF7W5RMRD64ShLmjT5TTAlkgC0dU451jnLGdzXabcc4zLYIdaniGEVW4YfACT8I4hBS1U/E0sc+e7PcygSc7CKGUrFKrTq/cJMNCW39bqC8U3hGOgUdelS/NJDmZtfBl+GhxNlJNLFOmH2kycmHMBBMSZVgeOpMwqCLTOO9wuaR/ESnvyMUHPCUvih/TZKpS7NrrFA9fQ==","CVJjIIfoG92GC5daDCBhra3je7ijmrQSk0TVbj3z323MDdjWIxL0CWGtGQ8Kg6sgBjIT1qj0/cgZDermxWy1Nq5puH9w7YNhCPSrHuZ8kFiYtmqbQVEg7qK49SlF7NaMYFgKEUM9y2CD8tiL1e4lbmEH0xpHt1B3JFBhvEWHwBTRrHRgCPBMrhwG29d9kq5U7htE4yeNF1VQ36cf0H0AnUKANSCLF2gyhJHRqz+Mq015R62QOXqdhzPh2nyR0MvXa5SDyw==","NWtaUaglAPtHofCIr5+A/GfvwrW8JWqN6rMEeLnmvzAArvSYy7dhFYkkU/37bT7Y+cwxkMGPdFE2MJ+VFhl0yeuJ6PPFJeuwYBB0VlD7uUwN3cJuk1uh/gtBUhPiyYdTbh0g5OZu/XNa+Os6H8BkNy0c3tnZiP3Lp1gz6TT1bhiLJBvtBdGwezvjM1dIxfada66Gq589WFiMDmSpvzDQq9/CQrayg0gODjR7wRQ5ZeXYMkaoR7X0GLi79y343gA7OeshTA=="]},{"id":"b84f65dca16db708e743ee6a3b19cc7a3d9b5b67fe67bdbde0a625f1937d478a/3","salt":"ede5c569798f2aa976429c866e1ba9fcabe2375deafde83b7505120bc14f98c3","commitment":"98637717583a90372a4a2d9b55f328bf01b0851bafeb47d967b0abf645a0b549","boxes":["TC1xZ4O06TAjDPLmmQHfJ9lXqfkEd6txRTN2gTFYUWUe0H7smYXSoJ1IiiOUVe9GBnrLiarXGDQuw7LJoQr/g42qAJsh1VZOsjv6Btohip2MzPUxspPArQ/4hfw1wUh1wloMAGC6MH7O2xQSX4ozZBa3D0dFIdAHNo2xBLLBGbSG2YQIPFcGiitQR79H+/G3Op8PLpAoGf5KUDxDrrU2RllsiqgUxscPcaXhRC98tEikHGwS9/LUhu7VOnv3wUJqcq/ArYAsXkcL09oL3fyyr8r+NqgrxMXLTu+dgXs3PXEYBlLO6J/DS1Rd0tFKviJZbn9Ri+cDsiCNPVLMiMB0+byP5W7PMLXZS3J3liesxWB29z2j12ebmaebpN/MyDpRNCICCfLD65GWhgqLnaze/JjJZJsn2u68F7PIAfKlQTh96tReZc5AwE9ltIynGINQn/axMIiIxMDvQTHUbYJayLSjWrItuQ==","yiglLuR+eTfGcP6wiqsLYAtksefM2oebPatM7foSLwpXTw2HHAegSb/nRsGm85C0FacZ7o63wLGoaqi7wGb4UClGPF42WyQpM8/+O8ZYcGQEkQb3XrKW/BezEe19iAwg5TAG/pJYhgDDKsLHLf67mD3x7akTCoBsGEbjvYYrf9AdUhyAULGVNRrfM2LqqGtZhUI/6WsiEXYyQorIeO2M9uL9vU4i3T8AY8M0dq3Dk+4lg4ecgLdLHsUupBVIkyzjFLG4ebJYISsX6iQ3a3EvYbO0X+Tc4ULx10FlVMdo68K0F7EJksCrezckHhCUmS6sYJJdqmzx5/pcoT1DBcb/sbDXdKCQS04mErt8c/HpdUeI69Bds9cSt2iwYjZ5YcuVgCide4IgoMEGdWv3JtRThSl+25e+Xqj3lGcLj99jx6nAp+eIuNsb4nWVdngU1/xQ67zrd5S4nfTQWfJnD56COqxLy5G9rA==","EEWYxN9QRvCG0WkQpR1n16mRq3lN1XrTeGCS0TbOrf2WNq0EWvk7hUGxEjX52cQJ76C4g2HLlw/LdbaqYS1vGSDslupcS4E2Htg1Ehv0g87gEV1vqB8IQbLz4LF159qDvAVfqIdW9NmhjOW6G+6BigvKbQcMBW66UuWHov2Gfiq6CF2PBMg5dbK01UW9GbRiIc5inm8YRTYIOITYmNzBenfWx1GLKv2TvGOmFco/Et0goG8IU7zw2AsAazLQa0X6abEeVxji80BvT74Szwy8zRzbJKg87QsrLIL4W5KIjsgzl5bERKE4dFX77pAirp4Zr2Q3jQLPuR7Y2alY6+LwI1zxlt2A1ZeL2kZsCYLtj8YQpDx3CTCLI2QK7EUMrv3xfAvwQoFGR4vsWLY/eGFPYTGLhh9wKWLBT5/DmHxwFTUstxXqn/V0+DL4pPu1THUFHSbWGqD1uPeNl5DphZ60PChnMbblgw=="]}]},{"id":"03","version":"73d5c72d33aab0ae6c92b52b40a6bf9f19116ab9325fd706452d835a44c187ef","prediction":{"id":"73d5c72d33aab0ae6c92b52b40a6bf9f19116ab9325fd706452d835a44c187ef/prediction","salt":"0644c4dcbb8638af252caaef3ee9e83b1cb5928cb413a35c42a6a75c160224af","commitment":"373c5d7c4fe6a75ed745ebee2b3fc8376d8835690d9fdf0f117a5a8f22946847","boxes":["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"]},"questions":[{"id":"73d5c72d33aab0ae6c92b52b40a6bf9f19116ab9325fd706452d835a44c187ef/0","salt":"75c7be844059eb7855a176cd614a9cd24f1e846f2140bf77ee1fa234f4b76b6f","commitment":"9b3999d21e151df440188e66a5cf5ce4067a71062312bab256e800cd3e09fcac","boxes":["66UF6Ocr3WtYy9a+2XqdQni16DzfB39Z7NgQb14p1KeNALbQc0dz1Dsw+UXmSDSRZa2MOzIj0Q7cG+5Gse5wpFx91m/aDMYkplY//wF6HcPlTkXrX5g/ylbM3R87prpdYVz1s4Kd38mnpWdQ5VVAyUrdKLyAoNmqTAPxIjNie63OFm4Tkr6Eurqu6Nx7C+WBuqRvY4U0WIF2Mu2eqWn0UDL2U0EW/0cpHVphRPxIq7a7nGum+Di63kUMBovwcTvR4QEMg29NMmRCcgo76v+dBeKBba2snlXvhuLlMw==","Ql9bxLNMpArEiBFeYpVVXyRsGryqEXbE3Zb2BMEAtIHsgAoBCpDV57Exyi63ocQKchr7uasiDgFU/HvII5gK55kGl+m9M1a269rs2lTGfTXiCOe1ReeXTXCqxTv+cgrUZUm02V83Hy1R3FrTk8OiO377TxGeEka3t1rd/nKN5zCga9ddEUOWvsEYI360p6UwWzZp+kjiNMyk3LunbPzRGb9hF2UK9laOlY3eGl8sI2AgA6mix8gJcIAT1HVehX5q/cYtYUGCUEJacTm4vC9h6XZof4fsmGVOBEVuAQ==","Wr9HIXlXL9Gzmuubgk+2OkpW6ZQyzKJahATRXL2pRtymeDZLXP7T/gOg2l2jjxLjjnCrlCYZN4jWBiDidR8DS0/I0CbyDZJBM1k0OwsSrlmisC+d94Nh0kNOtmSybzLN/7pllFhzTA/viE54z5ADL8GVfJWJJkKNN7AZHSczMZ48ag9DlfT+iGxAvNzoS2Xz9HbJxT82sD3oc4usMYvTtBjOdbOLDX1W9HG8G2TQctMtIN6CiINicGIvpcqgY7Umax3EUWWa3gDFZ4+U+NHKR5ByXHXOtXg26mQcZA=="]},{"id":"73d5c72d33aab0ae6c92b52b40a6bf9f19116ab9325fd706452d835a44c187ef/1","salt":"94235ff8959cca28aeb1f721064edcf995dfd418e4e2ab3d652a6cc1f242005b","commitment":"ca146b1bb41bb245f24c7aa3a2f99ffb8011e6b5a5d4c8a9a01138b2466611bf","boxes":["hMSxpDjImBOGV9Cpckz77IhTTCX6ozGVzaZeJQJ6jtz7+YJmcrwCExAtr+nGjTd8qeE2E21ulMC4rCbidiksHrNBadGrOQfic4N4x6lnubX9v7q/CkSoEsXQCwlu5u08j92sDQY13SedUlgb7zP8K+xiX0DTrTiVRJg68MFL6oLnlgkMe0x0dZT60FujCpMnJXzOIqkLntQ5tK63kmQ9Q9njEhZp7p4MwxqdHzn7+qIljKK52kJUNADOedxeGClhE2qb8mhEEp2kzAOe+s5ai+TIPxxGuXUCEWPl9sokeZWzi9Rk108=","tIP4HwfKV/Ymgr4VsYvT4Yrfyu68t9VJPSePmSShdB58EOkhD68Nz2YeH+/XRRdf0XQ8B7/MvaRKiDzgqjQm5JcZm9KXJrqjloyy7UkcZ6M5wffO7MuXZsVunBAjuaSGSeyR9a/fdzySU+4IHnR9w+kNMW8iuCRxfmuJgjriwaXUO6kR5MBMvFdTg2bohDDSZww3QHrn3N1ewl7KYqjb1m3GJxCPjQuYsHMwbJoqKAUTGWKd80CvkXbS5ZN10YMJIC+0bDPv02kxzAySWrOQZ57SWG4XKzto+1EFpSqkwVpffQ4bcEU=","tl1I78W9m4A32dOpxgi6aH/mfOMg1UMyvDo3Xgab33rBNel0CyMGByWxVD/2ZriRzZy3vX1+L7kn0M3NrN55CPRm741XEa/kLqCu4AqWju04Me2EEV8WvtUW807XF+2kheqB/+eFGwakMQKeEWJJIt/lQzNBwmISifG44LtMWmOizxKGjqiObYPeW7kwF7Wl2K5X4d8U30Irp1ApLc269d86c0F7anQzNg8YNeXRI8q4BBBusqWVMapudFhquNsBd4t+ylgVjl293s0m1YYKkv2MXXDo/JyOohfM34wJNRU9qJsvWgU="]},{"id":"73d5c72d33aab0ae6c92b52b40a6bf9f19116ab9325fd706452d835a44c187ef/2","salt":"02cafb70360b9a783c587190abd3248698b95d7bd8546eab9760276c7843264e","commitment":"8d9f18e206c8619cd228c1ed8638dff37142f9b7ffb5334ada3f208cf9d1e227","boxes":["DIbbxkf2MDr8fEE0Ul9m1a4hkiQz+J7qhZyT2oEJt1m3L9iezAQIawKw+1LLIrZKnzfRQyTjaJcDyDXvpcUwUklyhrSDzDW9/+p+Sy2ITTS5Oek5nJlPtaeUjhJgDhvl4pkQyB8RA1ahAWD/r2vnUbg55eOgSBO237MwzYVX3uTcxPoZHAmNdlW4qTUQ+ZdP0Lp5Lm9eyFQrOGFqWWhavDr2mZfFhZXfoVud8lC71mYpNSvLHZMEVwgeR+qmYlly84gB+LLG/+I6IyRn0K0ptmv4abdYq/nQu7BDUg==","gX0mv3slK4hPxnkqovV5/47VfxhYKrmdZGO5a9d4kZI4LqjJ4Eimmjmdc76lIjZhuGmqFlBc57g/a9adyU3L3jND9e+CP7lWGn41ExDLIrAMfSBFB+pzjkRZmxX5ZxPJtwSOksn89xXU14F6Jmaj3YIsuotaboOyYOQxDzGkFw3m7T44eeMFxWzdIU1Q+X8hEAjy3YyPmk+X5ER+pTD9V8stVAf1c2282XiW062a2LoLU5pD/Wy3Zgmnl5WQX4FzZbZ4qU3QOkkOQcWmdHYPayK8qNGEAKlV9SW2fw==","oBHAEbq9274bWjaTYMxpP+a1qu9UAXrpMU2i6bRgNNYbW5CK0NHuRn1GJ8oWmdtwOB6+CDi7Ch28M54bDT5nMlCv3mKWoavdi75Zt8LGXXtBEoJsECls2tVMr9oiG0B8xrhKddGWfYI/NiSCyZA5b80ieI0zh3u5gIg02nPobfgCje5y32Eim4HuKvgq+GsinFhsOU8EQU258u8Y2mKYiNMtB0VTsKUcDenMAOmfUA1AYXoq2l1kB41KlXmpw7jG1FGLjWtI9vyzWoGjmUq9ytF1Ry172Zf4xI/fqw=="]},{"id":"73d5c72d33aab0ae6c92b52b40a6bf9f19116ab9325fd706452d835a44c187ef/3","salt":"61c0af8485e8a0227a044393b2683d9f16b152bcab13bfacdde7115ffc8c483d","commitment":"6899d3ad7a2adc2f576032e6af4e0e99c5fface7ca1182ac23c32d5436c2c037","boxes":["tmTULGYrqP5mviBgtKJS3BA9tecotMHCsQHPZX2K2gVGkoKkNg+utZQAZjQx1GdCEAaL7SZGu70k77wI40sx2GJbkHBPgmxtBQv8sODRYHnKcCeSGb3WHP8WnkR9fZPIXwMFBNv26OYqay7h8vxy036/3NeCg/g51xwit4wuClioPckwukeCim9St6dK8Hcj+1EEJyU3NerLBHtKILWzKKAHbEq+yfQEgF5jN1iQHYcdW3JENKPL43KQVXD3HKbEC0/yfH2Fp8KCzpMbPCunwW83S3Dmtq6yTEv4R8JDTF8dpMuWbNzkn+oFU0t9Gehey2D9+QSeErURV2FPOxWL17oh4Y+lxICbnFFDt5aLOIDuBYrzqQH7+3h5osFm0gxZruI/qM2UmbZfo8wqWvUM6GsbaUdlDH8PuwTHhvE0xcJJVbTTiGpy/WlVmrb4T4yKVh4FSN4=","ex3Kq5urHxQUs/dwbLJYGux5NKWUDuqomDBJO7NOHOL2ASekqPjSO2RF9MTMozXUBQsxi8TJbQjbdhFHg7ok4IyVYUUX8mq8aGlmmLrZnw1M5NNAtv8sgx23pCJf82HbIhEG3KsVBfjNnp+3RRkLD5TKZFLo34n9Kz9uj1+SuBZEce2m6jc6U1tfYDINtY1LaMfRk/jWUobtAy2V+zH7zSu9P5TfnP3eHqzUVJv3OZYLGV9cP1PADI6dpFYpLjccYiR3Dk3ybPPK+geXFZlrYyfwbKTWbmJpoSxGQN5fFS3tM2YZd+yJhNm6I3+blOB3AbGiKpzcm0+9KGw3ZMi8V74Po4SJOoXlER+HW75uYFCVDkbwRWNObiqvxCfV7n2GeJwNjXwFnWsDxT/1RzN49qgpwNqmRI4ViSn2+Dr8Z5L6PtWfXWx3FDLKMwx6Y0WTY4a30cs=","I6fWDRg67egItqB1mnNj2bFzhAH1TvqxYh9adms5FQAuczTC2HRrtaZnjZyDfRMhB8IZtrtq/qHjoOJRqvarsHhgc3yFg9QblWSr24PEecCCp3XJRm20TysApbLW13a08rdxNPE24NMqDm8hDrdRil8b4IAhNzpspwtoqd7tcVfuivIaSx5cqsinFE88RY4Yfy3AZk6Av7PMWMxg9mknC4D70DO98ZzgzaS35wWTj07lNPZCH+y7R5wuT5JDXeTLHN9lt3eJwbW0HhxXFZk4A1M+3T/D9WznW6Iu1Alzo5F4XXIKKYGKZZKRdv+B7JRy54a9QFtLf6iuZw9IiPgzBBbRg/fjKSUKKhb81hGdJU/1m2n0v9RLX5P9yj6OfTXyOqBvtgbN7cDVAbS9uTVlk5NsVKum3OtNjOvfuC+WD17gyfZNUXdwybmqW2vjMVjObs5s+w8="]}]},{"id":"04","version":"9c024fbd7bb766f3966c27bb095673217037443c48f54a37227a4e5abc8463b2","prediction":{"id":"9c024fbd7bb766f3966c27bb095673217037443c48f54a37227a4e5abc8463b2/prediction","salt":"15137043e02bbc29bf0c75ece5cd0dc83a35472b2d09ff41f5d3566572057cc7","commitment":"265a52db05aacaf77dd08e829fa7087adb23fc633d31e6ef11c6b8c9f107e04c","boxes":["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"]},"questions":[{"id":"9c024fbd7bb766f3966c27bb095673217037443c48f54a37227a4e5abc8463b2/0","salt":"bc431fbec2d71f34dbb4046512466215300a95e1ab4c01879089ba3ff89c5cde","commitment":"47e9bb727c170a84b1471a8244583270a1883582900a7e91c96fd8944496bc0e","boxes":["ts0mIWTVRTVjlNN+ll6n5iYbVEfJieiFuUf7VtDl9e8zXusRcmuqxCPqLSfpu/aGfZGAy87lW+mZ+nO73UL3I2n2EsAoN7pCmS3CDpYnjYrJLZOE1V+vVIKR5M6RxOynLch1LiBBt3z5hkQLMdJfrntX3/tnfnGcymeFUr61Q4B/pJbAJYLjBpLKnPTdizGgWihCbwKDv1EMDKVAiphkYWbFD/YQWtCLm6xyCvczpca3qLTt+yu9dvfbTcUwAxPLnDq1P3JLjCcZp3JiOdEqjuFocubhPmuTJtFOmVoMwe98H1+YYTBpnqn0+UuEi8hY19JPGZ28","bYnCjo5Ec7CqHl40Hn12UoohROo2yq1bdlZI3UdAS5SibOgbxt8PMC+6BM7oOObEds/tUe4fzxnMX2AdT9Edq8HELekS4zaADe5pfwxZfe4hKR1L4sDp8XooFtANRuNY+H2lzdvQGsSztwdYfdsYmVTxhrQukp7oTksA+X0LUnigllijCecDoFuJjQejl1c+MDM/uiC5mqkYz45mlvzQ9s1Rgs3JXrGX5FUS/2fUUZqS1c9Nm4yRHajPLjr4xxjAnaU7CggyrepfhfKcGw4q8iUNdM8Vj5pPEshIgXWIaov1PzhGJ3yzs9qmacOBzKSkeEWoI35+","yAEwHf+S65NVhiINNNKJNeziBRSQ/Jt2xBx4juEpGHlTuxMQQkNwJJQDEctRdtrayMUIqrZYXrdJB+PHSvS5naNWXRnnco3xJrjOaTE44j0cw6wP8/egjis9zdTNHc7fSwnIsU11Hzuk1JlAkvHQUqhOaYiGT+ApWdfnKvG+mq1xuEnZg4cLAc+A25xjcRfts5VxtdBpmWEBOje1yK9geghBMcA9bvRaAH8AhW9cSSqg6CJfBv+6TDR12v8yCstNmmb85ABrKMZsvl131gu8STSkus8FnYMSJ5nyah2S5grH9kVHiV3VW0ppXuMihKpq8CLmzCSH"]},{"id":"9c024fbd7bb766f3966c27bb095673217037443c48f54a37227a4e5abc8463b2/1","salt":"1a153152fb36e6f159b102cb34148746c48cd594dccd384244e3a27238d15d37","commitment":"f7644c8b7d6d09b4ea8b94ae0f5ae5b23aee033364243f438daa7f3c8a3f361b","boxes":["97cHzdzlxcv3bXDKjKD8AcTtpL42+zqsFeaLmdtEdbyMFcSMC1NIaPiYQIwkuF2QHTo+Yxbg5+K4TQz4Fg74wMRVJE3CrIOOnTOogvdwPGIVgYjnRysrtvA63waYNLkDQBXW6KrRwc55QERsl77RYXpe1kZXey1gDZb+stsZk8BdJwtJoYjJoWrq2spgYb6yVC5JN6DLXsV/XEnhs8oQtydw69vuqRB1YdDy4lplZkQYDaymnin033JUgbxsP7Kngc6UxYE40KVTDfeJQKnvneGWhGwqVEQi","OB1+Y7JUwPt0NesOSwIo2f1O+0EB2YRT32IKn9bpvrGcfz4nMznp+Y3QFNHJN8U1x1BqaqqgH1P+qs2CX1Qv20Xx8IsQskFL9B9xO+IIlVmCoHmCSggHEG1vpIPfrrXka8BCf+XBdh1kk6COuUHEtS+lM5v63fKeVIcyaQCOfEzpQBLQg9R0WVN8GXYWghz6Fkj526F3rUnCQOgC+yS7N0sIU8z1/bVO7LRM3C5gqfrpfcDs2uTe230JKSTXysm6uwNmtk9vnbDH1TPfu/RhyMnuBRQJ27o5","VH5pm7pRgcukWCCe00In4WayVYc/ahaCpwFltOCu65FYcxP2T1xfXwQ+CrU0WkqkO8R5AE6Ei7uFCyvT+xeuixxZROwFa5+u0MNua8mOrhtoNLazFylfxaQNcIY9QDMBmWl8NkSEAGfNOHpEskIqAVfTcdxnv4EUqK5VyJgGEssU1TzIJbGCP5lo9WujnuUPViNcKz1gC34awZI0Rg1sVivQJLUO5gmtIfeLxSq8U5TEI+RCRRXsfZ1jZ3szAysTVjIvgVRW7iztIcVTGDnCl1psmHe2dg24"]},{"id":"9c024fbd7bb766f3966c27bb095673217037443c48f54a37227a4e5abc8463b2/2","salt":"69351a03936d5c197166cad6975379aae261c7fc1d76e5e93d19302e819559a1","commitment":"9d715823e7bbe7b77d9ba0cfb90576dae9b5691976aca586298647976621712f","boxes":["QU2NvgVa/JxYMr7uFPPjjCzeDXI4KPihganlLpKzPe33GchI/E3WYF2LT2p0N4Y/fccoEtsqOGq0s9YIYbcurgOOT84dfHIFP6vmgjoAEGwhna1W5uQ5Aex5ziQi2Co/3DYdJpGrlLhEk39Lfdwu9I/gc9OJs5SdCB7BZYbj6Y2eIwBqmptvsLPad0q5AaYU6oTFWt5kRs+xmZobwY0pKYusfOHK/lW4HYHXWMm1E7crTGGK06En2IjbrtyNCipc0hDJ0MLMFeYrCsAGGwgRwmvu8+Fiqkw2","qCwxq6mUlvtqffUvCl4xa+mI7ZC2w2E5qb7JXSrNSgraFBbyQjJTDB/fI1r8oTAxWwzijkA12yg5U5XgfAqcQ+3qHnsGHbGWrpHJL+FjkucTnE8kzvN7SOrtKTRIoLLdz/zCEcwhQeMqNzWIY9fJ+sHpbbnxxa07QGl6UsdJXxHha+eoVhAEAwzLQ4XT3DOcK1f+ofgzTTKuuevk0fUsHjUlWo2654vsjGpw5nQmRSnAhLShJPuqAo8TWd/Vqk6NMkM3mQqORAMDNnkSPtB1p+5MDe8iGY7m","REOsPJaz5oG8e+4WWfH19qfIicOLwS+VXLaYKFWhNVVnA8iezTwJgTKZ8+au8U5VWyCgseuYDcJxILtTap7ffTspJLBBtqlp+4CNvwk8cQD9FtQ14+Yan/EM/G2XoTlG6ID9NM2SbJpJcYnLLCLPJ2m1ItBfwxdVgP9Rg4+NwI7MPXBri72B8fC1i6XEF8ZVL4kVGwq+5Q2C/6t5lyqvVKbTE3lKi4d36plBXcTW82VeBZfamJJ5Y3SpLHLGKNKpnGILjDfoEG0ozwSY082/h3rTFRcFDsXH"]},{"id":"9c024fbd7bb766f3966c27bb095673217037443c48f54a37227a4e5abc8463b2/3","salt":"4669731d6b65d0b062723dcd825028ec99f770515d1aa85ad60719aa0e3c8757","commitment":"4047f59b6c2589dc518c3469e0790847d2d464dbb835de48164469c9f81ee6ea","boxes":["l/De1zYCiz4Ze5sMjzwD04nEHZPZGYiQHhouJqpMBqv9Y9NWzM1sVGH9O7rQb1Oe7duCrusrkvJz+u9MHjh6+tXNFkVUqd2aVnaPb9V/mZxUsZbmLmTNqxjP7hdgzlw445u/gQ5TKpELYpdJx4U/10e4BEQ7w2HAwjvunoFMAEH205dx5esx8bIaJkyKIfN0i4Avfa5nRgy067BfZzq9m7uwo/IpzHX2HBetK9uriIV/TAHaAMMiigSIkWgRGPBWdqF9wRa9hWPjV77CzzI8J1edGETEx4ey0KooE2KNr0ZkkRc6w1tFAQvXnZ1ki1Gle6A+Eeh8pigudsHxUAMxfknLuRBuTOPOluNdSUWEntEqih6vNJ2oQMefLW8wDt9pvVGts1CMHy9eonw9B/2rc6vg0Po83CiCNufplfFDKSw2/PXMB6wEchqMsHydc92NMS/zYagC/o2JeyOEZRFcXQiq8YSHyU1eoqzk5rM=","1TH/83ByZDHiJNDdK2XR0pMJ84kiWF8gfwyaC52zm30W3/YfJ/4+kFANtuT0b/08Ow1OoFZZCbEreGILfpIcgvKGcDiy9hEviSAQ7PAFS+cWyWy+gjyrIDiQYSjGmZw7gT+mBI4vJxexbJfNHpmy+hZ0xmVWIaQi0wnSg6jOjDQJYTeMyBJyejdMpTxpK9TO7BR2tGo6XfvHQV1WqgsQ9Dmp+8lEK3Twcm32VdgX1U3DaVfp0PkgssFT6uYg9y5QvSILH3+565ubpiERUPJBjz/UNYQg44UHgORNpCk5K/GSb6D53VIdatSzcM3+sx4taAdddI0L/cU+YtxF4LkD9HrfSFaCUiw/2J2BtzK1ZR6KUkuOIkwF0aFFAInLPv0M9DXCuXBVm4+b1DasxYSmHjp4mtI0rVk5Co+BuhfubToJcVKi51SU7JbPMR2Wn1GWJy8h/jB8xbkVllxKl/54hWcTQAmJoqnlXN/Wea0=","PI6kwtHNt+/KJwEW/cenFZ/ppXMw9HxvehZChjyf7CaBduKj/VyVkCl3/YC9P//v6DXc2KUO7wrM+SojvKG9ILZuefTSLr+56cFIEfumTkMES/DEApMhXLaXruSegROkNZBH1//xrkoG9JqMgDrQDVSrdoqZ6c9BQScFcnPD4EI0es975VK/Fff59Z4qsqN6myAkyebOzBIQysJ6UmS+c6b9sxZH9F4mVk/3RMqslYgwG4q6iMHoZC7GxVw8qsSuCUoKhd1d5EHymCLTuCZT76QaLGywarV63BXze12f5r+Syj7i3pD2drU7VO+t6Dgut+ZDBaGWmjLZeiPUEGGlCg0hSElulaM2fx2PzUqIiTypILwkIoOe9/xcbhwZTEXWY83mGAGNe2r3R5M2cNvVz6fP2wtppzyV7yWbKm62ebSI97oLMj6rBhW08SdRR7jrDOpmcH+jRqNUrCs7A3jod0DeRuo5tqM1xfLY/Qc="]}]}]};
startBook(book, readerCodec(), historyFor(book.id, () => localStorage), runner, stateDrawing, atValue);
const projectLink = document.getElementById('project-link');
if (projectLink && (location.pathname === '/courses/' + book.id + '/' || location.pathname === '/courses/' + book.id + '/index.html')) {
  projectLink.href = '/' + book.id + '.html';
  projectLink.hidden = false;
}
const picker = document.getElementById('languages');
if (picker) {
  const syncGlobe = () => {
    picker.open = false;
    const h = /^#(?:lesson-[a-z0-9]{1,3}|notes|contents)$/.test(location.hash) ? location.hash : '';
    for (const a of picker.querySelectorAll('a')) a.hash = h;
  };
  syncGlobe();
  window.addEventListener('hashchange', syncGlobe);
  document.addEventListener('keydown', e => {
    if (picker.open && e.key === 'Escape') { picker.open = false; picker.querySelector('summary').focus(); }
  });
  document.addEventListener('click', e => { if (!picker.contains(e.target)) picker.open = false; });
}
})();
