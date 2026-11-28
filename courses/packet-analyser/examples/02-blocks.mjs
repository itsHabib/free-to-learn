// Walks the blocks of harbour.pcapng: where each starts, its type,
// and its total length, which is written at both ends of the block.
//
//   node examples/02-blocks.mjs
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';

const NAMES = {
  0x0a0d0d0a: 'section header',
  1: 'interface',
  6: 'enhanced packet',
};
const url = new URL('../captures/harbour.pcapng', import.meta.url);
const bytes = new Uint8Array(readFileSync(url));
const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);

// region: walk
// The section header's byte-order magic, at byte 8, says how to read
// every number in the section.
const little = view.getUint32(8, true) === 0x1a2b3c4d;
let at = 0;
while (at + 12 <= bytes.length) {
  const type = view.getUint32(at, little);
  const length = view.getUint32(at + 4, little);
  const again = view.getUint32(at + length - 4, little);
  const name = NAMES[type] ?? 'unknown';
  const hex = type.toString(16).padStart(8, '0');
  console.log(
    `byte ${String(at).padStart(4)}  type 0x${hex}` +
      `  ${name.padEnd(15)}  length ${length}, at the end ${again}`,
  );
  at += length;
}
// endregion: walk
