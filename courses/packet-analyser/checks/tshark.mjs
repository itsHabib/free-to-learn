// tshark, when this computer has it: finding it, running it, and making
// its values comparable with peek's. findTshark, norm and parseFollow
// are shared with the course's own comparison of its expected files
// against tshark, so the two read tshark the same way.
import { readdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// Verify checksums (off by default in Wireshark), reassemble IP and TCP,
// two passes so a fragment can name the frame that completes it.
export const PREFS = ['-n', '-2', '-o', 'ip.check_checksum:TRUE',
  '-o', 'tcp.check_checksum:TRUE', '-o', 'udp.check_checksum:TRUE',
  '-o', 'ip.defragment:TRUE', '-o', 'tcp.desegment_tcp_streams:TRUE'];

// From --tshark, then $TSHARK, then PATH, then a mounted Wireshark disk
// image. Returns { path, version } or null.
export function findTshark(given) {
  const candidates = [given, process.env.TSHARK, 'tshark'];
  for (const vol of existsSync('/Volumes') ? readdirSync('/Volumes') : []) {
    if (vol.startsWith('Wireshark')) {
      candidates.push(`/Volumes/${vol}/Wireshark.app/Contents/MacOS/tshark`);
    }
  }
  for (const c of candidates.filter(Boolean)) {
    const r = spawnSync(c, ['--version'], { encoding: 'utf8' });
    if (r.status === 0) return { path: c, version: r.stdout.split('\n')[0].trim() };
  }
  return null;
}

export function runTshark(tshark, argv) {
  return spawnSync(tshark, argv, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

// The -T fields arguments for a list of fields, with peek's layout.
export function fieldArgs(names) {
  return ['-T', 'fields', '-E', 'header=y', '-E', 'separator=/t',
    '-E', 'occurrence=a', '-E', 'aggregator=,', ...names.flatMap((f) => ['-e', f])];
}

const isHex = (s) => /^0x[0-9a-f]+$/i.test(s);
const isDec = (s) => /^-?\d+$/.test(s);
const BOOL = { true: '1', false: '0', 1: '1', 0: '0' };

function decimalTime(s) {
  const m = /^(\d+)\.(\d+)$/.exec(s);
  if (!m) return null;
  return `${m[1]}.${m[2].replace(/0+$/, '')}`;
}

// One value, made comparable without losing information.
export function norm(v) {
  const s = v.trim();
  if (isHex(s)) return String(BigInt(s));
  if (isDec(s)) return String(BigInt(s));
  if (s.toLowerCase() in BOOL) return BOOL[s.toLowerCase()];
  const t = decimalTime(s);
  if (t !== null) return t;
  // Addresses (IPv4, IPv6, MAC) compare without case; every other string,
  // a URI or a station name, must match exactly.
  return /^[0-9a-f:.]+$/i.test(s) ? s.toLowerCase() : s;
}

export const normCell = (v) => v.split(',').map(norm).join(',');

// tshark -z follow,tcp,raw,N prints hex lines; the second node's lines
// start with a tab.
export function parseFollow(text) {
  const out = { c2s: [], s2c: [] };
  const body = text.split(/^=+$/m)[1] ?? '';
  for (const line of body.split('\n')) {
    if (!/^\t?[0-9a-f]+$/i.test(line)) continue;
    const dir = line.startsWith('\t') ? 's2c' : 'c2s';
    out[dir].push(Buffer.from(line.trim(), 'hex'));
  }
  return { c2s: Buffer.concat(out.c2s), s2c: Buffer.concat(out.s2c) };
}
