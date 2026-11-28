// Follows the name at offset 48 of harbour.pcapng's DNS answer
// (frame 2) one byte at a time, as readName does, and prints each
// step: a label, a pointer and where it jumps, or the final zero.
//
//   node examples/08-name.mjs > examples/08-name.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/08/peek/capture.mjs';
import { dissect } from '../stages/08/peek/layers.mjs';

const url = new URL('../captures/harbour.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const msg = dissect(capture.records[1]).payload; // frame 2, UDP

// region: walk
const hex = (b) => b.toString(16).padStart(2, '0');
let pos = 48;
let run = 48; // where the current run of labels began
for (;;) {
  const len = msg[pos];
  if (len === 0) {
    console.log(`${pos}: 00 the end of the name`);
    break;
  }
  if (len >= 0xc0) {
    const target = ((len & 0x3f) << 8) | msg[pos + 1];
    const ok = target < run ? 'before' : 'NOT before';
    console.log(
      `${pos}: ${hex(len)} ${hex(msg[pos + 1])} pointer ` +
        `to ${target}, ${ok} ${run}`,
    );
    pos = run = target;
    continue;
  }
  const label = Buffer.from(msg.subarray(pos + 1, pos + 1 + len));
  const text = label.toString('latin1');
  console.log(`${pos}: ${hex(len)} label "${text}"`);
  pos += len + 1;
}
// endregion: walk
