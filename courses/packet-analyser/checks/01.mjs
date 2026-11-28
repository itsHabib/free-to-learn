// Lesson 1 checks: pcapHeader and readPcap on the four harbour files,
// a cut file and a snaplen file; the raw-IP transfer.
import {
  captureBytes, expectedJson, fail, same, b64, truth, SEE,
} from './common.mjs';

const TIMES = SEE(1, 'Times as BigInt nanoseconds');
const RECORDS = SEE(1, 'Walk the records');

const FOUR = ['harbour-le-usec.pcap', 'harbour-le-nsec.pcap',
  'harbour-be-usec.pcap', 'harbour-be-nsec.pcap'];

// The expected Capture, from the expected file, and the learner's.
// `skipTime`: interfaces whose records' times are left to another case.
// `see`: { time, data }, the sections a wrong time or wrong data point to.
export function compareRecords(name, capture, { comment = false, skipTime = [], see = {} } = {}) {
  const want = expectedJson(`${name}.records.json`);
  if (!capture || !Array.isArray(capture.records)) {
    fail({ capture: name, field: 'records', expected: 'a Capture with records',
      got: String(capture) });
  }
  if (capture.records.length !== want.records.length) {
    fail({ capture: name, field: 'records', expected: `${want.records.length} records`,
      got: `${capture.records.length} records` });
  }
  want.records.forEach((w, i) => compareRecord(name, capture.records[i], w, comment,
    skipTime.includes(w.iface), see));
  return `${want.records.length} records`;
}

// Lengths and numbering first: a wrong byte order shows there, and
// points to the case's own section. A time that is wrong only after
// them points to the time section, the data to the record walk.
function compareRecord(name, got, w, comment, skipTime, see) {
  const at = { capture: name, record: w.number };
  const pairs = [
    ['caplen', got.caplen, w.caplen], ['origlen', got.origlen, w.origlen],
    ['iface', got.iface, w.iface], ['link', got.link, w.link],
    ['number', got.number, w.number],
    ['time', String(got.time), w.time, see.time],
    ['data', got.data ? b64(got.data) : String(got.data), w.data, see.data],
  ];
  if (comment) pairs.push(['comment', got.comment, w.comment]);
  for (const [field, g, e, where] of pairs) {
    if (field === 'time' && typeof got.time !== 'bigint') {
      fail({ ...at, field: 'time', expected: 'a BigInt of nanoseconds',
        got: `${typeof got.time} ${got.time}`, ...(see.time ? { see: see.time } : {}) });
    }
    if (g === e || (skipTime && field === 'time')) continue;
    const long = field === 'data';
    fail({ ...at, field, expected: long ? `${e.length} base64 characters` : e,
      got: long ? `different bytes (${String(g).length} base64 characters)` : g,
      ...(where ? { see: where } : {}) });
  }
}

export function compareProblems(name, capture) {
  const want = expectedJson(`${name}.records.json`).problems;
  same(name, 'problems', capture.problems, want);
}

const readPcapOf = async (ctx, name) => {
  const { readPcap } = await ctx.peek('capture.mjs');
  return readPcap(captureBytes(name));
};

const recordsCase = (name, id, title) => ({
  id, title,
  async run(ctx) {
    const capture = await readPcapOf(ctx, name);
    const note = compareRecords(name, capture, { see: { time: TIMES, data: RECORDS } });
    compareProblems(name, capture);
    return note;
  },
});

const view = (bytes) =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

export const cases = [
  {
    id: '1.magic',
    title: 'pcapHeader reads byte order, time unit, snaplen and link type',
    async run(ctx) {
      const { pcapHeader } = await ctx.peek('capture.mjs');
      for (const name of FOUR) {
        const want = { little: name.includes('-le-'),
          nano: name.includes('nsec'), snaplen: 65535, link: 1 };
        const got = pcapHeader(view(captureBytes(name)));
        for (const key of Object.keys(want)) {
          same(name, key, got?.[key], want[key]);
        }
      }
      const junk = new Uint8Array(24).fill(0x11);
      let message = null;
      try {
        pcapHeader(view(junk));
      } catch (error) {
        message = error.message;
      }
      if (message !== 'not a pcap file: magic 0x11111111') {
        fail({ capture: '24 bytes of 0x11', field: 'error',
          expected: '"not a pcap file: magic 0x11111111"',
          got: message === null ? 'no error' : `"${message}"` });
      }
      return '4 files and one that is not pcap';
    },
  },
  recordsCase('harbour-le-usec.pcap', '1.le-usec',
    'little-endian, microseconds: every record'),
  recordsCase('harbour-be-usec.pcap', '1.be-usec',
    'big-endian, microseconds: every record'),
  recordsCase('harbour-le-nsec.pcap', '1.le-nsec',
    'little-endian, nanoseconds: every record'),
  recordsCase('harbour-be-nsec.pcap', '1.be-nsec',
    'big-endian, nanoseconds: every record'),
  {
    id: '1.time-type',
    title: 'times are BigInt nanoseconds, exact past 2^53',
    async run(ctx) {
      const capture = await readPcapOf(ctx, 'harbour-le-nsec.pcap');
      const times = truth('harbour-le-nsec.pcap').times;
      capture.records.forEach((rec, i) => {
        const want = BigInt(times[i]);
        if (rec.time === want) return;
        fail({ capture: 'harbour-le-nsec.pcap', record: i + 1, field: 'time',
          expected: `${want}n`, got: `${typeof rec.time} ${rec.time}` });
      });
      return `${times.length} times`;
    },
  },
  recordsCase('cut.pcap', '1.cut', 'a file cut inside a record'),
  recordsCase('snap.pcap', '1.snap', 'snaplen 96: caplen below origlen'),
  recordsCase('raw-ip.pcap', '1.raw-ip', 'link type 101 records'),
  {
    id: '1.t.raw-ip',
    transfer: true,
    title: 'ipStart: where the IP header starts, raw IP and Ethernet',
    async run(ctx) {
      const { ipStart } = await ctx.load('transfer/01-raw-ip.mjs');
      let n = 0;
      for (const [name, link, at] of [['raw-ip.pcap', 101, 0],
        ['harbour-le-usec.pcap', 1, 14]]) {
        const capture = await readPcapOf(ctx, name);
        for (const rec of capture.records) {
          const b = rec.data[at];
          const want = { at, version: b >> 4, headerLength: (b & 15) * 4 };
          const got = ipStart(link, rec.data);
          for (const key of Object.keys(want)) {
            same(name, `ipStart(${link}, record).${key}`, got?.[key],
              want[key], { record: rec.number });
          }
          n++;
        }
      }
      const unknown = ipStart(147, new Uint8Array(40));
      same('a record of link type 147', 'ipStart(147, record)', unknown, null);
      return `${n} records and one unknown link type`;
    },
  },
];
