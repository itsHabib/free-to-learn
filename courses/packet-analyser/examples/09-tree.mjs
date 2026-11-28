// The tree the supplied parser builds for three filters, printed with
// parentheses, so precedence shows as grouping. Uses stages/09/peek.
//
//   node examples/09-tree.mjs > examples/09-tree.txt
import { parse } from '../stages/09/peek/filter.mjs';

// region: tree
function show(node) {
  if (node.kind === 'not') return `(not ${show(node.expr)})`;
  if (node.kind === 'test') {
    if (!node.op) return node.field;
    return `${node.field} ${node.op} ${node.value.text}`;
  }
  return `(${show(node.left)} ${node.kind} ${show(node.right)})`;
}

for (const text of [
  'udp or tcp and ip',
  'not udp and tcp or ip',
  'udp or tcp or ip.ttl == 64',
]) {
  console.log(`${text.padEnd(28)} ${show(parse(text))}`);
}
// endregion: tree
