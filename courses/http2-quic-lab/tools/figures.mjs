#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as NET from '../net-transport.js';

const here = dirname(fileURLToPath(import.meta.url));
const figuresDir = join(here, '..', 'lessons', 'figures');
const checkOnly = process.argv.includes('--check');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function wrapSvg(w, h, desc, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(desc)}">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect width="${w}" height="${h}" fill="#FAF8F4"/>`,
    ...body.map((l) => '  ' + l),
    `</svg>`,
    '',
  ].join('\n');
}

function buildAll() {
  const out = {};

  // 01: HOL blocking HTTP/2 vs QUIC
  {
    const h2 = NET.simulatePageLoad({ transport: 'h2', rttMs: 100, lossPct: 2, assets: 6, seed: 1 });
    const h3 = NET.simulatePageLoad({ transport: 'h3', rttMs: 100, lossPct: 2, assets: 6, seed: 1 });
    out['01-hol-blocking.svg'] = wrapSvg(496, 210, `With 1 lost packet at 100 ms RTT, HTTP/2 stalls ${h2.stalledCount} of 6 streams until ${h2.pageComplete} ms, while HTTP/3 over QUIC stalls only ${h3.stalledCount} stream and finishes the other 5 at ${h3.firstAssetDone} ms.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#1f4e79">6 files, 100 ms RTT, 1 lost packet (2% loss)</text>`,
      `<rect x="16" y="48" width="224" height="106" fill="#f9d2d2" stroke="#b23a3a"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#b23a3a">HTTP/2 on 1 TCP pipe</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">stalled: ${h2.stalledCount} of ${h2.assets} files</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">first done: ${h2.firstAssetDone} ms</text>`,
      `<text x="28" y="136" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">page done:  ${h2.pageComplete} ms</text>`,
      `<rect x="256" y="48" width="224" height="106" fill="#dff0e2" stroke="#2f7d4a"/>`,
      `<text x="268" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#2f7d4a">HTTP/3 over QUIC</text>`,
      `<text x="268" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">stalled: ${h3.stalledCount} of ${h3.assets} files</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">first 5:    ${h3.firstAssetDone} ms</text>`,
      `<text x="268" y="136" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">last 1:     ${h3.pageComplete} ms</text>`,
      `<text x="16" y="184" font-family="Georgia,serif" font-size="12.5" fill="#5d574e">One TCP buffer stalls all 6; QUIC buffers each stream separately.</text>`,
    ]);
  }

  // 02: HTTP/1.1 keep-alive & 6 connections
  {
    const serial = NET.h1Timeline({ connections: 1, keepAlive: false, rttMs: 100 });
    const parallel = NET.h1Timeline({ connections: 6, keepAlive: true, rttMs: 100 });
    const pipelined = NET.h1Timeline({ connections: 1, keepAlive: true, pipelined: true, slowStream: 2, rttMs: 100 });
    out['02-h1-workaround.svg'] = wrapSvg(440, 200, `HTTP/1.1 takes ${serial.pageComplete} ms on 1 connection without keep-alive, ${pipelined.pageComplete} ms pipelined behind a slow stream 2, and ${parallel.pageComplete} ms across 6 connections.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">HTTP/1.1 timelines for 6 files (100 ms RTT)</text>`,
      `<text x="16" y="66" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">1 conn, keep-alive off:     ${serial.pageComplete} ms</text>`,
      `<rect x="275" y="52" width="150" height="18" fill="#f9d2d2" stroke="#b23a3a"/>`,
      `<text x="16" y="102" font-family="Menlo,monospace" font-size="12" fill="#b7791f">1 conn, pipelined (s2 slow): ${pipelined.pageComplete} ms</text>`,
      `<rect x="275" y="88" width="62" height="18" fill="#f5e3c6" stroke="#b7791f"/>`,
      `<text x="16" y="138" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">6 conns, keep-alive on:      ${parallel.pageComplete} ms</text>`,
      `<rect x="275" y="124" width="25" height="18" fill="#dff0e2" stroke="#2f7d4a"/>`,
      `<text x="16" y="176" font-family="Georgia,serif" font-size="13" fill="#5d574e">Six connections avoid app HOL blocking at the cost of 6 handshakes.</text>`,
    ]);
  }

  // 03: Binary framing
  {
    const frame = NET.encodeFrame({ type: NET.FRAME_TYPES.DATA, streamId: 3, payload: [1, 2, 3, 4] });
    const hex = Array.from(frame.slice(0, 9), (b) => b.toString(16).padStart(2, '0')).join(' ');
    const frames = NET.interleave([{ id: 1, bytes: new Uint8Array(12) }, { id: 3, bytes: new Uint8Array(12) }], 6);
    out['03-binary-framing.svg'] = wrapSvg(440, 200, `A 4-byte DATA frame on stream 3 encodes the 9-byte header ${hex}, and round-robin 6-byte chunking emits ${frames.length} frames.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">HTTP/2 9-byte frame header &amp; round-robin interleaving</text>`,
      `<rect x="16" y="48" width="408" height="44" fill="#ffffff" stroke="#1f4e79"/>`,
      `<text x="26" y="75" font-family="Menlo,monospace" font-size="13" fill="#1d1a16">Header (9B): ${hex}</text>`,
      `<text x="16" y="118" font-family="Menlo,monospace" font-size="12" fill="#1f4e79">length=00 00 04 | type=00 (DATA) | flags=00 | R+id=00 00 00 03</text>`,
      `<text x="16" y="146" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">Round-robin (12B each, chunk 6): ${frames.map((f) => 's' + f.streamId).join(' -> ')}</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#5d574e">Every frame carries its STREAM_ID, letting one TCP pipe interleave streams.</text>`,
    ]);
  }

  // 04: HPACK vs QPACK
  {
    const t = NET.makeHpackTable();
    const bA = NET.hpackEncode([['cookie', 'id=7']], t);
    const bB = NET.hpackEncode([['cookie', 'id=7']], t);
    const badOrder = NET.hpackDecodeSequence([bA, bB], [1, 0])[0];
    const qWait = NET.qpackDecode({ requiredInsertCount: 3, headers: [['cookie', 'id=7']] }, 2);
    out['04-hpack-qpack.svg'] = wrapSvg(440, 200, `Decoding HPACK block B before A errors (${badOrder.error}), while QPACK with requiredInsertCount 3 at insertCount 2 returns blocked ${qWait.blocked}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">Header compression order: HPACK vs. QPACK</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f9d2d2" stroke="#b23a3a"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#b23a3a">HPACK out-of-order [B, A]</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">block B refs idx 62</text>`,
      `<text x="28" y="118" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">ok: ${badOrder.ok}</text>`,
      `<text x="28" y="138" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">${badOrder.error.slice(0, 22)}</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#2f7d4a"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#2f7d4a">QPACK (req=3, seen=2)</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">encoder stream async</text>`,
      `<text x="240" y="118" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">blocked: ${qWait.blocked}</text>`,
      `<text x="240" y="138" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">waits for insert #3</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#5d574e">QPACK tags each block with requiredInsertCount so early blocks wait safely.</text>`,
    ]);
  }

  // 05: Flow control stalls
  {
    const fc = NET.flowControl({
      connectionWindow: 32768,
      streamWindow: 65536,
      chunk: 16384,
      streams: [{ id: 1, bytes: 20480 }, { id: 3, bytes: 20480 }, { id: 5, bytes: 20480 }],
    });
    out['05-flow-control.svg'] = wrapSvg(440, 200, `With 32 KB connection window and 64 KB stream windows, streams 1, 3, and 5 send ${fc.sent[1]/1024} KB, ${fc.sent[3]/1024} KB, and ${fc.sent[5]/1024} KB before stalling (${fc.stalled[0].reason}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">Flow control: 32 KB connection window vs. 64 KB stream windows</text>`,
      `<rect x="16" y="48" width="408" height="104" fill="#f9d2d2" stroke="#b23a3a"/>`,
      `<text x="28" y="74" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">Stream 1 sent: ${fc.sent[1] / 1024} KB / 20 KB  (stalled: ${fc.stalled[0].reason})</text>`,
      `<text x="28" y="100" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">Stream 3 sent: ${fc.sent[3] / 1024} KB / 20 KB  (stalled: ${fc.stalled[1].reason})</text>`,
      `<text x="28" y="126" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">Stream 5 sent:  ${fc.sent[5] / 1024} KB / 20 KB  (deadlock=${fc.deadlock})</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#5d574e">Every DATA byte spends from both windows; stream 0 blocks all streams.</text>`,
    ]);
  }

  // 06: QUIC independent buffers + header protection
  {
    const pkts = Array.from({ length: 12 }, (_, i) => ({ pn: i + 1, streamId: (i % 3) + 1, bytes: new Uint8Array(100) }));
    const lost = new Set([5]);
    const t = NET.tcpDeliver(pkts, lost, 100);
    const q = NET.quicDeliver(pkts, lost, 100);
    const tDone = Object.keys(t).filter((id) => !t[id].waiting);
    const qDone = Object.keys(q).filter((id) => !q[id].waiting);
    const wire = NET.protectPacketNumber(0x1234, 0x5a5a);
    out['06-quic-buffers.svg'] = wrapSvg(440, 200, `Losing packet 5 (stream 2) lets ${qDone.length} streams finish at 100 ms under QUIC vs ${tDone.length} under TCP; pn 0x1234 XOR 0x5a5a protects as 0x${wire.toString(16)}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">12 packets (streams 1,2,3 rotating), packet 5 (stream 2) lost</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f9d2d2" stroke="#b23a3a"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#b23a3a">TCP shared buffer</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">done at 100ms: ${tDone.length} streams</text>`,
      `<text x="28" y="118" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">pkts 6-12 blocked</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#2f7d4a"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#2f7d4a">QUIC per-stream buffers</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">done at 100ms: [${qDone.join(',')}]</text>`,
      `<text x="240" y="118" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">pn 0x1234^0x5a5a=0x${wire.toString(16)}</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#5d574e">Per-stream buffers skip the hole; XOR masks hide packet numbers from middleboxes.</text>`,
    ]);
  }

  // 07: Handshake 0-RTT / 1-RTT
  {
    const tcpTls = NET.handshakeRtts({ stack: 'tcp+tls13', resumed: false });
    const quicFresh = NET.handshakeRtts({ stack: 'quic', resumed: false });
    const quicRes = NET.handshakeRtts({ stack: 'quic', resumed: true });
    const getOk = NET.zeroRttGuard({ method: 'GET', zeroRtt: true });
    const postGuard = NET.zeroRttGuard({ method: 'POST', zeroRtt: true });
    out['07-handshake-0rtt.svg'] = wrapSvg(440, 200, `Fresh TCP+TLS 1.3 takes ${tcpTls} RTT, fresh QUIC takes ${quicFresh} RTT, and resumed QUIC takes ${quicRes} RTT; 0-RTT accepts GET (${getOk.accepted}) and rejects POST (retryAfter1Rtt=${postGuard.retryAfter1Rtt}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">Handshake RTTs &amp; 0-RTT replay guard</text>`,
      `<text x="16" y="64" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">TCP + TLS 1.3 (fresh):   ${tcpTls} RTTs (1 TCP + 1 TLS)</text>`,
      `<text x="16" y="94" font-family="Menlo,monospace" font-size="12" fill="#1f4e79">QUIC (fresh 1-RTT):      ${quicFresh} RTT (merged)</text>`,
      `<text x="16" y="124" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">QUIC (resumed 0-RTT):    ${quicRes} RTT (first packet carries GET)</text>`,
      `<text x="16" y="156" font-family="Menlo,monospace" font-size="12" fill="#1d1a16">0-RTT guard: GET accepted=${getOk.accepted} | POST retryAfter1Rtt=${postGuard.retryAfter1Rtt}</text>`,
      `<text x="16" y="182" font-family="Georgia,serif" font-size="13" fill="#5d574e">Only safe idempotent methods ride 0-RTT because captured packets can replay.</text>`,
    ]);
  }

  // 08: Capstone migration
  {
    const cap = NET.capstone({ lossPct: 2, rttMs: 100, assets: 6, switchAtMs: 50, seed: 1 });
    out['08-connection-migration.svg'] = wrapSvg(440, 200, `Switching Wi-Fi to cellular at 50 ms with 2% loss finishes in ${cap.h3.pageComplete} ms on HTTP/3 over QUIC vs ${cap.h2.pageComplete} ms on HTTP/2 and ${cap.h1.pageComplete} ms on HTTP/1.1.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#1f4e79">Capstone: Wi-Fi to cellular switch at 50 ms (2% loss, 100 ms RTT)</text>`,
      `<text x="16" y="66" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">HTTP/1.1 (TCP): ${cap.h1.pageComplete} ms (reset=${cap.h1.migration.reset}, restarted=${cap.h1.migration.restarted})</text>`,
      `<text x="16" y="102" font-family="Menlo,monospace" font-size="12" fill="#b23a3a">HTTP/2   (TCP): ${cap.h2.pageComplete} ms (reset=${cap.h2.migration.reset}, restarted=${cap.h2.migration.restarted})</text>`,
      `<text x="16" y="138" font-family="Menlo,monospace" font-size="12" fill="#2f7d4a">HTTP/3  (QUIC): ${cap.h3.pageComplete} ms (cid=${cap.h3.migration.connectionId}, pathVal=${cap.h3.migration.delayMs} ms)</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#5d574e">Connection IDs survive IP changes after a 1-RTT path validation challenge.</text>`,
    ]);
  }

  return out;
}

const files = buildAll();
if (checkOnly) {
  let bad = 0;
  for (const [name, svg] of Object.entries(files)) {
    const p = join(figuresDir, name);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== svg) {
      console.error(`Mismatch or missing: ${name}`);
      bad++;
    }
  }
  if (bad) process.exit(1);
  console.log(`http2-quic-lab figures: ${Object.keys(files).length} SVGs verified.`);
} else {
  mkdirSync(figuresDir, { recursive: true });
  for (const [name, svg] of Object.entries(files)) {
    writeFileSync(join(figuresDir, name), svg, 'utf8');
  }
  console.log(`http2-quic-lab figures: wrote ${Object.keys(files).length} SVGs.`);
}
