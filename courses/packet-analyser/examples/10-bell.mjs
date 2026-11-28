// The bell decoder, examples/bell.mjs, on bell.pcapng's datagrams:
// the first few messages' fields.
//
//   node examples/10-bell.mjs > examples/10-bell.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/10/peek/capture.mjs';
import { dissect } from '../stages/10/peek/layers.mjs';
import { decoder } from './bell.mjs';

const url = new URL('../captures/bell.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const packets = capture.records
  .map(dissect)
  .filter((p) => p.transport?.dport === 7300);

// region: decode
for (const p of packets.slice(0, 6)) {
  const fields = decoder.datagram(p.payload);
  const shown = Object.entries(fields)
    .filter(([k]) => k !== 'bell')
    .map(([k, v]) => `${k.slice(5)}=${v.join(',')}`);
  console.log(`frame ${p.number}: ${shown.join(' ')}`);
}
// endregion: decode
