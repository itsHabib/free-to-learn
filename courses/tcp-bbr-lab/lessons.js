// lessons.js — From-zero visual primer + 8 progressive TCP Congestion & BBR chapters.
// Preserves tested invariants: plain(l.hook) <= 120 words, all defs within +160 chars of term,
// l.code <= 6 lines <= 44 chars, l.transfer.q matches /held-out/i, no pitches.

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'What Is Internet Congestion Control & Bufferbloat, and Why Do Zoom Calls Freeze?',
  subtitle: 'A 3-minute, zero-jargon guide to how your laptop guesses internet speed, why giant router waiting lines ruin video calls, and how Google’s BBR fixes it.',
  stages: [
    {
      id: 'wifi',
      label: '1. Fast Home Wi-Fi',
      title: 'Your laptop blasts packets onto local Wi-Fi at gigabit speed',
      body: 'When you back up photos or upload a video, your laptop sends 1,500-byte data chunks (packets) onto your home Wi-Fi very fast—often hundreds of megabits per second. Your laptop cannot see how narrow the slowest cable is miles away.',
      badge: 'Sending fast feels great—until packets hit a narrower road.',
    },
    {
      id: 'bottleneck',
      label: '2. Narrow Bottleneck',
      title: 'Every internet path has one slowest link (the bottleneck)',
      body: 'Somewhere between your house and the server sits a narrower pipe—maybe a 10 Mbps cable uplink or a busy cell tower. Just like a four-lane highway merging into a one-lane bridge, only so many packets per second can cross that bottleneck.',
      badge: 'True speed limit = bottleneck bandwidth (e.g., 10 Mbps).',
    },
    {
      id: 'bloat',
      label: '3. Router Waiting Line',
      title: 'Old rules fill the router waiting line until packets spill over',
      body: 'Classic TCP (Transmission Control Protocol) rules (Reno and Cubic) keep speeding up until a packet actually drops on the floor. To "avoid drops," router makers added giant waiting lines (buffers) holding 512+ packets. Result: your upload does not get 1% faster, yet every Zoom packet waits 600+ ms in line!',
      badge: 'Bufferbloat: huge queues turn 80 ms connections into laggy 690 ms freezes.',
    },
    {
      id: 'bbr',
      label: '4. Google BBR Pacing',
      title: 'BBR measures the bridge speed and paces traffic right at the sweet spot',
      body: 'Instead of speeding up until packets spill, Google’s BBR (deployed across YouTube, Google Cloud, and Linux) watches how fast replies return and the shortest travel time with an empty line. It sends smoothly at that exact bridge speed—keeping the waiting line near zero.',
      badge: 'Result: Full 10 Mbps upload speed AND crisp ~80 ms Zoom video calls.',
    },
  ],
  glossary: [
    {
      title: 'Packet & Round-Trip Time',
      tone: 'info',
      body: 'A packet is a 1,500-byte chunk of data (about one paragraph of text). Round-trip time (RTT) is how many milliseconds it takes a packet to reach the server and its "got it" receipt (ACK) to come back.',
    },
    {
      title: 'Bottleneck & Pipe Size',
      tone: 'safe',
      body: 'The bottleneck is the slowest link on the path. Multiplying bottleneck speed by empty round-trip time gives the exact number of packets that fit smoothly inside the pipe without waiting in line.',
    },
    {
      title: 'Bufferbloat (Waiting Line)',
      tone: 'danger',
      body: 'A router buffer is a waiting room before a narrow link. When a loss-hungry sender fills a 512-packet buffer, real-time audio and video packets get stuck waiting behind hundreds of bulk file chunks.',
    },
    {
      title: 'Smooth Pacing (BBR)',
      tone: 'safe',
      body: 'Instead of dumping 40 packets in one burst or overfilling buffers until drops happen, BBR spaces packets evenly at the bottleneck rate so the pipe stays 100% busy with near-zero queue lag.',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Lessons 1–3',
      title: 'Why Bigger Router Buffers Break Video Calls',
      desc: 'Watch a 512-packet buffer inflate latency 8x without speeding up downloads, calculate how many packets fit inside a clean pipe, and see why classic halving leaves a permanent queue.',
    },
    {
      kicker: 'Act II · Lessons 4–5',
      title: 'Cubic Curves & Why Bursts Trigger Drops',
      desc: 'Trace Linux’s default Cubic window curve around its old limit, and watch how firing 40 packets back-to-back overflows an idle router before the round trip even ends.',
    },
    {
      kicker: 'Act III · Lessons 6–8',
      title: 'How BBR Works & Competes on Shared Links',
      desc: 'Learn why BBR cannot measure speed and empty delay at the same instant, walk through its four pacing states, and race Cubic vs. BBR on shallow and deep buffers.',
    },
  ],
};

export const lessons = [
  {
    id: 'bufferbloat',
    act: 'Act I · Lesson 1 of 8',
    navLabel: '1 · Bufferbloat',
    title: '1. Why doubling router RAM freezes video calls',
    subtitle: 'Why giving a router a 32x larger waiting room does not stop drops—it just makes your Zoom call wait 8x longer.',
    hook: `<p>Every video call and file upload on a laptop shares one link to the network. Without pacing, a large upload fills the router's queue and stalls the call.</p>
<p>Here uploads leave at <b>10 Mbps</b>. Each <b>packet</b> (one 1,500-byte chunk of data) takes an <b>80 ms</b> round trip (<b>RTT</b>) when nothing waits. A <b>buffer</b> (a waiting line) sits in front of the <b>bottleneck</b> (the slowest link). An engineer swaps a 16-packet buffer for 512 packets under <b>Cubic</b> (the sender rule in Linux and phones).</p>`,
    teach: `<p>Suppose your laptop is uploading a big backup while you are on a live video call. Neither your laptop nor the server knows ahead of time that your cable modem only handles <code>10 Mbps</code> (about <code>0.83</code> packets every millisecond).</p>
<p>Traditional congestion rules like <strong>Cubic</strong> discover the speed limit by constantly pushing more packets onto the wire until one gets dropped. A packet only drops when the router's waiting room (buffer) is 100% stuffed to the ceiling.</p>
<p>That creates a nasty paradox called <strong>bufferbloat</strong>: expanding the router buffer from <code>16</code> packets to <code>512</code> packets does not make the <code>10 Mbps</code> wire any wider. It just lets Cubic pile <code>512</code> upload packets into the line before the first drop finally tells it to slow down—forcing every video-call packet behind them to wait over half a second!</p>`,
    worked: {
      title: 'Worked Example: How a 512-Packet Buffer Adds 614 ms of Lag',
      steps: [
        'Link speed is <code>10 Mbps</code> = <code>10,000,000</code> bits/s. Each packet is <code>1,500</code> bytes = <code>12,000</code> bits, so the link forwards <code>10,000,000 ÷ 12,000 ÷ 1000 = 0.833</code> packets/ms (<code>1.2 ms</code> per packet).',
        'Empty wire round-trip time (RTT) is <code>80 ms</code>.',
        'With a <code>16</code>-packet buffer full: waiting time = <code>16 × 1.2 ms = 19 ms</code> -> total RTT = <code>80 + 19 = 99 ms</code>.',
        'Swap in a <code>512</code>-packet buffer: Cubic fills all <code>512</code> slots -> waiting time = <code>512 × 1.2 ms = 614 ms</code> -> total RTT explodes to <code>80 + 614 = 694 ms</code> while upload speed stays stuck at <code>10 Mbps</code>!',
      ],
      result: 'Upload throughput stays flat at 10 Mbps while round-trip lag jumps ~7x–8x.',
    },
    labIntro: 'Flip the router buffer (16 vs 512 pkts) and the controller to watch the queue depth and video-call RTT traces update live.',
    labSteps: [
      'Start at <code>16 pkts</code> + <strong>Cubic</strong>: notice upload hits ~<code>10 Mbps</code> and RTT stays near <code>100 ms</code>.',
      'Click <strong>512 pkts</strong> with <strong>Cubic</strong>: throughput barely changes, yet peak RTT rockets close to <code>700 ms</code>.',
      'Keep <strong>512 pkts</strong> and switch controller to <strong>BBR</strong> (Google\'s speed-measuring pacer): watch the queue drop toward zero and RTT snap back near <code>80 ms</code>.',
    ],
    predict: {
      q: 'After swapping a 16-packet buffer for 512 packets under Cubic, what happens to the upload speed and to the video call RTT?',
      options: ['Speed up 30 %, RTT about the same', 'Speed the same, RTT about 8× worse', 'Speed the same, RTT the same, fewer drops'],
      answer: 1,
      reveal: 'Cubic only slows down when a packet is dropped. A packet is only dropped when the buffer is full. So Cubic fills whatever buffer you give it. 512 packets at 10 Mbps is 614 ms of waiting line, and every video packet stands in it. The drops do not go away: the buffer still fills, just later.',
    },
    lab: 'bufferbloat',
    code: [
      'on each ACK:   cwnd += 1 / cwnd',
      'on a drop:     cwnd  = cwnd * 0.7',
      '// a drop needs a FULL buffer.',
      '// bigger buffer = longer line,',
      '// not fewer drops.',
    ],
    codeNote: 'An <b>ACK</b> is the receiver\'s "got it" reply. <b>cwnd</b>, the congestion window, is how many packets the sender allows in flight at once.',
    codeWalkthrough: [
      { line: 'on each ACK: cwnd += 1 / cwnd', note: 'Slowly pushes more packets into the network until something breaks.' },
      { line: 'on a drop: cwnd = cwnd * 0.7', note: 'Only backs off after a packet overflows a completely full buffer.' },
    ],
    flip: 'Keep the 512 buffer and flip the controller to BBR. BBR measures the link instead of waiting for a drop, so the line stays short. Lessons 6 and 7 show how.',
    transfer: {
      q: 'Held-out case: same 10 Mbps link, same Cubic sender, buffer raised to 2,048 packets. Peak RTT?',
      options: ['About 80 ms', 'About 700 ms', 'About 2.5 s'],
      answer: 2,
      why: '2,048 packets drain at 0.83 packets per ms: 2,458 ms of line, plus the 80 ms path. The size of the buffer sets the pain.',
    },
    takeaway: {
      summary: 'Loss-based rules like Cubic fill whatever buffer exists in front of the bottleneck, turning oversized router RAM into seconds of lag.',
      next: 'To avoid filling the buffer, we first need to know the exact capacity of the pipe itself.',
    },
  },
  {
    id: 'bdp',
    act: 'Act I · Lesson 2 of 8',
    navLabel: '2 · Pipe vs Queue',
    title: '2. The pipe versus the queue',
    subtitle: 'How to calculate the exact number of packets that fill the wire with zero waiting.',
    hook: `<p>Picture the 10 Mbps link as a pipe 80 ms long. Packets flow through it; none wait. How many fit inside the pipe at once?</p>
<p>10 Mbps × 0.080 s = 800,000 bits = 100,000 bytes = <b>67 packets</b>. That count is the <b>bandwidth-delay product</b> (<b>BDP</b>): bottleneck bandwidth times the no-queue RTT.</p>
<p>A sender that keeps exactly 67 packets in flight fills the pipe with nothing left over. Every packet beyond 67 cannot be in the pipe. It must be somewhere else.</p>`,
    teach: `<p>Imagine a garden hose that takes <code>80 ms</code> for water to travel from faucet to nozzle and splash back, flowing at <code>0.833</code> packets per millisecond. While the first packet travels out and its receipt travels back, how many packets are currently in motion along that loop?</p>
<p>Multiply the delivery rate by the empty round-trip time: <code>0.833 pkts/ms × 80 ms = 66.7</code> (roughly <code>67</code> packets). That golden target is called the <strong>bandwidth-delay product (BDP)</strong>.</p>
<p>Keeping fewer than <code>67</code> packets in flight leaves the pipe partly empty (wasting speed). Keeping <em>more</em> than <code>67</code> packets in flight cannot squeeze extra water through the narrow nozzle—every extra packet spills into the router's waiting box and adds pure delay.</p>`,
    worked: {
      title: 'Worked Example: Sending 134 Packets Into a 67-Packet Pipe',
      steps: [
        'Calculate pipe capacity (BDP): <code>10 Mbps × 0.080 s = 800,000 bits ÷ 12,000 bits/pkt = 66.7</code> (<strong>67 packets</strong>).',
        'Sender puts <code>134</code> packets in flight (<code>2 × BDP</code>).',
        'The moving pipe holds <code>67</code> packets. The remaining <code>134 - 67 = 67</code> packets must sit parked in the router queue.',
        'Draining <code>67</code> queued packets at <code>0.833</code> pkts/ms adds <code>80 ms</code> of wait, so RTT doubles from <code>80 ms</code> to <code>160 ms</code> with zero speed gain.',
      ],
      result: 'Every packet in flight beyond 1 BDP adds latency without adding a single bit/s of throughput (delivery rate).',
    },
    labIntro: 'Slide bandwidth, no-queue RTT, and packets in flight to watch the pipe fill up first and overflow into the queue box.',
    labSteps: [
      'Keep <code>10 Mbps</code> and <code>80 ms</code>, then slide <strong>Packets in flight</strong> down to <code>33</code>: queue is <code>0</code>, RTT is <code>80 ms</code>, but rate drops to <code>4.9 Mbps</code>.',
      'Set <strong>Packets in flight</strong> to <code>67</code> (1 BDP): full <code>10.0 Mbps</code> and <code>0</code> queue!',
      'Push up to <code>134</code>: throughput (delivery rate) freezes at <code>10.0 Mbps</code> while RTT doubles to <code>160 ms</code>.',
    ],
    predict: {
      q: 'The sender keeps 134 packets in flight (2 × BDP). Where are the extra 67, and what is the RTT?',
      options: ['Spread along the pipe; RTT 80 ms', 'In the router buffer; RTT 160 ms', 'Dropped; RTT 80 ms'],
      answer: 1,
      reveal: 'The pipe is full at 67. The other 67 sit in the buffer, and each new packet waits behind them: 67 ÷ 0.83 per ms = 80 ms of extra wait. RTT doubles while the delivery rate does not move at all.',
    },
    lab: 'bdp',
    code: [
      'pktsPerMs = mbps * 1e6 / 8 / 1500 / 1000',
      'bdp       = pktsPerMs * rttMs  // packets',
      'queue     = max(0, inflight - bdp)',
      'rtt       = rttMs + queue / pktsPerMs',
    ],
    codeNote: 'One <code>max(0, inflight - bdp)</code> formula explains almost all queueing delay on the internet.',
    codeWalkthrough: [
      { line: 'bdp = pktsPerMs * rttMs', note: 'Exact number of 1,500-byte packets that fit in motion along the empty round trip.' },
      { line: 'queue = max(0, inflight - bdp)', note: 'Any excess packets in flight beyond BDP pile up inside the router buffer.' },
    ],
    flip: 'Set in-flight to exactly the BDP. The box empties and the rate stays at the full 10 Mbps. That point is the target every controller is hunting for.',
    transfer: {
      q: 'Held-out case: a 100 Mbps link with a 20 ms RTT. How many 1,500-byte packets is the BDP?',
      options: ['About 17', 'About 167', 'About 1,667'],
      answer: 1,
      why: '100 Mbps × 0.020 s = 2,000,000 bits = 250,000 bytes = 167 packets.',
    },
    takeaway: {
      summary: 'The ideal operating point for any connection is inflight = BDP: 100% link utilization with zero standing queue.',
      next: 'Why did older congestion controllers fail to stay near 1 BDP? Let’s look at TCP Reno’s sawtooth.',
    },
  },
  {
    id: 'reno',
    act: 'Act I · Lesson 3 of 8',
    navLabel: '3 · Reno Sawtooth',
    title: '3. The Reno sawtooth: why halving still leaves a queue',
    subtitle: 'Why cutting your send window in half on packet loss fails whenever the router buffer is larger than the pipe.',
    hook: `<p><b>Reno</b> is the classic rule, older than Cubic. Two moves, called <b>AIMD</b>: <b>additive increase</b>, add one packet to <b>cwnd</b> (congestion window, packets in flight) every RTT, and <b>multiplicative decrease</b>, halve cwnd on a drop. Plotted over time, cwnd looks like a saw blade.</p>
<p>Our link: BDP 67 packets, buffer 512. Reno grows until pipe plus buffer are both full: cwnd = 67 + 512 = 579. Then a packet drops and cwnd halves to 290.</p>`,
    teach: `<p>In the late 1980s, TCP <strong>Reno</strong> saved the internet from collapse using a simple seesaw called <strong>AIMD</strong>: add <code>+1</code> packet per round trip while things work, and cut the window in half (<code>cwnd / 2</code>) the instant a packet drops.</p>
<p>That worked great when routers used small buffers roughly matching one BDP (<code>~64</code> packets): halving from <code>2 × BDP</code> landed right at <code>1 × BDP</code>, draining the waiting line down to zero for a moment before climbing again.</p>
<p>When modern cheap RAM let routers hold <code>512</code> packets (<code>8 × BDP</code>), Reno broke badly! It climbs all the way to <code>67 + 512 = 579</code> before dropping, then halves to <code>290</code>—which still leaves <code>223</code> packets stranded in line forever.</p>`,
    worked: {
      title: 'Worked Example: Halving From 579 Still Leaves 223 Queued Packets',
      steps: [
        'Pipe capacity (BDP) = <code>67</code> packets; router buffer = <code>512</code> packets.',
        'Reno grows <code>+1</code> packet per RTT until both pipe and buffer overflow: peak <code>cwnd = 67 + 512 = 579</code>.',
        'One packet drops, so Reno halves: <code>cwnd = 579 ÷ 2 ≈ 290</code> packets.',
        'Subtract the <code>67</code> packets that fit in the pipe: <code>290 - 67 = 223</code> packets never drain out of the buffer!',
      ],
      result: 'On a deep 512-packet buffer, Reno oscillates between 223 and 512 queued packets—never clearing the lag.',
    },
    labIntro: 'Compare Reno’s sawtooth cwnd (black) against the dashed 67-packet BDP line across 16, 64, and 512-packet buffers.',
    labSteps: [
      'Start at <strong>512 pkts</strong>: notice the red shaded queue floor sits above <code>220</code> packets for the entire second half.',
      'Click <strong>64 pkts</strong> (roughly <code>1 BDP</code>): halving lands right on the dashed line, draining the queue cleanly.',
      'Click <strong>16 pkts</strong> (smaller than BDP): halving drops below <code>67</code>, starving throughput down below <code>8.5 Mbps</code>.',
    ],
    predict: {
      q: 'Right after Reno halves cwnd from 579 to 290 (with BDP = 67), does the router queue empty?',
      options: ['Yes, halving clears the buffer', 'No, 223 packets are still waiting', 'No, all 290 are waiting'],
      answer: 1,
      reveal: 'The pipe holds 67. 290 − 67 = 223 packets stay in the buffer. The queue never gets near zero, so the RTT never gets near 80 ms. Halving a big number is still a big number.',
    },
    lab: 'reno',
    code: [
      'onAck:  cwnd += 1 / cwnd  // +1 per RTT',
      'onLoss: cwnd  = cwnd / 2',
      '// queue = cwnd - bdp when positive',
      '// buffer 512: 290 - 67 = 223 waiting',
      '// buffer  67: 67 - 67 = 0 waiting',
    ],
    codeNote: 'The classic rule "size router buffers equal to BDP" was invented specifically so Reno’s 50% cut could drain the line.',
    codeWalkthrough: [
      { line: 'onAck: cwnd += 1 / cwnd', note: 'Slow linear climb—only 1 extra packet allowed per round trip.' },
      { line: 'onLoss: cwnd = cwnd / 2', note: 'Cuts total in-flight packets in half, which leaves excess queued if buffer is much larger than BDP.' },
    ],
    flip: 'Flip the buffer to 64 packets, about one BDP. Now the halving lands right on the pipe size: the queue empties for an instant and the link still stays busy. That is the classic "buffer = BDP" rule, and lesson 8 shows where it breaks.',
    transfer: {
      q: 'Held-out case: buffer 16 packets, BDP 67. After Reno halves from 83 to 41, what happens to throughput?',
      options: ['Stays at 10 Mbps', 'Drops: 41 packets cannot fill a 67-packet pipe', 'Rises, since nothing is queued'],
      answer: 1,
      why: 'Below the BDP the pipe runs partly empty. 41 ÷ 67 of the link is used until cwnd climbs back. A buffer smaller than the BDP costs throughput under Reno.',
    },
    takeaway: {
      summary: 'Reno needs buffer ≈ BDP: too deep leaves a permanent queue; too shallow starves throughput after every 50% cut.',
      next: 'Why did Linux and macOS replace Reno with Cubic—and did Cubic fix bufferbloat or make it worse?',
    },
  },
  {
    id: 'cubic',
    act: 'Act II · Lesson 4 of 8',
    navLabel: '4 · Cubic Curve',
    title: '4. Cubic\'s window: fast far from the edge, slow near it',
    subtitle: 'How Cubic scales to high-speed gigabit pipes—while keeping deep buffers even fuller than Reno.',
    hook: `<p>Reno adds one packet per RTT. On a 10 Gbps link with a 100 ms RTT, the BDP is 83,000 packets, and recovering from one halving takes 41,000 RTTs: over an hour.</p>
<p>Cubic grows by wall-clock time instead. It remembers the window where the last drop happened, <b>W<sub>max</sub></b>, and follows a cubic curve toward it: fast at first, flat as it arrives, fast again past it. On a drop it keeps 70 %, not 50 %.</p>`,
    teach: `<p>Adding <code>+1</code> packet per round trip was fine at <code>1 Mbps</code>, yet hopelessly slow on modern fiber links. If a <code>10 Gbps</code> transfer loses one packet, Reno takes over an hour just to climb back up!</p>
<p>Linux’s default <strong>Cubic</strong> solves that with a cubic math curve driven by real elapsed seconds <code>t</code> since the last drop, independent of RTT. After a drop at <code>W<sub>max</sub></code>, it only drops down to <code>0.7 × W<sub>max</sub></code>, races up quickly at first, flattens gently near <code>W<sub>max</sub></code> at time <code>K</code> to probe carefully, and then accelerates upward again past <code>K</code>.</p>
<p>Notice the trade-off: because Cubic keeps <code>70%</code> instead of <code>50%</code> and ramps steeply past <code>W<sub>max</sub></code>, it keeps a <code>512</code>-packet buffer even fuller on average than Reno!</p>`,
    worked: {
      title: 'Worked Example: Computing Plateau Time K = cbrt(W_max × 0.3 / 0.4)',
      steps: [
        'Suppose the last packet dropped at <code>W<sub>max</sub> = 1,000</code> packets, so Cubic backs off 30% to <code>700</code>.',
        'Using <code>C = 0.4</code>, compute time <code>K</code> to return to <code>1,000</code>: <code>K = ∛(1,000 × 0.3 ÷ 0.4) = ∛(750)</code>.',
        'Since <code>9³ = 729</code>, <code>K ≈ 9.09</code> seconds.',
        'At <code>t = K</code>, <code>(t - K)³ = 0</code> so the slope goes completely flat right at <code>1,000</code>; past <code>K</code> it shoots upward quickly.',
      ],
      result: 'K depends only on W_max (2 s for W_max=10, 9.1 s for 1,000, 42 s for 100,000)—not on RTT.',
    },
    labIntro: 'Slide W_max to reshape the cubic S-curve W(t), then toggle the live 512-buffer comparison between Reno and Cubic.',
    labSteps: [
      'Slide <strong>Wmax</strong> to <code>1000</code> and verify the flat plateau lands right at <code>K = 9.1 s</code>.',
      'Compare the red Cubic curve against the dashed grey Reno line: Cubic reaches high speed fast, then hovers smoothly near <code>Wmax</code>.',
      'Toggle the bottom <strong>Live controller</strong> from <strong>Reno</strong> to <strong>Cubic</strong> and watch average RTT rise because Cubic keeps 70% instead of 50%.',
    ],
    predict: {
      q: 'Cubic cut from W<sub>max</sub> = 1,000 packets to 700. The curve reaches 1,000 again at time K. With C = 0.4, what is K?',
      options: ['About 0.75 s', 'About 9 s', 'About 90 s'],
      answer: 1,
      reveal: 'K = cube root of (W<sub>max</sub> × 0.3 ÷ C) = cube root of 750 = 9.1 s. The same formula gives 2 s for W<sub>max</sub> = 10 and 42 s for W<sub>max</sub> = 100,000. Big pipes get a long, flat plateau near the old edge, then a steep climb past it.',
    },
    lab: 'cubic',
    code: [
      'K    = cbrt(wMax * 0.3 / C)  // C = 0.4',
      'W(t) = C * (t - K)^3 + wMax',
      '// t in seconds since the drop',
      '// flat at t = K, steep after it',
    ],
    codeNote: 'Because <code>(t - K)³</code> grows slowly near <code>0</code>, Cubic lingers near its previous best rate before probing higher.',
    codeWalkthrough: [
      { line: 'K = cbrt(wMax * 0.3 / C)', note: 'Sets the exact second when the window recovers back to W_max.' },
      { line: 'W(t) = C * (t - K)^3 + wMax', note: 'Concave sprint up to K, flat plateau at K, convex probe upward past K.' },
    ],
    flip: 'Flip the live link from Reno to Cubic on the 512 buffer. Cubic\'s cut is smaller (70 %) and its climb past W<sub>max</sub> is steep, so the queue sits even higher on average: the measured RTT goes up, not down.',
    transfer: {
      q: 'Held-out case: W<sub>max</sub> = 10 packets, C = 0.4. Roughly when does W(t) reach W<sub>max</sub> again?',
      options: ['About 0.2 s', 'About 2 s', 'About 20 s'],
      answer: 1,
      why: 'cube root of (10 × 0.3 ÷ 0.4) = cube root of 7.5 = 1.96 s. The time is set by W<sub>max</sub> alone, not by the RTT.',
    },
    takeaway: {
      summary: 'Cubic recovers fast on big pipes using a wall-clock cubic curve, yet still fills deep buffers just like Reno.',
      next: 'Even when cwnd is smaller than BDP, sending packets in tight clumps can still overflow a router. Why?',
    },
  },
  {
    id: 'pacing',
    act: 'Act II · Lesson 5 of 8',
    navLabel: '5 · Burst Pacing',
    title: '5. Bursts make micro-queues',
    subtitle: 'Why sending 40 packets all at once overflows a 16-packet router even when the average rate is half the link.',
    hook: `<p>cwnd says how many packets may be in flight. It says nothing about <i>when</i> they leave. A laptop on gigabit Wi-Fi can put 10 packets on the wire in 0.1 ms. The 10 Mbps uplink forwards one every 1.2 ms.</p>
<p>So the burst piles up at the router even when the average rate is far below the link's.</p>`,
    teach: `<p>Your congestion window <code>cwnd = 40</code> is far below our <code>67</code>-packet BDP pipe—so the link is not even full on average! Yet if your laptop dumps all <code>40</code> packets onto fast gigabit Wi-Fi in one clump at <code>t = 0 ms</code>, they slam into the <code>10 Mbps</code> uplink simultaneously.</p>
<p>The uplink can only serialize one packet every <code>1.2 ms</code>. While packet #1 leaves right away, packets #2 through #40 slam into the router's tiny <code>16</code>-packet waiting line—dropping <strong>23 packets</strong> on an otherwise quiet connection!</p>
<p><strong>Pacing</strong> fixes micro-bursts completely: instead of dumping <code>n</code> packets at once, spread them evenly every <code>RTT / n</code> milliseconds so each packet clears the router before the next arrives.</p>`,
    worked: {
      title: 'Worked Example: Burst of 10 vs. Burst of 40 Packets',
      steps: [
        'Link forwards <code>1</code> packet every <code>1.2 ms</code>. Send <code>10</code> packets back-to-back at <code>t = 0</code>.',
        'Packet #1 exits immediately; packets #2..#10 (<code>9</code> packets) wait in queue. Packet #10 waits <code>9 × 1.2 = 10.8 ms</code>.',
        'Now send a <strong>burst of 40</strong> into a <code>16</code>-packet buffer: #1 exits, #2..#17 fill the <code>16</code> buffer slots, and <code>40 - 17 = 23</code> packets drop!',
        'Turn on <strong>Pacing</strong> (1 packet every <code>80 ms ÷ 40 = 2.0 ms</code>): since <code>2.0 ms &gt; 1.2 ms</code>, the router drains faster than packets arrive—queue never exceeds <code>1</code> and drops = <code>0</code>.',
      ],
      result: 'Pacing eliminates micro-queues and burst packet loss without lowering average speed at all.',
    },
    labIntro: 'Compare Burst vs. Paced sends on the router queue trace over one 80 ms round trip, and test a 40-packet burst on a 16-packet buffer.',
    labSteps: [
      'Start at <code>10</code> packets, <strong>Burst</strong>: see peak queue = <code>9</code> and last packet wait = <code>11 ms</code>.',
      'Click <strong>Paced</strong>: queue collapses to <code>0</code> immediately at the exact same average rate.',
      'Flip back to <strong>Burst</strong>, select <strong>16 pkts</strong> buffer, and slide <strong>Packets per round trip</strong> to <code>40</code> to see <code>23</code> packets dropped.',
    ],
    predict: {
      q: '10 packets leave back-to-back into an empty router on a 10 Mbps link. How long does the last one wait before it is forwarded?',
      options: ['0 ms: the average rate is fine', 'About 11 ms', 'About 80 ms'],
      answer: 1,
      reveal: 'Nine packets are ahead of it, and each takes 1.2 ms to forward: about 11 ms. Ten small bursts per RTT add ten micro-queues. Pacing, spreading the same 10 packets evenly over the RTT, keeps the line at zero or one.',
    },
    lab: 'pacing',
    code: [
      'gap = rtt / n          // paced',
      'for i in 0..n: send at i * gap',
      '// burst: send all n at t = 0',
      '// peak queue burst ~= n - 1',
      '// peak queue paced  <= 1',
    ],
    codeNote: 'Modern Linux and QUIC pace every packet using a timer instead of firing whole windows in bursts.',
    codeWalkthrough: [
      { line: 'gap = rtt / n', note: 'Spreads n packets evenly across the round trip.' },
      { line: '// peak queue paced <= 1', note: 'Each packet clears the bottleneck before or right as the next arrives.' },
    ],
    flip: 'Set the burst to 40 packets with the 16-packet buffer. More than half of the burst is dropped even though the link is otherwise idle.',
    transfer: {
      q: 'Held-out case: a burst of 40 packets into an empty 16-packet buffer at 10 Mbps. How many are dropped?',
      options: ['0', 'About 23', 'About 40'],
      answer: 1,
      why: 'One is forwarded at once, 16 can wait, so 17 fit. The other 23 arrive to a full line and are discarded. Pacing the same 40 over the RTT drops none.',
    },
    takeaway: {
      summary: 'Controlling send timing (pacing) matters just as much as controlling cwnd—bursts create micro-queues and drops even below BDP.',
      next: 'Now we have all the pieces to understand Google’s BBR: how does it find BDP without waiting for packet drops?',
    },
  },
  {
    id: 'operating-point',
    act: 'Act III · Lesson 6 of 8',
    navLabel: '6 · BBR Knee',
    title: '6. BBR\'s operating point: two numbers, measured apart',
    subtitle: 'Why no single packet can measure true bottleneck bandwidth and true empty RTT at the same time.',
    hook: `<p>Every lesson so far had the same picture. Below the BDP, more in flight means more delivery rate and the RTT stays flat. Past the BDP, the rate stops at the bottleneck and only the RTT grows.</p>
<p>The best point is the knee: in flight = BDP. To stand there a sender needs two numbers: <b>max_bw</b>, the bottleneck bandwidth, and <b>min_rtt</b>, the no-queue RTT. <b>BBR</b> (Bottleneck Bandwidth and Round-trip propagation time) measures both and ignores drops.</p>`,
    teach: `<p>Look at the two curves in the chart below: delivery rate (green) climbs linearly until <code>inflight = BDP</code>, then hits a flat ceiling at <code>10 Mbps</code>. Meanwhile, RTT (red) stays flat at <code>80 ms</code> until <code>inflight = BDP</code>, then climbs upward linearly.</p>
<p>That sharp corner where the green line flattens and the red line starts rising is called the <strong>knee</strong> (<code>inflight = BDP</code>). It is the optimal operating point on any network.</p>
<p>Here is the catch: <strong>you cannot measure both numbers simultaneously from the same queue state!</strong> To learn <code>max_bw</code>, you must push enough traffic to slightly overfill the pipe (above the knee). To learn <code>min_rtt</code>, you must drain the pipe so zero queue remains (at or below the knee). So BBR measures them in separate sliding time windows.</p>`,
    worked: {
      title: 'Worked Example: Reading Rate & RTT at 200 Packets in Flight',
      steps: [
        'True link is <code>10 Mbps</code> (<code>0.833</code> pkts/ms), true empty <code>min_rtt = 80 ms</code>, so true <code>BDP = 67</code> packets.',
        'Put <code>200</code> packets in flight (well above the knee).',
        'Delivery rate reading = <code>10.0 Mbps</code> (<strong>honest!</strong> The pipe is completely full).',
        'RTT reading = <code>200 ÷ 0.833 = 240 ms</code> (<strong>inflated!</strong> Contains <code>80 ms</code> path + <code>160 ms</code> queue). Multiplying <code>10 Mbps × 240 ms</code> would wrongly overestimate BDP by <code>3×</code>!',
      ],
      result: 'BBR takes the max rate over the last 10 RTTs and the min RTT over the last 10 seconds, then multiplies max_bw × min_rtt.',
    },
    labIntro: 'Slide packets in flight from 0 to 300 along the knee curve and read which measurement is honest vs. distorted at each region.',
    labSteps: [
      'Slide left to <code>30</code> packets (below knee): <code>RTT = 80 ms</code> (honest), but rate says <code>4.5 Mbps</code> (too low!).',
      'Slide right to <code>134</code> packets (<code>2 × BDP</code>): rate says <code>10.0 Mbps</code> (honest), but RTT reads <code>160 ms</code> (includes queue).',
      'Set right on <code>67</code> packets (the knee): both readings meet at the corner—<code>10.0 Mbps</code> and <code>80 ms</code>.',
    ],
    predict: {
      q: 'Can one measurement give both max_bw and min_rtt at once?',
      options: ['Yes: rate and RTT from the same ACKs', 'No: max_bw shows only above the knee, min_rtt only below it', 'Yes, if the buffer is big enough'],
      answer: 1,
      reveal: 'Below the knee the RTT is honest but the rate is not yet at the bottleneck. Above it the rate is honest but the RTT includes queue. BBR keeps the largest rate seen in the last 10 round trips and the smallest RTT seen in the last 10 seconds, and multiplies them.',
    },
    lab: 'operating-point',
    code: [
      'max_bw  = max(rate samples, 10 RTTs)',
      'min_rtt = min(rtt samples, 10 s)',
      'bdp     = max_bw * min_rtt',
      'pacing  = gain * max_bw',
      'cwnd    = 2 * bdp     // a safety cap',
    ],
    codeNote: 'Notice that packet loss never enters BBR’s rate equation—pacing is driven purely by measured <code>max_bw</code> and <code>min_rtt</code>.',
    codeWalkthrough: [
      { line: 'max_bw = max(rate samples, 10 RTTs)', note: 'Tracks the highest delivery rate observed recently (when the pipe was saturated).' },
      { line: 'min_rtt = min(rtt samples, 10 s)', note: 'Tracks the lowest RTT observed recently (when the queue was empty).' },
    ],
    flip: 'Set in-flight to 2 × BDP. The rate reading says 10 Mbps, true. The RTT reading says 160 ms, twice the truth. A controller that trusted it would compute a BDP twice too big.',
    transfer: {
      q: 'Held-out case: 10 Mbps, min_rtt 80 ms, 200 packets in flight. What do the two readings say?',
      options: ['Rate 10 Mbps, RTT 240 ms', 'Rate 30 Mbps, RTT 80 ms', 'Rate 10 Mbps, RTT 80 ms'],
      answer: 0,
      why: '200 ÷ 0.83 per ms = 240 ms to drain everything in flight. The rate is capped at the link; the RTT carries 160 ms of queue.',
    },
    takeaway: {
      summary: 'BBR estimates the knee by combining a windowed maximum delivery rate and a windowed minimum RTT measured at different times.',
      next: 'How does BBR actively visit both sides of the knee so those two filters never go stale?',
    },
  },
  {
    id: 'state-machine',
    act: 'Act III · Lesson 7 of 8',
    navLabel: '7 · BBR States',
    title: '7. BBR\'s four states',
    subtitle: 'How Startup, Drain, ProbeBW, and ProbeRTT keep BBR locked onto changing internet speeds.',
    hook: `<p>BBR cannot stand still at the knee: the path can change. So it cycles through four states, each setting the <b>pacing gain</b>, the multiplier on max_bw that sets the send rate.</p>
<p><b>Startup</b>: gain 2.89, doubling the rate every RTT until max_bw stops growing. <b>Drain</b>: gain 0.35 for one RTT to empty the queue Startup made. <b>ProbeBW</b>: an 8-phase cycle of gains 1.25, 0.75, then six at 1.0. <b>ProbeRTT</b>: every 10 s, cwnd drops to 4 packets for 200 ms to re-measure min_rtt.</p>`,
    teach: `<p>To find the pipe size fast when a connection opens—and adapt whenever Wi-Fi slows down or frees up—BBR runs a tiny four-state loop controlled by its <strong>pacing gain</strong> (multiplier on <code>max_bw</code>):</p>
<p><strong>1. Startup (gain 2.89):</strong> roughly doubles sending speed each RTT until delivery rate plateaus for 3 RTTs—fast discovery, though it leaves a temporary overshoot queue.<br>
<strong>2. Drain (gain 0.35):</strong> slows down briefly to drain that overshoot queue back to the knee.<br>
<strong>3. ProbeBW (8-phase cycle):</strong> cruises at <code>1.0×</code> most of the time, briefly nudges up to <code>1.25×</code> to test if more bandwidth opened up, then drops to <code>0.75×</code> to drain any extra packet.<br>
<strong>4. ProbeRTT:</strong> if <code>min_rtt</code> has not dropped in <code>10 s</code>, drops <code>cwnd = 4</code> for <code>200 ms</code> to flush queues and measure true base delay.</p>`,
    worked: {
      title: 'Worked Example: Startup Overshoot & ProbeRTT Overhead',
      steps: [
        'Start at <code>10</code> packets/RTT on a <code>67</code>-packet pipe: <code>10 → 20 → 40 → 80</code> fills the pipe in just <code>3</code> doublings!',
        'BBR waits <code>3</code> flat RTTs to be sure bandwidth stopped rising, building an overshoot queue—then <strong>Drain</strong> (<code>0.35×</code>) empties it cleanly.',
        'In steady state, <strong>ProbeBW</strong> spends 6 of 8 rounds at <code>1.0×</code>, 1 probing up (<code>1.25×</code>), and 1 draining down (<code>0.75×</code>).',
        'Every <code>10,000 ms</code>, <strong>ProbeRTT</strong> pauses down to <code>4</code> packets for <code>200 ms</code>: only <code>200 ÷ 10,000 = 2%</code> overhead.',
      ],
      result: 'BBR reaches full link speed in under 1 second, stays near 0 queue in ProbeBW, and refreshes min_rtt every 10 s for a 2% cost.',
    },
    labIntro: 'Inspect a 25-second BBR run (or zoom into the first 3 seconds) showing state color bands, pacing gain, and router queue depth.',
    labSteps: [
      'Flip <strong>Run length</strong> to <strong>3 s</strong>: read the exact timestamps of the orange <code>startup</code> spike and pink <code>drain</code> drop.',
      'Flip back to <strong>25 s</strong>: watch the tiny green <code>probe_bw</code> ripples keep queue near zero.',
      'Locate both blue <code>probe_rtt</code> bands around <code>10.5 s</code> and <code>20.7 s</code> where BBR briefly flushes the path.',
    ],
    predict: {
      q: 'Startup begins with 10 packets per RTT on the 67-packet pipe. How many RTTs until the pipe is full?',
      options: ['About 3', 'About 7', 'About 57'],
      answer: 0,
      reveal: '10 → 20 → 40 → 80: three doublings. Startup then needs 3 more round trips to notice max_bw has stopped growing, so it overshoots and builds a queue. That is exactly what Drain is for.',
    },
    lab: 'state-machine',
    code: [
      'startup:  gain 2.89 until bw flat 3 RTTs',
      'drain:    gain 0.35 until inflight <= bdp',
      'probe_bw: [1.25, .75, 1, 1, 1, 1, 1, 1]',
      'probe_rtt: cwnd = 4 for 200 ms',
      '           every 10 s',
    ],
    codeNote: 'Each state exists for one job: find max_bw fast, drain startup queue, cruise/probe BW, and refresh min_rtt.',
    codeWalkthrough: [
      { line: 'probe_bw: [1.25, .75, 1, 1, 1, 1, 1, 1]', note: 'Tests +25% speed for 1 RTT, immediately drains -25% for 1 RTT, then cruises at 1.0x.' },
      { line: 'probe_rtt: cwnd = 4 for 200 ms', note: 'Brief 2% pause every 10 s so any hidden standing queue clears out.' },
    ],
    flip: 'Flip the run length to 3 seconds and read off the Startup and Drain timestamps. Then flip back to 25 s and count ProbeRTT dips: 10 seconds apart.',
    transfer: {
      q: 'Held-out case: during ProbeRTT cwnd is 4 for 200 ms every 10 s. What share of time is the sender nearly idle?',
      options: ['About 0.2 %', 'About 2 %', 'About 20 %'],
      answer: 1,
      why: '200 ms out of every 10,000 ms is 2 %. That is the price of a fresh min_rtt.',
    },
    takeaway: {
      summary: 'BBR’s four-state loop discovers bottleneck speed in under a second and maintains high throughput with near-zero queue delay.',
      next: 'What happens in the real world when a BBR upload shares a router with an older Cubic or Reno download?',
    },
  },
  {
    id: 'coexist',
    act: 'Act III · Lesson 8 of 8',
    navLabel: '8 · Flow Sharing',
    title: '8. Sharing a bottleneck: who wins?',
    subtitle: 'Race Cubic, Reno, and BBR side-by-side through shallow and deep router buffers.',
    hook: `<p>Real links are shared. Put a Cubic upload and a BBR upload through the same 10 Mbps bottleneck. Cubic backs off on every drop. BBR ignores drops and paces at its measured max_bw.</p>
<p>In the 16-packet buffer, drops are frequent for both flows.</p>`,
    teach: `<p>When two connections share the same <code>10 Mbps</code> bottleneck, they interact through the router queue. How they split the speed depends dramatically on whether the controllers react to drops or pace by bandwidth:</p>
<p><strong>Cubic vs. BBR on a shallow 16-packet buffer:</strong> BBR paces steadily near <code>10 Mbps</code> (with <code>1.25×</code> probes). Whenever drops happen, Cubic slashes its window to <code>70%</code> while BBR ignores the drop and keeps pacing—starving Cubic down to <code>~1 Mbps</code> while BBR takes <code>~9 Mbps</code>!</p>
<p><strong>Cubic vs. BBR on a deep 512-packet buffer:</strong> Cubic’s large queue lowers the rate BBR measures per flow and lets Cubic keep packets in flight, shifting the split closer to <code>6 Mbps</code> vs. <code>4 Mbps</code>. Meanwhile, two loss-based flows (Reno + Reno) still fill the deep buffer together and force both users to pay <code>500 ms</code> lag.</p>`,
    worked: {
      title: 'Worked Example: Why Buffer Depth Flips Fairness Between Cubic & BBR',
      steps: [
        'Set link = <code>10 Mbps</code>, <code>80 ms</code> RTT, Flow A = <strong>Cubic</strong>, Flow B = <strong>BBR</strong> (joins at 3 s).',
        'On a <strong>16-packet buffer</strong>: frequent drops punish Cubic (<code>cwnd *= 0.7</code>), while BBR ignores drops -> BBR takes <code>~8.5–9 Mbps</code>, Cubic drops under <code>1.5 Mbps</code>.',
        'Switch to a <strong>512-packet buffer</strong>: Cubic holds a deep queue, capping BBR’s measured share -> Cubic gets <code>~3–4 Mbps</code>, BBR gets <code>~5–6 Mbps</code> (and RTT climbs for both).',
        'Switch both flows to <strong>Reno</strong> on <code>512</code> packets: they share evenly, yet both pay <code>400–600 ms</code> RTT.',
      ],
      result: 'No single rule is magic on mixed networks—this exact fairness tension drove BBRv2 and BBRv3.',
    },
    labIntro: 'Capstone simulator: configure both flows (Cubic, Reno, BBR), buffer depth, link speed, and RTT, then compare throughput, drops, and RTT.',
    labSteps: [
      'Start with <strong>Flow A: Cubic</strong>, <strong>Flow B: BBR</strong>, <strong>16 pkts</strong> buffer: watch BBR take ~<code>9 Mbps</code> while Cubic gets starved.',
      'Click <strong>512 pkts</strong> buffer: Cubic holds a queue and regains a big slice, though both flows pay higher RTT.',
      'Try <strong>Reno + Reno</strong> on <code>16</code> pkts (fair, ~80 ms) vs. <code>512</code> pkts (fair, ~500 ms lag), then <strong>BBR + BBR</strong> on <code>512</code> pkts.',
    ],
    predict: {
      q: 'Buffer 16 packets, one Cubic flow and one BBR flow on a 10 Mbps link. How is the 10 Mbps split?',
      options: ['About even', 'BBR takes about 9 of 10', 'Cubic takes about 9 of 10'],
      answer: 1,
      reveal: 'Every drop makes Cubic cut to 70 %; BBR keeps pacing at the rate it measured. In the shallow buffer BBR takes about 9 Mbps and Cubic is starved. In the 512 buffer the split is closer to 6 and 4: Cubic can hold a queue, which drives BBR\'s max_bw estimate down.',
    },
    lab: 'coexist',
    code: [
      'cubic.onLoss: cwnd *= 0.7',
      'bbr.onLoss:   // nothing',
      '// shallow buffer: many drops',
      '//   -> cubic starves',
      '// deep buffer: cubic queues',
      '//   -> bbr sees lower max_bw',
    ],
    codeNote: 'Because BBR ignores packet drops in v1, shallow buffers favor BBR heavily over loss-based TCP.',
    codeWalkthrough: [
      { line: 'cubic.onLoss: cwnd *= 0.7', note: 'Every drop knocks Cubic backward by 30%.' },
      { line: 'bbr.onLoss: // nothing', note: 'BBR keeps pacing at its windowed max_bw unless ProbeBW measures less delivery.' },
    ],
    flip: 'Flip both flows to Reno on the 16 buffer: they split within a few percent. Flip both to BBR on the 512 buffer: the late starter gets the smaller share but is not starved. One honest limit of this model: it never retransmits, so on the 16 buffer a late BBR flow loses half its packets and its max_bw never grows. Real BBR converges, slowly, through the 1.25 probe.',
    transfer: {
      q: 'Held-out case: two Reno flows, buffer 512. What does the queue look like?',
      options: ['Empty: they take turns', 'Full most of the time, both flows pay 400 to 600 ms RTT', 'Half full, RTT about 300 ms'],
      answer: 1,
      why: 'Two loss-based flows fill the buffer together. Each halves only when a drop happens, and a drop needs a full buffer. Adding a flow does not change what the buffer does to RTT.',
    },
    takeaway: {
      summary: 'Understanding BDP, pacing, and loss vs. model-based control explains bufferbloat, BBR’s low-latency win, and why mixed-flow fairness matters.',
      next: 'You can inspect net-sim.js and bbr.js or run all 19 Node tests (69 assertions) locally to experiment with your own congestion rules.',
    },
  },
];
