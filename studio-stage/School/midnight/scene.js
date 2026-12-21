// The world uses 1,200 by 600 units. Phones see a shorter length of track.
// Bright envelopes are painted in the same coordinates as the jumps.
const NightTrain = (() => {
  function envelope(c, high) {
    const line = (points, fill, width = 2.8, color = "#562633") => {
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (fill) {
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };
    const shine = c.createRadialGradient(0, 0, 16, 0, 0, 71);
    shine.addColorStop(0, high ? "#ffc75c83" : "#58ffe877");
    shine.addColorStop(1, high ? "#ffac4a00" : "#58ffe800");
    c.fillStyle = shine;
    c.fillRect(-72, -72, 144, 144);
    c.lineJoin = "round";
    c.lineCap = "round";
    if (high)
      for (const sign of [1, -1]) {
        c.save();
        c.scale(sign, 1);
        line(
          [
            [23, -6],
            [55, -20],
            [48, -8],
            [51, -7],
            [43, 3],
            [45, 5],
            [28, 12],
          ],
          "#fff1c2",
          3.5,
        );
        line(
          [
            [32, 1],
            [47, -8],
          ],
          null,
          2.7,
          "#e59d41",
        );
        c.restore();
      }
    c.save();
    c.rotate(-0.07);
    c.beginPath();
    c.roundRect(-33, -22, 66, 45, 5);
    c.fillStyle = "#ffd477";
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = "#421d39";
    c.stroke();
    line(
      [
        [-31, 19],
        [0, -6],
        [31, 19],
      ],
      "#ffeaab",
      2.3,
      "#ca6922",
    );
    line(
      [
        [-31, -19],
        [0, 5],
        [31, -19],
      ],
      "#fff9d1",
      3,
      "#bb5b20",
    );
    c.beginPath();
    c.arc(0, 3, 11, 0, 2 * Math.PI);
    c.fillStyle = high ? "#d83933" : "#00665b";
    c.fill();
    c.strokeStyle = "#fff1ad";
    c.lineWidth = 1.5;
    c.stroke();
    line(
      high
        ? [
            [-4, 5],
            [0, 1],
            [4, 5],
          ]
        : [
            [-4, 3],
            [4, 3],
          ],
      null,
      3.2,
      "#fff9cb",
    );
    c.restore();
  }

  function burst(c, x, y, age, still) {
    if (age < 0 || age >= 480) return;
    const t = age / 480;
    c.save();
    c.translate(x, y);
    c.globalAlpha = 1 - t * t;
    const radius = still ? 81 : 78 + 63 * Math.sqrt(t);
    for (let n = 0; n < 12; n++) {
      c.rotate(Math.PI / 6);
      c.fillStyle = n % 2 ? "#ffcf57" : "#fffcd4";
      c.beginPath();
      c.moveTo(0, radius - 12);
      c.lineTo(5, radius);
      c.lineTo(0, radius + 12);
      c.lineTo(-5, radius);
      c.fill();
    }
    c.restore();
  }
  function shadow(c, x, y) {
    c.save();
    c.translate(x + 3, 438);
    c.scale(1, 0.13);
    const r = 58 - y / 9;
    const g = c.createRadialGradient(0, 0, 6, 0, 0, r);
    g.addColorStop(0, "#221530c9");
    g.addColorStop(1, "#04021800");
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * Math.PI);
    c.fill();
    c.restore();
  }
  function trail(c, x, tape, time) {
    c.save();
    c.lineCap = "round";
    // Past movement only. The tail bends down before a queued jump.
    for (let i = 0; i < 14; i++) {
      const d = 12 + (14 - i) * 16,
        prev = time - d;
      if (prev < 0) continue;
      const { phase, y } = Rail.view(tape, prev);
      if (phase === null) continue;
      c.globalAlpha = 0.08 + i * 0.05;
      c.fillStyle = "#fff598";
      c.beginPath();
      c.arc(x - 26 - d * 0.46, 373 - y, 1 + i * 0.31, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
  }
  async function layer(name) {
    const img = new Image();
    img.src = name + ".svg";
    await img.decode();
    return img;
  }
  async function mount(box) {
    const [sky, town, near, train] = await Promise.all(
      ["sky", "town", "near", "train"].map(layer),
    );
    const scene = box.querySelector("#view");
    const c = scene.getContext("2d", { alpha: false });
    const actor = box.querySelector("#pip");
    const player = Pip.mount(actor.querySelector("canvas"));

    let w = 1200,
      ratio = 1;
    function tiles(img, tile, offset) {
      let x = -(offset % tile);
      // Round to physical pixels at seams to keep slivers of sky out.
      while (x < w) {
        const left = Math.round(x * ratio) / ratio;
        c.drawImage(
          img,
          left,
          0,
          Math.round((x + tile) * ratio) / ratio - left,
          600,
        );
        x += tile;
      }
    }
    const stamp = (high) => {
      const tmp = document.createElement("canvas");
      tmp.width = tmp.height = 288;
      const ctx = tmp.getContext("2d");
      ctx.scale(2, 2);
      ctx.translate(72, 72);
      envelope(ctx, high);
      return tmp;
    };
    const letters = [stamp(false), stamp(true)];
    const resize = () => {
      w = Math.round((600 * box.clientWidth) / box.clientHeight) || 1200;
      const h = Math.min(
        1200,
        Math.max(
          440,
          Math.round(box.clientHeight * Math.min(2, devicePixelRatio || 1)),
        ),
      );
      ratio = h / 600;
      scene.width = Math.round(w * ratio);
      scene.height = h;
    };
    resize();
    function draw(tape, time, frame, run, still) {
      const x = w < 960 ? 144 : 250;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.drawImage(sky, 0, 0, 1200, 600);
      // Each layer moves a different distance, as in Past the pines.
      tiles(town, 1800, still ? 0 : time * 0.03);
      tiles(near, 1800, (w < 960 ? 300 : 255) + (still ? 0 : time * 0.09));
      tiles(train, 1200, still ? 0 : time * 0.46);
      shadow(c, x, frame.y);
      if (!still) trail(c, x, tape, time);
      let hit = 0;
      for (const letter of tape.mail) {
        const age = time - letter.at;
        const left = x - age * 0.46,
          top = 378 - letter.target;
        if (age >= 0 && letter.touch && age < 480) {
          burst(c, x, top, age, still);
          hit = Math.max(hit, 1 - age / 380);
          continue;
        }
        if (left < -88 || left > w + 88) continue;
        c.save();
        c.globalAlpha = Math.min(1, Math.max(0, (w - left + 12) / 63));
        c.translate(left, top);
        if (age >= 0) {
          c.globalAlpha = 0.42;
          if (!still) c.rotate(-age / 250);
        }
        c.drawImage(letters[+letter.high], -72, -72, 144, 144);
        c.restore();
      }

      actor.style.left = (100 * (x - 86)) / w + "%";
      actor.style.top = (438 - frame.y - 148) / 6 + "%";
      player.draw({ time, phase: frame.phase, run, hit, still });
    }
    return { resize, draw };
  }
  return { mount };
})();
