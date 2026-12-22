// Run after editing the five-rung project. Pass --check to detect stale downloads.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { zipFiles } from '../../adaptive-decision-engine/zip.mjs';

const course = new URL('../', import.meta.url);
const download = new URL('../../sites/free-to-learn/live/courses/specialist-cascade-lab/parcel-desk.zip', course);
const entries = ['AGENT-TRACK.md'];
function collect(folder) {
  for (const file of readdirSync(new URL(folder, course), { withFileTypes: true })) {
    if (file.name.startsWith('.')) continue;
    const path = folder + file.name;
    if (file.isDirectory()) collect(path + '/');
    else if (file.isFile()) entries.push(path);
    else throw new Error('Unexpected archive member ' + path);
  }
}
collect('agent-track/');
const archive = Buffer.from(zipFiles(entries.sort().map(path => [path, readFileSync(new URL(path, course))])));
if (process.argv.includes('--check')) {
  assert.ok(archive.equals(readFileSync(download)), 'The parcel desk download differs from its source.');
} else {
  writeFileSync(download, archive);
}
console.log(`parcel-desk.zip matches ${entries.length} project files (${archive.length} bytes).`);
