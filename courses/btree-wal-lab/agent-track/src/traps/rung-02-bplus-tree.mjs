// Rung 2 TRAP: one split routine for leaves and internal nodes alike.
// It copies the middle key up for an internal split too, so the separator stays in the right
// internal child, and the child just left of it ends up referenced by both halves.
// Every search still succeeds, which is why plain lookup tests miss it.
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

export function splitNode(node) {
  const mid = Math.floor(node.keys.length / 2);
  const right = { leaf: node.leaf, keys: node.keys.slice(mid) };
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
  // BUG: for an internal node this copies right.keys[0] up instead of pushing it.
  return { separator: right.keys[0], right };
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
