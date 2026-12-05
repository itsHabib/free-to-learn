import { slab } from '../reference/rung-02.mjs';
import { intersectTriangle } from '../../../raytracer-core.js';

export function traverse(root, ray, near = 0, far = Infinity, stats = { boxTests: 0, triTests: 0 },
                         geometry = { slab, intersectTriangle }) {
  let best = null;
  function visit(node) {
    stats.boxTests++;
    if (!geometry.slab(ray, node.box, near, far)) return;
    if (node.items) {
      for (const { tri, index } of node.items) {
        stats.triTests++;
        const t = geometry.intersectTriangle(ray, tri, near, far);
        if (t !== null && (!best || t < best.t)) best = { t, tri, index };
      }
      return;
    }
    visit(node.left);
    visit(node.right);
  }
  if (root) visit(root);
  return best;
}
