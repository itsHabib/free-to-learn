// Prints the code lesson 10 shows, copied line for line: the CRC and
// the inference tools from stages/10/peek/infer.mjs, and the bell
// dissector examples/bell.lua (Lua, so it is printed whole between
// the markers the lesson's listing is cut from).
//
//   node examples/10-code.mjs > examples/10-code.txt
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { listing } from './06-code.mjs';

function main() {
  console.log(
    listing('stages/10/peek/infer.mjs', [
      'reflect',
      'crc',
      'offsetTable',
      'checksumCandidates',
      'byteOrder',
    ]),
  );
  const url = new URL('bell.lua', import.meta.url);
  const lua = readFileSync(url, 'utf8');
  console.log(
    [
      '// From examples/bell.lua.',
      '// region: bell-lua',
      lua.trimEnd(),
      '// endregion: bell-lua',
    ].join('\n'),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
