(() => {
  'use strict';
  const { el, canvas, fill, line, dot, gradient, pin, plot, transport, question } = pins;
  const { frames, source, sub, tile, slabs, goal, first } = replayLesson;
  const { sample, projection, intervals, narrow } = replayMeasure;
  const checks = intervals();
  const startCheck = el('bounds').textContent.trim();
  const mint = '#82f0dd',
    sun = '#ffcf97',
    ink = '#111832';
  let units = sub,
    selectedCheck = null,
    unlocked = false,
    replayOpen = false;
  const noise = (i, j) => {
    const u = Math.imul(i + 203, 0x9e3779b1) ^ Math.imul(j + 403, 0xff51afd7);
    const v = Math.imul(u ^ (u >>> 15), 0x85ebca6b);
    return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
  };

  function dusk({ c, w, h }) {
    c.fillStyle = gradient(c, 0, h * 0.8, '#48397f', '#ad6995', '#ff916f', '#ffa978');
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++)
      dot(c, [noise(i, 65) * w, noise(i, 31) * h * 0.48], noise(i, 11) * 1.25, '#ffe7c66b');
    const cx = w * 0.77,
      cy = h * 0.31,
      r = h * 0.125;
    const g = c.createRadialGradient(cx, cy, r, cx, cy, r * 2.3);
    g.addColorStop(0, '#ffdd9399');
    g.addColorStop(1, '#f5a76e00');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    dot(c, [cx, cy], r, '#ffda94');
    for (let i = 0; i < 26; i++) {
      const x = w * noise(i, 13),
        y = h * (0.14 + 0.32 * noise(i, 4));
      line(
        c,
        [
          [x, y],
          [x + noise(i, 8) * w * 0.16, y],
        ],
        '#ffbb967c',
        1 + noise(i, 9) * h * 0.013,
      );
    }
    for (const [i, color] of ['#be6c84', '#985b88', '#594573', '#38395d'].entries()) {
      const points = [];
      for (let j = 0; j <= 110; j++) {
        const t = j / 110;
        const peak =
          h *
          (0.46 +
            i * 0.12 +
            0.075 * Math.cos(t * 15 + 1.4 * i) +
            0.055 * Math.sin(t * 39 + 3 * i) +
            0.037 * noise(j, i));
        points.push([w * t, peak]);
        if (i > 1 && j % 3 !== 0) {
          const height = h * (0.012 + noise(i, j) * 0.069),
            x = t * w;
          fill(
            c,
            [
              [x - height * 0.23, peak + 6],
              [x, peak - height],
              [x + height * 0.23, peak + 6],
            ],
            color,
          );
        }
      }
      fill(c, [[0, h], ...points, [w, h]], color);
    }
  }
  function platforms({ c, w, h }, view) {
    const s = view.scale * tile;
    const solid = gradient(c, 0, h, '#34274f', '#1f2043', '#141c33');
    c.save();
    for (const [col, row, length] of slabs) {
      const [x, y] = view.at(col * tile, row * tile);
      const end = x + length * s;
      if (x > w || end < 0 || y > h || y + s < 0) continue;
      c.fillStyle = solid;
      c.fillRect(x, y, length * s, s);
      c.strokeStyle = '#73698c';
      c.lineWidth = 1;
      c.strokeRect(x, y, length * s, s);
      for (let i = 0; i < length; i++) {
        const a = x + i * s;
        if (a > w || a + s < 0) continue;
        line(
          c,
          [
            [a, y],
            [a, y + s],
          ],
          '#8a789245',
          1,
        );
        // The cut surfaces carry a scale with one small tick per pixel.
        for (let j = 0; j <= 8; j++) {
          const tx = a + (s * j) / 8;
          line(
            c,
            [
              [tx, y + 1],
              [tx, y + (j % 4 === 0 ? 8 : 4)],
            ],
            '#f8d5969e',
          );
        }
        for (let j = 1; j < 10; j++) {
          const d = (j * s) / 10;
          line(
            c,
            [
              [a + d, y + 5],
              [a + 4, y + d],
            ],
            '#8f9ab626',
            1.5,
          );
          line(
            c,
            [
              [a + s - 5, y + d],
              [a + d, y + s - 5],
            ],
            '#8f9ab626',
            1.5,
          );
        }
      }
      line(
        c,
        [
          [x, y],
          [end, y],
        ],
        '#ffe1b4',
        2,
      );
      line(
        c,
        [
          [x, y + s],
          [end, y + s],
        ],
        '#ba9dc8',
        2,
      );
    }
    c.restore();
  }

  function flag({ c, w, h }, view) {
    const [x, y] = view.at(goal[0] * tile, goal[1] * tile);
    const size = tile * view.scale;
    if (x >= w || y >= h || x + size <= 0 || y + size <= 0) return null;
    // Any player corner inside the dashed tile counts as a flag touch.
    c.save();
    c.translate(x, y);
    c.fillStyle = '#ffedb538';
    c.fillRect(0, 0, size, size);
    c.strokeStyle = ink;
    c.lineWidth = 1.5;
    c.setLineDash([4, 3]);
    c.strokeRect(0, 0, size, size);
    c.setLineDash([]);
    const pole = [
      [size * 0.24, size],
      [size * 0.24, size * 0.1],
    ];
    line(c, pole, ink, 5);
    line(c, pole, '#fff7ca', 2);
    fill(c, [pole[1], [size * 0.9, size * 0.32], [size * 0.24, size * 0.55]], '#fff184');
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.stroke();
    c.restore();
    return { left: x, top: y, width: size, height: size };
  }

  function mark(c, b, color, dashes, faint) {
    c.save();
    c.globalAlpha = faint ? 0.56 : 1;
    c.setLineDash(dashes ? [6, 6] : []);
    c.strokeStyle = '#0d243cda';
    c.lineWidth = faint ? 3 : 5.8;
    c.strokeRect(b.left, b.top, b.width, b.height);
    c.lineWidth = faint ? 1.6 : 2.8;
    c.strokeStyle = color;
    c.fillStyle = color + '50';
    if (!faint) c.fillRect(b.left, b.top, b.width, b.height);
    c.strokeRect(b.left, b.top, b.width, b.height);
    c.restore();
  }
  function draw(screen, reading, zoom) {
    const { c, w, h } = screen;
    const { i, current, previous } = reading;
    const view = projection(w, h, zoom, reading);
    dusk(screen);
    platforms(screen, view);
    const a = view.bounds(current.a),
      b = view.bounds(current.b);
    const posA = [a.left, a.top],
      posB = [b.left, b.top];
    el('scene').dataset.left = posA.join(',');
    el('scene').dataset.right = posB.join(',');
    const blocked = [a, b];
    const finish = flag(screen, view);
    if (finish) blocked.push(finish);
    if (previous) {
      mark(c, view.bounds(previous.a), '#effdff', false, true);
      if (previous.bytes.length) mark(c, view.bounds(previous.b), '#effdff', true, true);
    }
    const match = a.left === b.left && a.top === b.top;
    mark(c, a, mint, false, false);
    mark(c, b, sun, true, false);
    if (i === first - 1 || i === first) {
      const corner = view.at(19 * tile, 7 * tile);
      const [x, y] = corner;
      line(
        c,
        [
          [x - 14, y],
          [x, y],
          [x, y - 14],
        ],
        '#fff6be',
        4,
      );
      blocked.push({ left: x - 16, top: y - 16, width: 32, height: 32 });
      if (i === first) {
        const past = view.at(previous.a.x, previous.a.y);
        const middle = [posA[0], past[1]];
        line(c, [past, middle, posA], ink, 5);
        line(c, [past, middle, posA], mint, 2.5);
      }
    }
    if (match) pin(screen, posA, 'Both · top ' + current.a.y / sub + ' px', mint, 1, blocked);
    else {
      pin(screen, posA, '1.0 · ' + current.a.y / sub + ' px', mint, 2, blocked);
      pin(screen, posB, '1.1 · ' + current.b.y / sub + ' px', sun, -2, blocked);
    }
  }
  const series = ['a', 'b'].map((key, j) => ({
    values: frames.map((f) => f[key].y / (sub * 80)),
    ink: j ? sun : mint,
    dashed: j === 1,
  }));
  function buttonName(input) {
    if (input === null) return 'Start';
    const keys = [];
    for (const [index, key] of ['Left', 'Right', 'Jump'].entries()) {
      if (input[index + 1] !== '.') keys.push(key);
    }
    return keys.join(' + ') || 'No buttons';
  }
  function displaySource(i) {
    const nodes = source.map(([n, code]) => {
      const line = document.createElement(i === first || n >= 237 ? 'strong' : 'span');
      line.textContent = n + '  ' + code;
      return line;
    });
    el('snippet').replaceChildren(...nodes);
  }
  function clearCheck() {
    selectedCheck = null;
    el('bounds').textContent = startCheck;
    for (const button of el('probes').children) button.setAttribute('aria-pressed', 'false');
  }
  function showCheck(i, explanation) {
    if (!selectedCheck) return;
    if (selectedCheck.i !== i) return clearCheck();
    for (const button of el('probes').children)
      button.setAttribute('aria-pressed', String(i === Number(button.textContent)));
    const { low, high, agree } = selectedCheck;
    const step = checks.indexOf(selectedCheck) + 1;
    const verdict = agree ? 'matches.' : 'differs.';
    const next =
      high === low + 1
        ? 'No frames in between. The split starts at frame ' + high + '.'
        : 'Which frame is halfway between them? Round down.';
    el('bounds').textContent =
      `Check ${step} of ${checks.length} · Frame ${i} ${verdict} ${explanation} ` +
      `Last known match ${low}. First known difference ${high}. ${next}`;
  }

  function describe(s, explanation) {
    const { i, current } = s;
    if (!unlocked)
      return 'The dot marks both top left corners at x = 151.5 pixels, half a pixel left of the ceiling’s end at 152. The box keeps moving right even with no buttons pressed.';
    const tops =
      'Top edge · 1.0 at ' + current.a.y / sub + ' px, 1.1 at ' + current.b.y / sub + ' px. ';
    if (i === 94) return tops + 'Both left edges are at 148.5 px. Will moving 1.5 px clear 152?';
    if (i === 95)
      return tops + 'Both hit the ceiling. Even moving right first reaches only x = 150.';
    if (i === 98)
      return tops + 'Both have cleared x = 152 now. Jump is still held from frame 97. Only a new press on the ground starts a jump. In 1.1 the box stays on the ground. Try frames 108 and 109.';
    if (i === 108)
      return tops + 'Both boxes are on the ground. The player released Jump. Step once to see what a new press does.';
    if (current.a.done && !current.b.done)
      return tops + explanation + ' Only 1.0 touches the dashed flag tile and finishes.';
    return tops + explanation;
  }
  function paint(i, zoom) {
    const s = sample(i);
    const { current, gap } = s;
    const scene = canvas('scene');
    if (scene) draw(scene, s, zoom);
    el('caption').textContent = 'Frame ' + i + '   /   ' + buttonName(current.input);
    el('clock').textContent = 'Frame ' + i + ' / ' + (frames.length - 1);
    const explanation =
      gap === 0
        ? 'The top edges agree.'
        : (gap > 0 ? 'Version 1.0' : 'Version 1.1') + ' is ' + Math.abs(gap) + ' pixels higher.';
    el('reading').textContent = describe(s, explanation);
    if (!unlocked) return;
    el('cursor').setAttribute(
      'aria-valuetext',
      'Frame ' +
        i +
        ' of ' +
        (frames.length - 1) +
        ', ' +
        buttonName(current.input) +
        '. ' +
        el('reading').textContent,
    );
    if (replayOpen) plot(series, i);
    el('frame').textContent = 'After frame ' + i;
    for (const key of ['a', 'b']) {
      el('x' + key).textContent = current[key].x / units;
      el('y' + key).textContent = current[key].y / units;
      el('v' + key).textContent = current[key].vy / units;
    }
    el('unit').textContent = units === 1 ? 'Subpixels' : 'Pixels';
    el('units').textContent = units === 1 ? 'Use pixels' : 'Use subpixels';
    el('jump-back').hidden = i===94;
    const bytes=n=>'['+(n&255)+', '+((n>>8)&255)+']';
    const values=box=>'x '+bytes(box.x)+', y '+bytes(box.y)+', vertical speed '+bytes(box.vy);
    el('pairs').textContent = 'At frame '+i+', version 1.0 stores '+values(current.a)+'. Version 1.1 stores '+values(current.b)+'.';
    el('bytes').textContent = current.bytes.length
      ? 'Frame ' + i + ' · Bytes at addresses ' + current.bytes.join(', ') + ' differ.'
      : 'Both versions still agree on all 32 bytes.';
    showCheck(i, explanation);
    displaySource(i);
  }
  const clock = transport(frames.length - 1, first - 1, paint);
  for (const check of checks) {
    const button = document.createElement('button');
    button.textContent = check.i;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      selectedCheck = check;
      clock.seek(check.i);
      el('bounds').scrollIntoView({ block: 'nearest' });
    };
    el('probes').append(button);
  }
  el('units').onclick = () => {
    units = units === 1 ? sub : 1;
    clock.redraw();
  };
  el('first').onclick = () => clock.seek(first);
  el('previous').onclick = () => clock.seek(first - 1);
  el('finish').onclick = () => clock.seek(frames.length - 1, 'cursor');
  // The graph, previous positions and worked search all give away frame 95.
  function setReplay(open) {
    replayOpen = open;
    for (const node of document.querySelectorAll('[data-replay]')) node.hidden = !open;
    el('forecast').hidden = open || !unlocked;
    el('forecast-result').hidden = !open;
    el('another').textContent = open ? 'Predict frame 95 again' : 'Go to frame 94';
  }
  function resetForecast() {
    setReplay(false);
    el('forecast').reset();
    el('forecast').querySelector('[role="alert"]').textContent = '';
    el('forecast-result').textContent = '';
    el('record').open = false;
  }
  el('jump-back').onclick=()=>{
    clock.seek(94);
    el('forecast').querySelector('input').focus({preventScroll:true});
    el('reading').scrollIntoView({block:'center'});
  };
  el('another').onclick = () => {
    if (replayOpen) resetForecast();
    clock.seek(94);
    const forecast = el('forecast');
    forecast.querySelector('input').focus({ preventScroll: true });
    forecast.scrollIntoView({
      block: forecast.offsetHeight + 20 > innerHeight ? 'start' : 'nearest',
    });
  };
  const { save, predict } = question(
    'replay',
    0,
    [
      'On frame 97, version 1.0 reaches x = 153 before rising four pixels. In 1.1 the ceiling stops the rise.',
      'On frame 97, version 1.1 tries to rise at x = 151.5 under the ceiling. Version 1.0 clears it first.',
      'Both read Jump on frame 97. Only 1.0 moves clear before trying to rise. It rises four pixels.',
    ],
    () => {
      unlocked = true;
      resetForecast();
      clock.seek(first);
    },
    () => {
      unlocked = false;
      resetForecast();
      resetRange(79);
      clearCheck();
      document.querySelector('.memory').open = false;
      units = sub;
      clock.seek(first - 1);
    },
  );
  predict(
    el('forecast'),
    'frame-95',
    1,
    [
      'Moving right first helped on frame 97. Here 148.5 + 1.5 reaches only 150, still 2 px short of 152.',
      'Version 1.1 hits at 148.5 px. Even after moving right, 1.0 hits at 150 px. Both stay at y = 56 px.',
      'The left corner must reach 152 px before the rise. Neither 148.5 nor 148.5 + 1.5 = 150 clears it.',
    ],
    (result) => {
      setReplay(true);
      el('forecast-result').textContent = 'Frame 95 · ' + result;
      clock.seek(95);
      el('forecast-result').focus({ preventScroll: true });
      el('forecast-result').scrollIntoView({ block: 'start' });
    },
  );

  let startFrame, low, high;
  function showRange() {
    el('narrow').hidden = high === low + 1;
    el('new-range').hidden = !el('narrow').hidden;
    el('range').textContent =
      'Frame ' + low + ' matches. Frame ' + high + ' differs. Which frame is halfway? Round down.';
    el('midpoint').value = '';
  }
  function resetRange(start) {
    startFrame = low = start;
    high = 108;
    el('step-result').textContent = '';
    el('range-warning').textContent = '';
    showRange();
  }
  el('new-range').onclick = () => {
    resetRange(startFrame === 79 ? 91 : 79);
    el('midpoint').focus();
  };
  el('narrow').onsubmit = (e) => {
    e.preventDefault();
    const guess = el('midpoint').valueAsNumber;
    const { halfway, frame, agree, correct, next } = narrow(low, high, guess);
    const calculation = '(' + low + ' + ' + high + ') ÷ 2 = ' + halfway + '. ';
    const rounding = frame === halfway ? '' : 'Round down to ' + frame + '. ';
    let result;
    if (correct) {
      const change = agree
        ? 'All 32 bytes match. Move the left end'
        : 'The bytes differ. Move the right end';
      result = 'Yes. ' + calculation + rounding + change + ' to ' + frame + '.';
      if (next[0] + 1 === next[1])
        result += ' The ends are neighbours. The first difference is frame ' + next[1] + '.';
    } else {
      let why = 'Use both ends of this range. ';
      if (guess <= low || guess >= high) why = 'Check between the ends. ';
      else if (halfway !== frame && guess === frame + 1) why = 'That rounds up. ';
      result =
        'You chose ' + guess + '. ' + why + calculation + rounding + 'Try frame ' + frame + '.';
    }
    const entry = {
      prompt: el('range').textContent,
      answer: String(guess),
      correct,
      result,
      low,
      high,
    };
    if (!save('midpoint-' + low + '-' + high, entry, el('range-warning'))) return;
    if (correct) {
      [low, high] = next;
      clearCheck();
      clock.seek(frame);
    }
    el('step-result').textContent = result;
    showRange();
    el('step-result').focus({ preventScroll: true });
    el('step-result').scrollIntoView({ block: 'center' });
  };
  resetRange(79);
  clock.redraw();
})();
