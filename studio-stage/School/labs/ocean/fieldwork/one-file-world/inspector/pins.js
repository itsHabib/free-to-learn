// The two standalone lessons ship the same drawing and stepping helpers.
// Coordinates in a lesson stay in CSS pixels even on a high-density display.
(() => {
  'use strict';
  const el = (id) => document.getElementById(id);
  function canvas(id) {
    const node = el(id);
    const w = node.clientWidth,
      h = node.clientHeight;
    const factor = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return null;
    const pw = Math.round(w * factor),
      ph = Math.round(h * factor);
    if (node.width !== pw || node.height !== ph) {
      node.width = pw;
      node.height = ph;
    }
    const c = node.getContext('2d');
    c.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    return { c, w, h };
  }
  function line(c, points, ink, width = 1) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
  }
  function fill(c, points, ink) {
    c.fillStyle = ink;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  function dot(c, [x, y], r, ink) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = ink;
    c.fill();
  }
  function gradient(c, top, end, ...colors) {
    const g = c.createLinearGradient(0, top, 0, end);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  // Try nearby spaces first. Move only the text when the subject approaches
  // an edge. The same reading is always available outside the canvas.
  function fit(w, h, point, width, height, side, blocked) {
    const [x, y] = point;
    const candidates = [];
    const gap = w < 360 ? 16 : 28;
    const near = side < 0 ? x - width - gap : x + gap;
    const far = side < 0 ? x + 28 : x - width - 28;
    for (const left of [near, far, x - width / 2]) {
      // Keep the higher replay label above the lower one's pointer when zoomed.
      const middle = y - height / 2;
      const bottom = h - height - 12;
      let heights = [y - 74, y + 38, middle, 12, bottom];
      if (side === 2) heights = [y - 74, 12, middle, y + 38, bottom];
      if (side === -2) heights = [y + 38, bottom, middle, y - 74, 12];
      for (const top of heights) {
        candidates.push({ left, top, width, height });
      }
    }
    // Try the full usable area before giving up on a long label at phone width.
    const inset = 6;
    for (const top of [inset, h - height - inset]) {
      for (const left of [inset, w - width - inset]) candidates.push({ left, top, width, height });
    }
    return candidates.find(
      ({ left: x, top: y }) =>
        x >= inset &&
        x + width <= w - inset &&
        y >= inset &&
        y + height <= h - inset &&
        !blocked.some(
          (b) =>
            x + width + 5 > b.left &&
            x < b.left + b.width + 5 &&
            y + height + 5 > b.top &&
            y < b.top + b.height + 5,
        ),
    );
  }
  function pin(screen, point, label, color, side, blocked) {
    const { c, w, h } = screen;
    const [x, y] = point;
    if (x < 0 || y < 0 || x > w || y > h) return;
    c.font = 'bold ' + (w < 440 ? 12 : 14) + 'px ui-monospace, monospace';
    const box = fit(w, h, point, Math.ceil(c.measureText(label).width) + 20, 30, side, blocked);
    if (box) {
      const { left, top, width, height } = box;
      blocked.push(box);
      const tip = [Math.min(left + width - 10, Math.max(left + 10, x)), top + height / 2];
      line(c, [point, tip], '#092839', 3.6);
      line(c, [point, tip], color, 1.7);
      c.fillStyle = '#092338';
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.beginPath();
      c.roundRect(left, top, width, height, 8);
      c.fill();
      c.stroke();
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillStyle = color;
      c.fillText(label, left + width / 2, top + height / 2 + 1);
    }
    dot(c, point, 6, '#092338');
    dot(c, point, 4, color);
    return box;
  }

  function plot(series, index, limit) {
    const screen = canvas('plot');
    if (!screen) return;
    const { c, w, h } = screen;
    const last = series[0].values.length - 1;
    const x = (i) => 7 + ((w - 14) * i) / last;
    const y = (z) => 7 + z * (h - 14);
    for (const ratio of [0, 0.5, 1])
      line(
        c,
        [
          [7, y(ratio)],
          [w - 7, y(ratio)],
        ],
        '#d0e2df36',
      );
    if (limit != null) {
      c.setLineDash([5, 4]);
      line(
        c,
        [
          [7, y(limit)],
          [w - 7, y(limit)],
        ],
        '#ffcf97',
        1.75,
      );
      c.setLineDash([]);
    }
    for (const { values, ink, dashed } of series) {
      c.setLineDash(dashed ? [4, 5] : []);
      line(
        c,
        values.map((v, i) => [x(i), y(v)]),
        ink,
        dashed ? 2.1 : 2.9,
      );
      c.setLineDash([]);
    }
    line(
      c,
      [
        [x(index), 0],
        [x(index), h],
      ],
      '#fff',
      1.5,
    );
    for (const { values, ink } of series) {
      const pt = [x(index), y(values[index])];
      dot(c, pt, 6, '#072332');
      dot(c, pt, 4, ink);
    }
    el('plot').dataset.index = index;
  }

  function transport(last, start, paint) {
    let i = start,
      playing = 0,
      zoom = false;
    const slider = el('cursor');
    slider.max = last;
    function redraw() {
      slider.value = i;
      if (!playing) el('play').textContent = i === last ? 'Replay' : 'Play';
      el('back').disabled = i === 0;
      el('next').disabled = i === last;
      el('scene').dataset.index = i;
      paint(i, zoom);
    }
    function pause() {
      cancelAnimationFrame(playing);
      playing = 0;
      el('play').textContent = i === last ? 'Replay' : 'Play';
    }
    function seek(value, focus) {
      pause();
      i = Math.max(0, Math.min(last, Math.round(value)));
      redraw();
      if (!focus) return;
      el(focus).focus({ preventScroll: true });
      const viewer = el('viewer');
      const head = el('caption').parentElement;
      if (viewer.clientHeight + 20 <= innerHeight) viewer.scrollIntoView({ block: 'nearest' });
      else if (
        viewer.getBoundingClientRect().bottom - head.getBoundingClientRect().top + 20 <=
        innerHeight
      )
        head.scrollIntoView();
      else {
        el('reading').scrollIntoView({ block: 'center' });
        el(focus).scrollIntoView({ block: 'nearest' });
      }
    }
    el('back').onclick = () => seek(i - 1);
    el('next').onclick = () => seek(i + 1);
    slider.oninput = () => seek(slider.valueAsNumber);
    el('plot').onclick = (e) => seek((last * (e.offsetX - 7)) / (el('plot').clientWidth - 14));
    el('play').onclick = () => {
      if (playing) return pause();
      if (i === last) seek(0);
      const start = performance.now(),
        origin = i;
      el('play').textContent = 'Pause';
      const frame = (now) => {
        const target = Math.min(last, origin + Math.floor((Math.max(0, now - start) * 8) / 1000));
        if (target !== i) {
          i = target;
          redraw();
        }
        if (i === last) return pause();
        playing = requestAnimationFrame(frame);
      };
      playing = requestAnimationFrame(frame);
    };
    el('zoom').onclick = () => {
      zoom = !zoom;
      el('zoom').setAttribute('aria-pressed', String(zoom));
      el('zoom').textContent = zoom ? 'Wide view' : 'Zoom in';
      redraw();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
    });
    const observer = new ResizeObserver(redraw);
    observer.observe(el('scene'));
    observer.observe(el('plot'));
    return { pause, redraw, seek };
  }

  // Answers are optional. Keep an immutable entry per attempt before feedback.
  // An unavailable store blocks scoring, never the ungraded experiment.
  function question(key, answer, reasons, reveal, reset) {
    const form = el('choice');
    const prefix = 'ivy.inspector.' + key + '.1.';
    const entries = [];
    const seen = new Set();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const id = localStorage.key(i);
        if (!id?.startsWith(prefix)) continue;
        const record = JSON.parse(localStorage.getItem(id));
        if (record && typeof record.answer === 'string') entries.push(record);
      }
      entries.sort((a, b) => a.at.localeCompare(b.at));
    } catch {
      el('warning').textContent = 'The saved log is unavailable. You can still explore.';
    }
    const history = () => {
      const list = el('history');
      list.replaceChildren();
      for (const entry of entries) {
        const item = document.createElement('li');
        item.textContent =
          entry.prompt +
          ' · ' +
          entry.answer +
          (entry.reason ? ' · My reason “' + entry.reason + '”' : '') +
          ' · ' +
          entry.result +
          (entry.help ? ' · Help used' : '');
        list.append(item);
      }
      el('record').hidden = !entries.length;
    };
    history();
    el('export').onclick = () => {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' }),
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = key + '-predictions.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    };
    function open(result) {
      form.hidden = true;
      el('feedback').textContent = result;
      el('mobile-result').textContent = result;
      for (const node of document.querySelectorAll('[data-after]')) node.hidden = false;
      reveal();
      const mobile = matchMedia('(max-width:850px)').matches;
      el(mobile ? 'mobile-result' : 'feedback').focus({ preventScroll: true });
      if (mobile) el('viewer').scrollIntoView();
    }
    // Earlier versions only had the opening question. Keep their original wording
    // and count an earlier answer to this item, not to a different question, as help.
    function save(item, fields, warning) {
      const earlier = entries.filter((entry) => (entry.item ?? 'opening') === item);
      const skip = fields.answer === 'Skipped';
      const entry = {
        at: new Date().toISOString(),
        item,
        version: 1,
        attempt: earlier.length + 1,
        ...fields,
        help: skip || seen.has(item) || earlier.length > 0,
      };
      const id = prefix + Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
      const text = JSON.stringify(entry);
      try {
        localStorage.setItem(id, text);
        if (localStorage.getItem(id) !== text) throw Error();
      } catch {
        if (skip) {
          seen.add(item);
          el('save-status').textContent = 'Storage unavailable. This skip was not saved.';
          return true;
        }
        warning.textContent =
          'Could not save this answer. Allow local storage and retry. You can still explore.';
        return false;
      }
      warning.textContent = '';
      entries.push(entry);
      history();
      return true;
    }
    function predict(form, item, answer, reasons, show) {
      const prompt = form.querySelector('legend').textContent.trim();
      const warning = form.querySelector('[role="alert"]');
      const options = [...form.querySelectorAll('fieldset label')].map((n) => n.textContent.trim());
      form.onsubmit = (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const choice = Number(data.get('answer'));
        const verdict =
          choice === answer
            ? 'Yes. You chose “' + options[choice] + '”. '
            : 'You chose “' + options[choice] + '”. The answer is “' + options[answer] + '”. ';
        const result = verdict + reasons[choice];
        const fields = {
          prompt,
          answer: options[choice],
          options,
          correct: choice === answer,
          result,
        };
        if (data.has('reason')) fields.reason = data.get('reason').trim();
        if (save(item, fields, warning)) show(result);
      };
      form.querySelector('[data-skip]').onclick = () => {
        const result = 'Exploring without an answer.';
        if (save(item, { prompt, answer: 'Skipped', options, result }, warning)) show(result);
      };
    }
    predict(form, 'opening', answer, reasons, open);
    el('retry').onclick = () => {
      for (const node of document.querySelectorAll('[data-after]')) node.hidden = true;
      form.hidden = false;
      form.reset();
      el('record').open = false;
      reset();
      form.querySelector('input').focus();
    };
    return { save, predict };
  }
  globalThis.pins = { el, canvas, line, fill, dot, gradient, fit, pin, plot, transport, question };
})();
