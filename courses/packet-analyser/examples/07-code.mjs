// Prints the code lesson 7 shows, copied line for line from
// stages/07/peek/conv.mjs, between region markers.
//
//   node examples/07-code.mjs > examples/07-code.txt
import { fileURLToPath } from 'node:url';
import { listing, completion } from './06-code.mjs';

// Lesson 7's completion problem: the classes of a segment with data,
// by which of its offsets have arrived.
export const COMPLETION = {
  file: 'conv.mjs',
  name: 'classify',
  from: /^ {2}const at = rel - 1/,
  to: /^ {2}return rel < dir\.top/,
  say:
    'for a segment with data, `at` is the stream offset of its ' +
    'first byte: rel - 1, one more after a SYN. Count with ' +
    '`dir.knownIn(at, at + length)` how many of its bytes have ' +
    "arrived before. Return 'retransmission' if all have, " +
    "'partial' if some have; if none have, 'out-of-order' when " +
    "`rel` is below `dir.top`, else 'new'.",
};

function main() {
  const text = listing('stages/07/peek/conv.mjs', [
    'streamFor',
    'tupleKey',
    'classify',
    'conversations',
    'follow',
  ]);
  console.log(completion(text, COMPLETION.name, COMPLETION));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
