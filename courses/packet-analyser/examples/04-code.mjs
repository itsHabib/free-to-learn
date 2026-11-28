// Prints the code lesson 4 shows, copied line for line from
// stages/04/peek/checksum.mjs, between region markers.
//
//   node examples/04-code.mjs > examples/04-code.txt
import { fileURLToPath } from 'node:url';
import { listing } from './01-code.mjs';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(
    listing('04', 'checksum.mjs', [
      'inetSum',
      'ADDRESSES',
      'transportStatus',
      'checksums',
    ]),
  );
}
