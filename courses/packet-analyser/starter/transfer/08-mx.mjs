// Lesson 8, "Use it on a new case": decode an MX record from its
// layout in RFC 1035, section 3.3.9.
//
//   +--+--+--+--+--+--+--+--+--+--+--+--+--+--+--+--+
//   |                  PREFERENCE                   |  16 bits
//   +--+--+--+--+--+--+--+--+--+--+--+--+--+--+--+--+
//   /                   EXCHANGE                    /  a name
//   +--+--+--+--+--+--+--+--+--+--+--+--+--+--+--+--+
//
// MX is record type 15. Write mx here, returning the fields
// dns.mx.preference and dns.mx.mail_exchange. Then add two lines to
// peek/dns.mjs: an import at its top,
//
//   import { mx } from '../transfer/08-mx.mjs';
//
// and an entry for type 15 in its RDATA table:
//
//   15: mx,
//
// The two files then import each other. That works because this
// file imports nothing else from peek before it runs, and because mx
// stays a function declaration, which exists as soon as the file is
// loaded. Run it, then check it:
//
//   node project/transfer/08-mx.mjs [CAPTURE]
//   node lab.mjs check project 8 --transfer
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readName } from '../peek/dns.mjs';

// region: mx
// The fields of one MX record whose data starts at `at` in the
// whole DNS message `msg`.
export function mx(msg, at) {
  throw new Error('mx: not written yet');
}
// endregion: mx

// Loads the rest of peek only when run, so peek/dns.mjs can import
// this file without loading the whole analyser in a circle.
async function main(path) {
  const { readCapture } = await import('../peek/capture.mjs');
  const { analyse } = await import('../peek/pipeline.mjs');
  const capture = readCapture(new Uint8Array(readFileSync(path)));
  for (const packet of analyse(capture).packets) {
    const pref = packet.fields['dns.mx.preference'] ?? [];
    const names = packet.fields['dns.mx.mail_exchange'] ?? [];
    pref.forEach((p, i) => {
      console.log(`frame ${packet.number}: MX ${p} ${names[i]}`);
    });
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
  main(process.argv[2] ?? defaultCapture('dns.pcapng')).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
