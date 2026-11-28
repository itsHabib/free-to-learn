// The first six messages of the bell buoy, bell.pcapng, UDP port
// 7300, and its longest, in hexadecimal, with each message's number
// and length in bytes.
//
//   node examples/10-hex.mjs > examples/10-hex.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/10/peek/capture.mjs';
import { dissect } from '../stages/10/peek/layers.mjs';

const url = new URL('../captures/bell.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const messages = capture.records
  .map(dissect)
  .filter((p) => p.transport?.dport === 7300)
  .map((p) => p.payload);

// region: hex
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0'));
const longest = messages.reduce((a, m) =>
  m.length > a.length ? m : a,
);
const shown = [...messages.slice(0, 6), longest];
for (const m of shown) {
  const bytes = hex(m);
  const text =
    bytes.length > 12
      ? `${bytes.slice(0, 10).join(' ')} ... ${bytes.at(-1)}`
      : bytes.join(' ');
  const n = String(messages.indexOf(m) + 1).padEnd(3);
  const size = String(m.length).padStart(3);
  console.log(`${n}${size} bytes  ${text}`);
}
// endregion: hex
