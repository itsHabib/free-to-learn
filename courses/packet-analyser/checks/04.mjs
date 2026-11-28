// Lesson 4 checks: inetSum on its own (odd length, a starting value, a
// sum that needs two carry folds), every checksum status in four
// captures, the crafted cases against the sender's statement, a frame
// with Ethernet padding in layers.pcapng; the NAT transfer.
import {
  analyseFor, compareFields, expectedText, planColumns, truth, fail,
  same, captureBytes,
} from './common.mjs';

// The lab's own Internet checksum, to judge inetSum by.
function sum16(bytes, start, end, init = 0) {
  let sum = init;
  for (let i = start; i < end; i += 2) {
    sum += (bytes[i] << 8) | (i + 1 < end ? bytes[i + 1] : 0);
  }
  while (sum > 0xffff) sum = (sum & 0xffff) + Math.floor(sum / 0x10000);
  return sum;
}

const words = (...ws) => Uint8Array.from(ws.flatMap((w) => [w >> 8, w & 255]));

// [label, bytes, start, end, init]
function sumCases() {
  const big = new Uint8Array(4000).fill(0xff);
  return [
    ['four words', words(0x4500, 0x0073, 0x0000, 0x4000), 0, 8, 0],
    ['an odd length: the last byte is the high half', Uint8Array.from([1, 2, 3]), 0, 3, 0],
    ['a slice from byte 2 to byte 7', Uint8Array.from([9, 9, 1, 2, 3, 4, 5, 9]), 2, 7, 0],
    ['a starting value', words(0x1234, 0x5678), 0, 4, 0x0101],
    ['one carry fold', words(0xffff, 0x0001), 0, 4, 0],
    ['two carry folds: 0x2fffe folds to 0x10000, then to 1',
      words(0xffff, 0xffff, 0xffff, 0x0001), 0, 8, 0],
    ['two carry folds from a large starting value', words(0xffff), 0, 2, 0x2ffff],
    ['4,000 bytes of 0xff', big, 0, big.length, 0],
    ['an empty range', words(0x1234), 1, 1, 7],
  ];
}

// checksums.pcapng frame 2: the TCP segment with its checksum field
// set to zero, summed after the pseudo-header: two folds needed.
async function zeroFieldCase(ctx) {
  const { analysis } = await analyseFor(ctx, 3, 'checksums.pcapng');
  const p = analysis.packets[1];
  const data = Uint8Array.from(p.data);
  const t = p.transport;
  data[t.start + 16] = 0;
  data[t.start + 17] = 0;
  const len = t.end - t.start;
  const pseudo = sum16(data, p.ip.start + 12, p.ip.start + 20) + 6 + len;
  return ['checksums.pcapng frame 2, checksum field zeroed', data,
    t.start, t.end, pseudo];
}

const fieldsCase = (id, name, title) => ({
  id, title,
  async run(ctx) {
    const { analysis } = await analyseFor(ctx, 4, name);
    return compareFields(name, analysis.packets, planColumns(4, name),
      expectedText(`${name}.fields.tsv`));
  },
});

const STATUS = {
  0: 'bad', 1: 'good', 2: 'unverified', 3: 'not present', 4: 'illegal',
};

export const cases = [
  {
    id: '4.inetSum',
    title: 'inetSum: odd lengths, starting values, two carry folds',
    async run(ctx) {
      const { inetSum } = await ctx.peek('checksum.mjs');
      const all = sumCases();
      const judge = ([label, bytes, start, end, init]) => {
        const want = sum16(bytes, start, end, init);
        const got = inetSum(bytes, start, end, init);
        if (got === want) return;
        fail({ capture: 'inetSum', field: label,
          expected: `0x${want.toString(16)}`,
          got: typeof got === 'number' ? `0x${got.toString(16)}` : String(got) });
      };
      all.forEach(judge);
      judge(await zeroFieldCase(ctx));
      return `${all.length + 1} sums`;
    },
  },
  {
    id: '4.crafted',
    title: 'checksums.pcapng: each crafted case has its stated status',
    async run(ctx) {
      const name = 'checksums.pcapng';
      const { analysis } = await analyseFor(ctx, 4, name);
      for (const c of truth(name).frames) {
        const p = analysis.packets[c.number - 1];
        for (const layer of ['ip', 'tcp', 'udp']) {
          if (c[layer] === undefined) continue;
          const got = p.fields[`${layer}.checksum.status`]?.[0] ?? null;
          if (got === c[layer]) continue;
          fail({ capture: name, frame: c.number, field: `${layer}.checksum.status`,
            expected: `${c[layer]} (${STATUS[c[layer]] ?? 'no checksum'}): ${c.case}`,
            got: got === null ? '(absent)' : `${got} (${STATUS[got] ?? '?'})` });
        }
      }
      return `${truth(name).frames.length} cases`;
    },
  },
  {
    id: '4.padded',
    title: 'layers.pcapng: a padded frame\'s checksum covers the segment only',
    async run(ctx) {
      // Frame 24 is padded to 60 bytes; every checksum here is correct.
      const name = 'layers.pcapng';
      const { analysis } = await analyseFor(ctx, 4, name);
      let n = 0;
      for (const p of analysis.packets) {
        for (const layer of ['tcp', 'udp']) {
          const got = p.fields[`${layer}.checksum.status`]?.[0];
          if (got === undefined) continue;
          n++;
          if (got === 1) continue;
          fail({ capture: name, frame: p.number, field: `${layer}.checksum.status`,
            expected: '1 (good)', got: `${got} (${STATUS[got] ?? '?'})` });
        }
      }
      return `${n} checksums`;
    },
  },
  fieldsCase('4.harbour', 'harbour.pcapng', 'harbour.pcapng: every checksum good'),
  fieldsCase('4.checksums', 'checksums.pcapng', 'checksums.pcapng: every status'),
  fieldsCase('4.offload', 'offload.pcapng', 'offload.pcapng: every status'),
  fieldsCase('4.nat', 'nat.pcapng', 'nat.pcapng: every status'),
  {
    id: '4.t.nat',
    transfer: true,
    title: 'nat.pcapng: the packets changed in flight, the field, the address',
    async run(ctx) {
      const name = 'nat.pcapng';
      const t = truth(name);
      const mod = await ctx.load('transfer/04-nat.mjs');
      const { analysis } = await analyseFor(ctx, 4, name);
      same(name, 'changedInFlight(packets)',
        mod.changedInFlight(analysis.packets), t.stale);
      same(name, 'changedField()', mod.changedField(), 'ip.src');
      // The answer is never printed: a wrong address fails with what
      // the right one must satisfy.
      const net = `${t.originalSource.split('.').slice(0, 3).join('.')}.0/24`;
      for (const n of t.stale) {
        const got = mod.hiddenSource(analysis.packets[n - 1]);
        if (got === t.originalSource) continue;
        fail({ capture: name, frame: n, field: 'hiddenSource(packet)',
          expected: `the address in ${net} that, put back as the source `
            + 'in the pseudo-header, makes the TCP checksum verify',
          got: JSON.stringify(got ?? null) });
      }
      return `${t.stale.length} packets`;
    },
  },
];

export { sum16, captureBytes };
