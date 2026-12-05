import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { copiesVersusChecks, sumRepair, curveRepair, byteMath, bitRot, ROT_FILE } from '../studio-model.js';
import { STEPS } from '../studio-steps.js';

test('three copies and two check shards both survive every pair, at very different cost', () => {
  for (let k = 2; k <= 12; k++) {
    const r = copiesVersusChecks(k);
    assert.equal(r.copyPairs.survived, r.copyPairs.tried);
    assert.equal(r.checkPairs.survived, r.checkPairs.tried, 'real rebuild of every pair');
    assert.equal(r.copyExtra, 2 * k);
    assert.equal(r.checkExtra, 2);
  }
});

test('one sum drive repairs one loss but leaves many candidates for two', () => {
  assert.deepEqual(sumRepair(1).candidates, [[7]]);
  const two = sumRepair(2);
  assert.ok(two.candidates.length > 1);
  for (const [a, b] of two.candidates) assert.equal(a + b, two.missing);
});

test('any four of six curve points redraw the curve; three do not', () => {
  for (const lost of [0, 1, 2]) assert.equal(curveRepair(lost).unique, true);
  const three = curveRepair(3);
  assert.equal(three.unique, false);
  for (const [x, y] of three.survivors) assert.ok(Math.abs(three.rival(x) - y) < 1e-9, 'rival fits survivors');
  assert.ok(three.lost.some(i => Math.abs(three.rival(three.all[i][0]) - three.all[i][1]) > 0.1), 'rival misses a lost point');
});

test('byte wheel products stay in one byte and divide back exactly', () => {
  for (let b = 2; b <= 255; b++) {
    const r = byteMath(200, b);
    assert.ok(r.wheel >= 0 && r.wheel <= 255);
    assert.equal(r.undone, 200);
    assert.equal(r.fitsByte, false);
  }
  assert.equal(byteMath(200, 2).wheelBigger, false, 'the common guess fails at the default setting');
});

test('silent rot in a data shard poisons a blind rebuild; fingerprints repair every case', () => {
  for (let shard = 0; shard < 6; shard++) {
    assert.equal(bitRot(shard, true).correct, true);
    assert.deepEqual(bitRot(shard, true).flagged, [shard]);
    assert.equal(bitRot(shard, false).correct, shard >= 4);
  }
  assert.notEqual(bitRot(2, false).text, ROT_FILE);
});

test('each step keeps its words before the action under 100 and offers a real prediction', () => {
  assert.equal(STEPS.length, 5);
  for (const step of STEPS) {
    const words = (step.intro.replace(/<[^>]+>/g, '') + ' ' + step.knob.label + ' ' + step.question).split(/\s+/).filter(Boolean);
    assert.ok(words.length <= 100, step.id + ' has ' + words.length + ' words');
    const r = step.run({ value: step.knob.value, toggle: false });
    assert.ok(step.choices.some(c => c.id === r.answer), step.id + ' answer is a choice');
    assert.ok(step.choices.length >= 2);
  }
});

test('the studio page loads without inline styles or scripts under a self-only policy', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /script-src 'self'/);
  assert.match(html, /style-src 'self'/);
  assert.doesNotMatch(html, /\sstyle="|<style|\son[a-z]+="/);
  assert.match(html, /src="studio\.js"/);
  const css = readFileSync(new URL('../studio.css', import.meta.url), 'utf8');
  assert.match(css, /#FAF8F4/);
});
