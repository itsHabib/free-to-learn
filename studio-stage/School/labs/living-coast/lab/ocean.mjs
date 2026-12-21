import { W, H, HZ, clamp, reach } from './model.mjs';
import { seafloor } from './reef.mjs';
import { makeActors, riderAt } from './creatures.mjs';

export function camera(w, h, s, fish, follow) {
  const scale = Math.min(w / W, h / H) * (follow ? 2.45 : 1);
  const x = follow ? s.x[fish - 1] : W / 2,
    y = follow ? s.y[fish - 1] : H / 2;
  const offset = (v, size, world) =>
    world * scale < size
      ? (size - world * scale) / 2
      : clamp(size / 2 - v * scale, size - world * scale, 0);
  const left = offset(x, w, W),
    top = offset(y, h, H);
  const project = (x, y) => [left + x * scale, top + y * scale];
  return { scale, left, top, project, w, h };
}

function stroke(c, points, color, width = 1) {
  c.lineWidth = width;
  c.strokeStyle = color;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}

function ring(c, x, y, r, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

function grid(c, s, id, config) {
  const { radius, cell } = config;
  const i = id - 1;
  const k = reach(radius, cell);
  const x = Math.floor(s.x[i] / cell) * cell,
    y = Math.floor(s.y[i] / cell) * cell;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  for (let col = 0; col < W; col += cell)
    stroke(
      c,
      [
        [col, 0],
        [col, H],
      ],
      '#c7f6fa73',
    );
  for (let row = 0; row < H; row += cell)
    stroke(
      c,
      [
        [0, row],
        [W, row],
      ],
      '#c7f6fa73',
    );
  c.fillStyle = '#f8ec7737';
  c.fillRect(x - k * cell, y - k * cell, (k * 2 + 1) * cell, (k * 2 + 1) * cell);
  c.fillStyle = '#ffb84761';
  c.fillRect(x, y, cell, cell);
  c.strokeStyle = '#ffdd8d';
  c.lineWidth = 1.8;
  c.strokeRect(x - k * cell, y - k * cell, (k * 2 + 1) * cell, (k * 2 + 1) * cell);
  c.restore();
}

function arrow(c, [x, y], [u, v], color) {
  const angle = Math.atan2(v - y, u - x),
    size = Math.min(9, Math.hypot(v - y, u - x) * 0.3);
  if (size < 0.4) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const d = Math.hypot(u - x, v - y);
  stroke(
    c,
    [
      [0, 0],
      [d, 0],
    ],
    '#04293e',
    4.8,
  );
  stroke(
    c,
    [
      [0, 0],
      [d, 0],
    ],
    color,
    2.9,
  );
  c.beginPath();
  c.moveTo(d + 1, 0);
  c.lineTo(d - size, -size * 0.58);
  c.lineTo(d - size, size * 0.58);
  c.fillStyle = color;
  c.fill();
  c.restore();
}

function label(c, cam, text, x, y, tone, offset, existing) {
  if (x < -5 || y < -5 || x > cam.w + 5 || y > cam.h + 5) return;
  c.font = (cam.w < 450 ? 'bold 11px ' : 'bold 13px ') + 'DM Sans, sans-serif';
  const w = Math.ceil(c.measureText(text).width) + 18,
    h = 24;
  // Try a short leader first. On a phone a camera control can take the
  // space directly above the fish, so test the sides before moving below.
  const candidates = [];
  for (const sign of [1, -1]) {
    const top = clamp(y + sign * offset - h / 2, 4, cam.h - h - 4);
    for (const side of [0, 1, -1]) {
      const left = clamp(x - w / 2 + side * (w * 0.6 + 9), 4, cam.w - w - 4);
      candidates.push([left, top, w, h]);
    }
  }
  const fit = candidates.find(
    ([l, t]) =>
      !existing.some(([a, b, d, g]) => l + w > a - 3 && l < a + d + 3 && t + h > b - 3 && t < b + g + 3),
  );
  if (!fit) return;
  const [left, top] = fit;
  existing.push(fit);
  c.lineCap = 'round';
  const end = top > y ? top : top + h;
  const mid = left + w / 2;
  const angle = Math.atan2(end - y, mid - x);
  const start = [x + 10 * Math.cos(angle), y + 10 * Math.sin(angle)];
  stroke(c, [start, [mid, end]], '#043440db', 3.2);
  stroke(c, [start, [mid, end]], tone, 1.5);
  c.beginPath();
  c.roundRect(left, top, w, h, 7);
  c.fillStyle = '#062b3af7';
  c.fill();
  c.strokeStyle = tone;
  c.lineWidth = 1.3;
  c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = tone;
  c.fillText(text, left + w / 2, top + h / 2 + 0.6);
}

function overlay(c, cam, s, view) {
  const { fish, config, trace, watch, follow, showRange, forces, other, showLabels = true } = view;
  const i = fish - 1,
    [x, y] = cam.project(s.x[i], s.y[i]);
  const r = config.radius * cam.scale;
  const halo = Math.max(12, cam.scale * 27);
  const labels = cam.reserved;
  labels.push([x - 12, y - 12, 24, 24]);
  if (other) {
    for (let n = 0; n < other.count; n++) {
      if (s.x[n] === other.x[n] && s.y[n] === other.y[n]) continue;
      const [u, v] = cam.project(other.x[n], other.y[n]);
      const [a, b] = cam.project(s.x[n], s.y[n]);
      stroke(
        c,
        [
          [a, b],
          [u, v],
        ],
        '#ffe89bab',
        1.5,
      );
      ring(c, u, v, n === i ? halo : 4, '#ffe89b', 1.45);
    }
  }
  if (showRange && watch) {
    c.setLineDash([4, 3]);
    ring(c, x, y, r, '#073345bd', 3.6);
    ring(c, x, y, r, '#fbfff4', 1.65);
    c.setLineDash([]);
    for (const { id } of watch.neighbours) {
      const [u, v] = cam.project(s.x[id - 1], s.y[id - 1]);
      stroke(
        c,
        [
          [x, y],
          [u, v],
        ],
        '#d6fff999',
        1,
      );
      ring(c, u, v, follow ? 6 : 4, '#b5ffed', 2);
    }
  }
  if (watch?.omitted && follow) {
    const id = watch.omitted.id;
    const [u, v] = cam.project(s.x[id - 1], s.y[id - 1]);
    ring(c, u, v, Math.max(7, cam.scale * 8), '#b5ffed', 1.5);
    label(c, cam, String(id), u, v, '#b5ffed', v > y ? 32 : -32, labels);
  }
  if (
    !watch?.omitted &&
    showRange &&
    follow &&
    fish === 17 &&
    s.step === 0 &&
    config.count <= 256 &&
    config.layout === 'lagoon'
  ) {
    for (const id of [6, 23]) {
      const j = id - 1;
      const [u, v] = cam.project(s.x[j], s.y[j]);
      const inside = watch.neighbours.some((n) => n.id === id);
      ring(c, u, v, Math.max(7, cam.scale * 8), inside ? '#b5ffed' : '#f7fcff', 1.5);
      label(c, cam, String(id), u, v, inside ? '#b5ffed' : '#f7fcff', id === 6 ? -28 : 25, labels);
    }
  }
  if (!showRange) {
    ring(c, x, y, halo, '#153342ad', 4);
    ring(c, x, y, halo, '#ffe7ac', 1.8);
  }
  if (view.candidate && view.candidate !== fish) {
    const j = view.candidate - 1;
    const [u, v] = cam.project(s.x[j], s.y[j]);
    ring(c, u, v, Math.max(8, cam.scale * 16), '#f7fcff', 1.5);
    label(c, cam, '23', u, v, '#f7fcff', Math.max(cam.scale * 37, 32), labels);
  }
  if (forces && watch) {
    const scale = Math.min(70, cam.scale * 50);
    c.setLineDash([4, 3]);
    arrow(c, [x, y], [x + scale * watch.old[0], y + scale * watch.old[1]], '#e8faff');
    c.setLineDash([]);
    arrow(c, [x, y], [x + scale * watch.now[0], y + scale * watch.now[1]], '#ffd075');
  }
  if (!showLabels) return;
  const dist = Math.max(halo + 21, cam.w > 480 ? 53 : 36);
  label(c, cam, 'Fish ' + fish, x, y, '#ffe6a3', y < dist + 10 ? dist : -dist, labels);
  for (const id of [0, 1]) {
    const rider = riderAt(trace.frames, s.step, id);
    const [u, v] = cam.project(rider.x, rider.y);
    const gap = Math.max(cam.scale * 35 + 13, 33);
    label(
      c,
      cam,
      id ? 'B' : 'A',
      u,
      v,
      id ? '#dbd3ff' : '#ffceab',
      v + gap > cam.h - 16 ? -gap : gap,
      labels,
    );
  }
}

export function createOcean(canvas) {
  const c = canvas.getContext('2d', { alpha: false });
  const bed = seafloor(),
    actors = makeActors();
  const controls = [...canvas.parentElement.querySelectorAll('.camera,.expand,.map-key')];
  let cam;
  function draw(s, view) {
    const w = Math.max(canvas.clientWidth, 2),
      h = Math.max(canvas.clientHeight, 2);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    cam = camera(w, h, s, view.fish, view.follow);
    cam.reserved =
      view.showLabels === false
        ? []
        : controls.map((node) => [node.offsetLeft, node.offsetTop, node.offsetWidth, node.offsetHeight]);
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c.fillStyle = '#064056';
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(cam.left, cam.top);
    c.scale(cam.scale, cam.scale);
    bed(c, s.step / HZ);
    if (view.showGrid) grid(c, s, view.fish, view.config);
    actors.paintSchool(c, s, view.fish);
    actors.paintRiders(c, view.trace.frames, s.step);
    c.restore();
    overlay(c, cam, s, view);
  }
  function nearest(s, x, y) {
    let picked = 0,
      min = 27;
    for (let i = 0; i < s.count; i++) {
      const [u, v] = cam.project(s.x[i], s.y[i]);
      const distance = Math.hypot(x - u, y - v);
      if (distance < min) {
        picked = i + 1;
        min = distance;
      }
    }
    return picked;
  }
  return { draw, nearest };
}
