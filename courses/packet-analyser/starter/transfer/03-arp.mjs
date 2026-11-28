// Lesson 3, "Use it on a new case": decode ARP from RFC 826.
//
//   0  hardware type (2)     2  protocol type (2)
//   4  hardware size (1)     5  protocol size (1)    6  opcode (2)
//   8  sender MAC (6)       14  sender IP (4)
//  18  target MAC (6)       24  target IP (4)        28 bytes in all
//
// Write arp in peek/layers.mjs (it returns null until you do). Name
// the fields as Wireshark does: arp.hw.type, arp.proto.type,
// arp.hw.size, arp.proto.size, arp.opcode, arp.src.hw_mac,
// arp.src.proto_ipv4, arp.dst.hw_mac and arp.dst.proto_ipv4. This
// file prints each ARP frame in tcpdump's words, so you can compare.
// Two of the frames carry a VLAN tag, and tcpdump's plain `arp`
// filter looks for ARP only straight after the Ethernet header, so
// the tcpdump line asks for both:
//
//   node project/transfer/03-arp.mjs [CAPTURE]
//   tcpdump -r captures/layers.pcapng -nn 'arp or (vlan and arp)'
//   node lab.mjs check project 3 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCapture } from '../peek/capture.mjs';
import { dissect } from '../peek/layers.mjs';

function describe(f) {
  const one = (name) => f[name]?.[0] ?? '?';
  const op = one('arp.opcode');
  const who = `${one('arp.dst.proto_ipv4')} tell ` +
    one('arp.src.proto_ipv4');
  if (op === 1) return `Request who-has ${who}`;
  const ip = one('arp.src.proto_ipv4');
  const mac = one('arp.src.hw_mac');
  if (op === 2) return `Reply ${ip} is-at ${mac}`;
  return `opcode ${op}`;
}

function main(path) {
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  for (const rec of capture.records) {
    const packet = dissect(rec);
    if (!packet.layers.includes('arp')) continue;
    console.log(`${rec.number}: ${describe(packet.fields)}`);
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

if (invoked()) main(process.argv[2] ?? defaultCapture('layers.pcapng'));
