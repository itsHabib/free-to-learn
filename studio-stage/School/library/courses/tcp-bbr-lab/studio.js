(async () => {
"use strict";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};

// bbr.js
var STARTUP_GAIN, DRAIN_GAIN, PROBE_BW_GAINS, PROBE_RTT_CWND, PROBE_RTT_MS, WindowedMax, BBR, init_bbr = __esm({
  "bbr.js"() {
    STARTUP_GAIN = 2 / Math.LN2, DRAIN_GAIN = 1 / STARTUP_GAIN, PROBE_BW_GAINS = [1.25, 0.75, 1, 1, 1, 1, 1, 1], PROBE_RTT_CWND = 4, PROBE_RTT_MS = 200, WindowedMax = class {
      constructor(windowRounds = 10) {
        this.window = windowRounds, this.samples = [];
      }
      update(value2, round) {
        return this.samples.push({ value: value2, round }), this.samples = this.samples.filter((s) => s.round > round - this.window), this.get();
      }
      get() {
        return this.samples.reduce((m, s) => Math.max(m, s.value), 0);
      }
    }, BBR = class {
      constructor({ initialCwnd = 10, minRttWindowMs = 1e4, bwWindowRounds = 10 } = {}) {
        this.name = "bbr", this.state = "startup", this.pacingGain = STARTUP_GAIN, this.cwndGain = 2, this.maxBwFilter = new WindowedMax(bwWindowRounds), this.maxBw = 0, this.minRtt = 1 / 0, this.minRttStamp = 0, this.minRttWindowMs = minRttWindowMs, this.round = 0, this.nextRoundDelivered = 0, this.fullBw = 0, this.fullBwRound = 0, this.reachedFull = !1, this.cycleIdx = 0, this.cycleStamp = 0, this.probeRttDoneStamp = null, this.priorState = null, this.initialCwnd = initialCwnd, this.history = [];
      }
      get bdp() {
        return this.maxBw * (this.minRtt === 1 / 0 ? 0 : this.minRtt);
      }
      get cwnd() {
        return this.state === "probe_rtt" ? PROBE_RTT_CWND : Math.max(Math.ceil(this.cwndGain * this.bdp), this.initialCwnd);
      }
      get pacingRate() {
        let bw = this.maxBw || this.initialCwnd / (this.minRtt === 1 / 0 ? 100 : this.minRtt);
        return this.pacingGain * bw;
      }
      enter(state, now) {
        this.state = state, this.history.push({ now, state }), state === "startup" && (this.pacingGain = STARTUP_GAIN, this.cwndGain = 2), state === "drain" && (this.pacingGain = DRAIN_GAIN, this.cwndGain = 2), state === "probe_bw" && (this.cycleIdx = 0, this.cycleStamp = now, this.pacingGain = PROBE_BW_GAINS[0], this.cwndGain = 2), state === "probe_rtt" && (this.pacingGain = 1, this.cwndGain = 1, this.probeRttDoneStamp = null, this.probeMin = 1 / 0);
      }
      onAck({ now, rttSample, rateSample, delivered, inflight, pkt }) {
        pkt.deliveredAtSend >= this.nextRoundDelivered && (this.round++, this.nextRoundDelivered = delivered), this.maxBw = this.maxBwFilter.update(rateSample, this.round), rttSample <= this.minRtt && (this.minRtt = rttSample, this.minRttStamp = now), this.state === "probe_rtt" && (this.probeMin = Math.min(this.probeMin, rttSample)), this.step(now, inflight);
      }
      step(now, inflight) {
        let bdp = this.bdp;
        if (this.state === "startup")
          this.maxBw >= this.fullBw * 1.25 ? (this.fullBw = this.maxBw, this.fullBwRound = this.round) : this.round >= this.fullBwRound + 3 && (this.reachedFull = !0, this.enter("drain", now));
        else if (this.state === "drain")
          inflight <= bdp && this.enter("probe_bw", now);
        else if (this.state === "probe_bw") {
          let elapsed = now - this.cycleStamp >= this.minRtt, gain = this.pacingGain;
          (gain > 1 ? elapsed && (inflight >= 1.25 * bdp || now - this.cycleStamp > 3 * this.minRtt) : gain < 1 ? elapsed || inflight <= bdp : elapsed) && (this.cycleIdx = (this.cycleIdx + 1) % PROBE_BW_GAINS.length, this.cycleStamp = now, this.pacingGain = PROBE_BW_GAINS[this.cycleIdx]);
        } else this.state === "probe_rtt" && (this.probeRttDoneStamp === null && inflight <= PROBE_RTT_CWND && (this.probeRttDoneStamp = now + PROBE_RTT_MS), this.probeRttDoneStamp !== null && now >= this.probeRttDoneStamp && (this.minRtt = Math.min(this.probeMin, this.minRtt), this.minRttStamp = now, this.enter(this.reachedFull ? "probe_bw" : "startup", now)));
        this.state !== "probe_rtt" && now - this.minRttStamp > this.minRttWindowMs && this.enter("probe_rtt", now);
      }
      onLoss() {
      }
    };
  }
});

// net-sim.js
function makeController(name, opts = {}) {
  if (name === "reno") return new Reno(opts);
  if (name === "cubic") return new Cubic(opts);
  if (name === "bbr") return new BBR(opts);
  throw new Error(`unknown controller ${name}`);
}
function burstQueueTrace(n, rateMbps, rttMs, mode) {
  let rate = pktsPerMs(rateMbps), trace = [], q = 0, drain = 1, sendCredit = 0, pace = n / rttMs;
  for (let t = 0; t < rttMs; t++) {
    if (mode === "burst")
      t === 0 && (q += n);
    else
      for (sendCredit += pace; sendCredit >= 1 && n > 0; )
        sendCredit -= 1, q += 1, n -= 1;
    for (drain += rate; drain >= 1 && q > 0; )
      drain -= 1, q -= 1;
    q === 0 && (drain = Math.min(drain, 1)), trace.push(q);
  }
  return trace;
}
function simulate({
  bw = 10,
  rtt = 80,
  buffer = 512,
  durationMs = 1e4,
  flows = [{ cc: "reno" }],
  sampleEvery = 10,
  startBw = null
} = {}) {
  let rate = pktsPerMs(bw), queue = [], senders = flows.map((f, i) => ({
    id: i,
    cc: makeController(f.cc, f.opts || {}),
    paced: f.paced ?? f.cc === "bbr",
    startAt: f.startAt || 0,
    inflight: 0,
    delivered: 0,
    drops: 0,
    sent: 0,
    credit: 0,
    lossEvents: [],
    lastAckTime: 0,
    sentOfLastAcked: 0,
    lastRtt: rtt,
    maxRtt: 0,
    rttSum: 0,
    rttN: 0,
    trace: { cwnd: [], inflight: [], rtt: [], delivered: [], state: [], gain: [] }
  })), acks = [], trace = { t: [], queue: [], drops: [] }, drain = 0, totalDrops = 0, maxQueue = 0, queueSum = 0, now = 0;
  for (now = 0; now < durationMs; now++) {
    for (; acks.length && acks[0].ackAt <= now; ) {
      let p = acks.shift(), s = p.s;
      s.inflight--, s.delivered++;
      let rttSample = now - p.sent;
      s.lastRtt = rttSample, s.maxRtt = Math.max(s.maxRtt, rttSample), s.rttSum += rttSample, s.rttN++;
      let interval = Math.max(p.sent - p.sentOfLastAcked, now - p.ackTimeAtSend, 1), rateSample = (s.delivered - p.deliveredAtSend) / interval;
      s.lastAckTime = now, s.sentOfLastAcked = p.sent, s.cc.onAck({ now, rttSample, rateSample, delivered: s.delivered, inflight: s.inflight, pkt: p });
    }
    for (let s of senders)
      for (; s.lossEvents.length && s.lossEvents[0] <= now; )
        s.lossEvents.shift(), s.inflight--, s.cc.onLoss(now);
    for (let s of senders) {
      if (now < s.startAt) continue;
      let cwnd = s.cc.cwnd, budget = 1e3;
      for (s.paced && s.cc.pacingRate && (s.credit = Math.min(s.credit + s.cc.pacingRate, cwnd), budget = Math.floor(s.credit)); budget > 0 && s.inflight < cwnd; ) {
        budget--, s.paced && s.cc.pacingRate && (s.credit -= 1);
        let p = { s, sent: now, deliveredAtSend: s.delivered, ackTimeAtSend: s.lastAckTime, sentOfLastAcked: s.sentOfLastAcked };
        if (s.inflight++, s.sent++, queue.length >= buffer) {
          s.drops++, totalDrops++, s.lossEvents.push(now + s.lastRtt);
          continue;
        }
        queue.push(p);
      }
    }
    for (drain += rate; drain >= 1 && queue.length; ) {
      drain -= 1;
      let p = queue.shift();
      p.ackAt = now + rtt, acks.push(p);
    }
    if (queue.length || (drain = Math.min(drain, 1)), maxQueue = Math.max(maxQueue, queue.length), queueSum += queue.length, now % sampleEvery === 0) {
      trace.t.push(now), trace.queue.push(queue.length), trace.drops.push(totalDrops);
      for (let s of senders)
        s.trace.cwnd.push(s.cc.cwnd), s.trace.inflight.push(s.inflight), s.trace.rtt.push(s.lastRtt), s.trace.delivered.push(s.delivered), s.trace.state.push(s.cc.state || s.cc.name), s.trace.gain.push(s.cc.pacingGain ?? 1);
    }
  }
  let bdp = bdpPackets(bw, rtt);
  return {
    bw,
    rtt,
    buffer,
    bdp,
    durationMs,
    trace,
    drops: totalDrops,
    maxQueue,
    avgQueue: queueSum / durationMs,
    maxQueueDelayMs: maxQueue / rate,
    flows: senders.map((s) => ({
      id: s.id,
      cc: s.cc.name,
      delivered: s.delivered,
      drops: s.drops,
      trace: s.trace,
      throughputMbps: mbpsFromPkts(s.delivered, durationMs - s.startAt),
      avgRtt: s.rttN ? s.rttSum / s.rttN : rtt,
      maxRtt: s.maxRtt,
      controller: s.cc,
      // steady-state numbers: the last half of the run
      steady: steadyStats(s, durationMs, sampleEvery)
    })),
    utilisation: senders.reduce((a, s) => a + s.delivered, 0) / (rate * durationMs)
  };
}
function steadyStats(s, durationMs, sampleEvery) {
  let half = Math.floor(s.trace.rtt.length / 2), rtts = s.trace.rtt.slice(half), delivered = s.trace.delivered, pkts = delivered[delivered.length - 1] - delivered[half], ms = (delivered.length - 1 - half) * sampleEvery;
  return { avgRtt: rtts.reduce((a, b) => a + b, 0) / rtts.length, maxRtt: Math.max(...rtts), throughputMbps: mbpsFromPkts(pkts, ms) };
}
var PKT_BYTES, pktsPerMs, mbpsFromPkts, bdpPackets, Reno, Cubic, init_net_sim = __esm({
  "net-sim.js"() {
    init_bbr();
    PKT_BYTES = 1500, pktsPerMs = (mbps) => mbps * 1e6 / 8 / PKT_BYTES / 1e3, mbpsFromPkts = (pkts, ms) => pkts * PKT_BYTES * 8 / (ms / 1e3) / 1e6, bdpPackets = (mbps, rttMs) => pktsPerMs(mbps) * rttMs, Reno = class {
      constructor({ initialCwnd = 10 } = {}) {
        this.name = "reno", this.cwnd = initialCwnd, this.ssthresh = 1 / 0, this.lastLoss = -1 / 0, this.rttEst = 100, this.pacingRate = null;
      }
      onAck({ rttSample }) {
        this.rttEst = rttSample, this.cwnd < this.ssthresh ? this.cwnd += 1 : this.cwnd += 1 / this.cwnd;
      }
      onLoss(now) {
        now - this.lastLoss < this.rttEst || (this.lastLoss = now, this.ssthresh = Math.max(Math.floor(this.cwnd / 2), 2), this.cwnd = this.ssthresh);
      }
    }, Cubic = class _Cubic {
      constructor({ initialCwnd = 10, C = 0.4, beta = 0.7 } = {}) {
        this.name = "cubic", this.cwnd = initialCwnd, this.ssthresh = 1 / 0, this.C = C, this.beta = beta, this.wMax = 0, this.K = 0, this.epoch = -1, this.lastLoss = -1 / 0, this.rttEst = 100, this.pacingRate = null;
      }
      // W(t) = C * (t - K)^3 + Wmax, with t in seconds since the last loss.
      static window(t, wMax, C = 0.4, beta = 0.7) {
        let K = Math.cbrt(wMax * (1 - beta) / C);
        return C * (t - K) ** 3 + wMax;
      }
      onAck({ now, rttSample }) {
        if (this.rttEst = rttSample, this.cwnd < this.ssthresh) {
          this.cwnd += 1;
          return;
        }
        this.epoch < 0 && (this.epoch = now, this.wMax = this.cwnd, this.K = 0);
        let t = (now - this.epoch) / 1e3, target = Math.max(_Cubic.window(t, this.wMax, this.C, this.beta), this.cwnd);
        this.cwnd += (target - this.cwnd) / this.cwnd;
      }
      onLoss(now) {
        now - this.lastLoss < this.rttEst || (this.lastLoss = now, this.wMax = this.cwnd, this.epoch = now, this.K = Math.cbrt(this.wMax * (1 - this.beta) / this.C), this.cwnd = Math.max(this.cwnd * this.beta, 2), this.ssthresh = this.cwnd);
      }
    };
  }
});

// lessons.js
var startHere, lessons, init_lessons = __esm({
  "lessons.js"() {
    startHere = {
      id: "start-here",
      navLabel: "0 · Start Here: What & Why",
      title: "What Is Internet Congestion Control & Bufferbloat, and Why Do Zoom Calls Freeze?",
      subtitle: "A 3-minute, zero-jargon guide to how your laptop guesses internet speed, why giant router waiting lines ruin video calls, and how Google’s BBR fixes it.",
      stages: [
        {
          id: "wifi",
          label: "1. Fast Home Wi-Fi",
          title: "Your laptop blasts packets onto local Wi-Fi at gigabit speed",
          body: "When you back up photos or upload a video, your laptop sends 1,500-byte data chunks (packets) onto your home Wi-Fi very fast—often hundreds of megabits per second. Your laptop cannot see how narrow the slowest cable is miles away.",
          badge: "Sending fast feels great—until packets hit a narrower road."
        },
        {
          id: "bottleneck",
          label: "2. Narrow Bottleneck",
          title: "Every internet path has one slowest link (the bottleneck)",
          body: "Somewhere between your house and the server sits a narrower pipe—maybe a 10 Mbps cable uplink or a busy cell tower. Just like a four-lane highway merging into a one-lane bridge, only so many packets per second can cross that bottleneck.",
          badge: "True speed limit = bottleneck bandwidth (e.g., 10 Mbps)."
        },
        {
          id: "bloat",
          label: "3. Router Waiting Line",
          title: "Old rules fill the router waiting line until packets spill over",
          body: 'Classic TCP (Transmission Control Protocol) rules (Reno and Cubic) keep speeding up until a packet actually drops on the floor. To "avoid drops," router makers added giant waiting lines (buffers) holding 512+ packets. Result: your upload does not get 1% faster, yet every Zoom packet waits 600+ ms in line!',
          badge: "Bufferbloat: huge queues turn 80 ms connections into laggy 690 ms freezes."
        },
        {
          id: "bbr",
          label: "4. Google BBR Pacing",
          title: "BBR measures the bridge speed and paces traffic right at the sweet spot",
          body: "Instead of speeding up until packets spill, Google’s BBR (deployed across YouTube, Google Cloud, and Linux) watches how fast replies return and the shortest travel time with an empty line. It sends smoothly at that exact bridge speed—keeping the waiting line near zero.",
          badge: "Result: Full 10 Mbps upload speed AND crisp ~80 ms Zoom video calls."
        }
      ],
      glossary: [
        {
          title: "Packet & Round-Trip Time",
          tone: "info",
          body: 'A packet is a 1,500-byte chunk of data (about one paragraph of text). Round-trip time (RTT) is how many milliseconds it takes a packet to reach the server and its "got it" receipt (ACK) to come back.'
        },
        {
          title: "Bottleneck & Pipe Size",
          tone: "safe",
          body: "The bottleneck is the slowest link on the path. Multiplying bottleneck speed by empty round-trip time gives the exact number of packets that fit smoothly inside the pipe without waiting in line."
        },
        {
          title: "Bufferbloat (Waiting Line)",
          tone: "danger",
          body: "A router buffer is a waiting room before a narrow link. When a loss-hungry sender fills a 512-packet buffer, real-time audio and video packets get stuck waiting behind hundreds of bulk file chunks."
        },
        {
          title: "Smooth Pacing (BBR)",
          tone: "safe",
          body: "Instead of dumping 40 packets in one burst or overfilling buffers until drops happen, BBR spaces packets evenly at the bottleneck rate so the pipe stays 100% busy with near-zero queue lag."
        }
      ],
      acts: [
        {
          kicker: "Act I · Lessons 1–3",
          title: "Why Bigger Router Buffers Break Video Calls",
          desc: "Watch a 512-packet buffer inflate latency 8x without speeding up downloads, calculate how many packets fit inside a clean pipe, and see why classic halving leaves a permanent queue."
        },
        {
          kicker: "Act II · Lessons 4–5",
          title: "Cubic Curves & Why Bursts Trigger Drops",
          desc: "Trace Linux’s default Cubic window curve around its old limit, and watch how firing 40 packets back-to-back overflows an idle router before the round trip even ends."
        },
        {
          kicker: "Act III · Lessons 6–8",
          title: "How BBR Works & Competes on Shared Links",
          desc: "Learn why BBR cannot measure speed and empty delay at the same instant, walk through its four pacing states, and race Cubic vs. BBR on shallow and deep buffers."
        }
      ]
    }, lessons = [
      {
        id: "bufferbloat",
        act: "Act I · Lesson 1 of 8",
        navLabel: "1 · Bufferbloat",
        title: "1. Why doubling router RAM freezes video calls",
        subtitle: "Why giving a router a 32x larger waiting room does not stop drops—it just makes your Zoom call wait 8x longer.",
        hook: `<p>Every video call and file upload on a laptop shares one link to the network. Without pacing, a large upload fills the router's queue and stalls the call.</p>
<p>Here uploads leave at <b>10 Mbps</b>. Each <b>packet</b> (one 1,500-byte chunk of data) takes an <b>80 ms</b> round trip (<b>RTT</b>) when nothing waits. A <b>buffer</b> (a waiting line) sits in front of the <b>bottleneck</b> (the slowest link). An engineer swaps a 16-packet buffer for 512 packets under <b>Cubic</b> (the sender rule in Linux and phones).</p>`,
        teach: `<p>Suppose your laptop is uploading a big backup while you are on a live video call. Neither your laptop nor the server knows ahead of time that your cable modem only handles <code>10 Mbps</code> (about <code>0.83</code> packets every millisecond).</p>
<p>Traditional congestion rules like <strong>Cubic</strong> discover the speed limit by constantly pushing more packets onto the wire until one gets dropped. A packet only drops when the router's waiting room (buffer) is 100% stuffed to the ceiling.</p>
<p>That creates a nasty paradox called <strong>bufferbloat</strong>: expanding the router buffer from <code>16</code> packets to <code>512</code> packets does not make the <code>10 Mbps</code> wire any wider. It just lets Cubic pile <code>512</code> upload packets into the line before the first drop finally tells it to slow down—forcing every video-call packet behind them to wait over half a second!</p>`,
        worked: {
          title: "Worked Example: How a 512-Packet Buffer Adds 614 ms of Lag",
          steps: [
            "Link speed is <code>10 Mbps</code> = <code>10,000,000</code> bits/s. Each packet is <code>1,500</code> bytes = <code>12,000</code> bits, so the link forwards <code>10,000,000 ÷ 12,000 ÷ 1000 = 0.833</code> packets/ms (<code>1.2 ms</code> per packet).",
            "Empty wire round-trip time (RTT) is <code>80 ms</code>.",
            "With a <code>16</code>-packet buffer full: waiting time = <code>16 × 1.2 ms = 19 ms</code> -> total RTT = <code>80 + 19 = 99 ms</code>.",
            "Swap in a <code>512</code>-packet buffer: Cubic fills all <code>512</code> slots -> waiting time = <code>512 × 1.2 ms = 614 ms</code> -> total RTT explodes to <code>80 + 614 = 694 ms</code> while upload speed stays stuck at <code>10 Mbps</code>!"
          ],
          result: "Upload throughput stays flat at 10 Mbps while round-trip lag jumps ~7x–8x."
        },
        labIntro: "Flip the router buffer (16 vs 512 pkts) and the controller to watch the queue depth and video-call RTT traces update live.",
        labSteps: [
          "Start at <code>16 pkts</code> + <strong>Cubic</strong>: notice upload hits ~<code>10 Mbps</code> and RTT stays near <code>100 ms</code>.",
          "Click <strong>512 pkts</strong> with <strong>Cubic</strong>: throughput barely changes, yet peak RTT rockets close to <code>700 ms</code>.",
          "Keep <strong>512 pkts</strong> and switch controller to <strong>BBR</strong> (Google's speed-measuring pacer): watch the queue drop toward zero and RTT snap back near <code>80 ms</code>."
        ],
        predict: {
          q: "After swapping a 16-packet buffer for 512 packets under Cubic, what happens to the upload speed and to the video call RTT?",
          options: ["Speed up 30 %, RTT about the same", "Speed the same, RTT about 8× worse", "Speed the same, RTT the same, fewer drops"],
          answer: 1,
          reveal: "Cubic only slows down when a packet is dropped. A packet is only dropped when the buffer is full. So Cubic fills whatever buffer you give it. 512 packets at 10 Mbps is 614 ms of waiting line, and every video packet stands in it. The drops do not go away: the buffer still fills, just later."
        },
        lab: "bufferbloat",
        code: [
          "on each ACK:   cwnd += 1 / cwnd",
          "on a drop:     cwnd  = cwnd * 0.7",
          "// a drop needs a FULL buffer.",
          "// bigger buffer = longer line,",
          "// not fewer drops."
        ],
        codeNote: `An <b>ACK</b> is the receiver's "got it" reply. <b>cwnd</b>, the congestion window, is how many packets the sender allows in flight at once.`,
        codeWalkthrough: [
          { line: "on each ACK: cwnd += 1 / cwnd", note: "Slowly pushes more packets into the network until something breaks." },
          { line: "on a drop: cwnd = cwnd * 0.7", note: "Only backs off after a packet overflows a completely full buffer." }
        ],
        flip: "Keep the 512 buffer and flip the controller to BBR. BBR measures the link instead of waiting for a drop, so the line stays short. Lessons 6 and 7 show how.",
        transfer: {
          q: "Held-out case: same 10 Mbps link, same Cubic sender, buffer raised to 2,048 packets. Peak RTT?",
          options: ["About 80 ms", "About 700 ms", "About 2.5 s"],
          answer: 2,
          why: "2,048 packets drain at 0.83 packets per ms: 2,458 ms of line, plus the 80 ms path. The size of the buffer sets the pain."
        },
        takeaway: {
          summary: "Loss-based rules like Cubic fill whatever buffer exists in front of the bottleneck, turning oversized router RAM into seconds of lag.",
          next: "To avoid filling the buffer, we first need to know the exact capacity of the pipe itself."
        }
      },
      {
        id: "bdp",
        act: "Act I · Lesson 2 of 8",
        navLabel: "2 · Pipe vs Queue",
        title: "2. The pipe versus the queue",
        subtitle: "How to calculate the exact number of packets that fill the wire with zero waiting.",
        hook: `<p>Picture the 10 Mbps link as a pipe 80 ms long. Packets flow through it; none wait. How many fit inside the pipe at once?</p>
<p>10 Mbps × 0.080 s = 800,000 bits = 100,000 bytes = <b>67 packets</b>. That count is the <b>bandwidth-delay product</b> (<b>BDP</b>): bottleneck bandwidth times the no-queue RTT.</p>
<p>A sender that keeps exactly 67 packets in flight fills the pipe with nothing left over. Every packet beyond 67 cannot be in the pipe. It must be somewhere else.</p>`,
        teach: `<p>Imagine a garden hose that takes <code>80 ms</code> for water to travel from faucet to nozzle and splash back, flowing at <code>0.833</code> packets per millisecond. While the first packet travels out and its receipt travels back, how many packets are currently in motion along that loop?</p>
<p>Multiply the delivery rate by the empty round-trip time: <code>0.833 pkts/ms × 80 ms = 66.7</code> (roughly <code>67</code> packets). That golden target is called the <strong>bandwidth-delay product (BDP)</strong>.</p>
<p>Keeping fewer than <code>67</code> packets in flight leaves the pipe partly empty (wasting speed). Keeping <em>more</em> than <code>67</code> packets in flight cannot squeeze extra water through the narrow nozzle—every extra packet spills into the router's waiting box and adds pure delay.</p>`,
        worked: {
          title: "Worked Example: Sending 134 Packets Into a 67-Packet Pipe",
          steps: [
            "Calculate pipe capacity (BDP): <code>10 Mbps × 0.080 s = 800,000 bits ÷ 12,000 bits/pkt = 66.7</code> (<strong>67 packets</strong>).",
            "Sender puts <code>134</code> packets in flight (<code>2 × BDP</code>).",
            "The moving pipe holds <code>67</code> packets. The remaining <code>134 - 67 = 67</code> packets must sit parked in the router queue.",
            "Draining <code>67</code> queued packets at <code>0.833</code> pkts/ms adds <code>80 ms</code> of wait, so RTT doubles from <code>80 ms</code> to <code>160 ms</code> with zero speed gain."
          ],
          result: "Every packet in flight beyond 1 BDP adds latency without adding a single bit/s of throughput (delivery rate)."
        },
        labIntro: "Slide bandwidth, no-queue RTT, and packets in flight to watch the pipe fill up first and overflow into the queue box.",
        labSteps: [
          "Keep <code>10 Mbps</code> and <code>80 ms</code>, then slide <strong>Packets in flight</strong> down to <code>33</code>: queue is <code>0</code>, RTT is <code>80 ms</code>, but rate drops to <code>4.9 Mbps</code>.",
          "Set <strong>Packets in flight</strong> to <code>67</code> (1 BDP): full <code>10.0 Mbps</code> and <code>0</code> queue!",
          "Push up to <code>134</code>: throughput (delivery rate) freezes at <code>10.0 Mbps</code> while RTT doubles to <code>160 ms</code>."
        ],
        predict: {
          q: "The sender keeps 134 packets in flight (2 × BDP). Where are the extra 67, and what is the RTT?",
          options: ["Spread along the pipe; RTT 80 ms", "In the router buffer; RTT 160 ms", "Dropped; RTT 80 ms"],
          answer: 1,
          reveal: "The pipe is full at 67. The other 67 sit in the buffer, and each new packet waits behind them: 67 ÷ 0.83 per ms = 80 ms of extra wait. RTT doubles while the delivery rate does not move at all."
        },
        lab: "bdp",
        code: [
          "pktsPerMs = mbps * 1e6 / 8 / 1500 / 1000",
          "bdp       = pktsPerMs * rttMs  // packets",
          "queue     = max(0, inflight - bdp)",
          "rtt       = rttMs + queue / pktsPerMs"
        ],
        codeNote: "One <code>max(0, inflight - bdp)</code> formula explains almost all queueing delay on the internet.",
        codeWalkthrough: [
          { line: "bdp = pktsPerMs * rttMs", note: "Exact number of 1,500-byte packets that fit in motion along the empty round trip." },
          { line: "queue = max(0, inflight - bdp)", note: "Any excess packets in flight beyond BDP pile up inside the router buffer." }
        ],
        flip: "Set in-flight to exactly the BDP. The box empties and the rate stays at the full 10 Mbps. That point is the target every controller is hunting for.",
        transfer: {
          q: "Held-out case: a 100 Mbps link with a 20 ms RTT. How many 1,500-byte packets is the BDP?",
          options: ["About 17", "About 167", "About 1,667"],
          answer: 1,
          why: "100 Mbps × 0.020 s = 2,000,000 bits = 250,000 bytes = 167 packets."
        },
        takeaway: {
          summary: "The ideal operating point for any connection is inflight = BDP: 100% link utilization with zero standing queue.",
          next: "Why did older congestion controllers fail to stay near 1 BDP? Let’s look at TCP Reno’s sawtooth."
        }
      },
      {
        id: "reno",
        act: "Act I · Lesson 3 of 8",
        navLabel: "3 · Reno Sawtooth",
        title: "3. The Reno sawtooth: why halving still leaves a queue",
        subtitle: "Why cutting your send window in half on packet loss fails whenever the router buffer is larger than the pipe.",
        hook: `<p><b>Reno</b> is the classic rule, older than Cubic. Two moves, called <b>AIMD</b>: <b>additive increase</b>, add one packet to <b>cwnd</b> (congestion window, packets in flight) every RTT, and <b>multiplicative decrease</b>, halve cwnd on a drop. Plotted over time, cwnd looks like a saw blade.</p>
<p>Our link: BDP 67 packets, buffer 512. Reno grows until pipe plus buffer are both full: cwnd = 67 + 512 = 579. Then a packet drops and cwnd halves to 290.</p>`,
        teach: `<p>In the late 1980s, TCP <strong>Reno</strong> saved the internet from collapse using a simple seesaw called <strong>AIMD</strong>: add <code>+1</code> packet per round trip while things work, and cut the window in half (<code>cwnd / 2</code>) the instant a packet drops.</p>
<p>That worked great when routers used small buffers roughly matching one BDP (<code>~64</code> packets): halving from <code>2 × BDP</code> landed right at <code>1 × BDP</code>, draining the waiting line down to zero for a moment before climbing again.</p>
<p>When modern cheap RAM let routers hold <code>512</code> packets (<code>8 × BDP</code>), Reno broke badly! It climbs all the way to <code>67 + 512 = 579</code> before dropping, then halves to <code>290</code>—which still leaves <code>223</code> packets stranded in line forever.</p>`,
        worked: {
          title: "Worked Example: Halving From 579 Still Leaves 223 Queued Packets",
          steps: [
            "Pipe capacity (BDP) = <code>67</code> packets; router buffer = <code>512</code> packets.",
            "Reno grows <code>+1</code> packet per RTT until both pipe and buffer overflow: peak <code>cwnd = 67 + 512 = 579</code>.",
            "One packet drops, so Reno halves: <code>cwnd = 579 ÷ 2 ≈ 290</code> packets.",
            "Subtract the <code>67</code> packets that fit in the pipe: <code>290 - 67 = 223</code> packets never drain out of the buffer!"
          ],
          result: "On a deep 512-packet buffer, Reno oscillates between 223 and 512 queued packets—never clearing the lag."
        },
        labIntro: "Compare Reno’s sawtooth cwnd (black) against the dashed 67-packet BDP line across 16, 64, and 512-packet buffers.",
        labSteps: [
          "Start at <strong>512 pkts</strong>: notice the red shaded queue floor sits above <code>220</code> packets for the entire second half.",
          "Click <strong>64 pkts</strong> (roughly <code>1 BDP</code>): halving lands right on the dashed line, draining the queue cleanly.",
          "Click <strong>16 pkts</strong> (smaller than BDP): halving drops below <code>67</code>, starving throughput down below <code>8.5 Mbps</code>."
        ],
        predict: {
          q: "Right after Reno halves cwnd from 579 to 290 (with BDP = 67), does the router queue empty?",
          options: ["Yes, halving clears the buffer", "No, 223 packets are still waiting", "No, all 290 are waiting"],
          answer: 1,
          reveal: "The pipe holds 67. 290 − 67 = 223 packets stay in the buffer. The queue never gets near zero, so the RTT never gets near 80 ms. Halving a big number is still a big number."
        },
        lab: "reno",
        code: [
          "onAck:  cwnd += 1 / cwnd  // +1 per RTT",
          "onLoss: cwnd  = cwnd / 2",
          "// queue = cwnd - bdp when positive",
          "// buffer 512: 290 - 67 = 223 waiting",
          "// buffer  67: 67 - 67 = 0 waiting"
        ],
        codeNote: 'The classic rule "size router buffers equal to BDP" was invented specifically so Reno’s 50% cut could drain the line.',
        codeWalkthrough: [
          { line: "onAck: cwnd += 1 / cwnd", note: "Slow linear climb—only 1 extra packet allowed per round trip." },
          { line: "onLoss: cwnd = cwnd / 2", note: "Cuts total in-flight packets in half, which leaves excess queued if buffer is much larger than BDP." }
        ],
        flip: 'Flip the buffer to 64 packets, about one BDP. Now the halving lands right on the pipe size: the queue empties for an instant and the link still stays busy. That is the classic "buffer = BDP" rule, and lesson 8 shows where it breaks.',
        transfer: {
          q: "Held-out case: buffer 16 packets, BDP 67. After Reno halves from 83 to 41, what happens to throughput?",
          options: ["Stays at 10 Mbps", "Drops: 41 packets cannot fill a 67-packet pipe", "Rises, since nothing is queued"],
          answer: 1,
          why: "Below the BDP the pipe runs partly empty. 41 ÷ 67 of the link is used until cwnd climbs back. A buffer smaller than the BDP costs throughput under Reno."
        },
        takeaway: {
          summary: "Reno needs buffer ≈ BDP: too deep leaves a permanent queue; too shallow starves throughput after every 50% cut.",
          next: "Why did Linux and macOS replace Reno with Cubic—and did Cubic fix bufferbloat or make it worse?"
        }
      },
      {
        id: "cubic",
        act: "Act II · Lesson 4 of 8",
        navLabel: "4 · Cubic Curve",
        title: "4. Cubic's window: fast far from the edge, slow near it",
        subtitle: "How Cubic scales to high-speed gigabit pipes—while keeping deep buffers even fuller than Reno.",
        hook: `<p>Reno adds one packet per RTT. On a 10 Gbps link with a 100 ms RTT, the BDP is 83,000 packets, and recovering from one halving takes 41,000 RTTs: over an hour.</p>
<p>Cubic grows by wall-clock time instead. It remembers the window where the last drop happened, <b>W<sub>max</sub></b>, and follows a cubic curve toward it: fast at first, flat as it arrives, fast again past it. On a drop it keeps 70 %, not 50 %.</p>`,
        teach: `<p>Adding <code>+1</code> packet per round trip was fine at <code>1 Mbps</code>, yet hopelessly slow on modern fiber links. If a <code>10 Gbps</code> transfer loses one packet, Reno takes over an hour just to climb back up!</p>
<p>Linux’s default <strong>Cubic</strong> solves that with a cubic math curve driven by real elapsed seconds <code>t</code> since the last drop, independent of RTT. After a drop at <code>W<sub>max</sub></code>, it only drops down to <code>0.7 × W<sub>max</sub></code>, races up quickly at first, flattens gently near <code>W<sub>max</sub></code> at time <code>K</code> to probe carefully, and then accelerates upward again past <code>K</code>.</p>
<p>Notice the trade-off: because Cubic keeps <code>70%</code> instead of <code>50%</code> and ramps steeply past <code>W<sub>max</sub></code>, it keeps a <code>512</code>-packet buffer even fuller on average than Reno!</p>`,
        worked: {
          title: "Worked Example: Computing Plateau Time K = cbrt(W_max × 0.3 / 0.4)",
          steps: [
            "Suppose the last packet dropped at <code>W<sub>max</sub> = 1,000</code> packets, so Cubic backs off 30% to <code>700</code>.",
            "Using <code>C = 0.4</code>, compute time <code>K</code> to return to <code>1,000</code>: <code>K = ∛(1,000 × 0.3 ÷ 0.4) = ∛(750)</code>.",
            "Since <code>9³ = 729</code>, <code>K ≈ 9.09</code> seconds.",
            "At <code>t = K</code>, <code>(t - K)³ = 0</code> so the slope goes completely flat right at <code>1,000</code>; past <code>K</code> it shoots upward quickly."
          ],
          result: "K depends only on W_max (2 s for W_max=10, 9.1 s for 1,000, 42 s for 100,000)—not on RTT."
        },
        labIntro: "Slide W_max to reshape the cubic S-curve W(t), then toggle the live 512-buffer comparison between Reno and Cubic.",
        labSteps: [
          "Slide <strong>Wmax</strong> to <code>1000</code> and verify the flat plateau lands right at <code>K = 9.1 s</code>.",
          "Compare the red Cubic curve against the dashed grey Reno line: Cubic reaches high speed fast, then hovers smoothly near <code>Wmax</code>.",
          "Toggle the bottom <strong>Live controller</strong> from <strong>Reno</strong> to <strong>Cubic</strong> and watch average RTT rise because Cubic keeps 70% instead of 50%."
        ],
        predict: {
          q: "Cubic cut from W<sub>max</sub> = 1,000 packets to 700. The curve reaches 1,000 again at time K. With C = 0.4, what is K?",
          options: ["About 0.75 s", "About 9 s", "About 90 s"],
          answer: 1,
          reveal: "K = cube root of (W<sub>max</sub> × 0.3 ÷ C) = cube root of 750 = 9.1 s. The same formula gives 2 s for W<sub>max</sub> = 10 and 42 s for W<sub>max</sub> = 100,000. Big pipes get a long, flat plateau near the old edge, then a steep climb past it."
        },
        lab: "cubic",
        code: [
          "K    = cbrt(wMax * 0.3 / C)  // C = 0.4",
          "W(t) = C * (t - K)^3 + wMax",
          "// t in seconds since the drop",
          "// flat at t = K, steep after it"
        ],
        codeNote: "Because <code>(t - K)³</code> grows slowly near <code>0</code>, Cubic lingers near its previous best rate before probing higher.",
        codeWalkthrough: [
          { line: "K = cbrt(wMax * 0.3 / C)", note: "Sets the exact second when the window recovers back to W_max." },
          { line: "W(t) = C * (t - K)^3 + wMax", note: "Concave sprint up to K, flat plateau at K, convex probe upward past K." }
        ],
        flip: "Flip the live link from Reno to Cubic on the 512 buffer. Cubic's cut is smaller (70 %) and its climb past W<sub>max</sub> is steep, so the queue sits even higher on average: the measured RTT goes up, not down.",
        transfer: {
          q: "Held-out case: W<sub>max</sub> = 10 packets, C = 0.4. Roughly when does W(t) reach W<sub>max</sub> again?",
          options: ["About 0.2 s", "About 2 s", "About 20 s"],
          answer: 1,
          why: "cube root of (10 × 0.3 ÷ 0.4) = cube root of 7.5 = 1.96 s. The time is set by W<sub>max</sub> alone, not by the RTT."
        },
        takeaway: {
          summary: "Cubic recovers fast on big pipes using a wall-clock cubic curve, yet still fills deep buffers just like Reno.",
          next: "Even when cwnd is smaller than BDP, sending packets in tight clumps can still overflow a router. Why?"
        }
      },
      {
        id: "pacing",
        act: "Act II · Lesson 5 of 8",
        navLabel: "5 · Burst Pacing",
        title: "5. Bursts make micro-queues",
        subtitle: "Why sending 40 packets all at once overflows a 16-packet router even when the average rate is half the link.",
        hook: `<p>cwnd says how many packets may be in flight. It says nothing about <i>when</i> they leave. A laptop on gigabit Wi-Fi can put 10 packets on the wire in 0.1 ms. The 10 Mbps uplink forwards one every 1.2 ms.</p>
<p>So the burst piles up at the router even when the average rate is far below the link's.</p>`,
        teach: `<p>Your congestion window <code>cwnd = 40</code> is far below our <code>67</code>-packet BDP pipe—so the link is not even full on average! Yet if your laptop dumps all <code>40</code> packets onto fast gigabit Wi-Fi in one clump at <code>t = 0 ms</code>, they slam into the <code>10 Mbps</code> uplink simultaneously.</p>
<p>The uplink can only serialize one packet every <code>1.2 ms</code>. While packet #1 leaves right away, packets #2 through #40 slam into the router's tiny <code>16</code>-packet waiting line—dropping <strong>23 packets</strong> on an otherwise quiet connection!</p>
<p><strong>Pacing</strong> fixes micro-bursts completely: instead of dumping <code>n</code> packets at once, spread them evenly every <code>RTT / n</code> milliseconds so each packet clears the router before the next arrives.</p>`,
        worked: {
          title: "Worked Example: Burst of 10 vs. Burst of 40 Packets",
          steps: [
            "Link forwards <code>1</code> packet every <code>1.2 ms</code>. Send <code>10</code> packets back-to-back at <code>t = 0</code>.",
            "Packet #1 exits immediately; packets #2..#10 (<code>9</code> packets) wait in queue. Packet #10 waits <code>9 × 1.2 = 10.8 ms</code>.",
            "Now send a <strong>burst of 40</strong> into a <code>16</code>-packet buffer: #1 exits, #2..#17 fill the <code>16</code> buffer slots, and <code>40 - 17 = 23</code> packets drop!",
            "Turn on <strong>Pacing</strong> (1 packet every <code>80 ms ÷ 40 = 2.0 ms</code>): since <code>2.0 ms &gt; 1.2 ms</code>, the router drains faster than packets arrive—queue never exceeds <code>1</code> and drops = <code>0</code>."
          ],
          result: "Pacing eliminates micro-queues and burst packet loss without lowering average speed at all."
        },
        labIntro: "Compare Burst vs. Paced sends on the router queue trace over one 80 ms round trip, and test a 40-packet burst on a 16-packet buffer.",
        labSteps: [
          "Start at <code>10</code> packets, <strong>Burst</strong>: see peak queue = <code>9</code> and last packet wait = <code>11 ms</code>.",
          "Click <strong>Paced</strong>: queue collapses to <code>0</code> immediately at the exact same average rate.",
          "Flip back to <strong>Burst</strong>, select <strong>16 pkts</strong> buffer, and slide <strong>Packets per round trip</strong> to <code>40</code> to see <code>23</code> packets dropped."
        ],
        predict: {
          q: "10 packets leave back-to-back into an empty router on a 10 Mbps link. How long does the last one wait before it is forwarded?",
          options: ["0 ms: the average rate is fine", "About 11 ms", "About 80 ms"],
          answer: 1,
          reveal: "Nine packets are ahead of it, and each takes 1.2 ms to forward: about 11 ms. Ten small bursts per RTT add ten micro-queues. Pacing, spreading the same 10 packets evenly over the RTT, keeps the line at zero or one."
        },
        lab: "pacing",
        code: [
          "gap = rtt / n          // paced",
          "for i in 0..n: send at i * gap",
          "// burst: send all n at t = 0",
          "// peak queue burst ~= n - 1",
          "// peak queue paced  <= 1"
        ],
        codeNote: "Modern Linux and QUIC pace every packet using a timer instead of firing whole windows in bursts.",
        codeWalkthrough: [
          { line: "gap = rtt / n", note: "Spreads n packets evenly across the round trip." },
          { line: "// peak queue paced <= 1", note: "Each packet clears the bottleneck before or right as the next arrives." }
        ],
        flip: "Set the burst to 40 packets with the 16-packet buffer. More than half of the burst is dropped even though the link is otherwise idle.",
        transfer: {
          q: "Held-out case: a burst of 40 packets into an empty 16-packet buffer at 10 Mbps. How many are dropped?",
          options: ["0", "About 23", "About 40"],
          answer: 1,
          why: "One is forwarded at once, 16 can wait, so 17 fit. The other 23 arrive to a full line and are discarded. Pacing the same 40 over the RTT drops none."
        },
        takeaway: {
          summary: "Controlling send timing (pacing) matters just as much as controlling cwnd—bursts create micro-queues and drops even below BDP.",
          next: "Now we have all the pieces to understand Google’s BBR: how does it find BDP without waiting for packet drops?"
        }
      },
      {
        id: "operating-point",
        act: "Act III · Lesson 6 of 8",
        navLabel: "6 · BBR Knee",
        title: "6. BBR's operating point: two numbers, measured apart",
        subtitle: "Why no single packet can measure true bottleneck bandwidth and true empty RTT at the same time.",
        hook: `<p>Every lesson so far had the same picture. Below the BDP, more in flight means more delivery rate and the RTT stays flat. Past the BDP, the rate stops at the bottleneck and only the RTT grows.</p>
<p>The best point is the knee: in flight = BDP. To stand there a sender needs two numbers: <b>max_bw</b>, the bottleneck bandwidth, and <b>min_rtt</b>, the no-queue RTT. <b>BBR</b> (Bottleneck Bandwidth and Round-trip propagation time) measures both and ignores drops.</p>`,
        teach: `<p>Look at the two curves in the chart below: delivery rate (green) climbs linearly until <code>inflight = BDP</code>, then hits a flat ceiling at <code>10 Mbps</code>. Meanwhile, RTT (red) stays flat at <code>80 ms</code> until <code>inflight = BDP</code>, then climbs upward linearly.</p>
<p>That sharp corner where the green line flattens and the red line starts rising is called the <strong>knee</strong> (<code>inflight = BDP</code>). It is the optimal operating point on any network.</p>
<p>Here is the catch: <strong>you cannot measure both numbers simultaneously from the same queue state!</strong> To learn <code>max_bw</code>, you must push enough traffic to slightly overfill the pipe (above the knee). To learn <code>min_rtt</code>, you must drain the pipe so zero queue remains (at or below the knee). So BBR measures them in separate sliding time windows.</p>`,
        worked: {
          title: "Worked Example: Reading Rate & RTT at 200 Packets in Flight",
          steps: [
            "True link is <code>10 Mbps</code> (<code>0.833</code> pkts/ms), true empty <code>min_rtt = 80 ms</code>, so true <code>BDP = 67</code> packets.",
            "Put <code>200</code> packets in flight (well above the knee).",
            "Delivery rate reading = <code>10.0 Mbps</code> (<strong>honest!</strong> The pipe is completely full).",
            "RTT reading = <code>200 ÷ 0.833 = 240 ms</code> (<strong>inflated!</strong> Contains <code>80 ms</code> path + <code>160 ms</code> queue). Multiplying <code>10 Mbps × 240 ms</code> would wrongly overestimate BDP by <code>3×</code>!"
          ],
          result: "BBR takes the max rate over the last 10 RTTs and the min RTT over the last 10 seconds, then multiplies max_bw × min_rtt."
        },
        labIntro: "Slide packets in flight from 0 to 300 along the knee curve and read which measurement is honest vs. distorted at each region.",
        labSteps: [
          "Slide left to <code>30</code> packets (below knee): <code>RTT = 80 ms</code> (honest), but rate says <code>4.5 Mbps</code> (too low!).",
          "Slide right to <code>134</code> packets (<code>2 × BDP</code>): rate says <code>10.0 Mbps</code> (honest), but RTT reads <code>160 ms</code> (includes queue).",
          "Set right on <code>67</code> packets (the knee): both readings meet at the corner—<code>10.0 Mbps</code> and <code>80 ms</code>."
        ],
        predict: {
          q: "Can one measurement give both max_bw and min_rtt at once?",
          options: ["Yes: rate and RTT from the same ACKs", "No: max_bw shows only above the knee, min_rtt only below it", "Yes, if the buffer is big enough"],
          answer: 1,
          reveal: "Below the knee the RTT is honest but the rate is not yet at the bottleneck. Above it the rate is honest but the RTT includes queue. BBR keeps the largest rate seen in the last 10 round trips and the smallest RTT seen in the last 10 seconds, and multiplies them."
        },
        lab: "operating-point",
        code: [
          "max_bw  = max(rate samples, 10 RTTs)",
          "min_rtt = min(rtt samples, 10 s)",
          "bdp     = max_bw * min_rtt",
          "pacing  = gain * max_bw",
          "cwnd    = 2 * bdp     // a safety cap"
        ],
        codeNote: "Notice that packet loss never enters BBR’s rate equation—pacing is driven purely by measured <code>max_bw</code> and <code>min_rtt</code>.",
        codeWalkthrough: [
          { line: "max_bw = max(rate samples, 10 RTTs)", note: "Tracks the highest delivery rate observed recently (when the pipe was saturated)." },
          { line: "min_rtt = min(rtt samples, 10 s)", note: "Tracks the lowest RTT observed recently (when the queue was empty)." }
        ],
        flip: "Set in-flight to 2 × BDP. The rate reading says 10 Mbps, true. The RTT reading says 160 ms, twice the truth. A controller that trusted it would compute a BDP twice too big.",
        transfer: {
          q: "Held-out case: 10 Mbps, min_rtt 80 ms, 200 packets in flight. What do the two readings say?",
          options: ["Rate 10 Mbps, RTT 240 ms", "Rate 30 Mbps, RTT 80 ms", "Rate 10 Mbps, RTT 80 ms"],
          answer: 0,
          why: "200 ÷ 0.83 per ms = 240 ms to drain everything in flight. The rate is capped at the link; the RTT carries 160 ms of queue."
        },
        takeaway: {
          summary: "BBR estimates the knee by combining a windowed maximum delivery rate and a windowed minimum RTT measured at different times.",
          next: "How does BBR actively visit both sides of the knee so those two filters never go stale?"
        }
      },
      {
        id: "state-machine",
        act: "Act III · Lesson 7 of 8",
        navLabel: "7 · BBR States",
        title: "7. BBR's four states",
        subtitle: "How Startup, Drain, ProbeBW, and ProbeRTT keep BBR locked onto changing internet speeds.",
        hook: `<p>BBR cannot stand still at the knee: the path can change. So it cycles through four states, each setting the <b>pacing gain</b>, the multiplier on max_bw that sets the send rate.</p>
<p><b>Startup</b>: gain 2.89, doubling the rate every RTT until max_bw stops growing. <b>Drain</b>: gain 0.35 for one RTT to empty the queue Startup made. <b>ProbeBW</b>: an 8-phase cycle of gains 1.25, 0.75, then six at 1.0. <b>ProbeRTT</b>: every 10 s, cwnd drops to 4 packets for 200 ms to re-measure min_rtt.</p>`,
        teach: `<p>To find the pipe size fast when a connection opens—and adapt whenever Wi-Fi slows down or frees up—BBR runs a tiny four-state loop controlled by its <strong>pacing gain</strong> (multiplier on <code>max_bw</code>):</p>
<p><strong>1. Startup (gain 2.89):</strong> roughly doubles sending speed each RTT until delivery rate plateaus for 3 RTTs—fast discovery, though it leaves a temporary overshoot queue.<br>
<strong>2. Drain (gain 0.35):</strong> slows down briefly to drain that overshoot queue back to the knee.<br>
<strong>3. ProbeBW (8-phase cycle):</strong> cruises at <code>1.0×</code> most of the time, briefly nudges up to <code>1.25×</code> to test if more bandwidth opened up, then drops to <code>0.75×</code> to drain any extra packet.<br>
<strong>4. ProbeRTT:</strong> if <code>min_rtt</code> has not dropped in <code>10 s</code>, drops <code>cwnd = 4</code> for <code>200 ms</code> to flush queues and measure true base delay.</p>`,
        worked: {
          title: "Worked Example: Startup Overshoot & ProbeRTT Overhead",
          steps: [
            "Start at <code>10</code> packets/RTT on a <code>67</code>-packet pipe: <code>10 → 20 → 40 → 80</code> fills the pipe in just <code>3</code> doublings!",
            "BBR waits <code>3</code> flat RTTs to be sure bandwidth stopped rising, building an overshoot queue—then <strong>Drain</strong> (<code>0.35×</code>) empties it cleanly.",
            "In steady state, <strong>ProbeBW</strong> spends 6 of 8 rounds at <code>1.0×</code>, 1 probing up (<code>1.25×</code>), and 1 draining down (<code>0.75×</code>).",
            "Every <code>10,000 ms</code>, <strong>ProbeRTT</strong> pauses down to <code>4</code> packets for <code>200 ms</code>: only <code>200 ÷ 10,000 = 2%</code> overhead."
          ],
          result: "BBR reaches full link speed in under 1 second, stays near 0 queue in ProbeBW, and refreshes min_rtt every 10 s for a 2% cost."
        },
        labIntro: "Inspect a 25-second BBR run (or zoom into the first 3 seconds) showing state color bands, pacing gain, and router queue depth.",
        labSteps: [
          "Flip <strong>Run length</strong> to <strong>3 s</strong>: read the exact timestamps of the orange <code>startup</code> spike and pink <code>drain</code> drop.",
          "Flip back to <strong>25 s</strong>: watch the tiny green <code>probe_bw</code> ripples keep queue near zero.",
          "Locate both blue <code>probe_rtt</code> bands around <code>10.5 s</code> and <code>20.7 s</code> where BBR briefly flushes the path."
        ],
        predict: {
          q: "Startup begins with 10 packets per RTT on the 67-packet pipe. How many RTTs until the pipe is full?",
          options: ["About 3", "About 7", "About 57"],
          answer: 0,
          reveal: "10 → 20 → 40 → 80: three doublings. Startup then needs 3 more round trips to notice max_bw has stopped growing, so it overshoots and builds a queue. That is exactly what Drain is for."
        },
        lab: "state-machine",
        code: [
          "startup:  gain 2.89 until bw flat 3 RTTs",
          "drain:    gain 0.35 until inflight <= bdp",
          "probe_bw: [1.25, .75, 1, 1, 1, 1, 1, 1]",
          "probe_rtt: cwnd = 4 for 200 ms",
          "           every 10 s"
        ],
        codeNote: "Each state exists for one job: find max_bw fast, drain startup queue, cruise/probe BW, and refresh min_rtt.",
        codeWalkthrough: [
          { line: "probe_bw: [1.25, .75, 1, 1, 1, 1, 1, 1]", note: "Tests +25% speed for 1 RTT, immediately drains -25% for 1 RTT, then cruises at 1.0x." },
          { line: "probe_rtt: cwnd = 4 for 200 ms", note: "Brief 2% pause every 10 s so any hidden standing queue clears out." }
        ],
        flip: "Flip the run length to 3 seconds and read off the Startup and Drain timestamps. Then flip back to 25 s and count ProbeRTT dips: 10 seconds apart.",
        transfer: {
          q: "Held-out case: during ProbeRTT cwnd is 4 for 200 ms every 10 s. What share of time is the sender nearly idle?",
          options: ["About 0.2 %", "About 2 %", "About 20 %"],
          answer: 1,
          why: "200 ms out of every 10,000 ms is 2 %. That is the price of a fresh min_rtt."
        },
        takeaway: {
          summary: "BBR’s four-state loop discovers bottleneck speed in under a second and maintains high throughput with near-zero queue delay.",
          next: "What happens in the real world when a BBR upload shares a router with an older Cubic or Reno download?"
        }
      },
      {
        id: "coexist",
        act: "Act III · Lesson 8 of 8",
        navLabel: "8 · Flow Sharing",
        title: "8. Sharing a bottleneck: who wins?",
        subtitle: "Race Cubic, Reno, and BBR side-by-side through shallow and deep router buffers.",
        hook: `<p>Real links are shared. Put a Cubic upload and a BBR upload through the same 10 Mbps bottleneck. Cubic backs off on every drop. BBR ignores drops and paces at its measured max_bw.</p>
<p>In the 16-packet buffer, drops are frequent for both flows.</p>`,
        teach: `<p>When two connections share the same <code>10 Mbps</code> bottleneck, they interact through the router queue. How they split the speed depends dramatically on whether the controllers react to drops or pace by bandwidth:</p>
<p><strong>Cubic vs. BBR on a shallow 16-packet buffer:</strong> BBR paces steadily near <code>10 Mbps</code> (with <code>1.25×</code> probes). Whenever drops happen, Cubic slashes its window to <code>70%</code> while BBR ignores the drop and keeps pacing—starving Cubic down to <code>~1 Mbps</code> while BBR takes <code>~9 Mbps</code>!</p>
<p><strong>Cubic vs. BBR on a deep 512-packet buffer:</strong> Cubic’s large queue lowers the rate BBR measures per flow and lets Cubic keep packets in flight, shifting the split closer to <code>6 Mbps</code> vs. <code>4 Mbps</code>. Meanwhile, two loss-based flows (Reno + Reno) still fill the deep buffer together and force both users to pay <code>500 ms</code> lag.</p>`,
        worked: {
          title: "Worked Example: Why Buffer Depth Flips Fairness Between Cubic & BBR",
          steps: [
            "Set link = <code>10 Mbps</code>, <code>80 ms</code> RTT, Flow A = <strong>Cubic</strong>, Flow B = <strong>BBR</strong> (joins at 3 s).",
            "On a <strong>16-packet buffer</strong>: frequent drops punish Cubic (<code>cwnd *= 0.7</code>), while BBR ignores drops -> BBR takes <code>~8.5–9 Mbps</code>, Cubic drops under <code>1.5 Mbps</code>.",
            "Switch to a <strong>512-packet buffer</strong>: Cubic holds a deep queue, capping BBR’s measured share -> Cubic gets <code>~3–4 Mbps</code>, BBR gets <code>~5–6 Mbps</code> (and RTT climbs for both).",
            "Switch both flows to <strong>Reno</strong> on <code>512</code> packets: they share evenly, yet both pay <code>400–600 ms</code> RTT."
          ],
          result: "No single rule is magic on mixed networks—this exact fairness tension drove BBRv2 and BBRv3."
        },
        labIntro: "Capstone simulator: configure both flows (Cubic, Reno, BBR), buffer depth, link speed, and RTT, then compare throughput, drops, and RTT.",
        labSteps: [
          "Start with <strong>Flow A: Cubic</strong>, <strong>Flow B: BBR</strong>, <strong>16 pkts</strong> buffer: watch BBR take ~<code>9 Mbps</code> while Cubic gets starved.",
          "Click <strong>512 pkts</strong> buffer: Cubic holds a queue and regains a big slice, though both flows pay higher RTT.",
          "Try <strong>Reno + Reno</strong> on <code>16</code> pkts (fair, ~80 ms) vs. <code>512</code> pkts (fair, ~500 ms lag), then <strong>BBR + BBR</strong> on <code>512</code> pkts."
        ],
        predict: {
          q: "Buffer 16 packets, one Cubic flow and one BBR flow on a 10 Mbps link. How is the 10 Mbps split?",
          options: ["About even", "BBR takes about 9 of 10", "Cubic takes about 9 of 10"],
          answer: 1,
          reveal: "Every drop makes Cubic cut to 70 %; BBR keeps pacing at the rate it measured. In the shallow buffer BBR takes about 9 Mbps and Cubic is starved. In the 512 buffer the split is closer to 6 and 4: Cubic can hold a queue, which drives BBR's max_bw estimate down."
        },
        lab: "coexist",
        code: [
          "cubic.onLoss: cwnd *= 0.7",
          "bbr.onLoss:   // nothing",
          "// shallow buffer: many drops",
          "//   -> cubic starves",
          "// deep buffer: cubic queues",
          "//   -> bbr sees lower max_bw"
        ],
        codeNote: "Because BBR ignores packet drops in v1, shallow buffers favor BBR heavily over loss-based TCP.",
        codeWalkthrough: [
          { line: "cubic.onLoss: cwnd *= 0.7", note: "Every drop knocks Cubic backward by 30%." },
          { line: "bbr.onLoss: // nothing", note: "BBR keeps pacing at its windowed max_bw unless ProbeBW measures less delivery." }
        ],
        flip: "Flip both flows to Reno on the 16 buffer: they split within a few percent. Flip both to BBR on the 512 buffer: the late starter gets the smaller share but is not starved. One honest limit of this model: it never retransmits, so on the 16 buffer a late BBR flow loses half its packets and its max_bw never grows. Real BBR converges, slowly, through the 1.25 probe.",
        transfer: {
          q: "Held-out case: two Reno flows, buffer 512. What does the queue look like?",
          options: ["Empty: they take turns", "Full most of the time, both flows pay 400 to 600 ms RTT", "Half full, RTT about 300 ms"],
          answer: 1,
          why: "Two loss-based flows fill the buffer together. Each halves only when a drop happens, and a drop needs a full buffer. Adding a flow does not change what the buffer does to RTT."
        },
        takeaway: {
          summary: "Understanding BDP, pacing, and loss vs. model-based control explains bufferbloat, BBR’s low-latency win, and why mixed-flow fairness matters.",
          next: "You can inspect net-sim.js and bbr.js or run all 19 Node tests (69 assertions) locally to experiment with your own congestion rules."
        }
      }
    ];
  }
});

// 3d-stage.js
function mat4Multiply(a, b) {
  let o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    let b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3, o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3, o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3, o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return o;
}
function mat4Perspective(fovRad, aspect, near, far) {
  let f = 1 / Math.tan(fovRad / 2), nf = 1 / (near - far), o = new Float32Array(16);
  return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
}
function mat4LookAt(eye, target) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2], zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl, zy /= zl, zz /= zl;
  let xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl, xz /= xl;
  let yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, o = new Float32Array(16);
  return o[0] = xx, o[4] = xy, o[8] = xz, o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
}
function mat4TRS(pos, rot, scale) {
  let [tx, ty, tz] = pos, [rx, ry, rz] = rot, [sx, sy, sz] = scale, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
  return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = tx, o[13] = ty, o[14] = tz, o[15] = 1, o;
}
function projectPoint(vp, p, w, h) {
  let x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (pw <= 0.05) return { sx: 0, sy: 0, z: -1, visible: !1 };
  let nx = x / pw, ny = y / pw;
  return { sx: (nx * 0.5 + 0.5) * w, sy: (1 - (ny * 0.5 + 0.5)) * h, z: z / pw, visible: nx >= -1.35 && nx <= 1.35 && ny >= -1.35 && ny <= 1.35 };
}
function buildBox() {
  let faces = [
    [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
    [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
    [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
    [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
    [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
    [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
  ], tri = [];
  for (let [n, a, b, c, d] of faces) for (let v of [a, b, c, a, c, d]) tri.push(...v, ...n);
  let corners = [
    [-0.5, -0.5, -0.5],
    [0.5, -0.5, -0.5],
    [0.5, 0.5, -0.5],
    [-0.5, 0.5, -0.5],
    [-0.5, -0.5, 0.5],
    [0.5, -0.5, 0.5],
    [0.5, 0.5, 0.5],
    [-0.5, 0.5, 0.5]
  ], wire = [];
  for (let [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]])
    wire.push(...corners[i], 0, 1, 0, ...corners[j], 0, 1, 0);
  return { tri: new Float32Array(tri), wire: new Float32Array(wire) };
}
function buildSphere(latBands = 12, lonBands = 18) {
  let pts = [];
  for (let lat = 0; lat <= latBands; lat++) {
    let t = lat * Math.PI / latBands, st = Math.sin(t), ct = Math.cos(t);
    for (let lon = 0; lon <= lonBands; lon++) {
      let p = lon * TAU / lonBands, x = Math.cos(p) * st, y = ct, z = Math.sin(p) * st;
      pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
    }
  }
  let v = [], s = lonBands + 1;
  for (let lat = 0; lat < latBands; lat++)
    for (let lon = 0; lon < lonBands; lon++) {
      let a = pts[lat * s + lon], b = pts[(lat + 1) * s + lon], c = pts[(lat + 1) * s + lon + 1], d = pts[lat * s + lon + 1];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  return new Float32Array(v);
}
function buildCyl(segs = 20) {
  let v = [];
  for (let i = 0; i < segs; i++) {
    let a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    v.push(
      x0 * 0.5,
      -0.5,
      z0 * 0.5,
      x0,
      0,
      z0,
      x1 * 0.5,
      -0.5,
      z1 * 0.5,
      x1,
      0,
      z1,
      x1 * 0.5,
      0.5,
      z1 * 0.5,
      x1,
      0,
      z1,
      x0 * 0.5,
      -0.5,
      z0 * 0.5,
      x0,
      0,
      z0,
      x1 * 0.5,
      0.5,
      z1 * 0.5,
      x1,
      0,
      z1,
      x0 * 0.5,
      0.5,
      z0 * 0.5,
      x0,
      0,
      z0
    );
  }
  return new Float32Array(v);
}
function buildTorus(majorR = 0.5, tubeR = 0.04, segs = 36, tSegs = 8) {
  let v = [], pt = (u, w) => {
    let cu = Math.cos(u), su = Math.sin(u), cw = Math.cos(w), sw = Math.sin(w), r = majorR + tubeR * cw;
    return [r * cu, tubeR * sw, r * su, cw * cu, sw, cw * su];
  };
  for (let i = 0; i < segs; i++) {
    let u0 = i / segs * TAU, u1 = (i + 1) / segs * TAU;
    for (let j = 0; j < tSegs; j++) {
      let w0 = j / tSegs * TAU, w1 = (j + 1) / tSegs * TAU, a = pt(u0, w0), b = pt(u1, w0), c = pt(u1, w1), d = pt(u0, w1);
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return new Float32Array(v);
}
function mountTcpBbr3dStage(hostEl, initialOpts = {}) {
  let wrap = document.createElement("div");
  wrap.className = "bbr-3d-wrap";
  let viewport = document.createElement("div");
  viewport.className = "bbr-3d-viewport";
  let glCanvas = document.createElement("canvas");
  glCanvas.className = "bbr-3d-gl", glCanvas.setAttribute("aria-label", "Interactive 3D Bottleneck Pipe and Glowing Router Buffer Tank");
  let hudCanvas = document.createElement("canvas");
  hudCanvas.className = "bbr-3d-hud", hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
  let bar = document.createElement("div");
  bar.className = "bbr-3d-bar";
  let presets = [
    ["iso", "Isometric 3D"],
    ["top", "Top-Down"],
    ["close", "Close-Up"]
  ], cam = { yaw: 0.42, pitch: 0.38, dist: 8.6, target: [0, 0.2, 0] }, goal = { ...cam, target: [...cam.target] };
  for (let [key, label] of presets) {
    let b = document.createElement("button");
    b.type = "button", b.className = "bbr-3d-btn", b.textContent = label, b.addEventListener("click", () => {
      key === "top" ? goal = { yaw: 0, pitch: 1.34, dist: 8.6, target: [0, 0.1, 0] } : key === "close" ? goal = { yaw: 0.2, pitch: 0.22, dist: 5.9, target: [0, 0.3, 0] } : goal = { yaw: 0.42, pitch: 0.38, dist: 8.6, target: [0, 0.2, 0] };
    }), bar.append(b);
  }
  let hint = document.createElement("span");
  hint.className = "bbr-3d-hint", hint.textContent = "Drag orbit · Scroll zoom", bar.append(hint), wrap.append(viewport, bar), hostEl.append(wrap);
  let gl = glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }) || glCanvas.getContext("experimental-webgl", { antialias: !0, alpha: !1 }), hctx = hudCanvas.getContext("2d"), prog = null, loc = {}, meshes = {};
  if (gl) {
    let compile = (type, src) => {
      let s = gl.createShader(type);
      return gl.shaderSource(s, src), gl.compileShader(s), s;
    };
    prog = gl.createProgram(), gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog), loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNorm: gl.getAttribLocation(prog, "aNorm"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uVP: gl.getUniformLocation(prog, "uVP"),
      uColor: gl.getUniformLocation(prog, "uColor"),
      uEmissive: gl.getUniformLocation(prog, "uEmissive"),
      uEye: gl.getUniformLocation(prog, "uEye"),
      uUnlit: gl.getUniformLocation(prog, "uUnlit")
    };
    let mk = (arr) => {
      let buf = gl.createBuffer();
      return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
    }, box = buildBox();
    meshes = {
      box: mk(box.tri),
      boxWire: mk(box.wire),
      sphere: mk(buildSphere()),
      cyl: mk(buildCyl()),
      torus: mk(buildTorus())
    }, gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND);
  }
  let dragging = !1, lx = 0, ly = 0;
  glCanvas.addEventListener("pointerdown", (ev) => {
    dragging = !0, lx = ev.clientX, ly = ev.clientY, glCanvas.setPointerCapture(ev.pointerId);
  }), glCanvas.addEventListener("pointermove", (ev) => {
    dragging && (goal.yaw -= (ev.clientX - lx) * 85e-4, goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 7e-3, 0.1, 1.46), lx = ev.clientX, ly = ev.clientY);
  });
  let end = () => {
    dragging = !1;
  };
  glCanvas.addEventListener("pointerup", end), glCanvas.addEventListener("pointercancel", end), glCanvas.addEventListener("wheel", (ev) => {
    ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, 4.4, 13.8);
  }, { passive: !1 });
  let state = {
    cc: "cubic",
    queuePkts: 120,
    bufferPkts: 120,
    rttMs: 224,
    bwMbps: 10,
    ...initialOpts
  }, raf = 0, render2 = (now) => {
    let t = now * 1e-3, rect = viewport.getBoundingClientRect(), w = Math.max(260, Math.round(rect.width || 560)), h = Math.max(220, Math.round(rect.height || 300)), dpr = Math.min(2, window.devicePixelRatio || 1);
    (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr)), cam.yaw = lerp(cam.yaw, goal.yaw, 0.1), cam.pitch = lerp(cam.pitch, goal.pitch, 0.1), cam.dist = lerp(cam.dist, goal.dist, 0.1);
    let cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), eye = [
      cam.target[0] + cam.dist * cp * Math.sin(cam.yaw),
      cam.target[1] + cam.dist * sp,
      cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)
    ], vp = mat4Multiply(mat4Perspective(42 * Math.PI / 180, w / h, 0.1, 60), mat4LookAt(eye, cam.target)), draws = [], labels = [], box = (pos, scale, color, opts = {}) => draws.push({ mesh: "box", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts }), wire = (pos, scale, color, opts = {}) => draws.push({ mesh: "boxWire", mode: "lines", pos, rot: opts.rot || [0, 0, 0], scale, color, unlit: !0, ...opts }), sphere = (pos, r, color, opts = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...opts }), cyl = (pos, scale, color, opts = {}) => draws.push({ mesh: "cyl", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts }), torus = (pos, scale, color, opts = {}) => draws.push({ mesh: "torus", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    cyl([0, -1.35, 0], [6.6, 0.16, 6.6], [...PAL.deck, 1]), torus([0, -1.26, 0], [6.55, 0.45, 6.55], [...PAL.cyan, 0.25], { unlit: !0, additive: !0 });
    let isBbr = state.cc === "bbr", qFrac = isBbr ? 0.02 : clamp(state.queuePkts / Math.max(1, state.bufferPkts), 0.04, 1);
    cyl([-2, 0.15, 0], [1.14, 2.25, 1.14], [...PAL.cobalt, 0.25], { rot: [0, 0, Math.PI / 2] }), cyl([2, 0.15, 0], [0.46, 2.25, 0.46], [...PAL.cyan, 0.35], { rot: [0, 0, Math.PI / 2] });
    let tankCol = isBbr ? PAL.emerald : qFrac > 0.55 ? PAL.crimson : PAL.amber;
    wire([0, 0.45, 0], [1.45, 2.1, 1.45], [...tankCol, 0.8]), box([0, 0.45, 0], [1.42, 2.06, 1.42], [...PAL.silver, 0.12], { additive: !0 });
    let fillH = isBbr ? 0.08 : Math.max(0.16, qFrac * 1.9);
    box([0, -0.58 + fillH * 0.5, 0], [1.34, fillH, 1.34], [...tankCol, 0.78], {
      emissive: isBbr ? [0.02, 0.24, 0.12] : [0.38, 0.06, 0.04]
    });
    let pktCount = isBbr ? 10 : 18;
    for (let i = 0; i < pktCount; i++) {
      let ph = (t * (isBbr ? 0.55 : 0.72) + i / pktCount) % 1, x = lerp(-3, 3, ph), inTank = !isBbr && x > -0.65 && x < 0.65, y = inTank ? -0.35 + i * 0.29 % (fillH + 0.1) : 0.15 + Math.sin(i * 1.7) * 0.08, z = inTank ? Math.cos(i * 2.1) * 0.38 : Math.sin(i * 2.1) * 0.1, pCol = isBbr ? PAL.emerald : inTank ? PAL.crimson : PAL.amber;
      sphere([x, y, z], 0.105, [...pCol, 1], { emissive: [pCol[0] * 0.25, pCol[1] * 0.25, pCol[2] * 0.25] });
    }
    if (labels.push({ p: [-2.05, 0.92, 0], text: "100 Mbps Arrival Pipe", b: "#2563eb" }), labels.push({
      p: [0, 1.82, 0],
      text: isBbr ? `BBR Knee: ${Math.round(state.rttMs)} ms · 0 Queue` : `${state.cc.toUpperCase()} Tank: ${Math.round(state.queuePkts)}/${Math.round(state.bufferPkts)} pkts · ${Math.round(state.rttMs)} ms`,
      b: isBbr ? "#10b981" : "#ef4444"
    }), labels.push({ p: [2.05, 0.75, 0], text: `${state.bwMbps} Mbps Bottleneck Exit`, b: "#38bdf8" }), gl && prog) {
      gl.viewport(0, 0, glCanvas.width, glCanvas.height), gl.clearColor(0.047, 0.078, 0.141, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.uniform3fv(loc.uEye, new Float32Array(eye));
      let drawPass = (items, mask, add) => {
        gl.depthMask(mask), gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        for (let d of items) {
          let m = meshes[d.mesh];
          gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.color[3] ?? 1);
          let em = d.emissive || [0, 0, 0];
          gl.uniform3f(loc.uEmissive, em[0], em[1], em[2]), gl.uniform1f(loc.uUnlit, d.unlit ? 1 : 0), gl.drawArrays(d.mode === "lines" ? gl.LINES : gl.TRIANGLES, 0, m.count);
        }
      };
      drawPass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), !0, !1), drawPass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), !1, !0), gl.depthMask(!0);
    }
    if (hctx) {
      hctx.save(), hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h);
      let compact = w < 460;
      hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace", hctx.textBaseline = "middle";
      let padX = compact ? 5 : 7, bh = compact ? 18 : 20, margin = 5, pts = labels.map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
        let tw = hctx.measureText(lb.text).width, bw = Math.min(w - 16, tw + padX * 2), ax = clamp(lb.pt.sx, 10, w - 10), ay = clamp(lb.pt.sy, 10, h - 10);
        return { ...lb, ax, ay, x: clamp(ax - bw / 2, 8, w - bw - 8), y: clamp(ay - bh / 2, 8, h - bh - 8), bw, bh };
      }).sort((a, b) => a.ay - b.ay || a.ax - b.ax), placed = [], overlaps = (r1, r2) => r1.x < r2.x + r2.bw + margin && r1.x + r1.bw + margin > r2.x && r1.y < r2.y + r2.bh + margin && r1.y + r1.bh + margin > r2.y;
      for (let boxItem of pts) {
        let bx = boxItem.x, by = boxItem.y, cands = [[0, 0]];
        for (let s = 1; s <= 8; s++) {
          let dy = s * (bh + 5);
          if (cands.push([0, -dy], [0, dy]), s <= 4) {
            let dx = s * 30;
            cands.push([-dx, -dy * 0.5], [dx, -dy * 0.5], [-dx, dy * 0.5], [dx, dy * 0.5]);
          }
        }
        for (let [ox, oy] of cands) {
          let cx = clamp(boxItem.x + ox, 8, w - boxItem.bw - 8), cy = clamp(boxItem.y + oy, 8, h - boxItem.bh - 8), cand = { x: cx, y: cy, bw: boxItem.bw, bh: boxItem.bh };
          if (!placed.some((p) => overlaps(cand, p))) {
            bx = cx, by = cy;
            break;
          }
        }
        boxItem.x = bx, boxItem.y = by, placed.push(boxItem);
      }
      for (let lb of placed) {
        let cx = lb.x + lb.bw / 2, cy = lb.y + lb.bh / 2;
        Math.hypot(cx - lb.ax, cy - lb.ay) > 12 && (hctx.strokeStyle = lb.b, hctx.lineWidth = 1.2, hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, cy), hctx.stroke(), hctx.fillStyle = lb.b, hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = "#0f172a", hctx.strokeStyle = lb.b, hctx.lineWidth = 1.25, hctx.beginPath(), hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 5), hctx.fill(), hctx.stroke(), hctx.fillStyle = "#f8fafc", hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
      }
      hctx.restore();
    }
    raf = requestAnimationFrame(render2);
  };
  return raf = requestAnimationFrame(render2), {
    update(next) {
      state = { ...state, ...next };
    },
    destroy() {
      raf && cancelAnimationFrame(raf);
    }
  };
}
var TAU, clamp, lerp, VS, FS, PAL, init_d_stage = __esm({
  "3d-stage.js"() {
    TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
    VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWP = wp.xyz;
  vWN = mat3(uModel) * aNorm;
  gl_Position = uVP * wp;
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform vec3 uEmissive;
uniform vec3 uEye;
uniform float uUnlit;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  if (uUnlit > 0.5) { gl_FragColor = vec4(uColor.rgb + uEmissive, uColor.a); return; }
  vec3 N = normalize(vWN);
  vec3 V = normalize(uEye - vWP);
  vec3 L = normalize(vec3(5.0, 9.0, 6.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 34.0) * 0.65;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.45;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`, PAL = {
      cobalt: [0.23, 0.51, 0.96],
      cyan: [0.13, 0.83, 0.93],
      emerald: [0.06, 0.72, 0.51],
      amber: [0.92, 0.58, 0.06],
      crimson: [0.88, 0.17, 0.18],
      silver: [0.76, 0.82, 0.9],
      deck: [0.11, 0.16, 0.25]
    };
  }
});

// course.js
var course_exports = {};
function toggle(label, options, value2, onchange) {
  let wrap = el("div", { class: "toggle", role: "group", "aria-label": label }), buttons = options.map(([v, text]) => {
    let btn = el("button", { type: "button", text, "aria-pressed": String(v === value2), "data-toggle": label });
    return btn.addEventListener("click", () => {
      for (let o of buttons) o.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-pressed", "true"), onchange(v);
    }), btn;
  });
  return wrap.append(...buttons), el("div", {}, [el("span", { class: "toggle-label", text: label }), wrap]);
}
function slider(label, min, max, stepSize, value2, oninput, show2 = (v) => String(v)) {
  let input = el("input", { type: "range", min, max, step: stepSize, value: value2, "data-slider": label }), val = el("b", { text: show2(value2) });
  return input.addEventListener("input", () => {
    val.textContent = show2(+input.value), oninput(+input.value);
  }), el("label", {}, [el("span", {}, [document.createTextNode(label + ": "), val]), input]);
}
function chart(canvas, series, { xLabel = "", bands = [], hlines = [] } = {}) {
  let c = canvas.getContext("2d"), W = canvas.width, H = canvas.height, L = 44, B = 24, T = 10;
  c.fillStyle = "#fff", c.fillRect(0, 0, W, H);
  let n = Math.max(...series.map((s) => s.ys.length)), x = (i) => L + i / Math.max(n - 1, 1) * (W - L - 8);
  for (let b of bands)
    c.fillStyle = b.color, c.fillRect(x(b.from), T, x(b.to) - x(b.from), H - T - B);
  c.strokeStyle = "#d9d3c6", c.beginPath(), c.moveTo(L, T), c.lineTo(L, H - B), c.lineTo(W - 8, H - B), c.stroke();
  for (let s of series) {
    let y = (v) => H - B - Math.min(v, s.max) / s.max * (H - T - B);
    c.strokeStyle = s.color, c.lineWidth = 2, c.setLineDash(s.dash || []), c.beginPath(), s.ys.forEach((v, i) => i ? c.lineTo(x(i), y(v)) : c.moveTo(x(i), y(v))), c.stroke(), c.setLineDash([]), s.fill && (c.lineTo(x(n - 1), H - B), c.lineTo(x(0), H - B), c.fillStyle = s.fill, c.fill()), c.fillStyle = s.color, c.font = "bold 20px Helvetica, Arial", c.textAlign = "left", c.fillText(`${s.label}`, L + 6 + (s.labelOffset || 0) * 1.6, T + 20);
  }
  for (let h of hlines) {
    let s = series[0], y = H - B - h.at / s.max * (H - T - B);
    c.strokeStyle = h.color, c.setLineDash([4, 4]), c.beginPath(), c.moveTo(L, y), c.lineTo(W - 8, y), c.stroke(), c.setLineDash([]), c.fillStyle = h.color, c.fillText(h.label, W - 110, y - 3);
  }
  c.fillStyle = "#6a645a", c.font = "18px Helvetica, Arial", c.textAlign = "right", c.fillText(xLabel, W - 8, H - 8);
}
function workedDiagram(id) {
  let pic = svg("svg", { viewBox: "0 0 640 160", role: "img", "aria-label": `Worked example diagram for ${id}` });
  if (id === "bufferbloat")
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "10 Mbps Link (0.83 pkts/ms) + 80 ms Base Path: Bigger Buffer = Pure Lag"),
      svg("rect", { x: 20, y: 42, width: 270, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 34, y: 68, class: "lbl ok" }, "16-Packet Buffer (Cubic)"),
      svg("text", { x: 34, y: 92, class: "lbl mono" }, "10.0 Mbps · Queue wait: 19 ms"),
      svg("text", { x: 34, y: 114, class: "lbl ok" }, "Total RTT: 99 ms (Call Smooth)"),
      svg("rect", { x: 318, y: 42, width: 302, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 332, y: 68, class: "lbl bad" }, "512-Packet Buffer (Cubic)"),
      svg("text", { x: 332, y: 92, class: "lbl mono" }, "10.0 Mbps · Queue wait: 614 ms"),
      svg("text", { x: 332, y: 114, class: "lbl bad" }, "Total RTT: 694 ms (7x Worse Lag)"),
      svg("text", { x: 20, y: 148, class: "lbl muted" }, "Cubic keeps pushing until the buffer overflows—regardless of how big the buffer is.")
    );
  else if (id === "bdp")
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "134 Packets in Flight on a 67-Packet Pipe (10 Mbps × 80 ms)"),
      svg("rect", { x: 20, y: 46, width: 290, height: 48, rx: 4, fill: "#dff0e2", stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 165, y: 75, "text-anchor": "middle", class: "lbl ok" }, "Moving Pipe: 67 pkts (80 ms)"),
      svg("rect", { x: 318, y: 46, width: 290, height: 48, rx: 4, fill: "#f9d2d2", stroke: "#8a1c1c", "stroke-width": 2 }),
      svg("text", { x: 463, y: 75, "text-anchor": "middle", class: "lbl bad" }, "Router Queue: 67 pkts (+80 ms)"),
      svg("text", { x: 20, y: 126, class: "lbl mono" }, "Total RTT = 80 + 80 = 160 ms · Delivery rate stays capped at 10.0 Mbps"),
      svg("text", { x: 20, y: 148, class: "lbl muted" }, "Any packet beyond 1 BDP sits parked in the waiting box.")
    );
  else if (id === "reno")
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Reno on a 512-Packet Buffer (Pipe = 67 pkts): Halving Never Clears the Queue"),
      svg("rect", { x: 20, y: 44, width: 120, height: 46, rx: 4, fill: "#dff0e2", stroke: "#1a6b2f" }),
      svg("text", { x: 80, y: 72, "text-anchor": "middle", class: "lbl ok" }, "Pipe: 67"),
      svg("rect", { x: 144, y: 44, width: 240, height: 46, rx: 4, fill: "#f9d2d2", stroke: "#8a1c1c" }),
      svg("text", { x: 264, y: 72, "text-anchor": "middle", class: "lbl bad" }, "Stuck in Queue: 223 pkts!"),
      svg("rect", { x: 388, y: 44, width: 230, height: 46, rx: 4, fill: "#fff", stroke: "#9a948a", "stroke-dasharray": "4 3" }),
      svg("text", { x: 503, y: 72, "text-anchor": "middle", class: "lbl muted" }, "Freed by cut: 579 -> 290"),
      svg("text", { x: 20, y: 124, class: "lbl bad" }, "290 - 67 = 223 packets still standing in line immediately after halving!"),
      svg("text", { x: 20, y: 146, class: "lbl muted" }, "Only when buffer ≈ BDP (64 pkts) does halving touch the empty-queue floor.")
    );
  else if (id === "cubic")
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Cubic Curve W(t) = 0.4(t - K)^3 + W_max for W_max = 1,000"),
      svg("rect", { x: 20, y: 42, width: 186, height: 84, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 34, y: 68, class: "lbl cobalt" }, "t = 0 s (After Drop)"),
      svg("text", { x: 34, y: 92, class: "lbl mono" }, "Cut 30% -> 700 pkts"),
      svg("text", { x: 34, y: 114, class: "lbl muted" }, "Climbs fast at first"),
      svg("rect", { x: 224, y: 42, width: 196, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 238, y: 68, class: "lbl ok" }, "t = K = 9.09 s"),
      svg("text", { x: 238, y: 92, class: "lbl mono" }, "cbrt(1000×0.3/0.4)"),
      svg("text", { x: 238, y: 114, class: "lbl muted" }, "Flat plateau at 1,000"),
      svg("rect", { x: 438, y: 42, width: 182, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 452, y: 68, class: "lbl bad" }, "t > 9.09 s"),
      svg("text", { x: 452, y: 92, class: "lbl mono" }, "Steep climb > W_max"),
      svg("text", { x: 452, y: 114, class: "lbl muted" }, "Probes higher speeds"),
      svg("text", { x: 20, y: 148, class: "lbl muted" }, "Higher W_max plateau (70% floor vs 50%) keeps deep buffers fuller on average.")
    );
  else if (id === "pacing")
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Sending 40 Packets on a 10 Mbps Link with a 16-Packet Buffer"),
      svg("rect", { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad" }, "Burst (All 40 at t = 0)"),
      svg("text", { x: 34, y: 92, class: "lbl mono" }, "1 leaves + 16 wait = 17 fit"),
      svg("text", { x: 34, y: 114, class: "lbl bad" }, "23 Packets DROPPED!"),
      svg("rect", { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 344, y: 68, class: "lbl ok" }, "Paced (1 every 2.0 ms)"),
      svg("text", { x: 344, y: 92, class: "lbl mono" }, "Router drains every 1.2 ms"),
      svg("text", { x: 344, y: 114, class: "lbl ok" }, "Queue <= 1 · 0 Drops!"),
      svg("text", { x: 20, y: 148, class: "lbl muted" }, "Same 40 packets, same 80 ms average speed—only spacing changed.")
    );
  else if (id === "operating-point")
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Why max_bw and min_rtt Must Be Measured at Different Times"),
      svg("rect", { x: 20, y: 42, width: 186, height: 84, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 34, y: 68, class: "lbl cobalt" }, "Below Knee (< 67)"),
      svg("text", { x: 34, y: 92, class: "lbl ok" }, "min_rtt = 80 ms (TRUE)"),
      svg("text", { x: 34, y: 114, class: "lbl bad" }, "Rate < 10 Mbps (LOW)"),
      svg("rect", { x: 224, y: 42, width: 186, height: 84, rx: 6, fill: "#dff0e2", stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 317, y: 68, "text-anchor": "middle", class: "lbl ok" }, "KNEE = BDP (67)"),
      svg("text", { x: 317, y: 94, "text-anchor": "middle", class: "lbl mono" }, "10 Mbps & 80 ms"),
      svg("text", { x: 317, y: 114, "text-anchor": "middle", class: "lbl ok" }, "max_bw × min_rtt"),
      svg("rect", { x: 428, y: 42, width: 192, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 442, y: 68, class: "lbl bad" }, "Above Knee (200)"),
      svg("text", { x: 442, y: 92, class: "lbl ok" }, "max_bw = 10 Mbps (TRUE)"),
      svg("text", { x: 442, y: 114, class: "lbl bad" }, "RTT = 240 ms (BLOATED)"),
      svg("text", { x: 20, y: 148, class: "lbl muted" }, "BBR tracks max(rate, 10 RTTs) and min(RTT, 10 s), then multiplies them.")
    );
  else if (id === "state-machine") {
    let states = [
      ["Startup", "2.89× gain", "#fde9c9", "#b45309"],
      ["Drain", "0.35× gain", "#f9d2d2", "#8a1c1c"],
      ["ProbeBW", "1.25 / .75 / 1×", "#dff0e2", "#1a6b2f"],
      ["ProbeRTT", "cwnd=4 (2%)", "#d6e4f7", "#1d4ed8"]
    ];
    pic.append(svg("text", { x: 18, y: 24, class: "lbl" }, "BBR Four-State Loop")), states.forEach(([name, sub, fill, stroke], idx) => {
      let x = 20 + idx * 154;
      pic.append(
        svg("rect", { x, y: 44, width: 138, height: 68, rx: 6, fill, stroke, "stroke-width": 1.5 }),
        svg("text", { x: x + 69, y: 74, "text-anchor": "middle", class: "lbl" }, name),
        svg("text", { x: x + 69, y: 98, "text-anchor": "middle", class: "lbl mono" }, sub)
      ), idx < 3 && pic.append(svg("line", { x1: x + 138, y1: 78, x2: x + 154, y2: 78, stroke: "#1d1b16", "stroke-width": 2 }));
    }), pic.append(svg("text", { x: 20, y: 142, class: "lbl muted" }, "Startup doubles 10 -> 20 -> 40 -> 80 in 3 RTTs; Drain clears queue; ProbeRTT costs 200 ms / 10 s (2%)."));
  } else
    pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Cubic + BBR on a 10 Mbps Bottleneck: Shallow vs. Deep Buffer"),
      svg("rect", { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad" }, "16-Packet Shallow Buffer"),
      svg("text", { x: 34, y: 92, class: "lbl mono" }, "Cubic cuts 30% on drops"),
      svg("text", { x: 34, y: 114, class: "lbl bad" }, "BBR ~9 Mbps · Cubic ~1 Mbps"),
      svg("rect", { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 344, y: 68, class: "lbl cobalt" }, "512-Packet Deep Buffer"),
      svg("text", { x: 344, y: 92, class: "lbl mono" }, "Cubic holds queue -> caps BBR"),
      svg("text", { x: 344, y: 114, class: "lbl cobalt" }, "BBR ~6 Mbps · Cubic ~4 Mbps"),
      svg("text", { x: 20, y: 148, class: "lbl muted" }, "Two loss-based Reno flows on 512 pkts share evenly, yet both pay 400-600 ms RTT.")
    );
  return pic;
}
function quiz(p, kind) {
  let box = el("div", { class: "predict" }, [el("div", { class: "q", html: p.q })]), reveal = el("div", { class: "reveal", html: p.reveal || p.why, hidden: "" }), opts = el("div", { class: "options" }), buttons = p.options.map((o, i) => {
    let btn = el("button", { type: "button", html: o, "data-quiz": kind });
    return btn.addEventListener("click", () => {
      buttons.forEach((x, j) => x.setAttribute("data-state", j === p.answer ? "right" : j === i ? "wrong" : "none")), reveal.removeAttribute("hidden");
    }), btn;
  });
  return opts.append(...buttons), box.append(opts, reveal), box;
}
function step(label, ...children) {
  return el("section", { class: "step" }, [el("span", { class: "label", text: label }), ...children]);
}
function renderNav() {
  let startBtn = el("button", {
    type: "button",
    text: startHere.navLabel,
    "aria-current": String(current === -1),
    onclick: () => {
      current = -1, render(), window.scrollTo(0, 0);
    }
  }), lessonBtns = lessons.map((x, i) => el("button", {
    type: "button",
    text: x.navLabel,
    "aria-label": x.title,
    "aria-current": String(i === current),
    onclick: () => {
      current = i, render(), window.scrollTo(0, 0);
    }
  }));
  nav.replaceChildren(startBtn, ...lessonBtns);
}
function renderStartHere() {
  history.replaceState(null, "", "#start-here");
  let p1Svg = svg("svg", { viewBox: "0 0 640 140", role: "img", "aria-label": "Throughput vs latency on a bottleneck pipe" });
  p1Svg.append(
    svg("rect", { x: 16, y: 16, width: 292, height: 108, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
    svg("text", { x: 30, y: 42, class: "lbl ok" }, "Full Pipe (Zero Queue)"),
    svg("text", { x: 30, y: 68, class: "lbl mono" }, "10 Mbps speed · 80 ms lag"),
    svg("text", { x: 30, y: 92, class: "lbl muted" }, "Uploads fly AND Zoom calls stay crisp"),
    svg("text", { x: 30, y: 112, class: "lbl ok" }, "Target: 67 packets in flight"),
    svg("rect", { x: 332, y: 16, width: 292, height: 108, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c", "stroke-width": 2 }),
    svg("text", { x: 346, y: 42, class: "lbl bad" }, "Bufferbloat (512-Pkt Queue Full)"),
    svg("text", { x: 346, y: 68, class: "lbl mono" }, "Still 10 Mbps · 694 ms lag!"),
    svg("text", { x: 346, y: 92, class: "lbl muted" }, "Same speed, 8x worse video delay"),
    svg("text", { x: 346, y: 112, class: "lbl bad" }, "Cause: waiting for drops to slow down")
  );
  let part1 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 1 · The Real-World Problem" }),
    el("h3", { text: "Why Fast Downloads Often Freeze Zoom Calls and Games" }),
    el("p", { html: "When you upload a file or start a backup, your laptop wants to use all available speed—without knowing how narrow your internet link is. That guessing game is called <strong>congestion control</strong>." }),
    el("p", { html: "For thirty years, internet senders kept speeding up until packets actually spilled out of a router’s waiting room (a packet drop). When router makers built bigger waiting rooms to prevent drops, speeds stayed flat while lag exploded by 8x—a bug called <strong>bufferbloat</strong>." }),
    p1Svg
  ]), stageIdx = 0, stageSvg = svg("svg", { viewBox: "0 0 640 175", role: "img", "aria-label": "Interactive 4-stage packet bottleneck journey" }), stageCaption = el("div", { class: "stage-caption" }), drawStage = () => {
    let st = startHere.stages[stageIdx];
    stageSvg.replaceChildren(
      svg("rect", { x: 20, y: 46, width: 130, height: 68, rx: 6, fill: "#fff", stroke: "#1d1b16", "stroke-width": 2 }),
      svg("text", { x: 85, y: 76, "text-anchor": "middle", class: "lbl" }, "Your Laptop"),
      svg("text", { x: 85, y: 98, "text-anchor": "middle", class: "lbl muted" }, "1,000 Mbps Wi-Fi"),
      svg("rect", { x: 248, y: 36, width: 150, height: 88, rx: 6, fill: stageIdx === 2 ? "#fdf2f2" : "#eef6ef", stroke: stageIdx === 2 ? "#8a1c1c" : "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 323, y: 70, "text-anchor": "middle", class: stageIdx === 2 ? "lbl bad" : "lbl ok" }, "Router Queue"),
      svg("text", { x: 323, y: 96, "text-anchor": "middle", class: "lbl mono" }, stageIdx === 2 ? "512 waiting!" : stageIdx === 3 ? "0-1 waiting" : "10 Mbps pipe"),
      svg("rect", { x: 490, y: 46, width: 130, height: 68, rx: 6, fill: "#fff", stroke: "#1d1b16", "stroke-width": 2 }),
      svg("text", { x: 555, y: 76, "text-anchor": "middle", class: "lbl" }, "Remote Server"),
      svg("text", { x: 555, y: 98, "text-anchor": "middle", class: "lbl muted" }, "80 ms away"),
      svg("line", { x1: 150, y1: 80, x2: 248, y2: 80, stroke: "#1d4ed8", "stroke-width": 4 }),
      svg("line", { x1: 398, y1: 80, x2: 490, y2: 80, stroke: stageIdx === 2 ? "#8a1c1c" : "#1a6b2f", "stroke-width": 2.5 }),
      svg("text", { x: 320, y: 154, "text-anchor": "middle", class: stageIdx === 2 ? "lbl bad" : "lbl cobalt" }, st.badge)
    ), stageCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}`;
  }, part2 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 2 · How Traffic Flows Through One Bottleneck" }),
    el("h3", { text: "Click Each Stage From Laptop Wi-Fi to Google BBR" }),
    toggle("Packet Stage", startHere.stages.map((s, idx) => [idx, s.label]), stageIdx, (v) => {
      stageIdx = v, drawStage();
    }),
    stageSvg,
    stageCaption
  ]);
  drawStage();
  let bufPkts = 256, algo = "cubic", bloatSvg = svg("svg", { viewBox: "0 0 640 135", role: "img", "aria-label": "Interactive bufferbloat pipe vs waiting line meter" }), bloatVerdict = el("div", { class: "verdict-box" }), drawBloatCalc = () => {
    let qPkts = algo === "bbr" ? 2 : bufPkts, extraWait = Math.round(qPkts / pktsPerMs(10)), totalRtt = 80 + extraWait, barW = Math.min(480, Math.round(totalRtt / 700 * 480));
    bloatSvg.replaceChildren(
      svg("text", { x: 24, y: 26, class: "lbl" }, `10 Mbps Link · 80 ms Base Path · Router Buffer Capacity: ${bufPkts} packets`),
      svg("rect", { x: 24, y: 44, width: 480, height: 26, rx: 4, fill: "#eee9de", stroke: "#d9d3c6" }),
      svg("rect", { x: 24, y: 44, width: Math.max(24, barW), height: 26, rx: 4, fill: algo === "bbr" ? "#1a6b2f" : "#8a1c1c" }),
      svg("text", { x: 514, y: 63, class: algo === "bbr" ? "lbl ok" : "lbl bad" }, `${totalRtt} ms RTT`),
      svg("text", { x: 24, y: 98, class: "lbl mono" }, `Upload speed: 10.0 Mbps · Standing queue: ${qPkts} packets (+${extraWait} ms wait)`),
      svg("text", { x: 24, y: 120, class: "lbl muted" }, "Notice: sliding router buffer higher never raises upload speed—it only stretches lag.")
    ), bloatVerdict.className = "verdict-box " + (algo === "bbr" || extraWait < 40 ? "safe" : "danger"), bloatVerdict.innerHTML = algo === "bbr" ? `<strong>SMOOTH CALL (${totalRtt} ms RTT):</strong> BBR ignores full-buffer drops and paces right near the <code>67</code>-packet pipe capacity. Even with a huge ${bufPkts}-packet router buffer sitting in front of it, Zoom packets glide straight through.` : `<strong>BUFFERBLOAT (${totalRtt} ms RTT):</strong> Cubic keeps speeding up until all <b>${bufPkts}</b> waiting-room slots overflow. Your upload still runs at <b>10.0 Mbps</b>, yet every voice and game packet sits in line for <b>+${extraWait} ms</b>.`;
  }, part3 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 3 · Interactive Bufferbloat vs. BBR Explorer" }),
    el("h3", { text: "Slide Router Queue Size: See Why Bigger Buffers Add Lag, Not Speed" }),
    el("div", { class: "controls" }, [
      toggle("Sender Rule", [["cubic", "Classic Loss Rule (Cubic)"], ["bbr", "Google BBR (Smooth Pacing)"]], algo, (v) => {
        algo = v, drawBloatCalc();
      }),
      slider("Router Waiting Line Size (packets)", 16, 512, 16, bufPkts, (v) => {
        bufPkts = v, drawBloatCalc();
      })
    ]),
    bloatSvg,
    bloatVerdict
  ]);
  drawBloatCalc();
  let part4 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 4 · Four Terms You Will Use Throughout the Course" }),
    el("h3", { text: "Zero-Jargon Field Guide" }),
    el("div", { class: "primer-grid" }, startHere.glossary.map(
      (g) => el("div", { class: `primer-card ${g.tone}`, html: `<strong>${g.title}</strong><p>${g.body}</p>` })
    ))
  ]), part5 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Your 8-Lesson Roadmap" }),
    el("h3", { text: "What You Will Simulate Across Three Acts" }),
    el("div", { class: "primer-grid three" }, startHere.acts.map(
      (a) => el("div", { class: "primer-card info", html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` })
    )),
    el("div", { class: "cta-row" }, [
      el("button", {
        type: "button",
        class: "cta-btn",
        text: "Start Lesson 1: Why Bigger Router RAM Freezes Video Calls →",
        onclick: () => {
          current = 0, render(), window.scrollTo(0, 0);
        }
      })
    ])
  ]), art = el("article", {}, [
    el("span", { class: "act-kicker", text: "Start Here · 3-Minute Visual Primer" }),
    el("h2", { text: startHere.title }),
    el("p", { class: "lesson-subtitle", text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
    part5
  ]);
  main.replaceChildren(art);
}
function renderLesson() {
  let l = lessons[current];
  history.replaceState(null, "", "#" + l.id);
  let labRoot = el("div", { class: "lab" }), workedCard = el("div", { class: "worked-card" }, [
    workedDiagram(l.id),
    el("div", { class: "worked-title", text: l.worked.title }),
    el("ol", { class: "worked-steps" }, l.worked.steps.map((s) => el("li", { html: s }))),
    el("div", { class: "worked-result", html: `<strong>Result:</strong> ${l.worked.result}` })
  ]), tryBox = el("div", { class: "try-box" }, [
    el("h3", { text: "Try This 20-Second Experiment" }),
    el("ol", { class: "try-steps" }, l.labSteps.map((s) => el("li", { html: s })))
  ]), codeWalk = el("ul", { class: "code-walkthrough" }, l.codeWalkthrough.map(
    (w) => el("li", { html: `<code>${w.line}</code> — ${w.note}` })
  )), takeawayBox = el("div", { class: "takeaway-box" }, [
    el("h3", { text: "Key Takeaway & Next Up" }),
    el("p", { text: l.takeaway.summary }),
    el("p", { html: `<strong>Next:</strong> ${l.takeaway.next}` })
  ]), art = el("article", {}, [
    el("span", { class: "act-kicker", text: l.act }),
    el("h2", { text: l.title }),
    el("p", { class: "lesson-subtitle", text: l.subtitle }),
    step("1 · The Big Idea", el("div", { class: "teach-prose", html: l.hook + l.teach })),
    step("2 · Worked Step-by-Step Example", workedCard),
    step("3 · Hands-On Lab: See It Live", tryBox, el("p", { html: l.labIntro }), labRoot),
    step("4 · Concept Check", quiz(l.predict, "predict")),
    step("5 · How It Looks in Code", el("pre", { text: l.code.join(`
`) }), ...l.codeNote ? [el("p", { class: "note", html: l.codeNote })] : [], el("p", { class: "flip", html: l.flip }), codeWalk),
    step("6 · Apply It to a New Case", quiz(l.transfer, "transfer"), takeawayBox),
    el("div", { class: "pager" }, [
      el("button", {
        type: "button",
        text: current === 0 ? "← Back to Start Here" : "← Previous lesson",
        onclick: () => {
          current--, render(), window.scrollTo(0, 0);
        }
      }),
      el("button", {
        type: "button",
        text: "Next lesson →",
        ...current === lessons.length - 1 ? { disabled: "" } : {},
        onclick: () => {
          current++, render(), window.scrollTo(0, 0);
        }
      })
    ])
  ]);
  main.replaceChildren(art), labs[l.lab](labRoot);
}
function render() {
  activeStage3d && (activeStage3d.destroy(), activeStage3d = null), renderNav(), current === -1 ? renderStartHere() : renderLesson();
}
var activeStage3d, el, svgNS, svg, newCanvas, f1, stateColors, labs, main, nav, initialIdx, current, init_course = __esm({
  "course.js"() {
    init_net_sim();
    init_bbr();
    init_lessons();
    init_d_stage();
    activeStage3d = null, el = (tag, attrs = {}, children = []) => {
      let n = document.createElement(tag);
      for (let [k, v] of Object.entries(attrs))
        k === "html" ? n.innerHTML = v : k === "text" ? n.textContent = v : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
      for (let c of children) n.append(c);
      return n;
    }, svgNS = "http://www.w3.org/2000/svg", svg = (tag, attrs = {}, text) => {
      let n = document.createElementNS(svgNS, tag);
      for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      return text !== void 0 && (n.textContent = text), n;
    };
    newCanvas = (label) => el("canvas", { width: 640, height: 240, role: "img", "aria-label": label });
    f1 = (v) => (Math.round(v * 10) / 10).toFixed(1), stateColors = { startup: "#fde9c9", drain: "#f9d2d2", probe_bw: "#dff0e2", probe_rtt: "#d6e4f7" };
    labs = {
      bufferbloat(root) {
        let stageHost = el("div"), stage3d = mountTcpBbr3dStage(stageHost, { cc: "cubic", queuePkts: 16, bufferPkts: 16, rttMs: 80, bwMbps: 10 });
        activeStage3d = stage3d;
        let queueCanvas = newCanvas("Router queue depth over time"), rttCanvas = newCanvas("Round-trip time over time"), readout = el("div", { class: "readout" }), buffer = 16, cc = "cubic", draw2 = () => {
          let r = simulate({ bw: 10, rtt: 80, buffer, flows: [{ cc }], durationMs: 12e3, sampleEvery: 20 }), f = r.flows[0], peakQ = Math.round(Math.max(...r.trace.queue));
          stage3d.update({ cc, queuePkts: cc === "bbr" ? 0 : peakQ, bufferPkts: buffer, rttMs: Math.round(f.steady.avgRtt), bwMbps: 10 }), chart(queueCanvas, [{ ys: r.trace.queue, color: "#8a1c1c", max: 520, label: "queue, packets", fill: "rgba(138,28,28,.12)" }], { xLabel: "0 to 12 s" }), chart(rttCanvas, [{ ys: f.trace.rtt, color: "#1d1b16", max: 720, label: "RTT, ms" }], { xLabel: "0 to 12 s", hlines: [{ at: 80, color: "#1a6b2f", label: "80 ms path" }] }), readout.innerHTML = `buffer <b>${buffer}</b> pkts, controller <b>${cc}</b><br>upload: <b>${f1(f.steady.throughputMbps)} Mbps</b> (link 10)<br>RTT a video packet sees: avg <b>${Math.round(f.steady.avgRtt)} ms</b>, peak <b>${f.maxRtt} ms</b><br>drops in 12 s: ${r.drops}`;
        };
        root.append(stageHost, queueCanvas, rttCanvas, el("div", { class: "controls" }, [
          toggle("Router buffer", [[16, "16 pkts"], [64, "64 pkts"], [512, "512 pkts"]], buffer, (v) => {
            buffer = v, draw2();
          }),
          toggle("Controller", [["cubic", "Cubic"], ["reno", "Reno"], ["bbr", "BBR"]], cc, (v) => {
            cc = v, draw2();
          }),
          readout
        ])), draw2();
      },
      bdp(root) {
        let stageHost = el("div"), stage3d = mountTcpBbr3dStage(stageHost, { cc: "cubic", queuePkts: 0, bufferPkts: 67, rttMs: 80, bwMbps: 10 });
        activeStage3d = stage3d;
        let pic = svg("svg", { viewBox: "0 0 640 200", role: "img", "aria-label": "Pipe and queue box" }), readout = el("div", { class: "readout" }), bw = 10, rtt = 80, inflight = 67, draw2 = () => {
          pic.replaceChildren();
          let bdp = bdpPackets(bw, rtt), inPipe = Math.min(inflight, bdp), queue = Math.max(0, inflight - bdp), liveRtt = Math.round(rtt + queue / pktsPerMs(bw));
          stage3d.update({ cc: queue === 0 ? "bbr" : "cubic", queuePkts: Math.round(queue), bufferPkts: Math.max(67, Math.round(bdp)), rttMs: liveRtt, bwMbps: bw }), pic.append(svg("rect", { x: 20, y: 110, width: 600, height: 50, fill: "#fff", stroke: "#1d1b16", "stroke-width": 2 })), pic.append(svg("rect", { x: 22, y: 112, width: 596 * (inPipe / bdp), height: 46, fill: "#8a1c1c", opacity: 0.35 }));
          let qH = Math.min(100, queue / Math.max(bdp, 1) * 50);
          pic.append(svg("rect", { x: 20, y: 110 - qH, width: 60, height: qH, fill: "#1d1b16", opacity: 0.5 })), pic.append(svg("text", { x: 24, y: 180, "font-size": 16, "font-family": "Georgia" }, `pipe holds ${Math.round(bdp)} packets (BDP)`)), pic.append(svg("text", { x: 90, y: 100, "font-size": 16, "font-family": "Georgia" }, `queue box: ${Math.round(queue)} waiting`)), pic.append(svg("text", { x: 330, y: 180, "font-size": 16, "font-family": "Georgia" }, `${bw} Mbps × ${rtt} ms`)), readout.innerHTML = `BDP = ${f1(pktsPerMs(bw))} pkts/ms × ${rtt} ms = <b>${Math.round(bdp)} packets</b> (${Math.round(bdp * 1.5)} KB)<br>in flight ${inflight}: pipe <b>${Math.round(inPipe)}</b>, queue <b>${Math.round(queue)}</b><br>delivery rate <b>${f1(Math.min(bw, bw * inflight / bdp))} Mbps</b>, RTT <b>${Math.round(rtt + queue / pktsPerMs(bw))} ms</b>`;
        };
        root.append(stageHost, pic, el("div", { class: "controls" }, [
          slider("Bottleneck bandwidth, Mbps", 1, 100, 1, bw, (v) => {
            bw = v, draw2();
          }),
          slider("No-queue RTT, ms", 10, 300, 10, rtt, (v) => {
            rtt = v, draw2();
          }),
          slider("Packets in flight", 0, 400, 1, inflight, (v) => {
            inflight = v, draw2();
          }),
          readout
        ])), draw2();
      },
      reno(root) {
        let canvas = newCanvas("Reno cwnd sawtooth against the BDP line"), readout = el("div", { class: "readout" }), buffer = 512, draw2 = () => {
          let r = simulate({ bw: 10, rtt: 80, buffer, flows: [{ cc: "reno" }], durationMs: 15e3, sampleEvery: 25 }), f = r.flows[0], max = buffer > 100 ? 620 : 120;
          chart(canvas, [{ ys: f.trace.cwnd, color: "#1d1b16", max, label: "cwnd, packets" }, { ys: r.trace.queue, color: "#8a1c1c", max, label: "queue", fill: "rgba(138,28,28,.15)", labelOffset: 160 }], { xLabel: "0 to 15 s", hlines: [{ at: 67, color: "#1a6b2f", label: "BDP 67" }] }), readout.innerHTML = `buffer <b>${buffer}</b>: cwnd peaks near ${Math.round(Math.max(...f.trace.cwnd))}, halves to ${Math.round(Math.max(...f.trace.cwnd) / 2)}<br>queue never below <b>${Math.min(...r.trace.queue.slice(r.trace.queue.length / 2))}</b> in the second half<br>throughput <b>${f1(f.steady.throughputMbps)} Mbps</b>, avg RTT <b>${Math.round(f.steady.avgRtt)} ms</b>`;
        };
        root.append(canvas, el("div", { class: "controls" }, [toggle("Router buffer", [[16, "16 pkts"], [64, "64 pkts"], [512, "512 pkts"]], buffer, (v) => {
          buffer = v, draw2();
        }), readout])), draw2();
      },
      cubic(root) {
        let curve = newCanvas("Cubic window function W(t)"), live = newCanvas("Live cwnd on the 512-packet buffer"), readout = el("div", { class: "readout" }), readout2 = el("div", { class: "readout" }), wMax = 100, cc = "reno", drawCurve = () => {
          let K = Math.cbrt(wMax * 0.3 / 0.4), span = Math.max(2 * K, 1), n = 200, ys = Array.from({ length: n }, (_, i) => Math.max(0, Cubic.window(i / (n - 1) * span, wMax))), reno = Array.from({ length: n }, (_, i) => 0.5 * wMax + i / (n - 1) * span * (1e3 / 80));
          chart(curve, [{ ys, color: "#8a1c1c", max: Math.ceil(wMax * 1.6), label: "Cubic W(t)" }, { ys: reno, color: "#6a645a", max: Math.ceil(wMax * 1.6), label: "Reno at 80 ms RTT", dash: [3, 3], labelOffset: 150 }], { xLabel: `0 to ${f1(span)} s`, hlines: [{ at: wMax, color: "#1a6b2f", label: "Wmax" }] }), readout.innerHTML = `W<sub>max</sub> = <b>${wMax}</b>: cut to ${Math.round(wMax * 0.7)}, flat again at K = <b>${f1(K)} s</b>`;
        }, drawLive = () => {
          let f = simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc }], durationMs: 15e3, sampleEvery: 25 }).flows[0];
          chart(live, [{ ys: f.trace.cwnd, color: "#1d1b16", max: 620, label: `${cc} cwnd` }], { xLabel: "0 to 15 s", hlines: [{ at: 67, color: "#1a6b2f", label: "BDP 67" }] }), readout2.innerHTML = `${cc} on 512 buffer: avg RTT <b>${Math.round(f.steady.avgRtt)} ms</b>, throughput ${f1(f.steady.throughputMbps)} Mbps`;
        };
        root.append(
          curve,
          el("div", { class: "controls" }, [slider("Wmax, packets", 10, 2e3, 10, wMax, (v) => {
            wMax = v, drawCurve();
          }), readout]),
          live,
          el("div", { class: "controls" }, [toggle("Live controller", [["reno", "Reno"], ["cubic", "Cubic"]], cc, (v) => {
            cc = v, drawLive();
          }), readout2])
        ), drawCurve(), drawLive();
      },
      pacing(root) {
        let canvas = newCanvas("Router queue during one round trip"), readout = el("div", { class: "readout" }), n = 10, mode = "burst", buffer = 512, draw2 = () => {
          let trace = burstQueueTrace(n, 10, 80, mode), peak = Math.max(...trace), dropped = Math.max(0, peak - buffer);
          chart(canvas, [{ ys: trace.map((q) => Math.min(q, buffer)), color: "#8a1c1c", max: 50, label: "queue, packets", fill: "rgba(138,28,28,.15)" }], { xLabel: "0 to 80 ms", hlines: buffer < 50 ? [{ at: buffer, color: "#1d1b16", label: `buffer ${buffer}` }] : [] }), readout.innerHTML = `${n} packets, <b>${mode}</b>: peak queue <b>${Math.min(peak, buffer)}</b>, last packet waits <b>${Math.round(Math.min(peak, buffer) / pktsPerMs(10))} ms</b><br>dropped at a ${buffer}-packet buffer: <b>${dropped}</b>`;
        };
        root.append(canvas, el("div", { class: "controls" }, [
          toggle("Send pattern", [["burst", "Burst"], ["paced", "Paced"]], mode, (v) => {
            mode = v, draw2();
          }),
          slider("Packets per round trip", 1, 60, 1, n, (v) => {
            n = v, draw2();
          }),
          toggle("Router buffer", [[512, "512 pkts"], [16, "16 pkts"]], buffer, (v) => {
            buffer = v, draw2();
          }),
          readout
        ])), draw2();
      },
      "operating-point"(root) {
        let canvas = newCanvas("Delivery rate and RTT against packets in flight"), readout = el("div", { class: "readout" }), inflight = 67, bdp = 67, bw = 10, rtt = 80, draw2 = () => {
          let rate = Array.from({ length: 300 }, (_, i) => Math.min(bw, bw * i / bdp)), rtts = Array.from({ length: 300 }, (_, i) => Math.max(rtt, i / pktsPerMs(bw)));
          chart(canvas, [{ ys: rate, color: "#1a6b2f", max: 12, label: "delivery rate, Mbps" }, { ys: rtts, color: "#8a1c1c", max: 400, label: "RTT, ms", labelOffset: 170 }], { xLabel: "packets in flight, 0 to 300", bands: [{ from: inflight - 2, to: inflight + 2, color: "#d6e4f7" }] });
          let q = Math.max(0, inflight - bdp);
          readout.innerHTML = `in flight <b>${inflight}</b> (BDP ${bdp})<br>rate reading <b>${f1(Math.min(bw, bw * inflight / bdp))} Mbps</b>: ${inflight >= bdp ? "honest" : "too low, pipe not full"}<br>RTT reading <b>${Math.round(rtt + q / pktsPerMs(bw))} ms</b>: ${inflight <= bdp ? "honest" : "too high, includes queue"}`;
        };
        root.append(canvas, el("div", { class: "controls" }, [slider("Packets in flight", 0, 300, 1, inflight, (v) => {
          inflight = v, draw2();
        }), readout])), draw2();
      },
      "state-machine"(root) {
        let canvas = newCanvas("BBR state bands, pacing gain and queue"), readout = el("div", { class: "readout" }), duration = 25e3, draw2 = () => {
          let every = duration > 5e3 ? 25 : 5, r = simulate({ bw: 10, rtt: 80, buffer: 512, flows: [{ cc: "bbr" }], durationMs: duration, sampleEvery: every }), f = r.flows[0], states = f.trace.state, bands = [];
          for (let i = 0, s = 0; i <= states.length; i++) (i === states.length || states[i] !== states[s]) && (bands.push({ from: s, to: i, color: stateColors[states[s]] }), s = i);
          chart(canvas, [{ ys: f.trace.gain, color: "#1d1b16", max: 3, label: "pacing gain" }, { ys: r.trace.queue, color: "#8a1c1c", max: 120, label: "queue, packets", fill: "rgba(138,28,28,.15)", labelOffset: 130 }], { xLabel: `0 to ${duration / 1e3} s`, bands });
          let h = f.controller.history.map((x) => `${x.state} at ${f1(x.now / 1e3)} s`).join(", ");
          readout.innerHTML = `bands: <span class="band-chip band-startup">startup</span> <span class="band-chip band-drain">drain</span> <span class="band-chip band-probe_bw">probe_bw</span> <span class="band-chip band-probe_rtt">probe_rtt</span><br>transitions: ${h}<br>max_bw <b>${f1(f.controller.maxBw * 1.5 * 8)} Mbps</b>, min_rtt <b>${f.controller.minRtt} ms</b>, gain cycle ${PROBE_BW_GAINS.join(" ")}`;
        };
        root.append(canvas, el("div", { class: "controls" }, [toggle("Run length", [[25e3, "25 s"], [3e3, "3 s"]], duration, (v) => {
          duration = v, draw2();
        }), readout])), draw2();
      },
      coexist(root) {
        let canvas = newCanvas("Throughput of each flow over time"), rttCanvas = newCanvas("RTT each flow sees"), readout = el("div", { class: "readout" }), bw = 10, rtt = 80, buffer = 16, a = "cubic", b = "bbr", draw2 = () => {
          let r = simulate({ bw, rtt, buffer, flows: [{ cc: a }, { cc: b, startAt: 3e3 }], durationMs: 2e4, sampleEvery: 100 }), thr = (f) => f.trace.delivered.map((d, i) => i < 5 ? 0 : (d - f.trace.delivered[i - 5]) * 1500 * 8 / (500 / 1e3) / 1e6), [fa, fb] = r.flows;
          chart(canvas, [{ ys: thr(fa), color: "#8a1c1c", max: Math.ceil(bw * 1.2), label: `flow A ${a}, Mbps` }, { ys: thr(fb), color: "#1a6b2f", max: Math.ceil(bw * 1.2), label: `flow B ${b} (starts 3 s)`, labelOffset: 150 }], { xLabel: "0 to 20 s" });
          let rmax = Math.ceil((rtt + buffer / pktsPerMs(bw)) * 1.1);
          chart(rttCanvas, [{ ys: fa.trace.rtt, color: "#8a1c1c", max: rmax, label: "A RTT, ms" }, { ys: fb.trace.rtt.map((v, i) => i * 100 < 3e3 ? rtt : v), color: "#1a6b2f", max: rmax, label: "B RTT, ms", labelOffset: 120 }], { xLabel: "0 to 20 s" }), readout.innerHTML = `${bw} Mbps, ${rtt} ms, buffer ${buffer} (BDP ${Math.round(bdpPackets(bw, rtt))})<br>A ${a}: <b>${f1(fa.steady.throughputMbps)} Mbps</b>, drops ${fa.drops}, avg RTT ${Math.round(fa.steady.avgRtt)} ms<br>B ${b}: <b>${f1(fb.steady.throughputMbps)} Mbps</b>, drops ${fb.drops}, avg RTT ${Math.round(fb.steady.avgRtt)} ms`;
        };
        root.append(canvas, rttCanvas, el("div", { class: "controls" }, [
          toggle("Flow A", [["cubic", "Cubic"], ["reno", "Reno"], ["bbr", "BBR"]], a, (v) => {
            a = v, draw2();
          }),
          toggle("Flow B", [["bbr", "BBR"], ["cubic", "Cubic"], ["reno", "Reno"]], b, (v) => {
            b = v, draw2();
          }),
          toggle("Router buffer", [[16, "16 pkts"], [64, "64 pkts"], [512, "512 pkts"]], buffer, (v) => {
            buffer = v, draw2();
          }),
          slider("Bottleneck bandwidth, Mbps", 2, 50, 1, bw, (v) => {
            bw = v, draw2();
          }),
          slider("No-queue RTT, ms", 20, 200, 10, rtt, (v) => {
            rtt = v, draw2();
          }),
          readout
        ])), draw2();
      }
    }, main = document.getElementById("main"), nav = document.getElementById("nav"), initialIdx = location.hash === "#start-here" ? -1 : lessons.findIndex((l) => "#" + l.id === location.hash), current = initialIdx >= 0 ? initialIdx : -1;
    render();
  }
});

// <stdin>
init_net_sim();
init_lessons();
function queueWait(waiting) {
  return waiting * 2;
}
function parkedPackets(inFlight) {
  return Math.max(0, inFlight - 8);
}
function measureRound(sent) {
  let delivered = Math.min(sent, 8), tripMs = 80 + parkedPackets(sent) * 10;
  return { delivered, tripMs };
}
function departuresAt(gapMs) {
  let departures = [];
  return Array.from({ length: 8 }, (_, packet) => {
    let arrival = packet * gapMs;
    if (departures.filter((time) => time > arrival).length === 3) return null;
    let departure = Math.max(arrival, departures.at(-1) ?? 0) + 10;
    return departures.push(departure), departure;
  });
}
function burstLoss(gapMs) {
  return departuresAt(gapMs).filter((time) => time === null).length;
}
function lossResponse(delivery) {
  let reno = new Reno({ initialCwnd: 8 });
  return reno.onLoss(80), { reno: reno.cwnd, paced: delivery };
}
var rungs = [
  {
    name: "Waiting Line",
    title: "Why did the call freeze?",
    picture: "At the home router",
    setup: "A photo upload shares your video call’s internet link. The uploader splits data into small pieces called packets. It sends them faster until the router drops a packet. Your next voice packet joins the back of the line.",
    label: "Packets already waiting",
    unit: "packets",
    min: 0,
    max: 800,
    step: 20,
    start: 600,
    rule: queueWait,
    model: "The blocks group the photo packets. The wire sends one packet every two milliseconds.",
    question: "Will your voice packet wait at least a second?",
    answers: ["Yes, at least a second", "Less than a second"],
    outcome: (delay) => [delay >= 1e3 ? 0 : 1, (delay / 1e3).toFixed(2) + " seconds of queueing", "A larger waiting room can hold more of the upload ahead of your voice. Each packet still takes just as long to send."],
    repair: "Try 100 packets with the same link.",
    lesson: "bufferbloat"
  },
  {
    name: "Pipe Fill",
    title: "How much fits on the path?",
    picture: "Eight places in flight",
    setup: "A sender waits for receipts that say its packets arrived. Here, eight packets keep moving while receipts make the trip back. Slide the number sent before the first receipt returns.",
    label: "Packets in flight",
    unit: "packets",
    min: 1,
    max: 16,
    step: 1,
    start: 8,
    rule: parkedPackets,
    model: "The link sends one packet every 10 milliseconds. On an empty path, a receipt comes back 80 milliseconds after its packet is sent.",
    question: "Must any packet stand in line?",
    answers: ["Some will wait", "All fit on the path"],
    outcome: (parked, sent) => [parked ? 0 : 1, parked + " waiting · " + Math.min(8, sent) + " moving", parked ? "The link is busy. Extra packets sit at the router while the first eight keep the path full." : sent === 8 ? "The next receipt arrives just as the sender can use the link again. The link stays busy with an empty queue." : "The queue is empty. Sending fewer than eight leaves some link time unused."],
    repair: "Compare seven, eight, and nine packets.",
    lesson: "bdp"
  },
  {
    name: "Speed vs Trip",
    title: "Which clock can you trust?",
    picture: "One round of packets",
    setup: "A sender called BBR needs two clues to set its pace. It times returning receipts and counts how much gets through. Send a little extra to test the link, then send less to leave it clear.",
    label: "Packets offered per 80 ms",
    unit: "packets",
    min: 4,
    max: 12,
    step: 1,
    start: 10,
    rule: measureRound,
    model: "Each trial starts empty. The link can carry eight packets per 80 milliseconds. Time the last packet from the moment the sender offers it until its receipt returns.",
    question: "Will the last receipt show the empty path’s 80 milliseconds?",
    answers: ["Yes, the path stays clear", "No, some time is spent waiting"],
    outcome: (sample, sent) => [sample.tripMs === 80 ? 0 : 1, sample.delivered + " through in 80 ms · last trip " + sample.tripMs + " ms", sent > 8 ? "Pushing past capacity confirms how fast the link drains, but the last packet waits. BBR keeps a fast delivery sample and looks for a short trip when the line clears." : sent < 8 ? "The short trip is visible. A quiet link only tells you how fast you chose to send. Try a busier round to find its ceiling." : "At this exact setting both readings line up. A sender discovering the limit has to try a little more to tell whether the path has spare room."],
    repair: "Compare six packets with ten.",
    lesson: "operating-point"
  },
  {
    name: "Smooth Pacing",
    title: "Can eight packets leave together?",
    picture: "Eight scheduled departures",
    setup: "Eight packets fit on the path over a round trip. A small router can send one and hold two more. Choose the time between departures and see what happens to the rest.",
    label: "Gap between departures",
    unit: "ms",
    min: 0,
    max: 10,
    step: 1,
    start: 0,
    rule: burstLoss,
    model: "One transmission takes 10 milliseconds. A packet arriving at the instant a place opens can use that place.",
    question: "Will all eight make it through?",
    answers: ["All eight arrive", "The router drops some"],
    outcome: (drops) => [drops ? 1 : 0, 8 - drops + " arrive · " + drops + " dropped", drops ? "Some packets arrived while the router was still busy. After the two waiting places filled, new arrivals spilled out." : "The router had space for every arrival. With a ten-millisecond gap, each packet arrives just as the last one leaves."],
    repair: "Compare a burst with a ten-millisecond gap.",
    lesson: "pacing"
  },
  {
    name: "Wi-Fi Static",
    title: "Does one lost packet mean “slow down”?",
    picture: "Two senders on identical paths",
    setup: "A Wi-Fi glitch drops one of the eight packets normally sent per trip. An older drop-watching sender rule (called Reno) cuts its packets per trip in half after any drop. BBR uses the highest delivery rate measured over recent trips (eight on this clear link).",
    label: "Recent delivery ceiling per trip",
    unit: "packets",
    min: 4,
    max: 8,
    step: 1,
    start: 8,
    rule: lossResponse,
    model: "Both senders begin with eight packets per trip. BBR has had enough trips to measure how many packets the link can carry.",
    question: "Will both senders now aim for four packets per trip?",
    answers: ["Both aim for four", "Their targets differ"],
    outcome: (rates) => [rates.paced === rates.reno ? 0 : 1, "Reno " + rates.reno + " · BBR " + rates.paced + " packets per trip", rates.paced === 8 ? "Reno cuts its packets per trip in half. At steady pace, BBR keeps the measured pace when the link can still carry eight. One missing packet alone cannot tell you the link filled." : "Reno cuts its packets per trip in half. At steady pace, BBR keeps the lower pace it measured over recent trips. Sharing depends on what each sender can actually deliver."],
    repair: "Now drag the “Recent delivery ceiling per trip” slider to four to see how BBR adapts when a second upload shares half the link.",
    lesson: "coexist"
  }
], legacy = document.getElementById("lesson-room"), lessonHashes = ["#start-here", ...lessons.map((lesson) => "#" + lesson.id)], inLesson = () => legacy && (lessonHashes.includes(location.hash) || location.search === "?lessons"), studio = document.getElementById("studio"), lookup = (id) => document.getElementById(id), write = (id, value2) => {
  lookup(id).textContent = value2;
}, setHidden = (id, hidden) => {
  lookup(id).hidden = hidden;
}, getRung = () => Number(location.hash.match(/^#part-0([1-5])$/)?.[1] ?? 1) - 1, active = getRung(), value, svg2 = (tag, attrs, label) => {
  let item = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (let [name, val] of Object.entries(attrs)) item.setAttribute(name, val);
  return label !== void 0 && (item.textContent = label), item;
};
function draw(reveal, result) {
  let stage = lookup("path-picture"), nodes = [], add = (tag, attrs, label2) => nodes.push(svg2(tag, attrs, label2)), line = (x1, y1, x2, y2, cls = "wire") => add("line", { x1, y1, x2, y2, class: cls }), label = (x, y, words, align = "start") => add("text", { x, y, "text-anchor": align }, words), dot = (x, y, cls = "packet", width = 12, height = 16) => add("rect", { x, y, rx: 3, width, height, class: cls });
  if (active === 0) {
    add("path", { d: "M22 58 H170 Q183 58 195 75 H304 M22 114 H170 Q183 114 195 97 H304", class: "wire" });
    let count = Math.ceil(value / 80);
    for (let i = 0; i < count; i++) dot(171 - i * 14, 78);
    dot(153 - count * 14, 78, "voice"), reveal ? (dot(12, 19, "wait-badge", 137, 28), add("text", { x: 80, y: 38, "text-anchor": "middle", class: "on-packet" }, "Voice waits " + (result / 1e3).toFixed(2) + " s")) : label(22, 39, "Voice packet"), line(56, 48, 159 - count * 14, 74, "leader"), label(156, 39, value + " photo packets"), count && line(182, 44, 177, 74, "leader");
    for (let i = 0; i < 3; i++) dot(204 + i * 31, 78, "moving");
    add("path", { d: "M282 86 H303 M297 81 L303 86 L297 91", class: "travel-arrow" }), label(301, 133, "Outgoing wire: 1 leaves every 2 ms", "end");
  } else if (active === 1 || active === 2) {
    let moving = Math.min(8, value), waiting = parkedPackets(value);
    label(16, 25, reveal ? moving + " moving" : "Path capacity"), label(312, 25, reveal ? value + " offered" : "8 packets", "end"), line(16, 52, 312, 52);
    for (let i = 0; i < 8; i++)
      dot(19 + i * 37, 39, reveal && i < moving ? "moving" : "place", 31, 26);
    if (reveal) {
      label(16, 96, "At the router"), label(312, 96, waiting + " waiting", "end"), add("path", { d: "M16 105 H212 L232 115 H305 M16 141 H212 L232 131 H305", class: "wire" });
      for (let i = 0; i < waiting; i++) dot(203 - i * 23, 114, "waiting", 17, 18);
    } else
      label(16, 118, "Trial input"), label(312, 118, value + " packets", "end");
  } else if (active === 3) {
    if (reveal) {
      label(16, 22, "Packets in sending order");
      let departures = departuresAt(value);
      departures.forEach((time, i) => {
        let x = 19 + i * 37;
        dot(x, 30, time === null ? "dropped" : "arrived", 30, 24), add("text", { x: x + 15, y: 47, "text-anchor": "middle", class: "on-packet" }, time === null ? "✕" : "✓");
      }), label(16, 75, 8 - result + " arrived ✓"), label(312, 75, result + " dropped ✕", "end"), label(16, 101, "When packets leave the router"), line(24, 118, 304, 118);
      for (let time of departures)
        time !== null && add("circle", { cx: 24 + time * 3.5, cy: 118, r: 5, class: "arrived" });
    } else {
      label(24, 32, "Sender departures"), line(24, 118, 304, 118);
      for (let i = 0; i < 8; i++) {
        let x = 24 + i * value * 3.5;
        dot(x - 6, value === 0 ? 99 - i * 6 : 99, "moving"), line(x, 115, x, 121, "leader");
      }
    }
    label(24, 143, !reveal && value === 0 ? "8 packets at 0 ms" : "0 ms"), label(304, 143, "80 ms", "end");
  } else {
    let senderRow = (name, y, sent, summary) => {
      label(16, y, name + (reveal ? " (after 1 drop)" : " (before loss)")), label(312, y, summary, "end");
      for (let i = 0; i < 8; i++) dot(19 + i * 37, y + 10, i < sent ? "moving" : "cut", 30, 22);
    }, reno = reveal ? result.reno : 8, bbr = reveal ? result.paced : 8;
    senderRow("Reno", 30, reno, reveal ? reno + " sent · " + (8 - reno) + " cut" : "8 per trip"), senderRow("BBR", 101, bbr, reveal ? bbr + " sent · keeps pace" : "8 per trip");
  }
  stage.replaceChildren(...nodes);
  let detail = reveal ? [lookup("reading").textContent, ...nodes.filter((node) => node.localName === "text" && !node.classList.contains("on-packet")).map((node) => node.textContent)].join(". ") : rungs[active].model;
  stage.setAttribute("aria-label", [rungs[active].picture, value + " " + rungs[active].unit, detail].join(". "));
}
function configureInput(rewriteProgram = !0) {
  let rung = rungs[active], input = lookup("knob");
  for (let field of ["min", "max", "step"]) input[field] = rung[field];
  input.value = value, write("setting", value + " " + rung.unit), rewriteProgram && (lookup("program").value = rung.rule.name + "(" + value + ")"), lookup("program").setCustomValidity(""), write("edit-error", ""), setHidden("outcome", !0), draw(!1);
}
function show() {
  let rung = rungs[active];
  value = rung.start, write("part-number", "Part " + (active + 1) + " of 5"), write("rung-title", rung.title), write("setup", rung.setup), write("input-label", rung.label), write("picture-caption", rung.picture), write("model", rung.model), write("question", rung.question), write("answer-a", rung.answers[0]), write("answer-b", rung.answers[1]), lookup("deep-lesson").href = studio.dataset.lessons + "#" + rung.lesson;
  for (let [i, a] of [...lookup("rungs").children].entries())
    i === active ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current");
  lookup("edit-rule").open = !1, configureInput();
}
var storagePrefix = "tcp-bbr-studio.v1.";
function renderHistory() {
  let history2 = lookup("attempts");
  try {
    let records = Object.keys(localStorage).filter((key) => key.startsWith(storagePrefix)).map((key) => JSON.parse(localStorage.getItem(key))).sort((a, b) => a.at.localeCompare(b.at));
    history2.replaceChildren(...records.map((item) => {
      let li = document.createElement("li");
      return li.textContent = "Part " + item.part + " · " + item.program + " · " + item.question + " You chose “" + item.answer + "”. Result: " + item.reading + ".", li;
    })), write("attempt-count", "Prediction history (" + records.length + ")");
  } catch {
    write("history-status", "Saved predictions could not be read in this browser.");
  }
}
function readChoice(rung, program) {
  let match = new RegExp("^" + rung.rule.name + "\\(\\s*(\\d+)\\s*\\)\\s*;?$").exec(program.value.trim()), choice = match ? Number(match[1]) : NaN;
  return Number.isInteger(choice) && choice >= rung.min && choice <= rung.max && (choice - rung.min) % rung.step === 0 ? choice : null;
}
function predict(index) {
  let rung = rungs[active], program = lookup("program"), choice = readChoice(rung, program);
  if (choice === null) {
    let message = "Use " + rung.rule.name + "(n) with n from " + rung.min + " to " + rung.max + " in steps of " + rung.step + ".";
    write("edit-error", message), lookup("edit-rule").open = !0, program.focus();
    return;
  }
  value = choice, configureInput();
  let result = rung.rule(value), [correct, reading, explanation] = rung.outcome(result, value), record = { at: (/* @__PURE__ */ new Date()).toISOString(), part: active + 1, question: rung.question, program: program.value, answer: rung.answers[index], reading, matched: index === correct, assistance: "none" };
  try {
    let key = storagePrefix + record.at + "." + Math.random().toString(36).slice(2);
    localStorage.setItem(key, JSON.stringify(record)), write("history-status", "");
  } catch {
    write("history-status", "This browser could not save your prediction. Your result is shown for this visit.");
  }
  write("verdict", index === correct ? "Your prediction matched." : "The trial went the other way."), write("reading", reading), write("explanation", explanation), write("repair", rung.repair), setHidden("outcome", !1), draw(!0, result), renderHistory();
}
if (inLesson())
  studio.hidden = !0, legacy.hidden = !1, await Promise.resolve().then(() => (init_course(), course_exports));
else {
  let nav2 = lookup("rungs");
  for (let [i, rung] of rungs.entries()) {
    let link = document.createElement("a");
    link.href = "#part-0" + (i + 1), link.innerHTML = "<span>" + (i + 1) + "</span> " + rung.name, nav2.append(link);
  }
  lookup("knob").addEventListener("input", (event) => {
    value = Number(event.target.value), configureInput();
  }), lookup("program").addEventListener("input", (event) => {
    let choice = readChoice(rungs[active], event.target);
    if (setHidden("outcome", !0), choice === null) {
      draw(!1), write("edit-error", "Enter a valid trial before predicting.");
      return;
    }
    value = choice, configureInput(!1);
  }), lookup("answer-a").addEventListener("click", () => predict(0)), lookup("answer-b").addEventListener("click", () => predict(1)), show(), renderHistory();
}
window.addEventListener("hashchange", () => {
  if (legacy && !!inLesson() != !legacy.hidden) {
    location.reload();
    return;
  }
  if (inLesson()) {
    location.reload();
    return;
  }
  active = getRung(), show();
});

})();
