// Each diagram is a side view. Cups and walls are boxes of equal depth in part 3.
import { boxSurfaceArea, emptyBox, growBox, midpointSplit, sahSplit, unionBox } from './bvh.js';
import { add, dot, f32, intersectSphere, mulberry32, normalize, ray, scale, schlick, vec } from './raytracer-core.js';

function bounds(triangles) {
  const points = triangles.flat();
  return {
    x: Math.min(...points.map(p => p[0])), right: Math.max(...points.map(p => p[0])),
    y: Math.min(...points.map(p => p[1])), bottom: Math.max(...points.map(p => p[1])),
  };
}

function firstEdge(triangle, height) {
  let nearest = Infinity;
  for (let i = 0; i < 3; i++) {
    const [x, y] = triangle[i], [x2, y2] = triangle[(i + 1) % 3];
    if (height < Math.min(y, y2) || height > Math.max(y, y2)) continue;
    const hit = y === y2 ? Math.min(x, x2) : x + (x2 - x) * (height - y) / (y2 - y);
    nearest = Math.min(nearest, hit);
  }
  return nearest;
}

const patches = [
  [95, 84], [166, 67], [214, 92], [258, 77],
  [305, 176], [365, 188], [411, 166], [458, 192],
].map(([x, y]) => [[x, y + 22], [x + 19, y - 19], [x + 41, y + 16]]);

const crates = [patches.slice(0, 4), patches.slice(4)].map(parts => ({ parts, box: bounds(parts) }));
const depthCrates = [
  [[[322, 70], [361, 130], [307, 183]], [[370, 75], [387, 112], [361, 104]]],
  [[[96, 74], [137, 82], [129, 91]], [[106, 184], [151, 100], [188, 177]]],
].map(parts => ({ parts, box: bounds(parts) }));

export function traceCrates(depth, mode, height) {
  const objects = depth ? depthCrates : crates;
  const order = depth && mode === 'near' ? [1, 0] : [0, 1];
  const visited = [], tested = [];
  let nearest = Infinity;
  for (const index of order) {
    const { box, parts } = objects[index];
    const outside = height < box.y || height > box.bottom;
    if ((depth || mode === 'boxes') && (outside || box.x > nearest)) continue;
    visited.push(index);
    for (const triangle of parts) {
      tested.push(triangle);
      nearest = Math.min(nearest, firstEdge(triangle, height));
    }
  }
  return { objects, visited, tested, nearest, height };
}

export function shadowPixels(rule, angle) {
  const sun = vec(Math.sin(angle * Math.PI / 180), Math.cos(angle * Math.PI / 180), 0.35);
  const light = normalize(sun), pixels = [];
  const ball = { center: vec(), radius: 1 };
  let lit = 0, blocked = 0;
  for (let row = -14; row <= 14; row++) {
    for (let col = -14; col <= 14; col++) {
      const x = col / 14.5, y = row / 14.5, z2 = 1 - x * x - y * y;
      if (z2 <= 0) continue;
      const normal = vec(x, y, Math.sqrt(z2)), brightness = dot(light, normal);
      if (brightness <= 0) continue;
      const point = f32(normal);
      const origin = rule === 'outside' ? add(point, scale(normal, 1e-4)) : point;
      const hit = intersectSphere(ray(origin, light), ball, 0);
      lit++;
      if (hit !== null) blocked++;
      pixels.push({ x, y, brightness, blocked: hit !== null });
    }
  }
  return { pixels, lit, blocked };
}

export function splitRoom(rule, wallLength) {
  const props = [
    { x: 82, y: 131, w: 42, h: 38 }, { x: 153, y: 142, w: 38, h: 32 },
    { x: 330, y: 135, w: 42, h: 38 }, { x: 408, y: 132, w: 42, h: 38 },
    { x: 267 - wallLength / 2, y: 70, w: wallLength, h: 17 },
  ];
  const items = props.map(({x, y, w, h}) => ({
    box: growBox(growBox(emptyBox(), vec(x, y, 0)), vec(x + w, y + h, 14)),
  }));
  const combine = list => list.reduce((b, item) => unionBox(b, item.box), emptyBox());
  const parent = combine(items);
  const split = rule === 'area' ? sahSplit(items, parent) : midpointSplit(items, parent);
  const boxes = [split.left, split.right].map(combine);
  const work = [split.left, split.right].reduce((cost, list, i) =>
    cost + boxSurfaceArea(boxes[i]) / boxSurfaceArea(parent) * list.length, 0);
  const [a, b] = boxes;
  const overlap = Math.min(a.max.x, b.max.x) > Math.max(a.min.x, b.min.x)
    && Math.min(a.max.y, b.max.y) > Math.max(a.min.y, b.min.y);
  return { props, boxes, overlap, work };
}

export function glassSamples(samples, angle) {
  const radians = angle * Math.PI / 180, reflection = schlick(Math.cos(radians), 1.5);
  const random = mulberry32(427), tiles = [];
  for (let pixel = 0; pixel < 252; pixel++) {
    let reflected = 0;
    for (let i = 0; i < samples; i++) if (random() < reflection) reflected++;
    tiles.push(reflected / samples);
  }
  return { reflection, tiles, radians };
}
