// The class peek gives each data segment of streams.pcapng stream 1,
// the server's side, with what each segment delivered. Uses
// stages/07/peek, the supplied version of lesson 7's code.
//
//   node examples/07-classes.mjs > examples/07-classes.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/07/peek/capture.mjs';
import { analyse } from '../stages/07/peek/pipeline.mjs';

const url = new URL('../captures/streams.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const { packets } = analyse(capture);
const one = (p, name) => p.fields[name]?.[0];

// region: classes
console.log('frame  offsets      class           delivered');
for (const p of packets) {
  if (one(p, 'tcp.stream') !== 1 || p.transport.sport !== 80) continue;
  if (p.payload.length === 0) continue;
  const from = one(p, 'tcp.seq') - 1;
  const range = `${from}-${from + p.payload.length - 1}`;
  console.log(
    `${String(p.number).padEnd(6)} ${range.padEnd(12)} ` +
      `${one(p, 'peek.segment_class').padEnd(15)} ` +
      `${one(p, 'peek.stream_bytes')}`,
  );
}
// endregion: classes
