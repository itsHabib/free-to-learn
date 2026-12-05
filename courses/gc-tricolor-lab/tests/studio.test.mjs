// node --test tests/studio.test.mjs — the 5-step Interactive Studio models and page contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abandonedLoop, threeColorWave, frameSlices, pointerSwap, guardedSwap, countAndFree, reachable } from '../studio-engine.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const studioJs = readFileSync(new URL('../studio.js', import.meta.url), 'utf8');
const rungs = html.split('<section class="rung"').slice(1);
const words = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

test('step 1: counting arrows leaks an abandoned loop; tracing frees it', () => {
  const counted = abandonedLoop({ trace: false });
  assert.deepEqual(counted.freed, []);
  assert.deepEqual(counted.count, { A: 1, B: 1 });
  assert.deepEqual(abandonedLoop({ trace: true }).freed, ['A', 'B']);
});

test('step 1 control: counting still frees a chain with no loop', () => {
  assert.deepEqual(countAndFree({ A: ['B'], B: [] }, []).freed, ['A', 'B']);
  assert.deepEqual([...reachable({ A: ['B'], B: [], C: [] }, ['A'])].sort(), ['A', 'B']);
});

test('step 2: the white check stops the wave at the loop; without it the wave never ends', () => {
  const ok = threeColorWave({ checkWhite: true });
  assert.deepEqual(ok.visits, ['A', 'B', 'C']);
  assert.equal(ok.finished, true);
  assert.deepEqual(ok.freed, ['D']);
  const bad = threeColorWave({ checkWhite: false, maxVisits: 12 });
  assert.equal(bad.finished, false);
  assert.equal(bad.visits.length, 12);
});

test('step 3: slices that fit the frame never stutter; one big scan or oversize slices do', () => {
  const fit = frameSlices({ budget: 250, sliced: true });
  assert.equal(fit.stutters, 0);
  assert.equal(fit.frames.length, 8);
  assert.equal(fit.frames.reduce((a, b) => a + b, 0), 2000);
  assert.equal(frameSlices({ budget: 400, sliced: true }).stutters, 5);
  const all = frameSlices({ budget: 250, sliced: false });
  assert.deepEqual(all.frames, [2000]);
  assert.equal(all.frozenMs, 107);
});

test('step 4: moving the only arrow onto a black box mid-scan frees a live box', () => {
  const mid = pointerSwap({ appRunsMidScan: true });
  assert.deepEqual(mid.freedLive, ['W']);
  assert.ok(mid.freed.includes('Z'));
  const wait = pointerSwap({ appRunsMidScan: false });
  assert.deepEqual(wait.freed, ['Z']);
  assert.deepEqual(wait.freedLive, []);
});

test('step 5: a guard that paints grey but never queues still frees the live child', () => {
  const good = guardedSwap({ queueOnShade: true });
  assert.deepEqual(good.freed, ['Z']);
  assert.deepEqual(good.freedLive, []);
  const trap = guardedSwap({ queueOnShade: false });
  assert.deepEqual(trap.freedLive, ['C']);
  assert.equal(trap.color.W, 'grey');
});

test('course page studio: five named steps, strict CSP, no inline styles or scripts', () => {
  assert.equal(rungs.length, 5);
  for (const [i, name] of ['Abandoned Loops', 'Three-Color Wave', 'Slice Per Frame', 'Hidden Arrow Swap', 'Arrow Write Guard'].entries()) {
    assert.match(rungs[i], new RegExp(`${i + 1}\\. ${name}`));
    assert.match(rungs[i], new RegExp(`Pairs with Part ${i + 1}`));
  }
  assert.match(html, /script-src 'self'; style-src 'self'/);
  assert.doesNotMatch(html, /\sstyle=/);
  assert.doesNotMatch(html, /<style/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/);
  assert.doesNotMatch(studioJs, /\.style\b|setAttribute\(\s*['"]style/);
});

test('each step: <=100 words before acting, <=6 logic lines, prediction before the run button', () => {
  const studioIntro = html.slice(html.indexOf('<section class="studio"'), html.indexOf('<section class="rung"'));
  const first = rungs[0].slice(0, rungs[0].indexOf('<pre'));
  assert.ok(words(studioIntro) + words(first) <= 100, `studio intro plus step 1: ${words(studioIntro) + words(first)} words`);
  for (const rung of rungs) {
    const before = rung.slice(0, rung.indexOf('<pre'));
    assert.ok(words(before) <= 100, `too many words: ${words(before)}`);
    const code = rung.match(/<code>([\s\S]*?)<\/code>/)[1];
    const lines = code.replace(/<[^>]+>/g, '').split('\n');
    assert.ok(lines.length <= 6);
    for (const line of lines) assert.ok(line.length <= 32, line);
    assert.match(rung, /<figure class="studio-diagram"><svg role="img">/);
    assert.ok(rung.indexOf('class="studio-predict"') < rung.indexOf('data-run disabled'));
    assert.match(rung, /data-run disabled/);
  }
});
