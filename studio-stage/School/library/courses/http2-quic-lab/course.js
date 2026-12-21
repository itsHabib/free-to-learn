(() => {
  // lessons.js
  var startHere = {
    id: "start-here",
    navLabel: "0 · Start Here: What & Why",
    title: "What Are HTTP/1.1, HTTP/2 & QUIC (HTTP/3), and Why Did Browsers Rebuild Web Transport on UDP?",
    subtitle: "A 3-minute, zero-jargon guide to why loading 50 tiny website files over one pipe stalls everything on spotty Wi-Fi—and how QUIC fixes it.",
    stages: [
      {
        id: "h1",
        label: "1. HTTP/1.1 (6 Pipes)",
        title: "Old browsers opened 6 separate connections per website",
        body: "A single webpage needs dozens of files—HTML, CSS, JavaScript, logos, and photos. Early HTTP/1.1 only handled one request at a time on a connection, so browsers cheated by opening 6 separate connections at once. That wasted setup round trips and made each connection guess internet speed separately.",
        badge: "Workaround: 6 separate pipes avoid blocking each other, but cost 6 handshakes."
      },
      {
        id: "h2",
        label: "2. HTTP/2 (1 Shared Pipe)",
        title: "HTTP/2 merged all files onto one fast shared connection",
        body: "In 2015, HTTP/2 fixed the 6-connection clutter by slicing every file into small labeled chunks and mixing them onto a single TCP (strict single-queue delivery) connection. One handshake, one speed controller, much cleaner over fast wired fiber.",
        badge: "Win on clean networks: 1 connection carries dozens of files together."
      },
      {
        id: "hol",
        label: "3. The Hidden Stall",
        title: "On spotty Wi-Fi or 5G, one missing packet freezes ALL files in HTTP/2",
        body: "Because TCP promises one strict byte order for the entire pipe, losing just 1 packet out of 48 forces the operating system to freeze EVERY file sitting behind that gap—even files whose packets arrived 100% intact!",
        badge: "Head-of-line blocking: 1 lost packet stalls 6 of 6 files to 400 ms."
      },
      {
        id: "h3",
        label: "4. QUIC / HTTP/3",
        title: "Google, Cloudflare & browsers rebuilt web transport on UDP so each file has its own lane",
        body: "Instead of rewriting TCP inside billions of old Wi-Fi routers, engineers built QUIC on top of UDP (raw independent packets with no forced cross-file waiting line). Now a lost packet in image #3 pauses only image #3, while HTML, CSS, and scripts finish immediately.",
        badge: "Result: 5 of 6 files finish in 100 ms, connections survive Wi-Fi -> 5G switches."
      }
    ],
    glossary: [
      {
        title: "Packet & Round Trip",
        tone: "info",
        body: "Websites travel across the internet broken into small chunks called packets (~1,500 bytes each). One round trip (RTT) is the time for a request to reach the server and its reply to return."
      },
      {
        title: "Stream & Multiplexing",
        tone: "safe",
        body: "Each file being downloaded is a numbered stream. Multiplexing means interleaving chunks from many streams over one connection so small urgent files do not wait behind huge images."
      },
      {
        title: "Head-of-Line Blocking",
        tone: "danger",
        body: "A grocery-store checkout line effect: when the person at the front forgets their wallet, everyone standing behind them freezes—even if they are holding a single bottle of water."
      },
      {
        title: "QUIC over UDP",
        tone: "safe",
        body: "UDP sends raw packets without forcing every file into one global line. QUIC adds encryption, reliability, and independent per-file lanes on top of UDP—powering HTTP/3 across modern websites."
      }
    ],
    acts: [
      {
        kicker: "Act I · Lessons 1–3",
        title: "Why Merging Streams on TCP Created a New Bottleneck",
        desc: "Compare HTTP/1.1, HTTP/2, and HTTP/3 under 2% packet loss, see why 6 connections became the HTTP/1.1 workaround, and decode HTTP/2’s 9-byte binary frame headers."
      },
      {
        kicker: "Act II · Lessons 4–5",
        title: "Header Compression & Two-Level Flow Limits",
        desc: "Break HPACK (HTTP/2 header compression) with out-of-order header blocks to see why HTTP/3 needed QPACK (out-of-order-safe header compression), and trigger a real HTTP/2 deadlock where one stalled stream starves every sibling."
      },
      {
        kicker: "Act III · Lessons 6–8",
        title: "Inside QUIC: Independent Lanes, 0-RTT & Seamless Migration",
        desc: "Watch QUIC isolate lost packets to one lane, merge transport with TLS 1.3 (encrypted handshake) for instant 0-RTT (zero-wait reconnects), and keep downloads alive when walking from Wi-Fi onto cellular."
      }
    ]
  }, lessons = [
    {
      id: "hol",
      act: "Act I · Lesson 1 of 8",
      navLabel: "1 · Head-of-Line",
      title: "Why Multiplexing One TCP Pipe Stalls Six Streams",
      subtitle: "Why putting all six webpage files onto one TCP connection turns one tiny Wi-Fi drop into a page-wide freeze.",
      teach: [
        ["Opening one web page means downloading dozens of files at once over one network link, each in small pieces, and one lost piece can freeze the whole page. You will drop one piece and see how many files it holds up."],
        ["Imagine six people walking through one narrow tunnel single-file. In ", ["strong", "HTTP/2"], ", a browser asks for six files over ", ["strong", "one shared TCP (strict single-queue delivery) connection"], " to avoid opening six separate sockets (network connections)."],
        ["TCP guarantees that bytes come out in the exact order they were sent. That sounds helpful—until packet 12 (belonging to file 2) gets dropped on noisy Wi-Fi. Even though packets 13 through 48 (carrying files 3, 4, 5, and 6) already arrived safely in your laptop’s memory, TCP refuses to hand ANY of them to the browser until packet 12 is re-sent 300 ms later."],
        ["That logjam is ", ["strong", "TCP head-of-line blocking"], ". ", ["strong", "HTTP/3 (over QUIC)"], " removes the shared line: each file gets its own independent delivery lane inside ", ["strong", "UDP (raw independent packets)"], ", so only the file with the missing packet waits."]
      ],
      worked: {
        title: "Worked Example: 6 Files, 100 ms RTT, 1 Dropped Packet",
        steps: [
          "Each of the 6 files splits into 8 packets (48 packets total) on a 100 ms round-trip link.",
          "One packet in file 2 drops (2% loss). Detecting and re-sending it takes 3 extra round trips (+300 ms recovery delay = 400 ms total).",
          "Under HTTP/2 (1 TCP pipe): files 1, 3, 4, 5, and 6 have packets queued behind the missing gap—so ALL 6 files stall until 400 ms.",
          "Under HTTP/3 (QUIC): file 2 waits until 400 ms, while files 1, 3, 4, 5, and 6 hand their bytes to the browser cleanly at 100 ms."
        ],
        result: "Switching from HTTP/2 to QUIC cuts first-file completion from 400 ms down to 100 ms under single-packet loss."
      },
      labSteps: [
        "Start on 2% loss + HTTP/2: notice all 6 bars stretch in pink to 400 ms.",
        "Click HTTP/1.1: only 1 of the 6 connections stalls to 400 ms, while 5 finish at 100 ms (at the cost of 6 sockets).",
        "Click QUIC: 1 connection, yet 5 of 6 files still finish at 100 ms!"
      ],
      codeWalkthrough: [
        { line: "const stalled = transport === 'h2' ? lost : stream.lost;", note: "In HTTP/2, ANY lost packet stalls EVERY stream; in HTTP/1.1 and QUIC, each stream stalls only on its own loss." },
        { line: "end = rtt + (stalled ? 3 * rtt : 0);", note: "Recovery adds 3 RTT (300 ms) to any stalled stream." }
      ],
      takeaway: {
        summary: "Multiplexing six streams over a single TCP byte stream eliminates extra handshakes, yet turns any single packet loss into a connection-wide stall.",
        next: "Before HTTP/2 existed, how did HTTP/1.1 handle six files—and why did browsers settle on opening six connections?"
      },
      blocks: [
        { kind: "define", term: "RTT", text: "A browser asks a server for six files. One request and its reply take 100 ms to go and return: the round trip time, written RTT." },
        { kind: "define", term: "packet", text: "Each reply is a run of small chunks, each one a packet: 8 per file, 48 for the page. Two in every hundred packets are lost, so about one of these 48 never arrives." },
        { kind: "define", term: "TCP", text: "HTTP/1.1 and HTTP/2 (web request protocol versions) send packets over TCP. TCP delivers one ordered byte list: if packet 12 is missing, 13 to 48 wait for a re-sent 12." },
        { kind: "define", term: "recovery delay", text: "Noticing the loss and getting that copy is the recovery delay: 3 RTT here, so a file with a lost packet finishes at 400 ms, not 100." },
        { kind: "predict", id: "p1", question: "HTTP/2 puts all six files on one TCP connection. One packet is lost. How many files are late?", options: ["1 of 6", "6 of 6", "3 of 6"], answer: 1, reveal: "All six. Every file has bytes behind the hole, and TCP will not release any of them until the hole is filled." },
        { kind: "sim", sim: "pageload", id: "s1", caption: "Toggle loss and transport. Bars are files; the red tick is the lost packet." },
        { kind: "define", term: "stream", text: "Each file in flight is a stream: one ordered sequence of bytes with its own number, 1 to 6 here." },
        { kind: "define", term: "multiplexing", text: "HTTP/1.1 opens 6 TCP connections and gives each stream its own. HTTP/2 instead interleaves all 6 streams on 1 connection; that sharing is multiplexing. It saves 5 connections, but it pours 6 streams into one in-order buffer." },
        { kind: "define", term: "head-of-line blocking", text: "When the first missing item holds back everything queued behind it, that is head-of-line blocking. TCP does it to bytes, so with HTTP/2 one lost packet costs the whole page 300 ms extra." },
        { kind: "define", term: "QUIC", text: "QUIC, the transport under HTTP/3 (the third version), keeps one buffer per stream. A hole in stream 3 holds only stream 3; the other five are handed to the browser as their packets land." },
        { kind: "code", caption: "The model in six lines (net-transport.js):", lines: [
          "const lost = losses > 0; // any",
          "const stalled =",
          "  transport === 'h2'",
          "    ? lost",
          "    : stream.lost; // own",
          "end = rtt + (stalled ? 3*rtt : 0);"
        ] },
        { kind: "transfer", id: "t1", question: "Held-out case: 10 files, HTTP/2, one packet lost in file 7. How many files finish at 400 ms?", options: ["1", "7", "10"], answer: 2, explain: "All 10. The count of streams does not matter; one TCP buffer means one hole blocks every stream that has bytes behind it." }
      ]
    },
    {
      id: "h1",
      act: "Act I · Lesson 2 of 8",
      navLabel: "2 · HTTP/1.1",
      title: "HTTP/1.1 Keep-Alive, Pipelining and the 6-Connection Workaround",
      subtitle: "How early web browsers traded extra connections and strict ordering rules before HTTP/2 arrived.",
      teach: [
        ["In the 1990s, HTTP/1.0 opened a brand-new TCP connection for every single image on a page. Each new socket paid a full round-trip handshake (1-RTT setup exchange) before asking for anything, turning 6 small files into 1,200 ms of waiting."],
        ["Keep-alive let browsers reuse an open socket for the next request, cutting 6 files on 1 connection down to 700 ms—yet files still had to go strictly one after another."],
        ["When engineers tried pipelining (sending all 6 requests back-to-back without waiting), HTTP/1.1 still forced replies to arrive in strict order—so one slow database query on file 2 stalled files 3 through 6! That is why browsers settled on opening 6 parallel TCP connections per site."]
      ],
      worked: {
        title: "Worked Example: 6 Files Across Three HTTP/1.1 Strategies (100 ms RTT)",
        steps: [
          "1 connection, keep-alive OFF: each of 6 files pays 100 ms setup handshake + 100 ms transfer = 200 ms × 6 = 1,200 ms.",
          "1 connection, keep-alive ON: file 1 pays 100 ms setup handshake + 100 ms transfer (200 ms); files 2..6 pay 100 ms each = 700 ms.",
          "6 connections, keep-alive ON: all 6 run in parallel! Slow file 2 finishes late, while the other 5 finish at 200 ms.",
          "With 4 files across 2 connections (keep-alive ON, no slow file): each connection pays 100 ms setup + 2 × 100 ms transfers = 300 ms."
        ],
        result: "Parallel connections hid server head-of-line stalls, at the cost of 6 separate handshakes and 6 separate sending-speed guesses."
      },
      labSteps: [
        "Start at Connections = 1, Keep-alive = on, Slow file = file 2: page takes 900 ms sequentially.",
        "Flip Keep-alive to off: watch restart bars double the total finish time past 1,200 ms.",
        "Keep Keep-alive on and switch Connections to 6: all 5 fast files finish together at 200 ms while only file 2 lags."
      ],
      codeWalkthrough: [
        { line: "const hs = keepAlive && !first ? 0 : rtt;", note: "Keep-alive skips the 1-RTT TCP setup handshake on every request after the first." },
        { line: "nextFree[conn] = end;", note: "Each connection serves only one request at a time unless pipelined." }
      ],
      takeaway: {
        summary: "HTTP/1.1 avoided application head-of-line blocking by opening 6 TCP connections per origin—wasting handshakes and fighting itself for bandwidth.",
        next: "How did HTTP/2 slice multiple files onto a single connection without getting their bytes mixed up?"
      },
      blocks: [
        { kind: "p", text: "Before HTTP/2, the browser already had a head-of-line problem, just at a different layer. Watch how three HTTP/1.1 habits trade RTTs for safety." },
        { kind: "define", term: "keep-alive", text: "Opening a TCP connection costs 1 RTT of setup messages, the handshake, before any request can be sent. With keep-alive the browser reuses the open connection for the next request, so only the first request on each connection pays that RTT." },
        { kind: "predict", id: "p2", question: "6 files, 1 connection, keep-alive off. Each file: 1 RTT handshake + 1 RTT transfer. When does the page finish?", options: ["600 ms", "1200 ms", "700 ms"], answer: 1, reveal: "1200 ms: six files, each paying 200 ms, one after another on a single connection." },
        { kind: "sim", sim: "h1", id: "s2", caption: "Change connections, keep-alive and the ordering rule. The orange file is a slow server response." },
        { kind: "define", term: "pipelining", text: "Pipelining sends all six requests on one connection without waiting for replies. HTTP/1.1 requires replies in request order, so if file 2 is slow at the server, files 3 to 6 wait behind it even though they are ready. Browsers turned pipelining off for this reason." },
        { kind: "p", text: "The workaround that stuck: open 6 connections per host. Each file gets its own in-order buffer, so a slow or lost file hurts only itself. The price is 6 handshakes, and 6 connections each guessing its own safe sending rate instead of sharing one." },
        { kind: "code", caption: "How the model schedules one connection:", lines: [
          "const start = nextFree[conn];",
          "const hs = keepAlive && !first",
          "  ? 0 : rtt;",
          "const end = start + hs + rtt;",
          "nextFree[conn] = end;"
        ] },
        { kind: "transfer", id: "t2", question: "Held-out case: 4 files, 2 connections, keep-alive on, no slow file. Page finish time?", options: ["300 ms", "400 ms", "500 ms"], answer: 0, explain: "300 ms. Each connection pays one 100 ms handshake, then serves 2 files at 100 ms each: 100 + 100 + 100." }
      ]
    },
    {
      id: "framing",
      act: "Act I · Lesson 3 of 8",
      navLabel: "3 · Binary Frames",
      title: "HTTP/2 Binary Framing and Application Multiplexing",
      subtitle: "How a 9-byte binary envelope lets HTTP/2 interleave chunks from dozens of files on one wire.",
      teach: [
        ["HTTP/1.1 sent plain text messages separated by blank lines—if two files talked on the same connection at once, their words would scramble together."],
        ["HTTP/2 solved that by wrapping every tiny chunk inside a binary envelope called a frame. Every frame starts with a compact 9-byte header stating three things: how many payload (the data bytes inside) bytes follow, what kind of frame it is (headers vs. file body) plus Flags (1-byte option bits), and which numbered stream it belongs to."],
        ["Because each chunk carries its own stream badge, the server can send 4 bytes of HTML, 4 bytes of CSS, and 4 bytes of an image in round-robin turns—and the receiver sorts them neatly back into separate files."]
      ],
      worked: {
        title: "Worked Example: Encoding a 4-Byte DATA Frame on Stream 3",
        steps: [
          "0-indexed bytes 0–2 (Length, 24 bits): payload is 4 bytes -> 00 00 04 in hexadecimal (base-16, 2 digits per byte).",
          "Byte 3 (Type): DATA = 0 -> 00 (HEADERS would be 01).",
          "Byte 4 (Flags, 1-byte option bits): no special flags -> 00.",
          "0-indexed bytes 5–8 (the last 4 bytes of the 9-byte header: R + 31-bit STREAM_ID): stream 3 -> 00 00 00 03. Total frame = 9 header bytes + 4 payload bytes = 13 bytes."
        ],
        result: "First 3 bytes always tell the receiver how far ahead to slice before reading the next frame."
      },
      labSteps: [
        "Leave Chunk size at 4 bytes and tap frame 1 (s1) to inspect its 9-byte hexadecimal (base-16, 2 digits per byte) header.",
        "Tap frame 2 (s3) and notice 0-indexed bytes 0–2 give payload length while 0-indexed bytes 5–8 switch to 00 00 00 03.",
        "Change Chunk size to 2 bytes vs. 8 bytes to see smaller chunks interleave more fairly at the cost of extra 9-byte headers."
      ],
      codeWalkthrough: [
        { line: "length   : 3 bytes (payload size)", note: "Up to 16 MB payload; lets the parser jump cleanly from frame to frame." },
        { line: "R+stream : 4 bytes (31-bit id)", note: "Client streams use odd IDs (1, 3, 5); stream 0 is reserved for connection control." }
      ],
      takeaway: {
        summary: "9-byte binary frame headers let HTTP/2 multiplex streams at the application layer—yet TCP underneath still treats all frames as one sequential byte stream.",
        next: "What happens to header compression when frames from different streams can arrive out of order under QUIC?"
      },
      blocks: [
        { kind: "define", term: "frame", text: "HTTP/2 cuts every message into frames: a 9-byte header followed by a payload. The header says how long the payload is, what kind of frame it is, and which stream it belongs to." },
        { kind: "define", term: "STREAM_ID", text: "That last field is STREAM_ID, a 31-bit number. Client-opened streams use odd numbers (1, 3, 5), server-opened use even. Stream 0 is the connection itself. The one bit in front of it, R, is reserved and always 0. Type 0 is DATA (body bytes), type 1 is HEADERS (the request or response headers)." },
        { kind: "code", caption: "Frame header layout, 9 bytes:", lines: [
          "length   : 3 bytes (payload size)",
          "type     : 1 byte  DATA=0 HEADERS=1",
          "flags    : 1 byte",
          "R+stream : 4 bytes (31-bit id)"
        ] },
        { kind: "predict", id: "p3", question: "A DATA frame carries 4 payload bytes on stream 3. What are its first 3 header bytes?", options: ["00 00 04", "00 00 03", "04 00 03"], answer: 0, reveal: "00 00 04: the first three bytes are the payload length, 4. The stream id lives in 0-indexed bytes 5 to 8, the last 4 bytes of the 9-byte header." },
        { kind: "sim", sim: "frames", id: "s3", caption: "Pick a chunk size. Frames leave in round-robin order (one frame per stream in turn); tap one to decode its header." },
        { kind: "p", text: "Because every frame names its stream, the receiver can sort an interleaved sequence back into six separate streams. That is application multiplexing: HTTP/2 does the splitting and merging itself, above TCP. The catch from Lesson 1 remains: all of these frames still ride one TCP byte list, so a hole in byte 300 stops frames for every stream behind it." },
        { kind: "transfer", id: "t3", question: "Held-out case: two streams, 1 and 3, each 12 bytes, chunk size 6. How many DATA frames go out, and which stream is frame 3?", options: ["4 frames, stream 1", "4 frames, stream 3", "2 frames, stream 3"], answer: 0, explain: "4 frames: s1, s3, s1, s3. Round-robin means frame 3 is the second piece of stream 1." }
      ]
    },
    {
      id: "hpack",
      act: "Act II · Lesson 4 of 8",
      navLabel: "4 · HPACK vs QPACK",
      title: "HPACK Tables and Why Compression Still Needs Order",
      subtitle: "Why HTTP/2’s header dictionary breaks silently or errors out when streams arrive out of order—and how QPACK fixes it.",
      teach: [
        ["Every browser request repeats bulky metadata like Cookie, User-Agent, and Host. HTTP/2 shrinks those headers with HPACK, a shared lookup dictionary that replaces repeated text with a tiny slot number."],
        ['The first 61 slots (the static table) are built into every browser and server. New custom headers like "cookie: id=7" get inserted into slot 62 (the dynamic table) the first time they are sent, so the next request sends just "#62".'],
        ["Here is the catch: if HTTP/3 delivers stream B ahead of stream A, stream B tries to read slot 62 before stream A has inserted it! That is why HTTP/3 replaced HPACK with QPACK: inserts travel on a dedicated encoder stream, and every block states its required insert count so early blocks pause instead of mis-decoding."]
      ],
      worked: {
        title: "Worked Example: Decoding Block B Before Block A",
        steps: [
          'Encoder sends Block A with literal "cookie: id=7" (inserts into dynamic slot #62), then Block B referencing #62.',
          'In-order (A, B, C): A inserts "cookie: id=7" at #62 -> B reads #62 -> succeeds!',
          "Out-of-order (B, A, C): decoder sees #62 in Block B while #62 is still empty -> hard decode ERROR.",
          'Even worse (C, B): if Block C inserted "x-trace: abc" at #62 first, Block B silently reads the WRONG header!'
        ],
        result: "QPACK tags each block with requiredInsertCount so early blocks wait safely instead of reading empty or wrong slots."
      },
      labSteps: [
        "Leave Decode order on A, B, C: all three blocks decode green with zero failed blocks.",
        "Switch Decode order to B, A, C: Block B fails immediately because index 62 does not exist yet.",
        "Switch to C, B, A: watch Block C fail and see how shifting dynamic indexes breaks out-of-order decoding."
      ],
      codeWalkthrough: [
        { line: "if (block.requiredInsertCount > insertCount)", note: "Checks whether the encoder stream has delivered all needed dictionary updates yet." },
        { line: "return { blocked: true };", note: "Holds just that stream’s header block briefly until the missing insert arrives." }
      ],
      takeaway: {
        summary: "HPACK assumes strict global ordering from TCP; QPACK decouples table updates onto an encoder stream and waits on requiredInsertCount so QUIC streams stay independent.",
        next: "Even without packet loss, can one lazy browser tab freeze every other file on the same connection?"
      },
      blocks: [
        { kind: "define", term: "HPACK", text: "Request headers repeat on every stream: the same host, the same cookie, the same user-agent. HPACK is the HTTP/2 scheme that replaces a repeated header with a small table index instead of the full text." },
        { kind: "define", term: "static table", text: 'The static table is fixed by the spec: index 2 means ":method GET", index 7 means ":scheme https". Both sides have it before the connection opens.' },
        { kind: "define", term: "dynamic table", text: `The dynamic table starts empty. When the encoder sends a header as a literal, both sides insert it at index 62 and shift older entries up. The next stream can send just "62". Sender: the encoder. Receiver: the decoder. Full text: a literal. One request's encoded headers: a header block.` },
        { kind: "predict", id: "p4", question: 'Block A sends "cookie: id=7" as a literal (inserting it). Block B sends index 62. The decoder processes B before A. What happens?', options: ["B decodes fine", "B fails: index 62 is empty", "B gets the wrong cookie"], answer: 1, reveal: "The decoder has nothing at 62 yet. Decoding B first is a hard error; and if some earlier literal had been at 62, B would silently get the wrong header." },
        { kind: "sim", sim: "hpack", id: "s4", caption: "Encode three blocks, then decode them in the order you choose." },
        { kind: "p", text: "So HPACK requires the decoder to see blocks in exactly the encoder's order. On TCP that is free, because TCP already delivers everything in order. On QUIC, stream 5's headers might land before stream 3's, so HPACK would break." },
        { kind: "define", term: "QPACK", text: "HTTP/3 uses QPACK instead. Table inserts travel on their own stream (the encoder stream), and every header block states how many inserts it needs, its required insert count. The decoder counts inserts as they arrive in order on that stream. A block that arrives early waits for that count rather than mis-decoding. Order is still needed, but only between a block and the inserts it names." },
        { kind: "code", caption: "The QPACK wait, from net-transport.js:", lines: [
          "if (block.requiredInsertCount",
          "    > insertCount) {",
          "  return { blocked: true };",
          "}",
          "return { headers };"
        ] },
        { kind: "transfer", id: "t4", question: "Held-out case: QPACK block needs insert count 3; the decoder has seen 2 inserts. Result?", options: ["Decodes with a wrong header", "Error, connection closes", "Waits for insert 3"], answer: 2, explain: "It waits. The block carries its own requirement, so the decoder knows it is early and holds it until the third insert arrives." }
      ]
    },
    {
      id: "flow",
      act: "Act II · Lesson 5 of 8",
      navLabel: "5 · Flow Control",
      title: "HTTP/2 Flow Control: Per-Stream vs Connection-Level Stalls",
      subtitle: "How two nested byte budgets prevent memory crashes—and how an empty connection window can deadlock every stream.",
      teach: [
        ['A fast server could easily flood a phone’s memory if the phone is busy decoding video or writing to disk. So HTTP/2 and QUIC use flow control: the receiver hands out byte allowances ("you may send me N more bytes") and refills them with WINDOW_UPDATE frames as data gets read.'],
        ["There are two separate allowances at once: one window for each individual stream, and one shared connection window covering all streams combined. Every DATA byte subtracts from BOTH windows."],
        ["That creates a subtle trap: if the shared connection window hits 0 because one stalled stream never drains its buffer, EVERY other stream stalls too—even when their personal stream windows still have 48 KB free!"]
      ],
      worked: {
        title: "Worked Example: 32 KB Connection Window vs. Three 20 KB Streams",
        steps: [
          "Connection window = 32 KB; each stream (1, 3, 5) has a 64 KB window and wants to send 20 KB (16 KB chunks).",
          "Round 1: Stream 1 sends 16 KB (4 KB left, stream window 48 KB, connection window 16 KB).",
          "Round 2: Stream 3 sends 16 KB (4 KB left, stream window 48 KB, connection window 0 KB!).",
          "Connection window is now 0 -> Streams 1, 3, and 5 ALL deadlock (0 of 3 finish) until a stream-0 WINDOW_UPDATE arrives."
        ],
        result: "A stream-1 WINDOW_UPDATE cannot rescue streams 3 or 5 when the shared connection window is 0."
      },
      labSteps: [
        "Start at Connection window = 32 KB, Stream window = 64 KB, WINDOW_UPDATE = none: all 3 streams deadlock red.",
        'Set WINDOW_UPDATE to "stream 1 +64 KB": notice deadlock stays TRUE because the shared connection window is still 0!',
        'Switch WINDOW_UPDATE to "stream 0 +64 KB": connection refills and all three streams turn blue and finish cleanly.'
      ],
      codeWalkthrough: [
        { line: "const n = Math.min(left, win[id], conn, chunk);", note: "Every send is capped by the smallest of remaining bytes, stream window, connection window, and chunk." },
        { line: "win[id] -= n; conn -= n;", note: "Spends bytes from both budgets simultaneously." }
      ],
      takeaway: {
        summary: "Both HTTP/2 and QUIC enforce stream and connection flow-control windows; exhausting the shared connection window stalls every stream regardless of packet loss.",
        next: "Now let’s open the hood of QUIC itself: how does UDP keep streams isolated and hide packet numbers from middleboxes?"
      },
      blocks: [
        { kind: "define", term: "flow control", text: 'A receiver has limited buffer space. With flow control it can say "you may send me N more bytes". HTTP/2 keeps two such limits: one window per stream, and one window for the whole connection. Every DATA byte spends from both.' },
        { kind: "define", term: "WINDOW_UPDATE", text: "When the receiver has read some bytes and freed space, it sends a WINDOW_UPDATE frame with an increment. On stream 0 it grows the connection window; on stream N it grows that stream's window." },
        { kind: "predict", id: "p5", question: "Connection window 32 KB, each stream window 64 KB, 3 streams want 20 KB each. No updates arrive. How many streams finish?", options: ["3", "1", "0"], answer: 2, reveal: "None. The sender interleaves 16 KB chunks: stream 1 gets 16 KB, stream 3 gets 16 KB, and the connection window is at 0. All three streams still have bytes left while their own windows show 48 KB or more free." },
        { kind: "sim", sim: "flow", id: "s5", caption: "Set the windows and watch which limit hits zero first." },
        { kind: "p", text: "The connection window is a second head-of-line effect, this time by design: a slow consumer of stream 1 who never reads can keep the connection window at 0 and starve streams 3 and 5 forever. QUIC keeps the same two kinds of limit, per stream and per connection, so this stall survives the move to HTTP/3; what QUIC removes is the loss stall, not this one. A sender that stops and a receiver that never updates is a deadlock; the model reports it when no bytes can move and no updates remain." },
        { kind: "code", caption: "One send step, both windows charged:", lines: [
          "const n = Math.min(left, win[id],",
          "                   conn, chunk);",
          "left -= n; win[id] -= n;",
          "conn -= n;"
        ] },
        { kind: "transfer", id: "t5", question: "Held-out case: connection window 100 KB, stream windows 10 KB, 2 streams want 30 KB each, no updates. Which limit stalls them?", options: ["Connection window", "Stream windows", "Neither; both finish"], answer: 1, explain: "Stream windows. Each stream sends 10 KB and stops with 20 KB left; the connection window still has 80 KB." }
      ]
    },
    {
      id: "quic",
      act: "Act III · Lesson 6 of 8",
      navLabel: "6 · QUIC Streams",
      title: "QUIC Over UDP: Independent Stream Buffers and Hidden Packet Numbers",
      subtitle: "How QUIC turns raw unordered UDP packets into isolated stream lanes with tamper-proof headers.",
      teach: [
        ["Why couldn’t engineers simply upgrade TCP directly? Because hundreds of millions of home routers, corporate firewalls, and cell-tower boxes inspect TCP headers and silently drop any packet whose TCP options look unfamiliar."],
        ["So QUIC runs inside standard UDP packets—which firewalls already pass—and moves reliability, ordering, and encryption right into user-space browser/server code. Inside QUIC, each stream keeps its own separate reorder buffer."],
        ["QUIC also encrypts almost the entire header (using a fast XOR mask for header protection) and never reuses packet numbers on retransmission—preventing middleboxes from snooping on loss patterns or ossifying the protocol again."]
      ],
      worked: {
        title: "Worked Example: 12 Packets Across Streams 1, 2, 3 When Packet 5 Drops",
        steps: [
          "Packets 1..12 cycle through streams: 1->s1, 2->s2, 3->s3, 4->s1, 5->s2 (LOST), 6->s3, ..., 12->s3.",
          "Under TCP (one global buffer): bytes after packet 4 cannot pass! Streams 1, 2, and 3 ALL freeze at packet 4.",
          "Under QUIC (3 independent buffers): Stream 1 reads all 400 B at 100 ms; Stream 3 reads all 400 B at 100 ms.",
          "Only Stream 2 pauses at 100 B (packet 2) waiting until 400 ms for packet 5’s replacement (sent with a fresh packet number)."
        ],
        result: "Streams 1 and 3 finish 300 ms sooner under QUIC; only Stream 2 pays recovery delay."
      },
      labSteps: [
        "With packet 5·s2 marked lost (red), compare the TCP vs. QUIC table: 3 streams wait on TCP vs. only 1 on QUIC.",
        "Click packet 2·s2 to lose a second packet on Stream 2: Streams 1 and 3 STILL stay green at 100 ms!",
        "Now click packet 4·s1 to drop a packet on Stream 1 too: watch Stream 1 turn red as its own lane stalls."
      ],
      codeWalkthrough: [
        { line: "wire = (pn ^ mask) & 0xffff;", note: "XORs the packet number with a mask built from encrypted payload bytes so routers cannot track packet sequence." },
        { line: "pn = (wire ^ mask) & 0xffff;", note: "The endpoint holding the key computes the same mask and XORs again to recover pn." }
      ],
      takeaway: {
        summary: "Running over UDP lets QUIC isolate packet loss per stream and encrypt packet numbers against middlebox interference.",
        next: "Beyond eliminating loss stalls, how does QUIC cut connection startup latency in half (and even down to 0-RTT)?"
      },
      blocks: [
        { kind: "define", term: "UDP", text: "QUIC runs on UDP, the transport that sends packets with no ordering and no re-sending. That sounds worse, but it means QUIC can decide for itself what to wait for." },
        { kind: "p", text: "QUIC puts stream frames inside UDP packets and keeps one reorder buffer per stream. A lost packet creates a hole only in the streams that packet carried." },
        { kind: "predict", id: "p6", question: "12 packets carry streams 1, 2, 3 in rotation. Packet 5 (stream 2) is lost. Under QUIC, how many streams are fully readable at 100 ms?", options: ["0", "2", "3"], answer: 1, reveal: "Streams 1 and 3 read fully. Stream 2 waits for packet 5. Under TCP the answer would be 0: packets 6 to 12 all sit behind the hole." },
        { kind: "sim", sim: "quicbuf", id: "s6", caption: "Tap a packet to lose it. Compare what each stream can read under TCP and QUIC." },
        { kind: "define", term: "packet number", text: "Every QUIC packet carries a packet number that only ever increases, even for re-sent data. A re-sent copy gets a new number, so the receiver never confuses the two copies the way TCP can." },
        { kind: "define", term: "header protection", text: "That number is also hidden: header protection XORs the packet number with a mask (flips the bits where a secret pattern has 1s; doing it twice gives the original back), a pattern derived from the packet's own encrypted bytes, so a middlebox (a router or firewall between the two ends) cannot read, count or rewrite it. Only the endpoint with the key can undo the mask." },
        { kind: "code", caption: "Protect and unprotect are the same XOR:", lines: [
          "wire = (pn ^ mask) & 0xffff;",
          "pn   = (wire ^ mask) & 0xffff;"
        ] },
        { kind: "transfer", id: "t6", question: "Held-out case: packets alternate stream 1, stream 2. Packets 3 and 4 are lost. Readable streams at 100 ms?", options: ["Both", "Stream 1 only", "Neither"], answer: 2, explain: "Neither. Packet 3 carried stream 1 and packet 4 carried stream 2, so each stream has its own hole. QUIC only helps when the lost packet misses a stream." }
      ]
    },
    {
      id: "handshake",
      act: "Act III · Lesson 7 of 8",
      navLabel: "7 · 0-RTT & TLS 1.3",
      title: "0-RTT and 1-RTT Handshakes: Merging Transport with TLS 1.3",
      subtitle: "How QUIC cuts connection setup from 2 round trips to 1 (or 0 for repeat visits)—and why 0-RTT blocks unsafe POSTs.",
      teach: [
        ["Opening a secure HTTPS page over TCP requires two separate handshakes back-to-back: first 1 RTT for TCP (SYN / SYN-ACK), then 1 RTT for TLS 1.3 encryption keys—so your browser waits 200 ms before even asking for the webpage!"],
        ["QUIC merges transport setup and TLS 1.3 into one single exchange: a brand-new connection finishes key setup in 1 RTT (100 ms saved immediately)."],
        ["On repeat visits, 0-RTT lets your phone encrypt the first GET request using a cached session key right inside packet #1 (0 ms wait!). Because an attacker on public Wi-Fi could record and replay that first packet twice, servers accept 0-RTT only for safe, read-only (idempotent) methods like GET or HEAD—never POST payments!"]
      ],
      worked: {
        title: "Worked Example: Handshake Delay & 0-RTT Replay Safety",
        steps: [
          "Fresh TCP + TLS 1.3 (100 ms RTT): 1 RTT (TCP) + 1 RTT (TLS) = 200 ms before the GET leaves.",
          "Fresh QUIC: transport + TLS 1.3 run together = 100 ms (1 RTT).",
          "Resumed QUIC with saved key: GET request rides inside the very first packet = 0 ms wait (200 ms faster than fresh TCP+TLS!).",
          "Try sending a POST /pay at 0-RTT: guard rejects it (retryAfter1Rtt = true) so replaying that packet 50 times causes 0 duplicate charges."
        ],
        result: "QUIC saves 1 full RTT on every new visit and 2 full RTTs on resumed visits, while guarding non-idempotent requests."
      },
      labSteps: [
        "Start on TCP + TLS 1.3, Saved key = no: count 4 ladder arrows (2 RTT = 200 ms before GET leaves).",
        "Switch Stack to QUIC and Saved key to yes: request leaves immediately at 0 ms!",
        "Change Request from GET to POST while on 0-RTT: watch serverAccepts flip red to false to prevent replay damage."
      ],
      codeWalkthrough: [
        { line: "if (SAFE.has(req.method)) return ok;", note: "Allows GET, HEAD, and OPTIONS in 0-RTT because repeating read-only requests causes zero side effects." },
        { line: "return { accepted: false, retryAfter1Rtt: true };", note: "Forces POST/DELETE to wait 1 RTT for fresh replay-proof keys." }
      ],
      takeaway: {
        summary: "Fusing transport and TLS 1.3 cuts fresh handshakes to 1 RTT and enables 0-RTT for safe read-only requests on repeat connections.",
        next: "What happens when you walk out the front door and your phone switches from home Wi-Fi onto 5G mid-download?"
      },
      blocks: [
        { kind: "define", term: "TLS 1.3", text: "TLS 1.3 is the encryption handshake behind HTTPS: client hello (the client's first message) out, server key back, and after 1 RTT both sides can encrypt." },
        { kind: "define", term: "1-RTT", text: "On TCP the two handshakes run one after another: 1 RTT for TCP, then 1 RTT for TLS, so the first request leaves after 2 RTT. QUIC folds the transport handshake into the TLS one, so a fresh connection is ready after a single round trip. That is the 1-RTT handshake." },
        { kind: "define", term: "0-RTT", text: "If the client has talked to this server before, it still holds a key from last time. 0-RTT lets it encrypt the first request with that old key and send it in the very first packet, before any reply." },
        { kind: "predict", id: "p7", question: "Fresh TCP+TLS 1.3 vs resumed QUIC (the client has a saved key from an earlier visit), 100 ms RTT. How much sooner does the resumed QUIC request leave?", options: ["100 ms", "200 ms", "300 ms"], answer: 1, reveal: "200 ms. TCP+TLS: 2 RTT = 200 ms. Resumed QUIC: 0 RTT. Resumed TCP+TLS would still pay 1 RTT for TCP." },
        { kind: "sim", sim: "handshake", id: "s7", caption: "Pick a stack and whether the client has a saved key. Then try sending different requests as 0-RTT." },
        { kind: "define", term: "replay", text: "The old key has a cost. Anyone who captured that first packet can send it again later, and the server would decrypt it fine. That second delivery is a replay." },
        { kind: "define", term: "idempotent", text: "A replay is harmless only when repeating the request changes nothing: a GET of a page is idempotent. A POST that transfers money is not. So the server accepts 0-RTT only for safe methods (read-only ones: GET, HEAD, which is GET without the body, and OPTIONS) and tells the client to re-send anything else after the 1-RTT keys exist." },
        { kind: "code", caption: "The guard in net-transport.js:", lines: [
          "if (!req.zeroRtt) return ok;",
          "if (SAFE.has(req.method))",
          "  return ok;",
          "return { accepted: false,",
          "         retryAfter1Rtt: true };"
        ] },
        { kind: "transfer", id: "t7", question: "Held-out case: a captured 0-RTT HEAD request is replayed 50 times. How many side effects?", options: ["50", "1", "0"], answer: 2, explain: "Zero. HEAD is a safe method; serving it fifty times changes nothing on the server. That is why the guard lets it through." }
      ]
    },
    {
      id: "migration",
      act: "Act III · Lesson 8 of 8",
      navLabel: "8 · Wi-Fi to Cell",
      title: "Connection Migration and the Wi-Fi to Cell Capstone",
      subtitle: "Why TCP drops dead when your phone leaves Wi-Fi—and how QUIC’s Connection ID keeps streams alive.",
      teach: [
        ["Every TCP socket is glued to its four-tuple: your IP address, your port, the server IP, and the server port. The instant you step out the door and your phone switches from Wi-Fi to 5G cellular, your IP address changes—killing every open TCP connection immediately."],
        ["QUIC replaces IP-address identity with an explicit connection ID stamped inside each packet header. Even when your phone’s IP changes mid-stream, the server recognizes the same connection ID and keeps your encryption keys and streams alive!"],
        ["To stop spoofers from redirecting someone else’s traffic, the server simply bounces one 1-RTT path-validation challenge back to the new IP before resuming full speed."]
      ],
      worked: {
        title: "Worked Example: Wi-Fi -> Cell Switch at 50 ms (2% Loss, 100 ms RTT)",
        steps: [
          "At t = 50 ms, your phone loses Wi-Fi and switches to a cellular IP address.",
          "HTTP/1.1 & HTTP/2 (TCP): all connections reset! Both must wait to notice, redo 2 RTT of handshakes (200 ms), and restart every download -> HTTP/2 finishes at 650 ms.",
          'HTTP/3 (QUIC): keeps the exact same connection ID ("c0ffee"), runs a 100 ms path validation, and continues without restarting -> finishes first at 500 ms.',
          "With 0% loss on a network switch: 100 ms transfer + 100 ms path validation = 200 ms total."
        ],
        result: "Connection migration eliminates socket resets and redundant 2-RTT handshakes whenever mobile devices change networks."
      },
      labSteps: [
        "Start at Loss = 2%, Switch at = 50 ms: notice grey restart bars on HTTP/1.1 and HTTP/2 while HTTP/3 continues straight through.",
        "Compare h3PageComplete (500 ms) vs. h2PageComplete (650 ms) in the readout.",
        "Flip Loss to 0% to see clean migration finish in 200 ms (transfer + 1-RTT validation) vs. 350+ ms on TCP."
      ],
      codeWalkthrough: [
        { line: "if (transport === 'h3') return { survives: true, delayMs: rtt };", note: "QUIC preserves streams via connection ID and pays only 1 RTT for path validation." },
        { line: "return { survives: false, restarted: inFlight };", note: "TCP sockets die on IP change, forcing every in-flight file to restart after a fresh 2-RTT handshake." }
      ],
      takeaway: {
        summary: "QUIC pairs per-stream UDP multiplexing, QPACK headers, hidden packet numbers, 0-RTT/1-RTT handshakes, and connection IDs into one modern web transport.",
        next: "You can inspect net-transport.js or run all 35 automated tests locally with node --test tests/http2-quic.test.mjs."
      },
      blocks: [
        { kind: "define", term: "four-tuple", text: "TCP names a connection by its four-tuple: your IP and port, the server IP and port. Leave Wi-Fi range and your phone gets a new IP on cellular, so the TCP connection is simply gone." },
        { kind: "define", term: "connection ID", text: "QUIC names a connection by a connection ID chosen by the endpoints and carried in every packet. Your IP can change; the ID does not." },
        { kind: "define", term: "connection migration", text: "This is connection migration: QUIC continuing the same connection, same streams, same keys, from the new address. No new handshake, no restarted downloads." },
        { kind: "define", term: "path validation", text: "The server first sends a random challenge to the new address and waits for it to come back. That path validation costs 1 RTT and stops an attacker redirecting your traffic with a forged source address." },
        { kind: "predict", id: "p8", question: "6 files in flight, 2% loss, the phone switches to cell at 50 ms. Which transport finishes the page first?", options: ["HTTP/1.1", "HTTP/2", "HTTP/3 over QUIC"], answer: 2, reveal: "HTTP/3. Its streams continue after a 100 ms validation. Both TCP stacks reset at 50 ms, redo 2 RTT of handshakes (1 TCP + 1 TLS), and start every file again." },
        { kind: "sim", sim: "capstone", id: "s8", caption: "The capstone: set loss and the switch time, compare all three." },
        { kind: "p", text: "Put the eight lessons together. Multiplexing on one TCP connection saved handshakes but created transport head-of-line blocking; QUIC keeps the multiplexing and removes the shared buffer, hides its packet numbers, merges its handshake with TLS 1.3, and survives an address change. HPACK became QPACK and the 6-connection trick became unnecessary." },
        { kind: "code", caption: "The migration decision in the model:", lines: [
          "if (samePath) return survive;",
          "if (transport === 'h3')",
          "  return { survives: true,",
          "           delayMs: rtt };",
          "return { survives: false,",
          "         restarted: inFlight };"
        ] },
        { kind: "transfer", id: "t8", question: "Held-out case: QUIC connection, phone moves between two Wi-Fi networks, 0% loss, 6 files, RTT 100 ms. Page finish time?", options: ["100 ms", "200 ms", "400 ms"], answer: 1, explain: "200 ms: 100 ms for the transfer plus 100 ms of path validation. No loss, so no stall; no new handshake, so no restart." }
      ]
    }
  ];

  // net-transport.js
  function makeRng(seed = 1) {
    let s = seed >>> 0 || 1;
    return () => (s ^= s << 13, s >>>= 0, s ^= s >>> 17, s ^= s << 5, s >>>= 0, s / 4294967296);
  }
  function lossCount(lossPct, assets = 6) {
    if (lossPct <= 0) return 0;
    let total = assets * 8;
    return Math.max(1, Math.round(total * lossPct / 100));
  }
  function pickLostStreams(count, assets, seed = 1) {
    let rng = makeRng(seed), lost = /* @__PURE__ */ new Set();
    for (; lost.size < Math.min(count, assets); )
      lost.add(Math.floor(rng() * assets));
    return [...lost].sort((a, b) => a - b);
  }
  function simulatePageLoad(opts = {}) {
    let {
      transport = "h2",
      lossPct = 0,
      rttMs = 100,
      assets = 6,
      connections = transport === "h1" ? 6 : 1,
      seed = 1
    } = opts, losses = lossCount(lossPct, assets), lostStreams = pickLostStreams(losses, assets, seed), recovery = 3 * rttMs, streams = [];
    if (transport === "h1") {
      let nextFree = new Array(connections).fill(0);
      for (let i = 0; i < assets; i++) {
        let conn = i % connections, start = nextFree[conn], lost = lostStreams.includes(i), end = start + rttMs + (lost ? recovery : 0);
        nextFree[conn] = end, streams.push({ id: i + 1, conn: conn + 1, start, end, lost, stalled: lost });
      }
    } else {
      let anyLoss = lostStreams.length > 0;
      for (let i = 0; i < assets; i++) {
        let lost = lostStreams.includes(i), stalled = transport === "h2" ? anyLoss : lost;
        streams.push({
          id: i + 1,
          conn: 1,
          start: 0,
          end: rttMs + (stalled ? recovery : 0),
          lost,
          stalled
        });
      }
    }
    let pageComplete = Math.max(...streams.map((s) => s.end)), stalledCount = streams.filter((s) => s.stalled).length;
    return {
      transport,
      lossPct,
      rttMs,
      assets,
      connections,
      losses,
      lostStreams: lostStreams.map((i) => i + 1),
      streams,
      pageComplete,
      stalledCount,
      firstAssetDone: Math.min(...streams.map((s) => s.end))
    };
  }
  function h1Timeline(opts = {}) {
    let {
      assets = 6,
      connections = 1,
      keepAlive = !0,
      pipelining = !1,
      rttMs = 100,
      slowIndex = -1,
      slowExtraMs = 300
    } = opts, streams = [];
    if (pipelining) {
      let ready = 0;
      for (let i = 0; i < assets; i++) {
        let serverDone = rttMs + (i === slowIndex ? slowExtraMs : 0);
        ready = Math.max(ready, serverDone), streams.push({ id: i + 1, conn: 1, start: 0, end: ready, held: ready > serverDone });
      }
    } else {
      let nextFree = new Array(connections).fill(0);
      for (let i = 0; i < assets; i++) {
        let conn = i % connections, start = nextFree[conn], firstOnConn = start === 0 && i < connections, handshake = !keepAlive || firstOnConn ? rttMs : 0, extra = i === slowIndex ? slowExtraMs : 0, end = start + handshake + rttMs + extra;
        nextFree[conn] = end, streams.push({ id: i + 1, conn: conn + 1, start, end, handshake, held: !1 });
      }
    }
    return { streams, pageComplete: Math.max(...streams.map((s) => s.end)) };
  }
  var FRAME_TYPES = { DATA: 0, HEADERS: 1, WINDOW_UPDATE: 8 }, TYPE_NAMES = Object.fromEntries(Object.entries(FRAME_TYPES).map(([k, v]) => [v, k]));
  function encodeFrame({ type, streamId, payload = [], flags = 0 }) {
    if (streamId < 0 || streamId > 2147483647) throw new RangeError("stream id");
    let len = payload.length;
    if (len > 16777215) throw new RangeError("payload too long");
    return [
      len >> 16 & 255,
      len >> 8 & 255,
      len & 255,
      type & 255,
      flags & 255,
      streamId >>> 24 & 127,
      streamId >> 16 & 255,
      streamId >> 8 & 255,
      streamId & 255,
      ...payload
    ];
  }
  function interleave(streams, chunk = 4) {
    let cursors = streams.map(() => 0), frames = [], progress = !0;
    for (; progress; )
      progress = !1, streams.forEach((s, k) => {
        if (cursors[k] >= s.bytes.length) return;
        let payload = s.bytes.slice(cursors[k], cursors[k] + chunk);
        cursors[k] += chunk, frames.push({ type: FRAME_TYPES.DATA, streamId: s.id, payload }), progress = !0;
      });
    return frames;
  }
  function reassemble(frames) {
    let out = {};
    for (let f of frames)
      f.type === FRAME_TYPES.DATA && (out[f.streamId] = (out[f.streamId] || []).concat([...f.payload]));
    return out;
  }
  var HPACK_STATIC = [
    null,
    [":authority", ""],
    [":method", "GET"],
    [":method", "POST"],
    [":path", "/"],
    [":path", "/index.html"],
    [":scheme", "http"],
    [":scheme", "https"],
    [":status", "200"]
  ];
  function makeHpackTable() {
    return { dynamic: [] };
  }
  function staticIndex(name, value) {
    for (let i = 1; i < HPACK_STATIC.length; i++) {
      let [n, v] = HPACK_STATIC[i];
      if (n === name && v === value) return i;
    }
    return 0;
  }
  function hpackEncode(headers, table) {
    let ops = [];
    for (let [name, value] of headers) {
      let si = staticIndex(name, value);
      if (si) {
        ops.push({ kind: "indexed", index: si });
        continue;
      }
      let di = table.dynamic.findIndex(([n, v]) => n === name && v === value);
      if (di >= 0) {
        ops.push({ kind: "indexed", index: 62 + di });
        continue;
      }
      ops.push({ kind: "literal-indexed", name, value }), table.dynamic.unshift([name, value]);
    }
    return ops;
  }
  function hpackDecode(ops, table) {
    let headers = [];
    for (let op of ops) {
      if (op.kind === "indexed") {
        let entry;
        if (op.index < 62 ? entry = HPACK_STATIC[op.index] : entry = table.dynamic[op.index - 62], !entry) throw new Error(`HPACK index ${op.index} not in table`);
        headers.push([...entry]);
        continue;
      }
      headers.push([op.name, op.value]), table.dynamic.unshift([op.name, op.value]);
    }
    return headers;
  }
  function hpackDecodeSequence(blocks, order) {
    let table = makeHpackTable(), results = [];
    for (let i of order)
      try {
        results.push({ block: i, ok: !0, headers: hpackDecode(blocks[i], table) });
      } catch (e) {
        results.push({ block: i, ok: !1, error: e.message });
      }
    return results;
  }
  function flowControl(opts = {}) {
    let {
      connectionWindow = 65535,
      streamWindow = 65535,
      streams = [],
      updates = [],
      chunk = 16384,
      maxRounds = 64
    } = opts, conn = connectionWindow, win = Object.fromEntries(streams.map((s) => [s.id, streamWindow])), left = Object.fromEntries(streams.map((s) => [s.id, s.bytes])), sent = Object.fromEntries(streams.map((s) => [s.id, 0])), log = [], pending = [...updates];
    for (let round = 0; round < maxRounds; round++) {
      let moved = !1;
      for (let s of streams) {
        let n = Math.min(left[s.id], win[s.id], conn, chunk);
        n <= 0 || (left[s.id] -= n, win[s.id] -= n, conn -= n, sent[s.id] += n, moved = !0, log.push({ round, streamId: s.id, bytes: n, conn }));
      }
      let remaining = streams.filter((s) => left[s.id] > 0);
      if (remaining.length === 0)
        return { done: !0, deadlock: !1, sent, log, rounds: round + 1, stalled: [] };
      if (!moved) {
        let u = pending.shift();
        if (!u) {
          let stalled = remaining.map((s) => ({
            id: s.id,
            left: left[s.id],
            reason: conn <= 0 ? "connection window 0" : "stream window 0"
          }));
          return { done: !1, deadlock: !0, sent, log, rounds: round + 1, stalled };
        }
        u.streamId == null ? conn += u.increment : win[u.streamId] = (win[u.streamId] || 0) + u.increment, log.push({ round, update: u });
      }
    }
    return { done: !1, deadlock: !1, sent, log, rounds: maxRounds, stalled: [] };
  }
  function quicDeliver(packets, lost = /* @__PURE__ */ new Set(), rttMs = 100) {
    let perStream = {};
    for (let p of packets) {
      let s = perStream[p.streamId] || (perStream[p.streamId] = { readable: 0, waiting: 0, done: rttMs });
      lost.has(p.pn) ? (s.waiting += p.bytes.length, s.done = rttMs + 3 * rttMs, s.hole = !0) : s.hole ? s.waiting += p.bytes.length : s.readable += p.bytes.length;
    }
    return perStream;
  }
  function tcpDeliver(packets, lost = /* @__PURE__ */ new Set(), rttMs = 100) {
    let hole = !1, perStream = {};
    for (let p of packets) {
      let s = perStream[p.streamId] || (perStream[p.streamId] = { readable: 0, waiting: 0, done: rttMs });
      lost.has(p.pn) && (hole = !0), hole ? (s.waiting += p.bytes.length, s.done = rttMs + 3 * rttMs) : s.readable += p.bytes.length;
    }
    return perStream;
  }
  function protectPacketNumber(pn, mask) {
    return (pn ^ mask) & 65535;
  }
  function handshakeRtts({ stack, resumed = !1 }) {
    if (stack === "tcp+tls13") return resumed ? 1 : 2;
    if (stack === "quic") return resumed ? 0 : 1;
    throw new Error("unknown stack");
  }
  var SAFE_METHODS = /* @__PURE__ */ new Set(["GET", "HEAD", "OPTIONS"]);
  function zeroRttGuard(request) {
    return request.zeroRtt ? SAFE_METHODS.has(request.method) ? { accepted: !0, reason: `${request.method} is safe to repeat` } : { accepted: !1, reason: `${request.method} rejected in 0-RTT: replay would repeat it`, retryAfter1Rtt: !0 } : { accepted: !0, reason: "1-RTT data: fresh keys" };
  }
  function migrate({ transport, from, to, connectionId = "c0ffee", rttMs = 100, inFlight = 6 }) {
    return from.ip === to.ip && from.port === to.port ? { survives: !0, restarted: 0, delayMs: 0, connectionId } : transport === "h3" ? { survives: !0, restarted: 0, delayMs: rttMs, connectionId, pathValidation: !0 } : {
      survives: !1,
      restarted: inFlight,
      delayMs: 2 * rttMs,
      // TCP + TLS 1.3 again
      connectionId: null,
      reset: !0
    };
  }
  function capstone({ lossPct = 2, rttMs = 100, assets = 6, switchAtMs = 50, seed = 1 } = {}) {
    let out = {};
    for (let transport of ["h1", "h2", "h3"]) {
      let base = simulatePageLoad({ transport, lossPct, rttMs, assets, seed }), mig = migrate({ transport, from: { ip: "wifi", port: 1 }, to: { ip: "cell", port: 2 }, rttMs }), streams;
      mig.survives ? streams = base.streams.map((s) => ({ ...s, end: s.end + mig.delayMs })) : streams = base.streams.map((s) => ({ ...s, start: switchAtMs + mig.delayMs, end: switchAtMs + mig.delayMs + s.end, restarted: !0 })), out[transport] = { ...base, migration: mig, streams, pageComplete: Math.max(...streams.map((s) => s.end)) };
    }
    return out;
  }

  // 3d-stage.js
  var TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
  function mat4Multiply(a, b) {
    let o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function mat4Perspective(fov, aspect, near, far) {
    let f = 1 / Math.tan(fov / 2), nf = 1 / (near - far), o = new Float32Array(16);
    return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
  }
  function mat4LookAt(eye, target) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2], zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl, zy /= zl, zz /= zl;
    let xx = zz, xz = -zx, xl = Math.hypot(xx, xz) || 1;
    xx /= xl, xz /= xl;
    let yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx, o = new Float32Array(16);
    return o[0] = xx, o[4] = 0, o[8] = xz, o[12] = -(xx * eye[0] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
  }
  function mat4TRS(pos, rot, scale) {
    let [rx, ry, rz] = rot, [sx, sy, sz] = scale, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
    return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = pos[0], o[13] = pos[1], o[14] = pos[2], o[15] = 1, o;
  }
  function project(vp, p, w, h) {
    let x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (pw <= 0.05) return { sx: 0, sy: 0, d: pw, visible: !1 };
    let nx = x / pw, ny = y / pw;
    return { sx: (nx * 0.5 + 0.5) * w, sy: (0.5 - ny * 0.5) * h, d: pw, visible: Math.abs(nx) <= 1.3 && Math.abs(ny) <= 1.3 };
  }
  function buildBox() {
    let faces = [
      [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
      [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
      [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
      [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
      [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
      [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
    ], v = [];
    for (let [n, a, b, c, d] of faces) for (let p of [a, b, c, a, c, d]) v.push(...p, ...n);
    return new Float32Array(v);
  }
  function buildSphere(lat = 12, lon = 18) {
    let pts = [], v = [], s = lon + 1;
    for (let i = 0; i <= lat; i++) {
      let t = i * Math.PI / lat;
      for (let j = 0; j <= lon; j++) {
        let p = j * TAU / lon, x = Math.cos(p) * Math.sin(t), y = Math.cos(t), z = Math.sin(p) * Math.sin(t);
        pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
      }
    }
    for (let i = 0; i < lat; i++)
      for (let j = 0; j < lon; j++) {
        let a = pts[i * s + j], b = pts[(i + 1) * s + j], c = pts[(i + 1) * s + j + 1], d = pts[i * s + j + 1];
        v.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    return new Float32Array(v);
  }
  function buildCyl(segs = 20) {
    let v = [];
    for (let i = 0; i < segs; i++) {
      let a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
      v.push(
        x0 / 2,
        -0.5,
        z0 / 2,
        x0,
        0,
        z0,
        x1 / 2,
        -0.5,
        z1 / 2,
        x1,
        0,
        z1,
        x1 / 2,
        0.5,
        z1 / 2,
        x1,
        0,
        z1,
        x0 / 2,
        -0.5,
        z0 / 2,
        x0,
        0,
        z0,
        x1 / 2,
        0.5,
        z1 / 2,
        x1,
        0,
        z1,
        x0 / 2,
        0.5,
        z0 / 2,
        x0,
        0,
        z0,
        0,
        0.5,
        0,
        0,
        1,
        0,
        x0 / 2,
        0.5,
        z0 / 2,
        0,
        1,
        0,
        x1 / 2,
        0.5,
        z1 / 2,
        0,
        1,
        0
      );
    }
    return new Float32Array(v);
  }
  function hull(points) {
    let p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lower = [], upper = [];
    for (let q of p) {
      for (; lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0; ) lower.pop();
      lower.push(q);
    }
    for (let i = p.length - 1; i >= 0; i--) {
      for (; upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p[i]) <= 0; ) upper.pop();
      upper.push(p[i]);
    }
    return lower.slice(0, -1).concat(upper.slice(0, -1));
  }
  var VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vN;
void main() {
  vN = mat3(uModel) * aNorm;
  gl_Position = uVP * uModel * vec4(aPos, 1.0);
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform float uGlow;
varying vec3 vN;
void main() {
  vec3 N = normalize(vN);
  float diff = max(dot(N, normalize(vec3(0.4, 0.9, 0.55))), 0.0);
  float fill = max(dot(N, normalize(vec3(-0.6, 0.3, -0.4))), 0.0) * 0.18;
  vec3 col = uColor.rgb * (0.52 + 0.42 * diff + fill) + uColor.rgb * uGlow;
  gl_FragColor = vec4(min(col, vec3(1.0)), uColor.a);
}`, PAPER = [0.98, 0.973, 0.957], hex = (c) => "#" + c.slice(0, 3).map((x) => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, "0")).join("");
  function el(tag, cls, text) {
    let n = document.createElement(tag);
    return cls && (n.className = cls), text != null && (n.textContent = text), n;
  }
  function createIvyStage(hostEl, spec) {
    let wrap = el("figure", "ivy3d-wrap"), viewport = el("div", "ivy3d-viewport"), glCanvas = el("canvas", "ivy3d-gl");
    glCanvas.tabIndex = 0, glCanvas.setAttribute("role", "img"), glCanvas.setAttribute("aria-label", spec.label + ". Drag or use arrow keys to orbit.");
    let hudCanvas = el("canvas", "ivy3d-hud");
    hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
    let bar = el("div", "ivy3d-bar"), caption = el("figcaption", "ivy3d-caption");
    caption.setAttribute("aria-live", "polite"), wrap.append(viewport, bar, caption), hostEl.append(wrap);
    let state2 = { ...spec.state }, home = { ...spec.camera, target: [...spec.camera.target] }, cam = { ...home, target: [...home.target] }, goal = { ...home, target: [...home.target] }, toggles = [], syncButtons = () => {
      for (let { key, value, btn } of toggles) btn.setAttribute("aria-pressed", String(state2[key] === value));
    }, changed = () => {
      syncButtons(), spec.onChange?.(state2);
    };
    for (let c of spec.controls || []) {
      let group = el("div", "ivy3d-group");
      group.setAttribute("role", "group"), group.setAttribute("aria-label", c.label), group.append(el("span", "ivy3d-group-label", c.label));
      for (let [value, text] of c.options) {
        let btn = el("button", "ivy3d-btn", text);
        btn.type = "button", btn.addEventListener("click", () => {
          state2 = { ...state2, [c.key]: value, stamp: performance.now() }, changed();
        }), toggles.push({ key: c.key, value, btn }), group.append(btn);
      }
      bar.append(group);
    }
    let actions = el("div", "ivy3d-group");
    for (let a of spec.actions || []) {
      let btn = el("button", "ivy3d-btn ivy3d-action", a.label);
      btn.type = "button", btn.addEventListener("click", () => {
        state2 = { ...state2, ...a.run(state2), stamp: performance.now() }, changed();
      }), actions.append(btn);
    }
    let resetBtn = el("button", "ivy3d-btn", "Reset view");
    resetBtn.type = "button", resetBtn.addEventListener("click", () => {
      goal = { ...home, target: [...home.target] };
    }), actions.append(resetBtn), bar.append(actions, el("span", "ivy3d-hint", "Drag to orbit · scroll to zoom")), syncButtons();
    let gl = glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }), ctx2d = gl ? null : glCanvas.getContext("2d"), hctx = hudCanvas.getContext("2d"), prog = null, loc = {}, meshes = {};
    if (gl) {
      let sh = (type, src) => {
        let s = gl.createShader(type);
        return gl.shaderSource(s, src), gl.compileShader(s), s;
      };
      prog = gl.createProgram(), gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog);
      for (let n of ["aPos", "aNorm"]) loc[n] = gl.getAttribLocation(prog, n);
      for (let n of ["uModel", "uVP", "uColor", "uGlow"]) loc[n] = gl.getUniformLocation(prog, n);
      let mk = (arr) => {
        let buf = gl.createBuffer();
        return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
      };
      meshes = { box: mk(buildBox()), sphere: mk(buildSphere()), cyl: mk(buildCyl()) }, gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND);
    }
    let dragging = !1, lx = 0, ly = 0, onDown = (ev) => {
      dragging = !0, lx = ev.clientX, ly = ev.clientY, glCanvas.setPointerCapture?.(ev.pointerId);
    }, onMove = (ev) => {
      dragging && (goal.yaw -= (ev.clientX - lx) * 8e-3, goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 6e-3, 0.08, 1.4), lx = ev.clientX, ly = ev.clientY);
    }, onUp = () => {
      dragging = !1;
    }, onWheel = (ev) => {
      ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, home.dist * 0.55, home.dist * 1.6);
    }, onKey = (ev) => {
      let k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[ev.key];
      k && (ev.preventDefault(), goal.yaw += k[0], goal.pitch = clamp(goal.pitch + k[1], 0.08, 1.4));
    };
    glCanvas.addEventListener("pointerdown", onDown), glCanvas.addEventListener("pointermove", onMove), glCanvas.addEventListener("pointerup", onUp), glCanvas.addEventListener("pointercancel", onUp), glCanvas.addEventListener("wheel", onWheel, { passive: !1 }), glCanvas.addEventListener("keydown", onKey);
    let still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, lastCaption = "", drawGl = (draws, vp) => {
      gl.viewport(0, 0, glCanvas.width, glCanvas.height), gl.clearColor(PAPER[0], PAPER[1], PAPER[2], 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      let pass = (items, depthWrite) => {
        gl.depthMask(depthWrite);
        for (let d of items) {
          let m = meshes[d.mesh];
          gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.alpha), gl.uniform1f(loc.uGlow, d.glow || 0), gl.drawArrays(gl.TRIANGLES, 0, m.count);
        }
      };
      pass(draws.filter((d) => d.alpha >= 0.99), !0), pass(draws.filter((d) => d.alpha < 0.99).sort((a, b) => b.depth - a.depth), !1), gl.depthMask(!0);
    }, drawFallback = (draws, vp, w, h, dpr) => {
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0), ctx2d.fillStyle = hex(PAPER), ctx2d.fillRect(0, 0, w, h);
      for (let d of draws.slice().sort((a, b) => b.depth - a.depth)) {
        let m = mat4Multiply(vp, mat4TRS(d.pos, d.rot, d.scale));
        if (ctx2d.globalAlpha = d.alpha, d.mesh === "sphere") {
          let c = project(m, [0, 0, 0], w, h), e = project(m, [0.5, 0, 0], w, h);
          if (!c.visible) continue;
          ctx2d.fillStyle = hex(d.color), ctx2d.beginPath(), ctx2d.arc(c.sx, c.sy, Math.max(2, Math.hypot(e.sx - c.sx, e.sy - c.sy)), 0, TAU), ctx2d.fill();
          continue;
        }
        let corners = [];
        for (let x of [-0.5, 0.5]) for (let y of [-0.5, 0.5]) for (let z of [-0.5, 0.5]) {
          let p = project(m, [x, y, z], w, h);
          p.d > 0.05 && corners.push([p.sx, p.sy]);
        }
        if (corners.length < 3) continue;
        let poly = hull(corners);
        ctx2d.fillStyle = hex(d.color), ctx2d.strokeStyle = hex(d.color.map((c) => c * 0.6)), ctx2d.lineWidth = 1, ctx2d.beginPath(), poly.forEach(([x, y], i) => i ? ctx2d.lineTo(x, y) : ctx2d.moveTo(x, y)), ctx2d.closePath(), ctx2d.fill(), ctx2d.stroke();
      }
      ctx2d.globalAlpha = 1;
    }, drawLabels = (labels, vp, w, h, dpr) => {
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h);
      let compact = w < 480;
      hctx.font = (compact ? "600 10px" : "600 12px") + " system-ui, -apple-system, Segoe UI, sans-serif", hctx.textBaseline = "middle";
      let padX = compact ? 6 : 8, bh = compact ? 20 : 24, gap = 6, edge = compact ? 14 : 8, items = labels.map((lb) => ({ ...lb, pt: project(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
        let bw = Math.min(w - 6 - edge, hctx.measureText(lb.text).width + padX * 2), ax = clamp(lb.pt.sx, 6, w - 6), ay = clamp(lb.pt.sy, 6, h - 6);
        return { ...lb, ax, ay, bw, x: clamp(ax - bw / 2, 6, w - bw - edge), y: clamp(ay - bh - 10, 6, h - bh - 6) };
      }).sort((a, b) => a.ay - b.ay), placed = [], hits = (r) => placed.some((p) => r.x < p.x + p.bw + gap && r.x + r.bw + gap > p.x && r.y < p.y + bh + gap && r.y + bh + gap > p.y);
      for (let it of items) {
        let cands = [[0, 0]];
        for (let s = 1; s <= 10; s++) cands.push([0, -s * (bh + gap)], [0, s * (bh + gap)], [-s * 40, 0], [s * 40, 0]);
        for (let [ox, oy] of cands) {
          let r = { x: clamp(it.x + ox, 6, w - it.bw - edge), y: clamp(it.y + oy, 6, h - bh - 6), bw: it.bw };
          if (!hits(r)) {
            it.x = r.x, it.y = r.y;
            break;
          }
        }
        placed.push(it);
      }
      for (let lb of placed) {
        let cx = clamp(lb.ax, lb.x + 4, lb.x + lb.bw - 4), cy = lb.ay < lb.y ? lb.y : lb.y + bh;
        hctx.strokeStyle = lb.color, hctx.fillStyle = lb.color, hctx.lineWidth = 1.25, Math.hypot(cx - lb.ax, cy - lb.ay) > 6 && (hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, cy), hctx.stroke(), hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = "#ffffff", hctx.beginPath(), hctx.roundRect(lb.x, lb.y, lb.bw, bh, bh / 2), hctx.fill(), hctx.stroke(), hctx.fillStyle = "#1f2328", hctx.fillText(lb.text, lb.x + padX, lb.y + bh / 2 + 0.5, lb.bw - padX * 2);
      }
      wrap.dataset.labels = String(placed.length);
    }, raf = 0, render = (now) => {
      if (raf = requestAnimationFrame(render), document.hidden) return;
      let rect = viewport.getBoundingClientRect(), w = Math.max(240, Math.round(rect.width)), h = Math.max(200, Math.round(rect.height)), dpr = Math.min(2, window.devicePixelRatio || 1);
      (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr));
      for (let k of ["yaw", "pitch", "dist"]) cam[k] = lerp(cam[k], goal[k], 0.12);
      for (let i = 0; i < 3; i++) cam.target[i] = lerp(cam.target[i], goal.target[i], 0.12);
      let cp = Math.cos(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * Math.sin(cam.pitch), cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)], fov = (w < 480 ? 50 : 40) * Math.PI / 180, vp = mat4Multiply(mat4Perspective(fov, w / h, 0.1, 80), mat4LookAt(eye, cam.target)), draws = [], labels = [], push = (mesh, pos, scale, color, o = {}) => {
        let depth = Math.hypot(pos[0] - eye[0], pos[1] - eye[1], pos[2] - eye[2]);
        draws.push({ mesh, pos, scale, rot: o.rot || [0, 0, 0], color, alpha: o.alpha ?? 1, glow: o.glow || 0, depth });
      }, api = {
        box: (pos, scale, color, o) => push("box", pos, scale, color, o),
        sphere: (pos, r, color, o) => push("sphere", pos, [r * 2, r * 2, r * 2], color, o),
        cyl: (pos, scale, color, o) => push("cyl", pos, scale, color, o),
        beam: (a, b, r, color, o = {}) => {
          let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1, rot = [Math.acos(clamp(dy / len, -1, 1)), Math.atan2(dx, dz), 0];
          push("cyl", [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r * 2, len, r * 2], color, { ...o, rot });
        },
        label: (p, text, color) => labels.push({ p, text, color }),
        caption: (text) => {
          text !== lastCaption && (lastCaption = text, caption.textContent = text);
        },
        since: (stamp) => still ? 99 : (now - (stamp || 0)) / 1e3
      };
      spec.scene(state2, still ? 2.5 : now / 1e3, api), gl && prog ? drawGl(draws, vp) : ctx2d && drawFallback(draws, vp, w, h, dpr), hctx && drawLabels(labels, vp, w, h, dpr);
    };
    return raf = requestAnimationFrame(render), wrap.dataset.renderer = gl ? "webgl" : "canvas2d", {
      update(next) {
        state2 = { ...state2, ...next }, syncButtons();
      },
      getState() {
        return { ...state2 };
      },
      destroy() {
        cancelAnimationFrame(raf), glCanvas.removeEventListener("wheel", onWheel), wrap.remove();
      }
    };
  }
  var STREAM_RGB = [
    [0.11, 0.38, 0.8],
    [0.06, 0.52, 0.42],
    [0.55, 0.3, 0.75],
    [0.8, 0.45, 0.08],
    [0.2, 0.55, 0.75],
    [0.72, 0.2, 0.45]
  ], H = { lost: 12, total: 48, x0: -4.2, gate: 2.7, x1: 4.6, v: 2.2, launch: 0.07, period: 7.5, release: 4.6, gap: 0.17 }, INK = { bad: "#b42318", ok: "#1a7a3d", ink: "#57534e", blue: "#1d4ed8" }, streamOf = (n) => (n + 1) % 6, laneZ = (s) => (s - 2.5) * 0.5;
  function packetX(n, t, held, queueIndex) {
    let free = H.x0 + H.v * (t - n * H.launch);
    if (!held) return free;
    let queuePos = H.gate - queueIndex * H.gap;
    return Math.min(free, queuePos + Math.max(0, t - H.release) * H.v);
  }
  function http2Scene(s, now, api) {
    let quic = s.proto === "h3", loss = s.loss, t = now % H.period, waiting = loss && t < H.release;
    if (api.box([0, -0.7, 0], [10, 0.1, 4.4], [0.92, 0.9, 0.86]), api.box([H.gate + 0.05, 0, 0], [0.06, 0.9, quic ? 3.2 : 0.9], [0.4, 0.4, 0.42], { alpha: 0.35 }), quic)
      for (let k = 0; k < 6; k++) api.beam([H.x0 - 0.3, 0, laneZ(k)], [H.x1, 0, laneZ(k)], 0.13, STREAM_RGB[k], { alpha: 0.16 });
    else
      api.beam([H.x0 - 0.3, 0, 0], [H.x1, 0, 0], 0.38, [0.45, 0.5, 0.58], { alpha: 0.18 });
    let queue = /* @__PURE__ */ new Map(), heldCount = 0;
    for (let n = 1; n <= H.total; n++) {
      let k = streamOf(n);
      loss && n > H.lost && (!quic || k === streamOf(H.lost)) && queue.set(n, heldCount++);
    }
    for (let n = 1; n <= H.total; n++) {
      let k = streamOf(n), z = quic ? laneZ(k) : 0;
      if (loss && n === H.lost) {
        let x2 = H.x0 + H.v * (t - n * H.launch), dropX = -0.6;
        x2 > H.x0 && x2 < dropX ? api.box([x2, 0, z], [0.13, 0.22, 0.22], STREAM_RGB[k]) : x2 >= dropX && x2 < dropX + 1.2 && api.box([dropX + (x2 - dropX) * 0.3, -(x2 - dropX) * 0.45, z], [0.13, 0.22, 0.22], [0.75, 0.15, 0.13], { alpha: 0.7 });
        let back = H.gate - H.v * (H.release - t);
        back > H.x0 && back < H.x1 && t > H.release - 3 && api.box([Math.min(back, H.x1), 0, z], [0.15, 0.26, 0.26], [0.75, 0.15, 0.13], { glow: 0.2 });
        continue;
      }
      let x = packetX(n, t, queue.has(n), queue.get(n) || 0);
      x < H.x0 || x > H.x1 || api.box([x, 0, z], [0.13, 0.22, 0.22], STREAM_RGB[k], { alpha: x > H.gate ? 0.45 : 1 });
    }
    waiting && t > 1.2 && api.box([H.gate + 0.12, 0.1, quic ? laneZ(streamOf(H.lost)) : 0], [0.1, 0.7, quic ? 0.4 : 0.85], [0.8, 0.12, 0.1], { alpha: 0.75, glow: 0.2 });
    let gateP = [H.gate, 0.45, quic ? laneZ(streamOf(H.lost)) : 0];
    api.label([H.x0, 0.35, quic ? laneZ(0) : 0], quic ? "QUIC: 6 separate UDP stream lanes" : "HTTP/2: 6 streams in 1 ordered TCP pipe", INK.blue), loss && waiting && t > 1.2 ? api.label(gateP, quic ? "Only file 2 waits for #12" : `Packet #12 lost: ${H.total - H.lost} packets held`, INK.bad) : loss && api.label(gateP, "Packet #12 re-sent: queue released", INK.ok), api.label([H.x1 - 0.9, 0.35, quic ? laneZ(5) : 0], "Delivered to the page", INK.ink);
    let cap = loss ? quic ? "QUIC, packet #12 lost: only file 2 waits for the re-send. The other 5 files keep flowing and finish at 100 ms." : "HTTP/2 over TCP, packet #12 lost: TCP hands bytes over in order, so packets 13 to 48 from every file wait behind the gap until 400 ms." : `No loss: all 48 packets of 6 files arrive in about one round trip (100 ms) over ${quic ? "QUIC" : "HTTP/2"}.`;
    api.caption(cap);
  }
  var http2Spec = (initial) => ({
    label: "Six file streams crossing one TCP pipe or six QUIC lanes, with packet 12 lost",
    camera: { yaw: 0.42, pitch: 0.55, dist: 8, target: [0.2, 0, 0] },
    state: { proto: "h2", loss: !0, ...initial },
    controls: [
      { key: "proto", label: "Transport", options: [["h2", "HTTP/2 (TCP)"], ["h3", "QUIC (HTTP/3)"]] },
      { key: "loss", label: "Network", options: [[!0, "Drop packet #12"], [!1, "0% loss"]] }
    ],
    actions: [],
    scene: http2Scene,
    onChange: initial.onChange
  });
  function mountHttp2Quic3dStage(container, initialState = {}) {
    return createIvyStage(container, http2Spec(initialState));
  }

  // <stdin>
  var activeStages = [], clearStages = () => {
    for (let s of activeStages) s.destroy();
    activeStages = [];
  }, STAGE_LESSONS = /* @__PURE__ */ new Set(["hol", "quic"]);
  function stageBlock(intro, initial = {}) {
    let host = el2("div", { class: "stage-3d" });
    return activeStages.push(mountHttp2Quic3dStage(host, initial)), el2("div", { class: "stage-3d-block" }, [el2("p", { text: intro }), host]);
  }
  var SVG_NS = "http://www.w3.org/2000/svg", state = { lesson: -1 };
  function el2(tag, attrs = {}, children = []) {
    let n = document.createElement(tag);
    for (let [k, v] of Object.entries(attrs))
      k === "class" ? n.className = v : k === "text" ? n.textContent = v : n.setAttribute(k, v);
    for (let c of [].concat(children)) n.append(c);
    return n;
  }
  function rich(parts) {
    let frag = document.createDocumentFragment();
    for (let p of parts)
      typeof p == "string" ? frag.append(document.createTextNode(p)) : Array.isArray(p) && frag.append(el2(p[0], { text: p[1] }));
    return frag;
  }
  function svg(tag, attrs = {}, children = []) {
    let n = document.createElementNS(SVG_NS, tag);
    for (let [k, v] of Object.entries(attrs))
      k === "text" ? n.textContent = v : n.setAttribute(k, v);
    for (let c of [].concat(children)) n.append(c);
    return n;
  }
  function diagram(width, height, label) {
    return svg("svg", { class: "diagram", viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": label });
  }
  function timeline(streams, { maxMs = 700, label = "timeline", rowLabel = (s) => `file ${s.id}` } = {}) {
    let H2 = 22 + streams.length * 24 + 22, s = diagram(360, H2, label), x = (ms) => 62 + 286 * ms / maxMs;
    for (let ms = 0; ms <= maxMs; ms += 100)
      s.append(svg("line", { class: "axis", x1: x(ms), x2: x(ms), y1: 16, y2: H2 - 18 })), s.append(svg("text", { class: "mono muted", x: x(ms), y: H2 - 4, "text-anchor": "middle", text: `${ms}` }));
    return streams.forEach((st, i) => {
      let y = 22 + i * 24;
      s.append(svg("text", { x: 4, y: y + 15, text: rowLabel(st) })), st.restarted && s.append(svg("rect", { class: "bar restart", x: x(0), y: y + 4, width: Math.max(2, x(st.start) - x(0)), height: 14, rx: 2 }));
      let cls = "bar" + (st.lost ? " lost" : st.stalled ? " stalled" : st.held ? " held" : "");
      if (s.append(svg("rect", { class: cls, x: x(st.start), y: y + 4, width: Math.max(2, x(st.end) - x(st.start)), height: 14, rx: 2 })), st.lost) {
        let tx = x(st.start + 40);
        s.append(svg("line", { class: "tick", x1: tx, x2: tx, y1: y + 2, y2: y + 20 }));
      }
      s.append(svg("text", { class: "mono", x: Math.min(x(st.end) + 4, 326), y: y + 15, text: `${st.end}` }));
    }), s;
  }
  function seg(name, options, value, onChange) {
    let wrap = el2("div", { class: "seg", role: "group", "aria-label": name }), buttons = options.map((o) => el2("button", { type: "button", "aria-pressed": String(o.value === value), text: o.label }));
    return buttons.forEach((b, i) => b.addEventListener("click", () => {
      buttons.forEach((x, j) => x.setAttribute("aria-pressed", String(i === j))), onChange(options[i].value);
    })), wrap.append(...buttons), el2("label", { text: name }, [wrap]);
  }
  function select(name, options, value, onChange) {
    let sel = el2("select", { "aria-label": name });
    for (let o of options) {
      let op = el2("option", { value: String(o.value), text: o.label });
      o.value === value && (op.selected = !0), sel.append(op);
    }
    return sel.addEventListener("change", () => onChange(sel.value)), el2("label", { text: name }, [sel]);
  }
  function readout(items) {
    let ul = el2("ul", { class: "readout" });
    for (let [k, v, flip] of items) {
      let li = el2("li");
      li.append(`${k} = `), li.append(el2("b", { class: flip ? "flip" : "", text: String(v) })), ul.append(li);
    }
    return ul;
  }
  var TRANSPORT_LABEL = { h1: "HTTP/1.1", h2: "HTTP/2", h3: "HTTP/3 (QUIC)" };
  function workedDiagram(id) {
    let pic = svg("svg", { viewBox: "0 0 640 160", role: "img", "aria-label": `Worked example diagram for ${id}` });
    return id === "hol" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "6 Files, 1 Dropped Packet (File 2): HTTP/2 vs. QUIC" }),
      svg("rect", { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad", text: "HTTP/2 (1 Shared TCP Pipe)" }),
      svg("text", { x: 34, y: 92, class: "lbl mono", text: "Files 1,2,3,4,5,6 -> ALL 400 ms" }),
      svg("text", { x: 34, y: 114, class: "lbl bad", text: "6 of 6 stall behind 1 gap" }),
      svg("rect", { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 344, y: 68, class: "lbl ok", text: "HTTP/3 / QUIC (6 Stream Lanes)" }),
      svg("text", { x: 344, y: 92, class: "lbl mono", text: "Files 1,3,4,5,6 -> 100 ms!" }),
      svg("text", { x: 344, y: 114, class: "lbl ok", text: "Only File 2 waits to 400 ms" }),
      svg("text", { x: 20, y: 148, class: "lbl muted", text: "QUIC keeps one reorder buffer per file instead of one global byte line." })
    ) : id === "h1" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "6 Files (100 ms RTT): Why Browsers Opened 6 Parallel Connections" }),
      svg("rect", { x: 18, y: 42, width: 192, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 30, y: 68, class: "lbl bad", text: "1 Conn · Keep-Alive Off" }),
      svg("text", { x: 30, y: 92, class: "lbl mono", text: "6 × (100 setup + 100)" }),
      svg("text", { x: 30, y: 114, class: "lbl bad", text: "1,200 ms total" }),
      svg("rect", { x: 222, y: 42, width: 192, height: 84, rx: 6, fill: "#eef4ff", stroke: "#1f4e79" }),
      svg("text", { x: 234, y: 68, class: "lbl cobalt", text: "1 Conn · Keep-Alive On" }),
      svg("text", { x: 234, y: 92, class: "lbl mono", text: "100 ms setup + 6 × 100" }),
      svg("text", { x: 234, y: 114, class: "lbl cobalt", text: "700 ms sequential" }),
      svg("rect", { x: 426, y: 42, width: 196, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 438, y: 68, class: "lbl ok", text: "6 Conns · Keep-Alive On" }),
      svg("text", { x: 438, y: 92, class: "lbl mono", text: "All 6 run in parallel" }),
      svg("text", { x: 438, y: 114, class: "lbl ok", text: "200 ms (5 of 6 fast)" }),
      svg("text", { x: 18, y: 148, class: "lbl muted", text: "2 connections × 2 files each = 100 ms setup + 100 + 100 = 300 ms." })
    ) : id === "framing" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "9-Byte Binary Frame Header: DATA (4 bytes) on Stream 3" }),
      svg("rect", { x: 20, y: 46, width: 150, height: 52, rx: 4, fill: "#dbe8f5", stroke: "#1f4e79" }),
      svg("text", { x: 95, y: 69, "text-anchor": "middle", class: "lbl mono", text: "00 00 04" }),
      svg("text", { x: 95, y: 89, "text-anchor": "middle", class: "lbl muted", text: "3 B Length (4)" }),
      svg("rect", { x: 176, y: 46, width: 110, height: 52, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 231, y: 69, "text-anchor": "middle", class: "lbl mono", text: "00" }),
      svg("text", { x: 231, y: 89, "text-anchor": "middle", class: "lbl muted", text: "1 B Type (DATA)" }),
      svg("rect", { x: 292, y: 46, width: 96, height: 52, rx: 4, fill: "#fff", stroke: "#9a948a" }),
      svg("text", { x: 340, y: 69, "text-anchor": "middle", class: "lbl mono", text: "00" }),
      svg("text", { x: 340, y: 89, "text-anchor": "middle", class: "lbl muted", text: "1 B Flags" }),
      svg("rect", { x: 394, y: 46, width: 226, height: 52, rx: 4, fill: "#fef3c7", stroke: "#b7791f" }),
      svg("text", { x: 507, y: 69, "text-anchor": "middle", class: "lbl mono", text: "00 00 00 03" }),
      svg("text", { x: 507, y: 89, "text-anchor": "middle", class: "lbl muted", text: "4 B R + STREAM_ID (3)" }),
      svg("text", { x: 20, y: 134, class: "lbl muted", text: "Round-robin turns: s1, s3, s1, s3 let the receiver reassemble both streams." })
    ) : id === "hpack" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "HPACK Dynamic Index #62 vs. QPACK Wait on requiredInsertCount" }),
      svg("rect", { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad", text: "HPACK Out-of-Order (B before A)" }),
      svg("text", { x: 34, y: 92, class: "lbl mono", text: "Reads #62 before A inserts!" }),
      svg("text", { x: 34, y: 114, class: "lbl bad", text: "Hard error (or wrong header!)" }),
      svg("rect", { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 344, y: 68, class: "lbl ok", text: "QPACK (HTTP/3)" }),
      svg("text", { x: 344, y: 92, class: "lbl mono", text: "Needs 3 inserts, saw 2 -> wait" }),
      svg("text", { x: 344, y: 114, class: "lbl ok", text: "Safe pause until insert #3 lands" }),
      svg("text", { x: 20, y: 148, class: "lbl muted", text: "Separate encoder stream delivers inserts cleanly without blocking other streams." })
    ) : id === "flow" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "Two Flow Budgets: Connection (32 KB) vs. Streams 1, 3, 5 (64 KB each)" }),
      svg("rect", { x: 20, y: 42, width: 186, height: 82, rx: 6, fill: "#eef4ff", stroke: "#1f4e79" }),
      svg("text", { x: 34, y: 68, class: "lbl cobalt", text: "Stream 1 Sends 16 KB" }),
      svg("text", { x: 34, y: 92, class: "lbl mono", text: "Conn left: 16 KB" }),
      svg("text", { x: 34, y: 112, class: "lbl muted", text: "Stream 1 left: 48 KB" }),
      svg("rect", { x: 224, y: 42, width: 186, height: 82, rx: 6, fill: "#eef4ff", stroke: "#1f4e79" }),
      svg("text", { x: 238, y: 68, class: "lbl cobalt", text: "Stream 3 Sends 16 KB" }),
      svg("text", { x: 238, y: 92, class: "lbl mono", text: "Conn left: 0 KB!" }),
      svg("text", { x: 238, y: 112, class: "lbl muted", text: "Stream 3 left: 48 KB" }),
      svg("rect", { x: 428, y: 42, width: 192, height: 82, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 442, y: 68, class: "lbl bad", text: "ALL 3 Deadlocked!" }),
      svg("text", { x: 442, y: 92, class: "lbl mono", text: "0 of 3 finish (s5 = 0 B)" }),
      svg("text", { x: 442, y: 112, class: "lbl bad", text: "Only stream 0 update frees" }),
      svg("text", { x: 20, y: 148, class: "lbl muted", text: "Updating stream 1 alone cannot refill the shared connection window." })
    ) : id === "quic" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "12 UDP Packets (s1, s2, s3 rotation) · Packet 5 (s2) Dropped" }),
      svg("rect", { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad", text: "TCP Reorder Buffer" }),
      svg("text", { x: 34, y: 92, class: "lbl mono", text: "Pkts 6..12 stuck behind #5" }),
      svg("text", { x: 34, y: 114, class: "lbl bad", text: "0 of 3 streams readable" }),
      svg("rect", { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 344, y: 68, class: "lbl ok", text: "QUIC Per-Stream Buffers" }),
      svg("text", { x: 344, y: 92, class: "lbl mono", text: "s1: 400 B · s3: 400 B (DONE)" }),
      svg("text", { x: 344, y: 114, class: "lbl ok", text: "2 of 3 readable at 100 ms!" }),
      svg("text", { x: 20, y: 148, class: "lbl muted", text: "Packet numbers are XOR-masked (pn ^ mask) so middleboxes cannot interfere." })
    ) : id === "handshake" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "Setup RTTs Before First Request (100 ms RTT)" }),
      svg("rect", { x: 20, y: 42, width: 186, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad", text: "Fresh TCP + TLS 1.3" }),
      svg("text", { x: 34, y: 92, class: "lbl mono", text: "1 TCP + 1 TLS = 2 RTT" }),
      svg("text", { x: 34, y: 114, class: "lbl bad", text: "Leaves at 200 ms" }),
      svg("rect", { x: 224, y: 42, width: 186, height: 84, rx: 6, fill: "#eef4ff", stroke: "#1f4e79" }),
      svg("text", { x: 238, y: 68, class: "lbl cobalt", text: "Fresh QUIC" }),
      svg("text", { x: 238, y: 92, class: "lbl mono", text: "Merged setup = 1 RTT" }),
      svg("text", { x: 238, y: 114, class: "lbl cobalt", text: "Leaves at 100 ms" }),
      svg("rect", { x: 428, y: 42, width: 192, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 442, y: 68, class: "lbl ok", text: "Resumed QUIC (0-RTT)" }),
      svg("text", { x: 442, y: 92, class: "lbl mono", text: "Saved key in pkt #1" }),
      svg("text", { x: 442, y: 114, class: "lbl ok", text: "GET/HEAD at 0 ms!" }),
      svg("text", { x: 20, y: 148, class: "lbl muted", text: "Unsafe methods like POST wait for 1-RTT keys so network replays cause 0 damage." })
    ) : pic.append(
      svg("text", { x: 18, y: 24, class: "lbl", text: "Phone Leaves Wi-Fi for Cell at 50 ms (2% Loss, 100 ms RTT)" }),
      svg("rect", { x: 20, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 34, y: 68, class: "lbl bad", text: "HTTP/1.1 & HTTP/2 (TCP)" }),
      svg("text", { x: 34, y: 92, class: "lbl mono", text: "Four-tuple breaks -> reset!" }),
      svg("text", { x: 34, y: 114, class: "lbl bad", text: "New 2-RTT + restart -> 650 ms" }),
      svg("rect", { x: 330, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 344, y: 68, class: "lbl ok", text: "HTTP/3 (QUIC Connection ID)" }),
      svg("text", { x: 344, y: 92, class: "lbl mono", text: "Same ID + 100 ms path check" }),
      svg("text", { x: 344, y: 114, class: "lbl ok", text: "Zero restart -> 500 ms (wins!)" }),
      svg("text", { x: 20, y: 148, class: "lbl muted", text: "At 0% loss, QUIC finishes Wi-Fi -> Wi-Fi migration in 100 + 100 = 200 ms." })
    ), pic;
  }
  var sims = {
    pageload(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "Six files, one lost packet" }), el2("p", { class: "caption", text: block.caption }));
      let opts = { transport: "h2", lossPct: 2 }, controls = el2("div", { class: "controls" }), view = el2("div"), draw = () => {
        let r = simulatePageLoad(opts);
        view.replaceChildren(
          timeline(r.streams, { label: `${TRANSPORT_LABEL[r.transport]} timeline` }),
          readout([
            ["transport", TRANSPORT_LABEL[r.transport]],
            ["connections", r.connections],
            ["lostPackets", r.losses, r.losses > 0],
            ["stalledFiles", r.stalledCount, r.stalledCount > 1],
            ["pageComplete", `${r.pageComplete} ms`, r.pageComplete > r.rttMs]
          ])
        );
      };
      return controls.append(
        seg("Loss", [{ value: 0, label: "0%" }, { value: 2, label: "2%" }], 2, (v) => {
          opts.lossPct = v, draw();
        }),
        seg("Transport", [{ value: "h1", label: "HTTP/1.1" }, { value: "h2", label: "HTTP/2" }, { value: "h3", label: "QUIC" }], "h2", (v) => {
          opts.transport = v, draw();
        })
      ), card.append(controls, view), draw(), card;
    },
    h1(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "HTTP/1.1 connection strategies" }), el2("p", { class: "caption", text: block.caption }));
      let opts = { connections: 1, keepAlive: !0, pipelining: !1, slowIndex: 1, assets: 6 }, controls = el2("div", { class: "controls" }), view = el2("div"), draw = () => {
        let r = h1Timeline(opts);
        view.replaceChildren(
          timeline(r.streams, { maxMs: 1300, label: "HTTP/1.1 timeline", rowLabel: (s) => `f${s.id} c${s.conn}` }),
          readout([
            ["connections", opts.pipelining ? 1 : opts.connections],
            ["keepAlive", opts.keepAlive],
            ["pipelining", opts.pipelining],
            ["heldByOrder", r.streams.filter((s) => s.held).length, r.streams.some((s) => s.held)],
            ["pageComplete", `${r.pageComplete} ms`, !0]
          ])
        );
      };
      return controls.append(
        select("Connections", [1, 2, 6].map((v) => ({ value: v, label: String(v) })), 1, (v) => {
          opts.connections = Number(v), draw();
        }),
        seg("Keep-alive", [{ value: !1, label: "off" }, { value: !0, label: "on" }], !0, (v) => {
          opts.keepAlive = v, draw();
        }),
        seg("Pipelining", [{ value: !1, label: "off" }, { value: !0, label: "on" }], !1, (v) => {
          opts.pipelining = v, draw();
        }),
        seg("Slow file", [{ value: -1, label: "none" }, { value: 1, label: "file 2" }], 1, (v) => {
          opts.slowIndex = v, draw();
        })
      ), card.append(controls, view), draw(), card;
    },
    frames(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "Frames on the wire" }), el2("p", { class: "caption", text: block.caption }));
      let streams = [
        { id: 1, bytes: [..."index.html"].map((c) => c.charCodeAt(0)) },
        { id: 3, bytes: [..."app.js"].map((c) => c.charCodeAt(0)) },
        { id: 5, bytes: [..."hero.png"].map((c) => c.charCodeAt(0)) }
      ], chunk = 4, controls = el2("div", { class: "controls" }), view = el2("div"), detail = el2("p", { class: "feedback", text: "Tap a frame to decode its 9-byte header." }), draw = () => {
        let frames = interleave(streams, chunk), W = 360, s = diagram(W, 70, "interleaved frames"), w = Math.min(44, (W - 8) / frames.length);
        frames.forEach((f, i) => {
          let g = svg("g", { tabindex: "0", role: "button", "aria-label": `frame ${i + 1} stream ${f.streamId}` });
          g.append(svg("rect", { class: `frame s${f.streamId}`, x: 4 + i * w, y: 10, width: w - 3, height: 36, rx: 3 })), g.append(svg("text", { class: "mono", x: 4 + i * w + (w - 3) / 2, y: 32, "text-anchor": "middle", text: `s${f.streamId}` })), g.append(svg("text", { class: "mono muted", x: 4 + i * w + (w - 3) / 2, y: 62, "text-anchor": "middle", text: `${i + 1}` }));
          let show = () => {
            let hex2 = encodeFrame(f).slice(0, 9).map((b) => b.toString(16).padStart(2, "0")).join(" ");
            detail.textContent = `frame ${i + 1}: header ${hex2} → length ${f.payload.length}, type DATA, stream ${f.streamId}, payload "${String.fromCharCode(...f.payload)}"`;
          };
          g.addEventListener("click", show), g.addEventListener("keydown", (e) => {
            (e.key === "Enter" || e.key === " ") && (e.preventDefault(), show());
          }), s.append(g);
        });
        let back = reassemble(frames.map((f) => ({ ...f, type: FRAME_TYPES.DATA })));
        view.replaceChildren(s, readout([
          ["chunk", `${chunk} bytes`],
          ["frames", frames.length, !0],
          ["stream1", String.fromCharCode(...back[1])],
          ["stream3", String.fromCharCode(...back[3])]
        ]));
      };
      return controls.append(select("Chunk size", [2, 4, 8].map((v) => ({ value: v, label: `${v} bytes` })), 4, (v) => {
        chunk = Number(v), draw();
      })), card.append(controls, view, detail), draw(), card;
    },
    hpack(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "HPACK decode order" }), el2("p", { class: "caption", text: block.caption }));
      let enc = makeHpackTable(), blocks = [
        hpackEncode([[":method", "GET"], [":path", "/"], ["cookie", "id=7"]], enc),
        hpackEncode([[":method", "GET"], [":path", "/app.js"], ["cookie", "id=7"]], enc),
        hpackEncode([[":method", "GET"], [":path", "/app.js"], ["cookie", "id=7"]], enc)
      ], orders = { "A, B, C": [0, 1, 2], "B, A, C": [1, 0, 2], "C, B, A": [2, 1, 0] }, order = "A, B, C", controls = el2("div", { class: "controls" }), view = el2("div"), names = ["A", "B", "C"], draw = () => {
        let results = hpackDecodeSequence(blocks, orders[order]), t = el2("table", { class: "table" });
        t.append(el2("tr", {}, [el2("th", { text: "block" }), el2("th", { text: "ops sent" }), el2("th", { text: "decoded" })]));
        for (let r of results) {
          let ops = blocks[r.block].map((o) => o.kind === "indexed" ? `#${o.index}` : `lit ${o.name}`).join(" "), out = r.ok ? r.headers.map((h) => h.join(":")).join(" ") : r.error;
          t.append(el2("tr", {}, [el2("td", { text: names[r.block] }), el2("td", { class: "mono", text: ops }), el2("td", { class: r.ok ? "ok" : "bad", text: out })]));
        }
        let failed = results.filter((r) => !r.ok).length;
        view.replaceChildren(t, readout([["order", order], ["failedBlocks", failed, failed > 0]]));
      };
      return controls.append(select("Decode order", Object.keys(orders).map((k) => ({ value: k, label: k })), order, (v) => {
        order = v, draw();
      })), card.append(controls, view), draw(), card;
    },
    flow(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "Two windows, three streams" }), el2("p", { class: "caption", text: block.caption }));
      let KB = 1024, opts = { connectionWindow: 32 * KB, streamWindow: 64 * KB, update: "none" }, streams = [{ id: 1, bytes: 20 * KB }, { id: 3, bytes: 20 * KB }, { id: 5, bytes: 20 * KB }], controls = el2("div", { class: "controls" }), view = el2("div"), draw = () => {
        let updates = opts.update === "conn" ? [{ streamId: null, increment: 64 * KB }] : opts.update === "stream1" ? [{ streamId: 1, increment: 64 * KB }] : [], r = flowControl({ connectionWindow: opts.connectionWindow, streamWindow: opts.streamWindow, streams, updates, chunk: 16 * KB }), s = diagram(360, 118, "flow control windows");
        streams.forEach((st, i) => {
          let y = 10 + i * 26, sent = r.sent[st.id], pct = sent / st.bytes;
          s.append(svg("text", { x: 4, y: y + 14, text: `stream ${st.id}` })), s.append(svg("rect", { class: "win", x: 80, y: y + 2, width: 200, height: 16, rx: 2, fill: "#fff" })), s.append(svg("rect", { class: sent < st.bytes ? "win empty" : "win", x: 80, y: y + 2, width: Math.max(1, 200 * pct), height: 16, rx: 2 })), s.append(svg("text", { class: "mono", x: 288, y: y + 14, text: `${Math.round(sent / KB)}/${st.bytes / KB} KB` }));
        }), s.append(svg("text", { class: "mono muted", x: 4, y: 104, text: `connection window ${opts.connectionWindow / KB} KB, stream window ${opts.streamWindow / KB} KB` }));
        let stalled = r.stalled.map((x) => `s${x.id} (${x.reason})`).join(", ") || "none";
        view.replaceChildren(s, readout([
          ["finished", r.done, !r.done],
          ["deadlock", r.deadlock, r.deadlock],
          ["stalled", stalled, r.stalled.length > 0]
        ]));
      };
      return controls.append(
        select("Connection window", [16, 32, 64, 128].map((v) => ({ value: v, label: `${v} KB` })), 32, (v) => {
          opts.connectionWindow = Number(v) * KB, draw();
        }),
        select("Stream window", [8, 16, 64].map((v) => ({ value: v, label: `${v} KB` })), 64, (v) => {
          opts.streamWindow = Number(v) * KB, draw();
        }),
        select("WINDOW_UPDATE", [{ value: "none", label: "none" }, { value: "conn", label: "stream 0 +64 KB" }, { value: "stream1", label: "stream 1 +64 KB" }], "none", (v) => {
          opts.update = v, draw();
        })
      ), card.append(controls, view), draw(), card;
    },
    quicbuf(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "One buffer or three" }), el2("p", { class: "caption", text: block.caption }));
      let packets = Array.from({ length: 12 }, (_, i) => ({ pn: i + 1, streamId: i % 3 + 1, bytes: new Array(100).fill(0) })), lost = /* @__PURE__ */ new Set([5]), grid = el2("div", { class: "packet-grid", role: "group", "aria-label": "packets" }), view = el2("div"), draw = () => {
        let q = quicDeliver(packets, lost), t = tcpDeliver(packets, lost), tbl = el2("table", { class: "table" });
        tbl.append(el2("tr", {}, [el2("th", { text: "stream" }), el2("th", { text: "TCP readable" }), el2("th", { text: "QUIC readable" })]));
        for (let id of [1, 2, 3]) {
          let tr = el2("tr");
          tr.append(el2("td", { text: `stream ${id}` })), tr.append(el2("td", { class: t[id].waiting ? "bad" : "ok", text: `${t[id].readable} B, done ${t[id].done} ms` })), tr.append(el2("td", { class: q[id].waiting ? "bad" : "ok", text: `${q[id].readable} B, done ${q[id].done} ms` })), tbl.append(tr);
        }
        let mask = 14972, pn = lost.size ? Math.min(...lost) : 1;
        view.replaceChildren(tbl, readout([
          ["lostPackets", [...lost].sort((a, b) => a - b).join(",") || "none", lost.size > 0],
          ["tcpStreamsWaiting", [1, 2, 3].filter((id) => t[id].waiting).length, !0],
          ["quicStreamsWaiting", [1, 2, 3].filter((id) => q[id].waiting).length, !0],
          ["pn", pn],
          ["onWire", "0x" + protectPacketNumber(pn, mask).toString(16)]
        ]));
      };
      return packets.forEach((p) => {
        let b = el2("button", { type: "button", "aria-pressed": String(lost.has(p.pn)), text: `${p.pn}·s${p.streamId}` });
        b.addEventListener("click", () => {
          lost.has(p.pn) ? lost.delete(p.pn) : lost.add(p.pn), b.setAttribute("aria-pressed", String(lost.has(p.pn))), draw();
        }), grid.append(b);
      }), card.append(grid, view), draw(), card;
    },
    handshake(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "Round trips before the first request" }), el2("p", { class: "caption", text: block.caption }));
      let opts = { stack: "tcp+tls13", resumed: !1, method: "GET" }, controls = el2("div", { class: "controls" }), view = el2("div"), draw = () => {
        let rtts = handshakeRtts(opts), W = 360, rowH = 34, H2 = 30 + (rtts + 1) * rowH, s = diagram(W, H2, "handshake ladder");
        s.append(svg("text", { x: 20, y: 16, text: "client" }), svg("text", { x: 300, y: 16, text: "server" }));
        let steps = opts.stack === "quic" ? opts.resumed ? [] : ["Initial + TLS hello", "Handshake + TLS keys"] : opts.resumed ? ["TCP SYN", "SYN-ACK"] : ["TCP SYN", "SYN-ACK", "TLS hello", "TLS keys"], y = 40;
        steps.forEach((label) => {
          s.append(svg("line", { class: "ladder", x1: 60, x2: 300, y1: y, y2: y })), s.append(svg("text", { class: "mono", x: 180, y: y - 4, "text-anchor": "middle", text: label })), y += rowH / 2 + 2;
        }), s.append(svg("line", { class: "ladder", x1: 60, x2: 300, y1: y + 6, y2: y + 6 })), s.append(svg("text", { class: "mono", x: 180, y: y + 2, "text-anchor": "middle", text: `${opts.method} request (${rtts === 0 ? "0-RTT" : "1-RTT"} keys)` }));
        let guard = zeroRttGuard({ zeroRtt: rtts === 0, method: opts.method, path: "/pay" });
        view.replaceChildren(s, readout([
          ["rttsBeforeRequest", rtts, !0],
          ["requestLeavesAt", `${rtts * 100} ms`, !0],
          ["serverAccepts", guard.accepted, !guard.accepted],
          ["why", guard.reason]
        ]));
      };
      return controls.append(
        seg("Stack", [{ value: "tcp+tls13", label: "TCP + TLS 1.3" }, { value: "quic", label: "QUIC" }], "tcp+tls13", (v) => {
          opts.stack = v, draw();
        }),
        seg("Saved key", [{ value: !1, label: "no" }, { value: !0, label: "yes" }], !1, (v) => {
          opts.resumed = v, draw();
        }),
        select("Request", ["GET", "HEAD", "POST", "DELETE"].map((m) => ({ value: m, label: m })), "GET", (v) => {
          opts.method = v, draw();
        })
      ), card.append(controls, view), draw(), card;
    },
    capstone(block) {
      let card = el2("section", { class: "card", id: block.id });
      card.append(el2("h3", { text: "Wi-Fi to cell, with loss" }), el2("p", { class: "caption", text: block.caption }));
      let opts = { lossPct: 2, switchAtMs: 50 }, controls = el2("div", { class: "controls" }), view = el2("div"), draw = () => {
        let r = capstone(opts), parts = [];
        for (let t of ["h1", "h2", "h3"])
          parts.push(el2("p", { class: "note", text: `${TRANSPORT_LABEL[t]}: ${r[t].migration.survives ? "connection survives, path validated" : "connection reset, new handshake, files restart"}` })), parts.push(timeline(r[t].streams, { maxMs: 900, label: `${TRANSPORT_LABEL[t]} after switch` }));
        parts.push(readout([
          ["h1PageComplete", `${r.h1.pageComplete} ms`, !0],
          ["h2PageComplete", `${r.h2.pageComplete} ms`, !0],
          ["h3PageComplete", `${r.h3.pageComplete} ms`, !0],
          ["h3ConnectionId", r.h3.migration.connectionId]
        ])), view.replaceChildren(...parts);
      };
      return controls.append(
        seg("Loss", [{ value: 0, label: "0%" }, { value: 2, label: "2%" }], 2, (v) => {
          opts.lossPct = v, draw();
        }),
        select("Switch at", [0, 50, 150].map((v) => ({ value: v, label: `${v} ms` })), 50, (v) => {
          opts.switchAtMs = Number(v), draw();
        })
      ), card.append(controls, view), draw(), card;
    }
  };
  function choiceBlock(block, kind) {
    let card = el2("section", { class: "card", id: block.id });
    card.append(el2("h3", { text: kind === "predict" ? "Concept Check" : "Apply It to a New Case" }), el2("p", { text: block.question }));
    let choices = el2("div", { class: "choices" }), fb = el2("p", { class: "feedback", hidden: "" }), buttons = block.options.map((o) => el2("button", { type: "button", class: "choice", text: o }));
    return buttons.forEach((b, i) => b.addEventListener("click", () => {
      buttons.forEach((x, j) => {
        x.classList.toggle("right", j === block.answer), x.classList.toggle("wrong", j === i && i !== block.answer), x.disabled = !0;
      });
      let good = i === block.answer;
      fb.className = "feedback " + (good ? "good" : "miss"), fb.textContent = (good ? "Yes. " : `You chose "${block.options[i]}". `) + (block.reveal || block.explain), fb.removeAttribute("hidden");
    })), choices.append(...buttons), card.append(choices, fb), card;
  }
  function renderBlock(block) {
    switch (block.kind) {
      case "p":
        return el2("p", { text: block.text });
      case "define": {
        let p = el2("p", { class: "define" }), idx = block.text.indexOf(block.term);
        return idx < 0 ? (p.textContent = block.text, p) : (p.append(block.text.slice(0, idx), el2("dfn", { text: block.term }), block.text.slice(idx + block.term.length)), p);
      }
      case "code": {
        let f = el2("figure", { class: "code" });
        return block.caption && f.append(el2("figcaption", { class: "caption", text: block.caption })), f.append(el2("pre", {}, [el2("code", { text: block.lines.join(`
`) })])), f;
      }
      case "predict":
        return choiceBlock(block, "predict");
      case "transfer":
        return choiceBlock(block, "transfer");
      case "sim":
        return sims[block.sim](block);
      default:
        return el2("p", { text: "" });
    }
  }
  function step(label, ...children) {
    return el2("section", { class: "step" }, [el2("span", { class: "label", text: label }), ...children]);
  }
  function renderStartHere() {
    clearStages(), state.lesson = -1;
    let main = document.getElementById("lesson"), p1Svg = svg("svg", { viewBox: "0 0 640 140", role: "img", "aria-label": "Single TCP pipe vs QUIC independent lanes" }, [
      svg("rect", { x: 16, y: 16, width: 292, height: 108, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c", "stroke-width": 2 }),
      svg("text", { x: 30, y: 42, class: "lbl bad", text: "HTTP/2 over TCP: 1 Shared Line" }),
      svg("text", { x: 30, y: 68, class: "lbl mono", text: "6 files share 1 strict byte queue" }),
      svg("text", { x: 30, y: 92, class: "lbl muted", text: "1 dropped packet freezes ALL 6 files" }),
      svg("text", { x: 30, y: 112, class: "lbl bad", text: "Stuck waiting on spotty Wi-Fi" }),
      svg("rect", { x: 332, y: 16, width: 292, height: 108, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 346, y: 42, class: "lbl ok", text: "HTTP/3 over QUIC: Independent Lanes" }),
      svg("text", { x: 346, y: 68, class: "lbl mono", text: "6 files ride UDP in separate lanes" }),
      svg("text", { x: 346, y: 92, class: "lbl muted", text: "1 dropped packet pauses only 1 file" }),
      svg("text", { x: 346, y: 112, class: "lbl ok", text: "5 files finish right on time!" })
    ]), part1 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Part 1 · The Real-World Problem" }),
      el2("h3", { text: "Why Google, Cloudflare & Modern Browsers Rebuilt Web Transport on UDP" }),
      el2("p", {}, rich(["When you tap a link on your phone, the browser downloads ", ["strong", "50+ small files"], " (HTML, stylesheets, scripts, icons, and photos) to draw one webpage."])),
      el2("p", {}, rich(["For decades, web traffic rode on ", ["strong", "TCP"], ", which delivers every byte in strict single-file order. When HTTP/2 combined all files onto one TCP connection, losing just ", ["strong", "one Wi-Fi packet"], " stalled the entire webpage—even files whose bytes arrived safely. So engineers built ", ["strong", "QUIC (HTTP/3)"], " on top of UDP to give each file its own lane."])),
      p1Svg,
      stageBlock("Try it in 3D: six files share one ordered TCP pipe, and packet #12 is lost. Switch to QUIC to give each file its own lane.")
    ]), stageIdx = 0, stageSvg = svg("svg", { viewBox: "0 0 640 170", role: "img", "aria-label": "Interactive 4-stage web transport evolution" }), stageCaption = el2("div", { class: "stage-caption" }), drawStage = () => {
      let st = startHere.stages[stageIdx];
      if (stageSvg.replaceChildren(
        svg("rect", { x: 20, y: 44, width: 124, height: 68, rx: 6, fill: "#fff", stroke: "#1d1a16", "stroke-width": 2 }),
        svg("text", { x: 82, y: 74, "text-anchor": "middle", class: "lbl", text: "Your Browser" }),
        svg("text", { x: 82, y: 96, "text-anchor": "middle", class: "lbl muted", text: "wants 6 files" }),
        svg("rect", { x: 496, y: 44, width: 124, height: 68, rx: 6, fill: "#fff", stroke: "#1d1a16", "stroke-width": 2 }),
        svg("text", { x: 558, y: 74, "text-anchor": "middle", class: "lbl", text: "Web Server" }),
        svg("text", { x: 558, y: 96, "text-anchor": "middle", class: "lbl muted", text: "100 ms away" })
      ), stageIdx === 0) {
        for (let k = 0; k < 6; k++) {
          let y = 46 + k * 12;
          stageSvg.append(svg("line", { x1: 144, y1: y, x2: 496, y2: y, stroke: "#1f4e79", "stroke-width": 2 }));
        }
        stageSvg.append(svg("text", { x: 320, y: 146, "text-anchor": "middle", class: "lbl cobalt", text: "6 separate TCP connections (6 handshakes)" }));
      } else if (stageIdx === 1)
        stageSvg.append(
          svg("line", { x1: 144, y1: 78, x2: 496, y2: 78, stroke: "#1a6b2f", "stroke-width": 8 }),
          svg("text", { x: 320, y: 146, "text-anchor": "middle", class: "lbl ok", text: "1 shared TCP connection (HTTP/2 multiplexing)" })
        );
      else if (stageIdx === 2)
        stageSvg.append(
          svg("line", { x1: 144, y1: 78, x2: 310, y2: 78, stroke: "#8a1c1c", "stroke-width": 8 }),
          svg("line", { x1: 330, y1: 78, x2: 496, y2: 78, stroke: "#d9d3c7", "stroke-width": 8, "stroke-dasharray": "8 4" }),
          svg("rect", { x: 266, y: 46, width: 108, height: 34, rx: 4, fill: "#fdf2f2", stroke: "#8a1c1c" }),
          svg("text", { x: 320, y: 68, "text-anchor": "middle", class: "lbl bad", text: "1 LOST PKT" }),
          svg("text", { x: 320, y: 146, "text-anchor": "middle", class: "lbl bad", text: "ALL 6 files stall behind 1 gap (Head-of-Line Blocking)" })
        );
      else {
        for (let k = 0; k < 6; k++) {
          let y = 46 + k * 12, bad = k === 2;
          stageSvg.append(svg("line", { x1: 144, y1: y, x2: 496, y2: y, stroke: bad ? "#8a1c1c" : "#1a6b2f", "stroke-width": 2.5, ...bad ? { "stroke-dasharray": "5 4" } : {} }));
        }
        stageSvg.append(svg("text", { x: 320, y: 146, "text-anchor": "middle", class: "lbl ok", text: "QUIC over UDP: only lane 3 pauses; 5 lanes finish at 100 ms!" }));
      }
      stageCaption.replaceChildren(el2("strong", { text: `${st.title}: ` }), document.createTextNode(`${st.body} (${st.badge})`));
    }, part2 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Part 2 · From HTTP/1.1 to HTTP/3" }),
      el2("h3", { text: "Click Each Step of How Web Transport Evolved" }),
      el2("div", { class: "controls" }, [
        seg("Protocol Stage", startHere.stages.map((s, idx) => ({ value: idx, label: s.label })), stageIdx, (v) => {
          stageIdx = v, drawStage();
        })
      ]),
      stageSvg,
      stageCaption
    ]);
    drawStage();
    let proto = "h2", droppedFile = 2, laneSvg = svg("svg", { viewBox: "0 0 640 185", role: "img", "aria-label": "Interactive 6-file packet drop comparison" }), laneVerdict = el2("div", { class: "verdict-box" }), drawLanes = () => {
      laneSvg.replaceChildren();
      let lateCount = 0;
      for (let f = 1; f <= 6; f++) {
        let y = 16 + (f - 1) * 26, isLost = droppedFile === f, isStalled = droppedFile > 0 && (proto === "h2" || isLost);
        isStalled && lateCount++;
        let w = isStalled ? 420 : 120, fill = isLost ? "#cf7a7a" : isStalled ? "#e0b4b4" : "#7aa6cf";
        laneSvg.append(
          svg("text", { x: 18, y: y + 14, class: "lbl mono", text: `File ${f}` }),
          svg("rect", { x: 86, y, width: w, height: 18, rx: 3, fill, stroke: isStalled ? "#8a1c1c" : "#1f4e79" }),
          svg("text", { x: 86 + w + 8, y: y + 14, class: isStalled ? "lbl bad" : "lbl ok", text: isStalled ? "400 ms (stalled)" : "100 ms (done)" })
        );
      }
      let ok = lateCount <= 1;
      laneVerdict.className = "verdict-box " + (ok ? "safe" : "danger"), droppedFile === 0 ? laneVerdict.replaceChildren(el2("strong", { text: "0% PACKET LOSS (100 ms): " }), document.createTextNode("When zero packets drop, HTTP/2 and HTTP/3 both finish all 6 files in 100 ms.")) : proto === "h2" ? laneVerdict.replaceChildren(el2("strong", { text: "HTTP/2 STALL (6 of 6 late): " }), document.createTextNode(`Only File ${droppedFile} lost a packet, yet TCP’s single ordered pipe holds Files 1–6 hostage until 400 ms.`)) : laneVerdict.replaceChildren(el2("strong", { text: "QUIC ISOLATED (only 1 of 6 late): " }), document.createTextNode(`Only File ${droppedFile} waits for retransmission at 400 ms; the other 5 independent lanes finish on time at 100 ms.`));
    }, part3 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Part 3 · Interactive Conveyor Belt vs. Independent Lanes" }),
      el2("h3", { text: "Drop One Packet and Watch HTTP/2 vs. QUIC React" }),
      el2("div", { class: "controls" }, [
        seg("Transport", [{ value: "h2", label: "HTTP/2 (1 Shared Pipe)" }, { value: "h3", label: "HTTP/3 QUIC (6 Lanes)" }], proto, (v) => {
          proto = v, drawLanes();
        }),
        seg("Dropped Packet", [{ value: 0, label: "None" }, ...[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `File ${n}` }))], droppedFile, (v) => {
          droppedFile = v, drawLanes();
        })
      ]),
      laneSvg,
      laneVerdict
    ]);
    drawLanes();
    let part4 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Part 4 · Four Terms You Will Use Throughout the Course" }),
      el2("h3", { text: "Zero-Jargon Field Guide" }),
      el2("div", { class: "primer-grid" }, startHere.glossary.map(
        (g) => el2("div", { class: `primer-card ${g.tone}` }, [el2("strong", { text: g.title }), el2("p", { text: g.body })])
      ))
    ]), ctaBtn = el2("button", { type: "button", class: "cta-btn", text: "Start Lesson 1: Why Multiplexing Stalls Six Streams →" });
    ctaBtn.addEventListener("click", () => {
      renderLesson(0), document.getElementById("lesson").focus?.();
    });
    let part5 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Your 8-Lesson Roadmap" }),
      el2("h3", { text: "What You Will Test Across Three Acts" }),
      el2("div", { class: "primer-grid three" }, startHere.acts.map(
        (a) => el2("div", { class: "primer-card info" }, [el2("strong", { text: a.kicker }), el2("p", {}, [el2("b", { text: a.title })]), el2("p", { text: a.desc })])
      )),
      el2("div", { class: "cta-row" }, [ctaBtn])
    ]);
    main.replaceChildren(
      el2("span", { class: "act-kicker", text: "Start Here · 3-Minute Visual Primer" }),
      el2("h2", { text: startHere.title }),
      el2("p", { class: "lesson-subtitle", text: startHere.subtitle }),
      part1,
      part2,
      part3,
      part4,
      part5
    ), updateNavUI(-1), location.hash !== "#start-here" && history.replaceState(null, "", "#start-here");
  }
  function updateNavUI(idx) {
    document.querySelectorAll("#lesson-list button").forEach((b) => {
      b.setAttribute("aria-current", String(Number(b.dataset.i) === idx));
    }), document.getElementById("prev").disabled = idx === -1, document.getElementById("next").disabled = idx === lessons.length - 1, document.getElementById("pager-label").textContent = idx === -1 ? "Start Here · Visual Primer" : `Lesson ${idx + 1} of ${lessons.length}`;
  }
  function renderLesson(i) {
    if (clearStages(), state.lesson = i, i === -1) {
      renderStartHere(), window.scrollTo(0, 0);
      return;
    }
    let L = lessons[i], main = document.getElementById("lesson"), introBlocks = L.blocks.filter((b) => b.kind === "p" || b.kind === "define").map(renderBlock), teachParas = L.teach.map((parts) => el2("p", {}, rich(parts))), workedCard = el2("div", { class: "worked-card" }, [
      workedDiagram(L.id),
      el2("div", { class: "worked-title", text: L.worked.title }),
      el2("ol", { class: "worked-steps" }, L.worked.steps.map((s) => el2("li", { text: s }))),
      el2("div", { class: "worked-result" }, [el2("strong", { text: "Result: " }), document.createTextNode(L.worked.result)])
    ]), tryBox = el2("div", { class: "try-box" }, [
      el2("h3", { text: "Try This 20-Second Experiment" }),
      el2("ol", { class: "try-steps" }, L.labSteps.map((s) => el2("li", { text: s })))
    ]), simBlock = L.blocks.find((b) => b.kind === "sim"), predictBlock = L.blocks.find((b) => b.kind === "predict"), codeBlock = L.blocks.find((b) => b.kind === "code"), transferBlock = L.blocks.find((b) => b.kind === "transfer"), codeWalk = el2("ul", { class: "code-walkthrough" }, L.codeWalkthrough.map(
      (w) => el2("li", {}, [el2("code", { text: w.line }), document.createTextNode(` — ${w.note}`)])
    )), takeawayBox = el2("div", { class: "takeaway-box" }, [
      el2("h3", { text: "Key Takeaway & Next Up" }),
      el2("p", { text: L.takeaway.summary }),
      el2("p", {}, [el2("strong", { text: "Next: " }), document.createTextNode(L.takeaway.next)])
    ]);
    main.replaceChildren(
      el2("span", { class: "act-kicker", text: L.act }),
      el2("h2", { text: `${i + 1}. ${L.title}` }),
      el2("p", { class: "lesson-subtitle", text: L.subtitle }),
      step("1 · The Big Idea", ...teachParas, ...introBlocks),
      step("2 · Worked Step-by-Step Example", workedCard),
      step(
        "3 · Hands-On Lab: See It Live",
        tryBox,
        renderBlock(simBlock),
        ...STAGE_LESSONS.has(L.id) ? [stageBlock("The same page load in 3D. Each colour is one file. Switch the transport and the loss, then drag to turn the view.", { proto: L.id === "hol" ? "h2" : "h3" })] : []
      ),
      step("4 · Concept Check", renderBlock(predictBlock)),
      step("5 · How It Looks in Code", renderBlock(codeBlock), codeWalk),
      step("6 · Apply It to a New Case", renderBlock(transferBlock), takeawayBox)
    ), updateNavUI(i), location.hash !== `#${i + 1}` && history.replaceState(null, "", `#${i + 1}`), window.scrollTo(0, 0);
  }
  function init() {
    let list = document.getElementById("lesson-list"), startBtn = el2("button", { type: "button", "data-i": "-1", text: startHere.navLabel });
    startBtn.addEventListener("click", () => {
      renderLesson(-1), document.getElementById("lesson").focus?.();
    }), list.append(el2("li", {}, [startBtn])), lessons.forEach((L, i) => {
      let b = el2("button", { type: "button", "data-i": String(i), text: L.navLabel, "aria-label": `Lesson ${i + 1}: ${L.title}` });
      b.addEventListener("click", () => {
        renderLesson(i), document.getElementById("lesson").focus?.();
      }), list.append(el2("li", {}, [b]));
    }), document.getElementById("prev").addEventListener("click", () => renderLesson(Math.max(-1, state.lesson - 1))), document.getElementById("next").addEventListener("click", () => renderLesson(Math.min(lessons.length - 1, state.lesson + 1)));
    let start = Number(location.hash.slice(1)) - 1;
    renderLesson(Number.isInteger(start) && start >= 0 && start < lessons.length ? start : -1);
  }
  !location.hash || /^#part-[1-5]$/.test(location.hash) ? location.replace("studio/index.html" + location.hash) : (document.getElementById("studio-entry").hidden = !0, document.getElementById("chapters").hidden = !1, init());
})();
