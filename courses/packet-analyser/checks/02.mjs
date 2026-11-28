// Lesson 2 checks: resolution and readPcapng on harbour.pcapng,
// two-ports.pcapng (two interfaces, an unknown block and option, a
// big-endian section) and layers.pcapng; packet comments (transfer).
import {
  captureBytes, expectedJson, fail, same, truth, notWritten,
} from './common.mjs';
import { compareRecords, compareProblems } from './01.mjs';

const read = async (ctx, name) => {
  const { readCapture } = await ctx.peek('capture.mjs');
  return readCapture(captureBytes(name));
};

const TWO = 'two-ports.pcapng';

function compareInterfaces(name, capture) {
  const want = expectedJson(`${name}.records.json`).interfaces;
  same(name, 'interfaces', capture.interfaces?.length, want.length);
  want.forEach((w, i) => {
    const g = capture.interfaces[i];
    for (const key of ['link', 'snaplen', 'name']) {
      same(name, `interface ${i} ${key}`, g?.[key], w[key]);
    }
    same(name, `interface ${i} unitsPerSecond`, String(g?.unitsPerSecond),
      w.unitsPerSecond);
  });
}

export const cases = [
  {
    id: '2.resolution',
    title: 'resolution: if_tsresol in powers of ten and of two',
    async run(ctx) {
      const { resolution } = await ctx.peek('capture.mjs');
      const table = [[6, 1_000_000n], [9, 1_000_000_000n], [0, 1n],
        [3, 1000n], [0x80 | 20, 1_048_576n], [0x80 | 10, 1024n],
        [0x80, 1n]];
      for (const [code, want] of table) {
        const got = resolution(code);
        if (got === want) continue;
        fail({ capture: 'if_tsresol', field: `resolution(0x${code.toString(16)})`,
          expected: `${want}n`, got: `${typeof got} ${got}` });
      }
      return `${table.length} values`;
    },
  },
  {
    id: '2.harbour',
    title: 'harbour.pcapng gives the same records as the pcap files',
    async run(ctx) {
      const capture = await read(ctx, 'harbour.pcapng');
      compareInterfaces('harbour.pcapng', capture);
      const note = compareRecords('harbour.pcapng', capture);
      compareProblems('harbour.pcapng', capture);
      return note;
    },
  },
  {
    id: '2.skip-unknown',
    title: 'two-ports.pcapng: an unknown block and option are skipped',
    async run(ctx) {
      const capture = await read(ctx, TWO);
      const want = truth(TWO).packets;
      same(TWO, 'records', capture.records?.length, want.length);
      want.forEach((p, i) => {
        same(TWO, 'iface', capture.records[i].iface, p.iface,
          { record: p.number });
      });
      return `${want.length} records`;
    },
  },
  {
    id: '2.interfaces',
    title: 'two-ports.pcapng: each interface keeps its own time unit',
    async run(ctx) {
      const capture = await read(ctx, TWO);
      compareInterfaces(TWO, capture);
      const want = truth(TWO).packets;
      want.forEach((p, i) => {
        const got = capture.records[i]?.time;
        if (got === BigInt(p.recordedNs)) return;
        fail({ capture: TWO, record: p.number, field: 'time',
          expected: `${p.recordedNs}n (interface ${p.iface})`,
          got: `${typeof got} ${got}` });
      });
      return `${capture.interfaces.length} interfaces`;
    },
  },
  {
    id: '2.second-section',
    title: 'two-ports.pcapng: every record, the big-endian section too',
    async run(ctx) {
      const capture = await read(ctx, TWO);
      // A wrong time unit is 2.interfaces' failure, which points to the
      // section that teaches it: here, those interfaces' times are skipped.
      const units = expectedJson(`${TWO}.records.json`).interfaces;
      const skipTime = units.map((w, i) => i).filter((i) =>
        String(capture.interfaces?.[i]?.unitsPerSecond) !== units[i].unitsPerSecond);
      const note = compareRecords(TWO, capture, { skipTime });
      compareProblems(TWO, capture);
      return note;
    },
  },
  {
    id: '2.layers',
    title: 'layers.pcapng: every record',
    async run(ctx) {
      const capture = await read(ctx, 'layers.pcapng');
      const note = compareRecords('layers.pcapng', capture);
      compareProblems('layers.pcapng', capture);
      return note;
    },
  },
  {
    id: '2.t.comments',
    transfer: true,
    title: "packetComment: each packet's opt_comment",
    async run(ctx) {
      const text = ctx.text('peek/capture.mjs');
      const stub = /return null; \/\/ not written yet: lesson 2/.test(text);
      const capture = await read(ctx, TWO);
      const want = truth(TWO).packets;
      if (stub && !capture.records.some((r) => r.comment !== null)) {
        throw notWritten('packetComment', 'it still returns null');
      }
      want.forEach((p, i) => {
        same(TWO, 'comment', capture.records[i].comment, p.comment,
          { record: p.number });
      });
      const harbour = await read(ctx, 'harbour.pcapng');
      harbour.records.forEach((r) => same('harbour.pcapng', 'comment',
        r.comment, null, { record: r.number }));
      const shown = want.filter((p) => p.comment !== null).length;
      return `${shown} comments, ${want.length - shown} records without`;
    },
  },
];
