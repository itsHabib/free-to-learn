(() => {
  'use strict';
  const { el, canvas, fill, line, dot, gradient, pin, plot, transport, question } = pins;
  const { setting, measure, projection } = waterMeasure;
  const { source, size: n } = waterLesson;
  const fixed = (v) => v.toFixed(4);
  const green = '#82f0dd',
    peach = '#ffcf97',
    night = '#073548';
  let study = measure(5),
    unlocked = false,
    selected = null;
  const noise = (i, j) => {
    const u = Math.imul(i + 203, 0x9e3779b1) ^ Math.imul(j + 403, 0xff51afd7);
    const v = Math.imul(u ^ (u >>> 15), 0x85ebca6b);
    return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
  };

  function sky({ c, w, h }) {
    c.fillStyle = gradient(c, 0, h * 0.38, '#3aa4c1', '#aae6dd', '#ffe9b9');
    c.fillRect(0, 0, w, h);
    const cx = w * 0.71,
      cy = h * 0.24,
      r = h * 0.071;
    const g = c.createRadialGradient(cx, cy, r, cx, cy, r * 4);
    g.addColorStop(0, '#fff5bfe6');
    g.addColorStop(1, '#ffce9100');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    dot(c, [cx, cy], r, '#fff9e3');
    for (let i = 0; i < 18; i++) {
      const x = w * noise(i, 7),
        y = h * (0.05 + noise(2, i) * 0.15);
      line(
        c,
        [
          [x, y],
          [x + noise(i, 20) * w * 0.16, y],
        ],
        '#fff6dd4a',
        h * (0.003 + 0.007 * noise(i, 12)),
      );
    }
    for (const [a, z, ink, phase] of [
      [0.24, 0.1, '#7ab4b5', 1],
      [0.26, 0.12, '#338d94', 5],
      [0.31, 0.24, '#166072', 11],
    ]) {
      const points = [];
      for (let i = 0; i <= 200; i++) {
        const t = i / 200;
        const mask = Math.min(1, Math.abs(t - 0.66) * 2.85) ** 1.6;
        const ridge =
          0.55 +
          0.3 * Math.sin(t * 19 + phase) +
          0.08 * Math.sin(t * 87 + phase) +
          noise(i, phase) * 0.09;
        points.push([w * t, h * (a + (1 - mask) * 0.095 - z * mask * ridge)]);
      }
      fill(c, [[0, h * 0.46], ...points, [w, h * 0.46]], ink);
    }
    c.fillStyle = gradient(c, h * 0.36, h * 0.5, '#70cec6', '#018a9a');
    c.fillRect(0, h * 0.36, w, h * 0.64);
    for (let i = 0; i < 140; i++) {
      const y = h * (0.36 + noise(i, 13) * 0.08);
      const x = w * (0.69 + (noise(i, 8) - 0.5) * 0.13);
      line(
        c,
        [
          [x, y],
          [x + w * 0.035 * noise(15, i), y],
        ],
        '#ffe8ab91',
        1,
      );
    }
  }

  function sea({ c, w, h }, project, row) {
    const { tile, address, height } = study;
    const point = (u, d) => project(u, d, height(u, row + d));
    const from = project(0, 0, 0)[0] - w / 2;
    const width = (d) => Math.ceil((w * (1 + d * 0.065)) / (4 * from)) + 2;
    let back;
    for (let d = 42; d >= 0; d--) {
      const edge = width(d);
      const front = new Map();
      for (let u = -edge; u <= edge; u++) front.set(u, point(u, d));
      if (!back) {
        back = front;
        continue;
      }
      for (let u = -edge; u < edge; u++) {
        const p = front.get(u),
          q = front.get(u + 1);
        const corners = [p, q, back.get(u + 1), back.get(u)];
        const offset = address(u, row + d);
        const sx = tile[offset],
          sy = tile[offset + 1],
          z = tile[offset + 2];
        const light = Math.min(1, Math.max(0, 0.43 + 0.68 * sx - 0.55 * sy + 0.32 * (z - 0.6)));
        const along = Math.abs(p[0] / w - 0.7);
        const warm = Math.max(0, 1 - along * 6) ** 3 * Math.max(0, Math.min(1, 0.22 - sy + sx));
        const glitter = warm > 0.32 && noise(u, d + row) > 0.55;
        const v = light + warm * 0.28;
        const ink = glitter
          ? '#fff2c4'
          : warm > 0.37
            ? '#ffe3aa'
            : 'rgb(' +
              Math.round(3 + v * v * 54 + warm * 242) +
              ',' +
              Math.round(90 + v * 104 + warm * 83) +
              ',' +
              Math.round(115 + v * 78 + warm * 26) +
              ')';
        fill(c, corners, ink);
        c.strokeStyle = ink;
        c.lineWidth = 0.75;
        c.stroke();
        if (light > 0.75 && d % 2 === 0) line(c, [p, q], '#affaf877', 1);
        if (u === 0) line(c, [p, back.get(0)], '#fcfce693', 1.2);
      }
      back = front;
    }
    const edge = [...back.values()];
    fill(c, [[0, h], ...edge, [w, h]], gradient(c, h * 0.62, h, '#0b7184', '#064456', '#073448'));
    for (let d = 1; d < 7; d++) {
      const path = edge.map(([x, y]) => [x, y + d * h * 0.045]);
      line(c, path, '#a2faff1a', 1);
    }
    for (let j = 0; j < 105; j++)
      dot(c, [w * noise(j, 9), h * (0.83 + 0.16 * noise(j, 18))], 0.3 + noise(j, 5), '#a2faff45');
    line(c, edge, '#062d40', 4);
    line(c, edge, '#f5fff1', 2);
    return [back.get(-1), back.get(0)];
  }

  function draw(screen, reading, zoom) {
    const { w, h, c } = screen;
    sky(screen);
    const project = projection(w, h, zoom);
    const [left, right] = sea(screen, project, reading.row);
    const reserve = [left, right].map(([x, y]) => ({
      left: x - 12,
      top: y - 12,
      width: 24,
      height: 24,
    }));
    const [a, b] = [reading.left, reading.right];
    line(c, [left, right], night, 5);
    line(c, [left, right], peach, 2.8);
    pin(screen, left, '63 · ' + fixed(a), green, -1, reserve);
    pin(screen, right, '0 · ' + fixed(b), peach, 1, reserve);
    el('scene').dataset.left = left.join(',');
    el('scene').dataset.right = right.join(',');
  }

  // The grid and the stored columns span the same tile. The final column
  // sits one sample interval short of the right edge, even for whole counts.
  const comparisonCounts = (cells) => (Number.isInteger(cells) ? [cells, 5.5] : [5, cells]);
  const countLabel = (cells) => cells + (cells === 1 ? ' cell' : ' cells');
  function drawGrid() {
    const screen = canvas('grid');
    if (!screen) return;
    const { c, w } = screen;
    const counts = comparisonCounts(study.cells);
    c.font = 'bold 13px ui-monospace, monospace';
    c.textBaseline = 'middle';
    const start = Math.ceil(c.measureText('12.0000').width) + 6;
    const span = w - 12 - start;
    for (const [row, count] of counts.entries()) {
      const y = 10 + row * 27;
      const color = count === study.cells ? '#006b64' : '#41616a';
      c.fillStyle = color;
      c.fillText(String(count), 0, y);
      c.fillRect(start, y - 1, span, 2);
      for (let j = 0; j <= count; j++) {
        const x = start + (span * j) / count;
        const repeats = j === 0 || j === count;
        dot(c, [x, y], repeats ? 8 : 4.5, color);
        if (!repeats) continue;
        c.fillStyle = '#ffffff';
        c.fillText('A', x - 4, y + 1);
      }
      if (!Number.isInteger(count)) {
        c.fillStyle = '#9c4117';
        c.fillRect(start + span - 1.5, y - 7, 3, 14);
      }
    }
    c.fillStyle = night;
    c.fillText('Columns', 0, 63);
    for (let j = 0; j < n; j++) {
      const x = start + (span * j) / n;
      const width = j === n - 1 ? 2.5 : 1;
      c.fillRect(x - width / 2, 58, width, 10);
    }
    const end = start + span;
    c.fillText('0', start - 4, 82);
    line(
      c,
      [
        [end - span / n, 69],
        [end - 18, 78],
      ],
      night,
      1.5,
    );
    c.fillText('63', end - 36, 82);
    c.fillStyle = '#9c4117';
    c.fillRect(end - 1, 58, 2, 14);
    c.fillText('0', end - 4, 82);
  }

  function showSource() {
    el('origin').textContent =
      (selected?.source ?? 'Preview of stages/world-04.html') + ' · waveTile · Lines 694–736';
    const rows = source.map(([line, code]) => {
      const node = document.createElement(line === 716 ? 'strong' : 'span');
      node.textContent = line + '  ' + (line === 716 ? 'let cells = ' + study.cells + ';' : code);
      return node;
    });
    el('snippet').replaceChildren(...rows);
  }

  function paint(i, zoom) {
    const row = study.sample(i);
    const scene = canvas('scene');
    if (scene) draw(scene, row, zoom);
    el('caption').textContent = 'Wave tile   /   ' + countLabel(study.cells);
    el('clock').textContent = 'Row ' + i + ' / ' + (n - 1);
    el('cursor').setAttribute('aria-valuetext', 'Row ' + i + ', gap ' + fixed(row.gap));
    const peak = unlocked && i === study.peak ? ' (largest)' : '';
    el('reading').textContent =
      `Row ${i} · Each tile has 64 heights across. Column 63 meets column 0 of the next tile. ` +
      `Heights ${fixed(row.left)} and ${fixed(row.right)}. Gap ${fixed(row.gap)}${peak}. We round after subtracting.`;
    if (!unlocked) return;
    const top = Math.max(study.across, study.threshold) * 1.09;
    plot(
      [{ values: study.gaps.map((z) => 1 - z / top), ink: green }],
      i,
      1 - study.threshold / top,
    );
  }

  const clock = transport(n - 1, 58, paint);
  new ResizeObserver(drawGrid).observe(el('grid'));
  function choose(cells, local = null) {
    selected = local;
    study = measure(cells);
    for (const b of el('counts').children)
      b.setAttribute('aria-pressed', String(!selected && cells === Number(b.textContent)));
    el('across').textContent = fixed(study.across);
    el('inside').textContent = fixed(study.inside);
    el('limit').textContent = fixed(study.threshold);
    drawGrid();
    const [whole, partial] = comparisonCounts(cells);
    el('grid-note').textContent =
      `Dots mark corners. At ${whole} we return to A. At ${partial} the bar cuts a cell short. ` +
      'Tick 63 is one step from the next 0.';
    const edge = Number.isInteger(cells)
      ? 'The last corner repeats the first.'
      : 'The tile ends inside a cell.';
    const verdict = study.flagged ? 'exceeds the limit' : 'is within the limit';
    el('diagnosis').textContent =
      `${countLabel(cells)} · ${edge} The largest gap, at row ${study.peak}, ${verdict} for this edge.`;
    showSource();
    clock.seek(study.peak);
  }
  let forecastDone = false,
    pendingCopy = null;
  function showLocal(data) {
    const note =
      !Number.isInteger(data.cells) && !study.flagged
        ? ' The last cell is unfinished. Its gap still fits within the 25% allowance.'
        : '';
    el('local').textContent =
      `${data.source} · Line ${data.line} · ${countLabel(data.cells)}. ` +
      `Largest right-edge gap ${fixed(study.across)} at row ${study.peak}. ` +
      `Largest inside step ${fixed(study.inside)}. Limit ${fixed(study.threshold)}. ` +
      (study.flagged ? 'Sharp jump at the join.' : 'Within the limit.') +
      note;
  }
  function visit(cells, local = null) {
    el('local').textContent = '';
    el('local').className = '';
    const ask = cells === 6.5 && !forecastDone;
    el('challenge').hidden = forecastDone || ask;
    el('forecast').hidden = !ask;
    el('forecast-report').hidden = cells !== 6.5 || ask;
    pendingCopy = ask ? local : null;
    if (ask) {
      clock.pause();
      el('forecast').querySelector('input').focus({ preventScroll: true });
      el('forecast').scrollIntoView({ block: 'center' });
      return;
    }
    choose(cells, local);
    if (local) showLocal(local);
  }
  function resetForecast() {
    forecastDone = false;
    el('forecast').reset();
    el('forecast').querySelector('[role="alert"]').textContent = '';
    el('forecast-result').textContent = '';
    el('record').open = false;
  }
  for (const b of el('counts').children) b.onclick = () => visit(Number(b.textContent));
  el('revise-forecast').onclick = () => {
    resetForecast();
    visit(5.5);
    visit(6.5);
  };
  el('peak').onclick = () => clock.seek(study.peak, 'cursor');
  // file:// cannot reliably download an adjacent HTML file. Save the exact
  // tracked stage bundled at author time, never a learner's selected file.
  el('download').onclick = async () => {
    clock.pause();
    try {
      const bytes = Uint8Array.from(atob(waterLesson.packedStage), (ch) => ch.charCodeAt(0));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await new Response(stream).blob());
      link.download = 'water-study.html';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 15000);
    } catch {
      el('local').className = 'error';
      el('local').textContent =
        'Copy stages/world-04.html in File Explorer or Finder to start this experiment.';
    }
  };
  el('pick').onclick = () => {
    clock.pause();
    el('file').click();
  };
  el('file').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    try {
      const data = await setting(file);
      visit(data.cells, data);
    } catch (error) {
      el('local').className = 'error';
      el('local').textContent = error.message + ' The displayed tile is unchanged.';
    }
  };

  const { predict } = question(
    'water',
    1,
    [
      'Five cells reach the first corner again. At 5.5, the tile ends halfway to the next corner.',
      'At 5 the first corner repeats. At 5.5 the tile stops halfway through a cell, so the next copy can start with a sharp jump.',
      'A gap between neighbouring heights is normal. Five cells end at a corner. Only 5.5 cuts a cell short.',
    ],
    () => {
      unlocked = true;
      resetForecast();
      visit(5.5);
    },
    () => {
      unlocked = false;
      resetForecast();
      visit(5);
      clock.seek(58);
    },
  );
  predict(
    el('forecast'),
    'cells-6.5',
    1,
    [
      'An unfinished cell can still have a small gap. At 6.5 the worst gap is 0.2104, below this tile’s limit of 0.3591.',
      'At 6.5 the gap is 0.2104. The biggest inside step is 0.2873, so the limit is 0.3591. This check covers only the right edge.',
    ],
    (result) => {
      forecastDone = true;
      el('forecast-result').textContent = '6.5 cells · ' + result;
      visit(6.5, pendingCopy);
      el('forecast-result').focus({ preventScroll: true });
      el('forecast-report').scrollIntoView({ block: 'nearest' });
    },
  );
  clock.redraw();
})();
