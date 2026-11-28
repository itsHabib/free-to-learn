// Lesson 7 checks: stream numbers (port reuse included), segment
// classes, the conversation table with bytes on the wire beside stream
// bytes, and --follow; tcp-edges.pcapng's reset, lone FIN and repeated
// SYN; a crafted SYN that carries data; a crafted partial copy that
// reaches past the bytes held so far; zero-window probes (transfer).
import {
  analyseFor, compareFields, expectedText, planColumns, truth, fail,
  same, fromB64, compareBytes, readTsv, report, captureBytes, SEE,
} from './common.mjs';

// Where a failing field's cause is taught: numbering in "Which stream
// is this", classes in "Classing segments", and what push gives
// (relative numbers, bytes delivered) in lesson 6.
const STREAMS = SEE(7, 'Which stream is this');
const CLASSES = SEE(7, 'Classing segments');
const PUSH = SEE(6, 'Deliver what is contiguous');
const seeField = (field) => (field === 'tcp.stream' ? STREAMS
  : /^tcp\.(seq|ack|nxtseq)$|^peek\.stream_bytes$/.test(field) ? PUSH
    : /^tcp\.analysis|^peek\.segment_class$/.test(field) ? CLASSES : null);

const NS = 1_000_000_000n;
const CONV = ['harbour.pcapng', 'streams.pcapng', 'midstream.pcapng',
  'slow-reader.pcapng'];
const EDGES = 'tcp-edges.pcapng';

function seconds(ns) {
  if (typeof ns !== 'bigint') return String(ns);
  return `${ns / NS}.${String(ns % NS).padStart(9, '0')}`;
}

// The learner's conversations(packets), printed as the expected file.
export function convRows(rows) {
  return rows.map((r) => [
    r.stream, r.a, r.b, r.aToB?.frames, r.aToB?.bytes, r.aToB?.streamBytes,
    r.bToA?.frames, r.bToA?.bytes, r.bToA?.streamBytes,
    seconds(r.start), seconds(r.duration),
  ].map(String));
}

export function compareConv(name, rows) {
  const { head, rows: want } = readTsv(expectedText(`${name}.conv.tsv`));
  const got = convRows(rows);
  if (got.length !== want.length) {
    fail({ capture: name, field: 'conversations', expected: `${want.length} rows`,
      got: `${got.length} rows` });
  }
  const diffs = [];
  want.forEach((row, i) => row.forEach((v, j) => {
    if (got[i][j] !== v) diffs.push({ frame: undefined, field: `stream ${row[0]} ${head[j]}`, want: v, got: got[i][j] });
  }));
  report(name, diffs);
  return `${want.length} conversation${want.length === 1 ? '' : 's'}`;
}

const fieldsCase = (id, title, names, columns) => ({
  id, title,
  async run(ctx) {
    let n = 0;
    for (const name of names) {
      const { analysis } = await analyseFor(ctx, 7, name);
      const cols = columns(name);
      compareFields(name, analysis.packets, cols, expectedText(`${name}.fields.tsv`),
        { see: seeField });
      n += analysis.packets.length;
    }
    return `${n} frames in ${names.length} captures`;
  },
});

const CLASS_COLUMNS = (name) => planColumns(7, name).filter((c) =>
  !['tcp.stream'].includes(c));

export const cases = [
  {
    id: '7.stream-numbers',
    title: 'streams.pcapng: tcp.stream, a new stream for a reused port pair',
    async run(ctx) {
      const name = 'streams.pcapng';
      const { analysis } = await analyseFor(ctx, 7, name);
      for (const s of truth(name).streams) {
        const [first, last] = s.frames;
        for (const p of analysis.packets.slice(first - 1, last)) {
          if (p.transport?.proto !== 'tcp') continue;
          same(name, 'tcp.stream', p.fields['tcp.stream']?.[0], s.stream,
            { frame: p.number });
        }
      }
      return `${truth(name).streams.length} streams`;
    },
  },
  {
    id: '7.edges',
    title: 'tcp-edges.pcapng: a reset, a lone FIN, a repeated SYN, old bytes',
    async run(ctx) {
      const name = EDGES;
      const t = truth(name);
      const { analysis } = await analyseFor(ctx, 7, name);
      for (const p of analysis.packets) {
        if (p.transport?.proto !== 'tcp') continue;
        same(name, 'tcp.stream', p.fields['tcp.stream']?.[0],
          t.stream[p.number - 1], { frame: p.number });
      }
      for (const [frame, want] of Object.entries(t.classes)) {
        const p = analysis.packets[Number(frame) - 1];
        same(name, 'peek.segment_class', p?.fields['peek.segment_class']?.[0],
          want, { frame: Number(frame), see: CLASSES });
      }
      return `${t.streams.length} streams, ${Object.keys(t.classes).length} classes`;
    },
  },
  fieldsCase('7.classes', 'segment classes, retransmissions and keep-alives',
    CONV, CLASS_COLUMNS),
  fieldsCase('7.relative-numbers', 'streams.pcapng: relative numbers per stream',
    ['streams.pcapng'], (name) => planColumns(6, name)),
  ...CONV.map((name) => ({
    id: `7.conv-${name.replace(/\.pcapng$/, '')}`,
    title: `${name}: the conversation table`,
    async run(ctx) {
      const { conversations } = await ctx.peek('conv.mjs');
      const { analysis } = await analyseFor(ctx, 7, name);
      return compareConv(name, conversations(analysis.packets));
    },
  })),
  {
    id: '7.syn-data',
    title: 'a SYN that carries data, sent twice: its data starts at offset 0',
    async run(ctx) {
      const { Direction } = await ctx.peek('tcp.mjs');
      const { classify } = await ctx.peek('conv.mjs');
      const { FLAG } = await ctx.peek('layers.mjs');
      // No capture has a SYN with data, so these segments are made
      // here: the SYN takes number 1000 and its 5 bytes take 1001 to
      // 1005, so its data is stream offsets 0 to 4, one more than
      // rel - 1. Its copy is a retransmission; the next 3 bytes are new.
      const data = (text) => new TextEncoder().encode(text);
      const syn = { seq: 1000, flags: FLAG.SYN, payload: data('hello') };
      const segments = [
        { frame: 1, ...syn, want: 'new' },
        { frame: 2, ...syn, want: 'retransmission' },
        { frame: 3, seq: 1006, flags: FLAG.ACK, payload: data('abc'),
          want: 'new' },
      ];
      const dir = new Direction();
      for (const { want, ...segment } of segments) {
        same('crafted segments', 'peek.segment_class', classify(dir, segment),
          want, { frame: segment.frame, see: CLASSES });
        dir.push(segment);
      }
      return `${segments.length} segments`;
    },
  },
  {
    id: '7.past-end',
    title: 'a partial copy that reaches past every byte held so far',
    async run(ctx) {
      const { Direction } = await ctx.peek('tcp.mjs');
      const { classify } = await ctx.peek('conv.mjs');
      const { FLAG } = await ctx.peek('layers.mjs');
      // Made here: 1,024 bytes fill offsets 0 to 1023, which is all
      // the room the direction has made. The next segment covers 1000
      // to 1099: its first 24 bytes are held, the other 76 lie past
      // that room and have never arrived, so it is partial.
      const segments = [
        { frame: 1, seq: 5001, payload: new Uint8Array(1024).fill(97),
          want: 'new' },
        { frame: 2, seq: 6001, payload: new Uint8Array(100).fill(97),
          want: 'partial' },
      ];
      const dir = new Direction();
      for (const { want, ...rest } of segments) {
        const segment = { ...rest, flags: FLAG.ACK };
        same('crafted segments', 'peek.segment_class', classify(dir, segment),
          want, { frame: segment.frame, see: CLASSES });
        dir.push(segment);
      }
      return `${segments.length} segments`;
    },
  },
  {
    id: '7.follow',
    title: '--follow: each stream as its programs wrote it',
    async run(ctx) {
      const { follow } = await ctx.peek('conv.mjs');
      let n = 0;
      for (const name of ['harbour.pcapng', 'streams.pcapng']) {
        const { analysis } = await analyseFor(ctx, 7, name);
        for (const s of truth(name).streams) {
          const out = follow(analysis, s.stream);
          same(name, `follow ${s.stream} client`, out.client, s.client);
          const empty = out.chunks.findIndex((c) => c.bytes.length === 0);
          if (empty >= 0) {
            fail({ capture: name, field: `follow ${s.stream} chunk ${empty + 1}`,
              expected: 'at least one byte', got: 'no bytes', see: PUSH });
          }
          for (const side of ['c2s', 's2c']) {
            const parts = out.chunks.filter((c) => c.dir === side).map((c) => c.bytes);
            const wrote = fromB64(s[side]);
            const upTo = s.missing[side][0]?.[0] ?? wrote.length;
            compareBytes(name, `follow ${s.stream} ${side}`, Buffer.concat(parts),
              wrote.subarray(0, upTo));
          }
          n++;
        }
      }
      return `${n} streams`;
    },
  },
  {
    id: '7.t.zero-window',
    transfer: true,
    title: 'zero-window probes in slow-reader.pcapng and tcp-edges.pcapng',
    async run(ctx) {
      const { probes } = await ctx.load('transfer/07-zero-window.mjs');
      const { readCapture } = await ctx.peek('capture.mjs');
      // tcp-edges.pcapng adds a one-byte keep-alive sent into a zero
      // window: one byte, but not the byte the receiver asked for.
      let n = 0;
      for (const name of ['slow-reader.pcapng', EDGES]) {
        same(name, 'zero-window probes', probes(readCapture(captureBytes(name))),
          truth(name).probes);
        n += truth(name).probes.length;
      }
      return `${n} probes in two captures`;
    },
  },
];
