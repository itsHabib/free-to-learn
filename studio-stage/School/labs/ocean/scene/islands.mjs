import * as T from './vendor/three.module.js';
import { azimuth } from './waves.mjs';
import { atmosphere } from './sea-light.mjs';

// One mesh per island so the renderer can cull those behind the viewer.
// A fixed seed keeps the trees and coastline identical on every replay.
export function createCove(uniforms) {
  let seed = 12721;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const positions = [],
    colors = [];
  const tau = Math.PI * 2;
  const tint = (color, k) => color.map((v) => Math.min(1, v * k));
  const offset = ([x, y, z], a, h, r) => [x + r * Math.cos(a), y + h, z + r * Math.sin(a)];
  const point = (theta, distance) => [distance * Math.sin(theta), 0, -distance * Math.cos(theta)];
  function tri(a, b, c, base) {
    positions.push(...a, ...b, ...c);
    colors.push(...base, ...base, ...base);
  }
  function quad(a, b, c, d, base) {
    tri(a, b, c, base);
    tri(c, d, a, base);
  }

  function ridge(distance, low, variation, shift, hue) {
    const segments = 542;
    const rings = [];
    for (let i = 0; i <= segments; i++) {
      const t = (tau * i) / segments;
      // Leave a low saddle under the path of the sun.
      const saddle = Math.min(1, Math.abs(t - azimuth) * 5);
      const peaks = 0.48 + 0.2 * Math.sin(t * 5 + shift) + 0.16 * Math.sin(t * 11 - 1.8 * shift);
      const ridges =
        0.12 * Math.cos(t * 17 + shift) + 0.062 * Math.sin(49 * t + shift) + 0.09 * random();
      const h = Math.max(0, low + variation * (peaks + ridges) * (0.17 + 0.83 * saddle));
      const p = point(t, distance * (0.96 + 0.02 * Math.sin(39 * t + shift) + 0.02 * random()));
      const q = point(t, distance);
      p[1] = h;
      q[1] = -0.7;
      rings.push([p, q]);
    }
    rings[segments] = rings[0];
    for (let i = 0; i < segments; i++) {
      const [a, b] = rings[i],
        [c, d] = rings[i + 1];
      quad(a, b, d, c, hue);
    }
  }

  // Broken shelves of volcanic rock or tight overlapping foliage.
  function outcrop([x, y, z], rx, h, rz, hue, bush = false) {
    const sides = bush ? 6 : 8;
    const angle = random() * tau;
    const tilt = (random() - 0.5) * 0.6;
    const radii = Array.from({ length: sides }, () => 0.82 + random() * 0.38);
    const top = [x + rx * tilt, y + h, z + rz * tilt * 0.3];
    let row;
    for (const [level, radius] of [
      [-0.35, 0.9],
      [0.31, 1],
      [0.82, bush ? 0.61 : 0.72],
    ]) {
      const next = radii.map((r, i) => {
        const a = angle + (tau * i) / sides + (random() - 0.5) * 0.38,
          size = r * radius * (0.91 + 0.18 * random());
        return [
          x + rx * (tilt * level + size * Math.cos(a)),
          y + h * (level + 0.24 * (random() - 0.5)),
          z + rz * size * Math.sin(a),
        ];
      });
      if (row) {
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides;
          quad(
            row[i],
            next[i],
            next[j],
            row[j],
            tint(hue, (0.72 + 0.32 * level) * (0.88 + 0.2 * random())),
          );
        }
      }
      row = next;
    }
    for (let i = 0; i < sides; i++)
      tri(row[i], top, row[(i + 1) % sides], tint(hue, 0.98 + 0.2 * random()));
  }

  function palm(pos, h, lean) {
    const wood = [0.33, 0.237, 0.186];
    let stem = pos;
    for (let i = 0; i < 5; i++) {
      const t = (i + 1) / 5;
      const top = offset(pos, lean, h * t, 0.39 * h * t * (1.58 - 0.61 * t));
      const r = (0.024 - 0.008 * t) * h;
      for (let j = 0; j < 4; j++) {
        const a = (j * tau) / 4,
          b = ((j + 1) * tau) / 4;
        quad(
          offset(stem, a, 0, r * 1.2),
          offset(top, a, 0, r),
          offset(top, b, 0, r),
          offset(stem, b, 0, r * 1.2),
          wood,
        );
      }
      stem = top;
    }
    const count = 11;
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count + 0.34 * random(),
        length = h * (0.34 + 0.31 * random());
      const rise = 0.22 + 0.73 * random(),
        fall = 0.57 + 0.33 * random();
      const spine = (t) => offset(stem, a, (rise - fall * t) * t * length, t * length);
      const leaf = tint([0.153, 0.315, 0.177], 0.8 + random() * 0.91);
      for (let j = 0; j < 7; j++) {
        const v = j / 7,
          w = Math.sin(v * Math.PI) * length * 0.15;
        const p = spine(v),
          q = spine((j + 1) / 7);
        for (const side of [-1, 1]) {
          const b = a + side * 1.08;
          const edge = offset(p, b, -w * 0.45, w);
          const tip = offset(q, b, -w * (0.62 + 0.36 * random()), 0.72 * w);
          quad(p, edge, tip, q, tint(leaf, side === 1 ? 1 : 0.83));
        }
      }
    }
  }

  function island(angle, d, r, h, count) {
    const center = point(angle, d);
    outcrop(center, r, 0.18, r * 0.68, [1, 0.825, 0.597]);
    // A sheltering wall at one end and a strip of sand along the water.
    const theta = angle - 0.33;
    for (let i = 0; i < 16; i++) {
      const t = i / 15,
        span = (t - 0.48) * 1.56 * r;
      const base = offset(center, theta, 0.12, span);
      const v = h * (0.12 + 0.95 * Math.sin(Math.PI * t) ** 2) * (0.73 + 0.4 * random());
      const w = (0.09 + 0.19 * random()) * r;
      const face = tint([0.32, 0.315, 0.32], 0.87 + 0.38 * random());
      outcrop(base, w, v, w * 0.91, face);
      for (let j = 0; j < 5; j++) {
        const shrub = offset(base, random() * tau, v * (0.74 + 0.13 * random()), w * 0.58 * random());
        const scale = 0.24 + 0.23 * random();
        const green = tint(
          [0.239 + 0.13 * random(), 0.39 + 0.12 * random(), 0.17],
          0.75 + 0.38 * random(),
        );
        outcrop(shrub, w * scale, v * 0.071 + 0.31 * scale, w * scale, green, true);
      }
    }
    for (let i = 0; i < 55; i++) {
      const a = angle + Math.PI * 0.5 + 2.62 * (random() - 0.5);
      const base = offset(center, a, 0.055, r * (0.31 + 0.27 * random()));
      const w = r * (0.035 + 0.075 * random());
      const green = tint([0.26 + 0.11 * random(), 0.55, 0.18], 0.63 + random() * 0.64);
      outcrop(base, w, w * (0.68 + 1.16 * random()), w, green, true);
    }
    for (let i = 0; i < 23; i++) {
      const a = tau * random();
      const base = offset(center, a, 0.04, r * (0.84 + 0.32 * random()));
      const w = r * (0.021 + 0.054 * random());
      outcrop(base, w, w * (0.61 + 0.66 * random()), w * 0.7, [0.38, 0.37, 0.34]);
    }
    for (let i = 0; i < count; i++) {
      const a = Math.PI * 0.5 + angle + (random() - 0.5) * 2.65;
      const root = offset(center, a, 0.04, r * (0.43 + 0.2 * random()));
      palm(root, (0.19 + 0.18 * random()) * r, a + random() - 0.5);
    }
    addMesh();
  }

  const material = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 albedo;
      varying vec3 p;
      varying vec3 ink;
      void main() {
        p = position;
        ink = albedo;
        gl_Position = projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 p;
      varying vec3 ink;
      ${atmosphere}
      void main() {
        vec3 normal = normalize(cross(dFdx(p),dFdy(p)));
        float facing = max(0.,dot(normal,lightDir));
        float up = max(0., normal.y);
        vec3 ambient = mix(vec3(.23,.36,.46),vec3(.65,.74,.76),up);
        vec3 land = ink*ambient + ink*solarGlow()*facing*.98;
        float dist = distance(p,cameraPosition);
        float fog = 1.-exp(-.0103*max(dist-13.,0.));
        vec3 haze = mix(vec3(.653,.548,.648),horizon(),smoothstep(65.,178.,dist));
        haze = mix(haze,vec3(.48,.72,.77),daylight()*.62);
        haze += vec3(.15,.075,.02)*max(0.,1.-p.y*.20);
        land = mix(land,haze,fog);
        land += solarGlow()*.11*max(0.,1.-p.y*.58)*fog;
        land += solarGlow()*.19*pow(max(0.,dot(normalize(p-cameraPosition),lightDir)),14.);
        gl_FragColor = vec4(land,1.);
      }
    `,
  });

  const cove = new T.Group();
  function addMesh() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('albedo', new T.Float32BufferAttribute(colors, 3));
    positions.length = colors.length = 0;
    cove.add(new T.Mesh(geometry, material));
  }
  ridge(142, 0.5, 18, 0.25, [0.325, 0.335, 0.46]);
  ridge(92, 0.1, 8.1, 1.79, [0.25, 0.31, 0.42]);
  ridge(59, 0.0, 3.2, 0.89, [0.13, 0.24, 0.35]);
  addMesh();
  island(-0.181, 28, 8.2, 3.33, 9);
  island(1.12, 32, 7.1, 3.4, 6);
  island(2.49, 38, 10, 6, 5);
  island(-2.74, 24, 7, 3, 5);
  island(-1.34, 42, 6.7, 3.5, 4);
  return cove;
}
