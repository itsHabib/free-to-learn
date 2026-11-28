// Prints the code lesson 2 shows, copied line for line from
// stages/02/peek/capture.mjs, between region markers.
//
//   node examples/02-code.mjs > examples/02-code.txt
import { fileURLToPath } from 'node:url';
import { listing } from './01-code.mjs';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(
    listing('02', 'capture.mjs', [
      'readPcapng',
      'resolution',
      'readInterface',
      'readPacket',
      'readOptions',
      'sectionOrder',
    ]),
  );
}
