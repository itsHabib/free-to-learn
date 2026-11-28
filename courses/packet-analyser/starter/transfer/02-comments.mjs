// Lesson 2, "Use it on a new case": print each packet's comment.
//
// A packet's comment is opt_comment (code 1), an option of its
// enhanced packet block, just as the interface name is an option of
// the interface block. Write packetComment in peek/capture.mjs (it
// returns null until you do), then run this file:
//
//   node project/transfer/02-comments.mjs [CAPTURE]
//   node lab.mjs check project 2 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCapture } from '../peek/capture.mjs';

function main(path) {
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  let shown = 0;
  for (const rec of capture.records) {
    if (rec.comment === null) continue;
    console.log(`${rec.number}\t${rec.comment}`);
    shown += 1;
  }
  console.log(`${shown} comments in ${capture.records.length} records`);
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
  main(process.argv[2] ?? defaultCapture('two-ports.pcapng'));
}
