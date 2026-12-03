#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as NET from '../net-sim.js';
import * as BBR from '../bbr.js';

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

  // 01: Bufferbloat Cubic vs BBR on 512 buffer
  {
    const rc = NET.simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc: 'cubic' }], durationMs: 25000, sampleEvery: 100 });
    const rb = NET.simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc: 'bbr' }], durationMs: 25000, sampleEvery: 100 });
    const steadyRttC = Math.round(rc.flows[0].steady.avgRtt);
    const steadyRttB = Math.round(rb.flows[0].steady.avgRtt);
    out['01-bufferbloat.svg'] = wrapSvg(420, 210, 'With a 512-packet router buffer on 10 Mbps, Cubic holds a steady ~690 ms RTT while BBR keeps steady RTT near 80 ms.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">512-packet buffer: Cubic vs. BBR</text>`,
      `<rect x="16" y="48" width="186" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="74" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#8a1c1c">Cubic</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Steady RTT: ${steadyRttC} ms</text>`,
      `<text x="28" y="120" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Rate: ${rc.flows[0].steady.throughputMbps.toFixed(1)} Mbps</text>`,
      `<rect x="218" y="48" width="186" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="230" y="74" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#1a6b2f">BBR</text>`,
      `<text x="230" y="98" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Steady RTT: ${steadyRttB} ms</text>`,
      `<text x="230" y="120" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Rate: ${rb.flows[0].steady.throughputMbps.toFixed(1)} Mbps</text>`,
      `<text x="16" y="182" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Same link speed; Cubic fills the buffer until a drop happens.</text>`,
    ]);
  }

  // 02: BDP pipe vs queue
  {
    const bdp = Math.round(NET.bdpPackets(10, 80));
    const double = bdp * 2;
    const extraRtt = Math.round(80 + bdp / NET.pktsPerMs(10));
    out['02-bdp-pipe.svg'] = wrapSvg(420, 200, 'At 10 Mbps and 80 ms RTT the pipe holds 67 packets; sending 134 puts 67 in the queue and doubles RTT to 160 ms.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Pipe (BDP = ${bdp} pkts) vs. Queue</text>`,
      `<rect x="16" y="54" width="190" height="44" fill="#dff0e2" stroke="#1a6b2f" stroke-width="2"/>`,
      `<text x="28" y="81" font-family="Menlo,monospace" font-size="13" fill="#1a6b2f">In pipe: ${bdp} pkts</text>`,
      `<rect x="206" y="54" width="198" height="44" fill="#f9d2d2" stroke="#8a1c1c" stroke-width="2"/>`,
      `<text x="218" y="81" font-family="Menlo,monospace" font-size="13" fill="#8a1c1c">In queue: +${bdp} pkts</text>`,
      `<text x="16" y="132" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">inflight=${double} -> RTT ${extraRtt} ms, rate still 10 Mbps</text>`,
      `<text x="16" y="162" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Packets beyond 1 BDP only build waiting delay.</text>`,
    ]);
  }

  // 03: Reno sawtooth queue residue
  {
    const bdp = Math.round(NET.bdpPackets(10, 80));
    const peak = bdp + 512;
    const half = Math.round(peak / 2);
    const leftover = half - bdp;
    out['03-reno-sawtooth.svg'] = wrapSvg(420, 200, 'Reno grows to pipe + buffer (579) then halves to 290, leaving 223 packets still sitting in the buffer.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Reno AIMD Sawtooth (buffer 512, BDP ${bdp})</text>`,
      `<polyline points="24,118 140,46 144,92 260,46 264,92 380,46" fill="none" stroke="#1d1b16" stroke-width="2"/>`,
      `<line x1="24" y1="128" x2="396" y2="128" stroke="#1a6b2f" stroke-dasharray="5 3" stroke-width="2"/>`,
      `<text x="28" y="148" font-family="Menlo,monospace" font-size="13" fill="#1a6b2f">BDP line = ${bdp} | after drop cwnd = ${half} (${leftover} queued)</text>`,
      `<text x="16" y="178" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Halving a 579-packet window still stays far above the pipe.</text>`,
    ]);
  }

  // 04: Cubic window K plateau
  {
    const k1000 = Math.cbrt((1000 * 0.3) / 0.4);
    const k10 = Math.cbrt((10 * 0.3) / 0.4);
    out['04-cubic-k.svg'] = wrapSvg(420, 200, 'Cubic window growth slows to a flat plateau at W_max at wall-clock time K given by cbrt(0.3 * W_max / C).', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Cubic Window Curve W(t) around W_max</text>`,
      `<path d="M 30 144 Q 110 92 210 92 T 385 42" fill="none" stroke="#8a1c1c" stroke-width="2.5"/>`,
      `<line x1="210" y1="42" x2="210" y2="152" stroke="#000080" stroke-dasharray="4 3"/>`,
      `<text x="218" y="106" font-family="Menlo,monospace" font-size="13" fill="#000080">plateau at t K</text>`,
      `<text x="16" y="176" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Wmax 1000: K ${k1000.toFixed(1)}s | Wmax 10: K ${k10.toFixed(1)}s</text>`,
    ]);
  }

  // 05: Pacing micro-queues
  {
    const burst = NET.burstQueueTrace(10, 10, 80, 'burst');
    const paced = NET.burstQueueTrace(10, 10, 80, 'paced');
    const maxBurst = Math.round(Math.max(...burst));
    const maxPaced = Math.round(Math.max(...paced));
    out['05-pacing.svg'] = wrapSvg(420, 200, 'Sending 10 packets back-to-back builds a queue of 9 packets while pacing over 80 ms caps queue at 1.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Burst vs. Paced Micro-Queues (n = 10 pkts)</text>`,
      `<rect x="16" y="48" width="186" height="90" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="76" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#8a1c1c">Back-to-back burst</text>`,
      `<text x="28" y="102" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Peak queue: ${maxBurst} pkts</text>`,
      `<rect x="218" y="48" width="186" height="90" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="230" y="76" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#1a6b2f">Paced every RTT/10</text>`,
      `<text x="230" y="102" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Peak queue: ${maxPaced} pkt</text>`,
      `<text x="16" y="172" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Same average Mbps; pacing removes router micro-bursts.</text>`,
    ]);
  }

  // 06: Operating point knee
  {
    out['06-operating-point.svg'] = wrapSvg(420, 200, 'At the BDP knee (67 packets), rate reaches 10 Mbps and RTT stays 80 ms; max_bw is measured above and min_rtt below.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">BBR Operating Point at BDP = 67 pkts</text>`,
      `<polyline points="26,144 160,64 388,64" fill="none" stroke="#1a6b2f" stroke-width="2.5"/>`,
      `<polyline points="26,128 160,128 388,52" fill="none" stroke="#8a1c1c" stroke-width="2.5"/>`,
      `<line x1="160" y1="42" x2="160" y2="152" stroke="#000080" stroke-dasharray="4 3"/>`,
      `<text x="168" y="84" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">rate saturates (max_bw)</text>`,
      `<text x="40" y="118" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">RTT flat (min_rtt)</text>`,
      `<text x="16" y="178" font-family="Tahoma,sans-serif" font-size="13" fill="#555">One ACK cannot give both: BBR keeps windowed max_bw and min_rtt.</text>`,
    ]);
  }

  // 07: BBR 4-state cycle
  {
    const sim = NET.simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc: 'bbr' }], durationMs: 25000, sampleEvery: 100 });
    const h = sim.flows[0].controller.history.slice(0, 4).map((x) => `${x.state}@${(x.now / 1000).toFixed(1)}s`).join(' -> ');
    out['07-bbr-states.svg'] = wrapSvg(420, 200, 'BBR cycles through Startup (2.89x), Drain (0.35x), ProbeBW 8-phase cycle, and ProbeRTT (200 ms every 10s).', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">BBR State Machine Gains</text>`,
      `<rect x="16" y="48" width="90" height="58" fill="#fde9c9" stroke="#999"/>`,
      `<text x="24" y="72" font-family="Tahoma,sans-serif" font-size="12" font-weight="bold">Startup</text>`,
      `<text x="24" y="92" font-family="Menlo,monospace" font-size="12">${BBR.STARTUP_GAIN.toFixed(2)}x</text>`,
      `<rect x="114" y="48" width="84" height="58" fill="#f9d2d2" stroke="#999"/>`,
      `<text x="122" y="72" font-family="Tahoma,sans-serif" font-size="12" font-weight="bold">Drain</text>`,
      `<text x="122" y="92" font-family="Menlo,monospace" font-size="12">${BBR.DRAIN_GAIN.toFixed(2)}x</text>`,
      `<rect x="206" y="48" width="102" height="58" fill="#dff0e2" stroke="#999"/>`,
      `<text x="214" y="72" font-family="Tahoma,sans-serif" font-size="12" font-weight="bold">ProbeBW</text>`,
      `<text x="214" y="92" font-family="Menlo,monospace" font-size="11">1.25/.75/1</text>`,
      `<rect x="316" y="48" width="88" height="58" fill="#d6e4f7" stroke="#999"/>`,
      `<text x="324" y="72" font-family="Tahoma,sans-serif" font-size="12" font-weight="bold">ProbeRTT</text>`,
      `<text x="324" y="92" font-family="Menlo,monospace" font-size="11">4pk / 200ms</text>`,
      `<text x="16" y="142" font-family="Menlo,monospace" font-size="12" fill="#1b1b1b">${esc(h)}</text>`,
      `<text x="16" y="172" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Startup overshoots slightly; Drain empties the queue back to BDP.</text>`,
    ]);
  }

  // 08: Cubic vs BBR sharing shallow 16-packet buffer
  {
    const shallow = NET.simulate({ bw: 10, rtt: 80, buffer: 16, flows: [{ cc: 'cubic' }, { cc: 'bbr', startAt: 3000 }], durationMs: 20000, sampleEvery: 100 });
    const [fc, fb] = shallow.flows;
    out['08-coexist.svg'] = wrapSvg(420, 200, 'In a 16-packet buffer, BBR ignores drops and takes most of the 10 Mbps link while Cubic keeps cutting its window.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Shared 16-pkt Bottleneck: Cubic vs. BBR</text>`,
      `<rect x="16" y="54" width="${Math.max(40, Math.round(fc.steady.throughputMbps * 38))}" height="34" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="22" y="76" font-family="Menlo,monospace" font-size="13" fill="#8a1c1c">Cubic: ${fc.steady.throughputMbps.toFixed(1)} Mbps (${fc.drops} drops)</text>`,
      `<rect x="16" y="102" width="${Math.max(40, Math.round(fb.steady.throughputMbps * 38))}" height="34" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="22" y="124" font-family="Menlo,monospace" font-size="13" fill="#1a6b2f">BBR: ${fb.steady.throughputMbps.toFixed(1)} Mbps (${fb.drops} drops)</text>`,
      `<text x="16" y="170" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Frequent drops starve Cubic while loss-indifferent BBR paces ahead.</text>`,
    ]);
  }

  return out;
}

const built = buildAll();
mkdirSync(figuresDir, { recursive: true });
let ok = true;
for (const [name, svgText] of Object.entries(built)) {
  const target = join(figuresDir, name);
  if (checkOnly) {
    if (!existsSync(target) || readFileSync(target, 'utf8') !== svgText) {
      console.error('Mismatch:', target);
      ok = false;
    }
  } else {
    writeFileSync(target, svgText, 'utf8');
  }
}
if (!ok) process.exit(1);
console.log(checkOnly ? `All ${Object.keys(built).length} figures match.` : `Wrote ${Object.keys(built).length} figures.`);
