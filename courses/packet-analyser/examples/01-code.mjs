// Prints the code lesson 1 shows, copied line for line from
// stages/01/peek, the files the supplied route gives you. Each piece
// sits between region markers, which the lesson's listings are cut
// from, so every listing is code that runs.
//
//   node examples/01-code.mjs > examples/01-code.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const course = new URL('..', import.meta.url);

// The lines of one piece of a stage file: a marked region, a function
// (with the comment lines above it), or a constant table.
function piece(lines, name) {
  const marker = (word) => (l) => l.trim() === `// ${word}: ${name}`;
  const region = lines.findIndex(marker('region'));
  if (region >= 0) {
    const end = lines.findIndex(marker('endregion'));
    return lines.slice(region + 1, end);
  }
  const head = new RegExp(
    `^(export )?(function ${name}\\(|const ${name} =)`,
  );
  let start = lines.findIndex((l) => head.test(l));
  if (start < 0) throw new Error(`${name}: not found`);
  const last = /^(}|\]\);|};)$/;
  const end = lines[start].endsWith(';')
    ? start
    : lines.findIndex((l, i) => i > start && last.test(l));
  while (start > 0 && lines[start - 1].startsWith('// ')) start--;
  return lines.slice(start, end + 1);
}

// Region-marked copies of `names` from stages/NN/peek/FILE.
export function listing(stage, file, names) {
  const path = `stages/${stage}/peek/${file}`;
  const text = readFileSync(new URL(path, course), 'utf8');
  const lines = text.split('\n');
  const out = [];
  for (const name of names) {
    out.push(`// From ${path}.`, `// region: ${name}`);
    out.push(...piece(lines, name), `// endregion: ${name}`, '');
  }
  return out.join('\n');
}

function main() {
  console.log(
    listing('01', 'capture.mjs', [
      'MAGICS',
      'pcapHeader',
      'readPcap',
      'readCapture',
      'addRecord',
      'cutShort',
    ]),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
