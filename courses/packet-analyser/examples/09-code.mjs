// Prints the code lesson 9 shows, copied line for line from
// stages/09/peek/filter.mjs, between region markers.
//
//   node examples/09-code.mjs > examples/09-code.txt
import { fileURLToPath } from 'node:url';
import { listing, completion } from './06-code.mjs';

// Lesson 9's completion problem: the loop of precedence climbing.
export const COMPLETION = {
  file: 'filter.mjs',
  name: 'parseExpr',
  from: /^ {4}for \(;;\) \{$/,
  to: /^ {4}\}$/,
  say:
    "loop. Read the next token's kind, this.peek().kind, and its " +
    'PRECEDENCE. If it has none, or it is below `minPrec`, return ' +
    '`left`. Otherwise take the token with this.next(), parse the ' +
    'right side with this.parseExpr(prec + 1), and make { kind: op, ' +
    'left, right } the new `left`.',
};

function main() {
  const text = listing('stages/09/peek/filter.mjs', [
    'PRECEDENCE',
    'parseExpr',
    'parseUnary',
    'compare',
    'evaluate',
  ]);
  console.log(completion(text, COMPLETION.name, COMPLETION));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
