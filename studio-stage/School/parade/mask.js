// A hollow festival mask. Coordinates face the audience, as in Stage.camera.
function paradeMask() {
  const { points, faces, oval, hoop, cylinder } = Stage.mesh();
  const { sin, cos, PI, exp, abs } = Math;
  const tau = 2 * PI;
  const unit = (v) => {
    const length = Math.hypot(...v);
    return v.map((x) => x / length);
  };
  const tangent = (path, t) => {
    const [x, y] = path(t - 0.001),
      [a, b] = path(t + 0.001);
    return unit([a - x, b - y]);
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
  const cubic = (a, b, c, d) => (t) => {
    const s = 1 - t;
    return a.map(
      (x, i) => s ** 3 * x + 3 * s * t * (s * b[i] + t * c[i]) + t ** 3 * d[i],
    );
  };
  // RGB and gloss. Every surface uses the stage lights.
  const ivory = [0.982, 0.914, 0.805, 0.133],
    vermilion = [0.99, 0.122, 0.067, 0.33],
    wine = [0.46, 0.032, 0.043, 0.16],
    gold = [1, 0.696, 0.175, 0.65],
    ink = [0.087, 0.048, 0.073, 0.08];

  function grid(rows, cols, sample) {
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const k = points.push(sample(i / rows, j / cols, i, j)) - 1;
        if (i && j)
          faces.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
      }
  }

  // Carve the eye sockets into a convex shell. The same height field seats
  // the lacquer and leaf on the cheekbones and along the bridge of the nose.
  function depth(x, y) {
    const a = abs(x);
    const hill = (u, v, w, h) =>
      exp(-(((a - u) / w) ** 2 + ((y - v) / h) ** 2));
    return (
      0.525 -
      0.3 * x * x -
      0.098 * x ** 6 -
      0.19 * y * y +
      0.105 * hill(0, 0.52, 0.56, 0.49) +
      0.06 * hill(0.55, 0.22 + 0.25 * a, 0.43, 0.17) -
      0.086 * hill(0.56, -0.08 + 0.35 * a, 0.397, 0.211) +
      0.078 * hill(0.56, -0.235, 0.448, 0.261) +
      0.236 * hill(0, -0.26, 0.213, 0.57) +
      0.426 * hill(0, -0.726, 0.42, 0.393) +
      0.084 * hill(0.196, -0.81, 0.183, 0.14) -
      0.031 * hill(0, -1.014, 0.31, 0.078)
    );
  }
  function normal(x, y) {
    const e = 0.001;
    return unit([
      depth(x - e, y) - depth(x + e, y),
      depth(x, y - e) - depth(x, y + e),
      2 * e,
    ]);
  }
  const skin = (x, y, rise = 0) => [x, y, depth(x, y) + rise];
  const painted = (x, y, paint, rise = 0) => [
    ...skin(x, y, rise),
    ...normal(x, y),
    ...paint,
  ];
  const span = (t) => 1.24 * sin((t * PI) / 2);
  // Reuse 22 columns of the shell so the cut edges meet the paint exactly.
  const eyeX = (t) => span((5 + 22 * t) / 50);
  const inner = eyeX(0),
    outer = eyeX(1);
  function lid(x, above) {
    if (x > outer)
      return 0.213 - 0.203 * ((x - outer) / (span(1) - outer)) ** 2;
    const t = Math.max(0, (x - inner) / (outer - inner));
    const arch = sin(PI * t);
    return -0.022 + 0.235 * t + (above > 0 ? 0.144 : -0.108) * arch;
  }
  function edge(t, above) {
    const r = cos((t * PI) / 2),
      x = span(t);
    return above > 0
      ? 0.01 + 1.04 * r ** 0.91
      : 0.01 - 1.337 * r ** 0.96 * (0.726 + 0.274 * exp((-x * x) / 0.237));
  }

  function shell(s, above) {
    const rim = (x) => lid(x, above);
    grid(50, 24, (t, u) => {
      const x = span(t),
        y = mix(rim(x), edge(t, above), u);
      return painted(s * x, y, ivory);
    });
    // Gilt outside edge, backed with a rolled lip of deep red lacquer.
    grid(50, 4, (t, u, i, j) => {
      const x = span(t),
        y = edge(t, above);
      const v = [0, 0.008, 0.008, -0.002, -0.01][j];
      const n = unit([s * x, above * (1.24 - x), 0.49 - u]);
      return [
        s * x * (1 + v),
        y * (1 + v),
        depth(x, y) - 0.094 * u,
        ...n,
        ...[ivory, gold, gold, wine, ink][j],
      ];
    });
    grid(50, 2, (t, u) => {
      const r = 0.974 + 0.012 * u;
      return painted(s * span(t) * r, edge(t, above) * r, gold, 0.002);
    });
    // The eye is pierced all the way through, with a dark return at the cut.
    grid(22, 1, (t, u) => {
      const x = eyeX(t),
        y = rim(x);
      return [
        ...skin(s * x, y, 0.012 - u * 0.082),
        ...unit([s * (0.56 - x), -0.65 * above, 0.57]),
        ...ink,
      ];
    });
    for (const dark of [false, true]) {
      grid(22, 3, (t, u) => {
        const x = eyeX(t),
          a = (x - inner) / (outer - inner);
        const border = (0.017 + 0.015 * sin(PI * a)) * (1 - (1 - a) ** 10);
        const width =
          border +
          (0.019 + (above > 0 ? 0.084 : 0.031) * a) * sin(PI * a) +
          0.033 * a * a;
        const y = rim(x) + above * (dark ? u * border : mix(border, width, u));
        return painted(s * x, y, dark ? ink : vermilion, 0.012);
      });
    }
  }

  // Two cubic edges give each brushstroke a broad belly and a drawn tip.
  function stroke(s, paint, a, b, rise = 0.013, steps = 18) {
    grid(steps, 3, (t, u) => {
      const [x, y] = blend(a(t), b(t), u);
      return painted(s * x, y, paint, rise);
    });
  }
  function brushwork(s) {
    stroke(
      s,
      vermilion,
      cubic([outer, 0.263], [1, 0.305], [1.055, 0.39], [1.079, 0.495]),
      cubic([outer, 0.163], [1.038, 0.209], [1.078, 0.318], [1.079, 0.495]),
    );
    stroke(
      s,
      vermilion,
      cubic([0.264, 0.357], [0.198, 0.549], [0.649, 0.41], [0.846, 0.706]),
      cubic([0.264, 0.357], [0.36, 0.274], [0.736, 0.443], [0.846, 0.706]),
    );
    stroke(
      s,
      gold,
      cubic([0.296, 0.508], [0.413, 0.621], [0.642, 0.562], [0.761, 0.739]),
      cubic([0.296, 0.508], [0.416, 0.574], [0.667, 0.551], [0.761, 0.739]),
    );
    stroke(
      s,
      vermilion,
      cubic([0.0, 0.307], [0.086, 0.509], [0.212, 0.635], [0, 0.92]),
      cubic([0, 0.307], [0, 0.486], [0, 0.654], [0, 0.92]),
    );
    stroke(
      s,
      gold,
      cubic([0.0, 0.448], [0.026, 0.576], [0.106, 0.623], [0, 0.828]),
      cubic([0, 0.448], [0, 0.575], [0, 0.636], [0, 0.828]),
      0.024,
      12,
    );
    stroke(
      s,
      vermilion,
      cubic([0.104, 0.43], [0.116, 0.607], [0.309, 0.599], [0.447, 0.827]),
      cubic([0.104, 0.43], [0.187, 0.565], [0.426, 0.572], [0.447, 0.827]),
    );
    stroke(
      s,
      gold,
      cubic([0.155, 0.71], [0.174, 0.808], [0.262, 0.785], [0.299, 0.91]),
      cubic([0.155, 0.71], [0.238, 0.776], [0.311, 0.763], [0.299, 0.91]),
    );
    stroke(
      s,
      vermilion,
      cubic([0.354, -0.614], [0.652, -0.5], [0.932, -0.424], [1.103, -0.013]),
      cubic([0.354, -0.614], [0.793, -0.563], [1.052, -0.339], [1.103, -0.013]),
    );
    stroke(
      s,
      vermilion,
      cubic([0.462, -0.738], [0.705, -0.6], [0.845, -0.568], [0.971, -0.414]),
      cubic([0.462, -0.738], [0.73, -0.645], [0.905, -0.537], [0.971, -0.414]),
    );
    stroke(
      s,
      gold,
      cubic([0.516, -0.534], [0.74, -0.431], [0.887, -0.345], [0.995, -0.093]),
      cubic([0.516, -0.534], [0.743, -0.458], [0.923, -0.326], [0.995, -0.093]),
      0.024,
    );
    stroke(
      s,
      gold,
      cubic([0.429, 0.177], [0.699, 0.433], [0.873, 0.213], [1.011, 0.423]),
      cubic([0.429, 0.177], [0.688, 0.384], [0.882, 0.209], [1.011, 0.423]),
      0.021,
      24,
    );
    for (const [x, y, r] of [
      [0.318, 0.806, 0.024],
      [0.359, 0.865, 0.014],
      [0.294, -0.682, 0.016],
      [0.36, -0.693, 0.013],
      [0.307, -0.764, 0.012],
    ]) {
      oval(skin(s * x, y, 0.005), [r, r, r * 0.66], "ef9126", [], 0.35, 7);
    }
    // The line from the nose forks into two slight upward curls.
    stroke(
      s,
      ink,
      cubic([0, -0.943], [0.145, -1.055], [0.271, -0.924], [0.391, -0.848]),
      cubic([0, -0.976], [0.19, -1.073], [0.311, -0.936], [0.391, -0.848]),
      0.017,
    );
  }

  // Ears are dished, with a raised rim and a fold inside the red bowl.
  function ear(s) {
    const tip = [1.149, 1.661],
      root = [0.349, 0.723],
      heel = [1.064, 0.378];
    const arcs = [
      cubic(tip, [1.058, 1.686], [0.565, 1.162], root),
      cubic(root, [0.422, 0.565], [1.041, 0.162], heel),
      cubic(heel, [1.255, 0.647], [1.233, 1.629], tip),
    ];
    const center = [0.903, 0.929];
    // Radius, relief, surface.
    const rings = [
      [0, -0.11, wine],
      [0.33, -0.103, vermilion],
      [0.49, -0.059, vermilion],
      [0.58, -0.014, wine],
      [0.58, -0.014, gold],
      [0.61, 0.026, gold],
      [0.61, 0.026, ivory],
      [0.72, 0.09, ivory],
      [0.837, 0.104, ivory],
      [0.93, 0.066, ivory],
      [0.93, 0.066, vermilion],
      [0.986, 0.01, vermilion],
      [1, -0.058, wine],
      [0.987, -0.139, wine],
    ];
    for (const arc of arcs)
      grid(15, rings.length - 1, (t, u, i, j) => {
        const [r, z, paint] = rings[j];
        const [x, y] = blend(center, arc(t), r);
        const [dx, dy] = tangent(arc, t);
        const [nx, ny] = [dy, -dx];
        const [rx, ry] = arc(t).map((v, k) => v - center[k]);
        const lo = rings[Math.max(0, j - 1)],
          hi = rings[Math.min(rings.length - 1, j + 1)];
        const run = (hi[0] - lo[0]) * (nx * rx + ny * ry),
          slope = lo[1] - hi[1];
        const n = unit([
          s * (slope * nx + run * 0.364),
          slope * ny - run * 0.103,
          run,
        ]);
        return [
          s * x,
          y,
          -0.134 - 0.364 * (x - 0.87) + 0.103 * (y - 0.9) + z,
          ...n,
          ...paint,
        ];
      });
  }

  function nose(s) {
    const a = [0, -0.846],
      b = [0.193, -0.682],
      c = [0, -0.636];
    for (const arc of [
      cubic(a, [0.061, -0.846], [0.184, -0.762], b),
      cubic(b, [0.2, -0.638], [0.099, -0.636], c),
    ]) {
      grid(11, 8, (t, u) => {
        const phase = PI * 0.585 * u,
          [x, y] = blend([0, -0.72], arc(t), sin(phase));
        const n = unit([(s * x) / 0.15, (y + 0.72) / 0.106, cos(phase)]);
        const z =
          u === 1
            ? depth(x, y) - 0.014
            : 1.029 + 0.137 * cos(phase) + 0.15 * (y + 0.726);
        return [s * x, y, z, ...n, 0.126, 0.054, 0.067, 0.57];
      });
    }
    stroke(
      s,
      ink,
      cubic([0, -0.742], [0.03, -0.79], [0.019, -0.881], [0.015, -0.964]),
      cubic([0, -0.742], [0, -0.79], [0, -0.881], [0, -0.964]),
      0.018,
      10,
    );
  }

  // A three-ply twist follows the cord. Shorter, plain strands form the ties.
  function cord(s, path, r, count, turns = 0) {
    grid(count, turns ? 12 : 7, (t, v) => {
      const [x, y, z] = path(t);
      const [dx, dy] = tangent(path, t);
      const a = tau * (v + turns * t),
        twist = turns ? sin(3 * tau * v) : 0;
      const width = r * (1 - 0.106 * abs(twist));
      const b = a + 0.327 * twist;
      const paint = blend(
        [0.62, 0.008, 0.022, 0.08],
        [1, 0.201, 0.079, 0.16],
        0.63 + 0.34 * cos(tau * v * 3),
      );
      return [
        s * (x + dy * width * cos(a)),
        y - dx * width * cos(a),
        z + width * sin(a),
        s * dy * cos(b),
        -dx * cos(b),
        sin(b),
        ...paint,
      ];
    });
  }

  function tassel(s) {
    const x = 1.307,
      y = s > 0 ? -0.557 : -0.628,
      z = 0.164;
    const jade = "36cca3",
      brass = "ffb335",
      silk = "c51b12";
    const bead = (a, b, c, r, h, paint) =>
      oval([s * a, b, c], [r, h, r], paint, [], 0.62, 13);
    const collar = (d, r, h, paint, top = r) =>
      cylinder([s * x, y - d, z], r, h, paint, [], 0.49, 16, top);
    // A punched brass eyelet and the two loops through it.
    const mount = [1.105, -0.005, 0.08];
    hoop(
      [s * 1.087, -0.005, 0.051],
      0.076,
      0.019,
      brass,
      [90, s * 55, 0],
      0.71,
      18,
    );
    bead(...mount, 0.062, 0.062, silk);
    cord(
      s,
      cubic(mount, [1.543, 0.205, 0.16], [1.608, 0.006, 0.185], [x, y, z]),
      0.039,
      60,
      3.8,
    );
    cord(
      s,
      cubic(mount, [1.283, -0.051, 0.08], [1.041, y + 0.12, 0.183], [x, y, z]),
      0.023,
      36,
      2.3,
    );

    // Two folded loops cross beneath a jade clasp.
    for (const d of [-1, 1])
      cord(
        s,
        cubic(
          [x, y + 0.043, z - 0.021],
          [x + d * 0.244, y + 0.197, z],
          [x + d * 0.196, y - 0.177, z + 0.087],
          [x, y - 0.013, z + 0.03],
        ),
        0.023,
        24,
      );
    bead(x, y, z, 0.106, 0.097, silk);
    bead(x, y, z + 0.062, 0.079, 0.079, brass);
    bead(x, y, z + 0.097, 0.055, 0.056, jade);
    collar(0.124, 0.036, 0.079, brass, 0.065);
    bead(x, y - 0.213, z, 0.089, 0.089, jade);
    collar(0.289, 0.069, 0.062, brass, 0.032);
    bead(x, y - 0.37, z, 0.098, 0.094, silk);
    collar(0.391, 0.101, 0.055, brass);
    collar(0.427, 0.103, 0.014, "ffe685");
    // Fluted silk. Vary the fall of the threads at the cut ends.
    grid(80, 9, (t, v, i) => {
      const a = t * tau,
        phase = 20 * a,
        b = a + 0.39 * v;
      const radius = (0.08 + 0.073 * v ** 1.8) * (0.94 + 0.094 * cos(phase));
      const h = 0.42 + v * (0.572 + 0.014 * sin(a * 7) + 0.008 * cos(phase));
      const nx = cos(b + 0.78 * sin(phase)),
        nz = sin(b + 0.78 * sin(phase));
      const paint =
        i % 20 === 0
          ? [1, 0.49, 0.067, 0.2]
          : blend(
              [0.55, 0.018, 0.034, 0.045],
              [1, 0.133, 0.044, 0.155],
              0.5 + 0.5 * cos(phase),
            );
      return [
        s * (x + 0.092 * v * v + radius * cos(b)),
        y - h,
        z + radius * sin(b) + 0.038 * sin(PI * v),
        ...unit([s * nx, 0.24 * v * (nx + 0.53), nz]),
        ...paint,
      ];
    });
  }

  // A low, faceted gold stud. Each of its ten planes catches light at a
  // slightly different angle. The skirt follows the curve of the cheek.
  function star() {
    const center = skin(0.624, -0.262, 0.036);
    const [x, y, z] = center;
    const tip = (i, scale = 1) => {
      const a = (tau * i) / 10 + 0.145,
        r = (i % 2 ? 0.063 : 0.132) * scale;
      const u = sin(a) * r,
        v = cos(a) * r;
      return [
        x + u,
        y + v,
        z - 0.584 * u - 0.066 * v - (i % 2 ? 0.007 : 0.004),
      ];
    };
    for (let i = 0; i < 10; i++) {
      const a = tip(i),
        b = tip(i + 1);
      const [p, q, r] = a.map((v, j) => v - center[j]);
      const [l, m, h] = b.map((v, j) => v - center[j]);
      const n = unit([m * r - h * q, h * p - l * r, l * q - m * p]);
      const k = points.length;
      for (const point of [center, a, b])
        points.push([...point, ...n, 1, 0.58, 0.004, 0.92]);
      faces.push(k, k + 1, k + 2);
      grid(2, 3, (u, v, j) => {
        const rim = blend(tip(i, 1 + 0.153 * u), tip(i + 1, 1 + 0.153 * u), v);
        const base = skin(rim[0], rim[1], 0.008);
        return [
          ...blend(rim, base, u),
          ...normal(rim[0], rim[1]),
          ...[gold, wine, ink][j],
        ];
      });
    }
    return center;
  }

  for (const s of [-1, 1]) {
    shell(s, 1);
    shell(s, -1);
    ear(s);
    brushwork(s);
    nose(s);
    tassel(s);
  }
  // Sample these same three physical surfaces as the camera moves.
  const marks = {
    star: star(),
    left: skin(-0.478, -0.326),
    right: skin(0.478, -0.326),
  };
  return { points, faces, marks };
}
