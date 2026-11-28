// Lesson 3 checks: the dissector chain's fields on harbour.pcapng and
// layers.pcapng (802.1Q, IPv4 options, TCP options, IPv6 extension
// headers, a frame that ends inside its IP header); the NS flag bit in
// tcp-edges.pcapng; IPv4 fragments in fragments.pcapng, whose
// transport header waits for lesson 5; ARP (transfer).
import {
  analyseFor, compareFields, expectedText, planColumns, truth, fail,
  readTsv, cell, report, notWritten, captureBytes, compareBytes,
} from './common.mjs';

const LAYERS = 'layers.pcapng';
const isArp = (name) => name === 'arp' || name.startsWith('arp.');

// Compares only the frames in `frames` (1-based, inclusive ranges).
function compareSome(capture, packets, columns, text, ranges) {
  const { head, rows } = readTsv(text);
  const inRange = (n) => ranges.some(([a, b]) => n >= a && n <= b);
  const diffs = [];
  rows.forEach((row, i) => {
    if (!inRange(i + 1)) return;
    for (const name of columns) {
      const want = row[head.indexOf(name)] ?? '';
      const got = cell(packets[i], name);
      if (want !== got) diffs.push({ frame: i + 1, field: name, want, got });
    }
  });
  report(capture, diffs);
}

const kindRanges = (pattern) => truth(LAYERS).kinds
  .filter((k) => pattern.test(k.kind)).map((k) => k.frames);

async function packetsOf(ctx, name) {
  const { analysis } = await analyseFor(ctx, 3, name);
  return analysis.packets;
}

export const cases = [
  {
    id: '3.harbour-fields',
    title: 'harbour.pcapng: Ethernet, IPv4, UDP and TCP fields',
    async run(ctx) {
      const name = 'harbour.pcapng';
      const columns = planColumns(3, name).filter((c) => !isArp(c));
      const packets = await packetsOf(ctx, name);
      return compareFields(name, packets, columns,
        expectedText(`${name}.fields.tsv`));
    },
  },
  {
    id: '3.lengths',
    title: 'layers.pcapng: IPv4 options and TCP options',
    async run(ctx) {
      const columns = planColumns(3, LAYERS).filter((c) => !isArp(c));
      const packets = await packetsOf(ctx, LAYERS);
      const ranges = kindRanges(/IPv4 options|IHL|options/);
      compareSome(LAYERS, packets, columns,
        expectedText(`${LAYERS}.fields.tsv`), ranges);
      return `${ranges.length} groups of frames`;
    },
  },
  {
    id: '3.layers-fields',
    title: 'layers.pcapng: every frame, VLAN tags and IPv6 included',
    async run(ctx) {
      const columns = planColumns(3, LAYERS).filter((c) => !isArp(c));
      const packets = await packetsOf(ctx, LAYERS);
      return compareFields(LAYERS, packets, columns,
        expectedText(`${LAYERS}.fields.tsv`));
    },
  },
  {
    id: '3.malformed',
    title: 'a frame that ends inside its IP header is marked malformed',
    async run(ctx) {
      const packets = await packetsOf(ctx, LAYERS);
      for (const m of truth(LAYERS).malformed) {
        const p = packets[m.frame - 1];
        const want = `frame ends at byte ${m.endsAt} inside the ${m.inside} header`;
        if (p?.malformed !== want) {
          fail({ capture: LAYERS, frame: m.frame, field: 'malformed',
            expected: `"${want}"`, got: JSON.stringify(p?.malformed ?? null) });
        }
        if (p.fields['ip.src'] || p.transport) {
          fail({ capture: LAYERS, frame: m.frame, field: 'ip.src',
            expected: '(absent): nothing read past the frame',
            got: p.fields['ip.src']?.join(',') ?? 'a transport header' });
        }
      }
      return `${truth(LAYERS).malformed.length} frame`;
    },
  },
  {
    id: '3.flags',
    title: 'tcp-edges.pcapng: all 12 flag bits, NS in byte 12 included',
    async run(ctx) {
      const name = 'tcp-edges.pcapng';
      const { frame, flags } = truth(name).ns;
      const packets = await packetsOf(ctx, name);
      const got = packets[frame - 1]?.transport?.flags;
      const hex = (v) => (typeof v === 'number' ? `0x${v.toString(16)}` : String(v));
      if (got !== flags) {
        fail({ capture: name, frame, field: 'tcp.flags', expected: hex(flags),
          got: hex(got) });
      }
      return `frame ${frame}`;
    },
  },
  {
    id: '3.fragments',
    title: 'fragments.pcapng: a fragment stops the chain at IP',
    async run(ctx) {
      // Every frame here is an IPv4 fragment. Its payload is a piece of
      // a datagram, so nothing in it is decoded as TCP or UDP; the
      // first fragment's leading bytes wait for lesson 5 as well.
      const name = 'fragments.pcapng';
      const { readCapture } = await ctx.peek('capture.mjs');
      const { dissect } = await ctx.peek('layers.mjs');
      let n = 0;
      for (const rec of readCapture(captureBytes(name)).records) {
        const p = dissect(rec);
        if (p.ip?.version !== 4) {
          fail({ capture: name, frame: p.number, field: 'packet.ip',
            expected: 'an IPv4 header (every frame here is a fragment)',
            got: p.ip ? `version ${p.ip.version}` : 'none: ipv4 returned before setting packet.ip' });
        }
        const more = p.fields['ip.flags.mf']?.[0];
        const offset = p.fields['ip.frag_offset']?.[0];
        if (p.ip?.version !== 4 || (!more && !offset)) continue;
        n++;
        const where = offset ? `at offset ${offset}` : 'the first';
        const layer = p.layers.find((l) => l === 'tcp' || l === 'udp');
        if (layer || p.transport) {
          fail({ capture: name, frame: p.number, field: layer ?? 'transport',
            expected: `(absent): ${where} fragment of a datagram`,
            got: `a ${layer ?? 'transport'} header decoded from its payload` });
        }
        const end = Math.min(p.ip.end, rec.data.length);
        compareBytes(name, 'payload', p.payload,
          rec.data.subarray(p.ip.payloadStart, end), { frame: p.number });
      }
      return `${n} fragments`;
    },
  },
  {
    id: '3.t.arp',
    transfer: true,
    title: 'arp: the ARP fields, from RFC 826',
    async run(ctx) {
      const text = ctx.text('peek/layers.mjs');
      const stub = /return null; \/\/ not written yet: lesson 3/.test(text);
      const packets = await packetsOf(ctx, LAYERS);
      const arpFields = packets.some((p) => p.fields['arp.opcode']);
      if (stub && !arpFields) throw notWritten('arp', 'it still returns null');
      const columns = ['frame.number', ...planColumns(3, LAYERS).filter(isArp)];
      const all = ['arp.hw.type', 'arp.proto.type', 'arp.hw.size',
        'arp.proto.size'];
      // Every ARP frame here maps IPv4 onto Ethernet: 6-byte hardware
      // addresses and 4-byte protocol addresses, as the frames say.
      const sizes = { 'arp.hw.size': 6, 'arp.proto.size': 4 };
      for (const p of packets.filter((x) => x.layers.includes('arp'))) {
        for (const name of all) {
          const got = p.fields[name];
          const ok = got?.length === 1
            && (sizes[name] === undefined || got[0] === sizes[name]);
          if (ok) continue;
          fail({ capture: LAYERS, frame: p.number, field: name,
            expected: sizes[name] === undefined ? 'one value' : String(sizes[name]),
            got: cell(p, name) || '(absent)' });
        }
      }
      compareFields(LAYERS, packets, columns, expectedText(`${LAYERS}.fields.tsv`));
      const arp = columns.filter(isArp);
      return `${packets.length} frames: ${arp.length} ARP fields against the expected file, ` +
        `and ${all.filter((n) => !arp.includes(n)).length} more on each ARP frame`;
    },
  },
];
