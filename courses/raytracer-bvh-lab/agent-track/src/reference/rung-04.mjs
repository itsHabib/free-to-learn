import { slab } from './rung-02.mjs';
import { intersectTriangle } from './rung-01.mjs';

export function traverse(root, ray, near = 0, far = Infinity, stats = { boxTests: 0, triTests: 0 },
                         geometry = { slab, intersectTriangle }) {
  let best = null;
  function boxEntry(node) {
    stats.boxTests++;
    return geometry.slab(ray, node.box, near, far)?.near ?? Infinity;
  }
  function visit(node, entry) {
    if (entry >= far) return;
    if (node.items) {
      for (const { tri, index } of node.items) {
        stats.triTests++;
        const t = geometry.intersectTriangle(ray, tri, near, far);
        if (t === null) continue;
        best = { t, tri, index };
        far = t;
      }
      return;
    }
    const left = boxEntry(node.left), right = boxEntry(node.right);
    if (left <= right) {
      visit(node.left, left);
      visit(node.right, right);
    } else {
      visit(node.right, right);
      visit(node.left, left);
    }
  }
  if (root) visit(root, boxEntry(root));
  return best;
}
