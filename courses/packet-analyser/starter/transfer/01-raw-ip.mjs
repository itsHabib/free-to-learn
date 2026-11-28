// Lesson 1, "Use it on a new case": raw-ip.pcap has link type 101.
//
// Your reader hands you each record's bytes. Which of them is the
// first byte of the IP header depends on the link type in the file
// header: look it up in the lesson's link-type table, then write
// ipStart. Run this file to see what it says for every record:
//
//   node project/transfer/01-raw-ip.mjs [CAPTURE]
//   node lab.mjs check project 1 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPcap } from '../peek/capture.mjs';

// region: ipStart
// Where the IP header starts in one record of a capture whose link
// type is `link`, and what the header's first byte says: the IP
// version (its high four bits) and, for IPv4, the header length in
// bytes (its low four bits count 4-byte words; an IPv6 header has
// no such field and is always 40 bytes). Returns
// { at, version, headerLength }, or null for a link type this
// function does not know.
export function ipStart(link, data) {
  throw new Error('ipStart: not written yet');
}
// endregion: ipStart

function main(path) {
  const capture = readPcap(new Uint8Array(readFileSync(path)));
  const { link } = capture.interfaces[0];
  console.log(`link type ${link}`);
  for (const rec of capture.records) {
    const ip = ipStart(link, rec.data);
    const text = ip === null ? 'a link type ipStart does not know'
      : `IPv${ip.version}, a ${ip.headerLength}-byte header ` +
        `at byte ${ip.at}`;
    console.log(`record ${rec.number}: ${text}`);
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

if (invoked()) main(process.argv[2] ?? defaultCapture('raw-ip.pcap'));
