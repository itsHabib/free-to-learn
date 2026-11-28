// Lesson 5 checks: fill, through IPv4 reassembly of fragments.pcapng
// under both policies, the datagrams against what each sender wrote,
// and 1,000 seeded schedules; a crafted last fragment the snap length
// cut; frag-edge.pcapng (transfer).
import {
  analyseFor, compareFields, expectedText, planColumns, truth, fail,
  same, fromB64, compareBytes, notWritten,
} from './common.mjs';
import { schedules } from './schedule.mjs';

const FRAG = 'fragments.pcapng';
const EDGE = 'frag-edge.pcapng';
export const SCHEDULES = 1000;
export const SEED = 5;

const hex = (n) => `0x${n.toString(16)}`;
const keyOf = (d) => `${d.src} ${d.dst} ${d.proto} ${d.id}`;

function findDatagram(capture, datagrams, want, policy) {
  const got = datagrams.find((d) => keyOf(d) === keyOf(want));
  if (got) return got;
  return fail({ capture, field: 'datagram', frame: want.frames.at(-1),
    expected: `datagram ${hex(want.id)} from ${want.src} (protocol ${want.proto})`,
    got: `none with that key under policy ${policy}` });
}

// The rebuilt datagrams under one policy against the truth file.
async function datagramsAgainstTruth(ctx, name, policy, { complete, conflicts }) {
  const { analysis } = await analyseFor(ctx, 5, name, { policy });
  const wanted = truth(name).datagrams.filter((d) => d.complete === complete);
  for (const want of wanted) {
    const got = findDatagram(name, analysis.datagrams, want, policy);
    const at = { frame: want.frames.at(-1) };
    same(name, `datagram ${hex(want.id)} complete`, got.complete, complete, at);
    if (!complete) {
      const holes = (got.holes ?? []).map(([a, b]) => [a, b === Infinity ? null : b]);
      same(name, `datagram ${hex(want.id)} holes`, holes, want.missing, at);
      continue;
    }
    const bytes = policy === 'last' && want.last ? want.last : want.bytes;
    compareBytes(name, `datagram ${hex(want.id)} under policy ${policy}`,
      got.bytes, fromB64(bytes), at);
    if (conflicts) {
      same(name, `datagram ${hex(want.id)} conflicting bytes`, got.conflicts,
        want.conflicts, at);
    }
  }
  return `${wanted.length} datagram${wanted.length === 1 ? '' : 's'}`;
}

// ------------------------------------------------------ the schedules

function grow(dg, length) {
  if (dg.bytes.length >= length) return;
  const bigger = new Uint8Array(Math.max(length, dg.bytes.length * 2));
  bigger.set(dg.bytes);
  dg.bytes = bigger;
}

// One schedule through `fill`, as Defrag.add calls it.
export function fillSchedule(fill, s, policy) {
  const dg = {
    key: `schedule ${s.seed}`, bytes: new Uint8Array(0),
    holes: [[0, Infinity]], length: null, frames: [], conflicts: 0,
  };
  let conflicts = 0;
  for (const item of s.items) {
    grow(dg, item.offset + item.bytes.length);
    conflicts += fill(dg, item.offset, item.bytes, item.more, policy);
  }
  const done = dg.holes.length === 0 && dg.length !== null;
  return { done, bytes: done ? dg.bytes.slice(0, dg.length) : null, conflicts };
}

function scheduleProblem(s, policy, out) {
  const want = policy === 'last' ? s.last : s.truth;
  if (!out.done) return 'never completed';
  if (!Buffer.from(out.bytes).equals(Buffer.from(want))) {
    return `bytes differ from ${policy === 'last' ? 'the last copies' : 'what the sender wrote'}`;
  }
  if (out.conflicts !== s.conflicts) {
    return `${out.conflicts} conflicting bytes counted, ${s.conflicts} sent`;
  }
  return null;
}

// ------------------------------------------- a fragment cut short

// One Ethernet frame holding an IPv4 fragment of `datagram`, from
// byte `offset` for `length` bytes; `keep` bytes of the frame were
// captured (all of them when omitted).
function fragmentRecord(number, datagram, offset, length, more, keep) {
  const frame = new Uint8Array(14 + 20 + length);
  frame.set([2, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 1, 0x08, 0x00]);
  const ip = [0x45, 0, 0, 0, 0x50, 0x01, 0, 0, 64, 17, 0, 0,
    192, 0, 2, 1, 192, 0, 2, 2];
  frame.set(ip, 14);
  frame[16] = (20 + length) >> 8;
  frame[17] = (20 + length) & 255;
  const word = (more ? 0x2000 : 0) | (offset / 8);
  frame[20] = word >> 8;
  frame[21] = word & 255;
  let sum = 0;
  for (let i = 14; i < 34; i += 2) sum += (frame[i] << 8) | frame[i + 1];
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  frame[24] = (~sum >> 8) & 255;
  frame[25] = ~sum & 255;
  frame.set(datagram.subarray(offset, offset + length), 34);
  const data = frame.subarray(0, keep ?? frame.length);
  return { number, time: BigInt(number) * 1000n, link: 1, iface: 0,
    caplen: data.length, origlen: frame.length, data };
}

// ---------------------------------------------------- the transfer

// The frame whose bytes policy 'last' keeps where 0x4001's copies
// disagree: the overlapping fragment, found from the capture itself.
async function lastFrame(ctx) {
  const { analysis } = await analyseFor(ctx, 3, EDGE);
  const want = truth(EDGE).datagrams[0];
  const first = fromB64(want.bytes);
  const last = fromB64(want.last);
  const at = first.findIndex((b, i) => b !== last[i]);
  for (const n of [...want.frames].reverse()) {
    const p = analysis.packets[n - 1];
    const offset = p.fields['ip.frag_offset'][0];
    const len = p.payload.length;
    if (at >= offset && at < offset + len) return n;
  }
  return null;
}

export const cases = [
  fieldsCase('5.fields-first', FRAG, 'first',
    'fragments.pcapng: fragment fields under policy first'),
  fieldsCase('5.fields-last', FRAG, 'last',
    'fragments.pcapng: fragment fields under policy last'),
  {
    id: '5.rebuilt',
    title: 'every complete datagram equals what its sender wrote',
    run: (ctx) => datagramsAgainstTruth(ctx, FRAG, 'first',
      { complete: true, conflicts: false }),
  },
  {
    id: '5.policy',
    title: "policy last keeps the last copy; conflicts are counted",
    async run(ctx) {
      await datagramsAgainstTruth(ctx, FRAG, 'first', { complete: true, conflicts: true });
      return datagramsAgainstTruth(ctx, FRAG, 'last', { complete: true, conflicts: true });
    },
  },
  {
    id: '5.incomplete',
    title: 'a datagram missing bytes is reported with its holes',
    run: (ctx) => datagramsAgainstTruth(ctx, FRAG, 'first',
      { complete: false, conflicts: false }),
  },
  {
    id: '5.cut-final',
    title: 'a last fragment the snap length cut leaves its tail a hole',
    async run(ctx) {
      const { Defrag } = await ctx.peek('ipfrag.mjs');
      const { dissect } = await ctx.peek('layers.mjs');
      // Made here: a 200-byte datagram in two fragments, 0 to 103 and
      // 104 to 199. The last one arrives first with only 40 of its 96
      // bytes captured, then whole.
      const datagram = Uint8Array.from({ length: 200 },
        (_, i) => (i * 7) & 255);
      const steps = [
        { rec: fragmentRecord(1, datagram, 104, 96, false, 74),
          holes: [[0, 104], [144, 200]] },
        { rec: fragmentRecord(2, datagram, 0, 104, true), holes: [[144, 200]] },
        { rec: fragmentRecord(3, datagram, 104, 96, false), holes: null },
      ];
      const name = 'crafted fragments';
      const defrag = new Defrag({ policy: 'first' });
      for (const { rec, holes } of steps) {
        const out = defrag.add(dissect(rec), rec);
        const at = { frame: rec.number };
        if (holes) {
          same(name, 'datagram 0x5001 complete', out.datagram !== null, false, at);
          const open = defrag.pending().find((d) => d.key === out.key);
          const sorted = (list) => list && [...list].sort((a, b) => a[0] - b[0]);
          same(name, 'datagram 0x5001 holes', sorted(open?.holes ?? null),
            holes, at);
          continue;
        }
        same(name, 'datagram 0x5001 complete', out.datagram !== null, true, at);
        compareBytes(name, 'datagram 0x5001', out.datagram, datagram, at);
      }
      return `${steps.length} fragments`;
    },
  },
  {
    id: '5.schedules',
    title: `${SCHEDULES.toLocaleString('en-US')} seeded schedules, both policies`,
    limitMs: 60000,
    async run(ctx) {
      const { fill } = await ctx.peek('ipfrag.mjs');
      const bad = [];
      for (const s of schedules(SEED, SCHEDULES, 'ip')) {
        for (const policy of ['first', 'last']) {
          const why = scheduleProblem(s, policy, fillSchedule(fill, s, policy));
          if (why) bad.push({ seed: s.seed, policy, why });
        }
      }
      if (bad.length) {
        const b = bad[0];
        fail({ capture: `schedule ${b.seed}`, field: `datagram under policy ${b.policy}`,
          expected: 'the sender\'s bytes, every conflict counted', got: b.why,
          more: bad.length - 1,
          message: `${bad.length} of ${SCHEDULES * 2} rebuilds wrong` });
      }
      return `${SCHEDULES * 2} rebuilds`;
    },
  },
  {
    id: '5.t.prediction',
    transfer: true,
    title: 'your prediction for frag-edge.pcapng',
    async run(ctx) {
      const { prediction: p } = await ctx.load('transfer/05-frag-edge.mjs');
      const keys = ['conflictsFirst', 'conflictsLast', 'lastFrom', 'pendingHoles'];
      const empty = keys.find((k) => p?.[k] === null || p?.[k] === undefined);
      if (empty) throw notWritten('prediction', `${empty} is still null`);
      const t = truth(EDGE);
      const late = t.late[0];
      same(EDGE, 'prediction.conflictsFirst', p.conflictsFirst, t.datagrams[0].conflicts);
      same(EDGE, 'prediction.conflictsLast', p.conflictsLast, t.datagrams[0].conflicts);
      same(EDGE, 'prediction.lastFrom', p.lastFrom, await lastFrame(ctx));
      same(EDGE, 'prediction.pendingHoles', p.pendingHoles,
        [[0, late.offset], [late.offset + late.length, null]]);
      return '4 answers';
    },
  },
  {
    id: '5.t.frag-edge',
    transfer: true,
    title: 'frag-edge.pcapng: your Defrag on both overlaps',
    async run(ctx) {
      for (const policy of ['first', 'last']) {
        const { analysis } = await analyseFor(ctx, 5, EDGE, { policy });
        const suffix = policy === 'last' ? '-last' : '';
        compareFields(EDGE, analysis.packets, planColumns(5, EDGE, policy),
          expectedText(`${EDGE}.fields${suffix}.tsv`));
        await datagramsAgainstTruth(ctx, EDGE, policy, { complete: true, conflicts: true });
      }
      return 'both policies';
    },
  },
];

function fieldsCase(id, name, policy, title) {
  return {
    id, title,
    async run(ctx) {
      const { analysis } = await analyseFor(ctx, 5, name, { policy });
      const suffix = policy === 'last' ? '-last' : '';
      return compareFields(name, analysis.packets, planColumns(5, name, policy),
        expectedText(`${name}.fields${suffix}.tsv`));
    },
  };
}
