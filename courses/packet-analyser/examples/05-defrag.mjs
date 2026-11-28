// Runs stage 5's Defrag over fragments.pcapng under one policy, and
// prints each datagram as it becomes whole, then those still waiting.
//
//   node examples/05-defrag.mjs [first|last]
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { readCapture } from '../stages/05/peek/capture.mjs';
import { dissect } from '../stages/05/peek/layers.mjs';
import { Defrag } from '../stages/05/peek/ipfrag.mjs';

const policy = process.argv[2] ?? 'first';
const url = new URL('../captures/fragments.pcapng', import.meta.url);
const capture = readCapture(new Uint8Array(readFileSync(url)));

// region: run
// A key is "source destination protocol identification".
const named = (key) => {
  const [src, , proto, id] = key.split(' ');
  return `0x${Number(id).toString(16)} from ${src}, protocol ${proto}`;
};
const defrag = new Defrag({ policy });
for (const rec of capture.records) {
  const packet = dissect(rec);
  if (!packet.ip || packet.ip.version !== 4) continue;
  const done = defrag.add(packet, rec);
  if (!done.datagram) continue;
  console.log(
    `frame ${rec.number}: ${named(done.key)} whole, ` +
      `${done.datagram.length} bytes, ${done.total} conflicting`,
  );
}
for (const open of defrag.pending()) {
  const holes = open.holes.map(([from, to]) => `${from}-${to}`);
  console.log(
    `waiting: ${named(open.key)}, ` +
      `frames ${open.frames.join(' ')}, holes ${holes.join(' ')}`,
  );
}
// endregion: run
