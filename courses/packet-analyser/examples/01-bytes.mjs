// The first four bytes of each harbour pcap file, in hex, and the
// number they make when read in each byte order.
//
//   node examples/01-bytes.mjs
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';

const FILES = [
  'harbour-le-usec.pcap',
  'harbour-le-nsec.pcap',
  'harbour-be-usec.pcap',
  'harbour-be-nsec.pcap',
];

const hex = (n, width) => n.toString(16).padStart(width, '0');

// region: magic
for (const name of FILES) {
  const url = new URL(`../captures/${name}`, import.meta.url);
  const bytes = new Uint8Array(readFileSync(url));
  const view = new DataView(bytes.buffer, bytes.byteOffset, 24);
  const shown = [...bytes.subarray(0, 4)].map((b) => hex(b, 2));
  const big = view.getUint32(0); // big-endian unless told otherwise
  const little = view.getUint32(0, true); // true: little-endian
  console.log(
    `${name}  ${shown.join(' ')}  ` +
      `big 0x${hex(big, 8)}  little 0x${hex(little, 8)}`,
  );
}
// endregion: magic
