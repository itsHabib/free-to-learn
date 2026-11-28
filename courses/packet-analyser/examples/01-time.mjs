// One record's time, from harbour-le-nsec.pcap, computed two ways:
// as a Number and as a BigInt.
//
//   node examples/01-time.mjs
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';

const name = '../captures/harbour-le-nsec.pcap';
const url = new URL(name, import.meta.url);
const bytes = new Uint8Array(readFileSync(url));
const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);

// region: time
const seconds = view.getUint32(24, true); // record 1 starts at byte 24
const fraction = view.getUint32(28, true); // nanoseconds, this file
const asNumber = seconds * 1e9 + fraction;
const asBigInt = BigInt(seconds) * 1_000_000_000n + BigInt(fraction);
console.log('seconds ', seconds);
console.log('fraction', fraction);
console.log('Number  ', BigInt(asNumber));
console.log('BigInt  ', asBigInt);
console.log('2^53    ', 2n ** 53n);
// endregion: time
