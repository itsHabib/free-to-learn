// lessons.js — the eight lessons. Each one: hook -> predict -> lab -> code -> flip -> transfer.
// Keep every code line at or under 44 characters so a 390 px phone shows it whole.
export const lessons = [
  {
    id: 'bufferbloat',
    title: '1. Why doubling router RAM freezes video calls',
    hook: `<p>A home link. Uploads leave the house at <b>10 Mbps</b> (ten million bits a second). A <b>packet</b>, one 1,500-byte chunk of data, takes <b>80 ms</b> to reach the video server and get an answer back when nothing is waiting. That round trip is the <b>RTT</b>.</p>
<p>The router between the laptop and the slow uplink holds packets in a <b>buffer</b>: a waiting line in front of the <b>bottleneck</b>, the slowest link on the path. An engineer sees dropped packets during a big upload and swaps the 16-packet buffer for a 512-packet one. Fewer drops, smoother calls, they reason.</p>
<p>The upload uses <b>Cubic</b>, the sender rule in Linux and most phones. It sends faster until a packet is dropped, then slows down.</p>`,
    predict: {
      q: 'After the change, what happens to the upload speed and to the video call RTT?',
      options: ['Speed up 30 %, RTT about the same', 'Speed the same, RTT about 8× worse', 'Speed the same, RTT the same, fewer drops'],
      answer: 1,
      reveal: 'Cubic only slows down when a packet is dropped. A packet is only dropped when the buffer is full. So Cubic fills whatever buffer you give it. 512 packets at 10 Mbps is 614 ms of waiting line, and every video packet stands in it. The drops do not go away: the buffer still fills, just later.',
    },
    lab: 'bufferbloat',
    labIntro: 'Flip the buffer and the controller. The top trace is the waiting line (queue, in packets); the bottom one is the RTT a video packet would see.',
    code: [
      'on each ACK:   cwnd += 1 / cwnd',
      'on a drop:     cwnd  = cwnd * 0.7',
      '// a drop needs a FULL buffer.',
      '// bigger buffer = longer line,',
      '// not fewer drops.',
    ],
    codeNote: 'An <b>ACK</b> is the receiver\'s "got it" reply. <b>cwnd</b>, the congestion window, is how many packets the sender allows in flight at once.',
    flip: 'Keep the 512 buffer and flip the controller to BBR. BBR measures the link instead of waiting for a drop, so the line stays short. Lessons 6 and 7 show how.',
    transfer: {
      q: 'Held-out case: same 10 Mbps link, same Cubic sender, buffer raised to 2,048 packets. Peak RTT?',
      options: ['About 80 ms', 'About 700 ms', 'About 2.5 s'],
      answer: 2,
      why: '2,048 packets drain at 0.83 packets per ms: 2,458 ms of line, plus the 80 ms path. The size of the buffer sets the pain.',
    },
  },
  {
    id: 'bdp',
    title: '2. The pipe versus the queue',
    hook: `<p>Picture the 10 Mbps link as a pipe 80 ms long. Packets flow through it; none wait. How many fit inside the pipe at once?</p>
<p>10 Mbps × 0.080 s = 800,000 bits = 100,000 bytes = <b>67 packets</b>. That count is the <b>bandwidth-delay product</b> (<b>BDP</b>): bottleneck bandwidth times the no-queue RTT.</p>
<p>A sender that keeps exactly 67 packets in flight fills the pipe with nothing left over. Every packet beyond 67 cannot be in the pipe. It must be somewhere else.</p>`,
    predict: {
      q: 'The sender keeps 134 packets in flight (2 × BDP). Where are the extra 67, and what is the RTT?',
      options: ['Spread along the pipe; RTT 80 ms', 'In the router buffer; RTT 160 ms', 'Dropped; RTT 80 ms'],
      answer: 1,
      reveal: 'The pipe is full at 67. The other 67 sit in the buffer, and each new packet waits behind them: 67 ÷ 0.83 per ms = 80 ms of extra wait. RTT doubles while the delivery rate does not move at all.',
    },
    lab: 'bdp',
    labIntro: 'Slide bandwidth, RTT and packets in flight. The pipe fills first; anything past the BDP stacks up in the box.',
    code: [
      'pktsPerMs = mbps * 1e6 / 8 / 1500 / 1000',
      'bdp       = pktsPerMs * rttMs  // packets',
      'queue     = max(0, inflight - bdp)',
      'rtt       = rttMs + queue / pktsPerMs',
    ],
    flip: 'Set in-flight to exactly the BDP. The box empties and the rate stays at the full 10 Mbps. That point is the target every controller is hunting for.',
    transfer: {
      q: 'Held-out case: a 100 Mbps link with a 20 ms RTT. How many 1,500-byte packets is the BDP?',
      options: ['About 17', 'About 167', 'About 1,667'],
      answer: 1,
      why: '100 Mbps × 0.020 s = 2,000,000 bits = 250,000 bytes = 167 packets.',
    },
  },
  {
    id: 'reno',
    title: '3. The Reno sawtooth: why halving still leaves a queue',
    hook: `<p><b>Reno</b> is the classic rule, older than Cubic. Two moves, called <b>AIMD</b>: <b>additive increase</b>, add one packet to cwnd every RTT, and <b>multiplicative decrease</b>, halve cwnd on a drop. Plotted over time, cwnd looks like a saw blade.</p>
<p>Our link: BDP 67 packets, buffer 512. Reno grows until pipe plus buffer are both full: cwnd = 67 + 512 = 579. Then a packet drops and cwnd halves to 290.</p>`,
    predict: {
      q: 'Right after the halving to 290, does the router queue empty?',
      options: ['Yes, halving clears the buffer', 'No, 223 packets are still waiting', 'No, all 290 are waiting'],
      answer: 1,
      reveal: 'The pipe holds 67. 290 − 67 = 223 packets stay in the buffer. The queue never gets near zero, so the RTT never gets near 80 ms. Halving a big number is still a big number.',
    },
    lab: 'reno',
    labIntro: 'cwnd (black) rides above the BDP line (dashed). The shaded gap is queue. Try each buffer size.',
    code: [
      'onAck:  cwnd += 1 / cwnd  // +1 per RTT',
      'onLoss: cwnd  = cwnd / 2',
      '// queue = cwnd - bdp when positive',
      '// buffer 512: 290 - 67 = 223 waiting',
      '// buffer  67: 67 - 67 = 0 waiting',
    ],
    flip: 'Flip the buffer to 64 packets, about one BDP. Now the halving lands right on the pipe size: the queue empties for an instant and the link still stays busy. That is the classic "buffer = BDP" rule, and lesson 8 shows where it breaks.',
    transfer: {
      q: 'Held-out case: buffer 16 packets, BDP 67. After Reno halves from 83 to 41, what happens to throughput?',
      options: ['Stays at 10 Mbps', 'Drops: 41 packets cannot fill a 67-packet pipe', 'Rises, since nothing is queued'],
      answer: 1,
      why: 'Below the BDP the pipe runs partly empty. 41 ÷ 67 of the link is used until cwnd climbs back. A buffer smaller than the BDP costs throughput under Reno.',
    },
  },
  {
    id: 'cubic',
    title: '4. Cubic\'s window: fast far from the edge, slow near it',
    hook: `<p>Reno adds one packet per RTT. On a 10 Gbps link with a 100 ms RTT, the BDP is 83,000 packets, and recovering from one halving takes 41,000 RTTs: over an hour.</p>
<p>Cubic grows by wall-clock time instead. It remembers the window where the last drop happened, <b>W<sub>max</sub></b>, and follows a cubic curve toward it: fast at first, flat as it arrives, fast again past it. On a drop it keeps 70 %, not 50 %.</p>`,
    predict: {
      q: 'Cubic cut from W<sub>max</sub> = 1,000 packets to 700. The curve reaches 1,000 again at time K. With C = 0.4, what is K?',
      options: ['About 0.75 s', 'About 9 s', 'About 90 s'],
      answer: 1,
      reveal: 'K = cube root of (W<sub>max</sub> × 0.3 ÷ C) = cube root of 750 = 9.1 s. The same formula gives 2 s for W<sub>max</sub> = 10 and 42 s for W<sub>max</sub> = 100,000. Big pipes get a long, flat plateau near the old edge, then a steep climb past it.',
    },
    lab: 'cubic',
    labIntro: 'The curve is W(t). Slide W<sub>max</sub>. Note where the curve goes flat and where it shoots up. Then run the live link.',
    code: [
      'K    = cbrt(wMax * 0.3 / C)  // C = 0.4',
      'W(t) = C * (t - K)^3 + wMax',
      '// t in seconds since the drop',
      '// flat at t = K, steep after it',
    ],
    flip: 'Flip the live link from Reno to Cubic on the 512 buffer. Cubic\'s cut is smaller (70 %) and its climb past W<sub>max</sub> is steep, so the queue sits even higher on average: the measured RTT goes up, not down.',
    transfer: {
      q: 'Held-out case: W<sub>max</sub> = 10 packets, C = 0.4. Roughly when does W(t) reach W<sub>max</sub> again?',
      options: ['About 0.2 s', 'About 2 s', 'About 20 s'],
      answer: 1,
      why: 'cube root of (10 × 0.3 ÷ 0.4) = cube root of 7.5 = 1.96 s. The time is set by W<sub>max</sub> alone, not by the RTT.',
    },
  },
  {
    id: 'pacing',
    title: '5. Bursts make micro-queues',
    hook: `<p>cwnd says how many packets may be in flight. It says nothing about <i>when</i> they leave. A laptop on gigabit Wi-Fi can put 10 packets on the wire in 0.1 ms. The 10 Mbps uplink forwards one every 1.2 ms.</p>
<p>So the burst piles up at the router even when the average rate is far below the link's.</p>`,
    predict: {
      q: '10 packets leave back-to-back into an empty router. How long does the last one wait before it is forwarded?',
      options: ['0 ms: the average rate is fine', 'About 11 ms', 'About 80 ms'],
      answer: 1,
      reveal: 'Nine packets are ahead of it, and each takes 1.2 ms to forward: about 11 ms. Ten small bursts per RTT add ten micro-queues. Pacing, spreading the same 10 packets evenly over the RTT, keeps the line at zero or one.',
    },
    lab: 'pacing',
    labIntro: 'Same packets, same average rate. Burst puts them all on the wire at t = 0; paced spaces them over the 80 ms round trip. The trace is the router queue.',
    code: [
      'gap = rtt / n          // paced',
      'for i in 0..n: send at i * gap',
      '// burst: send all n at t = 0',
      '// peak queue burst ~= n - 1',
      '// peak queue paced  <= 1',
    ],
    flip: 'Set the burst to 40 packets with the 16-packet buffer. More than half of the burst is dropped even though the link is otherwise idle.',
    transfer: {
      q: 'Held-out case: a burst of 40 packets into an empty 16-packet buffer at 10 Mbps. How many are dropped?',
      options: ['0', 'About 23', 'About 40'],
      answer: 1,
      why: 'One is forwarded at once, 16 can wait, so 17 fit. The other 23 arrive to a full line and are discarded. Pacing the same 40 over the RTT drops none.',
    },
  },
  {
    id: 'operating-point',
    title: '6. BBR\'s operating point: two numbers, measured apart',
    hook: `<p>Every lesson so far had the same picture. Below the BDP, more in flight means more delivery rate and the RTT stays flat. Past the BDP, the rate stops at the bottleneck and only the RTT grows.</p>
<p>The best point is the knee: in flight = BDP. To stand there a sender needs two numbers: <b>max_bw</b>, the bottleneck bandwidth, and <b>min_rtt</b>, the no-queue RTT. <b>BBR</b> (Bottleneck Bandwidth and Round-trip propagation time) measures both and ignores drops.</p>`,
    predict: {
      q: 'Can one measurement give both numbers at once?',
      options: ['Yes: rate and RTT from the same ACKs', 'No: max_bw shows only above the knee, min_rtt only below it', 'Yes, if the buffer is big enough'],
      answer: 1,
      reveal: 'Below the knee the RTT is honest but the rate is not yet at the bottleneck. Above it the rate is honest but the RTT includes queue. BBR keeps the largest rate seen in the last 10 round trips and the smallest RTT seen in the last 10 seconds, and multiplies them.',
    },
    lab: 'operating-point',
    labIntro: 'Slide packets in flight along the knee curve. Watch which of the two readings is trustworthy at each spot.',
    code: [
      'max_bw  = max(rate samples, 10 RTTs)',
      'min_rtt = min(rtt samples, 10 s)',
      'bdp     = max_bw * min_rtt',
      'pacing  = gain * max_bw',
      'cwnd    = 2 * bdp     // a safety cap',
    ],
    flip: 'Set in-flight to 2 × BDP. The rate reading says 10 Mbps, true. The RTT reading says 160 ms, twice the truth. A controller that trusted it would compute a BDP twice too big.',
    transfer: {
      q: 'Held-out case: 10 Mbps, min_rtt 80 ms, 200 packets in flight. What do the two readings say?',
      options: ['Rate 10 Mbps, RTT 240 ms', 'Rate 30 Mbps, RTT 80 ms', 'Rate 10 Mbps, RTT 80 ms'],
      answer: 0,
      why: '200 ÷ 0.83 per ms = 240 ms to drain everything in flight. The rate is capped at the link; the RTT carries 160 ms of queue.',
    },
  },
  {
    id: 'state-machine',
    title: '7. BBR\'s four states',
    hook: `<p>BBR cannot stand still at the knee: the path can change. So it cycles through four states, each setting the <b>pacing gain</b>, the multiplier on max_bw that sets the send rate.</p>
<p><b>Startup</b>: gain 2.89, doubling the rate every RTT until max_bw stops growing. <b>Drain</b>: gain 0.35 for one RTT to empty the queue Startup made. <b>ProbeBW</b>: an 8-phase cycle of gains 1.25, 0.75, then six at 1.0. <b>ProbeRTT</b>: every 10 s, cwnd drops to 4 packets for 200 ms to re-measure min_rtt.</p>`,
    predict: {
      q: 'Startup begins with 10 packets per RTT on the 67-packet pipe. How many RTTs until the pipe is full?',
      options: ['About 3', 'About 7', 'About 57'],
      answer: 0,
      reveal: '10 → 20 → 40 → 80: three doublings. Startup then needs 3 more round trips to notice max_bw has stopped growing, so it overshoots and builds a queue. That is exactly what Drain is for.',
    },
    lab: 'state-machine',
    labIntro: 'A 25-second BBR run. Bands are states, the line is pacing gain, the lower trace is queue. Find both ProbeRTT dips.',
    code: [
      'startup:  gain 2.89 until bw flat 3 RTTs',
      'drain:    gain 0.35 until inflight <= bdp',
      'probe_bw: [1.25, .75, 1, 1, 1, 1, 1, 1]',
      'probe_rtt: cwnd = 4 for 200 ms',
      '           every 10 s',
    ],
    flip: 'Flip the run length to 3 seconds and read off the Startup and Drain timestamps. Then flip back to 25 s and count ProbeRTT dips: 10 seconds apart.',
    transfer: {
      q: 'Held-out case: during ProbeRTT cwnd is 4 for 200 ms every 10 s. What share of time is the sender nearly idle?',
      options: ['About 0.2 %', 'About 2 %', 'About 20 %'],
      answer: 1,
      why: '200 ms out of every 10,000 ms is 2 %. That is the price of a fresh min_rtt.',
    },
  },
  {
    id: 'coexist',
    title: '8. Sharing a bottleneck: who wins?',
    hook: `<p>Real links are shared. Put a Cubic upload and a BBR upload through the same 10 Mbps bottleneck. Cubic backs off on every drop. BBR ignores drops and paces at its measured max_bw.</p>
<p>In the 16-packet buffer, drops are frequent for both flows.</p>`,
    predict: {
      q: 'Buffer 16 packets, one Cubic flow and one BBR flow. How is the 10 Mbps split?',
      options: ['About even', 'BBR takes about 9 of 10', 'Cubic takes about 9 of 10'],
      answer: 1,
      reveal: 'Every drop makes Cubic cut to 70 %; BBR keeps pacing at the rate it measured. In the shallow buffer BBR takes about 9 Mbps and Cubic is starved. In the 512 buffer the split is closer to 6 and 4: Cubic can hold a queue, which drives BBR\'s max_bw estimate down.',
    },
    lab: 'coexist',
    labIntro: 'The capstone lab. Set the link, the buffer and each flow\'s controller. The second flow starts 3 s in. Read the share, the drops and the RTT each flow pays.',
    code: [
      'cubic.onLoss: cwnd *= 0.7',
      'bbr.onLoss:   // nothing',
      '// shallow buffer: many drops',
      '//   -> cubic starves',
      '// deep buffer: cubic queues',
      '//   -> bbr sees lower max_bw',
    ],
    flip: 'Flip both flows to Reno on the 16 buffer: they split within a few percent. Flip both to BBR on the 512 buffer: the late starter gets the smaller share but is not starved. One honest limit of this model: it never retransmits, so on the 16 buffer a late BBR flow loses half its packets and its max_bw never grows. Real BBR converges, slowly, through the 1.25 probe.',
    transfer: {
      q: 'Held-out case: two Reno flows, buffer 512. What does the queue look like?',
      options: ['Empty: they take turns', 'Full most of the time, both flows pay 400 to 600 ms RTT', 'Half full, RTT about 300 ms'],
      answer: 1,
      why: 'Two loss-based flows fill the buffer together. Each halves only when a drop happens, and a drop needs a full buffer. Adding a flow does not change what the buffer does to RTT.',
    },
  },
];
