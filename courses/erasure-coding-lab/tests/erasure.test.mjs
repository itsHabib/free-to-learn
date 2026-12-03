import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { test, after } from 'node:test';
import {
  add, mul, inv, pow, log, exp, generator, invert, encode, recover, crc32, verify, syndromes,
} from '../rs-engine.js';
import { examCase, gradeExam } from '../exam.js';
import { lessons } from '../lessons.js';

// Count executed assertions, including the cases inside exhaustive loops. Only
// successful assertions increment the count, so a failing run cannot report a pass.
let assertions = 0;
function equal(actual, expected, context) {
  assert.deepStrictEqual(actual, expected, context);
  assertions++;
}
function rejects(action, context) {
  assert.throws(action, Error, context);
  assertions++;
}
after(() => console.log(`erasure.test.mjs: ${assertions} assertions passed`));

// Independent oracle: multiply two bit polynomials, then reduce the complete
// 15-bit product by long division. This uses no production tables/functions.
function polynomialProduct(a, b) {
  let product = 0;
  for (let bit = 0; bit < 8; bit++) {
    if ((b & (1 << bit)) !== 0) product ^= a << bit;
  }
  for (let bit = 14; bit >= 8; bit--) {
    if ((product & (1 << bit)) !== 0) product ^= 0x11d << (bit - 8);
  }
  return product;
}

function matrixProduct(left, right) {
  return left.map(row => Array.from(right[0], (_, column) =>
    row.reduce((sum, coefficient, i) => sum ^ polynomialProduct(coefficient, right[i][column]), 0)));
}

function identity(n) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Number(i === j)));
}

function fixture(k) {
  return Array.from({ length: k }, (_, i) => Uint8Array.of(
    0, 255, 2 ** (i % 8), (0x81 + 37 * i) & 255, (11 * i) ^ 0xe9, i, 0x1d,
  ));
}

function* subsets(n, count, start = 0, prefix = []) {
  if (count === 0) {
    yield prefix;
    return;
  }
  for (let i = start; i <= n - count; i++) {
    yield* subsets(n, count - 1, i + 1, [...prefix, i]);
  }
}

function erase(stripe, indices) {
  return stripe.map((shard, i) => indices.includes(i) ? null : shard.slice());
}

test('byte products match long division by 0x11D on the full multiplication table', () => {
  equal(mul(0x80, 2), 0x1d, 'high bit crosses the byte boundary');
  equal(mul(0x53, 0xca), 0x8f);
  const values = Array.from({ length: 256 }, (_, i) => i);
  for (const a of values) {
    equal(values.map(b => mul(a, b)), values.map(b => polynomialProduct(a, b)), `row ${a}`);
    equal(values.map(b => add(a, b)), values.map(b => a ^ b), `addition row ${a}`);
  }
});

test('addition cancels each byte and multiplication distributes over independent bit patterns', () => {
  for (let a = 0; a < 256; a++) {
    equal(add(a, a), 0);
    equal(add(a, 0), a);
    equal(mul(a, 1), a);
    equal(mul(a, 0), 0);
    for (const [b, c] of [[0, a], [1, 0x80], [0x53, 0xca], [255 - a, (a + 17) & 255]]) {
      equal(mul(a, add(b, c)), add(mul(a, b), mul(a, c)), `distribute ${a} over ${b},${c}`);
    }
  }
});

test('powers of two enumerate every nonzero value and logarithms undo the walk', () => {
  const powers = Array.from({ length: 255 }, (_, i) => exp(i));
  equal(new Set(powers).size, 255);
  equal(powers.includes(0), false);
  equal(exp(255), 1);
  for (let i = 0; i < 255; i++) {
    equal(exp(i + 1), polynomialProduct(powers[i], 2));
    equal(log(powers[i]), i);
    equal(pow(2, i), powers[i]);
    equal(mul(powers[i], inv(powers[i])), 1);
  }
  rejects(() => inv(0), 'zero has no multiplicative inverse');
  rejects(() => log(0), 'zero does not occur among the powers of two');
});

test('inversion pivots across a zero diagonal, and a repeated row is singular', () => {
  const swapPivot = [[0, 3, 5], [1, 7, 4], [0, 1, 2]];
  const inverse = invert(swapPivot);
  equal(matrixProduct(swapPivot, inverse), identity(3));
  equal(matrixProduct(inverse, swapPivot), identity(3));
  rejects(() => invert([[1, 2], [1, 2]]));
});

test('single XOR parity rebuilds one missing drive but admits two different invoices after a URE', () => {
  const first = [Uint8Array.of(0x12), Uint8Array.of(0x34), Uint8Array.of(0x65)];
  const second = [Uint8Array.of(0x13), Uint8Array.of(0x35), Uint8Array.of(0x65)];
  const encoded = encode(first, 1, 'xor');
  const other = encode(second, 1, 'xor');
  equal(encoded[3][0], 0x12 ^ 0x34 ^ 0x65);
  equal(erase(encoded, [0, 1]), erase(other, [0, 1]));
  equal(recover(erase(encoded, [0]), 3, 1, 'xor').shards, encoded);
  rejects(() => recover(erase(encoded, [0, 1]), 3, 1, 'xor'));
});

test('two identical parity drives supply just one independent data equation', () => {
  const data = fixture(4);
  const encoded = encode(data, 2, 'duplicate');
  equal(encoded[4], encoded[5]);
  const alternative = data.map(shard => shard.slice());
  alternative[1][3] ^= 0x9b;
  alternative[3][3] ^= 0x9b;
  equal(erase(encode(alternative, 2, 'duplicate'), [1, 3]), erase(encoded, [1, 3]));
  rejects(() => recover(erase(encoded, [1, 3]), 4, 2, 'duplicate'));
  equal(recover(erase(encoded, [1, 4]), 4, 2, 'duplicate').shards, encoded);
});

for (const kind of ['vandermonde', 'cauchy']) {
  for (const [k, m] of [[4, 2], [6, 3]]) {
    test(`${kind} (${k},${m}) preserves data and rebuilds every erasure set through its limit`, () => {
      const data = fixture(k);
      const encoded = encode(data, m, kind);
      const matrix = generator(k, m, kind);
      equal(encoded.slice(0, k), data);
      equal(matrix.map(row => row.length), Array(k + m).fill(k));
      equal(matrix.slice(0, k).map(row => Array.from(row)), identity(k));
      equal(encoded.map(shard => Array.from(shard)), matrixProduct(matrix, data));
      const covered = [];
      for (let losses = 0; losses <= m; losses++) {
        let seen = 0;
        for (const dropped of subsets(k + m, losses)) {
          const input = erase(encoded, dropped);
          const repaired = recover(input, k, m, kind);
          equal(repaired.shards, encoded, `restore missing positions [${dropped}]`);
          equal(input, erase(encoded, dropped), 'repair does not mutate the read buffers');
          if (losses === m) {
            const survivors = matrix.filter((_, i) => !dropped.includes(i));
            equal(matrixProduct(survivors, invert(survivors)), identity(k),
              `invert rows surviving [${dropped}]`);
          }
          seen++;
        }
        covered.push(seen);
      }
      equal(covered, k === 4 ? [1, 6, 15] : [1, 9, 36, 84]);
      for (const dropped of subsets(k + m, m + 1)) {
        rejects(() => recover(erase(encoded, dropped), k, m, kind), `refuse loss of [${dropped}]`);
      }
    });
  }
}

test('the last augmented matrix displays the inverse actually used to reconstruct bytes', () => {
  const k = 4, m = 2, kind = 'cauchy';
  const encoded = encode(fixture(k), m, kind);
  const input = erase(encoded, [0, 2]);
  const repaired = recover(input, k, m, kind, true);
  equal(repaired.shards, encoded);
  equal(repaired.selected, [1, 3, 4, 5]);
  equal(repaired.steps.length > 1, true);
  const final = repaired.steps.at(-1).matrix;
  equal(final.map(row => Array.from(row).slice(0, k)), identity(k));
  equal(final.map(row => Array.from(row).slice(k)), repaired.inverse.map(row => Array.from(row)));
  equal(matrixProduct(repaired.inverse, repaired.selected.map(i => input[i])), fixture(k).map(row => Array.from(row)));
});

test('P and Q residuals expose the changed byte and its distinct power-of-two weight', () => {
  const k = 4;
  const encoded = encode(fixture(k), 2, 'raid6');
  const expected = matrixProduct([[1, 1, 1, 1], [1, 2, 4, 8]], fixture(k));
  equal(encoded.slice(k).map(row => Array.from(row)), expected);
  const clean = syndromes(encoded, k);
  equal(Array.from(clean.p), Array(7).fill(0));
  equal(Array.from(clean.q), Array(7).fill(0));
  for (let i = 0; i < k; i++) {
    const bad = erase(encoded, []);
    bad[i][4] ^= 0x93;
    const residual = syndromes(bad, k);
    equal(residual.p[4], 0x93);
    equal(residual.q[4], polynomialProduct(2 ** i, 0x93));
    equal(mul(residual.q[4], inv(residual.p[4])), 2 ** i);
    equal(verify(bad, encoded.map(crc32)), [i]);
  }
  for (const dropped of subsets(k + 2, 2)) {
    equal(recover(erase(encoded, dropped), k, 2, 'raid6').shards, encoded);
  }
});

test('IEEE CRC-32 verifies independent known answers, present mismatches and trusted rebuild output', () => {
  equal(crc32(new Uint8Array()), 0);
  equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const encoded = encode(fixture(4), 2, 'raid6');
  const checksums = encoded.map(crc32);
  const faulty = erase(encoded, [0]);
  faulty[3][2] ^= 1;
  equal(verify(faulty, checksums), [3]);
  const quarantined = faulty.map((shard, i) => i === 3 ? null : shard);
  const rebuilt = recover(quarantined, 4, 2, 'raid6').shards;
  equal(verify(rebuilt, checksums), []);
  equal(rebuilt, encoded);
});

test('a self-consistent but wrong stripe passes parity and fails trusted fingerprints', () => {
  const data = fixture(4);
  const prior = encode(data, 2, 'raid6');
  data[2][3] ^= 0x40;
  const wrong = encode(data, 2, 'raid6');
  const syndrome = syndromes(wrong, 4);
  equal(Array.from(syndrome.p), Array(7).fill(0));
  equal(Array.from(syndrome.q), Array(7).fill(0));
  equal(verify(wrong, prior.map(crc32)), [2, 4, 5]);
});

test('one bad sector costs one erasure only in its own stripe', () => {
  const original = encode(fixture(4), 2, 'raid6');
  const result = original.map(shard => new Uint8Array(shard.length));
  for (let sector = 0; sector < original[0].length; sector++) {
    const slice = original.map(shard => Uint8Array.of(shard[sector]));
    const failedDriveAndSector = sector === 3 ? [0, 1] : [0];
    const repaired = recover(erase(slice, failedDriveAndSector), 4, 2, 'raid6').shards;
    repaired.forEach((byte, i) => { result[i][sector] = byte[0]; });
  }
  equal(result, original);
});

test('inconsistent spare survivors cannot silently replace a damaged readable byte', () => {
  const stripe = erase(encode(fixture(4), 2, 'raid6'), [0]);
  stripe[5][2] ^= 0x80;
  rejects(() => recover(stripe, 4, 2, 'raid6'));
});

test('Vandermonde parity evaluates the polynomial passing through the systematic samples', () => {
  const coefficients = [0xa4, 0xb7, 0x00, 0x5b];
  function sample(x) {
    return coefficients.reduceRight((y, c) => polynomialProduct(y, x) ^ c, 0);
  }
  const samples = Array.from({ length: 6 }, (_, i) => Uint8Array.of(sample(i)));
  equal(encode(samples.slice(0, 4), 2, 'vandermonde'), samples);
});

test('Cauchy parity entries are reciprocals of differences between distinct row and column points', () => {
  const matrix = generator(6, 3, 'cauchy');
  for (let row = 6; row < 9; row++) {
    for (let column = 0; column < 6; column++) {
      equal(polynomialProduct(row ^ column, matrix[row][column]), 1);
    }
  }
});

test('ill-formed inputs are rejected before a rebuild or checksum can hide a mistake', () => {
  rejects(() => generator(0, 2));
  rejects(() => generator(255, 2));
  rejects(() => generator(4, 2, 'unrecognized family'));
  rejects(() => invert([[1, 0], [1]]));
  rejects(() => encode([[1], [2, 3]], 2));
  rejects(() => encode([[256], [1]], 2));
  rejects(() => recover([null], 4, 2));
  rejects(() => verify([Uint8Array.of(9)], []));
  rejects(() => verify([Uint8Array.of(9)], [-1]));
});

const invoiceAnswer = { prediction: 'recover', quarantine: [4], action: 'repair' };
const archiveAnswer = { prediction: 'stop', quarantine: [2], action: 'hold' };

test('transfer exam returns a verified replacement only after the right diagnosis and repair', () => {
  const incident = examCase('invoice');
  equal(incident.observed.flatMap((shard, i) => shard === null ? [i] : []), [0, 6]);
  equal(verify(incident.observed, incident.checksums), [4]);
  const result = gradeExam('invoice', invoiceAnswer);
  equal(result.passed, true);
  equal(result.verified, true);
  equal(result.shards.length, 9);
  equal(result.shards.map(crc32), incident.checksums);
  const damaged = incident.observed[4];
  equal(result.shards[4].some((b, j) => b !== damaged[j]), true);
  const wrongPlans = [
    { ...invoiceAnswer, prediction: 'stop' },
    { ...invoiceAnswer, quarantine: [] },
    { ...invoiceAnswer, quarantine: [3] },
    { ...invoiceAnswer, quarantine: [3, 4] },
    { ...invoiceAnswer, action: 'hold' },
  ];
  for (const wrong of wrongPlans) {
    const verdict = gradeExam('invoice', wrong);
    equal(verdict.passed, false);
    equal(verdict.verified, false);
    equal(verdict.shards, null, 'an incorrect submission cannot release bytes');
  }
});

test('transfer exam requires withholding a corrupt rebuild when no fourth erasure can be paid for', () => {
  const incident = examCase('archive');
  equal(incident.observed.flatMap((shard, i) => shard === null ? [i] : []), [1, 5, 7]);
  equal(verify(incident.observed, incident.checksums), [2]);
  // Exactly k apparent survivors always fit the observed equations. Their
  // internal consistency on its own cannot certify the original bytes.
  const unsafe = recover(incident.observed, incident.k, incident.m, incident.kind).shards;
  equal(verify(unsafe, incident.checksums).includes(2), true);
  const insufficient = incident.observed.map((shard, i) => i === 2 ? null : shard);
  rejects(() => recover(insufficient, incident.k, incident.m, incident.kind));
  const held = gradeExam('archive', archiveAnswer);
  equal(held.passed, true);
  equal(held.verified, false);
  equal(held.shards, null);
  for (const wrong of [
    { ...archiveAnswer, action: 'repair' },
    { ...archiveAnswer, prediction: 'recover' },
    { ...archiveAnswer, quarantine: [] },
    { ...archiveAnswer, quarantine: [7] },
  ]) {
    const verdict = gradeExam('archive', wrong);
    equal(verdict.passed, false);
    equal(verdict.verified, false);
    equal(verdict.shards, null);
  }
});

// This is a static check of shipped source. Running Chromium under the policy
// is a separate test of the rendered application.
const root = new URL('../', import.meta.url);
function readHtml() {
  return readFileSync(new URL('index.html', root), 'utf8');
}
function tagsOf(markup) {
  const tags = [];
  const pattern = /<([a-z][\w:-]*)\b((?:[^'">]|"[^"]*"|'[^']*')*)>/gi;
  for (const match of markup.replace(/<!--[\s\S]*?-->/g, '').matchAll(pattern)) {
    const attrs = new Map();
    const attributes = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    for (const [, key, quoted, single, plain] of match[2].matchAll(attributes)) {
      attrs.set(key.toLowerCase(), quoted ?? single ?? plain ?? '');
    }
    tags.push({ tag: match[1].toLowerCase(), attrs });
  }
  return tags;
}

function localAsset(ref, from) {
  const url = new URL(ref, from);
  equal(url.protocol, 'file:', `local asset: ${ref}`);
  equal(url.pathname.startsWith(root.pathname), true, `portable course asset: ${ref}`);
  equal(existsSync(url), true, `asset exists: ${ref}`);
  return url;
}

test('HTML has only local module scripts and stylesheets; no inline handlers or style', () => {
  const html = readHtml();
  const tags = tagsOf(html);
  const scripts = tags.filter(({ tag }) => tag === 'script');
  equal(scripts.length > 0, true);
  for (const { attrs } of scripts) {
    equal(attrs.get('type'), 'module');
    equal(Boolean(attrs.get('src')), true);
    localAsset(attrs.get('src'), root);
  }
  for (const [, body] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    equal(body.trim(), '', 'external scripts must have an empty body');
  }
  equal(tags.some(({ tag }) => tag === 'style'), false);
  for (const { attrs } of tags) {
    equal([...attrs.keys()].filter(key => key === 'style' || /^on/i.test(key)), []);
    for (const key of ['src', 'href']) {
      const ref = attrs.get(key);
      if (ref && !ref.startsWith('#')) localAsset(ref, root);
    }
  }
  const css = tags.filter(({ tag, attrs }) => tag === 'link' && attrs.get('rel') === 'stylesheet');
  equal(css.some(({ attrs }) => localAsset(attrs.get('href'), root).pathname.endsWith('/styles.css')), true);
  const seen = new Set();
  function inspectStyles(url) {
    if (seen.has(url.href)) return;
    seen.add(url.href);
    const text = readFileSync(url, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of text.matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/gi)) {
      if (match[1].startsWith('#')) continue;
      const asset = localAsset(match[1], url);
      if (asset.pathname.endsWith('.css')) inspectStyles(asset);
    }
    for (const match of text.matchAll(/@import\s+['"]([^'"]+)['"]/gi)) {
      inspectStyles(localAsset(match[1], url));
    }
  }
  for (const { attrs } of css) inspectStyles(localAsset(attrs.get('href'), root));
});

test('effective script and style policies are local-only, and all reachable module imports stay local', () => {
  const html = readHtml();
  const metas = tagsOf(html).filter(({ tag, attrs }) =>
    tag === 'meta' && attrs.get('http-equiv')?.toLowerCase() === 'content-security-policy');
  equal(metas.length, 1);
  const directives = new Map(metas[0].attrs.get('content').split(';').map(rule => {
    const [name, ...values] = rule.trim().split(/\s+/);
    return [name.toLowerCase(), values];
  }));
  for (const kind of ['script', 'style']) {
    const policy = directives.get(`${kind}-src`) ?? directives.get('default-src');
    equal(directives.get(`${kind}-src-elem`) ?? policy, ["'self'"]);
    const attrPolicy = directives.get(`${kind}-src-attr`) ?? policy;
    equal(attrPolicy.every(value => ["'self'", "'none'"].includes(value)), true);
  }
  equal(/'unsafe-(?:inline|eval)'/i.test(metas[0].attrs.get('content')), false);
  const visited = new Set();
  function visit(url) {
    if (visited.has(url.href)) return;
    visited.add(url.href);
    const source = readFileSync(url, 'utf8');
    equal(/\.setAttribute\(\s*['"](?:style|on\w+)['"]|\.style\.cssText\s*=/i.test(source), false, url.pathname);
    for (const { attrs } of tagsOf(source)) {
      equal([...attrs.keys()].filter(key => key === 'style' || /^on[a-z]+$/.test(key)), [],
        `runtime markup in ${url.pathname}`);
    }
    for (const match of source.matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"]([^'"]+)['"]/g)) {
      equal(/^\.{1,2}\//.test(match[1]), true, `browser-resolvable relative import: ${match[1]}`);
      visit(localAsset(match[1], url));
    }
  }
  for (const { attrs } of tagsOf(html).filter(({ tag }) => tag === 'script')) {
    visit(localAsset(attrs.get('src'), root));
  }
});


test('all eight lesson figures are local, accessible and CSP-clean', () => {
  equal(lessons.length, 8);
  for (let i = 0; i < lessons.length; i++) {
    const figure = readFileSync(new URL('figures/' + (i + 1) + '.svg', root), 'utf8');
    const tags = tagsOf(figure);
    equal(tags.some(tag => tag.tag === 'title'), true);
    equal(tags.some(tag => tag.tag === 'desc'), true);
    equal(tags.some(tag => ['script', 'style', 'foreignobject'].includes(tag.tag)), false);
    equal(tags.some(({ attrs }) => [...attrs.keys()].some(key => key === 'style' || /^on/i.test(key))), false);
    equal(tags.some(({ attrs }) => [...attrs].some(([key, v]) => key.endsWith('href') && !v.startsWith('#'))), false);
  }
});

test('the prediction and explanation fit the requested reading budgets in every lesson', () => {
  const count = (...parts) => parts.join(' ').trim().split(/\s+/u).length;
  for (const [i, lesson] of lessons.entries()) {
    const casePrompt = i === 7 ? examCase('invoice').ticket : '';
    const ordinary = [lesson.title, lesson.intro, lesson.plate, lesson.caption, lesson.prompt];
    const exam = [lesson.title, lesson.intro, casePrompt, 'D holds data. C holds check bytes. A readable drive may still return changed bytes.', 'Can you recover every data byte?'];
    equal(count(...(i === 7 ? exam : ordinary)) <= 120, true, 'lesson ' + (i + 1) + ' before prediction');
    if (i < 7) {
      equal(count(lesson.finding, lesson.detail, lesson.task) <= 180, true);
      equal(count('How the repair works', lesson.principle) <= 180, true);
    }
  }
});
