import test from "node:test";
import assert from "node:assert/strict";
import { createTree, insert, search, scan, rangeScan, reachablePages } from "./solution.mjs";

// Deterministic generator (mulberry32) so every run inserts the same key order.
function prng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// order: "ascending", "descending", or a number used as the shuffle seed.
function keysInOrder(n, order) {
  const keys = Array.from({ length: n }, (_, i) => i * 3 + 1);
  if (order === "ascending") return keys;
  if (order === "descending") return keys.reverse();
  const rand = prng(order);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  return keys;
}

const N = 400;
const ORDERS = ["ascending", "descending", 1, 7, 42, 1337];
const PAGE_SIZES = [3, 4, 6]; // maxKeys

function build(n, order, maxKeys = 4) {
  const tree = createTree(maxKeys);
  const keys = keysInOrder(n, order);
  for (const k of keys) insert(tree, k, `v${k}`);
  return { tree, keys };
}

function everyFixture(check) {
  for (const maxKeys of PAGE_SIZES) {
    for (const order of ORDERS) {
      const { tree, keys } = build(N, order, maxKeys);
      check({ tree, keys, maxKeys, label: `maxKeys ${maxKeys}, ${order} order` });
    }
  }
}

// The test's own walk of the page graph. One entry per VISIT, so a page hanging under two
// parents shows up twice. lo/hi are the bounds the separators above promise for that page.
function survey(tree) {
  const visits = [];
  const visit = (node, depth, lo, hi) => {
    assert.ok(visits.length < 50_000, "the walk down from the root does not terminate");
    visits.push({ node, depth, lo, hi });
    if (node.leaf) return;
    node.children.forEach((child, i) => {
      visit(child, depth + 1, i === 0 ? lo : node.keys[i - 1], i < node.keys.length ? node.keys[i] : hi);
    });
  };
  visit(tree.root, 0, -Infinity, Infinity);
  return visits;
}

// N keys at maxKeys per leaf need ceil(N / maxKeys) leaves, and one internal page fans out
// to at most maxKeys + 1 children: this is the fewest internal levels that can cover them.
function fewestInternalLevels(n, maxKeys) {
  let levels = 0;
  for (let reach = 1; reach < Math.ceil(n / maxKeys); reach *= maxKeys + 1) levels++;
  return levels;
}

const numeric = (a, b) => a - b;

test("[INV-1] every inserted key is found with its value and the leaf chain scans in ascending order", () => {
  everyFixture(({ tree, keys, label }) => {
    for (const k of keys) assert.equal(search(tree, k), `v${k}`, label);
    assert.equal(search(tree, 2), undefined);
    assert.equal(search(tree, -5), undefined);
    assert.deepEqual(scan(tree), [...keys].sort(numeric), label);
  });
});

test("[INV-2] upserts overwrite in place and range scans return exactly the keys in [lo, hi)", () => {
  const { tree, keys } = build(300, 9);
  for (const k of keys.slice(0, 50)) insert(tree, k, `w${k}`);
  assert.equal(scan(tree).length, 300);
  for (const k of keys.slice(0, 50)) assert.equal(search(tree, k), `w${k}`);
  const got = rangeScan(tree, 100, 160).map(([k]) => k);
  const want = keys.filter((k) => k >= 100 && k < 160).sort(numeric);
  assert.deepEqual(got, want);
});

test("[INV-3] no page, leaf or internal, ever holds more than maxKeys keys, so 400 keys stack several internal levels", () => {
  everyFixture(({ tree, maxKeys, label }) => {
    const visits = survey(tree);
    for (const { node } of visits) {
      assert.ok(node.keys.length <= maxKeys, `page ${node.id} holds ${node.keys.length} keys (${label})`);
      assert.ok(node === tree.root || node.keys.length >= 1, `page ${node.id} is empty (${label})`);
    }
    assert.equal(tree.root.leaf, false, `the root is still a leaf after ${N} inserts (${label})`);
    const needed = fewestInternalLevels(N, maxKeys);
    assert.ok(needed >= 2, "fixture too small to force an internal page to split");
    const shallowest = Math.min(...visits.filter((v) => v.node.leaf).map((v) => v.depth));
    assert.ok(shallowest >= needed, `leaves at depth ${shallowest}, but ${N} keys need ${needed} internal levels (${label})`);
    const stacked = visits.filter((v) => !v.node.leaf && v.node.children.some((c) => !c.leaf));
    assert.ok(stacked.length >= 1, `no internal page sits above another internal page (${label})`);
  });
  // The limit holds after every single insert, not only once the load is finished.
  const tree = createTree(4);
  for (const k of keysInOrder(150, 99)) {
    insert(tree, k, `v${k}`);
    for (const { node } of survey(tree)) assert.ok(node.keys.length <= 4, `page ${node.id} over-full after inserting ${k}`);
  }
});

test("[INV-4] every page is reachable from the root through exactly one parent pointer", () => {
  everyFixture(({ tree, label }) => {
    const visits = survey(tree);
    const seen = new Set();
    const twice = visits.filter(({ node }) => (seen.has(node) ? true : (seen.add(node), false))).map((v) => v.node.id);
    assert.equal(twice.length, 0, `pages with two parents (${label}): ${twice.slice(0, 8).join(", ")}`);
    const ids = visits.map((v) => v.node.id);
    assert.equal(new Set(ids).size, ids.length, `two pages share one page id (${label})`);
    assert.equal(ids.length, tree.nextPageId - 1, `an allocated page is not reachable from the root (${label})`);
    assert.deepEqual([...reachablePages(tree)].sort(numeric), [...ids].sort(numeric), `reachablePages disagrees with the walk (${label})`);
  });
});

test("[INV-5] every internal page has one more child than keys and a separator lives in at most one internal page", () => {
  everyFixture(({ tree, label }) => {
    const internal = [...new Set(survey(tree).filter((v) => !v.node.leaf).map((v) => v.node))];
    assert.ok(internal.length >= 2, `only ${internal.length} internal page(s) to check (${label})`);
    const count = new Map();
    for (const node of internal) {
      assert.equal(node.children.length, node.keys.length + 1, `page ${node.id} (${label})`);
      assert.deepEqual(node.keys, [...new Set(node.keys)].sort(numeric), `page ${node.id} keys out of order (${label})`);
      for (const k of node.keys) count.set(k, (count.get(k) ?? 0) + 1);
    }
    const dup = [...count].filter(([, c]) => c > 1).map(([k]) => k);
    assert.equal(dup.length, 0, `separators stored in more than one internal page (${label}): ${dup.slice(0, 8).join(", ")}`);
  });
});

test("[INV-6] separators bound their subtrees: every key under child i lies in [keys[i-1], keys[i])", () => {
  everyFixture(({ tree, label }) => {
    const visits = survey(tree);
    assert.ok(visits.some((v) => !v.node.leaf), `no internal page to check (${label})`);
    for (const { node, lo, hi } of visits) {
      for (const k of node.keys) {
        assert.ok(k >= lo && k < hi, `key ${k} in page ${node.id} is outside its parent's range [${lo}, ${hi}) (${label})`);
      }
    }
  });
});

test("[INV-7] walking down the tree left to right visits the same leaves as the sibling chain, all at one depth", () => {
  everyFixture(({ tree, keys, label }) => {
    const leaves = survey(tree).filter((v) => v.node.leaf);
    assert.equal(new Set(leaves.map((v) => v.depth)).size, 1, `leaves sit at different depths (${label})`);
    const viaTree = leaves.flatMap((v) => v.node.keys);
    assert.equal(viaTree.length, keys.length, `tree walk and leaf chain disagree on how many keys exist (${label})`);
    assert.deepEqual(viaTree, [...keys].sort(numeric), label);
    assert.deepEqual(viaTree, scan(tree), label);
    leaves.forEach((v, i) => {
      const expected = i + 1 < leaves.length ? leaves[i + 1].node : null;
      assert.equal(v.node.next, expected, `leaf ${v.node.id} does not point at the next leaf to its right (${label})`);
    });
  });
});
