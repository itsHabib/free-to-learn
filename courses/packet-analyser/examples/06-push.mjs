// Pushes the server's segments of harbour.pcapng into a Direction,
// in the order they arrived, and prints what each push returns.
// Uses stages/06/peek, the supplied version of lesson 6's code.
//
//   node examples/06-push.mjs > examples/06-push.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/06/peek/capture.mjs';
import { dissect } from '../stages/06/peek/layers.mjs';
import { Direction } from '../stages/06/peek/tcp.mjs';

const url = new URL('../captures/harbour.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const server = capture.records
  .map(dissect)
  .filter((p) => p.transport?.proto === 'tcp')
  .filter((p) => p.transport.sport === 80);

// region: push
const dir = new Direction({ policy: 'first' });
console.log('frame  seq         bytes  delivered  next  conflicts');
for (const p of server) {
  const { seq, flags } = p.transport;
  const segment = { frame: p.number, seq, flags, payload: p.payload };
  const out = dir.push(segment);
  const pad = (v, n) => String(v).padEnd(n);
  console.log(
    `${pad(p.number, 6)} ${pad(seq, 11)} ` +
      `${String(p.payload.length).padEnd(6)} ` +
      `${String(out.delivered.length).padEnd(10)} ` +
      `${String(dir.next).padEnd(5)} ${dir.conflicts}`,
  );
}
// endregion: push
