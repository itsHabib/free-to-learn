import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import * as net from '../net-transport.js';
import { lessons, JARGON, PITCH_WORDS } from '../lessons.js';

const root = fileURLToPath(new URL('..', import.meta.url));

test('lesson 1 hook: H1 vs H2 vs QUIC at 2% loss over 100 ms RTT', () => {
  const h1 = net.simulatePageLoad({ transport: 'h1', lossPct: 2 });
  const h2 = net.simulatePageLoad({ transport: 'h2', lossPct: 2 });
  const h3 = net.simulatePageLoad({ transport: 'h3', lossPct: 2 });
  assert.equal(h1.losses, 1);
  assert.equal(h1.connections, 6);
  assert.equal(h1.stalledCount, 1);
  assert.equal(h1.pageComplete, 400);
  assert.equal(h1.streams.filter(s => s.end === 100).length, 5);
  assert.equal(h2.connections, 1);
  assert.equal(h2.stalledCount, 6);
  assert.equal(h2.pageComplete, 400);
  assert.equal(h2.firstAssetDone, 400);
  assert.equal(h3.stalledCount, 1);
  assert.equal(h3.pageComplete, 400);
  assert.equal(h3.firstAssetDone, 100);
});

test('no loss: every transport finishes in one RTT', () => {
  for (const transport of ['h1', 'h2', 'h3']) {
    const r = net.simulatePageLoad({ transport, lossPct: 0 });
    assert.equal(r.pageComplete, 100, transport);
    assert.equal(r.stalledCount, 0, transport);
  }
});

test('HTTP/2 stall is independent of stream count (lesson 1 transfer)', () => {
  const r = net.simulatePageLoad({ transport: 'h2', lossPct: 2, assets: 10 });
  assert.equal(r.streams.filter(s => s.end === 400).length, 10);
});

test('HTTP/1.1 keep-alive, 6-connection and pipelining timelines', () => {
  assert.equal(net.h1Timeline({ connections: 1, keepAlive: false }).pageComplete, 1200);
  assert.equal(net.h1Timeline({ connections: 1, keepAlive: true }).pageComplete, 700);
  assert.equal(net.h1Timeline({ assets: 4, connections: 2, keepAlive: true }).pageComplete, 300);
  const six = net.h1Timeline({ connections: 6, keepAlive: true, slowIndex: 1 });
  assert.equal(six.streams.filter(s => s.end > 200).length, 1);
  const pipe = net.h1Timeline({ pipelining: true, slowIndex: 1 });
  assert.equal(pipe.streams.filter(s => s.held).length, 4);
  assert.equal(pipe.pageComplete, 400);
});

test('HTTP/2 frame header round-trips with STREAM_ID', () => {
  const bytes = net.encodeFrame({ type: net.FRAME_TYPES.DATA, streamId: 3, payload: [1, 2, 3, 4] });
  assert.deepEqual(bytes.slice(0, 3), [0, 0, 4]);
  assert.equal(bytes.length, 13);
  const [f] = net.decodeFrames(bytes);
  assert.equal(f.streamId, 3);
  assert.equal(f.typeName, 'DATA');
  assert.deepEqual(f.payload, [1, 2, 3, 4]);
  assert.throws(() => net.encodeFrame({ type: 0, streamId: 2 ** 31, payload: [] }), RangeError);
});

test('interleave and reassemble streams (lesson 3 transfer)', () => {
  const a = { id: 1, bytes: Array.from({ length: 12 }, (_, i) => i) };
  const b = { id: 3, bytes: Array.from({ length: 12 }, (_, i) => 100 + i) };
  const frames = net.interleave([a, b], 6);
  assert.equal(frames.length, 4);
  assert.equal(frames[2].streamId, 1);
  const back = net.reassemble(frames);
  assert.deepEqual(back[1], a.bytes);
  assert.deepEqual(back[3], b.bytes);
});

test('HPACK: dynamic table indexes are order-dependent', () => {
  const enc = net.makeHpackTable();
  const A = net.hpackEncode([[':method', 'GET'], ['cookie', 'id=7']], enc);
  const B = net.hpackEncode([[':method', 'GET'], ['cookie', 'id=7']], enc);
  assert.deepEqual(A[0], { kind: 'indexed', index: 2 });
  assert.equal(A[1].kind, 'literal-indexed');
  assert.deepEqual(B[1], { kind: 'indexed', index: 62 });
  const inOrder = net.hpackDecodeSequence([A, B], [0, 1]);
  assert.ok(inOrder.every(r => r.ok));
  assert.deepEqual(inOrder[1].headers[1], ['cookie', 'id=7']);
  const outOfOrder = net.hpackDecodeSequence([A, B], [1, 0]);
  assert.equal(outOfOrder[0].ok, false);
  assert.match(outOfOrder[0].error, /index 62/);
});

test('HPACK: out-of-order with a different earlier literal decodes the WRONG header silently', () => {
  const enc = net.makeHpackTable();
  const A = net.hpackEncode([['cookie', 'id=7']], enc);
  const B = net.hpackEncode([['cookie', 'id=7']], enc);
  const C = net.hpackEncode([['x-trace', 'abc']], enc);
  // decoder sees C, then B: index 62 now points at x-trace, not cookie
  const r = net.hpackDecodeSequence([A, B, C], [2, 1]);
  assert.equal(r[1].ok, true);
  assert.deepEqual(r[1].headers[0], ['x-trace', 'abc']);
});

test('QPACK: early block waits instead of mis-decoding', () => {
  const block = { requiredInsertCount: 3, headers: [['cookie', 'id=7']] };
  assert.deepEqual(net.qpackDecode(block, 2), { blocked: true, waitingFor: 3 });
  assert.equal(net.qpackDecode(block, 3).blocked, false);
});

test('flow control: connection window stalls streams whose own windows have room', () => {
  const KB = 1024;
  const r = net.flowControl({ connectionWindow: 32 * KB, streamWindow: 64 * KB, chunk: 16 * KB,
    streams: [{ id: 1, bytes: 20 * KB }, { id: 3, bytes: 20 * KB }, { id: 5, bytes: 20 * KB }] });
  assert.equal(r.done, false);
  assert.equal(r.deadlock, true);
  assert.equal(r.stalled.length, 3);
  assert.ok(r.stalled.every(s => s.reason === 'connection window 0'));
});

test('flow control: stream windows stall before the connection window (lesson 5 transfer)', () => {
  const KB = 1024;
  const r = net.flowControl({ connectionWindow: 100 * KB, streamWindow: 10 * KB, chunk: 16 * KB,
    streams: [{ id: 1, bytes: 30 * KB }, { id: 3, bytes: 30 * KB }] });
  assert.equal(r.deadlock, true);
  assert.ok(r.stalled.every(s => s.reason === 'stream window 0'));
  assert.equal(r.sent[1], 10 * KB);
});

test('flow control: a WINDOW_UPDATE on stream 0 releases the deadlock', () => {
  const KB = 1024;
  const r = net.flowControl({ connectionWindow: 32 * KB, streamWindow: 64 * KB, chunk: 16 * KB,
    streams: [{ id: 1, bytes: 20 * KB }, { id: 3, bytes: 20 * KB }],
    updates: [{ streamId: null, increment: 64 * KB }] });
  assert.equal(r.done, true);
  assert.equal(r.deadlock, false);
});

test('QUIC isolates a hole to one stream; TCP holds everything behind it', () => {
  const packets = Array.from({ length: 12 }, (_, i) => ({ pn: i + 1, streamId: (i % 3) + 1, bytes: new Array(100).fill(0) }));
  const q = net.quicDeliver(packets, new Set([5]));
  const t = net.tcpDeliver(packets, new Set([5]));
  assert.equal(q[1].waiting, 0);
  assert.equal(q[3].waiting, 0);
  assert.ok(q[2].waiting > 0);
  assert.equal(q[2].done, 400);
  assert.equal(q[1].done, 100);
  assert.ok(t[1].waiting > 0 && t[2].waiting > 0 && t[3].waiting > 0);
  assert.equal(t[1].readable, 200);
});

test('QUIC: losses on every stream help nothing (lesson 6 transfer)', () => {
  const packets = Array.from({ length: 8 }, (_, i) => ({ pn: i + 1, streamId: (i % 2) + 1, bytes: [0] }));
  const q = net.quicDeliver(packets, new Set([3, 4]));
  assert.ok(q[1].waiting > 0 && q[2].waiting > 0);
});

test('packet-number protection hides the number and round-trips', () => {
  const wire = net.protectPacketNumber(1234, 0x3a7c);
  assert.notEqual(wire, 1234);
  assert.equal(net.unprotectPacketNumber(wire, 0x3a7c), 1234);
});

test('handshake RTTs: TCP+TLS 1.3 vs QUIC, fresh vs resumed', () => {
  assert.equal(net.handshakeRtts({ stack: 'tcp+tls13' }), 2);
  assert.equal(net.handshakeRtts({ stack: 'tcp+tls13', resumed: true }), 1);
  assert.equal(net.handshakeRtts({ stack: 'quic' }), 1);
  assert.equal(net.handshakeRtts({ stack: 'quic', resumed: true }), 0);
});

test('0-RTT replay guard accepts safe methods only', () => {
  assert.equal(net.zeroRttGuard({ zeroRtt: true, method: 'GET' }).accepted, true);
  assert.equal(net.zeroRttGuard({ zeroRtt: true, method: 'HEAD' }).accepted, true);
  const post = net.zeroRttGuard({ zeroRtt: true, method: 'POST' });
  assert.equal(post.accepted, false);
  assert.equal(post.retryAfter1Rtt, true);
  assert.equal(net.zeroRttGuard({ zeroRtt: false, method: 'POST' }).accepted, true);
  const replayed = net.replay(Array.from({ length: 50 }, () => ({ zeroRtt: true, method: 'HEAD', path: '/' })));
  assert.equal(replayed.sideEffects, 0);
  const bad = net.replay(Array.from({ length: 3 }, () => ({ zeroRtt: true, method: 'POST', path: '/pay' })));
  assert.equal(bad.sideEffects, 0);
});

test('connection migration keeps the QUIC connection ID; TCP resets', () => {
  const from = { ip: '10.0.0.5', port: 50000 }, to = { ip: '100.64.1.9', port: 41000 };
  const q = net.migrate({ transport: 'h3', from, to, connectionId: 'c0ffee' });
  assert.equal(q.survives, true);
  assert.equal(q.connectionId, 'c0ffee');
  assert.equal(q.pathValidation, true);
  assert.equal(q.delayMs, 100);
  const t = net.migrate({ transport: 'h2', from, to });
  assert.equal(t.survives, false);
  assert.equal(t.restarted, 6);
  assert.equal(t.connectionId, null);
  assert.equal(net.migrate({ transport: 'h2', from, to: from }).survives, true);
});

test('capstone: HTTP/3 finishes first under Wi-Fi to cell switch with loss', () => {
  const r = net.capstone({ lossPct: 2, switchAtMs: 50 });
  assert.ok(r.h3.pageComplete < r.h2.pageComplete);
  assert.ok(r.h3.pageComplete < r.h1.pageComplete);
  assert.equal(r.h3.pageComplete, 500);
  assert.equal(r.h2.pageComplete, 650);
  assert.equal(net.capstone({ lossPct: 0 }).h3.pageComplete, 200);
});

// ---------- static CSP scan ----------
test('index.html has zero inline script, style= or on*= attributes', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  for (const m of scripts) {
    assert.match(m[1], /\bsrc=/, 'script tag without src');
    assert.equal(m[2].trim(), '', 'inline script body');
  }
  assert.doesNotMatch(html, /\sstyle\s*=/i);
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
  assert.doesNotMatch(html, /javascript:/i);
});

test('JS never sets inline style or on* attributes or uses innerHTML', () => {
  for (const f of ['course.js', 'lessons.js', 'net-transport.js']) {
    const src = readFileSync(join(root, f), 'utf8');
    assert.doesNotMatch(src, /\.innerHTML|outerHTML|insertAdjacentHTML/, f);
    assert.doesNotMatch(src, /setAttribute\(\s*['"]style['"]/, f);
    assert.doesNotMatch(src, /setAttribute\(\s*['"]on/, f);
    assert.doesNotMatch(src, /\.style\.\w+\s*=/, f);
    assert.doesNotMatch(src, /\bnew Function\b|\beval\(/, f);
  }
});

test('serve.mjs sends a self-only CSP', async () => {
  const src = readFileSync(join(root, 'serve.mjs'), 'utf8');
  assert.match(src, /script-src 'self'/);
  assert.match(src, /style-src 'self'/);
  assert.doesNotMatch(src, /unsafe-inline/);
});

// ---------- lesson text rules ----------
const bodyText = b => b.kind === 'code' ? '' : [b.text, b.question, b.reveal, b.explain, b.caption, ...(b.options || [])].filter(Boolean).join(' ');

test('eight lessons, each with a prediction, a sim, a code slice and a transfer check', () => {
  assert.equal(lessons.length, 8);
  for (const L of lessons) {
    const kinds = L.blocks.map(b => b.kind);
    for (const k of ['predict', 'sim', 'code', 'transfer']) assert.ok(kinds.includes(k), `${L.id} lacks ${k}`);
    assert.ok(kinds.indexOf('predict') < kinds.indexOf('sim'), `${L.id}: predict before sim`);
    assert.equal(kinds[kinds.length - 1], 'transfer', `${L.id} ends with transfer check`);
  }
});

test('code slices are at most 6 lines and 44 characters wide', () => {
  for (const L of lessons) for (const b of L.blocks) {
    if (b.kind !== 'code') continue;
    assert.ok(b.lines.length <= 6, `${L.id} code block has ${b.lines.length} lines`);
    for (const line of b.lines) assert.ok(line.length <= 44, `${L.id}: "${line}" is ${line.length} wide`);
  }
});

test('every jargon term is defined at its first appearance', () => {
  const seen = new Set();
  for (const L of lessons) for (const b of L.blocks) {
    const text = bodyText(b);
    for (const term of JARGON) {
      if (seen.has(term)) continue;
      const re = new RegExp(`(^|[^\\w-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\w-]|$)`);
      if (!re.test(text)) continue;
      assert.ok(b.kind === 'define' && b.term === term, `${L.id}: "${term}" used before its define block (in a ${b.kind} block)`);
      seen.add(term);
    }
  }
  for (const term of JARGON) assert.ok(seen.has(term), `"${term}" never defined`);
});

test('define blocks contain their term and are unique', () => {
  const terms = new Set();
  for (const L of lessons) for (const b of L.blocks) {
    if (b.kind !== 'define') continue;
    assert.ok(b.text.includes(b.term), `${L.id}: define for ${b.term} does not contain it`);
    assert.ok(!terms.has(b.term), `${b.term} defined twice`);
    terms.add(b.term);
  }
});

test('no closing pitch anywhere in lesson text', () => {
  for (const L of lessons) {
    const all = L.blocks.map(bodyText).join(' ').toLowerCase();
    for (const w of PITCH_WORDS) assert.ok(!all.includes(w), `${L.id} contains "${w}"`);
    const last = L.blocks[L.blocks.length - 1];
    assert.equal(last.kind, 'transfer');
  }
});

test('prose budget: <=120 words before the first interactive block, <=180 per block', () => {
  for (const L of lessons) {
    let before = 0;
    for (const b of L.blocks) {
      if (b.kind === 'predict' || b.kind === 'sim') break;
      before += bodyText(b).split(/\s+/).filter(Boolean).length;
    }
    assert.ok(before <= 120, `${L.id}: ${before} words before first interaction`);
    for (const b of L.blocks) {
      const n = bodyText(b).split(/\s+/).filter(Boolean).length;
      assert.ok(n <= 180, `${L.id}: block of ${n} words`);
    }
  }
});

test('lesson 1 opens with the concrete 6-asset, 100 ms, 2% case', () => {
  const first = lessons[0].blocks.slice(0, 2).map(bodyText).join(' ');
  assert.match(first, /six files/);
  assert.match(first, /100 ms/);
  assert.match(first, /Two in every hundred/);
});

test('every predict and transfer block has a valid answer index', () => {
  for (const L of lessons) for (const b of L.blocks) {
    if (b.kind !== 'predict' && b.kind !== 'transfer') continue;
    assert.ok(Number.isInteger(b.answer) && b.answer >= 0 && b.answer < b.options.length, `${L.id}/${b.id}`);
    assert.ok((b.reveal || b.explain || '').length > 20, `${L.id}/${b.id} needs an explanation`);
  }
});

test('repository has no stray inline-styled files', () => {
  const files = readdirSync(root).filter(f => f.endsWith('.html') && !f.startsWith('._'));
  assert.deepEqual(files, ['index.html']);
});

// Wave 7 held-out transfer cases (answered correctly by blind readers seeing only lessons.js).
test('held-out: stream 1 drains a 30 KB connection window, later icons get 0 bytes', () => {
  const KB = 1024;
  const first = net.flowControl({ connectionWindow: 30 * KB, streamWindow: 64 * KB, chunk: 16 * KB,
    streams: [{ id: 1, bytes: 1024 * KB }] });
  assert.equal(first.sent[1], 30 * KB);
  assert.equal(first.stalled[0].reason, 'connection window 0');
  const icons = net.flowControl({ connectionWindow: 0, streamWindow: 64 * KB,
    streams: [{ id: 3, bytes: 2 * KB }, { id: 5, bytes: 2 * KB }] });
  assert.equal(icons.sent[3] + icons.sent[5], 0);
  assert.ok(icons.stalled.every(s => s.reason === 'connection window 0'));
});

test('held-out: lost QPACK insert blocks only the block that names it', () => {
  assert.equal(net.qpackDecode({ requiredInsertCount: 1, headers: [] }, 0).blocked, true);
  assert.equal(net.qpackDecode({ requiredInsertCount: 0, headers: [] }, 0).blocked, false);
});

const prose = lessons.map(l => l.blocks.map(b => [b.text, b.question, b.reveal, b.explain, b.caption].join(' ')).join(' ')).join(' ');
test('cold-read fixes: terms readers flagged are glossed in the lessons', () => {
  for (const phrase of ['the handshake', 'round-robin order (one frame per stream in turn)', 'the encoder stream',
    'a middlebox (a router or firewall', 'R, is reserved', 'HEAD, which is GET without the body', '(1 TCP + 1 TLS)',
    'QUIC keeps the same two kinds of limit']) assert.ok(prose.includes(phrase), phrase);
});

test('flow lesson starves the same stream ids its prediction uses (1, 3, 5)', () => {
  const flow = lessons.find(l => l.id === 'flow').blocks.map(b => b.text || '').join(' ');
  assert.ok(flow.includes('starve streams 3 and 5'));
  assert.ok(!flow.includes('streams 2 and 3'));
});
