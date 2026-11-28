// Prints the code lesson 3 shows, copied line for line from
// stages/03/peek/layers.mjs, between region markers.
//
//   node examples/03-code.mjs > examples/03-code.txt
import { fileURLToPath } from 'node:url';
import { listing } from './01-code.mjs';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(
    listing('03', 'layers.mjs', [
      'dissect',
      'resume',
      'ethernet',
      'vlan',
      'ipv4',
      'tcp',
      'ipv6',
      'fits',
    ]),
  );
}
