"use strict";

function drawWool(canvas, rows, keys, gray) {
  const c = canvas.getContext("2d");
  canvas.style.filter = gray ? "grayscale(1)" : "none";
  const rgb = key => "rgb(" + key.color.join(",") + ")";
  const dark = gray ? "#191919" : "#290e28";
  const cream = gray ? "#fff" : "#fff8e7";
  c.lineJoin = c.lineCap = "round";

  function stroke(path, ink, size) {
    c.strokeStyle = ink;
    c.lineWidth = size;
    c.stroke(new Path2D(path));
  }
  function fill(path, ink) {
    c.fillStyle = ink;
    c.fill(new Path2D(path));
  }
  function shade(draw) {
    c.save();
    c.shadowBlur = 17;
    c.shadowOffsetX = 5;
    c.shadowOffsetY = 13;
    c.shadowColor = "#16091a55";
    draw();
    c.restore();
  }
  function dot(x, y, r, ink) {
    c.fillStyle = ink;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }

  // The same glyph sits on a ball of wool and every stitch using that yarn.
  function mark(key, x, y, scale) {
    if (!key.mark) return;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    if (key.mark === "ring") {
      dot(0, 0, 19, dark);
      dot(0, 0, 15, cream);
      dot(0, 0, 7, dark);
    }
    if (key.mark !== "ring") {
      const shape = key.mark === "cross" ? "M-12 0H12M0 -12V12" : "M-13 0H13";
      stroke(shape, dark, 17);
      stroke(shape, cream, 9);
    }
    c.restore();
  }

  function strand(path, key, size) {
    stroke(path, dark + "77", size + 4);
    stroke(path, rgb(key), size);
    c.save();
    c.translate(-size * .11, -size * .19);
    stroke(path, "#ffffff4d", size * .24);
    c.restore();
  }

  function skein(x, y, key, flip) {
    c.save();
    c.translate(x, y);
    c.scale(flip, 1);
    const wool = rgb(key);
    shade(() => dot(0, 0, 151, wool));
    c.save();
    c.clip();
    for (let i = -12; i <= 12; i++) {
      const t = i * 16;
      strand("M-181 " + (t - 55) + " Q20 " + (t + 66) + " 166 " + (t + 8), key, 15);
    }
    for (let i = 0; i < 12; i++) {
      const t = i * 16;
      strand("M" + (90 - t) + " -165 Q" + (16 - t) + " -2 " + (-166 - t / 2) + " " + (84 - t), key, 16);
    }
    for (let i = 0; i < 10; i++) {
      const t = i * 13;
      strand("M" + (184 - t) + " -141 Q" + (12 - t) + " -19 " + (-17 - t) + " 165", key, 15);
    }
    const light = c.createRadialGradient(-48, -54, 20, 0, 0, 151);
    light.addColorStop(0, "#ffffff36");
    light.addColorStop(.48, "#ffffff00");
    light.addColorStop(.8, dark + "35");
    light.addColorStop(1, dark + "98");
    dot(0, 0, 152, light);
    c.restore();
    mark(key, 0, 0, 3.6);
    c.restore();
  }

  function stitch(key, x, y) {
    c.save();
    c.translate(x, y);
    const wool = rgb(key);
    fill("M-25 -26Q-27 -35 0 -23Q26 -35 25 -26V17L0 32L-25 17Z", wool);
    stroke("M-22 -22Q-10 -17 0 17Q10 -17 22 -22", dark + "90", 23);
    for (const side of [1, -1]) {
      c.save();
      c.scale(side, 1);
      stroke("M21 -23Q10 -12 8 14L3 23", wool, 21);
      stroke("M20 -22Q8 -10 5 15", "#fff7d839", 5);
      stroke("M24 -16Q15 -8 13 17", dark + "47", 5);
      for (let j = 0; j < 6; j++) {
        const yy = j * 6 - 18;
        const xx = 13 + .63 * (j - 4) ** 2;
        stroke("M" + xx + " " + yy + "l-12 2", dark + "39", 1.4);
      }
      c.restore();
    }
    c.restore();
  }

  c.fillStyle = gray ? "#e7e7e7" : "#f3dfb9";
  c.fillRect(0, 0, 1440, 960);
  for (let x = 0; x < 1440; x += 12) stroke("M" + x + " 0v960", "#31202e0b", 3);
  for (let y = 0; y < 960; y += 12) stroke("M0 " + y + "h1440", "#fff9dd55", 3);
  const top = keys[0];
  const accent = keys[1];
  shade(() => strand("M905 108C1001 104 965 388 1078 337Q1240 269 1283 317Q1338 350 1364 263", top, 18));
  shade(() => strand("M872 861C1014 917 1030 819 988 784C925 731 979 665 1108 701", accent, 18));
  shade(() => strand("M1216 657C1319 526 1406 563 1382 669Q1364 765 1381 828", accent, 18));

  // Knitted swatch with a wooden needle through the top loops.
  shade(() => fill("M63 114H909V863H63Z", dark));
  for (let r = rows.length - 1; r >= 0; r--) {
    for (let col = 0; col < rows[r].length; col++) {
      const key = rows[r][col] === "#" ? accent : top;
      stitch(key, 84 + col * 50.5, 143 + r * 58);
    }
  }
  const wood = gray ? "#797979" : "#ad5427";
  const tip = gray ? "#bbb" : "#ffc769";
  shade(() => fill("M33 79H923L1008 93L923 108H33Z", wood));
  fill("M33 82H918L993 92L925 93H33Z", tip);
  dot(34, 93, 22, wood);
  dot(28, 84, 8, tip);
  for (let col = 0; col < rows[0].length; col++) {
    const key = rows[0][col] === "#" ? accent : top;
    const x = 84 + 50.5 * col;
    strand("M" + (x - 9) + " 126q23 -32 13 -51", key, 22);
  }
  for (let r = 0; r < rows.length; r++) {
    for (let col = 0; col < rows[r].length; col++) {
      const key = rows[r][col] === "#" ? accent : top;
      mark(key, 84 + col * 50.5, 143 + r * 58, 1);
    }
  }
  skein(1188, 211, top, 1);
  skein(1188, 653, accent, -1);
}
