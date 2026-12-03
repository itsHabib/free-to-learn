// lessons.js — content for the HTTP/2 & QUIC head-of-line blocking lab.
// Block kinds: p, define, code, predict, sim, transfer.
// A `define` block is the first place its term may appear.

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

export const lessons = [
  {
    id: 'hol',
    title: 'Why Multiplexing One TCP Pipe Stalls Six Streams',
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
      { kind: 'define', term: 'QUIC', text: 'QUIC, the transport under HTTP/3 (the third version), keeps one buffer per stream. A hole in stream 3 holds only stream 3; the other five are handed to the browser as their packets land. Flip the sim to QUIC with one packet lost to see one bar at 400 ms and five at 100 ms.' },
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
    title: 'HTTP/1.1 Keep-Alive, Pipelining and the 6-Connection Workaround',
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
    title: 'HTTP/2 Binary Framing and Application Multiplexing',
    blocks: [
      { kind: 'define', term: 'frame', text: 'HTTP/2 cuts every message into frames: a 9-byte header followed by a payload. The header says how long the payload is, what kind of frame it is, and which stream it belongs to.' },
      { kind: 'define', term: 'STREAM_ID', text: 'That last field is STREAM_ID, a 31-bit number. Client-opened streams use odd numbers (1, 3, 5), server-opened use even. Stream 0 is the connection itself. The one bit in front of it, R, is reserved and always 0. Type 0 is DATA (body bytes), type 1 is HEADERS (the request or response headers).' },
      { kind: 'code', caption: 'Frame header layout, 9 bytes:', lines: [
        'length   : 3 bytes (payload size)',
        'type     : 1 byte  DATA=0 HEADERS=1',
        'flags    : 1 byte',
        'R+stream : 4 bytes (31-bit id)',
      ] },
      { kind: 'predict', id: 'p3', question: 'A DATA frame carries 4 payload bytes on stream 3. What are its first 3 header bytes?', options: ['00 00 04', '00 00 03', '04 00 03'], answer: 0, reveal: '00 00 04: the first three bytes are the payload length, 4. The stream id lives in bytes 6 to 9.' },
      { kind: 'sim', sim: 'frames', id: 's3', caption: 'Pick a chunk size. Frames leave in round-robin order (one frame per stream in turn); tap one to decode its header.' },
      { kind: 'p', text: 'Because every frame names its stream, the receiver can sort an interleaved sequence back into six separate streams. That is application multiplexing: HTTP/2 does the splitting and merging itself, above TCP. The catch from Lesson 1 remains: all of these frames still ride one TCP byte list, so a hole in byte 300 stops frames for every stream behind it.' },
      { kind: 'transfer', id: 't3', question: 'Held-out case: two streams, 1 and 3, each 12 bytes, chunk size 6. How many DATA frames go out, and which stream is frame 3?', options: ['4 frames, stream 1', '4 frames, stream 3', '2 frames, stream 3'], answer: 0, explain: '4 frames: s1, s3, s1, s3. Round-robin means frame 3 is the second piece of stream 1.' },
    ],
  },
  {
    id: 'hpack',
    title: 'HPACK Tables and Why Compression Still Needs Order',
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
    title: 'HTTP/2 Flow Control: Per-Stream vs Connection-Level Stalls',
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
    title: 'QUIC Over UDP: Independent Stream Buffers and Hidden Packet Numbers',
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
    title: '0-RTT and 1-RTT Handshakes: Merging Transport with TLS 1.3',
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
    title: 'Connection Migration and the Wi-Fi to Cell Capstone',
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
