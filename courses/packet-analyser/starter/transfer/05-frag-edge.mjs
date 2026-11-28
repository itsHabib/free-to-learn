// Lesson 5, "Use it on a new case": two overlaps the lesson does not
// show, in frag-edge.pcapng.
//
// Predict first. Fill in `prediction` without running anything,
// then check it against what your Defrag does and what the sender
// wrote:
//
//   node lab.mjs check project 5 --transfer
//
// and run this file to see the datagrams under both policies:
//
//   node project/transfer/05-frag-edge.mjs [CAPTURE]
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCapture } from '../peek/capture.mjs';
import { dissect } from '../peek/layers.mjs';
import { Defrag } from '../peek/ipfrag.mjs';

export const prediction = {
  // Datagram 0x4001: frame 3 overlaps frames 1 and 2 at once, with
  // different bytes. How many conflicting bytes does Defrag count
  // under policy 'first'?
  conflictsFirst: null,
  // And under policy 'last'?
  conflictsLast: null,
  // Under policy 'last', which frame do the overlapped bytes of the
  // datagram come from? A frame number.
  lastFrom: null,
  // Datagram 0x4002 is complete at frame 7, and frame 8 is one more
  // fragment of it: 552 bytes at offset 552, more fragments set.
  // What holes does Defrag report pending at the end? A list of
  // [from, to], to not included, with null for an end never learned.
  pendingHoles: null,
};

function main(path) {
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  for (const policy of ['first', 'last']) {
    const defrag = new Defrag({ policy });
    for (const rec of capture.records) {
      const result = defrag.add(dissect(rec), rec);
      if (!result.datagram) continue;
      console.log(`${policy}: ${result.key} complete at frame ` +
        `${rec.number}, ${result.total} conflicting bytes`);
    }
    for (const open of defrag.pending()) {
      const holes = open.holes.map(([a, b]) => `${a}-${b}`);
      console.log(`${policy}: pending ${open.key}: ${holes}`);
    }
  }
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
  main(process.argv[2] ?? defaultCapture('frag-edge.pcapng'));
}
