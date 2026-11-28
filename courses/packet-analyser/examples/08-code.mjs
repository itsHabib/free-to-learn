// Prints the code lesson 8 shows, copied line for line from
// stages/08/peek, between region markers. bodyLength is printed in
// two parts, the length rules and the chunked loop, cut where the
// chunked comment starts; the two parts together are the function.
//
//   node examples/08-code.mjs > examples/08-code.txt
import { fileURLToPath } from 'node:url';
import { listing, completion } from './06-code.mjs';

// Lesson 8's completion problem: the pointer branch of readName, with
// the loop guard.
export const COMPLETION = {
  file: 'dns.mjs',
  name: 'readName',
  from: /^ {4}if \(len >= 0xc0\) \{$/,
  to: /^ {4}\}$/,
  say:
    'when `len` is 0xc0 or more, it starts a pointer. Throw ' +
    "nameError('is cut short', pos) if its second byte is past " +
    'the end. Read the 14-bit target. Throw pointerError(pos, ' +
    "target, run) unless target < run. If this is the name's first " +
    'pointer, set `next` to pos + 2. Move `pos` and `run` to the ' +
    'target, and continue.',
};

// Splits one printed region in two at the first line matching `cut`.
function split(text, name, cut, names) {
  const lines = text.split('\n');
  const start = lines.indexOf(`// region: ${name}`);
  const end = lines.indexOf(`// endregion: ${name}`);
  const at = lines.findIndex((l, i) => i > start && cut.test(l));
  return [
    ...lines.slice(0, start),
    `// region: ${names[0]}`,
    ...lines.slice(start + 1, at),
    `// endregion: ${names[0]}`,
    '',
    `// region: ${names[1]}`,
    ...lines.slice(at, end),
    `// endregion: ${names[1]}`,
    ...lines.slice(end + 1),
  ].join('\n');
}

function main() {
  const dns = listing('stages/08/peek/dns.mjs', [
    'readName',
    'tcpMessages',
  ]);
  console.log(completion(dns, COMPLETION.name, COMPLETION));
  const http = listing('stages/08/peek/http.mjs', [
    'messages',
    'bodyLength',
  ]);
  console.log(
    split(http, 'bodyLength', /\/\/ Chunked:/, [
      'bodyLength-length',
      'bodyLength-chunked',
    ]),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
