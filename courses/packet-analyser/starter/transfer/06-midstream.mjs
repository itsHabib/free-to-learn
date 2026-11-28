// Lesson 6, "Use it on a new case": midstream.pcapng starts in the
// middle of a connection, with no SYN in either direction.
//
// Decide what your analyser takes as the first sequence number, and
// what it can and cannot promise about the bytes before it. Fill in
// `answer`, then check it:
//
//   node project/transfer/06-midstream.mjs [CAPTURE]
//   node lab.mjs check project 6 --transfer
//
// Running this file prints the first segments each side sent, as the
// capture holds them: frame, sender, whether the SYN flag is set, the
// absolute sequence number and the payload length. Which byte is
// stream byte 0 is yours to decide from them.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCapture } from '../peek/capture.mjs';
import { dissect, FLAG } from '../peek/layers.mjs';

export const answer = {
  // For each direction, the absolute sequence number of the byte
  // your analyser takes as stream byte 0.
  byteZero: { c2s: null, s2c: null },
  // Can the analyser say how many bytes each program wrote before
  // the capture began? true or false.
  knowsBytesBefore: null,
};

function main(path, perSide = 3) {
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  const shown = new Map();
  console.log('frame  sender               SYN  seq          bytes');
  for (const rec of capture.records) {
    const packet = dissect(rec);
    const t = packet.transport;
    if (t?.proto !== 'tcp') continue;
    const sender = `${packet.ip.src}:${t.sport}`;
    const n = shown.get(sender) ?? 0;
    if (n === perSide) continue;
    shown.set(sender, n + 1);
    const cells = [
      [packet.number, 7], [sender, 21],
      [t.flags & FLAG.SYN ? 'yes' : 'no', 5], [t.seq, 13],
    ];
    const row = cells.map(([v, w]) => String(v).padEnd(w)).join('');
    console.log(`${row}${packet.payload.length}`);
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
  main(process.argv[2] ?? defaultCapture('midstream.pcapng'));
}
