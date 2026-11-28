// DNS (RFC 1035): the decoder for UDP and TCP port 53.
//
// A DNS message is a 12-byte header, then four sections: questions,
// answers, authority records and additional records. Names are
// sequences of labels, and a name may end with a two-byte pointer
// to an earlier name in the same message ("compression"). Over TCP
// each message is preceded by its length in two bytes.
//
// Field names and meanings follow Wireshark 4.6, so `peek --fields`
// can be compared with `tshark -T fields` column for column.

export const FIELDS = {
  dns: { type: 'proto', title: 'Domain Name System' },
  'dns.id': { type: 'uint', title: 'Transaction ID' },
  'dns.flags.response': { type: 'bool', title: 'Response' },
  'dns.flags.rcode': { type: 'uint', title: 'Reply code' },
  'dns.count.queries': { type: 'uint', title: 'Questions' },
  'dns.count.answers': { type: 'uint', title: 'Answer RRs' },
  'dns.qry.name': { type: 'string', title: 'Query name' },
  'dns.qry.type': { type: 'uint', title: 'Query type' },
  // dns.resp.* occur once per record in all three record sections.
  'dns.resp.name': { type: 'string', title: 'Record name' },
  'dns.resp.type': { type: 'uint', title: 'Record type' },
  'dns.resp.ttl': { type: 'uint', title: 'Time to live' },
  'dns.a': { type: 'ipv4', title: 'Address' },
  'dns.aaaa': { type: 'ipv6', title: 'AAAA Address' },
  'dns.cname': { type: 'string', title: 'CNAME' },
  'dns.mx.preference': { type: 'uint', title: 'Preference' },
  'dns.mx.mail_exchange': { type: 'string', title: 'Mail Exchange' },
};

export const decoder = {
  name: 'dns',
  udp: [53],
  tcp: [53],
  // One UDP payload is one whole message.
  datagram: (bytes) => decodeDns(bytes),
  stream: (bytes) => tcpMessages(bytes),
};

// A name is at most 255 bytes on the wire (RFC 1035 section 2.3.4),
// counting every length byte and the final zero.
const MAX_NAME = 255;

// region: readName
// Reads the name that starts at `at` in the message `msg`.
// Returns the dotted name and `next`, the offset just after the name
// where it was written (after the first pointer, if there is one).
//
// The loop guard: a pointer must point strictly before the start of
// the run of labels it was read from. Each jump therefore moves to a
// smaller offset, so the loop ends after at most `at` jumps.
export function readName(msg, at) {
  const labels = [];
  let pos = at; // the next length byte
  let run = at; // where the current run of labels began
  let next = -1; // where the record goes on after the name
  let size = 1; // bytes the name takes when written out: the zero
  for (;;) {
    if (pos >= msg.length) throw nameError('runs past the end', pos);
    const len = msg[pos];
    if (len === 0) break;
    if (len >= 0xc0) {
      if (pos + 1 >= msg.length) throw nameError('is cut short', pos);
      const target = ((len & 0x3f) << 8) | msg[pos + 1];
      if (!(target < run)) throw pointerError(pos, target, run);
      if (next < 0) next = pos + 2;
      pos = run = target;
      continue;
    }
    if (len > 63) throw nameError(`has label type 0x${hex(len)}`, pos);
    size += len + 1;
    if (size > MAX_NAME) throw nameError('is over 255 bytes', pos);
    labels.push(latin1(msg, pos + 1, pos + 1 + len));
    pos += len + 1;
  }
  const name = labels.length ? labels.join('.') : '<Root>';
  return { name, next: next < 0 ? pos + 1 : next };
}
// endregion: readName

function nameError(what, pos) {
  return new Error(`DNS name at offset ${pos} ${what}`);
}

function pointerError(pos, target, run) {
  return new Error(
    `DNS compression pointer at offset ${pos} points to ${target}, ` +
      `not before ${run} where its labels began`,
  );
}

// region: decodeDns
// Decodes one whole DNS message into fields. Offsets inside the
// message, including compression pointers, count from its first byte.
export function decodeDns(msg) {
  if (msg.length < 12) {
    throw new Error(`DNS header needs 12 bytes, not ${msg.length}`);
  }
  const view = new DataView(msg.buffer, msg.byteOffset, msg.length);
  const flags = view.getUint16(2);
  const [questions, answers, authority, additional] = [4, 6, 8, 10].map(
    (offset) => view.getUint16(offset),
  );
  // The pipeline adds the `dns` field itself, once per frame.
  const fields = {};
  add(fields, 'dns.id', view.getUint16(0));
  add(fields, 'dns.flags.response', (flags & 0x8000) !== 0);
  if (flags & 0x8000) add(fields, 'dns.flags.rcode', flags & 0x000f);
  add(fields, 'dns.count.queries', questions);
  add(fields, 'dns.count.answers', answers);
  let at = 12;
  for (let i = 0; i < questions; i++) {
    at = readQuestion(msg, at, fields);
  }
  // Answers, authority and additional records share one layout.
  const records = answers + authority + additional;
  for (let i = 0; i < records; i++) at = readRecord(msg, at, fields);
  return fields;
}
// endregion: decodeDns

// A question: a name, then type and class (two bytes each).
function readQuestion(msg, at, fields) {
  const { name, next } = readName(msg, at);
  need(msg, next, 4, 'question');
  add(fields, 'dns.qry.name', name);
  add(fields, 'dns.qry.type', u16(msg, next));
  return next + 4;
}

// A resource record: name, type, class, TTL (four bytes), the data's
// length, then the data itself.
function readRecord(msg, at, fields) {
  const { name, next } = readName(msg, at);
  need(msg, next, 10, 'record header');
  const type = u16(msg, next);
  const length = u16(msg, next + 8);
  const data = next + 10;
  need(msg, data, length, 'record data');
  add(fields, 'dns.resp.name', name);
  add(fields, 'dns.resp.type', type);
  add(fields, 'dns.resp.ttl', u32(msg, next + 4));
  const read = RDATA[type];
  if (!read) return data + length;
  for (const [key, value] of Object.entries(read(msg, data, length))) {
    add(fields, key, value);
  }
  return data + length;
}

// How to read the data of each record type peek knows, by type number.
// A reader gets the whole message, so names inside the data can
// follow pointers to anywhere earlier in the message.
const RDATA = {
  1: (msg, at) => ({ 'dns.a': ipv4(msg, at) }),
  5: (msg, at) => ({ 'dns.cname': readName(msg, at).name }),
  28: (msg, at) => ({ 'dns.aaaa': ipv6(msg, at) }),
};

// region: tcpMessages
// DNS over TCP (RFC 1035 section 4.2.2): each message is preceded by
// its length in two bytes. `bytes` is one direction's rebuilt stream.
// A message that the stream has not finished yet is left for later.
function tcpMessages(bytes) {
  const out = [];
  let at = 0;
  while (at + 2 <= bytes.length) {
    const end = at + 2 + u16(bytes, at);
    if (end > bytes.length) break;
    // The message starts after the prefix; its pointers count from
    // there, not from the start of the TCP payload.
    const fields = decodeDns(bytes.subarray(at + 2, end));
    out.push({ start: at, end, fields });
    at = end;
  }
  return out;
}
// endregion: tcpMessages

// ------------------------------------------------------------ bytes

function add(fields, name, value) {
  (fields[name] ??= []).push(value);
}

function need(msg, at, count, what) {
  if (at + count <= msg.length) return;
  throw new Error(`DNS ${what} at offset ${at} runs past the end`);
}

const u16 = (b, at) => (b[at] << 8) | b[at + 1];
const u32 = (b, at) => u16(b, at) * 0x10000 + u16(b, at + 2);
const hex = (n) => n.toString(16).padStart(2, '0');
const latin1 = (b, from, to) =>
  String.fromCharCode(...b.subarray(from, to));
const ipv4 = (b, at) => Array.from(b.subarray(at, at + 4)).join('.');

// RFC 5952 text: lowercase, no leading zeros, the longest run of two
// or more zero groups written as "::".
function ipv6(b, at) {
  const groups = [];
  for (let i = 0; i < 8; i++) groups.push(u16(b, at + 2 * i));
  let best = { from: -1, len: 1 };
  for (let i = 0; i < 8; i++) {
    let j = i;
    while (j < 8 && groups[j] === 0) j++;
    if (j - i > best.len) best = { from: i, len: j - i };
  }
  const text = groups.map((g) => g.toString(16));
  if (best.from < 0) return text.join(':');
  const head = text.slice(0, best.from).join(':');
  const tail = text.slice(best.from + best.len).join(':');
  return `${head}::${tail}`;
}
