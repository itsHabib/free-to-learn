#!/usr/bin/env node
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as RT from '../raytracer-core.js';
import * as BVH from '../bvh.js';

const here = dirname(fileURLToPath(import.meta.url));
const figuresDir = join(here, '..', 'lessons', 'figures');
const checkOnly = process.argv.includes('--check');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function wrapSvg(width, height, desc, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(desc)}">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect width="${width}" height="${height}" fill="#FAF8F4"/>`,
    ...body.map((l) => '  ' + l),
    `</svg>`,
    '',
  ].join('\n');
}

function buildAll() {
  const out = {};

  // 01: Shadow acne self-hits
  {
    const scene = RT.demoScene();
    const cam = RT.makeCamera({ position: RT.vec(0, 0.9, 2.2), lookAt: RT.vec(0, 0.7, 0), fov: 40 });
    const s0 = BVH.newStats(), s1 = BVH.newStats();
    RT.render(scene, cam, 64, 48, { precision: 'f32', tMin: 0, stats: s0 });
    RT.render(scene, cam, 64, 48, { precision: 'f32', tMin: 1e-4, stats: s1 });
    out['01-self-hit.svg'] = wrapSvg(400, 220, 'Shadow ray starting on a 32-bit rounded surface hit point: tMin at 0 causes self-hits; tMin at 1e-4 clears them.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Self-hit speckle floor (tMin)</text>`,
      `<rect x="16" y="46" width="176" height="154" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="28" y="70" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#800000">tMin = 0</text>`,
      `<path d="M 32 140 Q 104 92 176 140" fill="none" stroke="#000080" stroke-width="2"/>`,
      `<circle cx="104" cy="119" r="5" fill="#800000"/>`,
      `<line x1="104" y1="119" x2="104" y2="82" stroke="#800000" stroke-width="2"/>`,
      `<text x="28" y="168" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">selfHits: ${s0.selfHits}</text>`,
      `<text x="28" y="188" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Speckles on lit top</text>`,
      `<rect x="208" y="46" width="176" height="154" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="220" y="70" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#2d7a2d">tMin = 1e-4</text>`,
      `<path d="M 224 140 Q 296 92 368 140" fill="none" stroke="#000080" stroke-width="2"/>`,
      `<circle cx="296" cy="116" r="5" fill="#2d7a2d"/>`,
      `<line x1="296" y1="112" x2="296" y2="82" stroke="#2d7a2d" stroke-width="2"/>`,
      `<text x="220" y="168" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">selfHits: ${s1.selfHits}</text>`,
      `<text x="220" y="188" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Clean sunlit surface</text>`,
    ]);
  }

  // 02: Sphere discriminant
  {
    const s = RT.sphere(RT.vec(0, 0, 0), 1, RT.material());
    const qHit = RT.sphereQuadratic(RT.ray(RT.vec(-3, 0, 0), RT.vec(1, 0, 0)), s);
    const qGraze = RT.sphereQuadratic(RT.ray(RT.vec(-3, 1, 0), RT.vec(1, 0, 0)), s);
    const qMiss = RT.sphereQuadratic(RT.ray(RT.vec(-3, 1.5, 0), RT.vec(1, 0, 0)), s);
    out['02-discriminant.svg'] = wrapSvg(400, 220, 'Three rays passing a unit sphere: miss below 0, graze at 0, hit above 0.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Quadratic discriminant b² − 4ac</text>`,
      `<circle cx="145" cy="128" r="56" fill="#f0ece3" stroke="#000080" stroke-width="2"/>`,
      `<line x1="20" y1="54" x2="245" y2="54" stroke="#800000" stroke-width="2"/>`,
      `<text x="255" y="59" font-family="Menlo,monospace" font-size="13" fill="#800000">miss: disc=${qMiss.disc.toFixed(1)}</text>`,
      `<line x1="20" y1="72" x2="245" y2="72" stroke="#c58a00" stroke-width="2"/>`,
      `<circle cx="145" cy="72" r="4" fill="#c58a00"/>`,
      `<text x="255" y="77" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">graze: disc=${qGraze.disc.toFixed(1)}</text>`,
      `<line x1="20" y1="128" x2="245" y2="128" stroke="#2d7a2d" stroke-width="2"/>`,
      `<circle cx="89" cy="128" r="4" fill="#2d7a2d"/>`,
      `<circle cx="201" cy="128" r="4" fill="#2d7a2d"/>`,
      `<text x="255" y="133" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">hit: disc=${qHit.disc.toFixed(1)}</text>`,
      `<text x="16" y="205" font-family="Tahoma,sans-serif" font-size="13" fill="#555">t0 = ${qHit.t0.toFixed(1)} (entry), t1 = ${qHit.t1.toFixed(1)} (exit)</text>`,
    ]);
  }

  // 03: Lambert cosine & shadow ray
  {
    const b0 = RT.lambert(RT.vec(0, 1, 0), RT.vec(0, 1, 0));
    const b60 = RT.lambert(RT.vec(0, 1, 0), RT.vec(Math.sin(Math.PI / 3), Math.cos(Math.PI / 3), 0));
    out['03-lambert-shadow.svg'] = wrapSvg(400, 210, 'Lambert cosine shading: max(0, dot(n, sun)) equals 1.0 at 0 degrees and 0.50 at 60 degrees.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Cosine law and shadow rays</text>`,
      `<line x1="30" y1="168" x2="370" y2="168" stroke="#1b1b1b" stroke-width="2"/>`,
      `<circle cx="110" cy="168" r="4" fill="#000080"/>`,
      `<line x1="110" y1="168" x2="110" y2="86" stroke="#000080" stroke-width="2"/>`,
      `<text x="118" y="96" font-family="Tahoma,sans-serif" font-size="13" fill="#000080">normal (n)</text>`,
      `<line x1="110" y1="168" x2="178" y2="128" stroke="#c58a00" stroke-width="2.5"/>`,
      `<text x="184" y="128" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">60 deg: cos=${b60.toFixed(2)}</text>`,
      `<text x="184" y="150" font-family="Menlo,monospace" font-size="13" fill="#555">0 deg: cos=${b0.toFixed(2)}</text>`,
      `<text x="16" y="194" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Blocked shadow ray sets direct brightness to 0.</text>`,
    ]);
  }

  // 04: Mirror bounce maxDepth
  {
    const refVec = RT.reflect(RT.vec(1, -1, 0), RT.vec(0, 1, 0));
    out['04-mirror-depth.svg'] = wrapSvg(400, 210, 'Mirror ray reflection stops when bounce depth reaches maxDepth.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Mirror bounce limit (maxDepth)</text>`,
      `<rect x="105" y="148" width="190" height="10" fill="#000080"/>`,
      `<line x1="50" y1="74" x2="200" y2="148" stroke="#800000" stroke-width="2"/>`,
      `<line x1="200" y1="148" x2="200" y2="82" stroke="#555" stroke-dasharray="4 3" stroke-width="1.5"/>`,
      `<line x1="200" y1="148" x2="350" y2="74" stroke="#2d7a2d" stroke-width="2"/>`,
      `<text x="48" y="64" font-family="Tahoma,sans-serif" font-size="13" fill="#800000">incoming d</text>`,
      `<text x="208" y="88" font-family="Tahoma,sans-serif" font-size="13" fill="#555">normal n</text>`,
      `<text x="275" y="64" font-family="Tahoma,sans-serif" font-size="13" fill="#2d7a2d">reflected (${refVec.x}, ${refVec.y})</text>`,
      `<text x="16" y="190" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">depth &lt; maxDepth ? bounce : fallback</text>`,
    ]);
  }

  // 05: Schlick Fresnel & Snell refraction
  {
    const r0 = RT.schlick(1, 1.5);
    const r80 = RT.schlick(Math.cos((80 * Math.PI) / 180), 1.5);
    out['05-fresnel-refract.svg'] = wrapSvg(400, 210, 'Schlick reflectance for IOR 1.5 rises from 0.04 head-on to near 1.0 at grazing angles.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Snell refraction &amp; Schlick curve (IOR 1.5)</text>`,
      `<line x1="48" y1="168" x2="368" y2="168" stroke="#1b1b1b" stroke-width="1.5"/>`,
      `<line x1="48" y1="54" x2="48" y2="168" stroke="#1b1b1b" stroke-width="1.5"/>`,
      `<path d="M 48 163 Q 240 158 360 56" fill="none" stroke="#000080" stroke-width="3"/>`,
      `<circle cx="48" cy="163" r="4" fill="#800000"/>`,
      `<text x="58" y="156" font-family="Menlo,monospace" font-size="13" fill="#800000">0 deg: ${(r0 * 100).toFixed(0)}%</text>`,
      `<circle cx="330" cy="78" r="4" fill="#800000"/>`,
      `<text x="215" y="76" font-family="Menlo,monospace" font-size="13" fill="#800000">80 deg: ${(r80 * 100).toFixed(0)}%</text>`,
      `<text x="16" y="194" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Total internal reflection returns null when sin²T &gt; 1.</text>`,
    ]);
  }

  // 06: AABB slab NaN guard
  {
    const box = { min: RT.vec(0, 0, 0), max: RT.vec(2, 2, 2) };
    const edgeRay = RT.ray(RT.vec(-1, 0, 1), RT.vec(1, 0, 0));
    const safe = BVH.intersectAABB(edgeRay, BVH.invDirOf(edgeRay.dir), box, 0, Infinity, false);
    const naive = BVH.intersectAABB(edgeRay, BVH.invDirOf(edgeRay.dir), box, 0, Infinity, true);
    out['06-aabb-nan.svg'] = wrapSvg(400, 210, 'Ray sliding along box zero face: naive min/max drops to null on NaN, guarded slab keeps hit span.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">AABB slab test on y = 0 face (0 * Inf = NaN)</text>`,
      `<rect x="130" y="68" width="110" height="80" fill="#eef3fb" stroke="#000080" stroke-width="2"/>`,
      `<line x1="28" y1="148" x2="290" y2="148" stroke="#800000" stroke-width="2.5"/>`,
      `<circle cx="28" cy="148" r="4" fill="#800000"/>`,
      `<text x="24" y="60" font-family="Menlo,monospace" font-size="13" fill="#800000">naive Math.max/min: ${String(naive)}</text>`,
      `<text x="24" y="176" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">guarded if (tNear &gt; t0): t0=${safe.t0}, t1=${safe.t1}</text>`,
    ]);
  }

  // 07: BVH vs brute force
  {
    const tris = BVH.randomTriangles(1000, 11, 3, 0.25);
    const bvh = BVH.buildBVH(tris, { split: 'sah' });
    const r = RT.ray(RT.vec(-3, 1, 3), RT.normalize(RT.vec(1, 0, -1)));
    const sb = BVH.newStats(), sr = BVH.newStats();
    BVH.intersectBVH(bvh, r, 1e-4, Infinity, sb);
    BVH.intersectBrute(tris, r, 1e-4, Infinity, sr);
    out['07-bvh-tree.svg'] = wrapSvg(400, 210, 'Comparing 1,000 brute-force triangle tests against SAH BVH box and triangle tests for one ray.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">BVH pruning on 1,000 triangles (SAH)</text>`,
      `<text x="16" y="70" font-family="Tahoma,sans-serif" font-size="14" fill="#1b1b1b">Brute force</text>`,
      `<rect x="120" y="54" width="250" height="22" fill="#800000"/>`,
      `<text x="128" y="70" font-family="Menlo,monospace" font-size="13" fill="#fff">${sr.triTests} tri tests</text>`,
      `<text x="16" y="116" font-family="Tahoma,sans-serif" font-size="14" fill="#1b1b1b">SAH BVH</text>`,
      `<rect x="120" y="100" width="${Math.max(18, Math.round((sb.boxTests / sr.triTests) * 250))}" height="22" fill="#2d7a2d"/>`,
      `<text x="148" y="116" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">${sb.boxTests} boxes + ${sb.triTests} tris</text>`,
      `<text x="16" y="168" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Both methods return the exact same closest hit.</text>`,
    ]);
  }

  // 08: Stratified vs random error
  {
    const scene = RT.demoScene({ specular: 0.5 });
    const cam = RT.makeCamera({ position: RT.vec(0, 0.9, 2.2), lookAt: RT.vec(0, 0.7, 0), fov: 40 });
    const ref = RT.render(scene, cam, 32, 24, { samples: 64, sampling: 'stratified', seed: 99 });
    const eRnd = RT.imageDiff(RT.render(scene, cam, 32, 24, { samples: 16, sampling: 'random', seed: 1 }), ref);
    const eStr = RT.imageDiff(RT.render(scene, cam, 32, 24, { samples: 16, sampling: 'stratified', seed: 1 }), ref);
    out['08-antialiasing.svg'] = wrapSvg(400, 210, 'Stratified sub-pixel sampling lowers mean error versus unstratified random sampling at 16 samples.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Sub-pixel sampling at 16 samples/px</text>`,
      `<rect x="30" y="56" width="76" height="76" fill="#fff" stroke="#000080" stroke-width="2"/>`,
      `<line x1="68" y1="56" x2="68" y2="132" stroke="#d9d4c7"/><line x1="30" y1="94" x2="106" y2="94" stroke="#d9d4c7"/>`,
      `<circle cx="49" cy="75" r="4" fill="#2d7a2d"/><circle cx="87" cy="75" r="4" fill="#2d7a2d"/>`,
      `<circle cx="49" cy="113" r="4" fill="#2d7a2d"/><circle cx="87" cy="113" r="4" fill="#2d7a2d"/>`,
      `<text x="128" y="84" font-family="Menlo,monospace" font-size="13" fill="#800000">random error:     ${eRnd.toFixed(5)}</text>`,
      `<text x="128" y="114" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">stratified error: ${eStr.toFixed(5)}</text>`,
      `<text x="16" y="176" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Grid stratification spreads rays evenly inside every pixel.</text>`,
    ]);
  }

  return out;
}

mkdirSync(figuresDir, { recursive: true });
const figures = buildAll();
let mismatch = 0;
for (const [name, svg] of Object.entries(figures)) {
  const path = join(figuresDir, name);
  if (checkOnly) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== svg) {
      console.error(`Mismatch: ${name}`);
      mismatch++;
    }
  } else {
    writeFileSync(path, svg, 'utf8');
  }
}
if (checkOnly && mismatch > 0) process.exit(1);
console.log(checkOnly ? `All ${Object.keys(figures).length} figures match.` : `Wrote ${Object.keys(figures).length} figures.`);
