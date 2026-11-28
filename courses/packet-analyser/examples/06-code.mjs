// Prints the code lesson 6 shows, copied line for line from
// stages/06/peek, the files the supplied route gives you. Each piece
// sits between region markers, which the lesson's listings are cut
// from, so every listing is code that runs. Lessons 7 to 10 use the
// same `listing` for their own pieces.
//
//   node examples/06-code.mjs > examples/06-code.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const course = new URL('..', import.meta.url);

// The lines of one piece: a marked region, or a function or method
// or constant (with the comment lines above it) when the file
// marks none.
function piece(lines, name) {
  const at = lines.findIndex((l) => l.trim() === `// region: ${name}`);
  if (at >= 0) {
    const end = lines.findIndex(
      (l, i) => i > at && l.trim() === `// endregion: ${name}`,
    );
    return lines.slice(at + 1, end);
  }
  const head = new RegExp(`^(\\s*)(export )?(function )?${name}\\(`);
  const constant = new RegExp(`^(export )?const ${name} =`);
  let start = lines.findIndex((l) => head.test(l) || constant.test(l));
  if (start < 0) throw new Error(`${name}: not found`);
  const indent = head.exec(lines[start])?.[1] ?? '';
  const end = constant.test(lines[start])
    ? lines.findIndex((l, i) => i >= start && l.endsWith(';'))
    : lines.findIndex((l, i) => i > start && l === `${indent}}`);
  const comment = (l) => l.trim().startsWith('// ');
  while (start > 0 && comment(lines[start - 1])) start--;
  return lines.slice(start, end + 1);
}

// Region-marked copies of `names` from `path`, relative to the
// course folder.
export function listing(path, names) {
  const text = readFileSync(new URL(path, course), 'utf8');
  const lines = text.split('\n');
  const out = [];
  for (const name of names) {
    out.push(`// From ${path}.`, `// region: ${name}`);
    out.push(...piece(lines, name), `// endregion: ${name}`, '');
  }
  return out.join('\n');
}

// A completion problem: region `name` of a printed listing with the
// lines from the one matching `cut.from` to the one matching `cut.to`
// left out, and in their place a comment that says what they must do.
// The comment starts "Your part, N lines in the stage:", N being the
// code lines left out; the rest of the listing is the stage's, line
// for line.
export function completion(text, name, cut) {
  const lines = text.split('\n');
  const at = (test, after) =>
    lines.findIndex((l, i) => i > after && test(l));
  const start = at((l) => l.trim() === `// region: ${name}`, -1);
  const end = at((l) => l.trim() === `// endregion: ${name}`, start);
  const from = at((l) => cut.from.test(l), start);
  const to = at((l) => cut.to.test(l), from - 1);
  if (start < 0 || from < 0 || from > end || to < 0 || to > end) {
    throw new Error(`${name}: cut not found`);
  }
  const indent = /^\s*/.exec(lines[from])[0];
  const n = lines
    .slice(from, to + 1)
    .filter((l) => l.trim() && !l.trim().startsWith('//')).length;
  const head = `Your part, ${n} lines in the stage:`;
  const words = `${head} ${cut.say}`.split(' ');
  const width = 72 - indent.length - 3;
  const say = [''];
  for (const w of words) {
    const line = say.at(-1);
    if (line && line.length + 1 + w.length > width) say.push(w);
    else say[say.length - 1] = line ? `${line} ${w}` : w;
  }
  const comment = say.map((l) => `${indent}// ${l}`);
  lines.splice(from, to - from + 1, ...comment);
  return lines.join('\n');
}

// Lesson 6's completion problem: the walk that delivers what is
// contiguous, at the end of push.
export const COMPLETION = {
  file: 'tcp.mjs',
  name: 'push',
  from: /^ {4}const from = this\.next - 1;$/,
  to: /^ {4}const delivered = /,
  say:
    'walk `this.next` forward over every offset that `known` ' +
    'marks as arrived (offset = relative number - 1). If it moved, ' +
    'push { frame, from, to } onto `this.deliveries`, `from` and ' +
    '`to` being `this.next - 1` before and after the walk, and set ' +
    '`delivered` to those bytes of `buffer`.',
};

function main() {
  const text = listing('stages/06/peek/tcp.mjs', [
    'Direction',
    'push',
    'place',
    'finish',
  ]);
  console.log(completion(text, COMPLETION.name, COMPLETION));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
