// Which byte order makes the bell buoy's swell reading change
// smoothly? Takes bytes 5 and 6 of every RING message (type 1) of
// bell.pcapng, in time order, and asks byteOrder.
//
//   node examples/10-order.mjs > examples/10-order.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/10/peek/capture.mjs';
import { dissect } from '../stages/10/peek/layers.mjs';
import { byteOrder } from '../stages/10/peek/infer.mjs';

const url = new URL('../captures/bell.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const messages = capture.records
  .map(dissect)
  .filter((p) => p.transport?.dport === 7300)
  .map((p) => p.payload);

// region: order
const rings = messages.filter((m) => m[0] === 1);
const samples = rings.map((m) => m.subarray(5, 7));
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0'));
console.log(
  'first samples:',
  samples
    .slice(0, 4)
    .map((b) => hex(b).join(' '))
    .join(', '),
);
const { little, big, smoother } = byteOrder(samples);
console.log(
  `${rings.length} rings; mean step little-endian ` +
    `${little.toFixed(1)}, big-endian ${big.toFixed(1)}: ${smoother}`,
);
// endregion: order
