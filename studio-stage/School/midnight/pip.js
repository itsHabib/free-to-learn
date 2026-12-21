// Pip from Light the toy robot, on a night shift. Stage supplies the solid
// shapes. Here the clock belongs to the game, so pausing freezes every joint.
const Pip = (() => {
  const { sin, cos, PI } = Math;
  const rad = PI / 180;
  const mix = (a, b, t) => a + (b - a) * t;

  // Coordinates in the game's 172-unit square. Y increases UP from the soles.
  // Both renderers use these pivots. The game moves the entire square in a jump.
  function pose({ time, phase, run, hit, still }, place) {
    const t = still ? 0 : time;
    const jump = phase === null ? 0 : sin(PI * phase);
    const reach = Math.min(1, jump * 1.6);
    const step = (2 * PI * t) / 350 - 1.2;
    const stride = run ? -sin(step) : 0;
    const bob = run ? -2 * cos(2 * step) : sin(t / 390);
    const hip = mix(run ? 32 + bob : 35, 35, reach);
    const lean = run ? 5 : 0;
    const x = 86 + lean;
    const head = hip + 57 + hit * 2;
    const tilt = (run ? -4 : 2) + jump * 8 + hit * 4 + bob * 0.55;
    const yaw = (run ? 34 : 26) - hit * 6;
    const flutter = (run ? 6 : 2) * sin(t / 86);

    function limb(side) {
      // The foot travels backwards at 460 units/s in the middle of contact.
      // On the return swing it folds up, with the heel leading the toe.
      const travel = side * stride;
      const swing = run ? Math.max(0, -side * cos(step)) : 0;
      const ankleX = mix(
        86 - side * (run ? 3 : 9) + travel * 25.6,
        86 - side * 34,
        reach,
      );
      const foot = mix(swing * (24 * travel - 12), side > 0 ? -41 : 23, reach);
      const lift = mix(swing * 14, side > 0 ? 16 : 10, jump);
      const clearance = (foot < 0 ? -17 : 11) * sin(foot * rad);
      const ankleY = 9 + Math.max(lift, clearance);
      const hipX = 86 - side * (run ? 5 : 7);
      // Bend the knee perpendicular to the hip-to-ankle line. Both struts
      // telescope the same amount as the boot passes beneath the body.
      const dx = ankleX - hipX,
        dy = hip - ankleY;
      const bend = mix(run ? 13 * (1 - travel * travel) : 3, 7, reach);
      const offset = bend / Math.hypot(dx, dy);
      const kneeX = (hipX + ankleX) / 2 + offset * dy;
      const kneeY = (hip + ankleY) / 2 + offset * dx;
      const depth = side * 10;
      function link(ax, ay, bx, by) {
        const angle = Math.atan2(bx - ax, ay - by) / rad;
        const scale = Math.hypot(bx - ax, ay - by) / 16;
        place("link", ax, ay, depth, angle, 0, 0, scale);
      }
      link(hipX, hip, kneeX, kneeY);
      link(kneeX, kneeY, ankleX, ankleY);
      place("knee", kneeX, kneeY, depth);
      place("boot", ankleX, ankleY, depth, foot, 67);

      // Swing the opposite arm forward. The far hand reaches for the letter.
      const shoulderX = x - side * (11 + 4 * reach);
      const shoulderY = hip + 20 + (side < 0 ? 6 * reach : 0);
      const rest = side > 0 ? -22 : 12;
      const upper = mix(
        run ? -21 - travel * 56 : rest,
        side > 0 ? -80 : 84,
        reach,
      );
      const lower =
        upper + mix(run ? 54 : side > 0 ? 40 : 66, side > 0 ? 15 : 32, reach);
      const elbowX = shoulderX + 16 * sin(upper * rad);
      const elbowY = shoulderY - 16 * cos(upper * rad);
      place("sleeve", shoulderX, shoulderY, 21 * side, upper);
      place("glove", elbowX, elbowY, 25 * side, lower);
    }

    limb(-1);
    place("tail", x - 12, hip + 30, -7, (run ? -11 : 22) + flutter - 9 * jump);
    place("bag", 56 + lean, hip + 14 - bob * 0.5, 1, 9 + flutter, -13);
    place("coat", x, hip + 13, 0, -lean * 1.6, 54);
    limb(1);
    place("scarf", x, hip + 30, 0, tilt * 0.5, 25);
    const blink = Math.min(1, 0.14 + Math.abs((t % 3600) - 2890) / 68);
    place("head", x, head, 0, tilt, yaw, 4);
    place(
      hit > 0.25 ? "happy" : "eyes",
      x,
      head,
      0,
      tilt,
      yaw,
      4,
      hit ? 1 : blink,
    );
  }

  // One mesh per rigid piece. Reuse both the left and right limbs.
  function model() {
    const mesh = Stage.mesh();
    const { box, cylinder, hoop, oval, group, points, faces } = mesh;
    const parts = {};
    function piece(name, make) {
      const start = faces.length;
      make();
      parts[name] = { offset: start * 2, count: faces.length - start };
    }
    const red = "ff3931",
      gold = "ffb21c",
      cream = "fff1c8",
      mint = "42fff6";
    const teal = "17d8d1",
      blue = "2645af",
      ink = "1c254c",
      steel = "6175a0";
    const ball = (at, r, tint) => oval(at, [r, r, r], tint);
    const bar = (at, size, tint, angle = 0, shine = 0.2) =>
      box(at, size, tint, 1.2, [0, 0, angle], shine, 1);

    function letter() {
      box([0, 0, 0], [16, 10.5, 2], cream, 1, [], 0.1, 2);
      for (const s of [-1, 1])
        bar([s * 3.6, 1.35, 1.1], [9.6, 1.45, 0.8], "d84827", s * 32);
    }

    piece("head", () => {
      // Enamel helmet, cream edge, smoked glass and two rosy cheeks.
      box([0, 0, 0], [71, 51, 45], teal, 17, [], 0.48, 6);
      box([0, 0, 14], [64, 42, 23], cream, 11, [], 0.24, 5);
      box([0, 0, 17.5], [61, 39, 21], "0a1731", 10, [], 0.18, 5);
      for (const s of [-1, 1]) {
        cylinder([s * 35, -1, -2], 13.5, 7, ink, [0, 0, 90]);
        cylinder([s * 39, -1, -2], 11, 6, gold, [0, 0, 90]);
        hoop([s * 42, -1, -2], 8, 1.2, cream, [0, 0, 90], 0.52, 24);
        cylinder([s * 42.5, -1, -2], 5, 2, ink, [0, 0, 90]);
        for (let i = 0; i < 2; i++)
          bar([s * (14 + 3.4 * i), -8.8, 28], [2.2, 4, 1.2], "ff7a6b", -23, -1);
      }
      for (let i = -2; i <= 2; i++)
        bar(
          [i * 2.55, -10 + i * i * 0.66, 28],
          [3.5, 2.2, 1.2],
          mint,
          i * 22,
          -1,
        );

      // A peaked mail cap. The badge and the letter in the bag share a stamp.
      group([0, 20, 0], [-3, 0, 5], () => {
        oval([0, 8, -2], [34, 11, 27], blue, [], 0.19, 36);
        box([0, 3, 1], [59, 11, 46], ink, 5);
        oval([0, -0.2, 19], [30, 2.7, 20], gold, [-8], 0.32, 32);
        oval([0, 1, 19], [31, 2.7, 21], "152955", [-8], 0.35, 32);
        bar([0, 5, 24], [49, 2.6, 2.5], gold);
        group([0, 8.5, 25], [-8], letter);
        oval([0, 18, -2], [4.2, 2.6, 4.2], gold);
      });
    });
    piece("eyes", () => {
      for (const x of [-13, 13]) {
        box([x, 2, 28.3], [8.2, 14.5, 6], mint, 3, [], -1, 3);
        oval([x - 1, 5, 31.3], [1.9, 2.2, 0.4], "ffffff", [], -1, 10);
      }
    });
    piece("happy", () => {
      for (const x of [-13, 13])
        for (const s of [-1, 1])
          bar([x + s * 3.1, 3, 28.6], [10, 4.5, 2], "ffe86a", -s * 42, -1);
    });
    piece("coat", () => {
      box([0, 0, 0], [39, 35, 31], teal, 11, [], 0.46);
      box([0, -3, 12], [28, 23, 10], cream, 5, [], 0.24, 3);
      box([0, -1, 17], [6.4, 33, 3], "9b482d", 1.4, [0, 0, -35], 0.12, 2);
      box([8, 13, 13], [7, 6, 10], "9b482d", 2, [0, 0, -35], 0.12, 2);
      bar([-1, -3, 19], [8, 6, 2], gold, -35);
    });
    piece("bag", () => {
      box([0, 0, 0], [24, 26, 21], "c96426", 5, [], 0.19);
      group([-1, 14, 2], [0, 0, 14], letter);
      box([0, 5, 7], [25, 15, 10], "ff9c29", 4, [], 0.16, 3);
      bar([0, -2, 12], [6, 10, 2], "85381e");
      bar([0, -2, 13], [5, 5, 2], gold);
    });
    piece("scarf", () => {
      oval([0, 0, 0], [24, 8, 21], red, [], 0.17, 26);
      oval([0, 3, 0], [23, 6, 22], "ff513d", [0, 0, 8], 0.16, 26);
      ball([-18, 1, 8], 7, red);
    });
    piece("tail", () => {
      // Fold the silk into a wave, with one gold stripe at its loose end.
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        for (const edge of [-1, 1]) {
          const wave = 2 * PI * u + 0.32 * edge;
          const tint = i >= 40 && i <= 42 ? [1, 0.76, 0.19] : [1, 0.17, 0.13];
          const k = points.length;
          points.push([
            -60 * u,
            6 * edge + 4 * sin(wave),
            3 * cos(wave),
            -sin(wave) * 0.6,
            edge * 0.35,
            1,
            ...tint,
            0.1,
          ]);
          if (edge === 1 && i) faces.push(k - 3, k - 2, k, k - 3, k, k - 1);
        }
      }
    });
    piece("link", () => {
      cylinder([0, -8, 0], 4.4, 17, steel, [], 0.4, 14);
      cylinder([0, -10, 0], 5.3, 7, ink, [], 0.26, 14);
    });
    piece("knee", () => ball([0, 0, 0], 5.3, gold));
    piece("boot", () => {
      box([0, -1, 1], [17, 15, 25], "ff652c", 6.5);
      box([0, -6.5, 3], [18, 5, 30], ink, 2.5, [], 0.22, 2);
      box([0, -0.7, 12], [17.2, 10.5, 12], cream, 4.8, [], 0.24, 4);
      cylinder([0, 5, -1], 8.5, 6, gold, [], 0.42, 20);
    });
    piece("sleeve", () => {
      cylinder([0, -9, 0], 5, 14, cream, [], 0.18, 14);
      ball([0, -16, 0], 5.9, ink);
      ball([0, 0, 0], 8.8, blue);
      cylinder([0, 0, 8], 5.1, 3, gold, [90], 0.45, 18);
    });
    piece("glove", () => {
      cylinder([0, -5, 0], 5, 12, steel, [], 0.3, 14);
      cylinder([0, -9, 0], 7.9, 6.4, teal, [], 0.4, 18);
      box([0, -17, 0], [15, 15.5, 16], cream, 7);
      ball([6, -15, 2], 4.8, cream);
    });
    return { points, faces, parts };
  }

  const vertex = `
    attribute vec3 point, normal, color;
    attribute float gloss;
    uniform mat4 joint;
    varying vec3 face, tint;
    varying float coat;
    void main() {
      vec3 p = (joint * vec4(point, 1.)).xyz;
      // Orthographic projection keeps a planted boot at exactly y = 148.
      gl_Position = vec4((p.x - 86.)/86., (p.y - 62.)/86., -p.z/100., 1.);
      face = mat3(joint) * normal;
      // The limbs behind the coat pick up less of the warm key light.
      tint = joint[3].z < -8. ? color * vec3(.72,.8,.93) : color;
      coat = gloss;
    }
  `;
  const fragment = `
    precision mediump float;
    varying vec3 face, tint;
    varying float coat;
    float shine(vec3 direction, vec3 n) {
      float s = max(0., dot(n, normalize(direction + vec3(0.,0.,1.))));
      return pow(s, 45.) + 0.2 * pow(s, 10.);
    }
    void main() {
      if (coat < 0.) { gl_FragColor = vec4(tint, 1.); return; }
      vec3 n = normalize(face);
      vec3 key = normalize(vec3(-0.62,0.96,0.76));
      vec3 fill = normalize(vec3(0.92,0.26,0.48));
      vec3 warm = vec3(1.,0.92,0.77);
      vec3 cool = vec3(0.63,0.86,1.);
      vec3 light = vec3(0.29,0.31,0.46) +
        warm * max(0., dot(n,key)) + 0.45 * cool * max(0., dot(n,fill));
      vec3 gleam = coat * (warm * shine(key,n) + 0.5 * cool * shine(fill,n));
      float edge = pow(clamp(1. - n.z, 0., 1.), 3.);
      vec3 rim = edge * cool * (0.24 + 0.52 * max(0.,n.y));
      gl_FragColor = vec4(light * tint + gleam + rim, 1.);
    }
  `;

  function device(gl) {
    const program = gl.createProgram();
    function shader(type, source) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER, vertex);
    shader(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const { points, faces, parts } = model();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array(points.flat()),
      gl.STATIC_DRAW,
    );
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(faces),
      gl.STATIC_DRAW,
    );
    ["point", "normal", "color", "gloss"].forEach((name, index) => {
      const slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(
        slot,
        index === 3 ? 1 : 3,
        gl.FLOAT,
        false,
        40,
        index * 12,
      );
    });
    const joint = gl.getUniformLocation(program, "joint");
    function place(name, x, y, z, roll = 0, yaw = 0, pitch = 0, scale = 1) {
      const { offset, count } = parts[name];
      const spin = Stage.turn([pitch, yaw, roll]);
      gl.uniformMatrix4fv(joint, false, [
        ...spin([1, 0, 0]),
        0,
        ...spin([0, scale, 0]),
        0,
        ...spin([0, 0, 1]),
        0,
        x,
        y,
        z,
        1,
      ]);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, offset);
    }
    return (frame) => {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      pose(frame, place);
    };
  }

  // A small painted version for machines without WebGL. Draw back to front
  // at the same pivots. Only the view changes when a graphics context is lost.
  function painted(ctx) {
    const ink = "#162447",
      mint = "#72fffa";
    const blue = ["#578aff", "#162677"],
      gold = ["#ffe16a", "#ec7a0d"];
    const teal = ["#68fff2", "#029dba"],
      red = ["#ff6341", "#d41829"];
    const cream = ["#ffffef", "#ecceaa"],
      steel = ["#8fafe7", "#303065"];
    function color(tint, y, h) {
      if (typeof tint === "string") return tint;
      const g = ctx.createLinearGradient(0, y + h / 2, 0, y - h / 2);
      g.addColorStop(0, tint[0]);
      g.addColorStop(1, tint[1]);
      return g;
    }
    function box(x, y, w, h, radius, tint) {
      ctx.fillStyle = color(tint, y, h);
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, radius);
      ctx.fill();
    }
    function line(path, width, tint) {
      ctx.strokeStyle = tint;
      ctx.lineWidth = width;
      ctx.stroke(new Path2D(path));
    }
    function letter(x, y) {
      ctx.save();
      ctx.translate(x, y);
      box(0, 0, 15, 10, 1, cream);
      line("M-7 4 L0 -1 L7 4", 1.6, "#da4036");
      ctx.restore();
    }
    const shapes = {
      head(yaw) {
        box(34, 0, 14, 25, 7, gold);
        box(0, 0, 77, 52, 17, teal);
        box(-33, -1, 21, 28, 11, ink);
        box(-36, -1, 17, 23, 9, gold);
        box(-37, -1, 11, 16, 6, cream);
        box(-37, -1, 8, 12, 4, ink);
        const dx = 22 * sin(yaw * rad);
        box(dx, -1, 58, 44, 14, cream);
        box(dx + 1, -1, 54, 40, 12, ["#203661", "#060e24"]);
        ctx.save();
        ctx.translate(dx + 2, 0);
        for (const s of [-1, 1]) {
          box(s * 15, -11, 2, 4, 1, "#ff7968");
          box(s * 15 + 3, -11, 2, 4, 1, "#ff7968");
        }
        line("M-5 -9 Q0 -15 5 -9", 2.5, mint);
        ctx.restore();
        ctx.rotate(5 * rad);
        box(0, 29, 66, 22, 13, blue);
        box(3, 25, 60, 10, 5, ink);
        box(11, 25, 45, 2, 1, gold);
        box(14, 19, 58, 5, 3, gold);
        box(14, 20, 60, 5, 3, ink);
        box(0, 40, 7, 3, 2, gold);
        letter(dx, 30);
      },
      eyes(yaw) {
        const dx = 22 * sin(yaw * rad) + 2;
        for (const s of [-1, 1]) {
          box(dx + s * 11, 0, 7.6, 14, 3.8, mint);
          box(dx + s * 11 - 1, 3.5, 3, 3.5, 1.6, "white");
        }
      },
      happy(yaw) {
        ctx.translate(22 * sin(yaw * rad) + 2, 0);
        line("M-17 -2 L-11 4 L-5 -2 M5 -2 L11 4 L17 -2", 4, "#ffe86a");
      },
      coat() {
        box(0, 0, 43, 36, 12, teal);
        box(10, -3, 22, 24, 6, cream);
        line("M1 -16 L21 13", 6, "#96432a");
        box(10, -4, 7, 6, 2, gold);
      },
      bag() {
        box(0, 0, 26, 28, 5, ["#f39938", "#874020"]);
        letter(-1, 14);
        box(0, 6, 27, 15, 4, ["#ffbe50", "#e07215"]);
        box(0, -2, 7, 11, 2, "#76391d");
        box(0, -2, 5, 5, 2, gold);
      },
      scarf() {
        box(0, 0, 48, 15, 8, red);
        box(-16, 0, 14, 14, 6, red);
      },
      tail() {
        line("M0 0 C-26 13 -34 -13 -60 0", 12, "#fe3a2a");
        line("M-53 4 L-50 -8", 4, "#ffbf3b");
      },
      link() {
        box(0, -8, 9, 18, 4, steel);
        box(0, -10, 10, 7, 2, ink);
      },
      knee() {
        box(0, 0, 10, 10, 5, gold);
      },
      boot() {
        box(2, -1, 29, 15, 7, ["#ff9d30", "#e94728"]);
        box(12, -2, 11, 9, 5, cream);
        box(-1, 5, 17, 5, 2, gold);
        box(3, -6.5, 32, 5, 2, ink);
      },
      sleeve() {
        box(0, -9, 10, 14, 5, cream);
        box(0, -16, 12, 12, 6, ink);
        box(0, 0, 18, 18, 9, blue);
        box(0, 0, 10, 10, 5, gold);
      },
      glove() {
        box(0, -5, 11, 12, 4, steel);
        box(0, -9, 16, 7, 3, teal);
        box(0, -17, 16, 16, 8, cream);
        box(6, -15, 9, 9, 4, cream);
      },
    };
    const size = ctx.canvas.width / 172;
    ctx.lineJoin = ctx.lineCap = "round";
    function place(name, x, y, z, roll = 0, yaw = 0, pitch = 0, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(roll * rad);
      ctx.scale(1, scale);
      shapes[name](yaw);
      ctx.restore();
    }
    return (frame) => {
      ctx.setTransform(size, 0, 0, -size, 0, 148 * size);
      ctx.clearRect(0, -24, 172, 172);
      pose(frame, place);
    };
  }

  function mount(canvas) {
    let gl, render, spare;
    let frame = { time: 0, phase: null, run: false, hit: 0, still: true };
    const display = canvas.style.display;
    function draw(next) {
      frame = next;
      render(frame);
    }
    function software() {
      // Once a canvas has a WebGL context, it cannot acquire a 2D one.
      if (gl && !spare) {
        spare = canvas.cloneNode(false);
        spare.removeAttribute("id");
        spare.setAttribute("aria-hidden", "true");
        canvas.after(spare);
        canvas.style.display = "none";
      }
      render = painted((spare || canvas).getContext("2d"));
      draw(frame);
    }
    function start() {
      if (!gl) return software();
      try {
        render = device(gl);
      } catch (error) {
        console.warn("Pip is using the painted view.", error);
        return software();
      }
      spare?.remove();
      spare = null;
      canvas.style.display = display;
      draw(frame);
    }
    try {
      gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      /* Graphics access can be disabled in browser settings. */
    }
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      software();
    });
    canvas.addEventListener("webglcontextrestored", start);
    start();
    return { draw };
  }
  return { mount };
})();
