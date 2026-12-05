// Deterministic checks for the 5-Step Interactive Explorer: markup in index.html#explorer, explorer.js, explorer.css.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const COURSE = fileURLToPath(new URL('..', import.meta.url));
const LIVE = join(COURSE, '..', '..', 'sites', 'free-to-learn', 'live');
const LIVE_COURSE = join(LIVE, 'courses', 'post-quantum-cryptography');
const html = readFileSync(join(COURSE, 'index.html'), 'utf8');
const js = readFileSync(join(COURSE, 'explorer.js'), 'utf8');

const rungs = [...html.matchAll(/<section class="rung" id="rung-(\d)"[\s\S]*?<\/section>/g)];
const words = s => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;

test('explorer has exactly five rungs, numbered 1 to 5 in order', () => {
  assert.deepEqual(rungs.map(m => m[1]), ['1', '2', '3', '4', '5']);
});

test('each rung explanation is at most 100 words', () => {
  for (const [section, n] of rungs) {
    const text = section.match(/<div class="rung-text">([\s\S]*?)<\/div>/);
    assert.ok(text, 'rung ' + n + ' has .rung-text');
    const count = words(text[1]);
    assert.ok(count > 20 && count <= 100, `rung ${n} has ${count} words`);
  }
});

test('each rung puts a prediction control before a hidden reveal and an interactive poke', () => {
  for (const [section, n] of rungs) {
    const predict = section.indexOf('data-predict="' + n + '"');
    const reveal = section.indexOf('<div class="reveal" hidden');
    assert.ok(predict > 0, 'rung ' + n + ' prediction');
    assert.ok(reveal > predict, 'rung ' + n + ' reveal after prediction and hidden');
    const choices = section.match(/data-choice="/g) || [];
    assert.ok(choices.length >= 2, 'rung ' + n + ' has at least two prediction choices');
    assert.match(section, /class="poke"/, 'rung ' + n + ' poke');
    assert.match(section, /<svg id="r\d-svg"[^>]*role="img"[^>]*aria-labelledby=/, 'rung ' + n + ' labelled svg');
    assert.match(section, /disabled>/, 'rung ' + n + ' key control starts locked until prediction');
  }
  // Every rung wires a prediction with a correct answer that exists as a choice.
  for (const m of js.matchAll(/wirePrediction\((\d), '([a-z-]+)'/g)) {
    const section = rungs.find(r => r[1] === m[1])[0];
    assert.ok(section.includes(`data-choice="${m[2]}"`), `rung ${m[1]} correct choice ${m[2]} exists`);
  }
  assert.equal([...js.matchAll(/wirePrediction\(\d/g)].length, 5);
});

test('explorer HTML is strict-CSP clean: CSP meta, no inline scripts, styles or handlers', () => {
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self'; style-src 'self'/);
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    assert.match(attrs, /\bsrc="/);
    assert.equal(body.trim(), '');
  }
  assert.doesNotMatch(html, /\son[a-z]+="|\sstyle="|<style/);
  assert.doesNotMatch(js, /setAttribute\(['"]style|\.style\.|innerHTML|\beval\(|new Function|fetch\(|XMLHttpRequest/);
});

test('explorer is linked from the course index and the live overview', () => {
  assert.ok(html.includes('href="#explorer"') && html.includes('<section class="explorer" id="explorer"'));
  assert.ok(html.includes('<script type="module" src="explorer.js"></script>') && html.includes('href="explorer.css"'));
  const overview = readFileSync(join(LIVE, 'post-quantum-cryptography.html'), 'utf8');
  assert.ok(overview.includes('href="/courses/post-quantum-cryptography/#explorer">5-Step Interactive Explorer'));
});

test('live mirror files are byte-identical to the course source and allowlisted', () => {
  const allow = readFileSync(join(LIVE, '.vercelignore'), 'utf8').split('\n');
  for (const file of ['explorer.js', 'explorer.css', 'index.html', 'style.css']) {
    const live = join(LIVE_COURSE, file);
    assert.ok(existsSync(live), file + ' mirrored');
    assert.ok(readFileSync(live).equals(readFileSync(join(COURSE, file))), file + ' byte-identical');
    assert.ok(allow.includes('!courses/post-quantum-cryptography/' + file), file + ' allowlisted');
  }
});
