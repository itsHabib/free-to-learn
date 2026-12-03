// raytracer-core.js — a small, readable raytracer.
// Pure functions, no DOM. Used by the course page (browser) and the tests (Node).

// ---------- vectors ----------
export const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });
export const add = (a, b) => vec(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a, b) => vec(a.x - b.x, a.y - b.y, a.z - b.z);
export const scale = (a, s) => vec(a.x * s, a.y * s, a.z * s);
export const mulv = (a, b) => vec(a.x * b.x, a.y * b.y, a.z * b.z);
export const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a, b) => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const length = (a) => Math.sqrt(dot(a, a));
export const normalize = (a) => { const l = length(a); return l === 0 ? vec(0, 0, 0) : scale(a, 1 / l); };
export const neg = (a) => vec(-a.x, -a.y, -a.z);
// Round every component to a 32-bit float, the way a GPU shader stores it.
export const f32 = (a) => vec(Math.fround(a.x), Math.fround(a.y), Math.fround(a.z));

// ---------- rays and spheres ----------
export const ray = (origin, dir) => ({ origin, dir });
export const pointAt = (r, t) => add(r.origin, scale(r.dir, t));

// Solve |o + t d - c|^2 = r^2  ->  a t^2 + b t + c = 0.
// Returns the discriminant and both roots so a lesson can show them.
export function sphereQuadratic(r, s) {
  const oc = sub(r.origin, s.center);
  const a = dot(r.dir, r.dir);
  const b = 2 * dot(oc, r.dir);
  const c = dot(oc, oc) - s.radius * s.radius;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return { a, b, c, disc, t0: NaN, t1: NaN };
  const sq = Math.sqrt(disc);
  return { a, b, c, disc, t0: (-b - sq) / (2 * a), t1: (-b + sq) / (2 * a) };
}

// Nearest root inside (tMin, tMax], or null for a miss.
export function intersectSphere(r, s, tMin = 1e-4, tMax = Infinity) {
  const q = sphereQuadratic(r, s);
  if (q.disc < 0) return null;
  for (const t of [q.t0, q.t1]) {
    if (t > tMin && t < tMax) return t;
  }
  return null;
}

export const sphereNormal = (s, p) => normalize(sub(p, s.center));

// ---------- triangles ----------
export const triangle = (a, b, c, material) => ({ a, b, c, material });

// Moller-Trumbore ray/triangle test. Returns t or null.
export function intersectTriangle(r, tri, tMin = 1e-4, tMax = Infinity) {
  const e1 = sub(tri.b, tri.a), e2 = sub(tri.c, tri.a);
  const p = cross(r.dir, e2);
  const det = dot(e1, p);
  if (Math.abs(det) < 1e-12) return null;
  const inv = 1 / det;
  const s = sub(r.origin, tri.a);
  const u = dot(s, p) * inv;
  if (u < 0 || u > 1) return null;
  const q = cross(s, e1);
  const v = dot(r.dir, q) * inv;
  if (v < 0 || u + v > 1) return null;
  const t = dot(e2, q) * inv;
  return t > tMin && t < tMax ? t : null;
}

export const triangleNormal = (tri) => normalize(cross(sub(tri.b, tri.a), sub(tri.c, tri.a)));

// ---------- optics ----------
// Mirror bounce: v goes in, the reflected direction comes out.
export const reflect = (v, n) => sub(v, scale(n, 2 * dot(v, n)));

// Snell's law. eta = n_from / n_to. Returns null on total internal reflection.
export function refract(v, n, eta) {
  const cosI = -dot(v, n);
  const sin2T = eta * eta * (1 - cosI * cosI);
  if (sin2T > 1) return null;
  const cosT = Math.sqrt(1 - sin2T);
  return add(scale(v, eta), scale(n, eta * cosI - cosT));
}

// Schlick's approximation of how much light a glass surface reflects.
export function schlick(cosTheta, ior) {
  let r0 = (1 - ior) / (1 + ior);
  r0 = r0 * r0;
  return r0 + (1 - r0) * Math.pow(1 - cosTheta, 5);
}

// ---------- shading ----------
// Lambert: brightness = max(0, n . l). Light behind the surface gives 0.
export const lambert = (n, l) => Math.max(0, dot(n, l));

// Blinn-Phong highlight: (n . h)^shininess where h is halfway between view and light.
export function blinnPhong(n, l, v, shininess) {
  const h = normalize(add(l, v));
  return Math.pow(Math.max(0, dot(n, h)), shininess);
}

// ---------- scene ----------
export const sphere = (center, radius, material) => ({ center, radius, material });
export const material = (opts = {}) => ({
  color: vec(0.8, 0.8, 0.8), kind: 'diffuse', ior: 1.5, specular: 0, shininess: 64, ...opts,
});

export function defaultOptions(opts = {}) {
  return {
    tMin: 1e-4,          // where a ray is allowed to start counting hits
    maxDepth: 4,         // mirror/glass bounce limit
    shadows: true,
    specular: true,
    precision: 'f64',    // 'f32' rounds hit points to 32-bit floats
    samples: 1,          // samples per pixel
    sampling: 'center',  // 'center' | 'random' | 'stratified'
    seed: 1,
    accel: null,         // optional BVH for triangles: { hit(ray,tMin,tMax) }
    stats: null,         // optional counter object
    ...opts,
  };
}

// Closest hit of a ray against every object in the scene (brute force).
export function hitScene(scene, r, tMin, tMax, o) {
  let best = null;
  for (const s of scene.spheres || []) {
    const t = intersectSphere(r, s, tMin, tMax);
    if (o && o.stats) o.stats.sphereTests++;
    if (t !== null && (best === null || t < best.t)) {
      const p = o && o.precision === 'f32' ? f32(pointAt(r, t)) : pointAt(r, t);
      best = { t, p, n: sphereNormal(s, p), material: s.material, object: s };
    }
  }
  if (o && o.accel) {
    const h = o.accel.hit(r, tMin, best ? best.t : tMax, o.stats);
    if (h) best = h;
  } else {
    for (const tri of scene.triangles || []) {
      const t = intersectTriangle(r, tri, tMin, tMax);
      if (o && o.stats) o.stats.triTests++;
      if (t !== null && (best === null || t < best.t)) {
        const p = pointAt(r, t);
        best = { t, p, n: triangleNormal(tri), material: tri.material, object: tri };
      }
    }
  }
  return best;
}

// Is the point lit by the sun? Fires a shadow ray toward the light.
export function litBySun(scene, p, o) {
  if (!o.shadows) return true;
  const shadowRay = ray(p, scene.light.dir);
  const h = hitScene(scene, shadowRay, o.tMin, Infinity, o);
  if (o.stats) o.stats.shadowRays++;
  if (h && o.stats && h.t < 1e-3) o.stats.selfHits++;
  return h === null;
}

export function skyColor(scene, dir) {
  const t = 0.5 * (dir.y + 1);
  const a = scene.sky?.bottom || vec(1, 1, 1), b = scene.sky?.top || vec(0.6, 0.75, 1);
  return add(scale(a, 1 - t), scale(b, t));
}

export function shade(scene, r, o, depth = 0) {
  const hit = hitScene(scene, r, o.tMin, Infinity, o);
  if (!hit) return skyColor(scene, r.dir);
  const m = hit.material;
  let n = hit.n;
  const outside = dot(r.dir, n) < 0;
  if (!outside) n = neg(n);

  if (m.kind === 'mirror' && depth < o.maxDepth) {
    const bounced = ray(hit.p, reflect(r.dir, n));
    return mulv(m.color, shade(scene, bounced, o, depth + 1));
  }
  if (m.kind === 'glass' && depth < o.maxDepth) {
    const eta = outside ? 1 / m.ior : m.ior;
    const cosI = Math.min(1, -dot(r.dir, n));
    const refracted = refract(r.dir, n, eta);
    const kr = refracted === null ? 1 : (o.fresnel === false ? 0 : schlick(cosI, m.ior));
    let col = vec(0, 0, 0);
    if (kr > 0) col = add(col, scale(shade(scene, ray(hit.p, reflect(r.dir, n)), o, depth + 1), kr));
    if (kr < 1) col = add(col, scale(shade(scene, ray(hit.p, refracted), o, depth + 1), 1 - kr));
    return mulv(m.color, col);
  }

  // Diffuse (and a highlight on top)
  const l = scene.light.dir;
  const lit = litBySun(scene, hit.p, o) ? 1 : 0;
  const diffuse = lambert(n, l) * lit;
  const ambient = scene.ambient ?? 0.08;
  let c = scale(m.color, ambient + diffuse * (scene.light.intensity ?? 1));
  if (o.specular && m.specular > 0 && lit) {
    const spec = blinnPhong(n, l, neg(r.dir), m.shininess) * m.specular;
    c = add(c, vec(spec, spec, spec));
  }
  return c;
}

// ---------- camera and sampling ----------
export function makeCamera(opts = {}) {
  const pos = opts.position || vec(0, 1, 5);
  const look = opts.lookAt || vec(0, 0.5, 0);
  const fov = opts.fov || 50;
  const forward = normalize(sub(look, pos));
  const right = normalize(cross(forward, vec(0, 1, 0)));
  const up = cross(right, forward);
  const scaleY = Math.tan((fov * Math.PI) / 360);
  return { pos, forward, right, up, scaleY };
}

// Pixel (px, py) with sub-pixel offsets (sx, sy) in [0,1) -> a ray.
export function cameraRay(cam, px, py, w, h, sx = 0.5, sy = 0.5) {
  const aspect = w / h;
  const u = ((px + sx) / w) * 2 - 1;
  const v = 1 - ((py + sy) / h) * 2;
  const dir = normalize(add(add(cam.forward, scale(cam.right, u * cam.scaleY * aspect)), scale(cam.up, v * cam.scaleY)));
  return ray(cam.pos, dir);
}

// Tiny deterministic random generator so every render repeats exactly.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sub-pixel sample positions for one pixel.
export function sampleOffsets(mode, samples, rnd) {
  if (mode === 'center' || samples === 1) return [[0.5, 0.5]];
  if (mode === 'random') return Array.from({ length: samples }, () => [rnd(), rnd()]);
  // stratified: split the pixel into a grid and jitter inside each cell
  const n = Math.max(1, Math.round(Math.sqrt(samples)));
  const out = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out.push([(i + rnd()) / n, (j + rnd()) / n]);
  return out;
}

export function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

// Render to a Float32Array of linear RGB (3 floats per pixel).
export function render(scene, cam, w, h, opts = {}) {
  const o = defaultOptions(opts);
  const rnd = mulberry32(o.seed);
  const out = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const offs = sampleOffsets(o.sampling, o.samples, rnd);
      let acc = vec(0, 0, 0);
      for (const [sx, sy] of offs) acc = add(acc, shade(scene, cameraRay(cam, x, y, w, h, sx, sy), o));
      acc = scale(acc, 1 / offs.length);
      const i = (y * w + x) * 3;
      out[i] = acc.x; out[i + 1] = acc.y; out[i + 2] = acc.z;
    }
  }
  return out;
}

// Convert linear floats into 8-bit RGBA for a canvas (simple gamma 2).
export function toRGBA(floats, w, h) {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, j = 0; i < floats.length; i += 3, j += 4) {
    px[j] = 255 * Math.sqrt(clamp01(floats[i]));
    px[j + 1] = 255 * Math.sqrt(clamp01(floats[i + 1]));
    px[j + 2] = 255 * Math.sqrt(clamp01(floats[i + 2]));
    px[j + 3] = 255;
  }
  return px;
}

// Mean absolute difference between two renders (for convergence checks).
export function imageDiff(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}

// ---------- a stock scene the lessons share ----------
export function demoScene(opts = {}) {
  const sun = normalize(vec(-0.4, 1, 0.6));
  return {
    light: { dir: sun, intensity: 1 },
    ambient: 0.08,
    sky: { bottom: vec(1, 1, 1), top: vec(0.55, 0.7, 1) },
    spheres: [
      sphere(vec(0, 0.6, 0), 0.6, material({ color: vec(0.9, 0.35, 0.3), specular: opts.specular ?? 0, shininess: 64 })),
      sphere(vec(0, -1000, 0), 1000, material({ color: vec(0.7, 0.72, 0.6) })),
      ...(opts.mirror ? [sphere(vec(-1.4, 0.5, -0.4), 0.5, material({ color: vec(0.9, 0.9, 0.95), kind: 'mirror' }))] : []),
      ...(opts.glass ? [sphere(vec(1.3, 0.5, 0.3), 0.5, material({ color: vec(1, 1, 1), kind: 'glass', ior: opts.ior ?? 1.5 }))] : []),
    ],
    triangles: opts.triangles || [],
  };
}
