// lessons.js — From-zero visual primer + 8 progressive HTTP/2 & QUIC chapters.
// Block kinds in L.blocks: p, define, code, predict, sim, transfer.
// Preserves all test invariants: lessons[0].blocks.slice(0,2), JARGON order, prose <= 120w before predict/sim,
// each block <= 180w, cold-read phrases intact, code <= 6 lines x 44 chars, zero innerHTML needed.

export const JARGON = [
  'RTT', 'packet', 'stream', 'head-of-line blocking', 'multiplexing',
  'TCP', 'UDP', 'QUIC', 'recovery delay', 'keep-alive', 'pipelining',
  'frame', 'STREAM_ID', 'HPACK', 'static table', 'dynamic table', 'QPACK',
  'flow control', 'WINDOW_UPDATE', 'TLS 1.3', '0-RTT', '1-RTT', 'replay',
  'idempotent', 'packet number', 'header protection', 'connection ID',
  'connection migration', 'path validation', 'four-tuple',
];

export const PITCH_WORDS = [
  'sign up', 'subscribe', 'enroll', 'try this course', 'join now',
  'premium', 'upgrade', 'buy', 'limited time', 'follow us',
];

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'What Are HTTP/1.1, HTTP/2 & QUIC (HTTP/3), and Why Did Browsers Rebuild Web Transport on UDP?',
  subtitle: 'A 3-minute, zero-jargon guide to why loading 50 tiny website files over one pipe stalls everything on spotty Wi-Fi—and how QUIC fixes it.',
  stages: [
    {
      id: 'h1',
      label: '1. HTTP/1.1 (6 Pipes)',
      title: 'Old browsers opened 6 separate connections per website',
      body: 'A single webpage needs dozens of files—HTML, CSS, JavaScript, logos, and photos. Early HTTP/1.1 only handled one request at a time on a connection, so browsers cheated by opening 6 separate connections at once. That wasted setup round trips and made each connection guess internet speed separately.',
      badge: 'Workaround: 6 separate pipes avoid blocking each other, but cost 6 handshakes.',
    },
    {
      id: 'h2',
      label: '2. HTTP/2 (1 Shared Pipe)',
      title: 'HTTP/2 merged all files onto one fast shared connection',
      body: 'In 2015, HTTP/2 fixed the 6-connection clutter by slicing every file into small labeled chunks and mixing them onto a single TCP (strict single-queue delivery) connection. One handshake, one speed controller, much cleaner over fast wired fiber.',
      badge: 'Win on clean networks: 1 connection carries dozens of files together.',
    },
    {
      id: 'hol',
      label: '3. The Hidden Stall',
      title: 'On spotty Wi-Fi or 5G, one missing packet freezes ALL files in HTTP/2',
      body: 'Because TCP promises one strict byte order for the entire pipe, losing just 1 packet out of 48 forces the operating system to freeze EVERY file sitting behind that gap—even files whose packets arrived 100% intact!',
      badge: 'Head-of-line blocking: 1 lost packet stalls 6 of 6 files to 400 ms.',
    },
    {
      id: 'h3',
      label: '4. QUIC / HTTP/3',
      title: 'Google, Cloudflare & browsers rebuilt web transport on UDP so each file has its own lane',
      body: 'Instead of rewriting TCP inside billions of old Wi-Fi routers, engineers built QUIC on top of UDP (raw independent packets with no forced cross-file waiting line). Now a lost packet in image #3 pauses only image #3, while HTML, CSS, and scripts finish immediately.',
      badge: 'Result: 5 of 6 files finish in 100 ms, connections survive Wi-Fi -> 5G switches.',
    },
  ],
  glossary: [
    {
      title: 'Packet & Round Trip',
      tone: 'info',
      body: 'Websites travel across the internet broken into small chunks called packets (~1,500 bytes each). One round trip (RTT) is the time for a request to reach the server and its reply to return.',
    },
    {
      title: 'Stream & Multiplexing',
      tone: 'safe',
      body: 'Each file being downloaded is a numbered stream. Multiplexing means interleaving chunks from many streams over one connection so small urgent files do not wait behind huge images.',
    },
    {
      title: 'Head-of-Line Blocking',
      tone: 'danger',
      body: 'A grocery-store checkout line effect: when the person at the front forgets their wallet, everyone standing behind them freezes—even if they are holding a single bottle of water.',
    },
    {
      title: 'QUIC over UDP',
      tone: 'safe',
      body: 'UDP sends raw packets without forcing every file into one global line. QUIC adds encryption, reliability, and independent per-file lanes on top of UDP—powering HTTP/3 across modern websites.',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Lessons 1–3',
      title: 'Why Merging Streams on TCP Created a New Bottleneck',
      desc: 'Compare HTTP/1.1, HTTP/2, and HTTP/3 under 2% packet loss, see why 6 connections became the HTTP/1.1 workaround, and decode HTTP/2’s 9-byte binary frame headers.',
    },
    {
      kicker: 'Act II · Lessons 4–5',
      title: 'Header Compression & Two-Level Flow Limits',
      desc: 'Break HPACK (HTTP/2 header compression) with out-of-order header blocks to see why HTTP/3 needed QPACK (out-of-order-safe header compression), and trigger a real HTTP/2 deadlock where one stalled stream starves every sibling.',
    },
    {
      kicker: 'Act III · Lessons 6–8',
      title: 'Inside QUIC: Independent Lanes, 0-RTT & Seamless Migration',
      desc: 'Watch QUIC isolate lost packets to one lane, merge transport with TLS 1.3 (encrypted handshake) for instant 0-RTT (zero-wait reconnects), and keep downloads alive when walking from Wi-Fi onto cellular.',
    },
  ],
};

export const lessons = [
  {
    id: 'hol',
    act: 'Act I · Lesson 1 of 8',
    navLabel: '1 · Head-of-Line',
    title: 'Why Multiplexing One TCP Pipe Stalls Six Streams',
    subtitle: 'Why putting all six webpage files onto one TCP connection turns one tiny Wi-Fi drop into a page-wide freeze.',
    teach: [
      ['Opening one web page means downloading dozens of files at once over one network link, each in small pieces, and one lost piece can freeze the whole page. You will drop one piece and see how many files it holds up.'],
      ['Imagine six people walking through one narrow tunnel single-file. In ', ['strong', 'HTTP/2'], ', a browser asks for six files over ', ['strong', 'one shared TCP (strict single-queue delivery) connection'], ' to avoid opening six separate sockets (network connections).'],
      ['TCP guarantees that bytes come out in the exact order they were sent. That sounds helpful—until packet 12 (belonging to file 2) gets dropped on noisy Wi-Fi. Even though packets 13 through 48 (carrying files 3, 4, 5, and 6) already arrived safely in your laptop’s memory, TCP refuses to hand ANY of them to the browser until packet 12 is re-sent 300 ms later.'],
      ['That logjam is ', ['strong', 'TCP head-of-line blocking'], '. ', ['strong', 'HTTP/3 (over QUIC)'], ' removes the shared line: each file gets its own independent delivery lane inside ', ['strong', 'UDP (raw independent packets)'], ', so only the file with the missing packet waits.'],
    ],
    worked: {
      title: 'Worked Example: 6 Files, 100 ms RTT, 1 Dropped Packet',
      steps: [
        'Each of the 6 files splits into 8 packets (48 packets total) on a 100 ms round-trip link.',
        'One packet in file 2 drops (2% loss). Detecting and re-sending it takes 3 extra round trips (+300 ms recovery delay = 400 ms total).',
        'Under HTTP/2 (1 TCP pipe): files 1, 3, 4, 5, and 6 have packets queued behind the missing gap—so ALL 6 files stall until 400 ms.',
        'Under HTTP/3 (QUIC): file 2 waits until 400 ms, while files 1, 3, 4, 5, and 6 hand their bytes to the browser cleanly at 100 ms.',
      ],
      result: 'Switching from HTTP/2 to QUIC cuts first-file completion from 400 ms down to 100 ms under single-packet loss.',
    },
    labSteps: [
      'Start on 2% loss + HTTP/2: notice all 6 bars stretch in pink to 400 ms.',
      'Click HTTP/1.1: only 1 of the 6 connections stalls to 400 ms, while 5 finish at 100 ms (at the cost of 6 sockets).',
      'Click QUIC: 1 connection, yet 5 of 6 files still finish at 100 ms!',
    ],
    codeWalkthrough: [
      { line: "const stalled = transport === 'h2' ? lost : stream.lost;", note: 'In HTTP/2, ANY lost packet stalls EVERY stream; in HTTP/1.1 and QUIC, each stream stalls only on its own loss.' },
      { line: 'end = rtt + (stalled ? 3 * rtt : 0);', note: 'Recovery adds 3 RTT (300 ms) to any stalled stream.' },
    ],
    takeaway: {
      summary: 'Multiplexing six streams over a single TCP byte stream eliminates extra handshakes, yet turns any single packet loss into a connection-wide stall.',
      next: 'Before HTTP/2 existed, how did HTTP/1.1 handle six files—and why did browsers settle on opening six connections?',
    },
    blocks: [
      { kind: 'define', term: 'RTT', text: 'A browser asks a server for six files. One request and its reply take 100 ms to go and return: the round trip time, written RTT.' },
      { kind: 'define', term: 'packet', text: 'Each reply is a run of small chunks, each one a packet: 8 per file, 48 for the page. Two in every hundred packets are lost, so about one of these 48 never arrives.' },
      { kind: 'define', term: 'TCP', text: 'HTTP/1.1 and HTTP/2 (web request protocol versions) send packets over TCP. TCP delivers one ordered byte list: if packet 12 is missing, 13 to 48 wait for a re-sent 12.' },
      { kind: 'define', term: 'recovery delay', text: 'Noticing the loss and getting that copy is the recovery delay: 3 RTT here, so a file with a lost packet finishes at 400 ms, not 100.' },
      { kind: 'predict', id: 'p1', question: 'HTTP/2 puts all six files on one TCP connection. One packet is lost. How many files are late?', options: ['1 of 6', '6 of 6', '3 of 6'], answer: 1, reveal: 'All six. Every file has bytes behind the hole, and TCP will not release any of them until the hole is filled.' },
      { kind: 'sim', sim: 'pageload', id: 's1', caption: 'Toggle loss and transport. Bars are files; the red tick is the lost packet.' },
      { kind: 'define', term: 'stream', text: 'Each file in flight is a stream: one ordered sequence of bytes with its own number, 1 to 6 here.' },
      { kind: 'define', term: 'multiplexing', text: 'HTTP/1.1 opens 6 TCP connections and gives each stream its own. HTTP/2 instead interleaves all 6 streams on 1 connection; that sharing is multiplexing. It saves 5 connections, but it pours 6 streams into one in-order buffer.' },
      { kind: 'define', term: 'head-of-line blocking', text: 'When the first missing item holds back everything queued behind it, that is head-of-line blocking. TCP does it to bytes, so with HTTP/2 one lost packet costs the whole page 300 ms extra.' },
      { kind: 'define', term: 'QUIC', text: 'QUIC, the transport under HTTP/3 (the third version), keeps one buffer per stream. A hole in stream 3 holds only stream 3; the other five are handed to the browser as their packets land.' },
      { kind: 'code', caption: 'The model in six lines (net-transport.js):', lines: [
        'const lost = losses > 0; // any',
        'const stalled =',
        "  transport === 'h2'",
        '    ? lost',
        '    : stream.lost; // own',
        'end = rtt + (stalled ? 3*rtt : 0);',
      ] },
      { kind: 'transfer', id: 't1', question: 'Held-out case: 10 files, HTTP/2, one packet lost in file 7. How many files finish at 400 ms?', options: ['1', '7', '10'], answer: 2, explain: 'All 10. The count of streams does not matter; one TCP buffer means one hole blocks every stream that has bytes behind it.' },
    ],
  },
  {
    id: 'h1',
    act: 'Act I · Lesson 2 of 8',
    navLabel: '2 · HTTP/1.1',
    title: 'HTTP/1.1 Keep-Alive, Pipelining and the 6-Connection Workaround',
    subtitle: 'How early web browsers traded extra connections and strict ordering rules before HTTP/2 arrived.',
    teach: [
      ['In the 1990s, HTTP/1.0 opened a brand-new TCP connection for every single image on a page. Each new socket paid a full round-trip handshake (1-RTT setup exchange) before asking for anything, turning 6 small files into 1,200 ms of waiting.'],
      ['Keep-alive let browsers reuse an open socket for the next request, cutting 6 files on 1 connection down to 700 ms—yet files still had to go strictly one after another.'],
      ['When engineers tried pipelining (sending all 6 requests back-to-back without waiting), HTTP/1.1 still forced replies to arrive in strict order—so one slow database query on file 2 stalled files 3 through 6! That is why browsers settled on opening 6 parallel TCP connections per site.'],
    ],
    worked: {
      title: 'Worked Example: 6 Files Across Three HTTP/1.1 Strategies (100 ms RTT)',
      steps: [
        '1 connection, keep-alive OFF: each of 6 files pays 100 ms setup handshake + 100 ms transfer = 200 ms × 6 = 1,200 ms.',
        '1 connection, keep-alive ON: file 1 pays 100 ms setup handshake + 100 ms transfer (200 ms); files 2..6 pay 100 ms each = 700 ms.',
        '6 connections, keep-alive ON: all 6 run in parallel! Slow file 2 finishes late, while the other 5 finish at 200 ms.',
        'With 4 files across 2 connections (keep-alive ON, no slow file): each connection pays 100 ms setup + 2 × 100 ms transfers = 300 ms.',
      ],
      result: 'Parallel connections hid server head-of-line stalls, at the cost of 6 separate handshakes and 6 separate sending-speed guesses.',
    },
    labSteps: [
      'Start at Connections = 1, Keep-alive = on, Slow file = file 2: page takes 900 ms sequentially.',
      'Flip Keep-alive to off: watch restart bars double the total finish time past 1,200 ms.',
      'Keep Keep-alive on and switch Connections to 6: all 5 fast files finish together at 200 ms while only file 2 lags.',
    ],
    codeWalkthrough: [
      { line: 'const hs = keepAlive && !first ? 0 : rtt;', note: 'Keep-alive skips the 1-RTT TCP setup handshake on every request after the first.' },
      { line: 'nextFree[conn] = end;', note: 'Each connection serves only one request at a time unless pipelined.' },
    ],
    takeaway: {
      summary: 'HTTP/1.1 avoided application head-of-line blocking by opening 6 TCP connections per origin—wasting handshakes and fighting itself for bandwidth.',
      next: 'How did HTTP/2 slice multiple files onto a single connection without getting their bytes mixed up?',
    },
    blocks: [
      { kind: 'p', text: 'Before HTTP/2, the browser already had a head-of-line problem, just at a different layer. Watch how three HTTP/1.1 habits trade RTTs for safety.' },
      { kind: 'define', term: 'keep-alive', text: 'Opening a TCP connection costs 1 RTT of setup messages, the handshake, before any request can be sent. With keep-alive the browser reuses the open connection for the next request, so only the first request on each connection pays that RTT.' },
      { kind: 'predict', id: 'p2', question: '6 files, 1 connection, keep-alive off. Each file: 1 RTT handshake + 1 RTT transfer. When does the page finish?', options: ['600 ms', '1200 ms', '700 ms'], answer: 1, reveal: '1200 ms: six files, each paying 200 ms, one after another on a single connection.' },
      { kind: 'sim', sim: 'h1', id: 's2', caption: 'Change connections, keep-alive and the ordering rule. The orange file is a slow server response.' },
      { kind: 'define', term: 'pipelining', text: 'Pipelining sends all six requests on one connection without waiting for replies. HTTP/1.1 requires replies in request order, so if file 2 is slow at the server, files 3 to 6 wait behind it even though they are ready. Browsers turned pipelining off for this reason.' },
      { kind: 'p', text: 'The workaround that stuck: open 6 connections per host. Each file gets its own in-order buffer, so a slow or lost file hurts only itself. The price is 6 handshakes, and 6 connections each guessing its own safe sending rate instead of sharing one.' },
      { kind: 'code', caption: 'How the model schedules one connection:', lines: [
        'const start = nextFree[conn];',
        'const hs = keepAlive && !first',
        '  ? 0 : rtt;',
        'const end = start + hs + rtt;',
        'nextFree[conn] = end;',
      ] },
      { kind: 'transfer', id: 't2', question: 'Held-out case: 4 files, 2 connections, keep-alive on, no slow file. Page finish time?', options: ['300 ms', '400 ms', '500 ms'], answer: 0, explain: '300 ms. Each connection pays one 100 ms handshake, then serves 2 files at 100 ms each: 100 + 100 + 100.' },
    ],
  },
  {
    id: 'framing',
    act: 'Act I · Lesson 3 of 8',
    navLabel: '3 · Binary Frames',
    title: 'HTTP/2 Binary Framing and Application Multiplexing',
    subtitle: 'How a 9-byte binary envelope lets HTTP/2 interleave chunks from dozens of files on one wire.',
    teach: [
      ['HTTP/1.1 sent plain text messages separated by blank lines—if two files talked on the same connection at once, their words would scramble together.'],
      ['HTTP/2 solved that by wrapping every tiny chunk inside a binary envelope called a frame. Every frame starts with a compact 9-byte header stating three things: how many payload (the data bytes inside) bytes follow, what kind of frame it is (headers vs. file body) plus Flags (1-byte option bits), and which numbered stream it belongs to.'],
      ['Because each chunk carries its own stream badge, the server can send 4 bytes of HTML, 4 bytes of CSS, and 4 bytes of an image in round-robin turns—and the receiver sorts them neatly back into separate files.'],
    ],
    worked: {
      title: 'Worked Example: Encoding a 4-Byte DATA Frame on Stream 3',
      steps: [
        '0-indexed bytes 0–2 (Length, 24 bits): payload is 4 bytes -> 00 00 04 in hexadecimal (base-16, 2 digits per byte).',
        'Byte 3 (Type): DATA = 0 -> 00 (HEADERS would be 01).',
        'Byte 4 (Flags, 1-byte option bits): no special flags -> 00.',
        '0-indexed bytes 5–8 (the last 4 bytes of the 9-byte header: R + 31-bit STREAM_ID): stream 3 -> 00 00 00 03. Total frame = 9 header bytes + 4 payload bytes = 13 bytes.',
      ],
      result: 'First 3 bytes always tell the receiver how far ahead to slice before reading the next frame.',
    },
    labSteps: [
      'Leave Chunk size at 4 bytes and tap frame 1 (s1) to inspect its 9-byte hexadecimal (base-16, 2 digits per byte) header.',
      'Tap frame 2 (s3) and notice 0-indexed bytes 0–2 give payload length while 0-indexed bytes 5–8 switch to 00 00 00 03.',
      'Change Chunk size to 2 bytes vs. 8 bytes to see smaller chunks interleave more fairly at the cost of extra 9-byte headers.',
    ],
    codeWalkthrough: [
      { line: 'length   : 3 bytes (payload size)', note: 'Up to 16 MB payload; lets the parser jump cleanly from frame to frame.' },
      { line: 'R+stream : 4 bytes (31-bit id)', note: 'Client streams use odd IDs (1, 3, 5); stream 0 is reserved for connection control.' },
    ],
    takeaway: {
      summary: '9-byte binary frame headers let HTTP/2 multiplex streams at the application layer—yet TCP underneath still treats all frames as one sequential byte stream.',
      next: 'What happens to header compression when frames from different streams can arrive out of order under QUIC?',
    },
    blocks: [
      { kind: 'define', term: 'frame', text: 'HTTP/2 cuts every message into frames: a 9-byte header followed by a payload. The header says how long the payload is, what kind of frame it is, and which stream it belongs to.' },
      { kind: 'define', term: 'STREAM_ID', text: 'That last field is STREAM_ID, a 31-bit number. Client-opened streams use odd numbers (1, 3, 5), server-opened use even. Stream 0 is the connection itself. The one bit in front of it, R, is reserved and always 0. Type 0 is DATA (body bytes), type 1 is HEADERS (the request or response headers).' },
      { kind: 'code', caption: 'Frame header layout, 9 bytes:', lines: [
        'length   : 3 bytes (payload size)',
        'type     : 1 byte  DATA=0 HEADERS=1',
        'flags    : 1 byte',
        'R+stream : 4 bytes (31-bit id)',
      ] },
      { kind: 'predict', id: 'p3', question: 'A DATA frame carries 4 payload bytes on stream 3. What are its first 3 header bytes?', options: ['00 00 04', '00 00 03', '04 00 03'], answer: 0, reveal: '00 00 04: the first three bytes are the payload length, 4. The stream id lives in 0-indexed bytes 5 to 8, the last 4 bytes of the 9-byte header.' },
      { kind: 'sim', sim: 'frames', id: 's3', caption: 'Pick a chunk size. Frames leave in round-robin order (one frame per stream in turn); tap one to decode its header.' },
      { kind: 'p', text: 'Because every frame names its stream, the receiver can sort an interleaved sequence back into six separate streams. That is application multiplexing: HTTP/2 does the splitting and merging itself, above TCP. The catch from Lesson 1 remains: all of these frames still ride one TCP byte list, so a hole in byte 300 stops frames for every stream behind it.' },
      { kind: 'transfer', id: 't3', question: 'Held-out case: two streams, 1 and 3, each 12 bytes, chunk size 6. How many DATA frames go out, and which stream is frame 3?', options: ['4 frames, stream 1', '4 frames, stream 3', '2 frames, stream 3'], answer: 0, explain: '4 frames: s1, s3, s1, s3. Round-robin means frame 3 is the second piece of stream 1.' },
    ],
  },
  {
    id: 'hpack',
    act: 'Act II · Lesson 4 of 8',
    navLabel: '4 · HPACK vs QPACK',
    title: 'HPACK Tables and Why Compression Still Needs Order',
    subtitle: 'Why HTTP/2’s header dictionary breaks silently or errors out when streams arrive out of order—and how QPACK fixes it.',
    teach: [
      ['Every browser request repeats bulky metadata like Cookie, User-Agent, and Host. HTTP/2 shrinks those headers with HPACK, a shared lookup dictionary that replaces repeated text with a tiny slot number.'],
      ['The first 61 slots (the static table) are built into every browser and server. New custom headers like "cookie: id=7" get inserted into slot 62 (the dynamic table) the first time they are sent, so the next request sends just "#62".'],
      ['Here is the catch: if HTTP/3 delivers stream B ahead of stream A, stream B tries to read slot 62 before stream A has inserted it! That is why HTTP/3 replaced HPACK with QPACK: inserts travel on a dedicated encoder stream, and every block states its required insert count so early blocks pause instead of mis-decoding.'],
    ],
    worked: {
      title: 'Worked Example: Decoding Block B Before Block A',
      steps: [
        'Encoder sends Block A with literal "cookie: id=7" (inserts into dynamic slot #62), then Block B referencing #62.',
        'In-order (A, B, C): A inserts "cookie: id=7" at #62 -> B reads #62 -> succeeds!',
        'Out-of-order (B, A, C): decoder sees #62 in Block B while #62 is still empty -> hard decode ERROR.',
        'Even worse (C, B): if Block C inserted "x-trace: abc" at #62 first, Block B silently reads the WRONG header!',
      ],
      result: 'QPACK tags each block with requiredInsertCount so early blocks wait safely instead of reading empty or wrong slots.',
    },
    labSteps: [
      'Leave Decode order on A, B, C: all three blocks decode green with zero failed blocks.',
      'Switch Decode order to B, A, C: Block B fails immediately because index 62 does not exist yet.',
      'Switch to C, B, A: watch Block C fail and see how shifting dynamic indexes breaks out-of-order decoding.',
    ],
    codeWalkthrough: [
      { line: 'if (block.requiredInsertCount > insertCount)', note: 'Checks whether the encoder stream has delivered all needed dictionary updates yet.' },
      { line: 'return { blocked: true };', note: 'Holds just that stream’s header block briefly until the missing insert arrives.' },
    ],
    takeaway: {
      summary: 'HPACK assumes strict global ordering from TCP; QPACK decouples table updates onto an encoder stream and waits on requiredInsertCount so QUIC streams stay independent.',
      next: 'Even without packet loss, can one lazy browser tab freeze every other file on the same connection?',
    },
    blocks: [
      { kind: 'define', term: 'HPACK', text: 'Request headers repeat on every stream: the same host, the same cookie, the same user-agent. HPACK is the HTTP/2 scheme that replaces a repeated header with a small table index instead of the full text.' },
      { kind: 'define', term: 'static table', text: 'The static table is fixed by the spec: index 2 means ":method GET", index 7 means ":scheme https". Both sides have it before the connection opens.' },
      { kind: 'define', term: 'dynamic table', text: 'The dynamic table starts empty. When the encoder sends a header as a literal, both sides insert it at index 62 and shift older entries up. The next stream can send just "62". Sender: the encoder. Receiver: the decoder. Full text: a literal. One request\'s encoded headers: a header block.' },
      { kind: 'predict', id: 'p4', question: 'Block A sends "cookie: id=7" as a literal (inserting it). Block B sends index 62. The decoder processes B before A. What happens?', options: ['B decodes fine', 'B fails: index 62 is empty', 'B gets the wrong cookie'], answer: 1, reveal: 'The decoder has nothing at 62 yet. Decoding B first is a hard error; and if some earlier literal had been at 62, B would silently get the wrong header.' },
      { kind: 'sim', sim: 'hpack', id: 's4', caption: 'Encode three blocks, then decode them in the order you choose.' },
      { kind: 'p', text: 'So HPACK requires the decoder to see blocks in exactly the encoder\'s order. On TCP that is free, because TCP already delivers everything in order. On QUIC, stream 5\'s headers might land before stream 3\'s, so HPACK would break.' },
      { kind: 'define', term: 'QPACK', text: 'HTTP/3 uses QPACK instead. Table inserts travel on their own stream (the encoder stream), and every header block states how many inserts it needs, its required insert count. The decoder counts inserts as they arrive in order on that stream. A block that arrives early waits for that count rather than mis-decoding. Order is still needed, but only between a block and the inserts it names.' },
      { kind: 'code', caption: 'The QPACK wait, from net-transport.js:', lines: [
        'if (block.requiredInsertCount',
        '    > insertCount) {',
        '  return { blocked: true };',
        '}',
        'return { headers };',
      ] },
      { kind: 'transfer', id: 't4', question: 'Held-out case: QPACK block needs insert count 3; the decoder has seen 2 inserts. Result?', options: ['Decodes with a wrong header', 'Error, connection closes', 'Waits for insert 3'], answer: 2, explain: 'It waits. The block carries its own requirement, so the decoder knows it is early and holds it until the third insert arrives.' },
    ],
  },
  {
    id: 'flow',
    act: 'Act II · Lesson 5 of 8',
    navLabel: '5 · Flow Control',
    title: 'HTTP/2 Flow Control: Per-Stream vs Connection-Level Stalls',
    subtitle: 'How two nested byte budgets prevent memory crashes—and how an empty connection window can deadlock every stream.',
    teach: [
      ['A fast server could easily flood a phone’s memory if the phone is busy decoding video or writing to disk. So HTTP/2 and QUIC use flow control: the receiver hands out byte allowances ("you may send me N more bytes") and refills them with WINDOW_UPDATE frames as data gets read.'],
      ['There are two separate allowances at once: one window for each individual stream, and one shared connection window covering all streams combined. Every DATA byte subtracts from BOTH windows.'],
      ['That creates a subtle trap: if the shared connection window hits 0 because one stalled stream never drains its buffer, EVERY other stream stalls too—even when their personal stream windows still have 48 KB free!'],
    ],
    worked: {
      title: 'Worked Example: 32 KB Connection Window vs. Three 20 KB Streams',
      steps: [
        'Connection window = 32 KB; each stream (1, 3, 5) has a 64 KB window and wants to send 20 KB (16 KB chunks).',
        'Round 1: Stream 1 sends 16 KB (4 KB left, stream window 48 KB, connection window 16 KB).',
        'Round 2: Stream 3 sends 16 KB (4 KB left, stream window 48 KB, connection window 0 KB!).',
        'Connection window is now 0 -> Streams 1, 3, and 5 ALL deadlock (0 of 3 finish) until a stream-0 WINDOW_UPDATE arrives.',
      ],
      result: 'A stream-1 WINDOW_UPDATE cannot rescue streams 3 or 5 when the shared connection window is 0.',
    },
    labSteps: [
      'Start at Connection window = 32 KB, Stream window = 64 KB, WINDOW_UPDATE = none: all 3 streams deadlock red.',
      'Set WINDOW_UPDATE to "stream 1 +64 KB": notice deadlock stays TRUE because the shared connection window is still 0!',
      'Switch WINDOW_UPDATE to "stream 0 +64 KB": connection refills and all three streams turn blue and finish cleanly.',
    ],
    codeWalkthrough: [
      { line: 'const n = Math.min(left, win[id], conn, chunk);', note: 'Every send is capped by the smallest of remaining bytes, stream window, connection window, and chunk.' },
      { line: 'win[id] -= n; conn -= n;', note: 'Spends bytes from both budgets simultaneously.' },
    ],
    takeaway: {
      summary: 'Both HTTP/2 and QUIC enforce stream and connection flow-control windows; exhausting the shared connection window stalls every stream regardless of packet loss.',
      next: 'Now let’s open the hood of QUIC itself: how does UDP keep streams isolated and hide packet numbers from middleboxes?',
    },
    blocks: [
      { kind: 'define', term: 'flow control', text: 'A receiver has limited buffer space. With flow control it can say "you may send me N more bytes". HTTP/2 keeps two such limits: one window per stream, and one window for the whole connection. Every DATA byte spends from both.' },
      { kind: 'define', term: 'WINDOW_UPDATE', text: 'When the receiver has read some bytes and freed space, it sends a WINDOW_UPDATE frame with an increment. On stream 0 it grows the connection window; on stream N it grows that stream\'s window.' },
      { kind: 'predict', id: 'p5', question: 'Connection window 32 KB, each stream window 64 KB, 3 streams want 20 KB each. No updates arrive. How many streams finish?', options: ['3', '1', '0'], answer: 2, reveal: 'None. The sender interleaves 16 KB chunks: stream 1 gets 16 KB, stream 3 gets 16 KB, and the connection window is at 0. All three streams still have bytes left while their own windows show 48 KB or more free.' },
      { kind: 'sim', sim: 'flow', id: 's5', caption: 'Set the windows and watch which limit hits zero first.' },
      { kind: 'p', text: 'The connection window is a second head-of-line effect, this time by design: a slow consumer of stream 1 who never reads can keep the connection window at 0 and starve streams 3 and 5 forever. QUIC keeps the same two kinds of limit, per stream and per connection, so this stall survives the move to HTTP/3; what QUIC removes is the loss stall, not this one. A sender that stops and a receiver that never updates is a deadlock; the model reports it when no bytes can move and no updates remain.' },
      { kind: 'code', caption: 'One send step, both windows charged:', lines: [
        'const n = Math.min(left, win[id],',
        '                   conn, chunk);',
        'left -= n; win[id] -= n;',
        'conn -= n;',
      ] },
      { kind: 'transfer', id: 't5', question: 'Held-out case: connection window 100 KB, stream windows 10 KB, 2 streams want 30 KB each, no updates. Which limit stalls them?', options: ['Connection window', 'Stream windows', 'Neither; both finish'], answer: 1, explain: 'Stream windows. Each stream sends 10 KB and stops with 20 KB left; the connection window still has 80 KB.' },
    ],
  },
  {
    id: 'quic',
    act: 'Act III · Lesson 6 of 8',
    navLabel: '6 · QUIC Streams',
    title: 'QUIC Over UDP: Independent Stream Buffers and Hidden Packet Numbers',
    subtitle: 'How QUIC turns raw unordered UDP packets into isolated stream lanes with tamper-proof headers.',
    teach: [
      ['Why couldn’t engineers simply upgrade TCP directly? Because hundreds of millions of home routers, corporate firewalls, and cell-tower boxes inspect TCP headers and silently drop any packet whose TCP options look unfamiliar.'],
      ['So QUIC runs inside standard UDP packets—which firewalls already pass—and moves reliability, ordering, and encryption right into user-space browser/server code. Inside QUIC, each stream keeps its own separate reorder buffer.'],
      ['QUIC also encrypts almost the entire header (using a fast XOR mask for header protection) and never reuses packet numbers on retransmission—preventing middleboxes from snooping on loss patterns or ossifying the protocol again.'],
    ],
    worked: {
      title: 'Worked Example: 12 Packets Across Streams 1, 2, 3 When Packet 5 Drops',
      steps: [
        'Packets 1..12 cycle through streams: 1->s1, 2->s2, 3->s3, 4->s1, 5->s2 (LOST), 6->s3, ..., 12->s3.',
        'Under TCP (one global buffer): bytes after packet 4 cannot pass! Streams 1, 2, and 3 ALL freeze at packet 4.',
        'Under QUIC (3 independent buffers): Stream 1 reads all 400 B at 100 ms; Stream 3 reads all 400 B at 100 ms.',
        'Only Stream 2 pauses at 100 B (packet 2) waiting until 400 ms for packet 5’s replacement (sent with a fresh packet number).',
      ],
      result: 'Streams 1 and 3 finish 300 ms sooner under QUIC; only Stream 2 pays recovery delay.',
    },
    labSteps: [
      'With packet 5·s2 marked lost (red), compare the TCP vs. QUIC table: 3 streams wait on TCP vs. only 1 on QUIC.',
      'Click packet 2·s2 to lose a second packet on Stream 2: Streams 1 and 3 STILL stay green at 100 ms!',
      'Now click packet 4·s1 to drop a packet on Stream 1 too: watch Stream 1 turn red as its own lane stalls.',
    ],
    codeWalkthrough: [
      { line: 'wire = (pn ^ mask) & 0xffff;', note: 'XORs the packet number with a mask built from encrypted payload bytes so routers cannot track packet sequence.' },
      { line: 'pn = (wire ^ mask) & 0xffff;', note: 'The endpoint holding the key computes the same mask and XORs again to recover pn.' },
    ],
    takeaway: {
      summary: 'Running over UDP lets QUIC isolate packet loss per stream and encrypt packet numbers against middlebox interference.',
      next: 'Beyond eliminating loss stalls, how does QUIC cut connection startup latency in half (and even down to 0-RTT)?',
    },
    blocks: [
      { kind: 'define', term: 'UDP', text: 'QUIC runs on UDP, the transport that sends packets with no ordering and no re-sending. That sounds worse, but it means QUIC can decide for itself what to wait for.' },
      { kind: 'p', text: 'QUIC puts stream frames inside UDP packets and keeps one reorder buffer per stream. A lost packet creates a hole only in the streams that packet carried.' },
      { kind: 'predict', id: 'p6', question: '12 packets carry streams 1, 2, 3 in rotation. Packet 5 (stream 2) is lost. Under QUIC, how many streams are fully readable at 100 ms?', options: ['0', '2', '3'], answer: 1, reveal: 'Streams 1 and 3 read fully. Stream 2 waits for packet 5. Under TCP the answer would be 0: packets 6 to 12 all sit behind the hole.' },
      { kind: 'sim', sim: 'quicbuf', id: 's6', caption: 'Tap a packet to lose it. Compare what each stream can read under TCP and QUIC.' },
      { kind: 'define', term: 'packet number', text: 'Every QUIC packet carries a packet number that only ever increases, even for re-sent data. A re-sent copy gets a new number, so the receiver never confuses the two copies the way TCP can.' },
      { kind: 'define', term: 'header protection', text: 'That number is also hidden: header protection XORs the packet number with a mask (flips the bits where a secret pattern has 1s; doing it twice gives the original back), a pattern derived from the packet\'s own encrypted bytes, so a middlebox (a router or firewall between the two ends) cannot read, count or rewrite it. Only the endpoint with the key can undo the mask.' },
      { kind: 'code', caption: 'Protect and unprotect are the same XOR:', lines: [
        'wire = (pn ^ mask) & 0xffff;',
        'pn   = (wire ^ mask) & 0xffff;',
      ] },
      { kind: 'transfer', id: 't6', question: 'Held-out case: packets alternate stream 1, stream 2. Packets 3 and 4 are lost. Readable streams at 100 ms?', options: ['Both', 'Stream 1 only', 'Neither'], answer: 2, explain: 'Neither. Packet 3 carried stream 1 and packet 4 carried stream 2, so each stream has its own hole. QUIC only helps when the lost packet misses a stream.' },
    ],
  },
  {
    id: 'handshake',
    act: 'Act III · Lesson 7 of 8',
    navLabel: '7 · 0-RTT & TLS 1.3',
    title: '0-RTT and 1-RTT Handshakes: Merging Transport with TLS 1.3',
    subtitle: 'How QUIC cuts connection setup from 2 round trips to 1 (or 0 for repeat visits)—and why 0-RTT blocks unsafe POSTs.',
    teach: [
      ['Opening a secure HTTPS page over TCP requires two separate handshakes back-to-back: first 1 RTT for TCP (SYN / SYN-ACK), then 1 RTT for TLS 1.3 encryption keys—so your browser waits 200 ms before even asking for the webpage!'],
      ['QUIC merges transport setup and TLS 1.3 into one single exchange: a brand-new connection finishes key setup in 1 RTT (100 ms saved immediately).'],
      ['On repeat visits, 0-RTT lets your phone encrypt the first GET request using a cached session key right inside packet #1 (0 ms wait!). Because an attacker on public Wi-Fi could record and replay that first packet twice, servers accept 0-RTT only for safe, read-only (idempotent) methods like GET or HEAD—never POST payments!'],
    ],
    worked: {
      title: 'Worked Example: Handshake Delay & 0-RTT Replay Safety',
      steps: [
        'Fresh TCP + TLS 1.3 (100 ms RTT): 1 RTT (TCP) + 1 RTT (TLS) = 200 ms before the GET leaves.',
        'Fresh QUIC: transport + TLS 1.3 run together = 100 ms (1 RTT).',
        'Resumed QUIC with saved key: GET request rides inside the very first packet = 0 ms wait (200 ms faster than fresh TCP+TLS!).',
        'Try sending a POST /pay at 0-RTT: guard rejects it (retryAfter1Rtt = true) so replaying that packet 50 times causes 0 duplicate charges.',
      ],
      result: 'QUIC saves 1 full RTT on every new visit and 2 full RTTs on resumed visits, while guarding non-idempotent requests.',
    },
    labSteps: [
      'Start on TCP + TLS 1.3, Saved key = no: count 4 ladder arrows (2 RTT = 200 ms before GET leaves).',
      'Switch Stack to QUIC and Saved key to yes: request leaves immediately at 0 ms!',
      'Change Request from GET to POST while on 0-RTT: watch serverAccepts flip red to false to prevent replay damage.',
    ],
    codeWalkthrough: [
      { line: 'if (SAFE.has(req.method)) return ok;', note: 'Allows GET, HEAD, and OPTIONS in 0-RTT because repeating read-only requests causes zero side effects.' },
      { line: 'return { accepted: false, retryAfter1Rtt: true };', note: 'Forces POST/DELETE to wait 1 RTT for fresh replay-proof keys.' },
    ],
    takeaway: {
      summary: 'Fusing transport and TLS 1.3 cuts fresh handshakes to 1 RTT and enables 0-RTT for safe read-only requests on repeat connections.',
      next: 'What happens when you walk out the front door and your phone switches from home Wi-Fi onto 5G mid-download?',
    },
    blocks: [
      { kind: 'define', term: 'TLS 1.3', text: 'TLS 1.3 is the encryption handshake behind HTTPS: client hello (the client\'s first message) out, server key back, and after 1 RTT both sides can encrypt.' },
      { kind: 'define', term: '1-RTT', text: 'On TCP the two handshakes run one after another: 1 RTT for TCP, then 1 RTT for TLS, so the first request leaves after 2 RTT. QUIC folds the transport handshake into the TLS one, so a fresh connection is ready after a single round trip. That is the 1-RTT handshake.' },
      { kind: 'define', term: '0-RTT', text: 'If the client has talked to this server before, it still holds a key from last time. 0-RTT lets it encrypt the first request with that old key and send it in the very first packet, before any reply.' },
      { kind: 'predict', id: 'p7', question: 'Fresh TCP+TLS 1.3 vs resumed QUIC (the client has a saved key from an earlier visit), 100 ms RTT. How much sooner does the resumed QUIC request leave?', options: ['100 ms', '200 ms', '300 ms'], answer: 1, reveal: '200 ms. TCP+TLS: 2 RTT = 200 ms. Resumed QUIC: 0 RTT. Resumed TCP+TLS would still pay 1 RTT for TCP.' },
      { kind: 'sim', sim: 'handshake', id: 's7', caption: 'Pick a stack and whether the client has a saved key. Then try sending different requests as 0-RTT.' },
      { kind: 'define', term: 'replay', text: 'The old key has a cost. Anyone who captured that first packet can send it again later, and the server would decrypt it fine. That second delivery is a replay.' },
      { kind: 'define', term: 'idempotent', text: 'A replay is harmless only when repeating the request changes nothing: a GET of a page is idempotent. A POST that transfers money is not. So the server accepts 0-RTT only for safe methods (read-only ones: GET, HEAD, which is GET without the body, and OPTIONS) and tells the client to re-send anything else after the 1-RTT keys exist.' },
      { kind: 'code', caption: 'The guard in net-transport.js:', lines: [
        'if (!req.zeroRtt) return ok;',
        'if (SAFE.has(req.method))',
        '  return ok;',
        'return { accepted: false,',
        '         retryAfter1Rtt: true };',
      ] },
      { kind: 'transfer', id: 't7', question: 'Held-out case: a captured 0-RTT HEAD request is replayed 50 times. How many side effects?', options: ['50', '1', '0'], answer: 2, explain: 'Zero. HEAD is a safe method; serving it fifty times changes nothing on the server. That is why the guard lets it through.' },
    ],
  },
  {
    id: 'migration',
    act: 'Act III · Lesson 8 of 8',
    navLabel: '8 · Wi-Fi to Cell',
    title: 'Connection Migration and the Wi-Fi to Cell Capstone',
    subtitle: 'Why TCP drops dead when your phone leaves Wi-Fi—and how QUIC’s Connection ID keeps streams alive.',
    teach: [
      ['Every TCP socket is glued to its four-tuple: your IP address, your port, the server IP, and the server port. The instant you step out the door and your phone switches from Wi-Fi to 5G cellular, your IP address changes—killing every open TCP connection immediately.'],
      ['QUIC replaces IP-address identity with an explicit connection ID stamped inside each packet header. Even when your phone’s IP changes mid-stream, the server recognizes the same connection ID and keeps your encryption keys and streams alive!'],
      ['To stop spoofers from redirecting someone else’s traffic, the server simply bounces one 1-RTT path-validation challenge back to the new IP before resuming full speed.'],
    ],
    worked: {
      title: 'Worked Example: Wi-Fi -> Cell Switch at 50 ms (2% Loss, 100 ms RTT)',
      steps: [
        'At t = 50 ms, your phone loses Wi-Fi and switches to a cellular IP address.',
        'HTTP/1.1 & HTTP/2 (TCP): all connections reset! Both must wait to notice, redo 2 RTT of handshakes (200 ms), and restart every download -> HTTP/2 finishes at 650 ms.',
        'HTTP/3 (QUIC): keeps the exact same connection ID ("c0ffee"), runs a 100 ms path validation, and continues without restarting -> finishes first at 500 ms.',
        'With 0% loss on a network switch: 100 ms transfer + 100 ms path validation = 200 ms total.',
      ],
      result: 'Connection migration eliminates socket resets and redundant 2-RTT handshakes whenever mobile devices change networks.',
    },
    labSteps: [
      'Start at Loss = 2%, Switch at = 50 ms: notice grey restart bars on HTTP/1.1 and HTTP/2 while HTTP/3 continues straight through.',
      'Compare h3PageComplete (500 ms) vs. h2PageComplete (650 ms) in the readout.',
      'Flip Loss to 0% to see clean migration finish in 200 ms (transfer + 1-RTT validation) vs. 350+ ms on TCP.',
    ],
    codeWalkthrough: [
      { line: "if (transport === 'h3') return { survives: true, delayMs: rtt };", note: 'QUIC preserves streams via connection ID and pays only 1 RTT for path validation.' },
      { line: 'return { survives: false, restarted: inFlight };', note: 'TCP sockets die on IP change, forcing every in-flight file to restart after a fresh 2-RTT handshake.' },
    ],
    takeaway: {
      summary: 'QUIC pairs per-stream UDP multiplexing, QPACK headers, hidden packet numbers, 0-RTT/1-RTT handshakes, and connection IDs into one modern web transport.',
      next: 'You can inspect net-transport.js or run all 35 automated tests locally with node --test tests/http2-quic.test.mjs.',
    },
    blocks: [
      { kind: 'define', term: 'four-tuple', text: 'TCP names a connection by its four-tuple: your IP and port, the server IP and port. Leave Wi-Fi range and your phone gets a new IP on cellular, so the TCP connection is simply gone.' },
      { kind: 'define', term: 'connection ID', text: 'QUIC names a connection by a connection ID chosen by the endpoints and carried in every packet. Your IP can change; the ID does not.' },
      { kind: 'define', term: 'connection migration', text: 'This is connection migration: QUIC continuing the same connection, same streams, same keys, from the new address. No new handshake, no restarted downloads.' },
      { kind: 'define', term: 'path validation', text: 'The server first sends a random challenge to the new address and waits for it to come back. That path validation costs 1 RTT and stops an attacker redirecting your traffic with a forged source address.' },
      { kind: 'predict', id: 'p8', question: '6 files in flight, 2% loss, the phone switches to cell at 50 ms. Which transport finishes the page first?', options: ['HTTP/1.1', 'HTTP/2', 'HTTP/3 over QUIC'], answer: 2, reveal: 'HTTP/3. Its streams continue after a 100 ms validation. Both TCP stacks reset at 50 ms, redo 2 RTT of handshakes (1 TCP + 1 TLS), and start every file again.' },
      { kind: 'sim', sim: 'capstone', id: 's8', caption: 'The capstone: set loss and the switch time, compare all three.' },
      { kind: 'p', text: 'Put the eight lessons together. Multiplexing on one TCP connection saved handshakes but created transport head-of-line blocking; QUIC keeps the multiplexing and removes the shared buffer, hides its packet numbers, merges its handshake with TLS 1.3, and survives an address change. HPACK became QPACK and the 6-connection trick became unnecessary.' },
      { kind: 'code', caption: 'The migration decision in the model:', lines: [
        'if (samePath) return survive;',
        "if (transport === 'h3')",
        '  return { survives: true,',
        '           delayMs: rtt };',
        'return { survives: false,',
        '         restarted: inFlight };',
      ] },
      { kind: 'transfer', id: 't8', question: 'Held-out case: QUIC connection, phone moves between two Wi-Fi networks, 0% loss, 6 files, RTT 100 ms. Page finish time?', options: ['100 ms', '200 ms', '400 ms'], answer: 1, explain: '200 ms: 100 ms for the transfer plus 100 ms of path validation. No loss, so no stall; no new handshake, so no restart.' },
    ],
  },
];
