import * as T from './vendor/three.module.js';

// Repeatable local tile. The two slopes scatter reflected light. The other
// channels hold a cloud field and the distance between neighbouring cells.
export function waterTexture() {
  let seed = 43911;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const n = 256;
  const size = n * n;
  const slopes = new Float32Array(size);
  const haze = new Float32Array(size);
  const smooth = (v) => v * v * (3 - 2 * v);
  const lerp = (a, b, v) => a + (b - a) * v;
  for (let m = 4; m <= 128; m *= 2) {
    const grid = Float32Array.from({ length: m * m }, () => random() - 0.5);
    const at = (x, y) => grid[(x % m) + (y % m) * m];
    const field = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y);
      const tx = smooth(x - i),
        ty = smooth(y - j);
      return lerp(lerp(at(i, j), at(i + 1, j), tx), lerp(at(i, j + 1), at(i + 1, j + 1), tx), ty);
    };
    for (let i = 0; i < size; i++) {
      const v = field(((i % n) * m) / n, (Math.floor(i / n) * m) / n);
      haze[i] += v * (3 / m) ** 0.76;
      if (m >= 8 && m <= 64) slopes[i] += (v * 8) / m;
    }
  }
  const m = 8,
    roots = Array.from({ length: m * m }, () => [0.1 + 0.8 * random(), 0.1 + 0.8 * random()]);
  function cell(x, y) {
    let first = 4,
      second = 4;
    const u = Math.floor(x),
      v = Math.floor(y);
    for (let i = u - 1; i <= u + 1; i++) {
      for (let j = v - 1; j <= v + 1; j++) {
        const [a, b] = roots[((i + m) % m) + ((j + m) % m) * m];
        const d = (i + a - x) ** 2 + (j + b - y) ** 2;
        if (d < first) {
          second = first;
          first = d;
        } else if (d < second) second = d;
      }
    }
    return Math.sqrt(second) - Math.sqrt(first);
  }
  const bytes = new Uint8ClampedArray(size * 4);
  const at = (x, y) => slopes[((x + n) % n) + ((y + n) % n) * n];
  for (let i = 0; i < size; i++) {
    const x = i % n,
      y = (i / n) | 0;
    bytes[4 * i] = 127.5 + 970 * (at(x + 1, y) - at(x - 1, y));
    bytes[4 * i + 1] = 127.5 + 970 * (at(x, y + 1) - at(x, y - 1));
    bytes[4 * i + 2] = 127.5 + 240 * haze[i];
    bytes[4 * i + 3] = 255 * cell((x * m) / n, (y * m) / n);
  }
  const texture = new T.DataTexture(new Uint8Array(bytes.buffer), n, n);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export const atmosphere = /* glsl */ `
  uniform sampler2D field;
  uniform vec3 lightDir;
  float daylight() {
    return smoothstep(0.03, 0.46, lightDir.y);
  }
  vec3 solarGlow() {
    return mix(vec3(1.,.663,.42),vec3(1.,.978,.822),daylight());
  }
  vec3 horizon() {
    return mix(vec3(1.,.8,.625),vec3(.775,.902,.937),daylight());
  }
  vec3 skyAt(vec3 dir) {
    float day = daylight();
    float s = max(0., dot(dir,lightDir));
    float h = max(0.,dir.y);
    vec3 zenith = mix(vec3(.147,.495,.69),vec3(.058,.51,.78),day);
    vec3 blush = mix(horizon(),vec3(.899,.546,.587),1.-exp(-8.*h));
    vec3 base = mix(mix(blush,horizon(),day),zenith,smoothstep(.065,.56,.84*h+.24*day));
    vec3 disk = solarGlow();
    base = mix(base,disk,.37*pow(s,7.));
    base += disk*(.22*pow(s,16.)+.15*pow(s,210.)+.1*pow(s,1950.));
    return base;
  }
`;

export function createSky(uniforms) {
  const material = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    side: T.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(position+cameraPosition,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 direction;
      ${atmosphere}
      void main() {
        vec3 dir = normalize(direction);
        // Below the horizon this color appears only through the shadow
        // region where submerged parts of the board can show through.
        if (dir.y < -.01) {
          gl_FragColor = vec4(.0,.136,.187,1.);
          return;
        }
        vec3 base = skyAt(dir);
        vec2 p = dir.xz / (max(dir.y,0.)+.07);
        vec2 cloud = mat2(.68,.73,-.73,.68)*p*vec2(.19,.115);
        float f = texture2D(field,cloud).b*.86+texture2D(field,cloud*2.7).b*.14;
        float cover = smoothstep(.486,.685,f) * smoothstep(.02,.055,dir.y);
        vec3 vapor = mix(vec3(.825,.55,.606),vec3(.89,.954,.98),daylight());
        vec3 cream = mix(vec3(1.,.874,.694),vec3(1.),daylight());
        float shade = texture2D(field,cloud+vec2(.012,.04)).b;
        vec3 tone = mix(vapor,cream,smoothstep(.24,.89,f-.8*(shade-.28)));
        float streak = texture2D(field,p*vec2(.09,.43)).b;
        base = mix(base,tone,cover*.87);
        base += cream*.105*smoothstep(.49,.78,streak)*smoothstep(.02,.12,dir.y);
        float radius = length(dir-lightDir);
        float sun = 1.-smoothstep(.035,.037,radius);
        base = mix(base,vec3(1.,1.,.89),sun);
        gl_FragColor = vec4(base,1.);
      }
    `,
  });
  const sky = new T.Mesh(new T.SphereGeometry(180, 32, 16), material);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  return sky;
}
