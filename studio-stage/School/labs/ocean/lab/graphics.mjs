import { measured } from './personal.mjs';
import { drawRun, jumping } from './jump.mjs';
import { bounds, clamp, crossing, reading, round } from './model.mjs';
import { surface } from '../scene/waves.mjs';

const stroke = '#ff8d58',
  light = '#fcf9ed',
  ink = '#082e34',
  mint = '#8bf6da';
const point = ([x, y]) => round(x, 1) + ',' + round(y, 1);
const path = (d, color, width = 1, dash = '') =>
  `<path d="${d}" stroke="${color}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const dot = ([x, y], r, color, edge = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${edge}" stroke-width="1.5"/>`;
const text = (x, y, label, color = light, size = 11, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-family="Plex,monospace" font-size="${size}">${label}</text>`;

function callout(w, h, pos, label, dx, dy, color = light) {
  const [x, y] = pos;
  if (x < 4 || x > w - 4 || y < 4 || y > h - 4) return '';
  const width = label.length * 7.5 + 20;
  const cx = clamp(x + dx, width / 2 + 10, w - width / 2 - 10);
  const cy = clamp(y + dy, Math.min(80, h * 0.32), h - 66);
  const line = `M${point(pos)} L${cx},${cy}`;
  return (
    path(line, ink, 3) +
    path(line, color, 1.5) +
    dot(pos, 4, color) +
    `<rect x="${cx - width / 2}" y="${cy - 14}" width="${width}" height="28" rx="6" fill="${ink}" stroke="${color}" stroke-opacity=".5"/>` +
    text(cx, cy + 4, label, color, 12)
  );
}

function tickRuler(a, b) {
  const [x, y] = a;
  const [u, v] = b;
  const d = `M${x - 6},${y}h12M${x},${y}L${u},${v}M${u - 6},${v}h12`;
  return path(d, ink, 4) + path(d, light, 2);
}

export function annotate(svg, scene, pts, s, unit, p, t, open, kit) {
  const w = svg.clientWidth,
    h = svg.clientHeight;
  const tiny = w < 500;
  let out = '';
  if (unit === 1 && p.ruler) {
    const gap = round(s.height * 100, 1);
    const [x, realY] = pts.board;
    const y = measured(kit?.code[0], { y: 1 - (2 * realY) / h, height: h }, realY, () =>
      kit.failed(0)
    );
    const mark = [x, y];
    const label = gap + ' cm';
    if (kit?.code[2] && w >= 244 && h >= 200) {
      const size = 94,
        pad = 10;
      const edge = Math.max(120, Math.min(w - 28, x - 37));
      const left = measured(kit.code[2], { edge, size, gap: pad }, edge - size - pad, () =>
        kit.failed(2)
      );
      const top = clamp(pts.water[1] + 32, 76, h - 96);
      const pointer = 'M' + point(mark) + 'L' + (left + size / 2) + ',' + (top + 16);
      out =
        tickRuler(mark, pts.water) +
        path(pointer, ink, 3) +
        path(pointer, light, 1.4) +
        dot(mark, 4, stroke) +
        `<rect x="${left}" y="${top}" width="${size}" height="32" fill="${ink}" stroke="${mint}" rx="6"/>` +
        text(left + size / 2, top + 20, label, light, 12);
    } else
      out = tickRuler(mark, pts.water) + callout(w, h, mark, label, tiny ? 52 : 85, tiny ? 42 : 55);
  }
  if (s.ghost && unit === 1) {
    out += callout(w, h, pts.previous, 'Previous', tiny ? -47 : -86, -60, mint);
  }
  if (unit >= 2 && unit <= 4) {
    const probe = pts.water;
    const base = scene.project(0, 0, 0);
    const val = reading(unit, t, p);
    const tag = round(val, 1) + (unit === 4 ? '°' : ' cm');
    if (unit === 4) {
      const delta = Math.tan((val * Math.PI) / 180) * 0.5;
      const level = surface(0, 0, s);
      const line =
        'M' +
        point(scene.project(-0.5, level - delta, 0)) +
        ' L' +
        point(scene.project(0.5, level + delta, 0));
      out += path(line, ink, 6) + path(line, light, 3);
    } else {
      out += tickRuler(base, probe);
    }
    out +=
      dot(probe, 9, stroke) +
      callout(w, h, probe, unit === 3 && !open ? 'Probe' : 'Probe  ' + tag, 56, -55);
  }
  if (unit === 5) {
    for (const sign of [-1, 1]) {
      const v = surface(sign, 0, s);
      const p1 = scene.project(sign, v, 0);
      const p2 = sign === 1 ? pts.nose : pts.tail;
      out +=
        path('M' + point(p1) + ' L' + point(p2), ink, 3) +
        path('M' + point(p1) + ' L' + point(p2), light, 1.5, '3 3');
      out += callout(
        w,
        h,
        p1,
        (sign === 1 ? 'Nose  ' : 'Tail  ') + round(v * 100, 1) + ' cm',
        sign * 25,
        57
      );
    }
  }
  if (jumping(unit))
    out += drawRun({
      scene,
      pts,
      s,
      unit,
      p,
      t,
      open,
      w,
      h,
      tools: { dot, path, point, tickRuler, callout, stroke, ink, mint, light },
    });
  svg.innerHTML = out;
}

export function drawPlot(svg, unit, p, time, open, kit) {
  const w = svg.clientWidth,
    h = svg.clientHeight;
  if (!w || !h) return;
  const small = w < 360;
  const { min, max } = bounds(unit);
  const x = (v) => 12 + ((w - 24) * (v - min)) / (max - min);
  const samples = unit === 1 ? 3 : 120;
  const series = Array.from({ length: samples + 1 }, (_, i) => {
    const t = min + ((max - min) * i) / samples;
    return [t, reading(unit, t, p)];
  });
  const ys = series.map((a) => a[1]);
  const high = unit === 1 ? 46 : unit === 6 || unit === 8 ? 89 : Math.max(...ys.map(Math.abs), 1);
  const low = unit === 1 ? -12 : unit === 6 || unit === 8 ? 0 : -high;
  const y = (v) => 9 + ((h - 36) * (high - v)) / (high - low);
  const ticks = unit === 1 ? 3 : 4;
  let out = '';
  for (let i = 0; i <= ticks * 5; i++) {
    const pos = x(min + ((max - min) * i) / (ticks * 5));
    out += path(`M${pos},${h - 21}v${i % 5 === 0 ? -9 : -4}`, '#ffffff48');
  }
  for (let i = 0; i <= ticks; i++) {
    const v = min + ((max - min) * i) / ticks;
    const px = x(v);
    const label = unit === 1 ? ['−1', '0', '+1', '+2'][i] : round(v, 2) + (small ? '' : 's');
    out +=
      path(`M${px},6V${h - 26}`, '#ffffff2a', 1, '2 4') +
      text(px, h - 5, label, '#bbd7d0', small ? 10 : 11);
  }
  if (unit === 3 && !open) {
    svg.innerHTML =
      out + text(w / 2, h * 0.42, 'Check your prediction to see the sum', light, small ? 10 : 12);
    return;
  }
  out += path(`M${x(min)},${y(0)}H${x(max)}`, '#8bdcc861', 1, '4 4');
  if (open) {
    const poly = series.map(([t, v]) => point([x(t), y(v)])).join(' L');
    out += `<path d="M${x(min)},${y(0)} L${poly} L${x(max)},${y(0)} Z" fill="#8bf6da" fill-opacity=".095"/>`;
    out += path('M' + poly, mint, 2.2);
    if (unit === 1) {
      for (const [t, v] of series) out += dot([x(t), y(v)], 3.8, mint);
    }
    if (unit === 6 || unit === 8) {
      const lip = crossing(p).lip * 100;
      out += path(`M${x(0.4)},${y(0)}V${y(lip)}`, stroke, 3) + dot([x(0.4), y(lip)], 4.5, stroke);
    }
  } else {
    const start = unit === 1 ? x(0) + 14 : x(min) + 14;
    const rest = x(max) - start;
    out += path(`M${x(min)},${y(reading(unit, time, p))}H${x(max)}`, '#e6e6dd55', 1, '2 4');
    if (rest > 95 && unit === 1)
      out += text(start + rest / 2, 19, small ? 'Paused' : 'Frozen frame', '#c3d7d2', 11);
  }
  const fraction = measured(
    kit?.code[1],
    {
      time,
      start: min,
      end: max,
      index: (time - min) / bounds(unit).tick,
      last: (max - min) / bounds(unit).tick,
    },
    (time - min) / (max - min),
    () => kit.failed(1)
  );
  const px = x(min + fraction * (max - min)),
    py = y(reading(unit, time, p));
  out += path(`M${px},5V${h - 22}`, stroke, 1.5) + dot([px, py], 5.8, stroke, light);
  svg.innerHTML = out;
}
