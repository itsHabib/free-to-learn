import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splitCrash, tornWrite, compactPage, recoverTwice, checkpointRedo } from '../studio-engine.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rungs = html.split('<section class="rung"').slice(1);
const words = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

test('rung 1: journal finishes the split, no journal strands the right half', () => {
  assert.equal(splitCrash({ journal: true, cutAfter: 2 }).reachable.length, 8);
  assert.deepEqual(splitCrash({ journal: false, cutAfter: 2 }).lost, [50, 60, 70, 80]);
});

test('rung 2: a receipt written first repairs a torn page', () => {
  assert.equal(tornWrite({ receiptFirst: true }).recovered, 'balance 150');
  assert.equal(tornWrite({ receiptFirst: false }).repaired, false);
});

test('rung 3: compaction must move slots with rows', () => {
  assert.deepEqual(compactPage({ updateSlots: true }).reads, { A: 'A', C: 'C', D: 'D' });
  assert.equal(compactPage({ updateSlots: false }).reads.C, 'D');
});

test('rung 4: without an undone receipt a second crash erases twice', () => {
  assert.equal(recoverTwice({ compensation: true }).final.B, 100);
  assert.equal(recoverTwice({ compensation: false }).final.B, 95);
});

test('rung 5: redo must start at the oldest unsaved change, not the checkpoint', () => {
  assert.equal(checkpointRedo({ startAtOldest: true }).pageSurvives, true);
  assert.equal(checkpointRedo({ startAtOldest: false }).pageSurvives, false);
});

test('course page studio: five rungs, strict CSP, no inline styles or scripts', () => {
  assert.equal(rungs.length, 5);
  assert.match(html, /script-src 'self'; style-src 'self'/);
  assert.doesNotMatch(html, /\sstyle=/);
  assert.doesNotMatch(html, /<style/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/);
});

test('each rung: <=100 words before acting, <=6 logic lines, prediction before the plug', () => {
  for (const rung of rungs) {
    const before = rung.slice(0, rung.indexOf('<pre'));
    assert.ok(words(before) <= 100, `too many words: ${words(before)}`);
    const code = rung.match(/<code>([\s\S]*?)<\/code>/)[1];
    assert.ok(code.trim().split('\n').length <= 6);
    assert.ok(rung.indexOf('class="predict"') < rung.indexOf('data-run disabled'));
    assert.match(rung, /data-run disabled/);
  }
});
