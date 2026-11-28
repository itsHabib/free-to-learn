// Lesson 4, "Use it on a new case": nat.pcapng was captured outside
// a router that rewrites the source address of the hosts behind it.
//
// A router that rewrites an address must fix every checksum that
// covers that address. Find the packets it changed without fixing
// everything, the field that shows it, and the address it hid.
//
//   node project/transfer/04-nat.mjs [CAPTURE]
//   node lab.mjs check project 4 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCapture } from '../peek/capture.mjs';
import { analyse } from '../peek/pipeline.mjs';

// region: changedInFlight
// The frame numbers, in order, of the packets the router changed in
// flight without fixing every checksum the change touched. `packets`
// is analyse(capture).packets for nat.pcapng.
export function changedInFlight(packets) {
  throw new Error('changedInFlight: not written yet');
}
// endregion: changedInFlight

// region: changedField
// The one Wireshark field name that shows what the router changed.
export function changedField() {
  throw new Error('changedField: not written yet');
}
// endregion: changedField

// region: hiddenSource
// The source address the router replaced, worked out from one
// changed packet (your checksum code is in ../peek/checksum.mjs).
// The computers behind the router are in 192.0.2.0/24.
export function hiddenSource(packet) {
  throw new Error('hiddenSource: not written yet');
}
// endregion: hiddenSource

function main(path) {
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  const { packets } = analyse(capture);
  const frames = changedInFlight(packets);
  console.log(`changed in flight: ${frames.join(', ')}`);
  console.log(`the field that shows it: ${changedField()}`);
  for (const n of frames) {
    console.log(`frame ${n}: hid ${hiddenSource(packets[n - 1])}`);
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

if (invoked()) main(process.argv[2] ?? defaultCapture('nat.pcapng'));
