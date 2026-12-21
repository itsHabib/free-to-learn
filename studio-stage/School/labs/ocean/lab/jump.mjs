import { crossing, altitude, round } from './model.mjs';
export const jumping = (unit) => unit === 6 || unit === 8;
export const verdict = {
  clip: 'Clips the lip',
  short: 'Falls short',
  long: 'Overshoots the bank',
  land: 'Lands on the bank',
};
export const gapLabel = (g) =>
  Math.abs(g) < 1e-8 ? 'level' : round(100 * Math.abs(g), 1) + ' cm ' + (g < 0 ? 'below' : 'above');
export const result = (p) => {
  const r = crossing(p);
  return `<div class="result"><b>${verdict[r.status]}</b><span>${p.point === 'eye' ? 'Eyes' : 'Board'} · ${gapLabel(r.readout)} the lip</span><span>Return · ${round(r.landing)} m</span></div>
    <div class="runline"><button id="launch" class="primary">Ride it again</button><button id="gate" class="guide">Go to crossing</button><span>Target 2.48–2.84 m</span></div>`;
};

export function drawRun({ scene, pts, s, unit, p, t, open, w, h, tools }) {
  const { dot, path, point, tickRuler, callout, stroke, ink, mint, light } = tools;
  const tiny = w < 500;
  const r = crossing(p);
  const eye = scene.project(0, s.height + 1.35, 0);
  const sensor = p.point === 'eye' ? eye : pts.board;
  const x = r.speed * r.lineTime - s.jump.distance;
  const top = scene.project(x, r.lip, 0);
  const atGate = Math.abs(t - r.lineTime) < 0.001;
  let out = '';
  if (scene.renderer === 'profile') {
    const bank = scene.project(2.48 - s.jump.distance, 0.1, 0);
    const far = scene.project(2.84 - s.jump.distance, 0.1, 0);
    const ground = scene.project(x, 0, 0);
    out +=
      path('M' + point(bank) + 'L' + point(far), ink, 7) +
      path('M' + point(bank) + 'L' + point(far), mint, 4) +
      path('M' + point(ground) + 'L' + point(top), stroke, 6);
    // The flat view has a measurement line in place of the 3D rider.
    out += path('M' + point(pts.board) + 'L' + point(eye), ink, 2, '4 4');
  }
  // The graph and the scene share the same time. Ignore the path after contact.
  if (open) {
    const line = Array.from({ length: 31 }, (_, k) => {
      const time = ((k / 30) * p.launch) / 4.9;
      return point(scene.project(time * r.speed - s.jump.distance, altitude(p.launch, time), 0));
    });
    out +=
      path('M' + line.join(' L'), ink, 3, '2 6') + path('M' + line.join(' L'), light, 1.5, '2 6');
    const start = scene.project(2.48 - s.jump.distance, 0.1, 0);
    const end = scene.project(2.84 - s.jump.distance, 0.1, 0);
    out +=
      path('M' + point(start) + 'L' + point(end), ink, 6) +
      path('M' + point(start) + 'L' + point(end), mint, 3);
  }
  if (atGate && open) {
    out += tickRuler(sensor, top);
    const below = scene.project(0, r.lip - 0.025, 0);
    out += callout(
      w,
      h,
      below,
      'Lip  ' + round(r.lip * 100, 1) + ' cm',
      tiny ? -55 : -87,
      tiny ? 42 : 74
    );
    const label =
      (p.point === 'eye' ? 'Eyes ' : 'Board ') +
      (r.readout > 0 ? '+' : '') +
      round(100 * r.readout, 1) +
      ' cm';
    out += callout(
      w,
      h,
      sensor,
      label,
      tiny ? 66 : 117,
      p.point === 'eye' ? 6 : tiny ? -42 : -67,
      r.readout < 0 ? '#ffb28b' : mint
    );
  } else if (open && t > 0.46) {
    const landed = scene.project(r.landing - s.jump.distance, 0.1, 0);
    out += callout(
      w,
      h,
      landed,
      'Return  ' + round(r.landing) + ' m',
      tiny ? -46 : -105,
      58,
      r.status === 'land' ? mint : light
    );
  } else {
    out += callout(w, h, top, 'Lip  ' + round(r.lip * 100, 1) + ' cm', -60, 48);
  }
  if (open) {
    for (const [key, pos] of [
      ['base', pts.board],
      ['eye', eye],
    ]) {
      if (pos[0] < 0 || pos[1] < 0 || pos[0] > w || pos[1] > h) continue;
      const selected = p.point === key;
      out += `<g data-probe="${key}" style="pointer-events:all;cursor:pointer"><title>Set ruler to ${key === 'eye' ? 'eyes' : 'board'}</title><circle cx="${pos[0]}" cy="${pos[1]}" r="19" fill="transparent"/>${dot(pos, selected ? 6 : 4, selected ? stroke : light)}</g>`;
    }
  }
  return out;
}
