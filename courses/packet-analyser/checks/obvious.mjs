// The obvious versions each lesson's wall runs beside the learner's
// code, and the counts the walls print. Every count is of work or of
// wrong results, never of seconds, so a wall gives the same numbers on
// any computer.
import {
  captureBytes, expectedJson, expectedText, readTsv, cell, truth,
  analyseFor, fromB64, NOT_WRITTEN,
} from './common.mjs';
import { schedules } from './schedule.mjs';
import { Worker } from 'node:worker_threads';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fillSchedule, SCHEDULES as IP_COUNT, SEED as IP_SEED } from './05.mjs';
import { pushSchedule, SCHEDULES as TCP_COUNT, SEED as TCP_SEED } from './06.mjs';
import {
  countReads, eagerReads, READ_FILTER, READ_CAPTURE, READ_GATE, NEW_CASE_FIELDS,
} from './09.mjs';

const fmt = (n) => n.toLocaleString('en-US');
const pad = (text, n) => String(text).padEnd(n);
const left = (text, n) => String(text).padStart(n);

// Runs the learner's side of a wall; a hole becomes a sentence.
async function yours(work) {
  try {
    return await work();
  } catch (error) {
    const hole = NOT_WRITTEN.exec(String(error?.message));
    if (hole) return { hole: hole[1] };
    return { error: String(error?.message ?? error).split('\n')[0] };
  }
}

const said = (r) => (r.hole ? `not written yet (${r.hole})`
  : `stopped: ${r.error}`);

// ------------------------------------------------------- lesson 1

const FOUR = ['harbour-le-usec.pcap', 'harbour-le-nsec.pcap',
  'harbour-be-usec.pcap', 'harbour-be-nsec.pcap'];

// Little-endian and microseconds, whatever the magic number says.
export function obviousPcap(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const records = [];
  let at = 24;
  while (at + 16 <= bytes.length) {
    const seconds = view.getUint32(at, true);
    const fraction = view.getUint32(at + 4, true);
    const caplen = view.getUint32(at + 8, true);
    const origlen = view.getUint32(at + 12, true);
    if (at + 16 + caplen > bytes.length) break; // the length makes no sense
    const time = BigInt(seconds) * 1_000_000_000n + BigInt(fraction) * 1000n;
    records.push({ time, caplen, origlen });
    at += 16 + caplen;
  }
  return records;
}

// Fields (time, caplen, origlen) that differ from the expected file;
// a record missing counts all three.
export function wrongRecordFields(name, records) {
  let wrong = 0;
  for (const [i, w] of expectedJson(`${name}.records.json`).records.entries()) {
    const g = records[i];
    if (!g) { wrong += 3; continue; }
    wrong += String(g.time) !== w.time ? 1 : 0;
    wrong += g.caplen !== w.caplen ? 1 : 0;
    wrong += g.origlen !== w.origlen ? 1 : 0;
  }
  return wrong;
}

// A time computed as a Number: sec * 1e9 + fraction, rounded to the
// nearest Number above 2^53.
export function numberTimesWrong(name) {
  const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
  const bytes = captureBytes(name);
  const v = view(bytes);
  const want = expectedJson(`${name}.records.json`).records;
  let at = 24;
  let wrong = 0;
  for (const w of want) {
    const t = v.getUint32(at, true) * 1e9 + v.getUint32(at + 4, true);
    if (BigInt(t) !== BigInt(w.time)) wrong++;
    at += 16 + v.getUint32(at + 8, true);
  }
  return { wrong, of: want.length };
}

async function wall1(ctx) {
  const lines = ['The same 15 packets, written four ways. Fields wrong (time, caplen and',
    'origlen of 15 records: 45 fields):', '',
    `${pad('file', 24)}${left('obvious reader', 16)}${left('your readPcap', 16)}`];
  for (const name of FOUR) {
    const obvious = wrongRecordFields(name, obviousPcap(captureBytes(name)));
    const mine = await yours(async () => {
      const { readPcap } = await ctx.peek('capture.mjs');
      return wrongRecordFields(name, readPcap(captureBytes(name)).records);
    });
    const shown = typeof mine === 'number' ? mine : '-';
    lines.push(`${pad(name, 24)}${left(obvious, 16)}${left(shown, 16)}`);
    if (typeof mine !== 'number' && name === FOUR.at(-1)) {
      lines.push('', `Your readPcap: ${said(mine)}.`);
    }
  }
  const n = numberTimesWrong('harbour-le-nsec.pcap');
  lines.push('', `Times as a Number (seconds * 1e9 + fraction) on harbour-le-nsec.pcap: ${n.wrong} of ${n.of}`,
    'are rounded. Above 2^53 a Number steps by 256 ns at this date.');
  return lines;
}

// ------------------------------------------------------- lesson 2

// One interface, microseconds, little-endian; stops at a block type
// it does not know.
export function obviousPcapng(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const records = [];
  let at = 0;
  let stopped = null;
  while (at + 12 <= bytes.length) {
    const type = view.getUint32(at, true);
    const length = view.getUint32(at + 4, true);
    if (length < 12 || at + length > bytes.length) { stopped = `block at byte ${at}`; break; }
    if (type === 6) {
      const units = (BigInt(view.getUint32(at + 12, true)) << 32n) | BigInt(view.getUint32(at + 16, true));
      records.push({ time: units * 1000n, caplen: view.getUint32(at + 20, true),
        origlen: view.getUint32(at + 24, true) });
    } else if (type !== 0x0a0d0d0a && type !== 1) {
      stopped = `block type 0x${type.toString(16)} at byte ${at}`;
      break;
    }
    at += length;
  }
  return { records, stopped };
}

async function wall2(ctx) {
  const name = 'two-ports.pcapng';
  const want = expectedJson(`${name}.records.json`).records;
  const times = (records) => want.filter((w, i) => String(records[i]?.time) !== w.time).length;
  const obvious = obviousPcapng(captureBytes(name));
  const lines = [`${name}: ${want.length} records on two interfaces (nanoseconds, and 2^-20 s),`,
    'a block type the course made up, and a second section in the other byte order.', '',
    `${pad('', 22)}${left('records read', 14)}${left('times wrong', 13)}`,
    `${pad('obvious reader', 22)}${left(obvious.records.length, 14)}${left(times(obvious.records), 13)}`];
  const mine = await yours(async () => {
    const { readCapture } = await ctx.peek('capture.mjs');
    return readCapture(captureBytes(name)).records;
  });
  if (Array.isArray(mine)) {
    lines.push(`${pad('your readPcapng', 22)}${left(mine.length, 14)}${left(times(mine), 13)}`);
  } else {
    lines.push(`your readPcapng: ${said(mine)}`);
  }
  if (obvious.stopped) lines.push('', `The obvious reader stopped at the ${obvious.stopped}.`);
  return lines;
}

// ------------------------------------------------------- lesson 3

const FIXED = ['ip.src', 'ip.dst', 'ip.proto', 'ip.ttl', 'tcp.srcport',
  'tcp.dstport', 'tcp.seq_raw', 'tcp.len', 'udp.srcport', 'udp.dstport',
  'udp.length'];

// Ethernet 14 bytes, IPv4 20, TCP 20: every frame read at those offsets.
export function obviousLayers(data) {
  const u16 = (at) => (data[at] << 8) | data[at + 1];
  const u32 = (at) => u16(at) * 0x10000 + u16(at + 2);
  if (data.length < 42) return {};
  const ip = (at) => [...data.subarray(at, at + 4)].join('.');
  const proto = data[23];
  const f = { 'ip.src': ip(26), 'ip.dst': ip(30), 'ip.proto': proto, 'ip.ttl': data[22] };
  if (proto === 6 && data.length >= 54) {
    Object.assign(f, { 'tcp.srcport': u16(34), 'tcp.dstport': u16(36),
      'tcp.seq_raw': u32(38), 'tcp.len': u16(16) - 40 });
  }
  if (proto === 17) {
    Object.assign(f, { 'udp.srcport': u16(34), 'udp.dstport': u16(36), 'udp.length': u16(38) });
  }
  return f;
}

async function wall3(ctx) {
  const name = 'layers.pcapng';
  const { head, rows } = readTsv(expectedText(`${name}.fields.tsv`));
  const records = await yours(async () => {
    const { readCapture } = await ctx.peek('capture.mjs');
    return readCapture(captureBytes(name)).records;
  });
  if (!Array.isArray(records)) return [`The wall reads ${name} with your reader first: ${said(records)}.`];
  const mine = await yours(async () => (await analyseFor(ctx, 3, name)).analysis.packets);
  const lines = [`${name}: fields read at fixed offsets (Ethernet 14, IPv4 20, TCP 20) against`,
    `the expected file, ${FIXED.length} fields per frame, by kind of frame:`, '',
    `${pad('frames', 9)}${left('obvious', 8)}${left('yours', 8)}  kind`];
  for (const k of truth(name).kinds) {
    const [a, b] = k.frames;
    let obvious = 0;
    let own = 0;
    for (let n = a; n <= b; n++) {
      const row = rows[n - 1];
      const got = obviousLayers(records[n - 1].data);
      for (const f of FIXED) {
        const want = row[head.indexOf(f)] ?? '';
        obvious += String(got[f] ?? '') !== want ? 1 : 0;
        own += Array.isArray(mine) && cell(mine[n - 1], f) !== want ? 1 : 0;
      }
    }
    const shown = Array.isArray(mine) ? own : '-';
    lines.push(`${pad(`${a}-${b}`, 9)}${left(obvious, 8)}${left(shown, 8)}  ${k.kind}`);
  }
  if (!Array.isArray(mine)) lines.push('', `Yours: ${said(mine)}.`);
  return lines;
}

// ------------------------------------------------------- lesson 4

async function wall4(ctx) {
  const name = 'offload.pcapng';
  const got = await yours(async () => (await analyseFor(ctx, 4, name)).analysis.packets);
  if (!Array.isArray(got)) return [`Your checksums on ${name}: ${said(got)}.`];
  const t = truth(name).streams[0];
  const dirs = { c2s: { frames: 0, bad: 0, bytes: 0 }, s2c: { frames: 0, bad: 0, bytes: 0 } };
  let acked = 0;
  let fin = false;
  for (const p of got) {
    if (p.transport?.proto !== 'tcp') continue;
    const fromClient = `${p.ip.src}:${p.transport.sport}` === t.client;
    const d = dirs[fromClient ? 'c2s' : 's2c'];
    d.frames++;
    const bad = p.fields['tcp.checksum.status']?.[0] === 0;
    if (bad) { d.bad++; d.bytes += p.payload.length; }
    if (!fromClient && p.transport.flags & 0x10) {
      acked = Math.max(acked, (p.transport.ack - t.isn.c2s - 1) >>> 0);
    }
    if (fromClient && p.transport.flags & 0x01) fin = true;
  }
  if (fin) acked -= 1; // the FIN takes a number too
  return [`${name}, captured on the client. Your TCP checksum statuses, by direction:`, '',
    `client to server: ${dirs.c2s.bad} bad of ${dirs.c2s.frames} segments`,
    `server to client: ${dirs.s2c.bad} bad of ${dirs.s2c.frames} segments`, '',
    `An analyser that drops every bad segment drops ${dirs.c2s.bad + dirs.s2c.bad} and loses ${fmt(dirs.c2s.bytes + dirs.s2c.bytes)}`,
    `payload bytes; the server acknowledged ${fmt(acked)} data bytes from the client: every one.`];
}

// ------------------------------------------------------- lesson 5

// Sort by offset and concatenate when the fragment without "more"
// arrives.
export function obviousDefrag(items) {
  const seen = [];
  for (const item of items) {
    seen.push(item);
    if (item.more) continue;
    seen.sort((x, y) => x.offset - y.offset);
    return Buffer.concat(seen.map((x) => x.bytes));
  }
  return null;
}

async function wall5(ctx) {
  let obvious = 0;
  for (const s of schedules(IP_SEED, IP_COUNT, 'ip')) {
    const got = obviousDefrag(s.items);
    if (!got || !got.equals(Buffer.from(s.truth))) obvious++;
  }
  const mine = await yours(async () => {
    const { fill } = await ctx.peek('ipfrag.mjs');
    const wrong = { first: 0, last: 0 };
    for (const s of schedules(IP_SEED, IP_COUNT, 'ip')) {
      for (const policy of ['first', 'last']) {
        const out = fillSchedule(fill, s, policy);
        const want = Buffer.from(policy === 'last' ? s.last : s.truth);
        const ok = out.done && Buffer.from(out.bytes).equals(want)
          && out.conflicts === s.conflicts;
        if (!ok) wrong[policy]++;
      }
    }
    return wrong;
  });
  return [`${fmt(IP_COUNT)} seeded schedules of fragments (reordered, duplicated, overlapping,`,
    'often the last fragment first). Datagrams that differ from what was sent:', '',
    `sort by offset, join when the last fragment arrives: ${fmt(obvious)} of ${fmt(IP_COUNT)}`,
    mine.first !== undefined
      ? `your fill, policy first: ${mine.first}; policy last (against the last copies): ${mine.last}`
      : `your fill: ${said(mine)}`];
}

// ------------------------------------------------------- lesson 6

// Sort the segments by raw sequence number at the FIN and join them.
export function obviousStream(items) {
  const data = items.filter((x) => x.payload.length > 0);
  data.sort((x, y) => x.seq - y.seq);
  return Buffer.concat(data.map((x) => x.payload));
}

async function wall6(ctx) {
  let wrong = 0;
  let held = 0;
  for (const s of schedules(TCP_SEED, TCP_COUNT, 'tcp')) {
    if (!obviousStream(s.items).equals(Buffer.from(s.truth))) wrong++;
    held += s.truth.length; // contiguous before the FIN, delivered only at it
  }
  const mine = await yours(async () => {
    const { Direction } = await ctx.peek('tcp.mjs');
    let bad = 0;
    for (const s of schedules(TCP_SEED, TCP_COUNT, 'tcp')) {
      if (pushSchedule(Direction, s, 'first')) bad++;
    }
    return bad;
  });
  return [`${fmt(TCP_COUNT)} seeded schedules of segments (reordered, duplicated, overlapping, 3 in 10`,
    'near the 2^32 wrap):', '',
    `sort by sequence number and join at the FIN: ${fmt(wrong)} streams differ from what was sent,`,
    `and ${fmt(held)} bytes that were contiguous before the FIN wait for it.`,
    typeof mine === 'number'
      ? `your push: ${mine} streams wrong or late (delivered bytes checked after every push)`
      : `your push: ${said(mine)}`];
}

// ------------------------------------------------------- lesson 7

async function wall7(ctx) {
  const name = 'streams.pcapng';
  const got = await yours(async () => (await analyseFor(ctx, 7, name)).analysis);
  if (!got.packets) return [`Your streams on ${name}: ${said(got)}.`];
  const rows = new Map();
  for (const p of got.packets) {
    const index = p.fields['tcp.stream']?.[0];
    if (index === undefined) continue;
    const row = rows.get(index) ?? { wire: 0, stream: 0 };
    row.wire += p.payload.length;
    row.stream += p.fields['peek.stream_bytes']?.[0] ?? 0;
    rows.set(index, row);
  }
  const heldOf = (index) => ['c2s', 's2c'].reduce((n, side) => n
    + (got.streams[index]?.[side].finish().held ?? [])
      .reduce((m, h) => m + h.bytes.length, 0), 0);
  const lines = [`${name}: payload bytes counted per packet, against your stream bytes:`, '',
    `${pad('stream', 8)}${left('per packet', 12)}${left('stream bytes', 14)}`
      + `${left('sent again', 12)}${left('behind a gap', 14)}`];
  let again = 0;
  for (const [index, r] of [...rows].sort((a, b) => a[0] - b[0])) {
    const held = heldOf(index);
    const repeat = r.wire - r.stream - held;
    again += repeat;
    lines.push(`${pad(index, 8)}${left(fmt(r.wire), 12)}${left(fmt(r.stream), 14)}`
      + `${left(fmt(repeat), 12)}${left(fmt(held), 14)}`);
  }
  lines.push('', `Counting per packet adds ${fmt(again)} bytes that were sent again (retransmissions`,
    'and keep-alives), and counts bytes held behind a gap that no program received yet.');
  return lines;
}

// ------------------------------------------------------- lesson 8

const METHOD = /^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH) \S+ HTTP\/1\.\d\r\n/;

// A request is a client segment that starts with a request line and
// holds its whole header block.
export function obviousRequests(packets) {
  let found = 0;
  for (const p of packets) {
    if (p.transport?.proto !== 'tcp' || p.transport.dport !== 80) continue;
    const text = Buffer.from(p.payload).toString('latin1');
    if (METHOD.test(text) && text.includes('\r\n\r\n')) found++;
  }
  return found;
}

// A name reader with no loop guard, stopped after `limit` hops.
export function obviousNameHops(msg, at, limit = 100000) {
  let pos = at;
  for (let hops = 0; hops < limit; hops++) {
    const len = msg[pos];
    if (len === 0 || len === undefined) return { hops, hung: false };
    pos = len >= 0xc0 ? ((len & 0x3f) << 8) | msg[pos + 1] : pos + len + 1;
  }
  return { hops: limit, hung: true };
}

// Record n's bytes of a classic pcap file, read by the lab itself.
function pcapRecord(bytes, n) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const little = view.getUint32(0, true) === 0xa1b2c3d4 || view.getUint32(0, true) === 0xa1b23c4d;
  let at = 24;
  for (let i = 1; at + 16 <= bytes.length; i++) {
    const caplen = view.getUint32(at + 8, little);
    if (i === n) return bytes.subarray(at + 16, at + 16 + caplen);
    at += 16 + caplen;
  }
  return null;
}

// The UDP payload of an untagged Ethernet, IPv4, UDP frame.
function udpPayload(frame) {
  const ihl = (frame[14] & 0x0f) * 4;
  return frame.subarray(14 + ihl + 8);
}

// Calls the learner's readName in a worker of its own, stopped after
// `limitMs`, so a name reader that never returns cannot stop the wall.
function readNameGuarded(work, msg, at, limitMs = 5000) {
  const url = pathToFileURL(join(work, 'peek', 'dns.mjs')).href;
  const code = `
    const { parentPort, workerData } = require('node:worker_threads');
    import(workerData.url).then(({ readName }) => {
      try {
        const out = readName(workerData.msg, workerData.at);
        parentPort.postMessage({ name: out?.name });
      } catch (error) {
        parentPort.postMessage({ error: String(error.message) });
      }
    });`;
  return new Promise((resolve) => {
    const worker = new Worker(code, { eval: true, workerData: { url, msg, at },
      resourceLimits: { maxOldGenerationSizeMb: 256 } });
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ stopped: true });
    }, limitMs);
    worker.on('message', (m) => { clearTimeout(timer); worker.terminate(); resolve(m); });
    worker.on('error', (e) => { clearTimeout(timer); resolve({ stopped: true, why: e.message }); });
  });
}

function readNameSays(out) {
  if (out.stopped) return 'did not return within 5 s and was stopped: it loops';
  const hole = out.error && NOT_WRITTEN.exec(out.error);
  if (hole) return `not written yet (${hole[1]})`;
  if (out.error) return `refused: ${out.error}`;
  return `returned the name ${out.name}, but this name never ends`;
}

async function wall8(ctx) {
  const name = 'web.pcapng';
  const sent = truth(name).http.length;
  const records = await yours(async () => (await analyseFor(ctx, 3, name)).analysis.packets);
  if (!Array.isArray(records)) return [`The wall reads ${name} with your code: ${said(records)}.`];
  const mine = await yours(async () => (await analyseFor(ctx, 8, name)).analysis.packets
    .reduce((n, p) => n + (p.fields['http.request.method']?.length ?? 0), 0));
  const loop = truth('dns-loop.pcap').loop;
  const msg = udpPayload(pcapRecord(captureBytes('dns-loop.pcap'), loop.frame));
  const hops = obviousNameHops(msg, loop.offset);
  const refused = await readNameGuarded(ctx.work, Uint8Array.from(msg), loop.offset);
  return [`${name}: ${sent} requests sent.`, '',
    `HTTP read packet by packet: ${obviousRequests(records)} requests found`,
    `your decoder, over the rebuilt streams: ${typeof mine === 'number' ? mine : said(mine)}`, '',
    `dns-loop.pcap frame ${loop.frame}: a name reader with no loop guard made ${fmt(hops.hops)} hops`,
    `and was stopped${hops.hung ? ': it would never return' : ''}.`,
    `your readName: ${readNameSays(refused)}`];
}

// ------------------------------------------------------- lesson 9

async function wall9(ctx) {
  const got = await yours(async () => (await analyseFor(ctx, 8, READ_CAPTURE)).analysis.packets);
  if (!Array.isArray(got)) return [`The wall reads ${READ_CAPTURE} with your code: ${said(got)}.`];
  // ARP and MX fields left out, so the count does not depend on which
  // new cases were done.
  const eager = eagerReads(got, { leaveOut: NEW_CASE_FIELDS });
  const mine = await yours(async () => {
    const { compileFilter } = await ctx.peek('filter.mjs');
    const { FIELDS } = await ctx.peek('fields.mjs');
    return countReads(compileFilter, FIELDS, got, READ_FILTER);
  });
  return [`${READ_CAPTURE}, ${fmt(got.length)} packets, filter ${READ_FILTER}. Reads of packet.fields:`, '',
    `read every field of every packet first, ARP and MX left out: ${fmt(eager)}`,
    mine.reads !== undefined
      ? `your filter: ${fmt(mine.reads)} (${mine.selected} packets selected)`
      : `your filter: ${said(mine)}`,
    `gate: at most ${fmt(READ_GATE)}, a tenth of the 89,816 reads of the full analyser's fields`];
}

const WALLS = { 1: wall1, 2: wall2, 3: wall3, 4: wall4, 5: wall5, 6: wall6,
  7: wall7, 8: wall8, 9: wall9 };

export async function wall(n, ctx) {
  const run = WALLS[Number(n)];
  if (!run) {
    return ['Lesson 10 has no wall: the hashes in its checks are its measure.'];
  }
  return run(ctx);
}

export { fromB64 };
