// streams.pcapng's conversation table, as peek --conv builds it,
// printed narrow: frames, bytes on the wire and stream bytes each
// way. Uses stages/07/peek, the supplied version of lesson 7's code.
//
//   node examples/07-conv.mjs > examples/07-conv.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/07/peek/capture.mjs';
import { analyse } from '../stages/07/peek/pipeline.mjs';
import { conversations } from '../stages/07/peek/conv.mjs';

const url = new URL('../captures/streams.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));
const rows = conversations(analyse(capture).packets);
const cols = (side) =>
  [side.frames, side.bytes, side.streamBytes]
    .map((n) => String(n).padStart(6))
    .join(' ');

// region: conv
console.log(`${' '.repeat(13)}client to server       server to client`);
console.log('stream port  frames   wire stream   frames   wire stream');
for (const row of rows) {
  const port = row.a.split(':').at(-1);
  console.log(
    `${String(row.stream).padEnd(6)} ${port} ` +
      `${cols(row.aToB)}   ${cols(row.bToA)}`,
  );
}
// endregion: conv
