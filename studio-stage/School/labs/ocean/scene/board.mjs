import * as T from './vendor/three.module.js';
import { deckArt, gripArt } from './paint.mjs';

// At x = 0 the underside is y = 0. Stations run from tail to nose.
// The ends turn up so their contact points are higher than the midpoint.
export function keel(x) {
  return x < 0 ? 0.047 * (-x) ** 3 : 0.16 * x ** 4;
}

export function halfWidth(x) {
  const p = x < 0 ? 3.7 : 1.95;
  return 0.278 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** p)) * (1 - 0.12 * x);
}

function thickness(x) {
  return 0.076 * (1 - 0.64 * x * x) * Math.max(0, 1 - x ** 12) ** 0.35;
}

export function hullPoint(x, a) {
  const sz = Math.sin(a);
  const cy = Math.cos(a);
  const z = halfWidth(x) * Math.sign(sz) * Math.abs(sz) ** 0.78;
  const y = keel(x) + thickness(x) * (1 - Math.sign(cy) * Math.abs(cy) ** 0.68) * 0.5;
  return [x, y, z];
}

function hull() {
  const stations = 96;
  const segments = 44;
  const vertices = [];
  const uv = [];
  const indices = [];
  for (let i = 0; i <= stations; i++) {
    const x = Math.sin(Math.PI * (i / stations - 0.5));
    for (let j = 0; j < segments; j++) {
      const [sx, y, z] = hullPoint(x, (j * 2 * Math.PI) / segments);
      vertices.push(sx, y, z);
      uv.push(0.5 * sx + 0.5, 0.5 - z / 0.62);
      if (i === stations) continue;
      const a = i * segments + j;
      const b = i * segments + ((j + 1) % segments);
      indices.push(a, a + segments, b, b, a + segments, b + segments);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function fin() {
  const shape = new T.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.012, -0.043, -0.067, -0.122, -0.138, -0.122);
  shape.bezierCurveTo(-0.165, -0.116, -0.096, -0.07, -0.118, -0.002);
  shape.closePath();
  return new T.ExtrudeGeometry(shape, {
    depth: 0.005,
    bevelSize: 0.002,
    bevelThickness: 0.002,
    bevelSegments: 2,
  });
}

// The deck curves in both directions. Fit each pad to the actual board.
function deckAt(x, z) {
  const angle = Math.asin(Math.min(1, Math.abs(z / halfWidth(x)) ** (1 / 0.78)));
  return hullPoint(x, Math.PI - angle)[1];
}

function grip(strip) {
  const geometry = new T.PlaneGeometry(1, 1, 38, 8);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i),
      v = 1 - uv.getY(i);
    const arc = Math.abs(v - 0.5);
    const x = -0.892 + u * (0.565 - 0.05 * Math.abs(strip)) + (0.5 - u) * arc ** 5 * 0.84;
    const spread = Math.min(0.197, halfWidth(x) - 0.041);
    const z = strip === 0 ? (v - 0.5) * 0.12 : strip * (0.068 + v * (spread - 0.068));
    const kick = 0.033 * Math.max(0, 1 - u * 6) ** 1.5;
    const arch = strip === 0 ? 0.01 * Math.sin(Math.PI * u) : 0;
    const bevel = Math.min(1, u * 33, (1 - u) * 33, v * 8, (1 - v) * 8);
    position.setXYZ(i, x, deckAt(x, z) - 0.001 + (kick + arch + 0.007) * bevel, z);
    uv.setXY(i, u, 0.5 + z * 2.1);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createBoard() {
  const board = new T.Group();
  const deck = new T.Mesh(
    hull(),
    new T.MeshStandardMaterial({ map: deckArt(halfWidth), roughness: 0.33 }),
  );
  board.add(deck);
  const pad = new T.MeshStandardMaterial({ map: gripArt(), roughness: 0.93, side: T.DoubleSide });
  const geometry = fin();
  const material = new T.MeshStandardMaterial({ color: 0x174051, roughness: 0.33 });
  for (const side of [-1, 0, 1]) {
    const blade = new T.Mesh(geometry, material);
    const x = side ? -0.51 : -0.73;
    blade.position.set(x, keel(x) + (side ? 0.01 : 0.006), side * 0.129);
    blade.rotation.set(-side * 0.12, side * 0.05, -0.08);
    board.add(blade, new T.Mesh(grip(side), pad));
  }
  const leash = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.005, 24), material);
  leash.position.set(-0.923, deckAt(-0.923, 0), 0);
  board.add(leash);
  return board;
}
