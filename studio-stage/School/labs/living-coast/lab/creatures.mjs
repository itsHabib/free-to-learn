import { W, H, clamp, randomFrom } from './model.mjs';
import { layer, oval, path } from './reef.mjs';

// Twelve poses per fish. The tail sweeps farther than the spine, and the
// pectoral fins flex out of phase. The model still uses the centre point.
const colors = [
  ['#1d6978', '#7ad9dd', '#f2ffff', '#fed766'],
  ['#195b83', '#509ad3', '#b3e8ef', '#6bc7d5'],
  ['#2e928b', '#74dbc5', '#edffff', '#b0ebd5'],
  ['#cf5518', '#f49729', '#ffea9b', '#ff7836'],
  ['#d74616', '#ff8825', '#ffedb3', '#fec148'],
];

function fishPose(index, phase) {
  const c = layer(160, 88);
  const [dark, mid, white, fin] = colors[index];
  const a = (phase * Math.PI) / 6;
  const y = Math.sin(a) * 3.1,
    z = Math.sin(a - 0.77) * 2.3;
  c.translate(80, 44);
  c.scale(4, 4);
  const tail = new Path2D();
  tail.moveTo(-10, y);
  tail.lineTo(-18, z - 5.4);
  tail.quadraticCurveTo(-17, z - 1.1, -14, z);
  tail.quadraticCurveTo(-17, z + 1.1, -18, z + 5.4);
  tail.closePath();
  const shape = new Path2D();
  shape.moveTo(16, 0);
  shape.bezierCurveTo(9, -6.3, 2, -6.85, -11, y - 1.2);
  shape.lineTo(-13, y + 0.85);
  shape.bezierCurveTo(-1, y * 0.45 + 5.7, 9, 6.1, 16, 0);
  shape.closePath();
  c.save();
  c.translate(-2.9, 3.4);
  c.fillStyle = '#002f405f';
  c.fill(shape);
  c.fill(tail);
  c.restore();
  c.fillStyle = fin;
  c.fill(tail);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    c.rotate(0.12 * side * Math.cos(a));
    path(c, 'M-6 1 Q-10 4.4 -9 5.1 L-3 2Z', fin);
    path(c, 'M5 2 Q2 6.5 -2 7.1 L.5 3Z', fin);
    c.restore();
  }
  const skin = c.createLinearGradient(0, -5, 0, 5);
  for (const [u, hue] of [
    [0, dark],
    [0.22, mid],
    [0.37, white],
    [0.57, mid],
    [0.82, dark],
    [1, '#164352'],
  ])
    skin.addColorStop(u, hue);
  c.fillStyle = skin;
  c.fill(shape);
  c.save();
  c.clip(shape);
  for (let i = 0; i < 9; i++) {
    const x = -11 + i * 2.1;
    c.strokeStyle = '#0a304a4a';
    c.lineWidth = 0.45;
    c.beginPath();
    c.moveTo(x, -5);
    c.quadraticCurveTo(x + 2, 0, x - 1, 5);
    c.stroke();
  }
  c.strokeStyle = dark;
  c.lineWidth = 1.15;
  c.beginPath();
  c.moveTo(-13, y);
  c.quadraticCurveTo(2, 0, 14, 0.2);
  c.stroke();
  c.strokeStyle = '#ffffffb5';
  c.lineWidth = 0.65;
  c.beginPath();
  c.moveTo(-12, y - 1);
  c.quadraticCurveTo(0, -2.4, 10, -2.25);
  c.stroke();
  path(c, 'M6 -5 Q4 .4 7 4 Q8 1 6 -5', '#173d4b6e');
  c.restore();
  for (const side of [-1, 1]) {
    oval(c, 10.4, side * 2.18, 1.3, 1.01, white);
    oval(c, 10.6, side * 2.28, 0.91, 0.8, '#072638');
  }
  return c.canvas;
}

function surfer(palette) {
  const c = layer(344, 260);
  c.translate(172, 130);
  c.scale(4, 4);
  const [hull, color, shirt, stripe, skin, hair] = palette;
  c.save();
  const outline = 'M36 0 Q17 -13 -27 -8 Q-34 -7 -34 0 Q-34 7 -27 8 Q17 13 36 0Z';
  c.translate(-3, 4);
  path(c, outline, '#06344291');
  c.restore();
  path(c, outline, color);
  c.save();
  c.scale(0.97, 0.88);
  path(c, outline, hull);
  c.restore();
  c.save();
  c.transform(1, 0, -0.42, 1, 0, 0);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i === 2 ? stripe : color;
    c.fillRect(4 + i * 4, -6.6, 3, 13.2);
  }
  c.restore();
  path(c, 'M-30 -5 L-13 -6 L-13 6 L-30 5Z', '#12313d');
  c.fillStyle = '#cc8847';
  c.fillRect(-32, -0.21, 65, 0.42);
  oval(c, 23, 0, 2.4, 2.4, stripe);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const limb = (coords, width, paint) => {
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of coords) c.lineTo(x, y);
    c.stroke();
  };
  // Crouched stance. Hands extend in different directions for balance.
  c.save();
  c.translate(-3.7, 4);
  limb(
    [
      [-19, -1],
      [-7, 4],
      [-3, 1],
      [5, -5],
      [12, 0],
    ],
    5,
    '#07334675',
  );
  oval(c, 0, 2, 12, 6, '#07334675');
  c.restore();
  limb(
    [
      [-19, 0],
      [-11, 5],
      [-6, 2],
      [4, -5],
      [12, 0],
    ],
    4.1,
    skin,
  );
  limb(
    [
      [-13, 4],
      [-6, 0.8],
      [2, -3],
    ],
    6.2,
    '#202647',
  );
  limb(
    [
      [3, -3],
      [1, -11],
      [-9, -16],
      [-13, -17],
    ],
    2.9,
    skin,
  );
  limb(
    [
      [4, 3],
      [10, 11],
      [16, 14],
      [20, 14],
    ],
    2.9,
    skin,
  );
  limb(
    [
      [1, -7],
      [4, -3],
      [6, 5],
    ],
    5.4,
    shirt,
  );
  oval(c, 0, 0.4, 9.2, 5.8, shirt, -0.21);
  oval(c, -0.2, -1.55, 6.4, 2.8, stripe, -0.21);
  oval(c, 7, -1.8, 4.6, 4.3, skin);
  oval(c, 6, -2.45, 4.3, 4.1, hair);
  oval(c, 7.1, -4.1, 2.2, 0.95, '#ffddd86c');
  return c.canvas;
}

function wake(c, x, y, theta, tick, id) {
  const rnd = randomFrom(6738 + id);
  c.save();
  c.translate(x, y);
  c.rotate(theta);
  for (let i = 0; i < 144; i++) {
    const n = (rnd() + tick * 0.016) % 1,
      side = i % 2 === 0 ? 1 : -1;
    const offset = side * (7 + 19 * n + (rnd() - 0.5) * (4 + n * 19));
    c.globalAlpha = (1 - n) * (0.28 + rnd() * 0.66);
    oval(c, 13 - n * 109, offset, 0.8 + rnd() * 4.3, 0.4 + rnd() * 1.5, '#eafffc', -0.27 * side);
  }
  c.globalAlpha = 0.81;
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    path(c, 'M30 3 Q6 7 -15 15 Q4 10 30 3', '#f0fffb');
    path(c, 'M-8 10 Q-18 13 -39 23 Q-30 17 -8 10', '#c9fffb');
    c.restore();
  }
  c.restore();
}

export function riderAt(frames, tick, id) {
  const now = frames[Math.min(tick, frames.length - 1)];
  const prev = frames[Math.max(0, tick - 1)];
  const next = frames[Math.min(tick + 1, frames.length - 1)];
  const i = id * 2;
  return {
    x: now[i] * W,
    y: now[i + 1] * H,
    heading: Math.atan2((next[i + 1] - prev[i + 1]) * H, (next[i] - prev[i]) * W),
  };
}

function mip(image, width, height) {
  const c = layer(width, height);
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, 0, 0, width, height);
  return c.canvas;
}

export function makeActors() {
  const atlas = colors.map((_, i) => Array.from({ length: 12 }, (_, j) => fishPose(i, j)));
  const medium = atlas.map((poses) => poses.map((image) => mip(image, 44, 24)));
  const small = medium.map((poses) => poses.map((image) => mip(image, 16, 9)));
  const riders = [
    surfer(['#fff6d8', '#f48436', '#d64b2d', '#ffa24d', '#a95838', '#352229']),
    surfer(['#d0f6fc', '#6a58cc', '#5f4be6', '#b0a3ff', '#bd7849', '#1b1833']),
  ];
  function fish(c, s, id, focus, zoom) {
    const i = id - 1;
    const size = focus
      ? 1.35
      : clamp(13 / Math.sqrt(s.count), 0.24, 0.96) * (0.68 + ((i * 7) % 13) * 0.032);
    const speed = Math.hypot(s.vx[i], s.vy[i]);
    const phase = (i * 5 + Math.floor(s.step * (0.81 + (i % 7) * 0.053))) % 12;
    const frame = focus ? 4 : i % 13 === 0 ? 3 : i % 3;
    const angle = speed === 0 ? 0 : Math.atan2(s.vy[i], s.vx[i]);
    c.save();
    c.translate(s.x[i], s.y[i]);
    c.rotate(angle);
    const sizePx = size * zoom;
    const frames = sizePx <= 0.42 ? small : sizePx <= 1.28 ? medium : atlas;
    c.drawImage(frames[frame][phase], -20 * size, -11 * size, 40 * size, 22 * size);
    c.restore();
  }
  function paintSchool(c, s, fishId) {
    const zoom = c.getTransform().a;
    for (let i = 1; i <= s.count; i++) if (i !== fishId) fish(c, s, i, false, zoom);
    fish(c, s, fishId, true, zoom);
  }
  function paintRiders(c, frames, tick) {
    for (const id of [0, 1]) {
      const { x, y, heading } = riderAt(frames, tick, id);
      wake(c, x, y, heading, tick, id);
      c.save();
      c.translate(x, y);
      c.rotate(heading);
      c.drawImage(riders[id], -43, -32.5, 86, 65);
      c.restore();
    }
  }
  return { paintSchool, paintRiders };
}
