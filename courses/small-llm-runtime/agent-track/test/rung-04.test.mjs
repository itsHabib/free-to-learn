// Rung 4: paged KV blocks, copy-on-write shared prefix, LRU eviction.
import test from 'node:test';
import assert from 'node:assert/strict';
import { expectCaught, implementations, trap } from './helpers.mjs';

const FILE = 'rung-04-paged-blocks.mjs';
const impls = await implementations(FILE);
const buggy = await trap('rung-04-llm-bug.mjs');

const SYSTEM = [101, 102, 103, 104, 105, 106]; // 6 tokens: one full block of 4 plus a half-filled block

/** Conservation: every block is exactly one of free, cached-evictable or used. */
function audit(mgr) {
  const s = mgr.stats();
  assert.equal(s.free + s.evictable + s.used, mgr.numBlocks, `blocks leaked: ${JSON.stringify(s)}`);
  assert.equal(s.refSum, s.tableRefs, `reference counts drifted from block tables: ${JSON.stringify(s)}`);
}

function checkSharedPrefixIsolation(impl) {
  const mgr = new impl.BlockManager({ numBlocks: 128, blockSize: 4 });
  mgr.createSequence('system', SYSTEM);
  const users = 50;
  for (let u = 0; u < users; u++) mgr.fork('system', `user-${u}`);
  for (let u = 0; u < users; u++) {
    for (let t = 0; t < 3; t++) mgr.append(`user-${u}`, 1000 + u * 10 + t);
  }
  for (let u = 0; u < users; u++) {
    const want = [...SYSTEM, 1000 + u * 10, 1000 + u * 10 + 1, 1000 + u * 10 + 2];
    assert.deepEqual(mgr.read(`user-${u}`), want, `user-${u} reads another user's tokens: shared block written in place`);
  }
  assert.deepEqual(mgr.read('system'), SYSTEM, 'the shared system prompt was modified: shared block written in place');
  audit(mgr);
  return mgr;
}

function checkSharingSavesMemory(impl) {
  const mgr = checkSharedPrefixIsolation(impl);
  const first = mgr.physicalBlocks('system')[0];
  for (let u = 0; u < 50; u++) assert.equal(mgr.physicalBlocks(`user-${u}`)[0], first, 'full prefix block must stay shared');
  assert.equal(mgr.blocks[first].refCount, 51);
  assert.equal(mgr.stats().used, 2 + 50 * 2, 'each user should own only its copied tail and one new block');
}

for (const [label, impl] of impls) {
  test(`${label}: a single sequence reads back what it wrote across blocks`, () => {
    const mgr = new impl.BlockManager({ numBlocks: 8, blockSize: 4 });
    mgr.createSequence('a');
    const tokens = Array.from({ length: 11 }, (_, i) => i * 3);
    for (const t of tokens) mgr.append('a', t);
    assert.deepEqual(mgr.read('a'), tokens);
    assert.equal(mgr.physicalBlocks('a').length, 3);
    audit(mgr);
  });
  test(`${label}: fifty users fork one system prompt and stay isolated`, () => checkSharedPrefixIsolation(impl));
  test(`${label}: the full prefix block is shared, not copied`, () => checkSharingSavesMemory(impl));
  test(`${label}: freeing returns blocks and keeps counts conserved`, () => {
    const mgr = checkSharedPrefixIsolation(impl);
    for (let u = 0; u < 50; u++) mgr.freeSequence(`user-${u}`);
    audit(mgr);
    assert.equal(mgr.blocks[mgr.physicalBlocks('system')[0]].refCount, 1);
    assert.deepEqual(mgr.read('system'), SYSTEM);
  });
  test(`${label}: a finished prompt's full blocks are reused by the next identical prompt`, () => {
    const mgr = new impl.BlockManager({ numBlocks: 8, blockSize: 4 });
    const prompt = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    mgr.createSequence('a', prompt);
    const firstTwo = mgr.physicalBlocks('a').slice(0, 2);
    mgr.freeSequence('a');
    audit(mgr);
    assert.equal(mgr.stats().evictable, 2, 'two full blocks stay cached');
    mgr.createSequence('b', prompt);
    assert.deepEqual(mgr.physicalBlocks('b').slice(0, 2), firstTwo);
    assert.deepEqual(mgr.read('b'), prompt);
    audit(mgr);
  });
  test(`${label}: eviction is least-recently-used and never touches a referenced block`, () => {
    const mgr = new impl.BlockManager({ numBlocks: 4, blockSize: 2 });
    mgr.createSequence('old', [1, 2]);
    mgr.createSequence('newer', [3, 4]);
    mgr.createSequence('live', [5, 6]);
    const [oldBlock] = mgr.physicalBlocks('old');
    const [newerBlock] = mgr.physicalBlocks('newer');
    const [liveBlock] = mgr.physicalBlocks('live');
    mgr.freeSequence('old');
    mgr.freeSequence('newer');
    mgr.createSequence('x', [7, 8]); // takes the last free block
    mgr.createSequence('y', [9, 10]); // must evict 'old', the least recently used
    assert.equal(mgr.physicalBlocks('y')[0], oldBlock);
    mgr.createSequence('z', [11, 12]); // then 'newer'
    assert.equal(mgr.physicalBlocks('z')[0], newerBlock);
    assert.deepEqual(mgr.read('live'), [5, 6], 'a live block was evicted');
    assert.ok(![oldBlock, newerBlock].includes(liveBlock));
    assert.throws(() => mgr.createSequence('w', [13, 14]), impl.OutOfBlocksError);
    audit(mgr);
  });
}

test('trap: writing a shared tail block in place is caught', () => {
  expectCaught(checkSharedPrefixIsolation, buggy, /shared block written in place/);
});

test('trap: why it slips past a quick demo — one sequence alone works', () => {
  const mgr = new buggy.BlockManager({ numBlocks: 8, blockSize: 4 });
  mgr.createSequence('a', [1, 2, 3, 4, 5, 6]);
  mgr.append('a', 7);
  assert.deepEqual(mgr.read('a'), [1, 2, 3, 4, 5, 6, 7]);
});
