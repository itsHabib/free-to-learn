// Rung 2 reference: an in-memory B+Tree with leaf and internal splits.
//
// Leaf:     { leaf: true,  keys: [...], values: [...], next: leaf | null }
// Internal: { leaf: false, keys: [...], children: [...] }   children.length === keys.length + 1
//
// Child i of an internal node holds keys k with keys[i-1] <= k < keys[i].
// A node splits when it holds more than maxKeys keys.
//   Leaf split COPIES the right half's first key up: the key stays in the right leaf,
//   because leaves hold every key and its value.
//   Internal split PUSHES the middle key up: it moves to the parent and stays in neither child,
//   because an internal key is only a signpost.

export function createTree(maxKeys = 4) {
  if (maxKeys < 3) throw new Error('maxKeys must be at least 3');
  return { maxKeys, root: { leaf: true, keys: [], values: [], next: null } };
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

/** Keys in leaf-chain order, following next pointers from the leftmost leaf. */
export function scan(tree) {
  let node = tree.root;
  while (!node.leaf) node = node.children[0];
  const out = [];
  for (let leaf = node; leaf; leaf = leaf.next) out.push(...leaf.keys);
  return out;
}

function splitLeaf(leaf) {
  const mid = Math.floor(leaf.keys.length / 2);
  const right = { leaf: true, keys: leaf.keys.slice(mid), values: leaf.values.slice(mid), next: leaf.next };
  leaf.keys = leaf.keys.slice(0, mid);
  leaf.values = leaf.values.slice(0, mid);
  leaf.next = right;
  return { separator: right.keys[0], right }; // copy up
}

function splitInternal(node) {
  const mid = Math.floor(node.keys.length / 2);
  const separator = node.keys[mid];
  const right = { leaf: false, keys: node.keys.slice(mid + 1), children: node.children.slice(mid + 1) };
  node.keys = node.keys.slice(0, mid);
  node.children = node.children.slice(0, mid + 1);
  return { separator, right }; // push up: the separator leaves both halves
}

export function splitNode(node) {
  return node.leaf ? splitLeaf(node) : splitInternal(node);
}

/** Insert into the subtree; returns { separator, right } when the node split, else null. */
function insertInto(node, key, value, maxKeys) {
  if (node.leaf) {
    const at = node.keys.findIndex((k) => k >= key);
    if (at !== -1 && node.keys[at] === key) {
      node.values[at] = value;
      return null;
    }
    const pos = at === -1 ? node.keys.length : at;
    node.keys.splice(pos, 0, key);
    node.values.splice(pos, 0, value);
    return node.keys.length > maxKeys ? splitNode(node) : null;
  }
  const i = childIndex(node, key);
  const split = insertInto(node.children[i], key, value, maxKeys);
  if (!split) return null;
  node.keys.splice(i, 0, split.separator);
  node.children.splice(i + 1, 0, split.right);
  return node.keys.length > maxKeys ? splitNode(node) : null;
}

export function insert(tree, key, value) {
  const split = insertInto(tree.root, key, value, tree.maxKeys);
  if (!split) return;
  tree.root = { leaf: false, keys: [split.separator], children: [tree.root, split.right] };
}
