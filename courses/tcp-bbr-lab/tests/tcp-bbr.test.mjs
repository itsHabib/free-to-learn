// node --test tests/tcp-bbr.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, bdpPackets, pktsPerMs, burstQueueTrace, Cubic, Reno } from '../net-sim.js';
import { BBR, WindowedMax, PROBE_BW_GAINS, STARTUP_GAIN, DRAIN_GAIN, PROBE_RTT_CWND } from '../bbr.js';
import { lessons } from '../lessons.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} ± ${tol}`);
const run = (o) => simulate({ bw: 10, rtt: 80, durationMs: 12000, ...o });

test('BDP math', () => {
  near(pktsPerMs(10), 0.8333, 0.001, '10 Mbps in packets per ms');
  near(bdpPackets(10, 80), 66.67, 0.1, 'lesson 2 BDP');
  near(bdpPackets(100, 20), 166.7, 0.1, 'lesson 2 transfer: 100 Mbps × 20 ms');
  assert.equal(bdpPackets(0, 80), 0, 'zero bandwidth has zero BDP');
  assert.equal(bdpPackets(10, 0), 0, 'zero RTT has zero BDP');
});

test('bufferbloat: Cubic fills a 512 buffer, throughput flat, RTT explodes', () => {
  const small = run({ buffer: 16, flows: [{ cc: 'cubic' }] }).flows[0];
  const big = run({ buffer: 512, flows: [{ cc: 'cubic' }] }).flows[0];
  assert.ok(small.steady.throughputMbps > 9.5, `16-pkt throughput ${small.steady.throughputMbps}`);
  assert.ok(big.steady.throughputMbps > 9.5, `512-pkt throughput ${big.steady.throughputMbps}`);
  near(big.steady.throughputMbps, small.steady.throughputMbps, 0.5, 'throughput flat');
  assert.ok(big.maxRtt >= 650 && big.maxRtt <= 720, `peak RTT 8x: ${big.maxRtt}`);
  assert.ok(big.steady.avgRtt > 500, `avg RTT ${big.steady.avgRtt}`);
  assert.ok(small.maxRtt < 110, `shallow buffer RTT ${small.maxRtt}`);
  assert.ok(big.steady.avgRtt / small.steady.avgRtt > 5, 'RTT ratio');
});

test('bufferbloat under Reno too, and the 2048 transfer case', () => {
  const r = run({ buffer: 512, flows: [{ cc: 'reno' }] });
  assert.ok(r.flows[0].maxRtt >= 650, `Reno peak RTT ${r.flows[0].maxRtt}`);
  assert.equal(r.maxQueue, 512, 'Reno fills the whole buffer');
  const huge = run({ buffer: 2048, durationMs: 30000, flows: [{ cc: 'cubic' }] });
  assert.ok(huge.flows[0].maxRtt > 2300, `2048-pkt transfer case peak RTT ${huge.flows[0].maxRtt}`);
});

test('BBR keeps the queue short on the same 512 buffer', () => {
  const r = run({ buffer: 512, flows: [{ cc: 'bbr' }] });
  const f = r.flows[0];
  assert.ok(f.steady.throughputMbps > 9.3, `BBR uses the link (probe_rtt dip included): ${f.steady.throughputMbps}`);
  assert.ok(f.steady.avgRtt < 200, `BBR avg RTT ${f.steady.avgRtt}`);
  assert.ok(f.maxRtt < 250, `BBR peak RTT ${f.maxRtt}`);
  assert.equal(r.drops, 0, 'BBR alone on a deep buffer drops nothing');
});

test('Reno sawtooth: halving from pipe+buffer leaves a queue', () => {
  const r = run({ buffer: 512, durationMs: 15000, flows: [{ cc: 'reno' }] });
  const half = r.trace.queue.slice(r.trace.queue.length / 2);
  assert.ok(Math.min(...half) > 150, `queue floor ${Math.min(...half)} (lesson 3 says 223)`);
  const cw = r.flows[0].trace.cwnd;
  assert.ok(Math.max(...cw) > 550, 'cwnd reaches pipe + buffer');
  const shallow = run({ buffer: 16, flows: [{ cc: 'reno' }] });
  assert.ok(shallow.flows[0].steady.throughputMbps < 9.5, 'shallow buffer costs Reno throughput');
});

test('Cubic window function', () => {
  const K = Math.cbrt(1000 * 0.3 / 0.4);
  near(K, 9.09, 0.05, 'lesson 4 predict K');
  near(Math.cbrt(10 * 0.3 / 0.4), 1.96, 0.05, 'lesson 4 transfer K');
  near(Cubic.window(K, 1000), 1000, 1e-9, 'W(K) = Wmax');
  near(Cubic.window(0, 1000), 700, 1e-9, 'W(0) = 0.7 Wmax');
  assert.ok(Cubic.window(K + 1, 1000) - 1000 > 0, 'grows past Wmax');
  const c = new Cubic(); c.cwnd = 100; c.ssthresh = 50; c.onLoss(1000);
  near(c.cwnd, 70, 1e-9, 'loss keeps 70 %');
  const re = new Reno(); re.cwnd = 100; re.ssthresh = 50; re.onLoss(1000);
  assert.equal(re.cwnd, 50, 'Reno halves');
  re.onLoss(1010); assert.equal(re.cwnd, 50, 'only one cut per RTT');
});

test('pacing: bursts make micro-queues, paced sends do not', () => {
  const burst = burstQueueTrace(10, 10, 80, 'burst'), paced = burstQueueTrace(10, 10, 80, 'paced');
  assert.equal(Math.max(...burst), 9, 'burst of 10 peaks at 9 waiting');
  assert.ok(Math.max(...paced) <= 1, `paced peak ${Math.max(...paced)}`);
  near(Math.max(...burst) / pktsPerMs(10), 10.8, 0.5, 'last packet waits ~11 ms');
  const big = burstQueueTrace(40, 10, 80, 'burst');
  assert.equal(Math.max(...big) - 16, 23, 'transfer case: 23 dropped at a 16 buffer');
  assert.equal(burstQueueTrace(0, 10, 80, 'burst').every((q) => q === 0), true, 'empty burst');
});

test('BBR startup is exponential, then drain, then probe_bw', () => {
  const r = run({ buffer: 512, durationMs: 3000, sampleEvery: 100, flows: [{ cc: 'bbr' }] });
  const f = r.flows[0], h = f.controller.history;
  assert.equal(STARTUP_GAIN.toFixed(3), '2.885'); near(DRAIN_GAIN, 1 / STARTUP_GAIN, 1e-12, 'drain gain');
  assert.equal(h[0].state, 'drain'); assert.equal(h[1].state, 'probe_bw');
  assert.ok(h[0].now < 1200, `startup exits by ~1 s: ${h[0].now}`);
  assert.ok(h[1].now - h[0].now < 600, `drain is short: ${h[1].now - h[0].now}`);
  const cw = f.trace.cwnd; assert.ok(cw[3] / cw[2] > 1.4 && cw[4] / cw[3] > 1.4, `cwnd roughly doubles per RTT: ${cw.slice(0, 6)}`);
  const qAfterDrain = r.trace.queue[Math.floor(h[1].now / 100) + 2];
  assert.ok(qAfterDrain < 20, `queue after drain ${qAfterDrain}`);
  assert.equal(f.controller.state, 'probe_bw');
});

test('BBR probe_bw cycles through the 8 gains and probe_rtt tracks min_rtt', () => {
  assert.deepEqual(PROBE_BW_GAINS, [1.25, 0.75, 1, 1, 1, 1, 1, 1]);
  const r = run({ buffer: 512, durationMs: 25000, sampleEvery: 10, flows: [{ cc: 'bbr' }] });
  const f = r.flows[0];
  const gains = f.trace.gain.filter((g, i, a) => i === 0 || g !== a[i - 1]);
  assert.ok(gains.includes(1.25) && gains.includes(0.75), 'both probe gains used');
  const idx = gains.indexOf(1.25); assert.equal(gains[idx + 1], 0.75, '1.25 is followed by 0.75');
  assert.equal(gains[idx + 2], 1, 'then cruise');
  const probes = f.controller.history.filter((x) => x.state === 'probe_rtt');
  assert.equal(probes.length, 2, `two probe_rtt visits in 25 s: ${JSON.stringify(f.controller.history)}`);
  assert.ok(probes[0].now > 10000 && probes[0].now < 11500, `first probe_rtt near 10 s: ${probes[0].now}`);
  assert.equal(f.controller.minRtt, 80, 'min_rtt is the true path RTT');
  assert.equal(PROBE_RTT_CWND, 4);
  const during = f.trace.cwnd[Math.floor((probes[0].now + 100) / 10)];
  assert.equal(during, 4, `cwnd is 4 during probe_rtt: ${during}`);
});

test('windowed max forgets old samples', () => {
  const w = new WindowedMax(2);
  w.update(5, 1); w.update(3, 2); assert.equal(w.get(), 5);
  w.update(3, 3); assert.equal(w.get(), 3, 'round 1 fell out of the window');
});

test('BBR min_rtt filter and loss indifference', () => {
  const b = new BBR({ minRttWindowMs: 1000 });
  const pkt = (d) => ({ deliveredAtSend: d });
  b.onAck({ now: 100, rttSample: 90, rateSample: 0.5, delivered: 1, inflight: 5, pkt: pkt(0) });
  b.onAck({ now: 200, rttSample: 80, rateSample: 0.5, delivered: 2, inflight: 5, pkt: pkt(1) });
  b.onAck({ now: 300, rttSample: 120, rateSample: 0.5, delivered: 3, inflight: 5, pkt: pkt(2) });
  assert.equal(b.minRtt, 80, 'keeps the smallest');
  const before = b.cwnd; b.onLoss(400); assert.equal(b.cwnd, before, 'a loss changes nothing');
  b.onAck({ now: 1500, rttSample: 120, rateSample: 0.5, delivered: 4, inflight: 5, pkt: pkt(3) });
  assert.equal(b.state, 'probe_rtt', 'stale min_rtt triggers probe_rtt');
});

test('coexistence: BBR starves Cubic in a shallow buffer, pairs share evenly', () => {
  const mixed = simulate({ bw: 10, rtt: 80, buffer: 16, durationMs: 20000, flows: [{ cc: 'cubic' }, { cc: 'bbr', startAt: 3000 }] });
  const [c, b] = mixed.flows.map((f) => f.steady.throughputMbps);
  assert.ok(b > 8 && c < 2, `shallow: cubic ${c} bbr ${b}`);
  const deep = simulate({ bw: 10, rtt: 80, buffer: 512, durationMs: 20000, flows: [{ cc: 'cubic' }, { cc: 'bbr', startAt: 3000 }] });
  const [c2, b2] = deep.flows.map((f) => f.steady.throughputMbps);
  assert.ok(c2 > 2.5 && b2 > 4 && c2 + b2 > 9.5, `deep: cubic ${c2} bbr ${b2}`);
  const twoReno = simulate({ bw: 10, rtt: 80, buffer: 512, durationMs: 20000, flows: [{ cc: 'reno' }, { cc: 'reno', startAt: 3000 }] });
  assert.ok(twoReno.flows.every((f) => f.steady.avgRtt > 400 && f.steady.avgRtt < 600), `two Reno flows both pay the queue: ${twoReno.flows.map((f) => f.steady.avgRtt)}`);
  const twoRenoShallow = simulate({ bw: 10, rtt: 80, buffer: 16, durationMs: 20000, flows: [{ cc: 'reno' }, { cc: 'reno', startAt: 3000 }] });
  const [x, y] = twoRenoShallow.flows.map((f) => f.steady.throughputMbps);
  assert.ok(Math.min(x, y) / Math.max(x, y) > 0.85, `two Reno flows share: ${x} ${y}`);
  const twoBbr = simulate({ bw: 10, rtt: 80, buffer: 512, durationMs: 20000, flows: [{ cc: 'bbr' }, { cc: 'bbr', startAt: 3000 }] });
  assert.ok(twoBbr.flows.every((f) => f.steady.throughputMbps > 3), `two BBR flows on a deep buffer both get a share: ${twoBbr.flows.map((f) => f.steady.throughputMbps)}`);
});

test('simulation edge cases', () => {
  const idle = simulate({ bw: 10, rtt: 80, buffer: 16, durationMs: 500, flows: [{ cc: 'reno', startAt: 1000 }] });
  assert.equal(idle.flows[0].delivered, 0, 'flow that has not started delivers nothing');
  const tiny = simulate({ bw: 1, rtt: 10, buffer: 1, durationMs: 2000, flows: [{ cc: 'cubic' }] });
  assert.ok(tiny.drops > 0 && tiny.maxQueue <= 1, 'one-packet buffer drops instead of queueing');
  assert.throws(() => simulate({ flows: [{ cc: 'vegas' }] }), /unknown controller/);
  const r = run({ buffer: 64, flows: [{ cc: 'reno' }] });
  assert.ok(r.utilisation <= 1.0001, 'cannot deliver more than the link carries');
});

// ---------- lesson text checks ----------
const text = (l) => [l.hook, l.predict.q, ...l.predict.options, l.predict.reveal, l.labIntro, l.codeNote || '', l.code.join('\n'), l.flip, l.transfer.q, ...l.transfer.options, l.transfer.why].join('\n');
const plain = (s) => s.replace(/<[^>]+>/g, '');
const all = lessons.map(text).join('\n');

test('eight lessons, each with every step', () => {
  assert.equal(lessons.length, 8);
  for (const l of lessons) {
    for (const k of ['hook', 'predict', 'lab', 'labIntro', 'code', 'flip', 'transfer']) assert.ok(l[k], `${l.id} has ${k}`);
    assert.ok(l.predict.options.length >= 3 && l.predict.answer < l.predict.options.length, `${l.id} predict answer in range`);
    assert.ok(l.transfer.options.length >= 3 && l.transfer.answer < l.transfer.options.length, `${l.id} transfer answer in range`);
  }
});

test('code slices: at most 6 lines, at most 44 characters wide', () => {
  for (const l of lessons) {
    assert.ok(l.code.length <= 6, `${l.id} code lines ${l.code.length}`);
    for (const line of l.code) assert.ok(line.length <= 44, `${l.id}: "${line}" is ${line.length} chars`);
  }
});

test('prose budget: at most 120 words before the prediction prompt', () => {
  for (const l of lessons) {
    const words = plain(l.hook).trim().split(/\s+/).length;
    assert.ok(words <= 120, `${l.id} hook is ${words} words`);
  }
});

test('jargon is defined before or at first use', () => {
  // term -> a phrase that must appear in the text no later than the term's first appearance
  const defs = {
    'RTT': 'round trip', 'packet': '1,500-byte chunk', 'buffer': 'waiting line', 'bottleneck': 'slowest link',
    'Cubic': 'sender rule', 'ACK': '"got it"', 'cwnd': 'congestion window', 'BDP': 'bandwidth-delay product',
    'AIMD': 'additive increase', 'Reno': 'classic rule', 'BBR': 'measures the link', 'max_bw': 'the bottleneck bandwidth',
    'min_rtt': 'the no-queue RTT', 'pacing gain': 'multiplier on max_bw', 'Startup': 'gain 2.89', 'Drain': 'empty the queue',
    'ProbeBW': '8-phase cycle', 'ProbeRTT': 're-measure min_rtt', 'Pacing': 'spreading the same 10 packets',
  };
  const lower = all.toLowerCase();
  for (const [term, def] of Object.entries(defs)) {
    const first = all.search(new RegExp(`\\b${term}\\b`));
    const where = lower.indexOf(def.toLowerCase());
    assert.ok(first >= 0, `${term} is used`);
    assert.ok(where >= 0, `${term} has a definition ("${def}")`);
    // the definition sentence may sit a little after the bold term in the same sentence
    assert.ok(where <= first + 160, `${term} defined at ${where}, first used at ${first}`);
  }
});

test('no closing pitch or marketing in any lesson', () => {
  const pitch = /try this course|subscribe|sign up|enrol|buy now|premium|like and share|check out my|join (the|our)|follow me/i;
  for (const l of lessons) assert.ok(!pitch.test(text(l)), `${l.id} contains a pitch`);
  for (const l of lessons) assert.ok(!/in modern systems|in today's world/i.test(text(l)), `${l.id} opens with throat-clearing`);
});

test('every lesson ends on a transfer check, not a summary', () => {
  for (const l of lessons) assert.match(l.transfer.q, /held-out/i);
});
