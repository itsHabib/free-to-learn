// The ridge is drawn once. Scrubbing moves the fox between the two cached layers.
// Every screen uses the same world coordinates and the same animation clock.
(function (root) {
  "use strict";
  const M = root.Trail;
  const W = M.width,
    H = M.height;
  const PI = Math.PI,
    TAU = 2 * PI;
  const { sin, cos } = Math;

  function noise(seed) {
    let n = seed;
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function gradient(c, x, y, u, v, stops) {
    const ramp = c.createLinearGradient(x, y, u, v);
    stops.forEach((color, i) =>
      ramp.addColorStop(i / (stops.length - 1), color),
    );
    return ramp;
  }
  function path(c, d, fill, stroke, size = 1) {
    const p = typeof d === "string" ? new Path2D(d) : d;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = size;
      c.stroke(p);
    }
  }
  function dot(c, x, y, r, color, yr = r, a = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r, yr, a, 0, TAU);
    c.fill();
  }
  function disk(c, x, y, r, stops) {
    const g = c.createRadialGradient(x, y, 1, x, y, r);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    dot(c, x, y, r, g);
  }
  function line(c, d, color, w = 2) {
    path(c, d, null, color, w);
  }

  // Each branch has a dark shelf and a smaller broken line of snow.
  function spruce(c, x, y, h, shade, frost, rand, lush = false) {
    c.save();
    c.translate(x, y);
    c.scale(h / 300, h / 300);
    const lean = (rand() - 0.5) * 0.13;
    c.transform(1, 0, lean, 1, 0, 0);
    path(c, "M-5 3L0 -300L6 3Z", shade);
    const layers = lush ? 16 : 10;
    const width = 0.8 + rand() * 0.72;
    for (let i = layers; i >= 0; i--) {
      const f = i / layers,
        t = -301 + f * 225;
      for (const dir of [-1, 1]) {
        const end = dir * (6 + f * (32 + rand() * 22)) * width;
        const down = 18 + f * (19 + rand() * 11);
        const branch = new Path2D();
        branch.moveTo(0, t);
        branch.lineTo(end * 0.55, t + down * 0.68);
        branch.lineTo(end, t + down);
        for (let j = 7; j >= 1; j--) {
          const a = j / 8;
          branch.lineTo(end * a, t + down * (0.48 + a * 0.56) + rand() * 10);
          branch.lineTo(
            end * (a - 0.04),
            t + down * (0.45 + a * 0.68) + rand() * 16,
          );
        }
        branch.lineTo(0, t + down * 0.7);
        path(c, branch, shade);
        if (frost && rand() > 0.25) {
          const snow = new Path2D();
          snow.moveTo(0, t + 2);
          snow.quadraticCurveTo(
            end * 0.55,
            t + down * 0.65,
            end * 1.01,
            t + down,
          );
          snow.lineTo(end * 0.9, t + down + 3);
          snow.quadraticCurveTo(
            end * 0.65,
            t + down + 5,
            end * 0.48,
            t + down * 0.72 + 3,
          );
          snow.lineTo(end * 0.3, t + down * 0.62 + 5);
          snow.lineTo(0, t + down * 0.41);
          path(c, snow, frost);
        }
      }
    }
    c.restore();
  }

  function ridge(c, peaks, fill, light, rand) {
    const p = new Path2D();
    p.moveTo(-5, H);
    for (let i = 1; i < peaks.length; i++) {
      const [ax, ay] = peaks[i - 1],
        [bx, by] = peaks[i];
      for (let x = ax; x < bx; x += 3) {
        const t = (x - ax) / (bx - ax);
        p.lineTo(
          x,
          ay +
            t * (by - ay) +
            rand() * 4 +
            2 * sin(x * 0.3) +
            3 * sin(x * 0.11),
        );
      }
    }
    p.lineTo(W + 4, H);
    p.closePath();
    path(c, p, fill);
    c.save();
    c.clip(p);
    for (let i = 1; i < peaks.length - 1; i++) {
      const [x, y] = peaks[i];
      if (y > peaks[i + 1][1]) continue;
      let side = x < 446 ? 1 : -1;
      for (let j = 0; j < 7; j++) {
        const xx = x + side * rand() * 80;
        const yy = y + rand() * 21 - 9;
        const d = side * (20 + rand() * 96);
        const drop = 40 + rand() * 106;
        c.globalAlpha = 0.3 + rand() * 0.6;
        path(
          c,
          `M${xx} ${yy} l${d} ${drop * 0.43} l${-d * 0.45} -5 l${d * 0.19} ${drop * 0.31} l${-d * 0.57} ${drop * 0.26} l${d * 0.16} ${-drop * 0.45}Z`,
          light,
        );
      }
    }
    c.restore();
  }

  function dawn(c, r) {
    c.fillStyle = gradient(c, 0, -20, 0, 330, [
      "#233065",
      "#625a93",
      "#b889aa",
      "#f9b19c",
      "#ffe1ad",
    ]);
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 155; i++) {
      const x = r() * W,
        y = r() * 166;
      dot(c, x, y, 0.3 + r(), `rgba(255,249,227,${r() * 0.72})`);
    }
    disk(c, 430, 198, 290, [
      "#fff4cfe8",
      "#ffc889a6",
      "#ffae8b40",
      "#f4848700",
    ]);
    dot(c, 430, 196, 67, "#fff4cd");
    for (let i = 0; i < 30; i++) {
      const x = r() * 1300 - 90,
        y = 86 + r() * 156,
        l = r() * 180 + 20;
      c.globalAlpha = r() * 0.38;
      path(
        c,
        `M${x - l} ${y} q${l * 0.6} -10 ${l} -5 t${l * 0.9} 1Z`,
        "#ffd9b8",
      );
    }
    c.globalAlpha = 1;
    ridge(
      c,
      [
        [-3, 170],
        [80, 123],
        [152, 174],
        [227, 152],
        [372, 256],
        [504, 202],
        [577, 236],
        [662, 158],
        [706, 174],
        [835, 93],
        [917, 181],
        [977, 164],
        [1160, 276],
        [1210, 220],
      ],
      gradient(c, 0, 120, 0, 310, ["#8e769c", "#c395ae", "#e3aeaf"]),
      "#ffe2c4",
      r,
    );
    ridge(
      c,
      [
        [-3, 204],
        [88, 166],
        [158, 212],
        [219, 211],
        [374, 292],
        [447, 259],
        [550, 279],
        [720, 201],
        [794, 222],
        [898, 170],
        [1125, 249],
        [1210, 215],
      ],
      gradient(c, 0, 180, 0, 320, ["#665e91", "#8f81a9", "#cba3b9"]),
      "#e1b8ba",
      r,
    );
    // A frozen river catches a sliver of the sun.
    c.fillStyle = gradient(c, 0, 282, 0, 410, [
      "#f3bca9",
      "#bec0d6",
      "#8b96c5",
    ]);
    c.fillRect(0, 284, W, 225);
    for (let i = 0; i < 96; i++) {
      const x = (r() - 0.5) * (i * 1.3 + 32) + 430;
      dot(c, x, 287 + i * 0.69, r() * 27 + 4, "#fff2ba90", r() + 0.6);
    }
    for (let i = 0; i < 3; i++) {
      const y = (x) =>
        297 +
        i * 49 -
        ((x - 453) ** 2 / 3700) * (0.63 + i * 0.19) +
        sin(x / 90 + i * 1.8) * (14 + i * 5);
      const color = ["#645d89", "#455080", "#253e6b"][i];
      const p = new Path2D();
      p.moveTo(-2, H);
      for (let x = 0; x <= W + 6; x += 5) p.lineTo(x, y(x));
      p.lineTo(W + 6, H);
      path(c, p, color);
      for (let x = -10; x < W + 20; x += 4 + r() * (9 + i * 7)) {
        const h =
          (18 + i * 15 + r() * (28 + i * 15)) * (1 + Math.abs(450 - x) / 500);
        spruce(c, x, y(x) + 7, h, color, i > 0 ? "#c4c0da44" : null, r);
      }
      c.fillStyle = gradient(c, 0, 210 + i * 33, 0, 380 + i * 38, [
        "#bface600",
        "#ffe7dd54",
      ]);
      c.fillRect(0, 180, W, 400);
    }
    disk(c, 428, 276, 217, ["#ffbf8b91", "#ffbb8a27", "#ffbd7800"]);
    // Violet-blue spruces frame the clearing.
    for (const [x, h] of [
      [14, 491],
      [113, 376],
      [165, 430],
      [204, 264],
      [256, 298],
      [314, 222],
      [600, 183],
      [655, 240],
      [725, 263],
      [874, 371],
      [917, 260],
      [969, 312],
      [1066, 409],
      [1135, 346],
      [1210, 511],
    ]) {
      spruce(c, x, 451 + 22 * cos(x / 70), h, "#20365c", "#9dafd1a0", r, true);
    }
    for (let i = 0; i < 70; i++) {
      const x = r() * W;
      spruce(
        c,
        x,
        443 + sin(x / 90) * 14,
        27 + 90 * r(),
        "#334c79",
        "#bcdaf0a1",
        r,
      );
    }
    const fog = gradient(c, 0, 245, 0, 451, [
      "#cad6fa00",
      "#b0c3e340",
      "#d3e8ff9c",
    ]);
    c.fillStyle = fog;
    c.fillRect(0, 245, W, 250);
  }

  function snowBank(c, r) {
    const p = new Path2D();
    p.moveTo(-5, H);
    for (let x = -4; x < W + 6; x += 4)
      p.lineTo(x, M.snow(x) - 58 + sin(x * 0.019) * 9);
    p.lineTo(W + 4, H);
    p.closePath();
    path(
      c,
      p,
      gradient(c, 0, 377, 0, 650, ["#ebedfb", "#afc6e8", "#739ad2", "#4869a7"]),
      "#fff5f5",
      3,
    );
    c.save();
    c.clip(p);
    for (let i = 0; i < 360; i++) {
      const x = r() * W,
        y = 380 + r() * 200;
      dot(
        c,
        x,
        y,
        3 + 70 * r(),
        r() > 0.6 ? "#fff3d839" : "#485e9a24",
        r() * 3 + 0.5,
        sin(x / 130) * 0.05,
      );
    }
    const glow = gradient(c, 264, 490, 610, 415, [
      "#eff4ff05",
      "#ffe4c5c9",
      "#fff8e304",
    ]);
    c.fillStyle = glow;
    c.fillRect(0, 360, 712, 220);
    for (const [x, w] of [
      [-100, 350],
      [328, 42],
      [530, 88],
      [792, 55],
      [946, 100],
      [1098, 230],
    ]) {
      const y = M.snow(x) - 52;
      path(
        c,
        `M${x} ${y}l${w} -11l${x < 400 ? -345 : 485} 270h${-w * 1.5}Z`,
        "#5061a832",
      );
    }
    c.restore();
    for (let i = 0; i < 160; i++) {
      const x = r() * W;
      const y = M.snow(x) + 10 + r() * 90;
      const s = r() * 2 + 0.5;
      dot(c, x, y, s, "#dadeffac", s * 0.63);
    }
    for (const x of [91, 232, 564, 883, 1118]) {
      const y = M.snow(x) - 31;
      for (let j = 0; j < 8; j++) {
        const dx = (r() - 0.5) * 39,
          dy = -r() * 27;
        line(
          c,
          `M${x} ${y}q${dx * 0.6} ${dy * 0.9} ${dx} ${dy}`,
          "#4c598f",
          1.8,
        );
        dot(c, x + dx, y + dy, 2.4, "#9c4755");
      }
    }
  }

  function near(c, r) {
    // The solid section of this trunk at the fox's shoulder spans [740, 820).
    c.fillStyle = gradient(c, 740, 0, 820, 0, [
      "#74465c",
      "#342646",
      "#1a2246",
      "#151e3f",
    ]);
    path(
      c,
      "M720 -8H821L818 182L820 330V477L845 501Q792 522 710 499L740 473V331L737 191Z",
      c.fillStyle,
    );
    for (let j = 0; j < 38; j++) {
      const x = 742 + r() * 75,
        y = r() * 463;
      const h = Math.min(48 + r() * 168, 490 - y);
      line(
        c,
        `M${x} ${y}q-4 ${h * 0.63} 0 ${h}`,
        r() > 0.42 ? "#0d153a94" : "#eac9bc23",
        r() * 4,
      );
    }
    line(c, "M722 0L739 330V474", "#ffb789", 3);
    // Sweeping branches are well above the marker.
    path(
      c,
      "M759 105Q687 106 611 68L549 63Q665 95 726 122L753 142Z",
      "#222544",
    );
    path(c, "M774 204Q887 169 965 113Q890 149 801 166Z", "#141f40");
    for (const [x, y, dir, count] of [
      [731, 114, -1, 9],
      [817, 178, 1, 11],
      [801, 38, 1, 20],
      [36, 84, 1, 15],
      [1220, 125, -1, 14],
    ]) {
      for (let i = 0; i < count; i++) {
        const a = x + dir * i * 21,
          b = y - i * 6;
        const s = 17 + 42 * r();
        path(
          c,
          `M${a} ${b - 23}q${dir * s} -38 ${dir * s * 1.6} -12l${dir * s} 14l${-dir * 12} 1l${dir * 19} 13q${-dir * s} -10 ${-dir * s * 1.7} 10l${dir * 10} -11l${-dir * s} 12Z`,
          "#1b284d",
        );
        dot(c, a + dir * s * 0.78, b - 23, s, "#52608c", 8, -dir * 0.16);
      }
    }
    for (const [x, h] of [
      [-45, 690],
      [1174, 575],
      [1277, 698],
    ]) {
      spruce(c, x, 542, h, "#122344", "#5575a1", r, true);
    }
    const p = new Path2D(
      "M0 476Q124 505 243 540C402 597 641 481 753 501Q981 542 1200 457V661H0Z",
    );
    path(
      c,
      p,
      gradient(c, 0, 492, 0, 665, ["#b4c9ee", "#628cbe", "#243e6f"]),
      "#d0dcff",
      4,
    );
    for (const [x, y, h] of [
      [40, 644, 220],
      [84, 620, 127],
      [153, 665, 110],
      [191, 659, 96],
      [700, 677, 131],
      [834, 669, 188],
      [925, 632, 102],
      [1031, 616, 181],
      [1160, 630, 247],
    ]) {
      spruce(c, x, y, h, "#17294e", "#7194bf", r, true);
    }
    path(
      c,
      "M0 547Q163 568 298 613T630 610Q916 542 1200 555V661H0Z",
      "#183059",
    );
    for (let x = -33; x < 1290; x += 4 + r() * 8) {
      const y = 610 + 30 * cos((x - 406) / 161) + sin(x / 55) * 20;
      const h = 10 + r() * 46;
      line(
        c,
        `M${x} ${y + 45}q0 -33 ${sin(x) * 28} ${-h - 30}`,
        "#122449",
        r() * 4 + 2,
      );
      if (r() > 0.86) dot(c, x + sin(x) * 28, y + 15 - h, 4.5, "#ff755f");
    }
    path(c, "M0 579Q213 622 514 641Q771 640 1200 578V662H0Z", "#102243");
  }

  // A trot alternates the diagonal pairs. The planted paw slides back in local
  // coordinates while the body moves forward, keeping the foot on the ridge.
  function animal(c, x, time) {
    const phase = (time / 10) * TAU * 1.25;
    const y = M.snow(x);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan((M.snow(x + 28) - M.snow(x - 28)) / 56));
    const lift = 2.5 * cos(2 * phase);
    dot(c, -29, 6, 87, "#17245672", 7);
    dot(c, -25, 3, 62, "#16264c4c", 4);
    function leg(hind, near) {
      const step = phase + (hind ? PI : 0) + (near ? 0 : PI);
      const a = (((step / TAU) % 1) + 1) % 1;
      const forward = (a < 0.5 ? 1 - 4 * a : -cos((a - 0.5) * TAU)) * 18;
      const raise = a > 0.5 ? 12 * sin((a - 0.5) * TAU) : 0;
      const hip = hind ? -57 : 5;
      const foot = hip + forward + (hind ? -6 : 0);
      const ankle = foot + (hind ? -6 : -4);
      const bend = hip + forward * 0.25 + (hind ? 8 : -7);
      c.lineCap = "round";
      line(
        c,
        `M${hip} ${-52 + lift}L${bend} -31L${ankle} ${-16 - raise}`,
        near ? "#b4381a" : "#672534",
        hind ? 16 : 11,
      );
      line(
        c,
        `M${(bend + ankle) / 2} ${-24 - raise * 0.5}L${ankle} ${-16 - raise}L${foot} ${-raise}l6 0`,
        near ? "#362032" : "#261d33",
        7,
      );
      dot(c, foot + 3, -raise, 6, near ? "#362032" : "#261d33", 3.5);
    }
    leg(true, false);
    leg(false, false);
    c.save();
    c.translate(0, lift);
    c.save();
    c.translate(-61, -54);
    c.rotate(-0.12 + sin(phase) * 0.115);
    path(
      c,
      "M5 -11C-41 -15 -43 24 -106 11Q-98 21 -88 24L-95 25Q-61 48 -30 25Q-13 18 1 16Z",
      gradient(c, -22, -13, -22, 33, ["#ffad3f", "#f45b20", "#b93322"]),
    );
    path(
      c,
      "M-106 11Q-89 15 -69 12L-75 17L-64 17L-72 21L-60 22L-73 25L-66 31L-60 34Q-82 34 -95 25L-88 24Q-98 21 -106 11Z",
      "#fff1ce",
    );
    c.restore();
    path(
      c,
      "M-76 -45Q-86 -68 -61 -72C-42 -76 -21 -63 4 -84L25 -62Q19 -37 3 -32C-24 -40 -27 -23 -56 -28Q-74 -29 -76 -45Z",
      gradient(c, 0, -78, 0, -24, ["#ff9c3d", "#fb5816", "#cb3719", "#822832"]),
    );
    path(
      c,
      "M-48 -38Q-34 -42 -9 -45Q6 -56 16 -65L19 -45Q-2 -24 -48 -38Z",
      "#ffd69e",
    );
    c.restore();
    leg(true, true);
    leg(false, true);
    c.translate(0, lift);
    path(
      c,
      "M-72 -38Q-74 -65 -54 -66Q-31 -61 -48 -32L-51 -25L-60 -33Z",
      gradient(c, 0, -67, 0, -26, ["#f97828", "#d34219", "#b4381a"]),
    );
    path(c, "M-8 -65Q-17 -41 0 -31L9 -29L13 -60Z", "#db4516");
    // Cheek, ears and mask
    path(c, "M13 -85L37 -109L33 -80L49 -68L60 -67L49 -57L22 -59Z", "#713033");
    path(
      c,
      "M-25 -65Q-4 -75 -11 -113L13 -95Q31 -95 36 -79L47 -70L60 -67Q52 -59 41 -57L18 -49L6 -41L-2 -55L-13 -52L-8 -61Z",
      gradient(c, 0, -106, 0, -51, ["#ffb642", "#fe731e", "#ec3d14"]),
    );
    path(c, "M-11 -113L-6 -88L4 -82L9 -95Z", "#4b2532");
    path(c, "M-6 -103L-3 -91L3 -88Z", "#ffa38b");
    path(
      c,
      "M-15 -66Q8 -61 13 -71Q25 -78 39 -70L55 -65Q50 -57 35 -55L21 -45L21 -51L12 -40L5 -52L-5 -54L-1 -59Z",
      "#fff4d8",
    );
    path(c, "M22 -80L33 -77L30 -73Q25 -73 22 -80Z", "#201933");
    dot(c, 29, -76, 1.1, "#fffde5");
    path(c, "M51 -68L61 -69L58 -63L54 -63Z", "#1a1832");
    line(c, "M-68 -69Q-60 -76 -44 -72M-35 -72L-21 -73L-12 -78", "#ffc075", 1.7);
    c.restore();
  }

  function layer(build, seed) {
    const image = document.createElement("canvas");
    image.width = W * 2;
    image.height = H * 2;
    const c = image.getContext("2d");
    c.scale(2, 2);
    build(c, noise(seed));
    return image;
  }
  let back, front, dust;

  function background() {
    if (back) return;
    back = layer((c, r) => {
      dawn(c, r);
      snowBank(c, r);
    }, 91);
    front = layer(near, 67);
    dust = layer((c, r) => {
      for (let i = 0; i < 1730; i++) {
        const x = r() * W,
          y = r() * H;
        dot(
          c,
          x,
          y,
          0.3 + r() ** 4 * 2.3,
          `rgba(251,248,254,${r() * 0.7 + 0.1})`,
        );
      }
    }, 31);
  }
  function mark(c, f, s) {
    if (!f.visible) return;
    const { middle, tip } = f.box;
    const scale = s.card / 204;
    const y = M.snow(f.x) - 64 - 2 * cos(f.image * PI * 0.5);
    const top = Math.max(92, y - 130 * scale);
    c.save();
    c.lineJoin = "round";
    const leader = `M${tip} ${y}L${tip} ${top + 54 * scale}L${middle} ${top}`;
    line(c, leader, "#142737", 5 * scale);
    line(c, leader, "#fff3ce", 2.6 * scale);
    dot(c, tip, y, 11 * scale, "#182232");
    dot(c, tip, y, 8 * scale, "#fcf4d6");
    dot(c, tip, y, 4 * scale, "#e04d22");
    c.translate(middle, top);
    c.scale(scale, scale);
    c.beginPath();
    c.roundRect(-102, -27, 204, 54, 13);
    c.fillStyle = "#fff7de";
    c.fill();
    c.strokeStyle = "#202638";
    c.lineWidth = 2;
    c.stroke();
    dot(c, -77, 0, 8, "#da4b1a");
    c.font = "bold 21px Arial,sans-serif";
    c.fillStyle = "#132447";
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.fillText("Fox    " + (f.reported / 10).toFixed(2) + " s", -58, 1);
    c.restore();
  }

  function draw(canvas, state, rules) {
    background();
    const pixels = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const wide = Math.min(
      W * 2,
      Math.round((canvas.clientWidth || 700) * pixels),
    );
    const hi = Math.round((wide * H) / state.span);
    if (wide !== canvas.width || hi !== canvas.height) {
      canvas.width = wide;
      canvas.height = hi;
    }
    const local = {
      ...state,
      card: Math.max(
        136,
        Math.min(318, (138 * state.span) / (canvas.clientWidth || 700)),
      ),
    };
    const f = M.observe(local, rules);
    const c = canvas.getContext("2d", { alpha: false });
    c.setTransform(wide / state.span, 0, 0, hi / H, 0, 0);
    c.save();
    c.translate(-f.left, 0);
    c.drawImage(back, 0, 0, W, H);
    animal(c, f.x, f.image);
    c.drawImage(front, 0, 0, W, H);
    c.drawImage(dust, 0, 0, W, H);
    c.restore();
    if (state.mark !== false) mark(c, f, local);
    return f;
  }
  root.drawTrail = draw;
})(globalThis);
