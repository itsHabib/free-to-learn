// Rung 2: B+Tree splits. Leaf splits copy the first right key up; internal splits push it up.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, shuffledKeys, expectCaught } from './helpers.mjs';

const FILE = 'rung-02-bplus-tree.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);
const N = 300;

function build(m, n = N, seed = 7) {
  const tree = m.createTree(4);
  for (const k of shuffledKeys(n, seed)) m.insert(tree, k, `v${k}`);
  return tree;
}

/**
 * Walk the tree. Every key must lie in its bounds [low, high); internal nodes have one more child
 * than keys; leaves share one depth; no node is reachable twice; an internal separator must not
 * reappear in any internal node beneath it.
 */
function checkStructure(tree) {
  const seen = new Set();
  const leafDepths = new Set();
  const walk = (node, low, high, depth, internalAbove) => {
    assert.ok(!seen.has(node), 'a node is reachable from two parents');
    seen.add(node);
    for (let i = 0; i < node.keys.length; i++) {
      const k = node.keys[i];
      if (i > 0) assert.ok(node.keys[i - 1] < k, `keys out of order: ${node.keys[i - 1]} before ${k}`);
      assert.ok(low === null || k >= low, `key ${k} is below its subtree bound ${low}`);
      assert.ok(high === null || k < high, `key ${k} is at or above its subtree bound ${high}`);
    }
    if (node.leaf) {
      leafDepths.add(depth);
      return;
    }
    assert.equal(node.children.length, node.keys.length + 1, 'an internal node needs one more child than keys');
    for (const k of node.keys) {
      assert.ok(!internalAbove.has(k), `separator ${k} was pushed up but is still in an internal child`);
    }
    const above = new Set([...internalAbove, ...node.keys]);
    node.children.forEach((child, i) => {
      const lo = i === 0 ? low : node.keys[i - 1];
      const hi = i === node.keys.length ? high : node.keys[i];
      walk(child, lo, hi, depth + 1, above);
    });
  };
  walk(tree.root, null, null, 0, new Set());
  assert.equal(leafDepths.size, 1, 'every leaf must sit at the same depth');
}

function checkLeafSplitCopiesUp(m) {
  const tree = m.createTree(4);
  for (const k of [10, 20, 30, 40, 50]) m.insert(tree, k, `v${k}`);
  assert.equal(tree.root.leaf, false, 'five keys in a 4-key leaf must split');
  assert.deepEqual(tree.root.keys, [30], 'the separator is the first key of the right leaf');
  assert.deepEqual(tree.root.children[1].keys, [30, 40, 50], 'a leaf split keeps the separator in the right leaf');
}

function checkInternalSplitPushesUp(m) {
  const tree = m.createTree(3);
  for (let k = 1; k <= 12; k++) m.insert(tree, k * 10, `v${k}`);
  const root = tree.root;
  assert.equal(root.leaf, false);
  assert.equal(root.children[0].leaf, false, 'twelve keys with maxKeys 3 need an internal split');
  for (const child of root.children) {
    for (const k of root.keys) assert.ok(!child.keys.includes(k), `separator ${k} was pushed up but is still in an internal child`);
  }
}

function checkEveryKeyFound(m) {
  const tree = build(m);
  for (let k = 1; k <= N; k++) assert.equal(m.search(tree, k), `v${k}`, `key ${k} not found`);
  assert.equal(m.search(tree, N + 1), undefined);
  assert.deepEqual(m.scan(tree), Array.from({ length: N }, (_, i) => i + 1), 'the leaf chain lists every key in order');
}

function checkInvariants(m) {
  for (const seed of [7, 8, 9]) checkStructure(build(m, N, seed));
}

describe(`rung 2 properties: ${label}`, () => {
  test('leaf split copies the first right key up and keeps it in the leaf', () => checkLeafSplitCopiesUp(impl));
  test('internal split pushes the middle key up and keeps it in neither child', () => checkInternalSplitPushesUp(impl));
  test('every key is found and the leaf chain is sorted', () => checkEveryKeyFound(impl));
  test('bounds, child counts, single parent and no duplicated separators over 3 seeded orders', () => checkInvariants(impl));
});

describe('rung 2 trap is caught (src/traps/rung-02-bplus-tree.mjs)', () => {
  test('trap passes lookup and leaf-split tests (why plain tests miss it)', () => {
    checkLeafSplitCopiesUp(trap);
    checkEveryKeyFound(trap);
  });
  test('internal split that copies instead of pushes is caught', () => {
    expectCaught(checkInternalSplitPushesUp, trap, /pushed up but is still in an internal child/);
  });
  test('structure walk catches the duplicated separator and the shared child', () => {
    expectCaught(checkInvariants, trap, /pushed up but is still|reachable from two parents|subtree bound/);
  });
});
