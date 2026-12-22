// Import only Grove's browser code. Read the committed files, never the user's working copy.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const where = process.argv[2];
const directory = new URL('../../../sites/free-to-learn/live/courses/specialist-cascade-lab/grove/', import.meta.url);
const manifest = new URL('./upstream.json', import.meta.url);
const revision = process.argv[3] || JSON.parse(readFileSync(manifest)).revision;
if (!where || !/^[a-f0-9]{40}$/.test(revision)) {
  throw Error('Usage: node courses/specialist-cascade-lab/grove/sync.mjs <workshop checkout> [full commit SHA]');
}
const read = name => execFileSync('git', ['-C', where, 'show', revision + ':' + name]);
function replace(source, find, replacement) {
  if (source.split(find).length !== 2) throw Error('Check the Workshop page for changes at ' + find);
  return source.replace(find, replacement);
}
const files = new Map();
for (const name of ['grove.css', 'grove.svg', 'grove-flight.js', 'grove-evolve.js', 'grove-lab.js',
  'grove-art.js', 'grove-dispatch.js', 'grove-stage.js', 'grove-wind.js', 'grove.js']) {
  files.set(name, read('static/' + name));
}
files.set('LICENSE.txt', read('LICENSE'));
let garden = read('static/grove.html').toString().replaceAll('"/static/grove', '"./grove');
garden = replace(garden, '<footer>', '<footer><a href="./index.html">Back to the lesson</a>');
files.set('garden.html', Buffer.from(garden));
const hashes = Object.fromEntries([...files].map(([name, bytes]) =>
  [name, createHash('sha256').update(bytes).digest('hex')]));
const pin = JSON.stringify({ repository: 'https://github.com/itsHabib/specialist-workshop', revision, hashes }, null, 2) + '\n';
if (!process.argv[3] && readFileSync(manifest, 'utf8') !== pin) throw Error('Unexpected files for pinned commit');
for (const [name, bytes] of files) writeFileSync(new URL(name, directory), bytes);
writeFileSync(manifest, pin);
console.log('Imported ' + files.size + ' Grove files at ' + revision);
