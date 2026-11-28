// Lesson 8 checks: readName on crafted names and on dns.pcapng (UDP and
// TCP), the compression loop refused, HTTP fields from rebuilt streams
// and every body against the SHA-256 of what the server sent; MX
// records (transfer).
import {
  analyseFor, compareFields, expectedText, planColumns, truth, fail,
  same, readTsv, cell, report, notWritten,
} from './common.mjs';

const DNS = 'dns.pcapng';
const WEB = 'web.pcapng';
const LOOP = 'dns-loop.pcap';
const isMx = (c) => c.startsWith('dns.mx.');

// --------------------------------------------------- crafted names

const label = (text) => [text.length, ...Buffer.from(text)];
const header = new Array(12).fill(0);
const run = (n, ch) => [n, ...Buffer.alloc(n, ch)];

// { what, bytes, at, want: { name, next } or { error: RegExp, say } }.
// Every refusal the lesson states has a name here: a pointer at or
// past the start of its run (into the run itself, after a jump too),
// label types 0x40 and 0x80, a name over 255 bytes, a pointer cut
// short, and the root name.
function craftedNames() {
  const plain = [...header, ...label('tide'), ...label('test'), 0];
  const pointer = [...plain, ...label('www'), 0xc0, 12];
  const self = [...header, ...label('loop'), 0xc0, 17];
  const forward = [...header, 0xc0, 14, ...label('x'), 0];
  // Labels from 25 (a 3-byte label whose middle byte is 0), then a
  // pointer at 29 to 27, inside its own run: before the pointer, not
  // before the run. Followed, it would end the name at that 0.
  const intoRun = [...header, ...plain.slice(12), 1, 0x2d,
    3, 0x61, 0, 0x62, 0xc0, 27];
  // A name at 18 jumps to 12; the run there ends in a pointer at 16
  // to 14, inside the new run though before 18, where the name began.
  const afterJump = [...header, 3, 0x61, 0, 0x62, 0xc0, 14,
    ...label('x'), 0xc0, 12];
  // Four labels of 63: 4 x 64 + 1 = 257 bytes written out, joined by
  // pointers; three of 63 and one of 61 make exactly 255.
  const long = (last) => [...header, ...run(last, 0x61), 0,
    ...run(63, 0x62), 0xc0, 12,
    ...run(63, 0x63), 0xc0, 14 + last,
    ...run(63, 0x64), 0xc0, 14 + last + 66];
  const longAt = (last) => 14 + last + 66 + 66;
  const name255 = ['d', 'c', 'b', 'a'].map((ch, i) =>
    ch.repeat(i === 3 ? 61 : 63)).join('.');
  return [
    { what: 'two labels', bytes: plain, at: 12,
      want: { name: 'tide.test', next: 23 } },
    { what: 'a label, then a pointer back', bytes: pointer, at: 23,
      want: { name: 'www.tide.test', next: 29 } },
    { what: 'the root name, a lone zero byte', bytes: [...header, 0], at: 12,
      want: { name: '<Root>', next: 13 } },
    { what: 'a name of exactly 255 bytes', bytes: long(61), at: longAt(61),
      want: { name: name255, next: longAt(61) + 66 } },
    { what: 'a pointer to itself', bytes: self, at: 17,
      want: { error: /offset 17\b/, say: 'offset 17' } },
    { what: 'a pointer that points forward', bytes: forward, at: 12,
      want: { error: /offset 12\b/, say: 'offset 12' } },
    { what: 'a pointer at 29 to 27, inside the run that began at 25',
      bytes: intoRun, at: 25, want: { error: /offset 29\b/, say: 'offset 29' } },
    { what: 'after a jump to 12, a pointer at 16 to 14, inside the new run',
      bytes: afterJump, at: 18, want: { error: /offset 16\b/, say: 'offset 16' } },
    { what: 'a length byte 0x40, a label type, not a length',
      bytes: [...header, ...label('ok'), ...run(64, 0x61), 0], at: 12,
      want: { error: /offset 15\b/, say: 'offset 15' } },
    { what: 'a length byte 0x80, a label type, not a length',
      bytes: [...header, ...label('ok'), ...run(128, 0x61), 0], at: 12,
      want: { error: /offset 15\b/, say: 'offset 15' } },
    { what: 'a name of 257 bytes, over the 255 RFC 1035 allows',
      bytes: long(63), at: longAt(63),
      want: { error: /offset \d/, say: 'an offset' } },
    { what: 'a pointer cut short by the end of the message',
      bytes: [...header, ...label('ab'), 0xc0], at: 12,
      want: { error: /offset 15\b/, say: 'offset 15' } },
    { what: 'a name that runs past the end', bytes: [...header, 5, 0x61], at: 12,
      want: { error: /offset/, say: 'an offset' } },
  ];
}

function judgeName(readName, { what, bytes, at, want }) {
  const msg = Uint8Array.from(bytes);
  const expected = want.error
    ? `an error whose message contains ${want.say}` : JSON.stringify(want);
  let got;
  try {
    got = readName(msg, at);
  } catch (error) {
    if (/not written yet/.test(error.message)) throw error;
    if (want.error && want.error.test(error.message)) return;
    return fail({ capture: 'crafted name', field: what, expected,
      got: `the error "${error.message}"` });
  }
  if (want.error) {
    fail({ capture: 'crafted name', field: what, expected,
      got: JSON.stringify(got) });
  }
  same('crafted name', what, { name: got?.name, next: got?.next }, want);
}

// ---------------------------------------------------------- helpers

function compareFrames(name, packets, columns, pick) {
  const { head, rows } = readTsv(expectedText(`${name}.fields.tsv`));
  const diffs = [];
  let n = 0;
  rows.forEach((row, i) => {
    if (!pick(packets[i], row, head)) return;
    n++;
    for (const c of columns) {
      const want = row[head.indexOf(c)] ?? '';
      const got = cell(packets[i], c);
      if (want !== got) diffs.push({ frame: i + 1, field: c, want, got });
    }
  });
  report(name, diffs);
  return n;
}

const fieldsCase = (id, name, title, keep = () => true) => ({
  id, title,
  async run(ctx) {
    const { analysis } = await analyseFor(ctx, 8, name);
    const columns = planColumns(8, name).filter(keep);
    return compareFields(name, analysis.packets, columns,
      expectedText(`${name}.fields.tsv`));
  },
});

// Where each MX record's data starts in one DNS message, walking it
// with the lab's own reader (names are skipped, never followed).
function mxOffsets(msg) {
  const u16 = (at) => (msg[at] << 8) | msg[at + 1];
  const skip = (at) => {
    while (msg[at] !== 0 && msg[at] < 0xc0) at += msg[at] + 1;
    return msg[at] === 0 ? at + 1 : at + 2;
  };
  let at = 12;
  for (let i = 0; i < u16(4); i++) at = skip(at) + 4;
  const out = [];
  const records = u16(6) + u16(8) + u16(10);
  for (let i = 0; i < records; i++) {
    const data = skip(at) + 10;
    if (u16(data - 10) === 15) out.push(data);
    at = data + u16(data - 2);
  }
  return out;
}

// 1 when the frame carries the body's hash, 0 when there is no body.
function bodyFound(analysis, frame, sha, what) {
  if (!sha) return 0;
  const sums = analysis.packets[frame - 1].fields['peek.http.body_sha256'] ?? [];
  if (sums.includes(sha)) return 1;
  return fail({ capture: WEB, frame, field: 'peek.http.body_sha256',
    expected: `${sha.slice(0, 16)}... (${what})`,
    got: sums.map((x) => `${x.slice(0, 16)}...`).join(', ') || '(absent)' });
}

const one = (v) => (Array.isArray(v) ? v[0] : v);

export const cases = [
  {
    id: '8.readName',
    title: 'readName: labels, pointers back, and names it must refuse',
    limitMs: 10000,
    async run(ctx) {
      const { readName } = await ctx.peek('dns.mjs');
      const all = craftedNames();
      for (const c of all) judgeName(readName, c);
      return `${all.length} names`;
    },
  },
  fieldsCase('8.dns-fields', DNS, 'dns.pcapng: every DNS field but MX', (c) => !isMx(c)),
  {
    id: '8.dns-tcp',
    title: 'dns.pcapng: DNS over TCP, pointers counted from the message',
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 8, DNS);
      const columns = planColumns(8, DNS).filter((c) => !isMx(c));
      const n = compareFrames(DNS, analysis.packets, columns,
        (p) => p?.transport?.proto === 'tcp');
      return `${n} TCP frames`;
    },
  },
  {
    id: '8.dns-names',
    title: 'dns.pcapng: every question name as the client asked it',
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 8, DNS);
      const byFrame = new Map();
      for (const m of truth(DNS).dns) {
        const list = byFrame.get(m.frame) ?? [];
        list.push(...m.questions.map((q) => q.name));
        byFrame.set(m.frame, list);
      }
      for (const [frame, names] of byFrame) {
        same(DNS, 'dns.qry.name', analysis.packets[frame - 1].fields['dns.qry.name'],
          names, { frame });
      }
      return `${byFrame.size} messages`;
    },
  },
  {
    id: '8.dns-loop',
    title: 'dns-loop.pcap: a pointer loop is refused, naming the offset',
    limitMs: 10000,
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 8, LOOP);
      const { frame, offset } = truth(LOOP).loop;
      const why = analysis.packets[frame - 1].malformed ?? '';
      if (!why.startsWith('dns:') || !why.includes(`offset ${offset}`)) {
        fail({ capture: LOOP, frame, field: 'malformed',
          expected: `a DNS error naming offset ${offset}`, got: JSON.stringify(why || null) });
      }
      return compareFields(LOOP, analysis.packets, planColumns(8, LOOP),
        expectedText(`${LOOP}.fields.tsv`));
    },
  },
  fieldsCase('8.web-fields', WEB, 'web.pcapng: request and response fields'),
  {
    id: '8.bodies',
    title: 'web.pcapng: 40 requests found, each body as the server sent it',
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 8, WEB);
      const sent = truth(WEB).http;
      const found = analysis.packets.flatMap((p) => p.fields['http.request.method'] ?? []);
      same(WEB, 'requests found', found.length, sent.length);
      let n = 0;
      for (const h of sent) {
        n += bodyFound(analysis, h.response_frame, h.body_sha256, `the response to ${h.method} ${h.uri}`);
        n += bodyFound(analysis, h.request_frame, h.request_sha256, `the body of ${h.method} ${h.uri}`);
      }
      return `${sent.length} requests, ${n} bodies`;
    },
  },
  fieldsCase('8.harbour-fields', 'harbour.pcapng', 'harbour.pcapng: DNS and HTTP fields'),
  {
    id: '8.chunked-wins',
    title: 'a message with both Content-Length and chunked ends at its last chunk',
    async run(ctx) {
      const { messages } = await ctx.peek('http.mjs');
      // RFC 9112 section 6.3: with Transfer-Encoding chunked, chunked
      // decides where the body ends, whatever Content-Length says.
      const head = 'HTTP/1.1 200 OK\r\nContent-Length: 5\r\n' +
        'Transfer-Encoding: chunked\r\n\r\n';
      const body = '1a\r\nabcdefghijklmnopqrstuvwxyz\r\n0\r\n\r\n';
      const next = 'HTTP/1.1 204 No Content\r\n\r\n';
      const bytes = new TextEncoder().encode(head + body + next);
      const want = [[0, head.length + body.length],
        [head.length + body.length, bytes.length]];
      const got = (messages(bytes) ?? []).map((m) => [m.start, m.end]);
      same('a crafted response stream', 'messages [start, end)', got, want);
      return '2 messages';
    },
  },
  {
    id: '8.malformed-after',
    title: 'a malformed message keeps the good messages before it',
    async run(ctx) {
      const name = 'http-edges.pcapng';
      const { analysis } = await analyseFor(ctx, 8, name);
      const t = truth(name);
      for (const g of t.good) {
        const p = analysis.packets[g.frame - 1];
        same(name, 'http.request.uri', one(p.fields['http.request.uri']),
          g.uri, { frame: g.frame });
      }
      const marked = analysis.packets.filter((p) => p.malformed)
        .map((p) => p.number);
      same(name, 'frames marked malformed', marked, [t.malformed.frame]);
      return `${t.good.length} requests kept`;
    },
  },
  {
    id: '8.t.mx-function',
    transfer: true,
    title: 'mx: each MX record of dns.pcapng',
    async run(ctx) {
      const { mx } = await ctx.load('transfer/08-mx.mjs');
      const { analysis } = await analyseFor(ctx, 8, DNS);
      let n = 0;
      for (const m of truth(DNS).dns.filter((x) => x.transport === 'udp')) {
        const want = m.answers.filter((a) => a.type === 15);
        const msg = analysis.packets[m.frame - 1].payload;
        mxOffsets(msg).forEach((at, i) => {
          const got = mx(msg, at) ?? {};
          same(DNS, 'mx(msg, at)', {
            preference: one(got['dns.mx.preference']),
            exchange: one(got['dns.mx.mail_exchange']),
          }, want[i].data, { frame: m.frame });
          n++;
        });
      }
      return `${n} records`;
    },
  },
  {
    id: '8.t.mx-fields',
    transfer: true,
    title: 'peek decodes MX: dns.mx.preference and dns.mx.mail_exchange',
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 8, DNS);
      const any = analysis.packets.some((p) => p.fields['dns.mx.preference']);
      if (!any) throw notWritten('MX', 'dns.mjs has no RDATA entry for type 15');
      const byFrame = new Map();
      for (const m of truth(DNS).dns) {
        const mxs = m.answers.filter((a) => a.type === 15).map((a) => a.data);
        byFrame.set(m.frame, [...(byFrame.get(m.frame) ?? []), ...mxs]);
      }
      for (const [frame, mxs] of byFrame) {
        const f = analysis.packets[frame - 1].fields;
        same(DNS, 'dns.mx.preference', f['dns.mx.preference'] ?? [],
          mxs.map((x) => x.preference), { frame });
        same(DNS, 'dns.mx.mail_exchange', f['dns.mx.mail_exchange'] ?? [],
          mxs.map((x) => x.exchange), { frame });
      }
      return compareFields(DNS, analysis.packets, planColumns(8, DNS),
        expectedText(`${DNS}.fields.tsv`));
    },
  },
];
