import assert from 'node:assert/strict';
import { vec } from '../../raytracer-core.js';
import { triangleBox } from '../../bvh.js';
import { compare } from './compare.mjs';

function triangleAt(x, width = 1) {
  return { a: vec(x - width, -1, 0), b: vec(x + width, -1, 0), c: vec(x, 1, 0) };
}
function ids(node) {
  if (node.items) return node.items.map(item => item.index);
  return [...ids(node.left), ...ids(node.right)];
}
function enclosed(parent, child) {
  for (const axis of ['x', 'y', 'z']) {
    assert.ok(parent.min[axis] <= child.min[axis] && parent.max[axis] >= child.max[axis]);
  }
}
function checkTree(node) {
  if (node.items) {
    assert.ok(node.items.length, 'no empty leaves');
    for (const item of node.items) enclosed(node.box, triangleBox(item.tri));
    return;
  }
  for (const child of [node.left, node.right]) {
    enclosed(node.box, child.box);
    checkTree(child);
  }
}
function ordinary({ build }) {
  assert.equal(build([]), null);
  const triangles = [...Array.from({ length: 11 }, (_, i) => triangleAt(i * 0.03)), triangleAt(80)];
  const tree = build(triangles);
  checkTree(tree);
  assert.deepEqual(ids(tree).sort((a, b) => a - b), triangles.map((_, i) => i));
  assert.deepEqual([ids(tree.left).length, ids(tree.right).length].sort((a, b) => a - b), [1, 11],
    'separate the outlier across the empty bins');
  const repeated = build(Array(5).fill(triangleAt(0)));
  assert.equal(repeated.items.length, 5, 'all centroids coincide');
  const point = { a: vec(), b: vec(), c: vec() };
  assert.equal(build([point, point]).items.length, 2, 'zero-area parent terminates');
}
function boundary({ build }) {
  const nearlyCoincident = Array.from({ length: 8 }, (_, i) => triangleAt(i * 0.001, 2));
  const root = build(nearlyCoincident);
  assert.equal(root.items?.length, 8, 'leaf costs less than visiting two nearly identical boxes');
}
await compare('03', ordinary, boundary, /leaf costs less/);
