// Lesson 9, "Use it on a new case": MAC addresses in filters,
// including inside `in { }`:
//
//   eth.src in {02:00:00:00:00:0a, 02:00:00:00:00:0b}
//
// peek's filter has no ether type yet: `eth.src == 02:00:00:00:00:0a`
// stops with "peek cannot compare ether fields yet". A slice such as
// `eth.src[0:3] == 02:00:00` is outside peek's subset, so a set of
// whole addresses is how to pick several hosts.
//
// Write etherLiteral and etherKey here, in the shape of the literal
// and key of the other entries of TYPES in peek/filter.mjs. Then add
// two lines to peek/filter.mjs: an import at its top,
//
//   import { etherLiteral, etherKey } from '../transfer/09-mac-in.mjs';
//
// and an entry in TYPES:
//
//   ether: { literal: etherLiteral, key: etherKey, order: true },
//
// This file imports nothing from peek at its top, so peek/filter.mjs
// can import it whichever file Node loads first. Run it, then check:
//
//   node project/transfer/09-mac-in.mjs [CAPTURE] [FILTER]
//   node lab.mjs check project 9 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// region: ether
// etherLiteral(token): the key of a MAC address written in a filter,
// as { key }; token.text is the text, token.kind is 'word' or
// 'string'. Throw an Error saying what is wrong with a bad address.
export function etherLiteral(token) {
  throw new Error('ether: not written yet');
}

// etherKey(value): the key of a field's value, such as
// '02:00:00:00:00:0a'. Keys must compare the way addresses do.
export function etherKey(value) {
  throw new Error('ether: not written yet');
}
// endregion: ether

// Loads peek only when run, for the reason above.
async function main(path, text) {
  const { readCapture } = await import('../peek/capture.mjs');
  const { analyse } = await import('../peek/pipeline.mjs');
  const { FIELDS } = await import('../peek/fields.mjs');
  const { compileFilter } = await import('../peek/filter.mjs');
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  const { packets } = analyse(capture);
  const picked = packets.filter(compileFilter(text, FIELDS));
  console.log(picked.map((p) => p.number).join(','));
}

// A capture in the course's captures/ folder: found through the
// course folder the lab wrote in PROJECT.json, or else in the folder
// you run this from (the course's, as the lessons say).
function defaultCapture(name) {
  const info = fileURLToPath(
    new URL('../PROJECT.json', import.meta.url));
  const roots = [process.cwd()];
  if (existsSync(info)) {
    const { courseRoot } = JSON.parse(readFileSync(info, 'utf8'));
    if (courseRoot) roots.unshift(courseRoot);
  }
  const found = roots.map((r) => join(r, 'captures', name));
  return found.find((path) => existsSync(path)) ?? found.at(-1);
}

function invoked() {
  return process.argv[1] === fileURLToPath(import.meta.url);
}

if (invoked()) {
  const capture = process.argv[2] ?? defaultCapture('day.pcapng');
  const filter = process.argv[3] ?? 'eth.src in {02:00:00:00:00:0a}';
  main(capture, filter).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
