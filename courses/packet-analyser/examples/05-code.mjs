// Prints the code lesson 5 shows, copied line for line from
// stages/05/peek/ipfrag.mjs, between region markers.
//
//   node examples/05-code.mjs > examples/05-code.txt
import { fileURLToPath } from 'node:url';
import { listing } from './01-code.mjs';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(listing('05', 'ipfrag.mjs', ['fill', 'add', 'inHole']));
}
