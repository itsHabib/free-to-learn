// node --test tests/shorts-ladder.test.mjs
// Checks the five-part Shorts ladder scripts and the metrics recorded by the latest render.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SPECS, LIMITS, spokenWords, bannedHits } from '../films/shorts-ladder/build_shorts_ladder.mjs';

const dir = new URL('../films/shorts-ladder/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dir), 'utf8');

test('ladder has five progressive parts in order', () => {
  assert.deepEqual(SPECS.map((s) => s.prefix), ['01', '02', '03', '04', '05']);
  assert.deepEqual(SPECS.map((s) => s.slug), [
    'part-01-harvest-now-decrypt-later', 'part-02-why-noise-breaks-key-agreement', 'part-03-chosen-ciphertext-probing',
    'part-04-signature-leakage-and-rejection', 'part-05-hybrid-belt-and-suspenders']);
});

test('scripts speak no arithmetic, formulas, digits or code names, and stay within 56 words', () => {
  for (const s of SPECS) {
    assert.deepEqual(bannedHits(s), [], s.slug);
    assert.ok(spokenWords(s) <= LIMITS.maxWords, `${s.slug}: ${spokenWords(s)} words`);
  }
});

test('banned list catches the formula and variable phrasing the brief forbids', () => {
  const probe = (say) => bannedHits({ segments: [{ id: 'probe', say }] }).length > 0;
  for (const bad of ['round it mod 3329', 'multiply by 2', 'then u16 reads it', 'check reU first', 'add s0 to the sum', 'a equals b']) assert.ok(probe(bad), bad);
  assert.equal(probe('Both snap to the same bit.'), false);
});

test('each part keeps captions, transcript and metrics that meet the brief limits', () => {
  for (const s of SPECS) {
    for (const f of ['english.vtt', 'transcript.md', 'metrics.json']) assert.ok(existsSync(new URL(`${s.slug}/${f}`, dir)), `${s.slug}/${f}`);
    const m = JSON.parse(read(`${s.slug}/metrics.json`));
    assert.equal(m.width, 1080); assert.equal(m.height, 1920);
    assert.ok(m.duration_s >= LIMITS.minDur && m.duration_s <= LIMITS.maxDur, `${s.slug} duration ${m.duration_s}`);
    assert.ok(m.silence_pct >= LIMITS.minSilence && m.silence_pct <= LIMITS.maxSilence, `${s.slug} silence ${m.silence_pct}`);
    assert.ok(m.spoken_words <= LIMITS.maxWords);
    assert.ok(m.max_non_caption_words_per_frame <= LIMITS.maxFrameWords, `${s.slug} frame words ${m.max_non_caption_words_per_frame}`);
    assert.ok(m.min_label_px >= LIMITS.minFontPx, `${s.slug} min label ${m.min_label_px}`);
    assert.equal(m.silent_lead_s, 1);
    assert.equal(m.pass, true);
    const vtt = read(`${s.slug}/english.vtt`);
    assert.ok(vtt.startsWith('WEBVTT'));
    for (const g of s.segments) assert.ok(vtt.includes(g.say), `${s.slug} caption ${g.id}`);
  }
});

test('stage files load under a self-only policy with no inline style or script', () => {
  const html = read('shorts_ladder_stage.html');
  assert.match(html, /script-src 'self'; style-src 'self'/);
  assert.doesNotMatch(html, /<style|style="|<script>(?!<\/script>)/);
  assert.match(read('shorts_ladder_stage.css'), /--paper: #FAF8F4/);
});
