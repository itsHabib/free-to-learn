// A music box with three porcelain swans, modelled around its own axle.
// The scene is fixed. Only the camera moves.
function velvet() {
  const scene = Stage.mesh();
  const { group, cylinder, hoop, oval, box } = scene;
  const brass = "ed9d38",
    gilt = "ffdb72",
    wine = "a30e45",
    red = "ed2e50",
    green = "11868a",
    ink = "10253a",
    fir = "0c4256",
    pearl = "fff5dc";
  const ball = (at, r, color, coat = 0.38) =>
    oval(at, [r, r, r], color, [], coat, 12);
  const disk = (y, r, h, c, gloss = 0.37, top = r) =>
    cylinder([0, y, 0], r, h, c, [], gloss, 72, top);
  const trim = (y, r, w, c = brass) => hoop([0, y, 0], r, w, c, [], 0.7, 72);
  const repeat = (n, run, start = 0) => {
    for (let k = 0; k < n; k++)
      group([0, 0, 0], [0, start + (360 * k) / n], () => run(k));
  };
  disk(-1.516, 1.244, 0.144, ink, 0.2, 1.359);
  disk(-1.382, 1.369, 0.167, brass);
  disk(-1.262, 1.36, 0.229, fir);
  disk(-1.106, 1.41, 0.119, green);
  disk(-1.018, 1.44, 0.103, brass);
  disk(-0.964, 1.39, 0.046, pearl, 0.19);
  trim(-1.421, 1.369, 0.038, gilt);
  trim(-1.361, 1.368, 0.018);
  trim(-1.137, 1.395, 0.023, gilt);
  trim(-1.012, 1.44, 0.038, gilt);
  repeat(24, () => {
    oval([0, -1.244, 1.366], [0.06, 0.067, 0.04], gilt, [], 0.65, 9);
  });

  // The darker case around the central spindle.
  disk(-0.057, 0.287, 1.676, green);
  disk(-0.81, 0.457, 0.26, fir, 0.4, 0.34);
  disk(0.472, 0.309, 0.184, fir);
  repeat(12, () => {
    cylinder([0, -0.107, 0.287], 0.017, 1.3, brass, [], 0.57, 8);
  });
  for (const y of [-0.71, -0.63, 0.316, 0.409]) trim(y, 0.309, 0.039, gilt);
  oval([0, -0.09, 0], [0.399, 0.326, 0.399], wine, [], 0.53, 30);
  trim(-0.088, 0.395, 0.015, gilt);

  function swan(color) {
    // A pole, a saddle, a pair of swept wings and a curved neck.
    cylinder([0, 0.212, 0], 0.037, 1.744, gilt, [], 0.68, 14);
    for (const y of [-0.434, 0.786]) ball([0, y, 0], 0.083, brass);
    oval([0, -0.153, 0], [0.417, 0.239, 0.248], pearl, [0, 0, -6], 0.21, 21);
    oval([-0.1, -0.035, 0], [0.23, 0.155, 0.246], color, [0, 0, -7], 0.18, 18);
    oval([-0.37, -0.037, 0], [0.25, 0.115, 0.179], pearl, [0, 0, -29], 0.31);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        oval(
          [-0.15 - i * 0.052, -0.212 + 0.071 * i, s * (0.202 - i * 0.023)],
          [0.259, 0.082, 0.076],
          i === 1 ? "f2cb8e" : pearl,
          [0, 0, -12 - i * 5],
          0.31,
          11,
        );
      ball([0.08, -0.081, s * 0.23], 0.058, brass);
    }
    oval(
      [0.272, 0.008, 0],
      [0.127, 0.295, 0.146],
      pearl,
      [0, 0, -31],
      0.23,
      17,
    );
    oval([0.331, 0.219, 0], [0.102, 0.22, 0.118], pearl, [0, 0, 22], 0.23, 17);
    oval([0.326, 0.392, 0], [0.182, 0.133, 0.136], pearl, [], 0.27, 17);
    oval(
      [0.515, 0.345, 0],
      [0.125, 0.048, 0.068],
      "eb742e",
      [0, 0, -12],
      0.22,
      13,
    );
    for (const s of [-1, 1]) ball([0.369, 0.417, s * 0.126], 0.027, ink, 0.12);
    cylinder([0.284, 0.54, 0], 0.071, 0.082, brass, [], 0.61, 14, 0.104);
    ball([0.284, 0.596, 0], 0.039, gilt);
  }
  repeat(
    3,
    (i) =>
      group([0, -0.456 + 0.055 * Math.sin(i * 2), 1.031], [], () =>
        swan([red, green, wine][i]),
      ),
    59,
  );

  // Velvet canopy with brass seams and little lamps around the eaves.
  disk(0.514, 1.425, 0.17, wine, 0.21);
  disk(0.92, 1.435, 0.652, red, 0.3, 0.174);
  trim(0.443, 1.422, 0.043);
  trim(0.596, 1.442, 0.052, gilt);
  trim(0.717, 1.204, 0.018);
  repeat(16, (i) => {
    cylinder([0, 0.93, 0.801], 0.022, 1.407, brass, [-63, 0, 0], 0.61, 10);
    oval(
      [0, 0.486, 1.404],
      [0.272, 0.209, 0.066],
      i % 2 ? wine : green,
      [],
      0.12,
      14,
    );
    ball([0, 0.415, 1.479], 0.061, "ffe695", -1);
    ball([0, 0.301, 1.423], 0.04, gilt);
  });
  disk(1.263, 0.21, 0.124, brass, 0.61, 0.163);
  trim(1.251, 0.211, 0.03, gilt);
  ball([0, 1.43, 0], 0.154, gilt, 0.71);
  group([0, 1.703, 0], [], () => {
    for (const tilt of [0, 60, 120]) {
      box([0, 0, 0], [0.058, 0.301, 0.078], gilt, 0.028, [0, 0, tilt], 0.37, 2);
    }
    ball([0, 0, 0], 0.095, brass);
  });
  return scene;
}
