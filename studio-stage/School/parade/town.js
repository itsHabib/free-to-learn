// A woodcut sky for two sizes of poster. The face is a separate 3D scene.
function nightTown(g, w, h, x, y, size, print = false) {
  const tau = Math.PI * 2;
  let seed = 1975;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const scale = print ? w / 540 : Math.min(1.35, w / 970);
  function trail(d, stroke, width = 1, fill) {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (stroke) {
      g.lineWidth = width;
      g.strokeStyle = stroke;
      g.stroke(p);
    }
  }
  function disk(x, y, r, fill, stroke, width = 1) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.lineWidth = width;
      g.strokeStyle = stroke;
      g.stroke();
    }
  }
  function glow(x, y, r, start, end) {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, start);
    light.addColorStop(1, end);
    disk(x, y, r, light);
  }
  function star(x, y, k, color) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    trail(
      "M0-1 Q.04-.08 .78 0 Q.04.07 0 1 Q-.04.07-.78 0 Q-.04-.08 0-1",
      null,
      0,
      color,
    );
    g.restore();
  }
  function lantern(x, y, k, angle) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.rotate(angle);
    glow(0, 0, 52, "#fa6f2960", "#ee6d2000");
    trail(
      "M-1 18v6h2v-6M0 24v12m-1-9-3 8m2-9-1 10m4-9 1 9m0-10 2 9",
      "#c65227",
      0.95,
    );
    disk(0, 24, 1.5, "#ecad54");
    const paper = g.createLinearGradient(-14, 2, 14, 0);
    [
      "#782516",
      "#ec4018",
      "#ffa938",
      "#ffe17c",
      "#ff842d",
      "#c33014",
      "#732719",
    ].forEach((c, i) => paper.addColorStop(i / 6, c));
    trail("M-7-16C-16-12-17 11-7 16H7C17 12 16-12 7-16Z", null, 0, paper);
    for (let i = -12; i < 14; i += 4) {
      const a = Math.round(13 - (i * i) / 43);
      trail(`M${-a},${i}q${a},2 ${2 * a},0`, "#652315a0", 0.75);
    }
    trail("M-8-15h16m-16 31h16", "#1c2423", 4);
    trail("M-7-14h14m-14 29h14", "#fbad46", 1.2);
    star(1, 1, 6, "#fff2b3");
    g.restore();
  }
  g.save();
  const sky = g.createLinearGradient(0, 0, 0, h);
  ["#081b22", "#0c2a30", "#10363b", "#286465", "#153637"].forEach((c, i) =>
    sky.addColorStop(i / 4, c),
  );
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  glow(x, y, size * 0.94, "#3d9e8a9e", "#18625b00");
  const r = size * 0.452;
  disk(x, y, r, "#2a666459", "#edc77c8d", 1.25);
  disk(x, y, r - 6, "#14434966", "#edc77c46", 0.9);
  g.save();
  g.translate(x, y);
  for (let i = 0; i < 120; i++) {
    const major = i % 10 === 0;
    g.fillStyle = major ? "#ffd4869a" : "#fed4894d";
    g.fillRect(-0.65, -r - 3, 1.2, major ? -8 : -2.5);
    g.rotate(tau / 120);
  }
  g.restore();
  for (let i = 0; i < Math.round((65 * w) / h) + 58; i++) {
    const a = w * random(),
      b = h * random() * 0.88;
    const focus = Math.abs(a - x) < size * 0.66 || print;
    disk(a, b, random() * 1.1 + 0.28, focus ? "#ffda8396" : "#ffe0aa48");
    if (i % 9 === 0 && focus) star(a, b, random() * 4 + 2, "#fcda948f");
  }
  for (const side of [-1, 1]) {
    star(x + side * r, y, 11, "#ffdc94");
    disk(x + side * r, y, 13, null, "#edbf7250", 1);
  }
  if (print || w > 970) {
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const fx = print ? i * 0.062 + 0.038 : i * 0.046 + 0.29;
        const sx = side === 1 ? w - fx * w : w * fx;
        const sy =
          (print ? 0.245 : 0.107) * h +
          [0, 33, -24][i] * scale +
          side * 9 * scale;
        const k = [0.62, 0.92, 0.46][i] * scale;
        trail(`M${sx},0V${sy}`, "#b9955557", 0.85 * scale);
        disk(sx, sy - 25 * k, 2 * k, "#edb668");
        lantern(sx, sy, k, side * 0.06);
      }
  }

  // Ink-wash hills, bands of mist and tiny lit windows.
  const bottom = print ? h * 0.97 : h;
  const unit = print ? w / 690 : Math.min(1.6, Math.max(0.65, w / 1180));
  g.save();
  g.translate(0, bottom);
  g.scale(unit, unit);
  const width = w / unit;
  for (let i = 0; i < 3; i++) {
    const land = new Path2D();
    land.moveTo(-10, 70);
    for (let px = -10; px < width + 130; px += 8) {
      const py =
        -130 +
        i * 35 +
        34 * Math.sin(px * 0.013 + i * 1.34) -
        Math.sin(px * 0.04) * 7 +
        random() * 6 +
        30 * Math.sin((Math.PI * px) / width);
      land.lineTo(px, py);
    }
    land.lineTo(width + 150, 70);
    g.fillStyle = ["#205054", "#194248", "#102d35"][i];
    g.fill(land);
    if (i === 0)
      for (let j = 0; j < 46; j++) {
        g.fillStyle = "#84b69722";
        g.fillRect(
          width * random() - 140,
          -135 + random() * 90,
          100 + random() * 210,
          1 + random() * 3,
        );
      }
  }
  function pavilion(px, base, k, floors, wide) {
    g.save();
    g.translate(px, base);
    g.scale(k, k);
    const roof = "#071e25";
    for (let level = 0; level < floors; level++) {
      const a = wide - level * 4;
      g.fillStyle = "#0b2026";
      g.fillRect(-a + 7, -27, 2 * a - 14, 29);
      for (let j = 10 - a; j < a - 11; j += 5) {
        if (random() < 0.34) continue;
        g.fillStyle = ["#fa633bb8", "#ffc061bc", "#ffcf7b69"][
          Math.floor(random() * 3)
        ];
        g.fillRect(j, -18, 3, 7);
      }
      trail(`M${-a} -7H${a} M${-a + 2} -4H${a - 2}`, "#060f17", 3);
      trail(
        `M${-a - 6} -30 Q${-a} -22 -6 -42 H6 Q${a} -22 ${a + 6} -30 L${a} -21H${-a}Z`,
        "#0d2329",
        0.7,
        roof,
      );
      trail(
        `M${-a - 3} -28 Q${-a} -24 -6 -41 M6 -41 Q${a} -24 ${a + 3} -28`,
        "#47706a",
        1,
      );
      g.translate(0, -29);
    }
    if (floors > 1) {
      trail("M0-8V-39M-4-18h8m-7-5h6m-5-5h4", roof, 2);
      disk(0, -34, 2, roof);
    }
    g.restore();
  }
  for (let px = 0; px < width; px += 34)
    pavilion(px + 9, 10, 0.8 + random() * 0.44, 1, 18 + random() * 25);
  pavilion(0.09 * width, 0, 0.94, 4, 41);
  pavilion(0.87 * width, 0, 0.86, 3, 38);
  if (print) pavilion(0.77 * width, 0, 1.04, 4, 43);
  for (const side of [1, -1]) {
    g.save();
    if (side < 0) {
      g.translate(width, 0);
      g.scale(-1, 1);
    }
    const reach = Math.min(398, width * 0.37);
    trail(`M-8-130 Q${reach * 0.46} 6 ${reach} -36`, "#071d24", 2);
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.12) / 11;
      const ay = (1 - t) ** 2 * -130 + 2 * (1 - t) * t * 6 - 36 * t * t;
      lantern(t * reach, ay + 6, 0.84 - t * 0.51, 0.03 + t * 0.07);
    }
    g.restore();
  }
  g.fillStyle = "#071b22";
  g.fillRect(0, -11, width + 1, 90);
  g.restore();
  for (let i = 0; i < Math.min(38000, (w * h) / 22); i++) {
    g.fillStyle = i % 2 ? "#b6b8a711" : "#0c142214";
    g.fillRect(
      random() * w,
      random() * h,
      random() * 1.3 + 1,
      random() * 1.2 + 0.5,
    );
  }
  g.restore();
}
