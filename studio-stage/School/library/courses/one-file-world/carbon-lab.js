(function() {
  "use strict";
  const root = document.querySelector("[data-ofw-studio]");
  if (!root) return;
  const fallback = root.querySelector(".ofw-studio-fallback");
  fallback && (fallback.hidden = !0);
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches), INK = "#1F1E1B", MUTED = "#5F5A50", PAPER = "#FAF8F4", GREEN = "#1E7B3A", RED = "#B3261E", TEAL = "#00676B", BLUE = "#2B5F9E";
  function el(tag, cls, text2) {
    const node = document.createElement(tag);
    return cls && (node.className = cls), text2 != null && (node.textContent = text2), node;
  }
  function hash2(x, y, s) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041) | 0;
    return h = Math.imul(h ^ h >>> 13, 1274126177), h ^= h >>> 16, (h >>> 0) / 4294967296;
  }
  function noiseD(x, y, s, D) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = hash2(ix, iy, s) * 2 - 1, b = hash2(ix + 1, iy, s) * 2 - 1, c = hash2(ix, iy + 1, s) * 2 - 1, d = hash2(ix + 1, iy + 1, s) * 2 - 1, k = a - b - c + d;
    return D[0] = 6 * fx * (1 - fx) * (b - a + k * v), D[1] = 6 * fy * (1 - fy) * (c - a + k * u), a + (b - a) * u + (c - a) * v + k * u * v;
  }
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function prep(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    canvas.width !== pw && (canvas.width = pw), canvas.height !== ph && (canvas.height = ph);
    const ctx = canvas.getContext("2d");
    return ctx.setTransform(dpr, 0, 0, dpr, 0, 0), ctx.fillStyle = PAPER, ctx.fillRect(0, 0, w, h), { ctx, w, h };
  }
  function text(ctx, str, x, y, color, size, align) {
    ctx.fillStyle = color || INK, ctx.font = (size || 12) + 'px system-ui, -apple-system, "Segoe UI", sans-serif', ctx.textAlign = align || "left", ctx.textBaseline = "alphabetic", ctx.fillText(str, x, y);
  }
  function budgetBar(ctx, x, y, w, label, ms, budget, max) {
    const over = ms > budget;
    ctx.fillStyle = "#F3EFE6", ctx.fillRect(x, y, w, 12), ctx.fillStyle = over ? RED : GREEN, ctx.fillRect(x, y, w * clamp(ms / max, 0, 1), 12);
    const bx = x + w * (budget / max);
    ctx.strokeStyle = INK, ctx.lineWidth = 1.5, ctx.beginPath(), ctx.moveTo(bx, y - 4), ctx.lineTo(bx, y + 16), ctx.stroke(), text(ctx, label + " " + ms.toFixed(1) + " ms", x, y - 4, over ? RED : GREEN, 11);
  }
  function blit(ctx, rgba, gw, gh, x, y, w, h) {
    const off = document.createElement("canvas");
    off.width = gw, off.height = gh;
    const octx = off.getContext("2d"), img = octx.createImageData(gw, gh);
    img.data.set(rgba), octx.putImageData(img, 0, 0), ctx.imageSmoothingEnabled = !1, ctx.drawImage(off, x, y, w, h), ctx.imageSmoothingEnabled = !0;
  }
  function seg(box, label, options, value, onChange) {
    const group = el("div", "ofw-seg");
    group.setAttribute("role", "group"), group.setAttribute("aria-label", label);
    const buttons = options.map(([v, words]) => {
      const b = el("button", "ofw-seg-btn", words);
      return b.type = "button", b.dataset.value = String(v), b.addEventListener("click", () => {
        sync(v), onChange(v);
      }), group.append(b), [v, b];
    });
    function sync(current) {
      buttons.forEach(([v, b]) => b.setAttribute("aria-pressed", v === current ? "true" : "false"));
    }
    sync(value), box.append(group);
  }
  function slider(box, label, min, max, step, value, fmt, onInput) {
    const wrap = el("label", "ofw-slider"), input = el("input");
    input.type = "range", input.min = String(min), input.max = String(max), input.step = String(step), input.value = String(value);
    const out = el("output", null, fmt(value));
    input.addEventListener("input", () => {
      const v = Number(input.value);
      out.textContent = fmt(v), onInput(v);
    }), wrap.append(el("span", null, label), input, out), box.append(wrap);
  }
  function action(box, words, fn, cls) {
    const b = el("button", "ofw-action" + (cls ? " " + cls : ""), words);
    return b.type = "button", b.addEventListener("click", fn), box.append(b), b;
  }
  const NEAR = 4, FAR = 260;
  function viewPlanes(yawDeg, cx, cy) {
    const yaw = yawDeg * Math.PI / 180, fx = Math.sin(yaw), fy = -Math.cos(yaw), half = Math.PI / 6, planes = [];
    for (const sgn of [-1, 1]) {
      const a = yaw + sgn * half;
      let nx = Math.cos(a), ny = Math.sin(a);
      nx * fx + ny * fy < 0 && (nx = -nx, ny = -ny), planes.push([nx, ny, -(nx * cx + ny * cy)]);
    }
    return planes.push([fx, fy, -(fx * cx + fy * cy) - NEAR]), planes.push([-fx, -fy, fx * cx + fy * cy + FAR]), planes;
  }
  function hiddenByCorner(planes, x0, y0, x1, y1) {
    for (const [a, b, d] of planes) {
      const x = a > 0 ? x1 : x0, y = b > 0 ? y1 : y0;
      if (a * x + b * y + d < 0) return !0;
    }
    return !1;
  }
  function hiddenByCentre(planes, x0, y0, x1, y1) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    return planes.some(([a, b, d]) => a * mx + b * my + d < 0);
  }
  function reallySeen(planes, x0, y0, x1, y1) {
    for (let i = 0; i <= 6; i++)
      for (let j = 0; j <= 6; j++) {
        const x = x0 + (x1 - x0) * i / 6, y = y0 + (y1 - y0) * j / 6;
        if (planes.every(([a, b, d]) => a * x + b * y + d >= 0)) return !0;
      }
    return !1;
  }
  function onIsland(x, y) {
    const dx = x - 250, dy = y - 230, r = Math.hypot(dx, dy), t = Math.atan2(dy, dx);
    return r < 175 + 28 * Math.sin(3 * t + 0.6) + 14 * Math.cos(5 * t);
  }
  function drawCull(ctx, w, h, s) {
    const stacked = w < 480, side = stacked ? Math.min(w - 16, h - 176) : Math.min(h - 16, w * 0.6), ox = 8, oy = 8, scale = side / 600, X = (wx) => ox + (wx + 44) * scale, Y = (wy) => oy + (wy + 20) * scale, cx = 256, cy = 566, planes = viewPlanes(s.yaw, cx, cy), tile = 64;
    let drawn = 0, popped = 0, seenCount = 0;
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x0 = i * tile, y0 = j * tile, x1 = x0 + tile, y1 = y0 + tile, hidden = s.test === "centre" ? hiddenByCentre(planes, x0, y0, x1, y1) : hiddenByCorner(planes, x0, y0, x1, y1), seen = reallySeen(planes, x0, y0, x1, y1);
        seen && seenCount++, hidden || drawn++;
        const lost = seen && hidden;
        lost && popped++;
        const step = tile / 8;
        for (let v = 0; v < 8; v++)
          for (let u = 0; u < 8; u++) {
            const land = onIsland(x0 + (u + 0.5) * step, y0 + (v + 0.5) * step);
            hidden ? ctx.fillStyle = lost ? "#F6DAD7" : "#ECE8DF" : ctx.fillStyle = land ? "#C9B98A" : "#BFD4E6", ctx.fillRect(X(x0 + u * step), Y(y0 + v * step), step * scale + 0.6, step * scale + 0.6);
          }
        ctx.strokeStyle = lost ? RED : "#9A9286", ctx.lineWidth = lost ? 2 : 0.6, ctx.strokeRect(X(x0) + 0.5, Y(y0) + 0.5, tile * scale - 1, tile * scale - 1);
      }
    const yaw = s.yaw * Math.PI / 180;
    ctx.strokeStyle = TEAL, ctx.fillStyle = "rgba(0, 103, 107, 0.10)", ctx.lineWidth = 2, ctx.beginPath(), ctx.moveTo(X(cx), Y(cy));
    for (const sgn of [-1, 1]) {
      const a = yaw + sgn * (Math.PI / 6);
      ctx.lineTo(X(cx + Math.sin(a) * FAR), Y(cy - Math.cos(a) * FAR));
    }
    ctx.closePath(), ctx.fill(), ctx.stroke(), ctx.fillStyle = INK, ctx.beginPath(), ctx.arc(X(cx), Y(cy), 5, 0, Math.PI * 2), ctx.fill(), text(ctx, "camera", X(cx) + 8, Y(cy) + 4, INK, 11);
    const ms = 1.2 + 0.4 * drawn, px = stacked ? ox : ox + side + 16, my = stacked ? oy + side + 4 : 0, pw = Math.max(80, w - px - 10);
    return text(ctx, "Frame budget 16.7 ms", px, my + 22, INK, 12), budgetBar(ctx, px, my + 46, pw, "No culling, 64 tiles:", 26.8, 16.7, 30), budgetBar(ctx, px, my + 86, pw, "Drawn " + drawn + " tiles:", ms, 16.7, 30), text(ctx, "red outline = in view but skipped", px, my + 124, RED, 11), text(ctx, popped + " tile" + (popped === 1 ? "" : "s") + " popped out", px, my + 144, popped ? RED : GREEN, 12), (s.test === "centre" ? "Centre test" : "Best-corner test") + ", yaw " + s.yaw + "°: drawing " + drawn + " of 64 tiles in " + ms.toFixed(1) + " ms against the 16.7 ms budget. " + seenCount + " tiles are at least partly in view; " + (popped ? popped + (popped === 1 ? " of them is" : " of them are") + " wrongly skipped, so coastline there pops out." : "none of them is skipped.");
  }
  function heightField(s, gw, gh) {
    const D = [0, 0], out = new Float32Array(gw * gh);
    let lo = 1 / 0, hi = -1 / 0;
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++) {
        let x = i / gw * 3.2, y = j / gh * 2.2, sum = 0, amp = 0.5, norm = 0, sx = 0, sy = 0;
        for (let o = 0; o < s.octaves; o++) {
          const n = noiseD(x, y, s.seed + o, D), r = 1 - Math.abs(n);
          sx += D[0] * amp, sy += D[1] * amp;
          const shape = s.mode === "ridge" ? r * r : Math.abs(n), damp = s.damp ? 1 + 1.6 * (sx * sx + sy * sy) : 1;
          sum += amp * shape / damp, norm += amp, amp *= 0.5;
          const t = x * 1.6 - y * 1.2;
          y = x * 1.2 + y * 1.6, x = t;
        }
        const v = sum / norm;
        out[j * gw + i] = v, v < lo && (lo = v), v > hi && (hi = v);
      }
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++) {
        const k = j * gw + i, dx = i / (gw - 1) * 2 - 1, dy = j / (gh - 1) * 2 - 1, fall = 1 - Math.min(1, Math.hypot(dx * 0.95, dy * 1.05));
        out[k] = (out[k] - lo) / (hi - lo || 1) * 0.75 + fall * 0.75 - 0.55;
      }
    return out;
  }
  function landColour(hgt) {
    return hgt < -0.12 ? [70, 120, 170] : hgt < 0 ? [120, 165, 205] : hgt < 0.04 ? [222, 206, 160] : hgt < 0.2 ? [128, 166, 92] : hgt < 0.34 ? [96, 128, 74] : hgt < 0.46 ? [140, 128, 114] : [236, 232, 224];
  }
  function drawRidge(ctx, w, h, s) {
    const stacked = w < 540, leftW = stacked ? w - 8 : Math.floor(w * 0.38), D = [0, 0], lineH = stacked ? Math.floor(h * 0.42) : h, mid = lineH * 0.58, amp = lineH * 0.3;
    text(ctx, "Cross-section", 8, 15, INK, 11), ctx.strokeStyle = "#D8D2C6", ctx.lineWidth = 1, ctx.beginPath(), ctx.moveTo(8, mid), ctx.lineTo(leftW - 6, mid), ctx.stroke();
    let bestX = 0, bestV = -1 / 0;
    const spanW = Math.max(20, leftW - 16), path = (fn) => {
      ctx.beginPath();
      for (let px = 0; px <= spanW; px++) {
        const v = fn(px), y = mid - v * amp;
        px === 0 ? ctx.moveTo(8 + px, y) : ctx.lineTo(8 + px, y);
      }
      ctx.stroke();
    }, nAt = (px) => noiseD(px / spanW * 5, 0.37, s.seed, D);
    ctx.strokeStyle = "#A8A090", ctx.lineWidth = 1.2, path(nAt), ctx.strokeStyle = s.mode === "ridge" ? TEAL : BLUE, ctx.lineWidth = 2.4, path((px) => {
      const n = nAt(px), v = s.mode === "ridge" ? (1 - Math.abs(n)) * (1 - Math.abs(n)) : Math.abs(n);
      return v > bestV && (bestV = v, bestX = px), v;
    }), ctx.fillStyle = RED, ctx.beginPath(), ctx.arc(8 + bestX, mid - bestV * amp, 4, 0, Math.PI * 2), ctx.fill(), text(ctx, "grey: smooth n · " + (s.mode === "ridge" ? "teal: (1 - |n|)²" : "blue: |n|"), 8, lineH - 6, MUTED, 10);
    const gw = 72, gh = 48, field = heightField(s, gw, gh), rgba = new Uint8ClampedArray(gw * gh * 4);
    let land = 0;
    for (let k = 0; k < gw * gh; k++) {
      const c = landColour(field[k]);
      field[k] >= 0 && land++, rgba[k * 4] = c[0], rgba[k * 4 + 1] = c[1], rgba[k * 4 + 2] = c[2], rgba[k * 4 + 3] = 255;
    }
    const mx = stacked ? 8 : leftW + 8, my = stacked ? lineH + 22 : 24, availW = Math.max(60, w - mx - 8), availH = Math.max(50, h - my - 8), mh = Math.min(availH, availW * (gh / gw)), mw = mh * (gw / gh);
    text(ctx, "Island (seed " + s.seed + ")", mx, my - 7, INK, 11), blit(ctx, rgba, gw, gh, mx, my, mw, mh), ctx.strokeStyle = "#9A9286", ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
    const shape = s.mode === "ridge" ? "folded ridges (1 - |n|)²" : "smooth hills |n|";
    return "Seed " + s.seed + ", " + s.octaves + " octave" + (s.octaves === 1 ? "" : "s") + ", " + shape + ", slope damping " + (s.damp ? "on" : "off") + ". Land covers " + Math.round(100 * land / (gw * gh)) + "% of the map. " + (s.mode === "ridge" ? "The highest point of the line (red dot) sits where n crosses 0." : "The highest point of the line (red dot) sits where n is furthest from 0; zero crossings become valleys.");
  }
  function waveHeights(n, cells0, seed) {
    const h = new Float32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let sum = 0, amp = 0.5, cells = cells0;
        for (let o = 0; o < 2; o++) {
          const P = Math.ceil(cells), gx = x * cells / n, gy = y * cells / n, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), at = (i, j) => hash2((ix + i) % P, (iy + j) % P, seed + o), top = at(0, 0) + (at(1, 0) - at(0, 0)) * u, bot = at(0, 1) + (at(1, 1) - at(0, 1)) * u, d = 2 * (top + (bot - top) * v) - 1;
          sum += amp * (1 - d * d), cells *= 2, amp *= 0.55;
        }
        h[y * n + x] = sum;
      }
    return h;
  }
  function drawWater(ctx, w, h, s) {
    const raw = waveHeights(96, s.cells, 11);
    let lo = 1 / 0, hi = -1 / 0;
    raw.forEach((v) => {
      v < lo && (lo = v), v > hi && (hi = v);
    });
    const hgt = new Float32Array(9216);
    for (let k = 0; k < 9216; k++) {
      const t = (raw[k] - lo) / (hi - lo || 1);
      hgt[k] = s.bits === 8 ? Math.round(t * 255) / 255 : t;
    }
    const at = (x, y) => hgt[(y + 96) % 96 * 96 + (x + 96) % 96], pitch = s.pitch * Math.PI / 180, fresnel = 0.02 + 0.98 * Math.pow(1 - Math.sin(pitch), 5), gain = 1.2 / Math.max(0.12, Math.sin(pitch)), gw = 192, rgba = new Uint8ClampedArray(gw * 96 * 4);
    for (let y = 0; y < 96; y++)
      for (let x = 0; x < gw; x++) {
        const tx = x % 96, dx = (at(tx + 1, y) - at(tx - 1, y)) * 4, dy = (at(tx, y + 1) - at(tx, y - 1)) * 4, lit = clamp(0.5 + (dx * 0.7 + dy * 0.3) * gain, 0, 1), mirror = clamp(fresnel * 1.4, 0, 1), glint = Math.pow(clamp(Math.abs(dx) * gain * 0.55, 0, 1), 3), k = (y * gw + x) * 4, base = [40 + 50 * lit, 92 + 70 * lit, 140 + 70 * lit], sky = [246, 214 + 30 * lit, 160 + 70 * lit], r = base[0] + (sky[0] - base[0]) * mirror * lit, g = base[1] + (sky[1] - base[1]) * mirror * lit, b = base[2] + (sky[2] - base[2]) * mirror * lit;
        rgba[k] = r + (255 - r) * glint, rgba[k + 1] = g + (238 - g) * glint, rgba[k + 2] = b + (180 - b) * glint, rgba[k + 3] = 255;
      }
    const side = Math.min((w - 20) / 2, h - 46), ox = (w - side * 2) / 2, oy = 30;
    text(ctx, "Two copies of one ocean tile, side by side", ox, 16, INK, 12), blit(ctx, rgba, gw, 96, ox, oy, side * 2, side), ctx.strokeStyle = "rgba(31, 30, 27, 0.55)", ctx.setLineDash([4, 4]), ctx.beginPath(), ctx.moveTo(ox + side, oy - 6), ctx.lineTo(ox + side, oy), ctx.moveTo(ox + side, oy + side), ctx.lineTo(ox + side, oy + side + 6), ctx.stroke(), ctx.setLineDash([]), text(ctx, "tile edge", ox + side, oy + side + 18, MUTED, 11, "center");
    let edge = 0, inner = 0;
    for (let y = 0; y < 96; y++)
      edge += Math.abs(at(0, y) - at(95, y)), inner += Math.abs(at(96 / 2, y) - at(96 / 2 - 1, y));
    const ratio = edge / (inner || 1e-6);
    return "cells = " + s.cells + ", " + (s.bits === 8 ? "8-bit heights (256 steps)" : "float32 heights") + ", camera pitch " + s.pitch + "°. The height jump across the tile edge is " + ratio.toFixed(1) + "× an ordinary neighbour step" + (ratio > 2 ? ", so a seam line shows at the edge." : ", so the copies join without a seam.") + " Mirror strength (Fresnel) " + Math.round(fresnel * 100) + "%.";
  }
  const COLS = 120, CARRY = 1.2, CUT = 0.5, SETTLE = 0.3;
  function freshHill() {
    const H = new Float32Array(COLS);
    for (let i = 0; i < COLS; i++) {
      let v;
      i < 24 ? v = 9 - i * 0.04 : i < 54 ? v = 8.04 - (i - 24) * 0.2 : i < 104 ? v = 2.04 - (i - 54) * 6e-3 + (hash2(i, 1, 5) - 0.5) * 0.03 : v = 1.74 + (i - 104) * 0.04, H[i] = v;
    }
    return H;
  }
  function depositOrCut(H, x, fall, speed, water, soil, capped) {
    const room = Math.max(fall, 0.02) * speed * water * CARRY;
    if (fall < 0 || soil > room) {
      const lay = fall < 0 ? Math.min(-fall, soil) : (soil - room) * SETTLE;
      return H[x] += lay, soil - lay;
    }
    const want = (room - soil) * CUT, take = capped ? Math.min(want, fall) : want;
    return H[x] = Math.max(-2, H[x] - take), soil + take;
  }
  function rollDrop(H, k, capped) {
    let x = 1 + Math.floor(hash2(k, 3, 17) * 100), speed = 1, water = 1, soil = 0;
    const path = [];
    for (let step = 0; step < 300 && x < COLS - 1; step++) {
      const fall = H[x] - H[x + 1];
      if (soil = depositOrCut(H, x, fall, speed, water, soil, capped), path.push(x), speed = Math.min(4, Math.sqrt(Math.max(0, speed * speed + fall * 3))), water *= 0.992, speed < 0.05) break;
      x++;
    }
    return path;
  }
  function drawErosion(ctx, w, h, s) {
    const X = (i) => 10 + i / (COLS - 1) * (w - 20), Y = (v) => h - 22 - (v - -2) / 12 * (h - 50);
    text(ctx, "Hill & basin side view", 10, 16, INK, 11), ctx.fillStyle = "#E3D6B8", ctx.beginPath(), ctx.moveTo(X(0), Y(-2));
    for (let i = 0; i < COLS; i++) ctx.lineTo(X(i), Y(s.H[i]));
    ctx.lineTo(X(COLS - 1), Y(-2)), ctx.closePath(), ctx.fill(), ctx.strokeStyle = "#8A7F72", ctx.lineWidth = 1.6, ctx.beginPath();
    for (let i = 0; i < COLS; i++)
      i === 0 ? ctx.moveTo(X(i), Y(s.H[i])) : ctx.lineTo(X(i), Y(s.H[i]));
    ctx.stroke(), ctx.setLineDash([4, 3]), ctx.strokeStyle = MUTED, ctx.lineWidth = 1, ctx.beginPath();
    for (let i = 0; i < COLS; i++)
      i === 0 ? ctx.moveTo(X(i), Y(s.start[i])) : ctx.lineTo(X(i), Y(s.start[i]));
    ctx.stroke(), ctx.setLineDash([]), ctx.fillStyle = BLUE;
    for (const i of s.path)
      ctx.beginPath(), ctx.arc(X(i), Y(s.H[i]) - 4, 2, 0, Math.PI * 2), ctx.fill();
    let pits = 0, deepest = 0, laid = 0;
    for (let i = 1; i < COLS - 1; i++)
      Math.min(s.H[i - 1], s.H[i + 1]) - s.H[i] > 0.3 && (pits++, ctx.strokeStyle = RED, ctx.lineWidth = 2, ctx.beginPath(), ctx.arc(X(i), Y(s.H[i]), 5, 0, Math.PI * 2), ctx.stroke()), deepest = Math.max(deepest, s.start[i] - s.H[i]), laid = Math.max(laid, s.H[i] - s.start[i]);
    return text(ctx, "dashed: original hill · blue dots: last drop", 10, h - 6, MUTED, 10), s.drops + " raindrop" + (s.drops === 1 ? "" : "s") + ", " + (s.capped ? "cut capped at fall" : "uncapped cut") + ". Deepest cut " + deepest.toFixed(2) + " m, thickest sediment " + laid.toFixed(2) + " m, " + pits + " pit" + (pits === 1 ? "" : "s") + " dug below both neighbours" + (pits ? " (red circles)." : ".");
  }
  function forestOrder(mode) {
    const idx = [];
    for (let i = 0; i < 400; i++) idx.push(i);
    return mode === "shuffle" && idx.sort((a, b) => hash2(a, 9, 29) - hash2(b, 9, 29)), idx;
  }
  function drawForest(ctx, w, h, s) {
    const order = forestOrder(s.order), count = Math.floor(400 * s.density), keep = new Uint8Array(400);
    for (let k = 0; k < count; k++) keep[order[k]] = 1;
    const stacked = w < 480, side = stacked ? Math.min(w - 20, h - 210) : Math.min(h - 34, w * 0.55), ox = 10, oy = 24;
    text(ctx, "Hillside plot, 400 trees (north at top)", ox, 16, INK, 12);
    const grad = ctx.createLinearGradient(0, oy, 0, oy + side);
    grad.addColorStop(0, "#DCE6C8"), grad.addColorStop(1, "#C6D3A6"), ctx.fillStyle = grad, ctx.fillRect(ox, oy, side, side);
    let north = 0, south = 0;
    const cell = side / 20;
    for (let i = 0; i < 400; i++) {
      const row = Math.floor(i / 20), col = i % 20, x = ox + (col + 0.2 + hash2(i, 1, 3) * 0.6) * cell, y = oy + (row + 0.2 + hash2(i, 2, 3) * 0.6) * cell;
      if (!keep[i]) {
        ctx.fillStyle = "rgba(95, 90, 80, 0.25)", ctx.fillRect(x - 1, y - 1, 2, 2);
        continue;
      }
      row < 10 ? north++ : south++, ctx.fillStyle = "#2F6B3A", ctx.beginPath(), ctx.moveTo(x, y - cell * 0.55), ctx.lineTo(x - cell * 0.32, y + cell * 0.3), ctx.lineTo(x + cell * 0.32, y + cell * 0.3), ctx.closePath(), ctx.fill();
    }
    ctx.strokeStyle = "#9A9286", ctx.strokeRect(ox + 0.5, oy + 0.5, side - 1, side - 1);
    const px = stacked ? ox : ox + side + 14, my = stacked ? oy + side : 0, pw = Math.max(70, w - px - 10);
    return text(ctx, "Frame budget 16.7 ms", px, my + 30, INK, 12), budgetBar(ctx, px, my + 58, pw, "10,000 separate calls:", 28.4, 16.7, 30), budgetBar(ctx, px, my + 98, pw, "1 instanced call:", 1.6, 16.7, 30), text(ctx, "drawing " + count + " of 400", px, my + 136, INK, 12), text(ctx, "north half " + north + " / 200", px, my + 154, MUTED, 11), text(ctx, "south half " + south + " / 200", px, my + 170, south < 40 && count < 400 ? RED : MUTED, 11), (s.order === "row" ? "Row order" : "Seeded chance shuffle") + ", density " + Math.round(s.density * 100) + "%: " + count + " of 400 trees drawn, " + north + " in the north half and " + south + " in the south half. The same trees stay drawn every frame, so nothing flickers.";
  }
  const WORLD = 150;
  function stackHeight(x) {
    return x < 84 || x > 108 ? 0 : x < 88 ? (x - 84) / 4 * 42 : x > 104 ? (108 - x) / 4 * 42 : 42;
  }
  function freshFlock() {
    const birds = [];
    for (let i = 0; i < 7; i++)
      birds.push({ x: 6 + i * 4 + hash2(i, 4, 7) * 2, y: 14 + i % 3 * 2.5, vx: 12, vy: 0, clipped: !1 });
    return { birds, clips: 0, time: 0 };
  }
  function stepFlock(s) {
    const birds = s.flock.birds, look = s.look;
    for (const b of birds) {
      let cx = 0, cy = 0, hx = 0, hy = 0, px = 0, py = 0, count = 0;
      for (const o of birds) {
        if (o === b) continue;
        const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
        if (!(d2 > 1600) && (count++, cx += dx, cy += dy, hx += o.vx, hy += o.vy, d2 < 36 && s.separate)) {
          const k = 1 / (d2 + 0.5);
          px -= dx * k, py -= dy * k;
        }
      }
      let ax = 0, ay = (16 - b.y) * 0.05;
      count && (ax += cx / count * 0.35 + (hx / count - b.vx) * 0.3 + px * 14, ay += cy / count * 0.35 + (hy / count - b.vy) * 0.3 + py * 14);
      const ahead = stackHeight(b.x + b.vx * look), floor = Math.max(ahead, 0) + 14;
      b.y < floor && (ay += (floor - b.y) * 0.9), b.vx += ax * 0.1 + (12 - b.vx) * 0.5 * 0.1, b.vy = (b.vy + ay * 0.1) * 0.96, b.x += b.vx * 0.1, b.y += b.vy * 0.1;
      const inRock = b.y < stackHeight(b.x);
      inRock && !b.clipped && s.flock.clips++, b.clipped = inRock || b.clipped && b.x > 80 && b.x < 112, b.x > WORLD && (b.x -= WORLD, b.y = 14 + hash2(Math.floor(s.flock.time * 10), birds.indexOf(b), 13) * 4, b.vy = 0, b.clipped = !1);
    }
    s.flock.time += 0.1;
  }
  function drawGulls(ctx, w, h, s) {
    const X = (x) => 10 + x / WORLD * (w - 20), Y = (y) => h - 26 - (y + 4) / 84 * (h - 50);
    text(ctx, "Gulls -> 42 m sea stack", 10, 16, INK, 11), ctx.fillStyle = "#C9DCEB", ctx.fillRect(X(0), Y(0), X(WORLD) - X(0), h - 26 - Y(0) + 6), ctx.fillStyle = "#8A7F72", ctx.beginPath(), ctx.moveTo(X(84), Y(0));
    for (let x = 84; x <= 108; x += 1) ctx.lineTo(X(x), Y(stackHeight(x)));
    ctx.closePath(), ctx.fill();
    let closest = 1 / 0;
    const birds = s.flock.birds;
    for (let i = 0; i < birds.length; i++)
      for (let j = i + 1; j < birds.length; j++)
        closest = Math.min(closest, Math.hypot(birds[i].x - birds[j].x, birds[i].y - birds[j].y));
    for (const b of birds) {
      const ax = b.x + b.vx * s.look;
      s.look > 0 && (ctx.strokeStyle = "rgba(0, 103, 107, 0.45)", ctx.lineWidth = 1, ctx.setLineDash([3, 3]), ctx.beginPath(), ctx.moveTo(X(b.x), Y(b.y)), ctx.lineTo(X(Math.min(ax, WORLD)), Y(stackHeight(ax))), ctx.stroke(), ctx.setLineDash([])), ctx.strokeStyle = b.clipped ? RED : INK, ctx.lineWidth = 2;
      const gx = X(b.x), gy = Y(b.y);
      ctx.beginPath(), ctx.moveTo(gx - 6, gy - 3), ctx.quadraticCurveTo(gx - 3, gy - 5, gx, gy), ctx.quadraticCurveTo(gx + 3, gy - 5, gx + 6, gy - 3), ctx.stroke();
    }
    return text(ctx, "sea level", X(2), Y(0) + 14, MUTED, 10), text(ctx, "t = " + s.flock.time.toFixed(1) + " s", w - 10, 16, MUTED, 11, "right"), "Floor check " + (s.look ? "3 seconds ahead" : "directly under the bird") + ", separation " + (s.separate ? "on" : "off") + ". " + s.flock.clips + " gull" + (s.flock.clips === 1 ? " has" : "s have") + " flown into the rock so far; closest pair " + (Number.isFinite(closest) ? closest.toFixed(1) : "0") + " m apart.";
  }
  function setupCull(ctx, w, h) {
    const midX = Math.floor(w * 0.44), ty = Math.max(30, Math.floor(h * 0.24)), side = Math.min(116, Math.floor(h * 0.48), Math.floor(w * 0.36)), tx = midX - Math.floor(side * 0.56);
    text(ctx, "One 64 m shoreline tile at the left cone wall", 10, 16, INK, 11), ctx.fillStyle = "rgba(0, 103, 107, 0.11)", ctx.fillRect(midX, 24, w - midX - 10, h - 42), ctx.fillStyle = "#E8DFC8", ctx.fillRect(tx, ty, side, side), ctx.strokeStyle = "#5F5A50", ctx.lineWidth = 1.5, ctx.strokeRect(tx, ty, side, side), ctx.strokeStyle = TEAL, ctx.lineWidth = 2.5, ctx.beginPath(), ctx.moveTo(midX, 24), ctx.lineTo(midX, h - 18), ctx.stroke(), text(ctx, "inside view (>= 0)", midX + 8, 38, TEAL, 11), text(ctx, "outside (< 0)", Math.max(8, midX - 82), 38, MUTED, 11);
    const cx = tx + side / 2, cy = ty + side / 2;
    return ctx.fillStyle = RED, ctx.beginPath(), ctx.arc(cx, cy, 4, 0, Math.PI * 2), ctx.fill(), text(ctx, "centre (-4 m)", Math.max(8, cx - 76), cy - 8, RED, 10), ctx.fillStyle = GREEN, ctx.beginPath(), ctx.arc(tx + side, cy, 4, 0, Math.PI * 2), ctx.fill(), text(ctx, "east edge (+28 m)", tx + side + 6, cy + 4, GREEN, 10), "Starting scene: the tile centre sits 4 m outside the wall, while its east half reaches 28 m inside.";
  }
  function setupRidge(ctx, w, h) {
    text(ctx, "Input curve: smooth noise n from -0.6 to +0.6", 10, 16, INK, 11);
    const midY = Math.floor(h * 0.54), x0 = 24, x1 = w - 24;
    ctx.strokeStyle = "#C8C0B0", ctx.setLineDash([4, 4]), ctx.beginPath(), ctx.moveTo(x0, midY), ctx.lineTo(x1, midY), ctx.stroke(), ctx.setLineDash([]), text(ctx, "n = 0", x0, midY - 6, MUTED, 10), ctx.strokeStyle = BLUE, ctx.lineWidth = 2.4, ctx.beginPath();
    for (let px = x0; px <= x1; px++) {
      const n = -0.6 + 1.2 * ((px - x0) / (x1 - x0)), y = midY - n * (h * 0.36);
      px === x0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y);
    }
    return ctx.stroke(), text(ctx, "n = -0.6", x0, midY + h * 0.25, BLUE, 10), text(ctx, "n = +0.6", x1 - 48, midY - h * 0.22, BLUE, 10), "Starting input: smooth noise n rises cleanly from -0.6 through 0.0 to +0.6. Predict where r = 1 - Math.abs(n) puts the peak.";
  }
  function setupWater(ctx, w, h) {
    text(ctx, "Tile 1 (cells = 5.5) beside Tile 2", 10, 16, INK, 11);
    const midX = Math.floor(w / 2), midY = Math.floor(h * 0.56), amp = h * 0.22;
    ctx.strokeStyle = "#9A9286", ctx.setLineDash([4, 4]), ctx.beginPath(), ctx.moveTo(midX, 26), ctx.lineTo(midX, h - 18), ctx.stroke(), ctx.setLineDash([]), text(ctx, "tile border", midX, h - 6, MUTED, 10, "center");
    for (const [startX, endX] of [[14, midX], [midX, w - 14]]) {
      ctx.strokeStyle = TEAL, ctx.lineWidth = 2.2, ctx.beginPath();
      for (let px = startX; px <= endX; px++) {
        const u = (px - startX) / Math.max(1, endX - startX), y = midY - Math.cos(u * 5.5 * Math.PI * 2) * amp;
        px === startX ? ctx.moveTo(px, y) : ctx.lineTo(px, y);
      }
      ctx.stroke();
    }
    return "Starting wave profile: each tile runs 5.5 wave cycles from left to right, then the next tile starts again at 0.";
  }
  function setupErosion(ctx, w, h) {
    const H = freshHill(), lo = -2, hi = 10, X = (i) => 10 + i / (COLS - 1) * (w - 20), Y = (v) => h - 22 - (v - lo) / (hi - lo) * (h - 50);
    text(ctx, "Raindrop carrying 0.4 soil meets uphill step", 10, 16, INK, 11), ctx.fillStyle = "#E3D6B8", ctx.beginPath(), ctx.moveTo(X(0), Y(lo));
    for (let i = 0; i < COLS; i++) ctx.lineTo(X(i), Y(H[i]));
    ctx.lineTo(X(COLS - 1), Y(lo)), ctx.closePath(), ctx.fill(), ctx.strokeStyle = "#8A7F72", ctx.lineWidth = 1.6, ctx.beginPath();
    for (let i = 0; i < COLS; i++)
      i === 0 ? ctx.moveTo(X(i), Y(H[i])) : ctx.lineTo(X(i), Y(H[i]));
    ctx.stroke();
    const dropIdx = 105;
    return ctx.fillStyle = BLUE, ctx.beginPath(), ctx.arc(X(dropIdx), Y(H[dropIdx]) - 7, 5, 0, Math.PI * 2), ctx.fill(), text(ctx, "soil = 0.4, fall = -0.15", Math.max(10, X(dropIdx) - 118), Y(H[dropIdx]) - 14, BLUE, 10), "Starting hillside: the blue drop rolls off the steep slope into the rising basin edge where fall = -0.15.";
  }
  function setupForest(ctx, w, h) {
    const side = Math.min(w - 28, h - 42), ox = 12, oy = 24;
    text(ctx, "All 400 trees stored row by row (0..399)", ox, 16, INK, 11), ctx.fillStyle = "#D5E1BE", ctx.fillRect(ox, oy, side, side);
    const cell = side / 20;
    ctx.fillStyle = "#2F6B3A";
    for (let i = 0; i < 400; i++) {
      const row = Math.floor(i / 20), col = i % 20, x = ox + (col + 0.5) * cell, y = oy + (row + 0.5) * cell;
      ctx.beginPath(), ctx.arc(x, y, Math.max(1.6, cell * 0.24), 0, Math.PI * 2), ctx.fill();
    }
    ctx.strokeStyle = "#9A9286", ctx.strokeRect(ox + 0.5, oy + 0.5, side - 1, side - 1);
    const lx = ox + side + 10;
    return lx + 90 < w ? (text(ctx, "row 0 (north): 0..19", lx, oy + 14, INK, 10), text(ctx, "row 9: 180..199", lx, oy + side * 0.48, INK, 10), text(ctx, "row 19 (south): 380..399", lx, oy + side - 6, INK, 10)) : text(ctx, "north = 0..199 · south = 200..399", ox, oy + side + 13, MUTED, 10), "Starting plot: all 400 trees before thinning, numbered row by row from north (0..199) to south (200..399).";
  }
  function setupGulls(ctx, w, h) {
    const X = (x) => 10 + x / WORLD * (w - 20), Y = (y) => h - 26 - (y + 4) / 84 * (h - 50);
    text(ctx, "Gull at 12 m/s, 24 m from a 42 m stack", 10, 16, INK, 11), ctx.fillStyle = "#C9DCEB", ctx.fillRect(X(0), Y(0), X(WORLD) - X(0), h - 26 - Y(0) + 6), ctx.fillStyle = "#8A7F72", ctx.beginPath(), ctx.moveTo(X(84), Y(0));
    for (let x = 84; x <= 108; x += 1) ctx.lineTo(X(x), Y(stackHeight(x)));
    ctx.closePath(), ctx.fill();
    const bx = 60, by = 14;
    return ctx.strokeStyle = INK, ctx.lineWidth = 2, ctx.beginPath(), ctx.moveTo(X(bx) - 6, Y(by) - 3), ctx.quadraticCurveTo(X(bx) - 3, Y(by) - 5, X(bx), Y(by)), ctx.quadraticCurveTo(X(bx) + 3, Y(by) - 5, X(bx) + 6, Y(by) - 3), ctx.stroke(), ctx.strokeStyle = RED, ctx.setLineDash([3, 3]), ctx.beginPath(), ctx.moveTo(X(bx), Y(by)), ctx.lineTo(X(bx), Y(0)), ctx.stroke(), ctx.setLineDash([]), text(ctx, "below: 0 m", Math.max(10, X(bx) - 52), Y(0) - 6, RED, 10), text(ctx, "42 m stack", X(86), Y(42) - 6, INK, 10), "Starting flight: the gull is 14 m above flat water (0 m) moving right at 12 m/s toward the 42 m rock 24 m ahead.";
  }
  const STEPS = [
    {
      title: "Skip what the camera cannot see",
      pill: "Culling",
      stakes: "The island is cut into 64 square ground tiles (x0..x1 east-west, y0..y1 north-south). Drawing all 64 takes 26.8 ms—over the 16.7 ms frame budget. Each side of the camera’s view cone has a wall formula a*x + b*y + d (0 or higher is inside; negative is outside). Camera yaw is the left-right turn angle in degrees. boxHidden can test a tile’s centre, or its one corner that reaches furthest inside.",
      code: [
        "function boxHidden(a, b, d, x0, y0, x1, y1) {",
        "  const x = a > 0 ? x1 : x0; // best corner",
        "  const y = b > 0 ? y1 : y0;",
        "  return a * x + b * y + d < 0; // true=skip",
        "}"
      ],
      legend: "A shoreline tile’s centre is 4 m outside the left wall (score < 0), while its east half reaches 28 m inside (score > 0). If boxHidden tests only the centre, what happens?",
      options: [
        { label: "The tile is skipped, so the 28 m of shoreline in view vanishes", right: !0, why: "The centre is outside the left wall, so a centre test returns true (skip) and drops the whole tile, visible half included. As you turn the camera, the coast pops in and out." },
        { label: "The tile is drawn, because part of it is in view", right: !1, why: "That is what the best-corner test does. A centre test checks only the midpoint, and that midpoint sits outside." },
        { label: "The graphics chip trims it, so only the hidden half is lost", right: !1, why: "Screen trimming only runs on tiles you send to the graphics chip. Culling runs first and discards the whole tile beforehand." }
      ],
      after: "Now flip between the two tests and drag Camera yaw. Red outlines mark visible tiles wrongly skipped.",
      alt: "Top-down map of 64 ground tiles with the camera view cone.",
      state: () => ({ test: "centre", yaw: 0 }),
      setup: setupCull,
      draw: drawCull,
      controls: (box, s, redraw) => {
        seg(box, "Culling test", [["centre", "Centre test (shoreline pops out)"], ["corner", "Best-corner test (keeps every visible tile)"]], s.test, (v) => {
          s.test = v, redraw();
        }), slider(box, "Camera yaw", -40, 40, 1, s.yaw, (v) => v + "°", (v) => {
          s.yaw = v, redraw();
        });
      }
    },
    {
      title: "Grow mountains from a seed",
      pill: "Ridges",
      stakes: "Every island grows from one starting whole number, the seed, so seed 7 builds the exact same coast every visit. Smooth noise n drifts gently from -1 to +1. Math.abs(n) (written |n|) turns negative numbers positive—so -0.6 and +0.6 both become 0.6—and r = 1 - Math.abs(n) flips that result. Adding finer layers (octaves o, each at half height amp) builds detail, while dividing by 1 + 1.6 * slope2 (steepness squared) calms tiny bumps on steep cliffs.",
      code: [
        "const n = noise(x, y, seed + o); // -1..+1",
        "const r = 1 - Math.abs(n);       // 0..1",
        "const ridge = r * r;",
        "sum += (amp * ridge) / (1 + 1.6 * slope2);",
        "amp *= 0.5; // next octave: half height"
      ],
      legend: "Smooth noise n sweeps from -0.6 through 0.0 to +0.6. Where does ridge = r * r put the highest mountain crest?",
      options: [
        { label: "At n = 0.0, where Math.abs(n) is smallest", right: !0, why: "At n = 0.0, Math.abs(0) is 0, so r = 1 - 0 = 1 and r * r = 1. On both sides (-0.6 and +0.6), r drops to 0.4 and r * r drops to 0.16, folding every zero-crossing into a sharp ridge." },
        { label: "At n = +0.6, the largest input", right: !1, why: "At n = +0.6, Math.abs(0.6) is 0.6, so r = 1 - 0.6 = 0.4 and r * r = 0.16—low flank ground, not a summit." },
        { label: "At both ends, n = -0.6 and n = +0.6", right: !1, why: "Raw |n| peaks at the ends (giving rounded domes with creases at 0), whereas 1 - |n| flips the ends down to 0.16." }
      ],
      after: "Now switch between |n| and (1 - |n|)², change the seed, and adjust octaves.",
      alt: "A cross-section of noise beside an island height map.",
      state: () => ({ seed: 7, octaves: 4, mode: "ridge", damp: !0 }),
      setup: setupRidge,
      draw: drawRidge,
      controls: (box, s, redraw) => {
        seg(box, "Height shape", [["smooth", "Smooth hills |n|"], ["ridge", "Folded ridges (1 - |n|)²"]], s.mode, (v) => {
          s.mode = v, redraw();
        }), seg(box, "Seed", [[7, "Seed 7"], [19, "Seed 19"], [42, "Seed 42"]], s.seed, (v) => {
          s.seed = v, redraw();
        }), seg(box, "Slope damping", [[!0, "Slope damping on"], [!1, "Slope damping off"]], s.damp, (v) => {
          s.damp = v, redraw();
        }), slider(box, "Octaves", 1, 6, 1, s.octaves, (v) => String(v), (v) => {
          s.octaves = v, redraw();
        });
      }
    },
    {
      title: "Make the ocean tile repeat without a seam",
      pill: "Water",
      stakes: "The sea repeats one n-by-n wave square side by side forever (a periodic tile). Light reflects using the wave slope dx—the height difference between right and left neighbours, using remainder % n to wrap across the border. Camera pitch is the up-down tilt angle: looking almost flat toward the horizon makes water mirror-bright (the Fresnel effect). Heights can be stored as smooth decimals (Float32) or rounded to 256 steps (8-bit).",
      code: [
        "const cells = 5.5; // wave cycles per tile",
        "h[x] = wave((x * cells) / n);",
        "const wrap = (i) => h[(i + n) % n];",
        "const dx = (wrap(x + 1) - wrap(x - 1)) * 4;"
      ],
      legend: "Two copies of this ocean tile sit side by side under a harbour lamp. With cells = 5.5 instead of whole number 5, what appears along the border?",
      options: [
        { label: "A sharp line, because each tile stops halfway through a wave cycle", right: !0, why: "With 5.5 cycles, the right edge ends mid-wave while the next copy starts back at cycle 0. Heights jump at the border, dx spikes, and the lamp lights up a straight seam." },
        { label: "Nothing: wrap() hides any mismatch at the border", right: !1, why: "wrap() only reads across the border; when the two edges have mismatched heights, wrap(0) - wrap(n - 2) measures that sudden cliff and shades it as a bright line." },
        { label: "A soft blur that disappears near the horizon", right: !1, why: "Skimming low toward the horizon increases Fresnel mirror reflection, making any slope jump stand out even more." }
      ],
      after: "Now flip 5.5 vs 5 cells, compare 8-bit vs Float32 slopes, and tilt Camera pitch low toward the horizon.",
      alt: "Two copies of a wave tile shaded by slope.",
      state: () => ({ cells: 5.5, bits: 32, pitch: 35 }),
      setup: setupWater,
      draw: drawWater,
      controls: (box, s, redraw) => {
        seg(box, "Cells across the tile", [[5.5, "5.5 cells (razor seam)"], [5, "5 cells (periodic wrap)"]], s.cells, (v) => {
          s.cells = v, redraw();
        }), seg(box, "Height precision", [[8, "8-bit, 256 steps (banded)"], [32, "Float32 (smooth)"]], s.bits, (v) => {
          s.bits = v, redraw();
        }), slider(box, "Camera pitch", 6, 80, 1, s.pitch, (v) => v + "° " + (v < 20 ? "grazing" : v > 60 ? "looking down" : ""), (v) => {
          s.pitch = v, redraw();
        });
      }
    },
    {
      title: "Let rain carve the valleys",
      pill: "Erosion",
      stakes: "Simulated raindrops roll across the height grid carrying soil. fall is how far the ground drops to the next cell (negative means the ground rises uphill). room is how much soil the drop can hold, scaled by constant CARRY. When the step goes uphill (fall < 0), the drop lays soil down (lay). Going downhill with spare room, it carves out soil (take, scaled by CUT), capped at fall so one drop never digs deeper than the step ahead.",
      code: [
        "const room = Math.max(fall, 0.02)*speed*CARRY;",
        "if (fall < 0) lay = Math.min(-fall, soil);",
        "else if (soil <= room) {",
        "  take = Math.min((room - soil) * CUT, fall);",
        "}"
      ],
      legend: "A fast raindrop carrying soil = 0.4 rolls off a steep cliff into a basin step where fall = -0.15 (uphill by 0.15 m). What does it do?",
      options: [
        { label: "It lays down 0.15 of soil, just enough to level the uphill step", right: !0, why: "Because fall < 0, the uphill branch runs and lays min(-fall, soil) = min(0.15, 0.4) = 0.15 of soil, keeping the remaining 0.25." },
        { label: "It digs a pit, because high speed gives it large room", right: !1, why: "High speed increases room, but fall < 0 runs first: water rolling uphill slows and drops soil rather than digging." },
        { label: "It dumps all 0.4 of its soil on that single cell", right: !1, why: "Math.min(-fall, soil) caps the deposit at 0.15 so a single drop never builds a bump taller than the step that stopped it." }
      ],
      after: "Now drop 80 raindrops and flip Cap cut at fall vs Uncapped cut to see why downhill cuts also need Math.min(..., fall).",
      alt: "Side view of a hill eroded by raindrops.",
      state: () => {
        const H = freshHill();
        return { H, start: Float32Array.from(H), drops: 0, path: [], capped: !0 };
      },
      setup: setupErosion,
      draw: drawErosion,
      controls: (box, s, redraw) => {
        const reset = () => {
          s.H = freshHill(), s.start = Float32Array.from(s.H), s.drops = 0, s.path = [];
        }, rain = (count) => {
          for (let i = 0; i < count; i++)
            s.path = rollDrop(s.H, s.drops, s.capped), s.drops++;
          redraw();
        };
        seg(box, "Cut rule", [[!0, "Cap cut at fall (natural valley)"], [!1, "Uncapped cut (runaway pits)"]], s.capped, (v) => {
          s.capped = v, reset(), redraw();
        }), action(box, "Drop 1 raindrop", () => rain(1)), action(box, "Drop 80 raindrops", () => rain(80)), action(box, "Reset hill", () => {
          reset(), redraw();
        });
      }
    },
    {
      title: "Draw ten thousand trees in one call",
      pill: "Forest",
      stakes: "Sending 10,000 separate draw requests to the graphics chip (GPU) takes ~28.4 ms. Instancing draws one 3D tree model (made of triangle corners called verts) thousands of times in a single call (~1.6 ms), reading tree positions from a list in graphics memory (a buffer). Each hillside square has a whole-number plot ID, and each tree gets a fixed 0..1 decimal called chance computed once from the seed at startup.",
      code: [
        "key[i] = plot + chance; // fixed seed order",
        "order.sort((a, b) => key[a] - key[b]);",
        "const drawn = Math.floor(count * density);",
        "drawInstanced(TRIANGLES, 0, verts, drawn);"
      ],
      legend: "Suppose you skip the sort and leave 400 trees in north-to-south row order. When a slow frame draws only the first 50% (drawn = 200), what happens?",
      options: [
        { label: "The north half stays full and the south half goes completely bare", right: !0, why: "In row-by-row order, entries 0..199 are the northern 10 rows. Stopping at 200 saws off the entire southern half of the hillside." },
        { label: "Every second tree is skipped, thinning the whole hillside evenly", right: !1, why: "Drawing the first 200 entries always takes a contiguous prefix; it only thins evenly if that prefix was shuffled across the plot at startup." },
        { label: "Trees flicker randomly on and off every frame", right: !1, why: "Because chance is computed once from the seed at startup, the buffer order never changes between frames—zero flicker." }
      ],
      after: "Now drag Tree density and flip Row order vs Seeded chance shuffle.",
      alt: "A hillside of 400 trees beside draw-time bars.",
      state: () => ({ order: "row", density: 0.5 }),
      setup: setupForest,
      draw: drawForest,
      controls: (box, s, redraw) => {
        seg(box, "Buffer order", [["row", "Row order (south half sawn bald)"], ["shuffle", "Seeded chance shuffle (even thinning)"]], s.order, (v) => {
          s.order = v, redraw();
        }), slider(box, "Tree density", 20, 100, 5, Math.round(s.density * 100), (v) => v + "%", (v) => {
          s.density = v / 100, redraw();
        });
      }
    },
    {
      title: "Steer gulls clear of the cliffs",
      pill: "Gulls",
      stakes: "In 3D space, x and z are flat map coordinates and y is height above the sea; vx and vz are horizontal speed (m/s), and accY is upward steering push. Each gull blends cohesion (steer toward neighbours), alignment (match their velocity), and separation (push away when squared distance d2 < 36, meaning closer than 6 m). To clear cliffs by 14 m, where should the gull check ground height?",
      code: [
        "if (d2 < 36) push -= dx / (d2 + 0.5);",
        "const ahead = heightAt(x + vx*3, z + vz*3);",
        "if (y < ahead + 14) {",
        "  accY += (ahead + 14 - y) * 0.9;",
        "}"
      ],
      legend: "A gull glides at 12 m/s over flat water (height 0) toward a 42 m sea stack 24 m ahead. What happens if it checks heightAt(x, z) straight underneath instead of 3 seconds ahead?",
      options: [
        { label: "It stays low over water until reaching the rock, then climbs too late and hits it", right: !0, why: "Directly below the gull, heightAt(x, z) reads 0 m all the way to the cliff base, so accY adds zero lift until impact. Checking 3 s ahead (36 m) spots the 42 m stack early." },
        { label: "It still climbs smoothly over the rock in time", right: !1, why: "Without lookahead, lift starts at distance 0 m from a vertical 42 m wall—far too late for gradual upward acceleration." },
        { label: "It brakes to a hover in front of the cliff", right: !1, why: "The floor rule only adds upward push (accY); gulls keep flying forward between 9 and 15 m/s." }
      ],
      after: "Now press Play or Step 0.5 s and flip 3 s lookahead vs 0 s under-bird check.",
      alt: "Side view of a gull flock flying toward a sea stack.",
      state: () => ({ look: 3, separate: !0, flock: freshFlock(), playing: !1, raf: 0 }),
      setup: setupGulls,
      draw: drawGulls,
      controls: (box, s, redraw) => {
        const stop = () => {
          s.playing = !1, s.raf && cancelAnimationFrame(s.raf), s.raf = 0, play.textContent = "Play", play.setAttribute("aria-pressed", "false");
        }, tick = () => {
          if (s.playing) {
            if (stepFlock(s), redraw(), s.flock.time > 60 || document.hidden) {
              stop();
              return;
            }
            s.raf = requestAnimationFrame(tick);
          }
        };
        seg(box, "Floor check", [[3, "3 s lookahead (climbs early)"], [0, "0 s under-bird check (clips cliff)"]], s.look, (v) => {
          s.look = v, s.flock = freshFlock(), redraw();
        }), seg(box, "Separation", [[!0, "Separation on (6 m push)"], [!1, "Separation off"]], s.separate, (v) => {
          s.separate = v, s.flock = freshFlock(), redraw();
        });
        const play = action(box, "Play", () => {
          if (s.playing) {
            stop();
            return;
          }
          s.playing = !0, play.textContent = "Pause", play.setAttribute("aria-pressed", "true"), s.raf = requestAnimationFrame(tick);
        }, "ofw-play");
        play.setAttribute("aria-pressed", "false"), reduceMotion && (play.hidden = !0), action(box, "Step 0.5 s", () => {
          for (let i = 0; i < 5; i++) stepFlock(s);
          redraw();
        }), action(box, "Restart flock", () => {
          stop(), s.flock = freshFlock(), redraw();
        }), document.addEventListener("visibilitychange", () => {
          document.hidden && stop();
        });
      }
    },
    {
      title: "Apply two rules to a new scene",
      pill: "Transfer",
      stakes: "Brand-new scene: a 3D city viewer streams 12,000 rooftop solar panels in 128 m square city blocks to a headset running at 90 frames a second (an 11.1 ms frame budget). Under heavy load, two bugs appear at once: blocks along the right edge of vision pop out while still partly visible, and dropping panel density to 60% leaves the southern 40% of every block bare.",
      code: null,
      legend: "Which pair of repairs fixes both bugs without causing flicker?",
      options: [
        { label: "Test each block’s best corner against the view cone walls instead of its centre, and sort each block’s panels once at startup by a seeded chance number before drawing the first 60%", right: !0, why: "Testing the best corner keeps any city block that still touches the view cone, and sorting once per block by a fixed seeded number makes the first 60% thin evenly across north and south with zero frame-to-frame flicker." },
        { label: "Shorten the view distance and slow the headset to 60 frames a second so each frame has 16.7 ms", right: !1, why: "Giving each frame more time does not fix either bug: blocks straddling the right wall still pop under a centre test, and row-ordered buffers still saw off the south." },
        { label: "Split into smaller 32 m blocks and pick a fresh random 60% of panels every frame", right: !1, why: "Smaller blocks still pop at the edge under a centre test, and re-rolling random panels every frame makes rooftops shimmer and flicker." }
      ],
      after: "Transfer check complete—you combined positive-corner culling with deterministic prefix thinning on an unseen system.",
      alt: null,
      draw: null
    }
  ], PLACE = [1, 2, 0, 1, 2, 0, 1];
  STEPS.forEach((def, i) => {
    const right = def.options.find((o) => o.right), wrong = def.options.filter((o) => !o.right);
    wrong.splice(PLACE[i], 0, right), def.options = wrong;
  });
  let unlocked = 0;
  const progress = el("p", "ofw-progress", "0 of 7 completed — lock in a prediction on each step");
  progress.setAttribute("aria-live", "polite");
  const pills = el("nav", "ofw-pills");
  pills.setAttribute("aria-label", "Jump to a step");
  const rungs = [];
  root.append(progress, pills), STEPS.forEach((def, index) => {
    const n = index + 1, id = "ofw-step-" + n, pill = el("button", "ofw-pill", n + " · " + def.pill);
    pill.type = "button", pills.append(pill);
    const sec = el("section", "ofw-rung");
    sec.id = id, sec.setAttribute("aria-labelledby", id + "-title");
    const heading = el("h3", null, (n <= 6 ? "Step " + n + " of 6 · " : "Transfer Check · ") + def.title);
    if (heading.id = id + "-title", heading.tabIndex = -1, sec.append(heading, el("p", "ofw-stakes", def.stakes)), def.code) {
      const pre = el("pre", "ofw-code");
      pre.append(el("code", null, def.code.join(`
`))), sec.append(pre);
    }
    const form = el("div", "ofw-predict");
    form.setAttribute("role", "radiogroup");
    const qId = id + "-q";
    form.setAttribute("aria-labelledby", qId);
    const q = el("p", "ofw-question", def.legend);
    q.id = qId, form.append(q), def.options.forEach((o, i) => {
      const label = el("label", "ofw-option"), radio = el("input");
      radio.type = "radio", radio.name = id + "-guess", radio.value = String(i), label.append(radio, el("span", null, o.label)), form.append(label);
    });
    const lock = el("button", "ofw-lock", "Lock in prediction");
    lock.type = "button", form.append(lock);
    const feedback = el("p", "ofw-feedback");
    feedback.setAttribute("aria-live", "polite"), sec.append(form, feedback);
    const rung = { def, sec, state: def.state ? def.state() : {}, redraw: () => {
    } };
    if (def.draw) {
      const controls = el("div", "ofw-controls");
      controls.hidden = !0;
      const figure = el("div", "ofw-figure"), canvas = el("canvas", "ofw-canvas");
      canvas.setAttribute("role", "img"), canvas.setAttribute("aria-label", def.alt);
      const readout = el("p", "ofw-readout");
      readout.setAttribute("aria-live", "polite"), figure.append(canvas, readout), sec.append(controls, figure), rung.controls = controls, rung.redraw = () => {
        const g = prep(canvas);
        if (!rung.unlocked && def.setup) {
          const setupWords = def.setup(g.ctx, g.w, g.h, rung.state);
          readout.textContent = setupWords, canvas.setAttribute("aria-label", def.alt + " " + setupWords);
          return;
        }
        const words = def.draw(g.ctx, g.w, g.h, rung.state);
        readout.textContent = words, canvas.setAttribute("aria-label", def.alt + " " + words);
      }, def.controls(controls, rung.state, rung.redraw);
    }
    lock.addEventListener("click", () => {
      const picked = form.querySelector("input:checked");
      if (!picked) {
        feedback.className = "ofw-feedback is-hint", feedback.textContent = "Pick one answer first, then lock it in.";
        return;
      }
      const choice = def.options[Number(picked.value)];
      if (!def.draw && !choice.right) {
        feedback.className = "ofw-feedback is-wrong", feedback.textContent = "Not quite, and this is the usual trap. " + choice.why + " Pick another repair and lock it in.", lock.textContent = "Try another prediction";
        return;
      }
      form.querySelectorAll("input").forEach((r) => {
        r.disabled = !0;
      }), lock.disabled = !0, lock.textContent = "Prediction locked", feedback.className = "ofw-feedback " + (choice.right ? "is-right" : "is-wrong"), feedback.textContent = (choice.right ? "Right. " : "Not quite, and this is the usual trap. ") + choice.why + " " + def.after, rung.controls && (rung.controls.hidden = !1), unlocked++, progress.textContent = unlocked + " of 7 completed — lock in a prediction on each step", pill.classList.add("is-done"), pill.setAttribute("aria-label", n + " · " + def.pill + " (prediction locked)"), sec.classList.add("is-unlocked"), rung.unlocked = !0, rung.redraw();
    }), pill.addEventListener("click", () => {
      sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), heading.focus({ preventScroll: !0 });
    }), root.append(sec), rungs.push(rung);
  });
  const redrawAll = () => rungs.forEach((r) => r.redraw());
  if (redrawAll(), typeof ResizeObserver == "function") {
    let last = root.clientWidth;
    new ResizeObserver(() => {
      root.clientWidth !== last && (last = root.clientWidth, redrawAll());
    }).observe(root);
  } else
    window.addEventListener("resize", redrawAll);
})();
