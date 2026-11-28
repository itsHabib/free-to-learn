// Runs the inference tools of stages/10/peek/infer.mjs on the UDP
// payloads to or from one port of a capture, one message each, and
// prints what each tool finds. With no arguments it reads the bell
// buoy, bell.pcapng, UDP port 7300.
//
//   node examples/10-infer.mjs [CAPTURE] [PORT]
//   node examples/10-infer.mjs > examples/10-infer.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/10/peek/capture.mjs';
import { dissect } from '../stages/10/peek/layers.mjs';
import {
  offsetTable,
  lengthFields,
  counters,
  checksumCandidates,
} from '../stages/10/peek/infer.mjs';

const path = process.argv[2] ?? 'captures/bell.pcapng';
const port = Number(process.argv[3] ?? 7300);
const url = new URL(`../${path.replace(/^\.\//, '')}`, import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const udp = (p) => p.transport?.proto === 'udp';
const at = (p) =>
  p.transport.sport === port || p.transport.dport === port;

// region: messages
const messages = capture.records
  .map(dissect)
  .filter((p) => udp(p) && at(p))
  .map((p) => p.payload);
console.log(`${messages.length} messages, UDP port ${port}`);
// endregion: messages

const row = (cells, widths) =>
  cells
    .map((c, i) => String(c).padEnd(widths[i]))
    .join(' ')
    .trimEnd();

// region: tools
console.log('\noffsetTable: what each byte offset does');
for (const r of offsetTable(messages, { limit: 8 })) {
  console.log(
    row([r.offset, r.kind, r.distinct, r.sample], [3, 9, 3, 30]),
  );
}
console.log('\nlengthFields: the two best fits');
for (const f of lengthFields(messages).slice(0, 2)) {
  console.log(
    row(
      [
        `offset ${f.offset}`,
        f.enc,
        `extra ${f.extra}`,
        `${f.matched} of ${f.total}`,
      ],
      [9, 8, 8, 10],
    ),
  );
}
console.log('\ncounters');
for (const c of counters(messages)) {
  console.log(
    row(
      [
        `offset ${c.offset}`,
        c.enc,
        `first ${c.first}`,
        `last ${c.last}`,
        `wraps ${c.wraps}`,
      ],
      [9, 6, 10, 9, 8],
    ),
  );
}
for (const size of [1, 2]) {
  const found = checksumCandidates(messages, size).slice(0, 3);
  console.log(`\nchecksumCandidates, ${size}-byte trailer`);
  if (!found.length) console.log('none fits any message');
  for (const f of found) {
    console.log(
      row(
        [
          f.name,
          f.order,
          `start ${f.start}`,
          `${f.matched} of ${f.total}`,
        ],
        [16, 3, 8, 10],
      ),
    );
  }
}
// endregion: tools
