// The sky is decorative. Position, depth and visibility come from optics.js.
// Cache the star chart and the shaded spheres so a drag only moves the camera.
function makeChart(canvas) {
  const g = canvas.getContext('2d');
  const { turn, period, camera, project, moon, cover } = Optics;
  let rect, w, h, ratio, sky, planet, pebble;

  function surface(width, height) {
    const el = document.createElement('canvas');
    el.width = Math.max(1, Math.round(width));
    el.height = Math.max(1, Math.round(height));
    return el;
  }

  // A fixed light to the upper left of the lens. For each point on the
  // visible disc, restore z before lighting it. The material follows latitude.
  function globe(size, large) {
    const tile = surface(size, size),
      c = tile.getContext('2d');
    const image = c.createImageData(size, size);
    const sand = [
      [61, 32, 48],
      [148, 54, 47],
      [220, 87, 45],
      [247, 149, 77],
      [255, 207, 142],
      [255, 239, 201],
    ];
    const ice = [
      [17, 42, 76],
      [40, 101, 124],
      [67, 163, 158],
      [114, 219, 205],
      [179, 251, 229],
      [213, 255, 238],
    ];
    const palette = large ? sand : ice;
    const sin = Math.sin;
    let seed = 11;
    for (let i = 0; i < size * size; i++) {
      const x = (2 * ((i % size) + 0.5)) / size - 1;
      const y = 1 - (2 * (Math.floor(i / size) + 0.5)) / size;
      const d = 1 - x * x - y * y;
      if (d < 0) continue;
      const z = Math.sqrt(d);
      const f = -0.29 * x + 0.951 * y;
      const q = 0.951 * x + 0.29 * y;
      const lane =
        f +
        0.024 * sin(7 * q - 2 * z + f * 8) +
        0.007 * sin(23 * q + f * 36) +
        0.005 * sin(47 * q - 21 * z);
      const stream = sin(lane * 23 + 0.6 * sin(3 * q + 11 * lane));
      const fine = sin(lane * 84 + 2 * stream) + 0.45 * sin(lane * 272 + q * 7) + 0.25 * sin(lane * 510);
      let material = large
        ? 0.53 + 0.13 * stream + 0.09 * fine + 0.13 * sin(8 * f) + 0.05 * sin(7 * q + f * 15)
        : 0.56 + 0.13 * sin(q * 9 + z * 11) + 0.09 * sin(f * 14 + q * 5);
      if (large) {
        const storm = Math.hypot((q + 0.34) * 4.9, (f - 0.13) * 11.3);
        if (storm < 1) material += 0.32 * Math.sin(9 * storm) * (1 - storm);
      }
      const n = Math.min(4.999, Math.max(0, 5 * material)),
        k = Math.floor(n);
      const light = -0.79 * x + 0.56 * y + 0.25 * z;
      const rim = Math.pow(1 - z, 3);
      const diffuse = 0.08 + 0.92 * Math.sqrt(Math.max(0, Math.min(1, light + 0.22)));
      const shade = 0.28 + 0.72 * Math.max(0, light);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = (seed / 4294967296 - 0.5) * 12;
      for (let ch = 0; ch < 3; ch++) {
        const base = palette[k][ch] * (1 - (n - k)) + palette[k + 1][ch] * (n - k);
        const dark = [14, 17, 33][ch];
        image.data[4 * i + ch] =
          dark +
          (base - dark) * diffuse +
          grain +
          (large ? [152, 118, 92] : [106, 194, 245])[ch] * rim * shade;
      }
      image.data[4 * i + 3] = 255 * Math.min(1, d * size * 0.35);
    }
    c.putImageData(image, 0, 0);
    return tile;
  }

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    rect = Optics.layout(w, h);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const res = Math.min(900, Math.max(280, Math.ceil(rect.scale * ratio * 2)));
    if (planet?.width !== res) planet = globe(res, true);
    pebble ??= globe(140, false);
    sky = surface(w * ratio, h * ratio);
    const c = sky.getContext('2d');
    c.scale(ratio, ratio);
    const base = c.createRadialGradient(w * 0.38, h * 0.47, 1, w * 0.5, h * 0.4, w * 0.78);
    base.addColorStop(0, '#253352');
    base.addColorStop(0.55, '#111c34');
    base.addColorStop(1, '#080f21');
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    let seed = 95;
    const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    function star(x, y, d, alpha) {
      c.fillStyle = 'rgba(227,238,255,' + alpha + ')';
      c.beginPath();
      c.arc(x, y, d, 0, turn);
      c.fill();
      if (d > 1.28) {
        c.fillRect(x - 3 * d, y - 0.32, 6 * d, 0.64);
        c.fillRect(x - 0.32, y - 3 * d, 0.64, 6 * d);
      }
    }
    for (let i = 0; i < (w * h) / 360; i++)
      star(r() * w, r() * h, 0.28 + r() ** 6 * 1.25, 0.21 + r() * 0.7);
    for (let i = 0; i < w * 2; i++) {
      const p = r();
      star(w * p, h * (0.18 + p * 0.58 + (r() + r() + r() - 1.5) * 0.41), r() * 0.77, r() * 0.5);
    }
    const { x, y, scale } = rect;
    const glow = c.createRadialGradient(x, y, scale * 0.9, x, y, scale * 1.5);
    glow.addColorStop(0, '#ff873f49');
    glow.addColorStop(0.37, '#e9824312');
    glow.addColorStop(1, '#e4764000');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    return rect;
  }

  function draw(observation, yaw) {
    const { scale, x, y } = rect;
    g.drawImage(sky, 0, 0, w, h);
    const ball = () => {
      const r = 0.146 * scale;
      g.drawImage(pebble, observation.pixel.x - r, observation.pixel.y - r, 2 * r, 2 * r);
    };
    // Draw the far arc, opaque planet, then near arc. The orbits and the
    // time ticks must agree with the same camera used for the annotation.
    function trail(near) {
      g.strokeStyle = near ? '#a6daeac9' : '#a6daeaa8';
      g.lineWidth = 1.2;
      g.setLineDash(near ? [] : [3, 5]);
      let started = false;
      g.beginPath();
      for (let i = 0; i <= 240; i++) {
        const p = camera(moon((i * period) / 240), yaw),
          screen = project(p, rect);
        if (p.z >= 0 !== near) {
          started = false;
          continue;
        }
        if (!started) g.moveTo(screen.x, screen.y);
        else g.lineTo(screen.x, screen.y);
        started = true;
      }
      g.stroke();
      g.setLineDash([]);
      for (let t = 0; t < period; t++) {
        const p = camera(moon(t), yaw);
        if (p.z >= 0 !== near || cover(p).hidden) continue;
        const q = project(p, rect);
        g.fillStyle = t % 6 === 0 ? '#ffeab1' : '#b1c9df';
        g.beginPath();
        g.arc(q.x, q.y, t % 6 === 0 ? 2.6 : 1.35, 0, turn);
        g.fill();
      }
    }
    trail(false);
    if (observation.point.z < 0) ball();
    g.drawImage(planet, x - scale, y - scale, scale * 2, scale * 2);
    trail(true);
    if (observation.point.z >= 0) ball();
  }
  return { resize, draw };
}
