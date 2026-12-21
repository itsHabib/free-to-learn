// Pip is a little enamel desk toy. The direction of light is fixed
// in the studio. Turn the toy on its stand to inspect the curved edges.
function pip(yaw) {
  const model = Stage.mesh();
  const { box, oval, cylinder, hoop, group } = model;
  const cream = "fff0cf",
    ember = "ff532a",
    dark = "333053",
    metal = "606285",
    aqua = "3ef0ee",
    pupil = "16213b",
    yellow = "ffc838",
    gold = "ff9d18";
  const ball = (at, r, color, shine) => oval(at, [r, r, r], color, [], shine);
  group([0, 0, 0], [0, yaw, 0], () => {
    // Base and enamel boots.
    cylinder([0, -1.53, 0], 1.17, 0.16, dark, [], 0.14, 80);
    cylinder([0, -1.425, 0], 1.13, 0.085, metal, [], 0.2, 80);
    hoop([0, -1.485, 0], 1.159, 0.018, yellow, [], -1, 76);
    for (const side of [-1, 1]) {
      const x = side * 0.315;
      group([x, -1.238, 0], [0, side * 11], () => {
        box([0, 0.015, 0.08], [0.56, 0.285, 0.74], ember, 0.126);
        box([0, -0.076, 0.08], [0.58, 0.13, 0.74], dark, 0.062);
        box([0, 0.06, 0.388], [0.36, 0.09, 0.15], cream, 0.043);
        cylinder([0, 0.25, 0], 0.15, 0.29, metal);
        hoop([0, 0.32, 0], 0.15, 0.029, dark);
      });
    }
    // The body and its toggle switch.
    box([0, -0.54, 0], [1.14, 0.85, 0.78], ember, 0.25, [], 0.4, 6);
    cylinder([0, -0.097, 0], 0.3, 0.19, dark);
    box([0, -0.505, 0.36], [0.72, 0.5, 0.14], cream, 0.069);
    box([0.143, -0.51, 0.43], [0.19, 0.314, 0.044], dark, 0.022);
    box([0.143, -0.447, 0.48], [0.144, 0.158, 0.105], yellow, 0.041);
    for (let k = 0; k < 3; k++)
      box(
        [-0.154, -0.425 - 0.084 * k, 0.431],
        [0.192, 0.039, 0.021],
        dark,
        0.01,
        [],
        0.17,
        1,
      );

    // Raise one hand. Smaller groups follow the shoulder and elbow.
    function mitten() {
      cylinder([0, -0.142, 0], 0.114, 0.284, dark);
      cylinder([0, -0.28, 0], 0.19, 0.104, ember);
      ball([0, -0.448, 0], 0.2, cream);
      for (const s of [-1, 1])
        box([s * 0.126, -0.585, 0], [0.154, 0.258, 0.23], cream, 0.072, [
          0,
          0,
          s * 10,
        ]);
    }
    for (const s of [-1, 1])
      group([s * 0.562, -0.395, 0], [0, 0, s === -1 ? -100 : 48], () => {
        ball([0, 0, 0], 0.188, dark);
        cylinder([0, -0.245, 0], 0.14, 0.409, cream);
        ball([0, -0.45, 0], 0.155, metal);
        group(
          [0, -0.45, 0],
          [s === 1 ? -20 : 0, 0, s === 1 ? -14 : -35],
          mitten,
        );
      });

    // Padded helmet. The two small ear discs are the lighting test.
    group([0, 0.59, 0], [2, -4, -6], () => {
      box([0, 0, 0], [1.79, 1.24, 1.125], cream, 0.39, [], 0.38, 8);
      box([0, 0.007, 0.34], [1.615, 0.987, 0.528], ember, 0.255, [], 0.17, 6);
      box([0, 0.007, 0.43], [1.539, 0.914, 0.446], pupil, 0.216, [], 0.13, 7);
      for (const s of [-1, 1]) {
        cylinder(
          [s * 0.889, 0.005, -0.025],
          0.343,
          0.169,
          dark,
          [0, 0, 90],
          0.28,
          40,
        );
        cylinder(
          [s * 0.999, 0.005, -0.025],
          0.267,
          0.15,
          ember,
          [0, 0, 90],
          0.4,
          40,
        );
        cylinder([s * 1.081, 0.005, -0.025], 0.192, 0.046, yellow, [0, 0, 90]);
        hoop([s * 1.1, 0.005, -0.025], 0.147, 0.017, cream, [0, 0, 90]);
        cylinder([s * 1.115, 0.005, -0.025], 0.058, 0.036, dark, [0, 0, 90]);
        const x = s * 0.322;
        box([x, 0.055, 0.656], [0.126, 0.259, 0.054], aqua, 0.026, [], -1, 2);
        box(
          [x - 0.02, 0.124, 0.683],
          [0.034, 0.036, 0.01],
          "ebfffd",
          0.005,
          [],
          -1,
          1,
        );
        for (let k = 0; k < 3; k++)
          box(
            [s * (0.321 + k * 0.05), -0.114, 0.656],
            [0.026, 0.051, 0.016],
            "fc8565",
            0.008,
            [0, 0, -20],
            -1,
            1,
          );
      }

      for (let k = -3; k <= 3; k++)
        box(
          [k * 0.038, -0.155 + 0.0065 * k * k, 0.655],
          [0.039, 0.039, 0.013],
          aqua,
          0.006,
          [],
          -1,
          1,
        );
      cylinder([0, 0.621, 0], 0.133, 0.108, ember);
      cylinder([0, 0.817, 0], 0.035, 0.371, metal);
      ball([0, 1.036, 0], 0.147, yellow, 0.52);
      hoop([0, 0.961, 0], 0.074, 0.031, gold);
    });
  });
  return model;
}
