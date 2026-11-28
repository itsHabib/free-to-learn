// Lesson 7, "Use it on a new case": a zero-window probe class.
//
// When a receiver advertises a window of 0, the sender may send one
// byte at the receiver's next expected sequence number, to learn
// when the window opens. A segment is a zero-window probe when it
// carries exactly one byte, the other side's last acknowledgement
// asked for exactly that byte, and the other side's last window was
// 0. Find the two probes in slow-reader.pcapng.
//
//   node project/transfer/07-zero-window.mjs [CAPTURE]
//   node lab.mjs check project 7 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCapture } from '../peek/capture.mjs';
import { dissect } from '../peek/layers.mjs';
import { Direction } from '../peek/tcp.mjs';
import { classify, endpoint } from '../peek/conv.mjs';

// region: classifyWithProbe
// 'zero-window-probe' for a probe; otherwise what classify says.
// `dir` is the sender's Direction before this segment is pushed;
// `peer` is { window, ack }: the last window and acknowledgement
// number the other side sent (null before it has sent any).
export function classifyWithProbe(dir, peer, segment) {
  throw new Error('classifyWithProbe: not written yet');
}
// endregion: classifyWithProbe

// Every TCP segment of the capture in order, with the sender's
// Direction and the other side's last window and acknowledgement.
export function probes(capture) {
  const sides = new Map();
  const side = (key) => {
    if (!sides.has(key)) {
      sides.set(key, { dir: new Direction(), window: null, ack: null });
    }
    return sides.get(key);
  };
  const found = [];
  for (const rec of capture.records) {
    const packet = dissect(rec);
    const t = packet.transport;
    if (t?.proto !== 'tcp') continue;
    const me = side(endpoint(packet, 'src'));
    const peer = side(endpoint(packet, 'dst'));
    const segment = {
      frame: packet.number, seq: t.seq, flags: t.flags,
      payload: packet.payload,
    };
    const kind = classifyWithProbe(me.dir, peer, segment);
    me.dir.push(segment);
    me.window = t.window;
    me.ack = t.ack;
    if (kind === 'zero-window-probe') found.push(packet.number);
  }
  return found;
}

function main(path) {
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  console.log(`zero-window probes: ${probes(capture).join(', ')}`);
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
  main(process.argv[2] ?? defaultCapture('slow-reader.pcapng'));
}
