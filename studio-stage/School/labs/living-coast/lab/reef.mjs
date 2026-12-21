import { W, H, clamp, randomFrom } from './model.mjs';

// Generate the reef once. Shallow shelves and the dark channel stay fixed in
// world coordinates, so zooming in never changes a measured separation.
export function layer(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c.getContext('2d');
}

export function oval(c, x, y, w, h, color, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function path(c, data, fill) {
  c.fillStyle = fill;
  c.fill(new Path2D(data));
}

function noise(seed) {
  const rnd = randomFrom(seed);
  const tile = Float32Array.from({ length: 16384 }, rnd);
  const curve = (v) => v * v * (3 - 2 * v);
  const cell = (x, y) => tile[(x & 127) + ((y & 127) << 7)];
  const mix = (x, y, t) => x + (y - x) * t;
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    const a = curve(x - i),
      b = curve(y - j);
    return mix(mix(cell(i, j), cell(i + 1, j), a), mix(cell(i, j + 1), cell(i + 1, j + 1), a), b);
  };
}

function shoals(c) {
  const rnd = randomFrom(8031),
    field = noise(2999);
  const { width: w, height: h } = c.canvas;
  const pixels = c.createImageData(w, h);
  const glow = layer(w, h);
  const net = glow.createImageData(w, h);
  const sites = Float32Array.from({ length: 2048 }, () => 0.1 + 0.8 * rnd());
  function caustic(x, y) {
    let first = 4,
      second = 4;
    const ix = Math.floor(x),
      iy = Math.floor(y);
    for (let b = iy - 1; b <= iy + 1; b++) {
      for (let a = ix - 1; a <= ix + 1; a++) {
        const p = ((b & 31) * 32 + (a & 31)) * 2;
        const d = (a + sites[p] - x) ** 2 + (b + sites[p + 1] - y) ** 2;
        if (d < first) {
          second = first;
          first = d;
        } else if (d < second) second = d;
      }
    }
    return Math.max(0, 1 - 14 * (Math.sqrt(second) - Math.sqrt(first))) ** 2;
  }
  for (let j = 0; j < h; j++) {
    const y = (j * H) / h;
    for (let i = 0; i < w; i++) {
      const x = (i * W) / w,
        k = (i + j * w) * 4;
      const a = field(x / 172, y / 158),
        b = field(x / 45, y / 51),
        d = field(x / 14, y / 13);
      const z = field(x / 263 + 7, y / 260 + 9);
      const shelf = Math.max(x / 920 - y / 660, y / 557 - x / 682);
      const blade = y + 0.68 * x;
      const beam = field(blade / 91, 0) + 0.45 * field(blade / 33, 1) + 0.23 * field(blade / 10, 89);
      const t = clamp(
        0.34 + 0.53 * shelf + 0.26 * (a - 0.5) + 0.25 * (z - 0.5) + 0.11 * (b - 0.5) + 0.04 * (d - 0.5),
        0,
        1,
      );
      const light = (beam - 0.82) * 24 + 2.5 * (rnd() - 0.5);
      const rim = Math.max(0, t - 0.64) * 2.8;
      pixels.data[k] = 5 + 7 * t + 117 * rim * rim + light * 0.28;
      pixels.data[k + 1] = 36 + 179 * t + 19 * rim + light;
      pixels.data[k + 2] = 63 + 136 * t + 7 * rim + light;
      pixels.data[k + 3] = 255;
      const u = x * 0.019 + 1.44 * a + 0.47 * b + 0.11 * d,
        v = y * 0.022 + 1.33 * z - 0.36 * b + 0.1 * d;
      const line = caustic(u, v);
      net.data[k] = 160;
      net.data[k + 1] = 252;
      net.data[k + 2] = 249;
      net.data[k + 3] = line * (17 + 60 * t * t + 17 * b);
    }
  }
  c.putImageData(pixels, 0, 0);
  glow.putImageData(net, 0, 0);
  return glow.canvas;
}

function stone(c, rnd, x, y, r) {
  const shape = new Path2D();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      length = r * (0.8 + 0.35 * rnd());
    shape.lineTo(x + Math.cos(a) * length, y + Math.sin(a) * length * 0.8);
  }
  shape.closePath();
  c.save();
  c.translate(-r * 0.25, r * 0.35);
  c.fillStyle = '#0536426e';
  c.fill(shape);
  c.restore();
  const g = c.createRadialGradient(x + 0.3 * r, y - 0.45 * r, 0, x, y, r);
  g.addColorStop(0, rnd() < 0.6 ? '#84b9a4' : '#528e86');
  g.addColorStop(0.46, '#347873');
  g.addColorStop(1, '#15464e');
  c.fillStyle = g;
  c.fill(shape);
}

function fan(c, rnd, x, y, r, hue) {
  c.save();
  c.translate(x, y);
  c.rotate(rnd() * 6.283);
  c.scale(r / 30, r / 30);
  c.lineCap = 'round';
  const branch = (x, y, angle, length, width, depth) => {
    const px = x + length * Math.sin(angle),
      py = y - length * Math.cos(angle);
    for (const t of [1, 0]) {
      c.strokeStyle = t ? '#073b4666' : hue;
      c.lineWidth = width + t * 1.1;
      c.beginPath();
      c.moveTo(x - t * 1.5, y + t * 2);
      c.lineTo(px - t * 1.5, py + t * 2);
      c.stroke();
    }
    if (depth === 0) {
      oval(c, px, py, 1.34, 1.25, '#ffe5afcc');
      return;
    }
    branch(px, py, angle - 0.26 - rnd() * 0.53, length * 0.77, width * 0.72, depth - 1);
    branch(px, py, angle + 0.18 + rnd() * 0.46, length * 0.71, width * 0.67, depth - 1);
  };
  for (let i = 0; i < 3; i++) branch(0, 0, (i - 1) * 0.64, 9 + rnd() * 3, 4.2, 4);
  c.restore();
}

function fronds(c, rnd, x, y, r) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 19; i++) {
    c.rotate(2.4);
    const len = r * (0.3 + 0.7 * rnd()),
      w = len * (0.09 + rnd() * 0.09);
    const g = c.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, '#094c50');
    g.addColorStop(0.5, '#277869');
    g.addColorStop(1, rnd() < 0.5 ? '#a8c486' : '#67c298');
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(len * 0.3, -w, len * 0.66, -w, len, -w * 0.45);
    c.quadraticCurveTo(len * 0.66, w, 0, 0);
    c.fillStyle = g;
    c.fill();
  }
  c.restore();
}

function reef(c) {
  const rnd = randomFrom(1129);
  const shelves = [
    [4, 520, 126, 82],
    [128, 534, 102, 38],
    [928, 10, 136, 73],
    [958, 107, 69, 69],
    [729, -12, 69, 26],
    [866, 551, 144, 50],
    [-27, 103, 64, 111],
  ];
  for (const [cx, cy, rx, ry] of shelves) {
    const point = (r) => {
      const a = rnd() * Math.PI * 2;
      return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
    };
    for (let i = 0; i < 91; i++) {
      const [x, y] = point(1.5 * rnd());
      stone(c, rnd, x, y, 2 + rnd() ** 3 * 7);
    }
    for (let i = 0; i < 32; i++) {
      const [x, y] = point(rnd());
      stone(c, rnd, x, y, 9 + rnd() * 22);
    }
    for (let i = 0; i < 21; i++) {
      const [x, y] = point(rnd());
      fronds(c, rnd, x, y, 10 + 26 * rnd());
    }
    for (let i = 0; i < 8; i++) {
      const [x, y] = point(0.49 + 0.52 * rnd());
      fan(c, rnd, x, y, 14 + 19 * rnd(), rnd() < 0.65 ? '#ea8368' : '#efb65d');
    }
  }
}

export function seafloor() {
  const c = layer(1200, 675);
  const glow = shoals(c);
  c.scale(c.canvas.width / W, c.canvas.height / H);
  c.globalAlpha = 0.83;
  reef(c);
  c.globalAlpha = 1;
  const rnd = randomFrom(6633);
  // A fan of daylight near the surface fades in the deep channel.
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 32; i++) {
    const x = 340 + rnd() * 460,
      w = (0.12 + rnd() ** 2) * 110;
    const beam = c.createLinearGradient(x, 0, x - 240, 280);
    beam.addColorStop(0, '#a7fcd016');
    beam.addColorStop(1, '#54e7fa00');
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + w, 0);
    c.lineTo(x + w - 347, 400);
    c.lineTo(x - 414, 400);
    c.closePath();
    c.fillStyle = beam;
    c.fill();
  }
  c.restore();
  const particles = Array.from({ length: 206 }, () => [
    rnd() * W,
    rnd() * H,
    rnd() * 0.9 + 0.22,
    rnd() * 6,
  ]);
  for (let i = 0; i < 1900; i++) oval(c, rnd() * W, rnd() * H, rnd() * 1.2 + 0.04, 0.44, '#a4fafe33');
  return function draw(ctx, t) {
    ctx.drawImage(c.canvas, 0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const x = 9 * Math.sin(t * 0.64),
      y = 6 * Math.cos(t * 0.52);
    ctx.drawImage(glow, x - 14, y - 7, W + 28, H + 14);
    ctx.globalAlpha = 0.47;
    ctx.drawImage(glow, -x - 16, 2 * y - 14, W + 32, H + 28);
    for (const [x, y, r, phase] of particles) {
      const a = phase + t * 1.52;
      ctx.globalAlpha = 0.5 + 0.45 * Math.cos(a);
      oval(ctx, x + Math.cos(a * 0.4) * 6, y + Math.sin(a * 0.6) * 3, r, r * 0.68, '#ccffff');
    }
    ctx.restore();
  };
}
