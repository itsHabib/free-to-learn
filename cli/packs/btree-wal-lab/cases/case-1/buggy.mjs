// In-memory B+Tree index over numbered pages.
//
// Leaf:     { id, leaf: true,  keys: [...], values: [...], next: leaf | null }
// Internal: { id, leaf: false, keys: [...], children: [...] }   children.length === keys.length + 1
//
// Child i of an internal node holds every key k with keys[i-1] <= k < keys[i].
// A node splits once it holds more than maxKeys keys: the upper half moves to a new right
// sibling and the first key of that sibling becomes the separator handed to the parent.

export function createTree(maxKeys = 4) {
  if (!Number.isInteger(maxKeys) || maxKeys < 3) throw new Error("maxKeys must be an integer >= 3");
  const tree = { maxKeys, nextPageId: 1, root: null };
  tree.root = { id: allocPage(tree), leaf: true, keys: [], values: [], next: null };
  return tree;
}

function allocPage(tree) {
  return tree.nextPageId++;
}

/** Index of the child to follow for key: the number of separators <= key. */
export function childIndex(node, key) {
  let i = 0;
  while (i < node.keys.length && key >= node.keys[i]) i++;
  return i;
}

function findLeaf(tree, key) {
  let node = tree.root;
  while (!node.leaf) node = node.children[childIndex(node, key)];
  return node;
}

export function search(tree, key) {
  const leaf = findLeaf(tree, key);
  const i = leaf.keys.indexOf(key);
  return i === -1 ? undefined : leaf.values[i];
}

/** Every key in leaf-chain order, following next pointers from the leftmost leaf. */
export function scan(tree) {
  let node = tree.root;
  while (!node.leaf) node = node.children[0];
  const out = [];
  for (let leaf = node; leaf; leaf = leaf.next) out.push(...leaf.keys);
  return out;
}

/** [key, value] pairs with lo <= key < hi, found by one descent and a walk along the leaf chain. */
export function rangeScan(tree, lo, hi) {
  const out = [];
  for (let leaf = findLeaf(tree, lo); leaf; leaf = leaf.next) {
    for (let i = 0; i < leaf.keys.length; i++) {
      if (leaf.keys[i] >= hi) return out;
      if (leaf.keys[i] >= lo) out.push([leaf.keys[i], leaf.values[i]]);
    }
  }
  return out;
}

/** Page ids reached by walking down from the root. DROP INDEX frees exactly this list. */
export function reachablePages(tree) {
  const ids = [];
  const visit = (node) => {
    ids.push(node.id);
    if (!node.leaf) node.children.forEach(visit);
  };
  visit(tree.root);
  return ids;
}

/** Split an over-full node in half; returns the separator and the new right sibling. */
export function splitNode(tree, node) {
  const mid = Math.floor(node.keys.length / 2);
  const right = { id: allocPage(tree), leaf: node.leaf, keys: node.keys.slice(mid) };
  if (node.leaf) {
    right.values = node.values.slice(mid);
    right.next = node.next;
    node.values = node.values.slice(0, mid);
    node.next = right;
  } else {
    right.children = node.children.slice(mid);
    node.children = node.children.slice(0, mid + 1);
  }
  node.keys = node.keys.slice(0, mid);
  return { separator: right.keys[0], right };
}

/** Insert into the subtree; returns { separator, right } when the node split, else null. */
function insertInto(tree, node, key, value) {
  if (node.leaf) {
    const at = node.keys.findIndex((k) => k >= key);
    if (at !== -1 && node.keys[at] === key) {
      node.values[at] = value;
      return null;
    }
    const pos = at === -1 ? node.keys.length : at;
    node.keys.splice(pos, 0, key);
    node.values.splice(pos, 0, value);
    return node.keys.length > tree.maxKeys ? splitNode(tree, node) : null;
  }
  const i = childIndex(node, key);
  const split = insertInto(tree, node.children[i], key, value);
  if (!split) return null;
  node.keys.splice(i, 0, split.separator);
  node.children.splice(i + 1, 0, split.right);
  return node.keys.length > tree.maxKeys ? splitNode(tree, node) : null;
}

export function insert(tree, key, value) {
  const split = insertInto(tree, tree.root, key, value);
  if (!split) return;
  tree.root = { id: allocPage(tree), leaf: false, keys: [split.separator], children: [tree.root, split.right] };
}
