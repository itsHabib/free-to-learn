// The Internet checksum by hand, over the IPv4 header of frame 1 of
// harbour.pcapng: its ten 16-bit words, their sum, the carry added
// back in, and what the result says.
//
//   node examples/04-sum.mjs
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/04/peek/capture.mjs';

const url = new URL('../captures/harbour.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const data = capture.records[0].data;
const hex = (n) => `0x${n.toString(16).padStart(4, '0')}`;

// region: sum
const words = [];
for (let at = 14; at < 34; at += 2) {
  // the 20-byte IPv4 header
  words.push((data[at] << 8) | data[at + 1]);
}
console.log('words  ', words.map(hex).join(' '));
let sum = words.reduce((a, b) => a + b, 0);
console.log('sum    ', `0x${sum.toString(16)}`);
while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
console.log('folded ', hex(sum), sum === 0xffff ? 'good' : 'bad');
// endregion: sum
