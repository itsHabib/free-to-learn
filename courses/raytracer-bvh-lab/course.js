// course.js — renders the lessons and wires up every live control.
import * as RT from './raytracer-core.js';
import * as BVH from './bvh.js';
import { lessons } from './lessons.js';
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
const svg = (tag, attrs = {}) => {
  const n = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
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
const range = (label, min, max, step, value, oninput) => {
  const input = el('input', { type: 'range', min, max, step, value });
  const out = el('span', { text: value });
  input.addEventListener('input', () => { out.textContent = input.value; oninput(parseFloat(input.value)); });
  return { node: el('label', {}, [el('span', { html: `${label}: <b></b>` }), input]), input, out, set out(v) {}, label: label };
};
function sliderRow(label, min, max, step, value, oninput, show = (v) => v) {
  const input = el('input', { type: 'range', min, max, step, value });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => { val.textContent = show(parseFloat(input.value)); oninput(parseFloat(input.value)); });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}
function toggle(options, value, onchange) {
  const wrap = el('div', { class: 'toggle', role: 'group' });
  const buttons = options.map(([v, text]) => {
    const btn = el('button', { type: 'button', text, 'aria-pressed': String(v === value), onclick: () => { for (const o of buttons) o.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-pressed', 'true'); onchange(v); } });
    return btn;
  });
  buttons.forEach((b) => wrap.append(b));
  return wrap;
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
      el('span', { text: 'tMin, the smallest distance that counts as a hit' }),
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
      diagram.innerHTML = '';
      const cx = 260, cy = 120, R = 70;
      diagram.append(svg('circle', { cx, cy, r: R, fill: '#f3c7c1', stroke: '#800000', 'stroke-width': 2 }));
      const y = cy - offset * R;
      diagram.append(svg('line', { x1: 20, y1: y, x2: 380, y2: y, stroke: '#000080', 'stroke-width': 2, 'marker-end': 'url(#arrow)' }));
      diagram.append(svg('circle', { cx: 20, cy: y, r: 5, fill: '#000080' }));
      const r = RT.ray(RT.vec(-3, offset, 0), RT.vec(1, 0, 0));
      const q = RT.sphereQuadratic(r, sphere);
      if (q.disc >= 0) {
        for (const t of [q.t0, q.t1]) {
          const x = cx + (-3 + t) * R;
          diagram.append(svg('circle', { cx: x, cy: y, r: 6, fill: '#2d7a2d' }));
        }
      }
      const label = svg('text', { x: 20, y: 30, 'font-size': 18, fill: q.disc < 0 ? '#800000' : '#2d7a2d' });
      label.textContent = `b² − 4ac = ${fmt(q.disc, 2)}  →  ${q.disc < 0 ? 'miss' : q.disc === 0 ? 'graze' : 'hit'}`;
      diagram.append(label);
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
      diagram.innerHTML = '';
      const cx = 200, cy = 200;
      diagram.append(svg('path', { d: `M 60 ${cy} A 140 140 0 0 1 340 ${cy}`, fill: '#f3c7c1', stroke: '#800000', 'stroke-width': 2 }));
      diagram.append(svg('line', { x1: cx, y1: cy, x2: cx, y2: cy - 120, stroke: '#000', 'stroke-width': 3 }));
      const t1 = svg('text', { x: cx + 6, y: cy - 100, 'font-size': 16 }); t1.textContent = 'normal n'; diagram.append(t1);
      diagram.append(svg('line', { x1: cx, y1: cy, x2: cx + 120 * Math.sin(a), y2: cy - 120 * Math.cos(a), stroke: '#c58a00', 'stroke-width': 3 }));
      const t2 = svg('text', { x: cx + 120 * Math.sin(a) + 6, y: cy - 120 * Math.cos(a), 'font-size': 16, fill: '#8a5a00' }); t2.textContent = 'sun l'; diagram.append(t2);
      const t3 = svg('text', { x: 20, y: 30, 'font-size': 18 }); t3.textContent = `n · l = cos ${angle}° = ${nl.toFixed(2)}`; diagram.append(t3);
      const bar = svg('rect', { x: 20, y: 40, width: 200 * nl, height: 14, fill: '#000080' }); diagram.append(bar);
      const stats = BVH.newStats();
      paint(canvas, scene, cam, { shadows, stats });
      readout.innerHTML = `brightness on top of ball: <b class="big">${nl.toFixed(2)}</b>shadow rays: ${shadows ? 'on' : 'off'}`;
    };
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      sliderRow('Sun angle from the normal', 0, 180, 5, angle, (v) => { angle = v; draw(); }, (v) => v + '°'),
      el('span', { text: 'Shadow rays' }),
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
      diagram.innerHTML = '';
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
      const lab = (x, y, t, extra = {}) => { const n = svg('text', { x, y, 'font-size': 15, ...extra }); n.textContent = t; diagram.append(n); };
      lab(x0, y0 + 24, '0° head-on'); lab(x0 + w - 90, y0 + 24, '90° grazing'); lab(x0 - 40, y0 - h + 5, '100%'); lab(x0 - 30, y0 + 5, '0%');
      lab(x0 + 10, 28, `reflects ${(rr * 100).toFixed(1)}% at ${angle}°`, { 'font-size': 18 });
      const scene = RT.demoScene({ glass: true, ior });
      const { ms } = paint(canvas, scene, cam, { maxDepth: 5, fresnel });
      const sinT = Math.sin((60 * Math.PI) / 180) * ior;
      readout.innerHTML = `IOR = <b class="big">${ior.toFixed(2)}</b>r0 (head-on) = <b>${(RT.schlick(1, ior) * 100).toFixed(1)}%</b><br>Fresnel: ${fresnel ? 'on' : 'off (bend only)'}<br>render: ${ms.toFixed(0)} ms`;
    };
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      sliderRow('Index of refraction', 1.0, 2.4, 0.05, ior, (v) => { ior = v; draw(); }, (v) => v.toFixed(2)),
      sliderRow('Viewing angle from the normal', 0, 90, 1, angle, (v) => { angle = v; draw(); }, (v) => v + '°'),
      el('span', { text: 'Fresnel split' }),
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
      const rays = W * H + stats.shadowRays;
      readout.innerHTML = `triangles: <b class="big">${count}</b>triangle tests per ray: <b>${count}</b><br>total triangle tests: ${stats.triTests.toLocaleString()}<br>render: <b>${ms.toFixed(0)} ms</b>`;
    };
    const drawEdge = () => {
      diagram.innerHTML = '';
      diagram.append(svg('rect', { x: 150, y: 60, width: 160, height: 100, fill: '#e8ecf5', stroke: '#000080', 'stroke-width': 2 }));
      diagram.append(svg('line', { x1: 40, y1: 60, x2: 360, y2: 60, stroke: '#800000', 'stroke-width': 3 }));
      diagram.append(svg('circle', { cx: 150, cy: 60, r: 6, fill: '#800000' }));
      const t = svg('text', { x: 40, y: 40, 'font-size': 16 }); t.textContent = 'ray starts on the top face, dir = (1, 0, 0)'; diagram.append(t);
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
      el('span', { text: 'Slab comparison' }),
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
    let count = 200, split = 'sah', step = 0, rayAngle = 10;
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
      step = Math.min(step, bvh.steps.length);
      stepSlider.value = step;
    };
    const X = (x) => 200 + x * 60, Z = (z) => 200 + z * 60;
    const drawTree = () => {
      diagram.innerHTML = '';
      for (const tri of tris) {
        const b = BVH.triangleBox(tri);
        diagram.append(svg('rect', { x: X(b.min.x), y: Z(b.min.z), width: (b.max.x - b.min.x) * 60, height: (b.max.z - b.min.z) * 60, fill: '#c8d7ea', stroke: 'none' }));
      }
      const shown = bvh.steps.slice(0, step);
      const trace = [];
      const a = (rayAngle * Math.PI) / 180;
      const r = RT.ray(RT.vec(-3.3, 1, 3.3), RT.normalize(RT.vec(Math.cos(a + Math.PI / 4) , 0, -Math.sin(a + Math.PI / 4))));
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
        ? `step ${step} / ${bvh.steps.length}: node ${last.id}, depth ${last.depth}, ${last.count} triangles<br>${last.leaf ? '<b>leaf</b>' : `split <b>${'xyz'[last.axis]}</b> at ${last.pos.toFixed(2)}${last.cost != null ? `, SAH cost ${last.cost.toFixed(1)}` : ''}`}`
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
    stepSlider.addEventListener('input', () => { step = parseInt(stepSlider.value, 10); drawTree(); });
    const stepLabel = el('label', {}, [el('span', { text: 'Build step (drag to watch boxes split)' }), stepSlider]);
    const angleRow = sliderRow('Ray direction', -45, 45, 1, rayAngle, (v) => { rayAngle = v; drawTree(); }, (v) => v + '°');
    const angleInput = angleRow.querySelector('input');
    const angleVal = angleRow.querySelector('b');
    root.append(stageHost, el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      el('span', { text: 'Split rule' }),
      toggle([['sah', 'SAH'], ['midpoint', 'Midpoint']], 'sah', (v) => { split = v; rebuild(); drawTree(); drawRender(); }),
      sliderRow('Triangle count', 20, 1000, 20, count, (v) => { count = v; rebuild(); drawTree(); drawRender(); }),
      stepLabel,
      el('button', { type: 'button', class: 'classic-button', text: 'Build all', onclick: () => { step = bvh.steps.length; stepSlider.value = step; drawTree(); } }),
      buildOut,
      angleRow,
      readout,
      el('span', { html: 'Blue outline: inner node. Green: leaf. <b class="bvh-hit-box">Orange</b>: box the ray entered. Dashed grey: box the ray skipped, with everything inside it.' }),
    ])]));
    root.append(canvas, renderOut);
    rebuild(); step = bvh.steps.length; stepSlider.value = step; drawTree(); drawRender();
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
      el('span', { text: 'Samples per pixel' }),
      toggle([[1, '1'], [4, '4'], [16, '16']], 1, (v) => { samples = v; draw(); }),
      el('span', { text: 'Where the samples land' }),
      toggle([['center', 'pixel centre'], ['random', 'random'], ['stratified', 'stratified']], 'center', (v) => { sampling = v; draw(); }),
      readout,
    ])]));
    draw();
  },
};

// ---------- lesson page ----------
function choiceBlock(spec, kind) {
  const name = `${kind}-${Math.random().toString(36).slice(2)}`;
  const choices = el('div', { class: 'choices' });
  spec.options.forEach((text, i) => choices.append(el('label', {}, [el('input', { type: 'radio', name, value: i }), document.createTextNode(text)])));
  const verdict = el('div', { class: 'verdict', hidden: '' });
  const btn = el('button', { type: 'button', class: 'classic-button', text: kind === 'predict' ? 'Lock in my prediction' : 'Check', onclick: () => {
    const picked = choices.querySelector('input:checked');
    if (!picked) { verdict.hidden = false; verdict.className = 'verdict'; verdict.textContent = 'Pick one first.'; return; }
    const right = parseInt(picked.value, 10) === spec.answer;
    verdict.hidden = false;
    verdict.className = 'verdict ' + (right ? 'right' : 'wrong');
    verdict.innerHTML = (right ? 'Right. ' : `Not quite. The answer is "${spec.options[spec.answer]}". `) + (spec.reveal || spec.explain);
    if (kind === 'predict') btn.closest('.predict').nextElementSibling.hidden = false;
  } });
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
      ? `Traversal: <b>BVH Hierarchy</b> · ray ${rayAngle}° · <b>${triTests}</b> triangle checks (sibling box pruned)`
      : `Traversal: <b>Brute Force</b> · ray ${rayAngle}° · <b>2,048</b> triangle checks across all boxes`;
  };
  box.append(
    el('h3', { text: 'Interactive 3D BVH & Ray Stage' }),
    stageHost,
    el('div', { class: 'controls' }, [
      el('span', { text: 'Traversal mode' }),
      toggle([['bvh', 'BVH Hierarchy (Prune)'], ['brute', 'Brute Force']], mode, (v) => { mode = v; sync(); }),
      angleRow,
      readout,
    ])
  );
  parent.append(box);
  sync();
}

function renderLesson(i) {
  for (const s of activeStages) s.destroy();
  activeStages = [];
  const L = lessons[i];
  const art = $('#lesson');
  art.innerHTML = '';
  art.append(el('p', { class: 'lesson-eyebrow', text: `Lesson ${L.id} of ${lessons.length}` }));
  art.append(el('h2', { text: L.title }));
  const hook = el('div', { class: 'hook' });
  L.hook.forEach((p) => hook.append(el('p', { html: p })));
  art.append(hook);
  if (L.id === 1) mountHeroStage(art);
  art.append(el('h3', { text: 'Predict first' }));
  art.append(choiceBlock(L.predict, 'predict'));
  const reveal = el('div', { hidden: '' });
  reveal.append(el('h3', { text: 'See it' }));
  const lab = el('div', { class: 'lab' });
  interactives[L.interactive](lab);
  reveal.append(lab);
  reveal.append(el('p', { class: 'flip', html: L.flip }));
  reveal.append(el('h3', { text: 'The lines that matter' }));
  reveal.append(el('pre', {}, [el('code', { text: L.code.join('\n') })]));
  reveal.append(el('h3', { text: 'Transfer check' }));
  reveal.append(choiceBlock(L.transfer, 'transfer'));
  art.append(reveal);
  for (const b of $('#lesson-nav').children) b.setAttribute('aria-current', String(parseInt(b.dataset.i, 10) === i));
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === lessons.length - 1;
  $('#pager-label').textContent = `${i + 1} / ${lessons.length}`;
  location.hash = `lesson-${L.id}`;
  window.scrollTo({ top: art.offsetTop - 12, behavior: 'instant' });
}

const nav = $('#lesson-nav');
lessons.forEach((L, i) => nav.append(el('button', { type: 'button', 'data-i': i, text: `${L.id}. ${L.title}`, onclick: () => renderLesson(i) })));
$('#prev').addEventListener('click', () => renderLesson(current() - 1));
$('#next').addEventListener('click', () => renderLesson(current() + 1));
const current = () => [...nav.children].findIndex((b) => b.getAttribute('aria-current') === 'true');
const fromHash = parseInt((location.hash.match(/lesson-(\d+)/) || [])[1], 10);
renderLesson(Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= lessons.length ? fromHash - 1 : 0);
