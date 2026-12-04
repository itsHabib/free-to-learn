// course.js — From-zero visual primer + 8 interactive Raytracer & BVH lessons.
// Strict CSP safe: zero inline styles or style-attribute mutations, zero inline handlers, zero fetch/eval.
import * as RT from './raytracer-core.js';
import * as BVH from './bvh.js';
import { startHere, lessons } from './lessons.js';
import { mountRaytracer3dStage } from './3d-stage.js';

let activeStages = [];

const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, attrs = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'html') n.innerHTML = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of children) n.append(c);
  return n;
};
const svgNS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, text) => {
  const n = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
};
const fmt = (x, d = 3) => (Number.isNaN(x) ? 'NaN' : Math.abs(x) < 1e-3 && x !== 0 ? x.toExponential(1) : x.toFixed(d));

// ---------- render helpers ----------
const W = 160, H = 120;
function paint(canvas, scene, cam, opts) {
  const t = performance.now();
  const floats = RT.render(scene, cam, W, H, opts);
  const ms = performance.now() - t;
  canvas.getContext('2d').putImageData(new ImageData(RT.toRGBA(floats, W, H), W, H), 0, 0);
  return { floats, ms };
}
const newCanvas = (label) => el('canvas', { class: 'render', width: W, height: H, role: 'img', 'aria-label': label });
function sliderRow(label, min, max, step, value, oninput, show = (v) => v) {
  const input = el('input', { type: 'range', min, max, step, value });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => { val.textContent = show(parseFloat(input.value)); oninput(parseFloat(input.value)); });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}
function toggle(options, value, onchange, labelText) {
  const wrap = el('div', { class: 'toggle', role: 'group', ...(labelText ? { 'aria-label': labelText } : {}) });
  const buttons = options.map(([v, text]) => {
    const btn = el('button', { type: 'button', text, 'aria-pressed': String(v === value), onclick: () => { for (const o of buttons) o.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-pressed', 'true'); onchange(v); } });
    return btn;
  });
  buttons.forEach((b) => wrap.append(b));
  return labelText ? el('div', {}, [el('span', { class: 'toggle-label', text: labelText }), wrap]) : wrap;
}

// ---------- worked diagrams ----------
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 165', role: 'img', 'aria-label': `Worked example diagram for lesson ${id}` });
  if (id === 1) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '32-bit float rounding nudges the hit point slightly inside the sphere'),
      svg('path', { d: 'M 40 130 Q 320 40 600 130', fill: '#fdf2f2', stroke: '#800000', 'stroke-width': 2.5 }),
      svg('circle', { cx: 290, cy: 84, r: 6, fill: '#1a6b2f' }),
      svg('text', { x: 165, y: 66, class: 'lbl ok' }, 'Exact hit on skin'),
      svg('circle', { cx: 315, cy: 96, r: 6, fill: '#800000' }),
      svg('text', { x: 332, y: 112, class: 'lbl bad' }, 'Rounded 32-bit point (-2e-8 inside)'),
      svg('line', { x1: 315, y1: 96, x2: 390, y2: 36, stroke: '#b45309', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }),
      svg('circle', { cx: 338, cy: 78, r: 5, fill: '#800000' }),
      svg('text', { x: 398, y: 42, class: 'lbl' }, 'Shadow ray -> sun hits skin at t = 2e-8!'),
      svg('text', { x: 18, y: 152, class: 'lbl ok' }, 'Fix: ignore hits closer than tMin = 1e-4 so the shadow ray escapes cleanly.'),
    );
  } else if (id === 2) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Sphere at (0,0,0), radius 1 · Discriminant b² − 4ac classifies every ray'),
      svg('circle', { cx: 460, cy: 92, r: 48, fill: '#f3c7c1', stroke: '#800000', 'stroke-width': 2 }),
      svg('line', { x1: 30, y1: 36, x2: 590, y2: 36, stroke: '#800000', 'stroke-width': 2, 'stroke-dasharray': '5 4' }),
      svg('text', { x: 34, y: 52, class: 'lbl bad' }, 'y = 1.5 -> disc = -5 (< 0): MISS'),
      svg('line', { x1: 30, y1: 44, x2: 590, y2: 44, stroke: '#b45309', 'stroke-width': 2 }),
      svg('circle', { cx: 460, cy: 44, r: 5, fill: '#b45309' }),
      svg('line', { x1: 30, y1: 92, x2: 590, y2: 92, stroke: '#1a6b2f', 'stroke-width': 2.5 }),
      svg('circle', { cx: 412, cy: 92, r: 5, fill: '#1a6b2f' }),
      svg('circle', { cx: 508, cy: 92, r: 5, fill: '#1a6b2f' }),
      svg('text', { x: 34, y: 84, class: 'lbl ok' }, 'y = 0 -> disc = +4 (> 0): t0 = 2, t1 = 4'),
      svg('text', { x: 34, y: 148, class: 'lbl muted' }, 'y = 1.0 grazes the rim (disc = 0, single root t = 3).'),
    );
  } else if (id === 3) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Unit Normal n · Sun Direction l = cos(angle)'),
      svg('rect', { x: 20, y: 40, width: 186, height: 88, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 113, y: 68, 'text-anchor': 'middle', class: 'lbl ok' }, '0° Overhead'),
      svg('text', { x: 113, y: 94, 'text-anchor': 'middle', class: 'lbl mono' }, 'cos 0° = 1.00'),
      svg('text', { x: 113, y: 114, 'text-anchor': 'middle', class: 'lbl muted' }, '100% brightness'),
      svg('rect', { x: 226, y: 40, width: 186, height: 88, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 319, y: 68, 'text-anchor': 'middle', class: 'lbl cobalt' }, '60° Tilted'),
      svg('text', { x: 319, y: 94, 'text-anchor': 'middle', class: 'lbl mono' }, 'cos 60° = 0.50'),
      svg('text', { x: 319, y: 114, 'text-anchor': 'middle', class: 'lbl muted' }, '50% brightness'),
      svg('rect', { x: 432, y: 40, width: 188, height: 88, rx: 6, fill: '#fdf2f2', stroke: '#800000' }),
      svg('text', { x: 526, y: 68, 'text-anchor': 'middle', class: 'lbl bad' }, '120° Back Side'),
      svg('text', { x: 526, y: 94, 'text-anchor': 'middle', class: 'lbl mono' }, 'max(0, -0.5) = 0'),
      svg('text', { x: 526, y: 114, 'text-anchor': 'middle', class: 'lbl muted' }, 'Clamped to dark'),
      svg('text', { x: 20, y: 150, class: 'lbl muted' }, 'Plus a shadow ray to the sun: if blocked, direct light multiplies by 0.'),
    );
  } else if (id === 4) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Two Facing Mirrors with maxDepth = 1'),
      svg('rect', { x: 22, y: 44, width: 140, height: 74, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 92, y: 74, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Camera Ray'),
      svg('text', { x: 92, y: 98, 'text-anchor': 'middle', class: 'lbl mono' }, 'depth = 0'),
      svg('line', { x1: 162, y1: 81, x2: 212, y2: 81, stroke: '#1d4ed8', 'stroke-width': 2 }),
      svg('rect', { x: 214, y: 44, width: 170, height: 74, rx: 6, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 299, y: 74, 'text-anchor': 'middle', class: 'lbl ok' }, 'Mirror A Reflects'),
      svg('text', { x: 299, y: 98, 'text-anchor': 'middle', class: 'lbl mono' }, 'depth 0 < 1 -> OK'),
      svg('line', { x1: 384, y1: 81, x2: 434, y2: 81, stroke: '#800000', 'stroke-width': 2 }),
      svg('rect', { x: 436, y: 44, width: 182, height: 74, rx: 6, fill: '#fdf2f2', stroke: '#800000' }),
      svg('text', { x: 527, y: 74, 'text-anchor': 'middle', class: 'lbl bad' }, 'Mirror B Stops'),
      svg('text', { x: 527, y: 98, 'text-anchor': 'middle', class: 'lbl mono' }, 'depth 1 == 1 -> sky'),
      svg('text', { x: 22, y: 146, class: 'lbl muted' }, 'Raise maxDepth to 3 to bounce back and forth into an infinite-looking mirror tunnel.'),
    );
  } else if (id === 5) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Glass (IOR = 1.5): Clear Head-On (4%), Mirror Rim (100%), Internal Trap'),
      svg('rect', { x: 20, y: 40, width: 280, height: 88, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 34, y: 66, class: 'lbl ok' }, 'Head-On (0°): r0 = 4%'),
      svg('text', { x: 34, y: 92, class: 'lbl mono' }, '((1 - 1.5)/(1 + 1.5))² = 0.04'),
      svg('text', { x: 34, y: 114, class: 'lbl muted' }, '96% bends inside via Snell'),
      svg('rect', { x: 320, y: 40, width: 300, height: 88, rx: 6, fill: '#fdf2f2', stroke: '#800000' }),
      svg('text', { x: 334, y: 66, class: 'lbl bad' }, 'Inside Glass at 60°: Trapped'),
      svg('text', { x: 334, y: 92, class: 'lbl mono' }, 'sin(60°) × 1.5 = 1.30 > 1'),
      svg('text', { x: 334, y: 114, class: 'lbl muted' }, 'Total internal reflection = 100%'),
      svg('text', { x: 20, y: 150, class: 'lbl muted' }, 'At grazing angles near 90° outside, (1 - cos)^5 pushes outer reflection toward 100%.'),
    );
  } else if (id === 6) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'AABB Edge Case: Ray on Top Face (y = 1) with dir = (1, 0, 0)'),
      svg('rect', { x: 20, y: 42, width: 260, height: 86, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 34, y: 68, class: 'lbl mono' }, 'invDir.y = 1 / 0 = Infinity'),
      svg('text', { x: 34, y: 92, class: 'lbl mono' }, 'tFar.y = (1 - 1) × ∞ = NaN'),
      svg('text', { x: 34, y: 116, class: 'lbl bad' }, 'Math.min(t1, NaN) -> NaN (MISS!)'),
      svg('rect', { x: 310, y: 42, width: 310, height: 86, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 324, y: 68, class: 'lbl ok' }, 'NaN-Safe Guard:'),
      svg('text', { x: 324, y: 92, class: 'lbl mono' }, 'if (tFar < t1) t1 = tFar;'),
      svg('text', { x: 324, y: 116, class: 'lbl ok' }, 'NaN < t1 is false -> keeps HIT!'),
      svg('text', { x: 20, y: 150, class: 'lbl muted' }, 'One < comparison avoids NaN poisoning without needing an extra if(isNaN).'),
    );
  } else if (id === 7) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '1,000 Triangles: Brute Force vs. SAH Bounding-Box Tree (BVH)'),
      svg('rect', { x: 20, y: 44, width: 580, height: 32, rx: 4, fill: '#f9d2d2', stroke: '#800000' }),
      svg('text', { x: 32, y: 65, class: 'lbl bad' }, 'Brute Force: 1,000 triangle tests on EVERY ray'),
      svg('rect', { x: 20, y: 90, width: 72, height: 32, rx: 4, fill: '#dff0e2', stroke: '#1a6b2f' }),
      svg('text', { x: 102, y: 111, class: 'lbl ok' }, 'BVH (SAH): ~50 cheap box tests + ~3 triangle tests (15x+ faster)'),
      svg('text', { x: 20, y: 148, class: 'lbl muted' }, 'SAH scores cuts by box surfaceArea × count so empty space is pruned first.'),
    );
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'One Pixel Square: 1 Center Ray vs. 4×4 Stratified Grid (16 Rays)'),
      svg('rect', { x: 36, y: 42, width: 92, height: 92, fill: '#f3c7c1', stroke: '#1b1b1b', 'stroke-width': 2 }),
      svg('circle', { cx: 82, cy: 88, r: 5, fill: '#800000' }),
      svg('text', { x: 144, y: 74, class: 'lbl bad' }, '1 center sample'),
      svg('text', { x: 144, y: 98, class: 'lbl muted' }, 'All red or all sky -> jagged stairs'),
      svg('rect', { x: 360, y: 42, width: 92, height: 92, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('line', { x1: 383, y1: 42, x2: 383, y2: 134, stroke: '#b9b4a8' }),
      svg('line', { x1: 406, y1: 42, x2: 406, y2: 134, stroke: '#b9b4a8' }),
      svg('line', { x1: 429, y1: 42, x2: 429, y2: 134, stroke: '#b9b4a8' }),
      svg('line', { x1: 360, y1: 65, x2: 452, y2: 65, stroke: '#b9b4a8' }),
      svg('line', { x1: 360, y1: 88, x2: 452, y2: 88, stroke: '#b9b4a8' }),
      svg('line', { x1: 360, y1: 111, x2: 452, y2: 111, stroke: '#b9b4a8' }),
      svg('text', { x: 468, y: 74, class: 'lbl ok' }, '16 stratified rays'),
      svg('text', { x: 468, y: 98, class: 'lbl muted' }, '1 jittered ray per sub-cell -> smooth edge'),
    );
  }
  return pic;
}

// ---------- interactives ----------
const interactives = {
  acne(root) {
    const canvas = newCanvas('Render of a red ball on a floor');
    const readout = el('div', { class: 'readout' });
    const scene = RT.demoScene();
    const cam = RT.makeCamera();
    let tMin = 0;
    const draw = () => {
      const stats = BVH.newStats();
      const { ms } = paint(canvas, scene, cam, { tMin, precision: 'f32', stats });
      readout.innerHTML = `tMin = <b>${tMin}</b><br>shadow rays: ${stats.shadowRays}<br>self-hits (t &lt; 1e-3): <b class="big">${stats.selfHits}</b>render: ${ms.toFixed(0)} ms`;
    };
    root.append(el('div', { class: 'lab-row' }, [canvas, el('div', { class: 'controls' }, [
      el('span', { class: 'toggle-label', text: 'tMin (minimum distance that counts as a hit)' }),
      toggle([[0, 'tMin = 0'], [1e-4, 'tMin = 1e-4']], 0, (v) => { tMin = v; draw(); }),
      readout,
    ])]));
    draw();
  },

  discriminant(root) {
    const canvas = newCanvas('Primary rays: ball colour where hit, sky where missed');
    const scene = RT.demoScene();
    scene.spheres = [scene.spheres[0]];
    const cam = RT.makeCamera();
    paint(canvas, scene, cam, { shadows: false });
    const diagram = svg('svg', { class: 'diagram', viewBox: '0 0 400 240', role: 'img', 'aria-label': 'A ray crossing a circle, with the discriminant shown' });
    const readout = el('div', { class: 'readout' });
    const sphere = RT.sphere(RT.vec(0, 0, 0), 1, RT.material());
    let offset = 0.4;
    const draw = () => {
      diagram.replaceChildren();
      const cx = 260, cy = 120, R = 70;
      diagram.append(svg('circle', { cx, cy, r: R, fill: '#f3c7c1', stroke: '#800000', 'stroke-width': 2 }));
      const y = cy - offset * R;
      diagram.append(svg('line', { x1: 20, y1: y, x2: 380, y2: y, stroke: '#000080', 'stroke-width': 2 }));
      diagram.append(svg('circle', { cx: 20, cy: y, r: 5, fill: '#000080' }));
      const r = RT.ray(RT.vec(-3, offset, 0), RT.vec(1, 0, 0));
      const q = RT.sphereQuadratic(r, sphere);
      if (q.disc >= 0) {
        for (const t of [q.t0, q.t1]) {
          const x = cx + (-3 + t) * R;
          diagram.append(svg('circle', { cx: x, cy: y, r: 6, fill: '#2d7a2d' }));
        }
      }
      diagram.append(svg('text', { x: 20, y: 30, 'font-size': 18, fill: q.disc < 0 ? '#800000' : '#2d7a2d' },
        `b² − 4ac = ${fmt(q.disc, 2)}  →  ${q.disc < 0 ? 'miss' : q.disc === 0 ? 'graze' : 'hit'}`));
      readout.innerHTML = `ray height = <b>${offset.toFixed(2)}</b> (radius 1)<br>a = ${fmt(q.a, 2)}  b = ${fmt(q.b, 2)}  c = ${fmt(q.c, 2)}<br>t0 = <b>${fmt(q.t0, 3)}</b>  t1 = ${fmt(q.t1, 3)}`;
    };
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      sliderRow('Ray height', -1.5, 1.5, 0.05, offset, (v) => { offset = v; draw(); }, (v) => v.toFixed(2)),
      readout,
    ])]));
    root.append(el('p', { class: 'flip', text: 'Every pixel does this once. The picture below is 19,200 such tests, one per pixel.' }));
    root.append(canvas);
    draw();
  },

  lambert(root) {
    const canvas = newCanvas('Ball lit by a movable sun, with shadows');
    const diagram = svg('svg', { class: 'diagram', viewBox: '0 0 400 240', role: 'img', 'aria-label': 'Normal and sun direction with the angle between them' });
    const readout = el('div', { class: 'readout' });
    const scene = RT.demoScene();
    const cam = RT.makeCamera();
    let angle = 30, shadows = true;
    const draw = () => {
      const a = (angle * Math.PI) / 180;
      scene.light.dir = RT.normalize(RT.vec(Math.sin(a), Math.cos(a), 0.4));
      const n = RT.vec(0, 1, 0);
      const l = RT.normalize(RT.vec(Math.sin(a), Math.cos(a), 0));
      const nl = RT.lambert(n, l);
      diagram.replaceChildren();
      const cx = 200, cy = 200;
      diagram.append(
        svg('path', { d: `M 60 ${cy} A 140 140 0 0 1 340 ${cy}`, fill: '#f3c7c1', stroke: '#800000', 'stroke-width': 2 }),
        svg('line', { x1: cx, y1: cy, x2: cx, y2: cy - 120, stroke: '#000', 'stroke-width': 3 }),
        svg('text', { x: cx + 6, y: cy - 100, 'font-size': 16 }, 'normal n'),
        svg('line', { x1: cx, y1: cy, x2: cx + 120 * Math.sin(a), y2: cy - 120 * Math.cos(a), stroke: '#c58a00', 'stroke-width': 3 }),
        svg('text', { x: cx + 120 * Math.sin(a) + 6, y: cy - 120 * Math.cos(a), 'font-size': 16, fill: '#8a5a00' }, 'sun l'),
        svg('text', { x: 20, y: 30, 'font-size': 18 }, `n · l = cos ${angle}° = ${nl.toFixed(2)}`),
        svg('rect', { x: 20, y: 40, width: 200 * nl, height: 14, fill: '#000080' }),
      );
      const stats = BVH.newStats();
      paint(canvas, scene, cam, { shadows, stats });
      readout.innerHTML = `brightness on top of ball: <b class="big">${nl.toFixed(2)}</b>shadow rays: ${shadows ? 'on' : 'off'}`;
    };
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      sliderRow('Sun angle from the normal', 0, 180, 5, angle, (v) => { angle = v; draw(); }, (v) => v + '°'),
      el('span', { class: 'toggle-label', text: 'Shadow rays' }),
      toggle([[true, 'On'], [false, 'Off']], true, (v) => { shadows = v; draw(); }),
      readout,
    ])]));
    root.append(canvas);
    draw();
  },

  mirror(root) {
    const canvas = newCanvas('Red ball, a mirror ball and a shiny highlight');
    const readout = el('div', { class: 'readout' });
    let maxDepth = 2, shininess = 64;
    const cam = RT.makeCamera({ position: RT.vec(0.6, 1.1, 4.6), lookAt: RT.vec(-0.3, 0.5, 0) });
    const draw = () => {
      const scene = RT.demoScene({ mirror: true, specular: 0.6 });
      scene.spheres[0].material.shininess = shininess;
      scene.spheres.push(RT.sphere(RT.vec(-1.1, 0.35, 1.2), 0.35, RT.material({ color: RT.vec(0.95, 0.95, 1), kind: 'mirror' })));
      const { ms } = paint(canvas, scene, cam, { maxDepth });
      readout.innerHTML = `maxDepth = <b class="big">${maxDepth}</b>shininess = <b>${shininess}</b><br>render: ${ms.toFixed(0)} ms`;
    };
    root.append(el('div', { class: 'lab-row' }, [canvas, el('div', { class: 'controls' }, [
      sliderRow('maxDepth (bounces allowed)', 0, 5, 1, maxDepth, (v) => { maxDepth = v; draw(); }),
      sliderRow('shininess (highlight power)', 4, 256, 4, shininess, (v) => { shininess = v; draw(); }),
      readout,
      el('span', { text: 'At maxDepth 0 both mirrors go flat. At 1 the small mirror shows the big one as sky. Higher depths show the ball inside the mirror inside the mirror.' }),
    ])]));
    draw();
  },

  glass(root) {
    const canvas = newCanvas('A glass ball next to a red ball');
    const diagram = svg('svg', { class: 'diagram', viewBox: '0 0 400 240', role: 'img', 'aria-label': 'Schlick reflectance against viewing angle' });
    const readout = el('div', { class: 'readout' });
    let ior = 1.5, angle = 0, fresnel = true;
    const cam = RT.makeCamera({ position: RT.vec(0.8, 1.0, 4.4), lookAt: RT.vec(0.5, 0.5, 0) });
    const draw = () => {
      diagram.replaceChildren();
      const x0 = 50, y0 = 200, w = 320, h = 170;
      diagram.append(svg('line', { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: '#000' }));
      diagram.append(svg('line', { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: '#000' }));
      let d = '';
      for (let i = 0; i <= 90; i++) {
        const r = RT.schlick(Math.cos((i * Math.PI) / 180), ior);
        d += `${i === 0 ? 'M' : 'L'} ${x0 + (i / 90) * w} ${y0 - r * h} `;
      }
      diagram.append(svg('path', { d, fill: 'none', stroke: '#000080', 'stroke-width': 3 }));
      const rr = RT.schlick(Math.cos((angle * Math.PI) / 180), ior);
      diagram.append(svg('circle', { cx: x0 + (angle / 90) * w, cy: y0 - rr * h, r: 7, fill: '#800000' }));
      const lab = (x, y, t, extra = {}) => diagram.append(svg('text', { x, y, 'font-size': 15, ...extra }, t));
      lab(x0, y0 + 24, '0° head-on'); lab(x0 + w - 90, y0 + 24, '90° grazing'); lab(x0 - 40, y0 - h + 5, '100%'); lab(x0 - 30, y0 + 5, '0%');
      lab(x0 + 10, 28, `reflects ${(rr * 100).toFixed(1)}% at ${angle}°`, { 'font-size': 18 });
      const scene = RT.demoScene({ glass: true, ior });
      const { ms } = paint(canvas, scene, cam, { maxDepth: 5, fresnel });
      readout.innerHTML = `IOR = <b class="big">${ior.toFixed(2)}</b>r0 (head-on) = <b>${(RT.schlick(1, ior) * 100).toFixed(1)}%</b><br>Fresnel: ${fresnel ? 'on' : 'off (bend only)'}<br>render: ${ms.toFixed(0)} ms`;
    };
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      sliderRow('Index of refraction', 1.0, 2.4, 0.05, ior, (v) => { ior = v; draw(); }, (v) => v.toFixed(2)),
      sliderRow('Viewing angle from the normal', 0, 90, 1, angle, (v) => { angle = v; draw(); }, (v) => v + '°'),
      el('span', { class: 'toggle-label', text: 'Fresnel split' }),
      toggle([[true, 'On'], [false, 'Off']], true, (v) => { fresnel = v; draw(); }),
      readout,
    ])]));
    root.append(canvas);
    draw();
  },

  brute(root) {
    const canvas = newCanvas('A field of triangles rendered by brute force');
    const readout = el('div', { class: 'readout' });
    const diagram = svg('svg', { class: 'diagram', viewBox: '0 0 400 200', role: 'img', 'aria-label': 'A ray starting on the face of a box' });
    const edge = el('div', { class: 'readout' });
    let count = 100, naive = true;
    const cam = RT.makeCamera({ position: RT.vec(0, 2.2, 6), lookAt: RT.vec(0, 0.8, 0), fov: 55 });
    const drawRender = () => {
      const scene = RT.demoScene({ triangles: BVH.randomTriangles(count) });
      scene.spheres = [scene.spheres[1]];
      const stats = BVH.newStats();
      const { ms } = paint(canvas, scene, cam, { stats, shadows: true });
      readout.innerHTML = `triangles: <b class="big">${count}</b>triangle tests per ray: <b>${count}</b><br>total triangle tests: ${stats.triTests.toLocaleString()}<br>render: <b>${ms.toFixed(0)} ms</b>`;
    };
    const drawEdge = () => {
      diagram.replaceChildren();
      diagram.append(
        svg('rect', { x: 150, y: 60, width: 160, height: 100, fill: '#e8ecf5', stroke: '#000080', 'stroke-width': 2 }),
        svg('line', { x1: 40, y1: 60, x2: 360, y2: 60, stroke: '#800000', 'stroke-width': 3 }),
        svg('circle', { cx: 150, cy: 60, r: 6, fill: '#800000' }),
        svg('text', { x: 40, y: 40, 'font-size': 16 }, 'ray starts on the top face, dir = (1, 0, 0)'),
      );
      const box = { min: RT.vec(0, 0, 0), max: RT.vec(1, 1, 1) };
      const r = RT.ray(RT.vec(0, 1, 0.5), RT.vec(1, 0, 0));
      const inv = BVH.invDirOf(r.dir);
      const res = BVH.intersectAABB(r, inv, box, 0, Infinity, naive);
      const tNear = (box.min.y - r.origin.y) * inv.y, tFar = (box.max.y - r.origin.y) * inv.y;
      edge.innerHTML = `invDir.y = <b>${inv.y}</b><br>tNear.y = (0 − 1) × ∞ = ${fmt(tNear)}<br>tFar.y = (1 − 1) × ∞ = <b>${fmt(tFar)}</b><br>${naive ? 'Math.max / Math.min' : 'if (tNear > t0) / if (tFar < t1)'} → <b class="big">${res ? 'HIT' : 'MISS (wrong)'}</b>`;
    };
    root.append(el('div', { class: 'lab-row' }, [canvas, el('div', { class: 'controls' }, [
      sliderRow('Triangle count', 10, 1500, 10, count, (v) => { count = v; drawRender(); }),
      readout,
    ])]));
    root.append(el('h3', { text: 'The box test edge case' }));
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      el('span', { class: 'toggle-label', text: 'Slab comparison' }),
      toggle([[true, 'textbook max/min'], [false, 'NaN guard']], true, (v) => { naive = v; drawEdge(); }),
      edge,
    ])]));
    drawRender(); drawEdge();
  },

  bvh(root) {
    const diagram = svg('svg', { class: 'diagram', viewBox: '0 0 400 400', role: 'img', 'aria-label': 'Top-down view of triangle boxes and the tree boxes built so far' });
    const canvas = newCanvas('The triangle field rendered through the tree');
    const readout = el('div', { class: 'readout' });
    const buildOut = el('div', { class: 'readout' });
    let count = 200, split = 'sah', stepNum = 0, rayAngle = 10;
    let tris, bvh;
    const stageHost = el('div');
    const stage3d = mountRaytracer3dStage(stageHost, {
      mode: 'bvh',
      rayAngleDeg: rayAngle,
      triCount: count,
      onRayDrag: (deg) => {
        rayAngle = deg;
        if (angleInput) angleInput.value = String(deg);
        if (angleVal) angleVal.textContent = deg + '°';
        drawTree();
      },
    });
    activeStages.push(stage3d);
    const rebuild = () => {
      tris = BVH.randomTriangles(count, 11, 3, 0.3);
      bvh = BVH.buildBVH(tris, { split });
      stepSlider.max = bvh.steps.length;
      stepNum = Math.min(stepNum, bvh.steps.length);
      stepSlider.value = stepNum;
    };
    const X = (x) => 200 + x * 60, Z = (z) => 200 + z * 60;
    const drawTree = () => {
      diagram.replaceChildren();
      for (const tri of tris) {
        const b = BVH.triangleBox(tri);
        diagram.append(svg('rect', { x: X(b.min.x), y: Z(b.min.z), width: (b.max.x - b.min.x) * 60, height: (b.max.z - b.min.z) * 60, fill: '#c8d7ea', stroke: 'none' }));
      }
      const shown = bvh.steps.slice(0, stepNum);
      const trace = [];
      const a = (rayAngle * Math.PI) / 180;
      const r = RT.ray(RT.vec(-3.3, 1, 3.3), RT.normalize(RT.vec(Math.cos(a + Math.PI / 4), 0, -Math.sin(a + Math.PI / 4))));
      const s1 = BVH.newStats(), s2 = BVH.newStats();
      const hit = BVH.intersectBVH(bvh, r, 1e-4, Infinity, s1, trace);
      BVH.intersectBrute(tris, r, 1e-4, Infinity, s2);
      stage3d.update({ mode: 'bvh', rayAngleDeg: rayAngle, triCount: count, boxTests: s1.boxTests, triTests: s1.triTests });
      const visited = new Map(trace.map((t) => [t.id, t.hit]));
      for (const s of shown) {
        const v = visited.get(s.id);
        const stroke = v === undefined ? (s.leaf ? '#2d7a2d' : '#000080') : v ? '#c58a00' : '#999';
        diagram.append(svg('rect', { x: X(s.box.min.x), y: Z(s.box.min.z), width: Math.max(1, (s.box.max.x - s.box.min.x) * 60), height: Math.max(1, (s.box.max.z - s.box.min.z) * 60), fill: 'none', stroke, 'stroke-width': v === undefined ? 1.2 : 2.5, 'stroke-dasharray': v === false ? '4 3' : 'none' }));
      }
      const far = RT.pointAt(r, 8);
      diagram.append(svg('line', { x1: X(r.origin.x), y1: Z(r.origin.z), x2: X(far.x), y2: Z(far.z), stroke: '#800000', 'stroke-width': 2.5 }));
      if (hit) diagram.append(svg('circle', { cx: X(hit.p.x), cy: Z(hit.p.z), r: 6, fill: '#800000' }));
      const last = shown[shown.length - 1];
      buildOut.innerHTML = last
        ? `step ${stepNum} / ${bvh.steps.length}: node ${last.id}, depth ${last.depth}, ${last.count} triangles<br>${last.leaf ? '<b>leaf</b>' : `split <b>${'xyz'[last.axis]}</b> at ${last.pos.toFixed(2)}${last.cost != null ? `, SAH cost ${last.cost.toFixed(1)}` : ''}`}`
        : 'step 0: nothing built yet';
      readout.innerHTML = `one ray, ${count} triangles<br>brute force triangle tests: <b>${s2.triTests}</b><br>tree box tests: <b class="big">${s1.boxTests}</b>tree triangle tests: <b>${s1.triTests}</b><br>same hit: <b>${(hit?.t ?? null) === (BVH.intersectBrute(tris, r)?.t ?? null) ? 'yes' : 'no'}</b>, t = ${hit ? hit.t.toFixed(3) : 'miss'}`;
    };
    const drawRender = () => {
      const scene = RT.demoScene({ triangles: tris });
      scene.spheres = [scene.spheres[1]];
      const stats = BVH.newStats();
      const cam = RT.makeCamera({ position: RT.vec(0, 2.2, 6), lookAt: RT.vec(0, 0.8, 0), fov: 55 });
      const { ms } = paint(canvas, scene, cam, { stats, accel: BVH.bvhAccel(bvh) });
      renderOut.innerHTML = `render through the tree: <b>${ms.toFixed(0)} ms</b>, ${stats.triTests.toLocaleString()} triangle tests (brute force would be ${(count * (W * H + stats.shadowRays)).toLocaleString()})`;
    };
    const renderOut = el('div', { class: 'readout' });
    const stepSlider = el('input', { type: 'range', min: 0, max: 1, step: 1, value: 0 });
    stepSlider.addEventListener('input', () => { stepNum = parseInt(stepSlider.value, 10); drawTree(); });
    const stepLabel = el('label', {}, [el('span', { text: 'Build step (drag to watch boxes split)' }), stepSlider]);
    const angleRow = sliderRow('Ray direction', -45, 45, 1, rayAngle, (v) => { rayAngle = v; drawTree(); }, (v) => v + '°');
    const angleInput = angleRow.querySelector('input');
    const angleVal = angleRow.querySelector('b');
    root.append(stageHost, el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      el('span', { class: 'toggle-label', text: 'Split rule' }),
      toggle([['sah', 'SAH'], ['midpoint', 'Midpoint']], 'sah', (v) => { split = v; rebuild(); drawTree(); drawRender(); }),
      sliderRow('Triangle count', 20, 1000, 20, count, (v) => { count = v; rebuild(); drawTree(); drawRender(); }),
      stepLabel,
      el('button', { type: 'button', class: 'classic-button', text: 'Build all', onclick: () => { stepNum = bvh.steps.length; stepSlider.value = stepNum; drawTree(); } }),
      buildOut,
      angleRow,
      readout,
      el('span', { html: 'Blue outline: inner node. Green: leaf. <b class="bvh-hit-box">Orange</b>: box the ray entered. Dashed grey: box the ray skipped, with everything inside it.' }),
    ])]));
    root.append(canvas, renderOut);
    rebuild(); stepNum = bvh.steps.length; stepSlider.value = stepNum; drawTree(); drawRender();
  },

  aa(root) {
    const canvas = newCanvas('Edge of the ball with the chosen sampling');
    const readout = el('div', { class: 'readout' });
    const scene = RT.demoScene({ specular: 0.5 });
    const cam = RT.makeCamera({ position: RT.vec(0, 0.9, 2.2), lookAt: RT.vec(0, 0.7, 0), fov: 40 });
    const reference = RT.render(scene, cam, W, H, { samples: 64, sampling: 'stratified', seed: 99 });
    let samples = 1, sampling = 'center';
    const draw = () => {
      const { floats, ms } = paint(canvas, scene, cam, { samples, sampling, seed: 1 });
      const err = RT.imageDiff(floats, reference);
      const used = sampling === 'center' ? 1 : samples;
      const note = sampling === 'center' && samples > 1 ? ' (centre mode fires 1 ray)' : '';
      readout.innerHTML = `samples per pixel: <b>${used}</b>${note}, mode: <b>${sampling}</b><br>mean error vs 64-sample reference: <b class="big">${err.toFixed(5)}</b>render: ${ms.toFixed(0)} ms`;
    };
    root.append(el('div', { class: 'lab-row' }, [canvas, el('div', { class: 'controls' }, [
      el('span', { class: 'toggle-label', text: 'Samples per pixel' }),
      toggle([[1, '1'], [4, '4'], [16, '16']], 1, (v) => { samples = v; draw(); }),
      el('span', { class: 'toggle-label', text: 'Where the samples land' }),
      toggle([['center', 'pixel centre'], ['random', 'random'], ['stratified', 'stratified']], 'center', (v) => { sampling = v; draw(); }),
      readout,
    ])]));
    draw();
  },
};

function choiceBlock(spec, kind) {
  const name = `${kind}-${Math.random().toString(36).slice(2)}`;
  const choices = el('div', { class: 'choices' });
  spec.options.forEach((text, i) => choices.append(el('label', {}, [el('input', { type: 'radio', name, value: i }), document.createTextNode(text)])));
  const verdict = el('div', { class: 'verdict', hidden: '' });
  const btn = el('button', {
    type: 'button',
    class: 'classic-button',
    text: kind === 'predict' ? 'Check my answer' : 'Check transfer case',
    onclick: () => {
      const picked = choices.querySelector('input:checked');
      if (!picked) { verdict.hidden = false; verdict.className = 'verdict'; verdict.textContent = 'Pick one option first.'; return; }
      const right = parseInt(picked.value, 10) === spec.answer;
      verdict.hidden = false;
      verdict.className = 'verdict ' + (right ? 'right' : 'wrong');
      verdict.innerHTML = (right ? 'Right. ' : `Not quite — the answer is "${spec.options[spec.answer]}". `) + (spec.reveal || spec.explain);
    },
  });
  return el('div', { class: 'predict' }, [el('p', { class: 'q', text: spec.question }), choices, btn, verdict]);
}

function mountHeroStage(parent) {
  const box = el('div', { class: 'lab' });
  const stageHost = el('div');
  let mode = 'bvh', rayAngle = 8;
  const readout = el('div', { class: 'readout' });
  const angleRow = sliderRow('Laser ray angle', -45, 45, 1, rayAngle, (v) => {
    rayAngle = v;
    sync();
  }, (v) => v + '°');
  const angleInput = angleRow.querySelector('input');
  const angleVal = angleRow.querySelector('b');
  const stage3d = mountRaytracer3dStage(stageHost, {
    mode,
    rayAngleDeg: rayAngle,
    triCount: 2048,
    onRayDrag: (deg) => {
      rayAngle = deg;
      if (angleInput) angleInput.value = String(deg);
      if (angleVal) angleVal.textContent = deg + '°';
      sync();
    },
  });
  activeStages.push(stage3d);
  const sync = () => {
    const triTests = mode === 'bvh' ? (Math.abs(rayAngle) > 34 ? 0 : 7) : 2048;
    stage3d.update({ mode, rayAngleDeg: rayAngle, triCount: 2048, triTests });
    readout.innerHTML = mode === 'bvh'
      ? `Traversal: <b>BVH Hierarchy (skip empty boxes)</b> · ray ${rayAngle}° · <span class="ok">${triTests}</span> triangle checks (sibling box pruned)`
      : `Traversal: <b>Brute Force (check every triangle)</b> · ray ${rayAngle}° · <b>2,048</b> triangle checks across all boxes`;
  };
  box.append(
    el('h3', { text: 'Interactive 3D BVH & Ray Stage' }),
    stageHost,
    el('div', { class: 'controls' }, [
      el('span', { class: 'toggle-label', text: 'Traversal mode' }),
      toggle([['bvh', 'BVH Hierarchy (skip empty boxes)'], ['brute', 'Brute Force (check every triangle)']], mode, (v) => { mode = v; sync(); }),
      angleRow,
      readout,
    ]),
  );
  parent.append(box);
  sync();
}

function step(label, ...children) {
  return el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]);
}

function renderStartHere(art) {
  // Part 1: Why Trace Rays Backward?
  const p1Svg = svg('svg', { viewBox: '0 0 640 148', role: 'img', 'aria-label': 'Forward sun photons waste 99.9999% of rays, while backward camera rays hit only what your eye sees' });
  p1Svg.append(
    svg('rect', { x: 16, y: 14, width: 292, height: 118, rx: 6, fill: '#fdf2f2', stroke: '#800000', 'stroke-width': 2 }),
    svg('text', { x: 30, y: 40, class: 'lbl bad' }, 'Naive: Trace Sun Photons Forward'),
    svg('text', { x: 30, y: 66, class: 'lbl muted' }, 'Sun fires trillions of photons everywhere.'),
    svg('text', { x: 30, y: 88, class: 'lbl muted' }, '99.9999% miss your tiny camera lens.'),
    svg('text', { x: 30, y: 114, class: 'lbl bad' }, 'Takes hours for one noisy frame'),

    svg('rect', { x: 332, y: 14, width: 292, height: 118, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 346, y: 40, class: 'lbl ok' }, 'Smart: Trace Backward From Pixels'),
    svg('text', { x: 346, y: 66, class: 'lbl muted' }, 'Fire 1 ray from the camera per pixel.'),
    svg('text', { x: 346, y: 88, class: 'lbl muted' }, 'Follow bounces back toward lights.'),
    svg('text', { x: 346, y: 114, class: 'lbl ok' }, 'Every single ray draws a real pixel!'),
  );

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · The Big Idea' }),
    el('h3', { text: 'Why Shoot Virtual Light Rays Backward From the Camera?' }),
    el('p', { html: 'Real sunlight bounces billions of times before one photon happens to enter your eye. Simulating every photon leaving the sun would waste 99.9999% of the computer’s work on rays that hit walls behind you.' }),
    el('p', { html: '<strong>Ray tracing</strong> flips the direction: start at your virtual camera, shoot one straight line through each pixel on your screen, see what it hits, and check whether the sun or a mirror feeds light onto that spot. Pixar movies and modern game GPUs use this exact loop for realistic shadows, chrome reflections, and clear glass.' }),
    p1Svg,
  ]);

  // Part 2: Interactive 4-Stage Ray Lifecycle Explorer
  let stageIdx = 0;
  const stageSvg = svg('svg', { viewBox: '0 0 640 190', role: 'img', 'aria-label': 'Interactive 4-stage ray lifecycle diagram' });
  const stageCaption = el('div', { class: 'stage-caption' });

  const drawRayStage = () => {
    const st = startHere.rayStages[stageIdx];
    stageSvg.replaceChildren();
    // Camera, Ball, Mirror/Sun
    stageSvg.append(
      svg('rect', { x: 24, y: 74, width: 88, height: 52, rx: 6, fill: '#fff', stroke: '#1b1b1b', 'stroke-width': 2 }),
      svg('text', { x: 68, y: 105, 'text-anchor': 'middle', class: 'lbl' }, 'Camera'),
      svg('circle', { cx: 340, cy: 116, r: 46, fill: stageIdx === 3 ? '#dbeafe' : '#f3c7c1', stroke: stageIdx === 3 ? '#1d4ed8' : '#800000', 'stroke-width': 2 }),
      svg('text', { x: 340, y: 121, 'text-anchor': 'middle', class: 'lbl' }, stageIdx === 3 ? 'Glass Ball' : 'Red Ball'),
      svg('circle', { cx: 556, cy: 40, r: 22, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2 }),
      svg('text', { x: 556, y: 45, 'text-anchor': 'middle', class: 'lbl' }, 'Sun'),
    );
    if (stageIdx === 0) {
      stageSvg.append(
        svg('line', { x1: 112, y1: 100, x2: 294, y2: 112, stroke: '#1d4ed8', 'stroke-width': 3 }),
        svg('circle', { cx: 294, cy: 112, r: 6, fill: '#1a6b2f' }),
        svg('text', { x: 202, y: 88, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Primary ray'),
        svg('text', { x: 294, y: 176, 'text-anchor': 'middle', class: 'lbl ok' }, 'Hits surface at distance t = 2.0'),
      );
    } else if (stageIdx === 1) {
      stageSvg.append(
        svg('line', { x1: 112, y1: 100, x2: 296, y2: 104, stroke: '#1d4ed8', 'stroke-width': 2.5 }),
        svg('line', { x1: 296, y1: 104, x2: 534, y2: 46, stroke: '#b45309', 'stroke-width': 3, 'stroke-dasharray': '6 4' }),
        svg('text', { x: 425, y: 58, 'text-anchor': 'middle', class: 'lbl' }, 'Shadow ray -> sun'),
        svg('text', { x: 340, y: 176, 'text-anchor': 'middle', class: 'lbl ok' }, 'Unblocked = lit · Blocked by another object = shadow'),
      );
    } else if (stageIdx === 2) {
      stageSvg.append(
        svg('line', { x1: 112, y1: 100, x2: 300, y2: 96, stroke: '#1d4ed8', 'stroke-width': 2.5 }),
        svg('line', { x1: 300, y1: 96, x2: 455, y2: 26, stroke: '#1a6b2f', 'stroke-width': 3 }),
        svg('rect', { x: 455, y: 14, width: 64, height: 34, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
        svg('text', { x: 487, y: 36, 'text-anchor': 'middle', class: 'lbl ok' }, 'Sky/Obj'),
        svg('text', { x: 340, y: 176, 'text-anchor': 'middle', class: 'lbl ok' }, 'Mirror flips ray across surface normal -> reflection'),
      );
    } else {
      stageSvg.append(
        svg('line', { x1: 112, y1: 100, x2: 296, y2: 108, stroke: '#1d4ed8', 'stroke-width': 2.5 }),
        svg('line', { x1: 296, y1: 108, x2: 384, y2: 128, stroke: '#000080', 'stroke-width': 3 }),
        svg('line', { x1: 384, y1: 128, x2: 560, y2: 144, stroke: '#000080', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }),
        svg('line', { x1: 296, y1: 108, x2: 368, y2: 36, stroke: '#800000', 'stroke-width': 2 }),
        svg('text', { x: 340, y: 176, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Splits: 4% rim reflection + 96% bent ray through glass'),
      );
    }
    stageCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}<br><span class="note">${st.badge}</span>`;
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · How One Ray Draws Shadows, Mirrors & Glass' }),
    el('h3', { text: 'Click Each Stage of a Virtual Light Ray' }),
    toggle(startHere.rayStages.map((s, idx) => [idx, s.label]), stageIdx, (v) => { stageIdx = v; drawRayStage(); }, 'Ray Stage'),
    stageSvg,
    stageCaption,
  ]);
  drawRayStage();

  // Part 3: Interactive BVH Box-Tree Skipping Calculator
  let triCount = 10000;
  let traversal = 'bvh';
  const bvhSvg = svg('svg', { viewBox: '0 0 640 135', role: 'img', 'aria-label': 'Brute force triangle checks vs BVH box-tree checks' });
  const bvhVerdict = el('div', { class: 'verdict-box' });

  const drawBvhCalc = () => {
    const bvhBoxChecks = Math.round(12 + 4.5 * Math.log2(Math.max(4, triCount)));
    const bvhTriChecks = 4;
    const bvhTotal = bvhBoxChecks + bvhTriChecks;
    const checksPerRay = traversal === 'bvh' ? bvhTotal : triCount;
    const skippedPct = ((1 - bvhTotal / triCount) * 100).toFixed(2);
    const barW = traversal === 'bvh' ? Math.max(12, Math.round((bvhTotal / triCount) * 560)) : 560;

    bvhSvg.replaceChildren(
      svg('text', { x: 24, y: 26, class: 'lbl' }, `1 ray against ${triCount.toLocaleString()} triangles`),
      svg('rect', { x: 24, y: 42, width: 560, height: 28, rx: 4, fill: '#eee9de', stroke: '#d9d3c6' }),
      svg('rect', { x: 24, y: 42, width: barW, height: 28, rx: 4, fill: traversal === 'bvh' ? '#1a6b2f' : '#800000' }),
      svg('text', { x: 24, y: 94, class: traversal === 'bvh' ? 'lbl ok' : 'lbl bad' },
        traversal === 'bvh'
          ? `BVH Tree: ${bvhBoxChecks} box checks + ${bvhTriChecks} triangle checks = ${bvhTotal} total (${skippedPct}% skipped)`
          : `Brute Force: ${triCount.toLocaleString()} triangle checks per single ray (0% skipped)`),
      svg('text', { x: 24, y: 118, class: 'lbl muted' }, 'Multiply by 2,000,000 screen pixels to see why modern GPUs build BVH hardware.'),
    );

    bvhVerdict.className = 'verdict-box ' + (traversal === 'bvh' ? 'safe' : 'danger');
    bvhVerdict.innerHTML = traversal === 'bvh'
      ? `<strong>${Math.round(triCount / bvhTotal).toLocaleString()}x FASTER:</strong> Wrapping ${triCount.toLocaleString()} triangles in nested bounding boxes lets each ray skip <b>${skippedPct}%</b> of the scene while rendering the exact same picture.`
      : `<strong>BRUTE FORCE CRAWL:</strong> At ${triCount.toLocaleString()} triangles, checking every triangle for every pixel requires <b>${(triCount * 2).toLocaleString()}</b> tests per pixel (primary + shadow)—grinding real-time graphics to a halt.`;
  };

  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Why Games & GPUs Need a Bounding-Box Tree (BVH)' }),
    el('h3', { text: 'Interactive Scene Complexity Explorer: Brute Force vs. Box Tree' }),
    el('p', { html: 'Real 3D characters and movie sets are built out of hundreds of thousands of triangles. Testing every triangle for every ray is way too slow—so renderers pack triangles into nested boxes called a <strong>BVH</strong>.' }),
    el('div', { class: 'controls' }, [
      toggle([['bvh', 'BVH Box Tree (Skip Empty Space)'], ['brute', 'Brute Force (Check Everything)']], traversal, (v) => { traversal = v; drawBvhCalc(); }, 'Search Method'),
      sliderRow('Triangles in 3D Scene', 200, 100000, 200, triCount, (v) => { triCount = v; drawBvhCalc(); }, (v) => v.toLocaleString()),
    ]),
    bvhSvg,
    bvhVerdict,
  ]);
  drawBvhCalc();

  // Part 4: Plain-English Visual Glossary
  const part4 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 4 · Four Terms You Will Use Throughout the Course' }),
    el('h3', { text: 'Zero-Jargon Field Guide' }),
    el('div', { class: 'primer-grid' }, startHere.glossary.map((g) =>
      el('div', { class: `primer-card ${g.tone}`, html: `<strong>${g.title}</strong><p>${g.body}</p>` }),
    )),
  ]);

  // Part 5: 3-Act Roadmap + Start CTA
  const part5 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Your 8-Lesson Roadmap' }),
    el('h3', { text: 'What You Will Build Across Three Acts' }),
    el('div', { class: 'primer-grid three' }, startHere.acts.map((a) =>
      el('div', { class: 'primer-card info', html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` }),
    )),
    el('div', { class: 'cta-row' }, [
      el('button', {
        type: 'button',
        class: 'cta-btn',
        text: 'Start Lesson 1: Fix the Self-Hit Speckle Bug →',
        onclick: () => renderLesson(0),
      }),
    ]),
  ]);

  art.replaceChildren(
    el('p', { class: 'lesson-eyebrow', text: 'Start Here · 3-Minute Visual Primer' }),
    el('h2', { text: startHere.title }),
    el('p', { class: 'lesson-subtitle', text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
    part5,
  );
}

function renderLesson(i) {
  for (const s of activeStages) s.destroy();
  activeStages = [];
  const art = $('#lesson');

  if (i === -1) {
    renderStartHere(art);
    for (const b of $('#lesson-nav').children) b.setAttribute('aria-current', String(parseInt(b.dataset.i, 10) === -1));
    $('#prev').disabled = true;
    $('#next').disabled = false;
    $('#pager-label').textContent = 'Start Here · Visual Primer';
    history.replaceState(null, '', '#start-here');
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  const L = lessons[i];
  const hookWrap = el('div', { class: 'hook' });
  L.hook.forEach((p) => hookWrap.append(el('p', { html: p })));
  const teachWrap = el('div', { class: 'teach-prose', html: L.teach });

  const workedCard = el('div', { class: 'worked-card' }, [
    workedDiagram(L.id),
    el('div', { class: 'worked-title', text: L.worked.title }),
    el('ol', { class: 'worked-steps' }, L.worked.steps.map((s) => el('li', { html: s }))),
    el('div', { class: 'worked-result', html: `<strong>Result:</strong> ${L.worked.result}` }),
  ]);

  const tryBox = el('div', { class: 'try-box' }, [
    el('h3', { text: 'Try This 20-Second Experiment' }),
    el('ol', { class: 'try-steps' }, L.labSteps.map((s) => el('li', { html: s }))),
  ]);

  const labContainer = el('div', { class: 'lab' });
  const labChildren = [tryBox, el('p', { html: L.labIntro })];
  if (L.id === 1) {
    const heroHost = el('div');
    mountHeroStage(heroHost);
    labChildren.push(heroHost);
  }
  labChildren.push(labContainer);

  const codeWalk = el('ul', { class: 'code-walkthrough' }, L.codeWalkthrough.map((w) =>
    el('li', { html: `<code>${w.line}</code> — ${w.note}` }),
  ));

  const takeawayBox = el('div', { class: 'takeaway-box' }, [
    el('h3', { text: 'Key Takeaway & Next Up' }),
    el('p', { text: L.takeaway.summary }),
    el('p', { html: `<strong>Next:</strong> ${L.takeaway.next}` }),
  ]);

  art.replaceChildren(
    el('p', { class: 'lesson-eyebrow', text: L.act }),
    el('h2', { text: `${L.id}. ${L.title}` }),
    el('p', { class: 'lesson-subtitle', text: L.subtitle }),
    step('1 · The Big Idea', hookWrap, teachWrap),
    step('2 · Worked Step-by-Step Example', workedCard),
    step('3 · Hands-On Lab: See It Live', ...labChildren),
    step('4 · Concept Check', choiceBlock(L.predict, 'predict')),
    step('5 · How It Looks in Code', el('pre', {}, [el('code', { text: L.code.join('\n') })]), el('p', { class: 'note', html: L.codeNote }), el('p', { class: 'flip', html: L.flip }), codeWalk),
    step('6 · Apply It to a New Case', choiceBlock(L.transfer, 'transfer'), takeawayBox),
  );
  interactives[L.interactive](labContainer);

  for (const b of $('#lesson-nav').children) b.setAttribute('aria-current', String(parseInt(b.dataset.i, 10) === i));
  $('#prev').disabled = false;
  $('#next').disabled = i === lessons.length - 1;
  $('#pager-label').textContent = `Lesson ${i + 1} / ${lessons.length}`;
  history.replaceState(null, '', `#lesson-${L.id}`);
  window.scrollTo({ top: art.offsetTop - 12, behavior: 'instant' });
}

const nav = $('#lesson-nav');
nav.append(el('button', { type: 'button', 'data-i': -1, text: startHere.navLabel, onclick: () => renderLesson(-1) }));
lessons.forEach((L, i) => nav.append(el('button', { type: 'button', 'data-i': i, text: L.navLabel, 'aria-label': `${L.id}. ${L.title}`, onclick: () => renderLesson(i) })));

const current = () => parseInt([...nav.children].find((b) => b.getAttribute('aria-current') === 'true')?.dataset.i ?? '-1', 10);
$('#prev').addEventListener('click', () => renderLesson(Math.max(-1, current() - 1)));
$('#next').addEventListener('click', () => renderLesson(Math.min(lessons.length - 1, current() + 1)));

const fromHash = parseInt((location.hash.match(/lesson-(\d+)/) || [])[1], 10);
renderLesson(Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= lessons.length ? fromHash - 1 : -1);
