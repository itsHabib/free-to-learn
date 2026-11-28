// Lesson 6 checks: Direction.push on the streams of harbour.pcapng and
// streams.pcapng against what each program wrote, the relative numbers
// it gives peek, and 1,000 seeded schedules with a streaming gate:
// after every push, the bytes delivered so far are exactly the longest
// contiguous prefix, which the check works out itself; tcp-edges.pcapng's
// repeated SYN, reset and keep-alive after a FIN; the deliveries list
// and --follow; a crafted conflicting copy of bytes already delivered.
// midstream.pcapng is the transfer.
import {
  analyseFor, compareFields, expectedText, planColumns, truth, fail,
  same, fromB64, compareBytes, notWritten, SEE,
} from './common.mjs';
import { schedules } from './schedule.mjs';

export const SCHEDULES = 1000;
export const SEED = 6;
const STREAMS = 'streams.pcapng';
const MID = 'midstream.pcapng';
const EDGES = 'tcp-edges.pcapng';

const endpoint = (p, side) => {
  const addr = p.ip.version === 6 ? `[${p.ip[side]}]` : p.ip[side];
  return `${addr}:${side === 'src' ? p.transport.sport : p.transport.dport}`;
};

// Each truth stream's segments pushed into two new Directions, so a
// stream's bytes depend on push alone (not on how streams are told
// apart, which is lesson 7).
export async function rebuild(ctx, name, policy) {
  const { Direction } = await ctx.peek('tcp.mjs');
  const { analysis } = await analyseFor(ctx, 3, name);
  return truth(name).streams.map((one, index) => {
    // Truth files for the capstone give no frame range or index.
    const s = { stream: index, frames: [1, analysis.packets.length], ...one };
    const dirs = { c2s: new Direction({ policy }), s2c: new Direction({ policy }) };
    const [first, last] = s.frames;
    for (const p of analysis.packets.slice(first - 1, last)) {
      if (p.transport?.proto !== 'tcp') continue;
      const from = endpoint(p, 'src');
      const side = from === s.client ? 'c2s' : from === s.server ? 's2c' : null;
      if (!side) continue;
      const t = p.transport;
      dirs[side].push({ frame: p.number, seq: t.seq, flags: t.flags, payload: p.payload });
    }
    return { truth: s, dirs };
  });
}

// One direction against the truth: bytes up to the first gap, the
// gaps, the bytes held after them, the conflicts.
function judge(name, s, side, dir, policy) {
  const field = (what) => `stream ${s.stream} ${side} ${what}`;
  const at = { frame: s.frames[1] };
  const wrote = fromB64(policy === 'last' && s.last[side] ? s.last[side] : s[side]);
  const missing = s.missing[side];
  const upTo = missing.length ? missing[0][0] : wrote.length;
  compareBytes(name, field(`bytes under policy ${policy}`), dir.bytes(),
    wrote.subarray(0, upTo), at);
  same(name, field('conflicting bytes'), dir.conflicts, s.conflicts[side], at);
  const { held, gaps } = dir.finish();
  same(name, field('gaps'), gaps.map((g) => [g.at, g.at + g.length]), missing, at);
  for (const h of held) {
    compareBytes(name, field(`bytes held at ${h.at}`), h.bytes,
      wrote.subarray(h.at, h.at + h.bytes.length), at);
  }
}

function streamCase(id, title, name, pick = () => true) {
  return {
    id, title,
    async run(ctx) {
      let n = 0;
      for (const policy of ['first', 'last']) {
        for (const { truth: s, dirs } of await rebuild(ctx, name, policy)) {
          if (!pick(s)) continue;
          judge(name, s, 'c2s', dirs.c2s, policy);
          judge(name, s, 's2c', dirs.s2c, policy);
          n += policy === 'first' ? 1 : 0;
        }
      }
      return `${n} stream${n === 1 ? '' : 's'}, both policies`;
    },
  };
}

// One direction of a truth stream pushed into a new Direction, with
// the deliveries it should record: one { frame, from, to } for each
// push that returned bytes, in stream offsets.
function deliveriesOf(Direction, analysis, s, side) {
  const dir = new Direction();
  const want = [];
  let at = 0;
  const [first, last] = s.frames;
  for (const p of analysis.packets.slice(first - 1, last)) {
    if (p.transport?.proto !== 'tcp') continue;
    const from = endpoint(p, 'src');
    if (from !== (side === 'c2s' ? s.client : s.server)) continue;
    const t = p.transport;
    const out = dir.push({ frame: p.number, seq: t.seq, flags: t.flags,
      payload: p.payload });
    const length = out?.delivered?.length ?? 0;
    if (length > 0) want.push({ frame: p.number, from: at, to: at + length });
    at += length;
  }
  return [dir, want];
}

const show = (d) => `${d?.frame}:${d?.from}-${d?.to}`;

// ------------------------------------------------------ the schedules

// Pushes one schedule; after each push the bytes delivered so far must
// be the longest contiguous prefix. Returns a problem or null.
export function pushSchedule(Direction, s, policy) {
  const dir = new Direction({ policy });
  const want = policy === 'last' ? s.last : s.truth;
  const known = new Uint8Array(s.truth.length);
  let prefix = 0;
  let delivered = 0;
  for (const [k, item] of s.items.entries()) {
    const out = dir.push({ frame: k + 1, ...item });
    const from = ((item.seq - s.isn) >>> 0) - 1;
    for (let i = 0; i < item.payload.length; i++) known[from + i] = 1;
    while (prefix < known.length && known[prefix]) prefix++;
    const got = out?.delivered ?? new Uint8Array(0);
    const part = want.subarray(delivered, delivered + got.length);
    if (!Buffer.from(got).equals(Buffer.from(part))) {
      return `push ${k + 1} delivered bytes the sender did not write there`;
    }
    delivered += got.length;
    if (delivered !== prefix) {
      return `after push ${k + 1}, ${delivered} bytes delivered; ` +
        `${prefix} were contiguous`;
    }
  }
  if (dir.conflicts !== s.conflicts) {
    return `${dir.conflicts} conflicting bytes counted, ${s.conflicts} sent`;
  }
  return null;
}

export const cases = [
  streamCase('6.harbour', 'harbour.pcapng: both directions as written', 'harbour.pcapng'),
  streamCase('6.wrap', 'a stream whose numbers pass 2^32', STREAMS,
    (s) => s.isn.c2s > 2 ** 32 - 5000),
  streamCase('6.overlap', 'a conflicting copy under both policies', STREAMS,
    (s) => s.conflicts.c2s + s.conflicts.s2c > 0),
  streamCase('6.gap', 'bytes the capture missed are a gap, not data', STREAMS,
    (s) => s.missing.c2s.length + s.missing.s2c.length > 0),
  streamCase('6.streams', 'streams.pcapng: every direction of every stream', STREAMS),
  {
    id: '6.edges',
    title: 'tcp-edges.pcapng: a repeated SYN, a reset, a keep-alive after the FIN',
    async run(ctx) {
      const name = EDGES;
      let n = 0;
      for (const policy of ['first', 'last']) {
        for (const { truth: s, dirs } of await rebuild(ctx, name, policy)) {
          for (const side of ['c2s', 's2c']) {
            judge(name, s, side, dirs[side], policy);
            // top counts the FIN's number too, which only a later
            // segment's class shows; lesson 7 reads it.
            same(name, `stream ${s.stream} ${side} top`, dirs[side].top,
              s.top[side], { frame: s.frames[1] });
          }
          n += policy === 'first' ? 1 : 0;
        }
      }
      return `${n} streams, both policies`;
    },
  },
  {
    id: '6.deliveries',
    title: 'deliveries: one entry for each push that delivered bytes',
    async run(ctx) {
      const { Direction } = await ctx.peek('tcp.mjs');
      const { follow } = await ctx.peek('conv.mjs');
      const see = SEE(6, 'Deliver what is contiguous');
      let n = 0;
      for (const name of ['harbour.pcapng', STREAMS]) {
        const { analysis } = await analyseFor(ctx, 3, name);
        for (const s of truth(name).streams) {
          for (const side of ['c2s', 's2c']) {
            const field = `stream ${s.stream} ${side} deliveries`;
            const [dir, want] = deliveriesOf(Direction, analysis, s, side);
            const bad = dir.deliveries.find((d) => !(d.to > d.from));
            if (bad) {
              fail({ capture: name, frame: bad.frame, field,
                expected: 'an entry only for a push that delivered bytes',
                got: `{ frame: ${bad.frame}, from: ${bad.from}, ` +
                  `to: ${bad.to} }`, see });
            }
            same(name, field, dir.deliveries.map(show).join(' '),
              want.map(show).join(' '), { see });
            n += want.length;
          }
        }
        // --follow prints one chunk for each delivery. Streams are
        // numbered in lesson 7, so every stream the analysis has.
        const { analysis: full } = await analyseFor(ctx, 6, name);
        for (const [index, stream] of full.streams.entries()) {
          if (!stream) continue;
          const out = follow(full, index);
          const empty = out.chunks.findIndex((c) => c.bytes.length === 0);
          if (empty >= 0) {
            fail({ capture: name, field: `follow ${index} chunk ${empty + 1}`,
              expected: 'at least one byte', got: 'no bytes', see });
          }
        }
      }
      return `${n} deliveries in two captures`;
    },
  },
  {
    id: '6.late-conflict',
    title: 'a conflicting copy of delivered bytes is counted, not delivered',
    async run(ctx) {
      const { Direction } = await ctx.peek('tcp.mjs');
      const { FLAG } = await ctx.peek('layers.mjs');
      const name = 'crafted segments';
      const see = SEE(6, 'Overlaps and the policy');
      const text = (s) => new TextEncoder().encode(s);
      // Made here, since no capture has one: "hello world" is
      // delivered, then a copy with "HELLO" in its first 5 bytes, then
      // 2 new bytes. Delivered bytes can't be taken back, so under
      // either policy the copy delivers nothing and changes nothing,
      // and its 5 differing bytes are counted.
      for (const policy of ['first', 'last']) {
        const dir = new Direction({ policy });
        const push = (frame, seq, s) =>
          dir.push({ frame, seq, flags: FLAG.ACK, payload: text(s) });
        push(1, 1001, 'hello world');
        const late = push(2, 1001, 'HELLO world');
        push(3, 1012, '!!');
        const at = { frame: 2, see };
        const field = (what) => `${what} under policy ${policy}`;
        same(name, field('bytes the copy delivered'),
          late?.delivered?.length ?? null, 0, at);
        same(name, field('conflicts the copy returned'),
          late?.conflicts ?? null, 5, at);
        same(name, field('conflicting bytes'), dir.conflicts, 5, at);
        compareBytes(name, field('bytes()'), dir.bytes(),
          text('hello world!!'), at);
        same(name, field('deliveries'), dir.deliveries.map(show).join(' '),
          '1:0-11 3:11-13', at);
      }
      return '3 segments, both policies';
    },
  },
  {
    id: '6.midstream',
    title: 'midstream.pcapng: a capture that starts without a SYN',
    async run(ctx) {
      const t = truth(MID);
      let n = 0;
      for (const policy of ['first', 'last']) {
        for (const { truth: s, dirs } of await rebuild(ctx, MID, policy)) {
          for (const side of ['c2s', 's2c']) {
            // The first segment seen is stream byte 0: everything the
            // program wrote from there on, none of what came before.
            const wrote = fromB64(s[side]).subarray(t.absent[side]);
            compareBytes(MID, `stream ${s.stream} ${side} bytes under policy ${policy}, ` +
              'from the first segment captured', dirs[side].bytes(), wrote,
            { frame: s.frames[1] });
          }
          n += policy === 'first' ? 1 : 0;
        }
      }
      return `${n} stream, both policies`;
    },
  },
  {
    id: '6.fields',
    title: 'harbour.pcapng: relative numbers and bytes delivered per segment',
    async run(ctx) {
      const name = 'harbour.pcapng';
      const { analysis } = await analyseFor(ctx, 6, name);
      return compareFields(name, analysis.packets, planColumns(6, name),
        expectedText(`${name}.fields.tsv`));
    },
  },
  {
    id: '6.schedules',
    title: `${SCHEDULES.toLocaleString('en-US')} seeded schedules, delivered as soon as contiguous`,
    limitMs: 60000,
    async run(ctx) {
      const { Direction } = await ctx.peek('tcp.mjs');
      const bad = [];
      for (const s of schedules(SEED, SCHEDULES, 'tcp')) {
        for (const policy of ['first', 'last']) {
          const why = pushSchedule(Direction, s, policy);
          if (why) bad.push({ seed: s.seed, policy, why });
        }
      }
      if (bad.length) {
        const b = bad[0];
        fail({ capture: `schedule ${b.seed}`, field: `stream under policy ${b.policy}`,
          expected: 'the sender\'s bytes, each delivered once contiguous',
          got: b.why, more: bad.length - 1,
          message: `${bad.length} of ${SCHEDULES * 2} streams wrong` });
      }
      return `${SCHEDULES * 2} streams`;
    },
  },
  {
    id: '6.t.midstream',
    transfer: true,
    title: 'midstream.pcapng: byte 0, and what came before it',
    async run(ctx) {
      const { answer } = await ctx.load('transfer/06-midstream.mjs');
      const zero = answer?.byteZero ?? {};
      if (zero.c2s == null || zero.s2c == null || answer.knowsBytesBefore == null) {
        throw notWritten('answer', 'a value is still null');
      }
      const t = truth(MID);
      const s = t.streams[0];
      const { analysis } = await analyseFor(ctx, 6, MID);
      const firstSeq = {};
      for (const p of analysis.packets) {
        if (p.transport?.proto !== 'tcp') continue;
        const side = endpoint(p, 'src') === s.client ? 'c2s' : 's2c';
        firstSeq[side] ??= p.transport.seq;
      }
      same(MID, 'answer.byteZero.c2s', zero.c2s, firstSeq.c2s);
      same(MID, 'answer.byteZero.s2c', zero.s2c, firstSeq.s2c);
      same(MID, 'answer.knowsBytesBefore', answer.knowsBytesBefore, false);
      const stream = analysis.streams.filter(Boolean)[0];
      for (const side of ['c2s', 's2c']) {
        const wrote = fromB64(s[side]).subarray(t.absent[side]);
        compareBytes(MID, `${side} bytes from byte 0 on`, stream?.[side]?.bytes(), wrote);
      }
      compareFields(MID, analysis.packets, planColumns(6, MID),
        expectedText(`${MID}.fields.tsv`));
      return 'both directions';
    },
  },
];
