import { activeFormulas, labels } from './personal.mjs';
import { jumping, result, verdict } from './jump.mjs';
import {
  initial,
  bounds,
  round,
  clamp,
  sampleAt,
  atOpening,
  reading,
  crossing,
  metrics,
  pitchAt,
  rides,
} from './model.mjs';
import { createScene } from '../scene/index.mjs';
import { icon } from './icons.mjs';
import { annotate, drawPlot } from './graphics.mjs';
import { bridge } from './bridge.mjs';
import { dip, summarizeFrames, frameCard } from './frame-intervals.mjs';
import { download } from './record.mjs';
const el = (id) => document.getElementById(id);
const timeLabel = (n, t) => (n === 1 ? 'Step ' + (t > 0 ? '+' : '') + round(t, 2) : t.toFixed(2) + ' s');

const dial = (key, title, min, max, step, suffix = '', factor = 1, offset = 0) => ({
  key,
  title,
  min,
  max,
  step,
  suffix,
  factor,
  offset,
});
const common = [
  dial('wave', 'Crest height', 0.04, 0.28, 0.01, ' cm', 100),
  dial('wavelength', 'Crest spacing', 2, 8, 0.25, ' m'),
  dial('speed', 'Speed', 0.25, 3, 0.25, ' m/s'),
];
const jump = [
  dial('launch', 'Upward speed', 2.1, 3.8, 0.05, ' m/s'),
  {
    key: 'point',
    title: 'Measure from',
    choices: [
      ['base', 'Board'],
      ['eye', 'Eyes'],
    ],
  },
];
const dials = [
  [],
  [],
  common,
  [dial('offset', 'Shift wave two', 0, 360, 15, '°'), dial('cross', 'Second wave', 0, 1, 0.05, '%', 100)],
  [dial('sun', 'Sun angle', 0, 1, 0.05, '°', 70, 2), common[1]],
  [dial('response', 'Follow water', 0, 1, 0.05, '%', 100), common[0]],
  jump,
  [dial('scale', 'Drawing scale', 0.5, 1, 0.25, '%', 100)],
  [jump[0], dial('lane', 'Lane from left', 0, 1, 0.05, '%', 100), jump[1]],
];

const dialUnits = {
  '°': 'degrees',
  '%': 'percent',
  ' cm': 'centimetres',
  ' m': 'metres',
  ' m/s': 'metres per second',
};
function makeControls(n, p) {
  el('settings').innerHTML = dials[n]
    .map((d) => {
      if (d.choices)
        return `<label class="dial">${d.title}<select data-key="${d.key}">${d.choices.map(([v, label]) => `<option value="${v}" ${p[d.key] === v ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`;
      // The range and its visible reading share units, including for clients that
      // read the numeric value without the aria-valuetext label.
      const value = (x) => round(x * d.factor + d.offset, 6);
      return `<label class="dial"><span class="row">${d.title}<span class="reading" aria-hidden="true" id="out-${d.key}"></span></span><input aria-label="${d.title} in ${dialUnits[d.suffix]}" type="range" data-key="${d.key}" min="${value(d.min)}" max="${value(d.max)}" step="${round(d.step * d.factor, 6)}" value="${value(p[d.key])}"></label>`;
    })
    .join('');
  const modes =
    n === 1
      ? [
          ['ruler', 'Ruler'],
          ['ghost', 'Outline'],
        ]
      : [['wire', 'Mesh']];
  el('layers').innerHTML = modes
    .map(
      ([key, title]) =>
        `<button data-layer="${key}" aria-pressed="${!!p[key]}">${icon(key)}${title}</button>`
    )
    .join('');
}

function describe(n, p, t, s, open, timing) {
  if (!open) return '';
  if (n === 1 && p.rides !== rides) {
    const [a, b] = p.rides[p.track];
    return `<b>Custom ride ${p.track}</b> · ${a} → ${b} cm. The practice questions use the original rides. <button id="use-original">Restore original</button>`;
  }
  if (n === 2)
    return `Crest interval <b>${round(p.wavelength / p.speed)} s</b> · Time for one full spacing to pass the probe.`;
  if (n === 3) {
    const a = reading(3, t, { ...p, cross: 0 }),
      b = reading(3, t, p) - a;
    return `Wave one <b>${round(a, 1)} cm</b> · Wave two <b>${round(b, 1)} cm</b> · Sum <b>${round(a + b, 1)} cm</b>`;
  }
  if (n === 4)
    return `The plot tracks the tilt along the wave. Move the sun with time paused to isolate the reflection.`;
  if (n === 5) {
    const v = pitchAt(s);
    return `Supports 2 m apart · Rise <b>${round((v.nose - v.tail) * 100, 1)} cm</b> · Target <b>${round((v.angle * 180) / Math.PI, 1)}°</b>`;
  }
  if (n === 7) {
    const canvas = el('bay');
    return `<div class="result"><b>${canvas.width} × ${canvas.height} pixels</b>
      <button class="guide" id="time-run">Time all four seconds</button></div>
      ${timing || 'Keep the camera still. Compare the wait between pictures as the nose dips.'}`;
  }
  if (jumping(n)) return result(p);
  return '';
}

export function setupPlayer({ reveal, warn, say, visiting, opening, showPreview, answered }) {
  let unit = 1,
    p = initial(1),
    time = 0,
    open = false,
    view = 'perspective',
    running = false;
  let handle,
    latest,
    previousRun,
    timing = '',
    simulation;
  const canvas = el('bay'),
    seek = el('seek'),
    play = el('play');
  const send = bridge(takeFile, warn);
  let fileRides,
    fileJump,
    seenFile = false;
  function takeFile(edit) {
    const first = !seenFile;
    seenFile = true;
    fileRides = edit.rides;
    fileJump = edit.jump;
    if (first && unit !== edit.unit) visiting(edit.unit);
    if (unit !== edit.unit) {
      warn('edit', 'Saved controls are ready in lesson ' + edit.unit + '.');
      return;
    }
    if (!open && !unlock('Attached experiment')) return;
    pause();
    if (fileRides) p.rides = fileRides;
    if (fileJump) Object.assign(p, fileJump);
    makeControls(unit, p);
    warn(
      'edit',
      fileJump
        ? 'Attached jump. The questions refer to the original numbers. Restore the lesson to compare.'
        : ''
    );
    draw();
    say('Edit loaded at the same instant.');
  }

  const formulas = activeFormulas();
  let useKit = true;
  const failures = new Set();
  function draw(timings) {
    if (!simulation || !canvas.clientWidth || !canvas.clientHeight) return;
    // Delimit only these calls. The browser may draw later on the GPU.
    const measure = unit === 7 && Array.isArray(timings);
    const start = measure ? performance.now() : 0;
    const s = sampleAt(unit, time, p);
    const split = measure ? performance.now() : 0;
    const pts = simulation.render(s);
    if (measure) timings.push({ time, sampleMs: split - start, sceneMs: performance.now() - split });
    failures.clear();
    const original = atOpening(unit, time, p);
    // Rewinding before an answer should restore the same original puzzle.
    const visible = open && (!original || answered());
    const kit = useKit && unit === 1 && visible ? { code: formulas, failed: (i) => failures.add(i) } : null;
    annotate(el('projection'), simulation, pts, s, unit, p, time, visible, kit);
    const [metric, suffix] = metrics[unit];
    const val = round(reading(unit, time, p), 1);
    const masked = unit === 3 && !visible;
    const stamp = timeLabel(unit, time);
    el('measure').textContent = metric;
    el('value').innerHTML = (masked ? '?' : val) + '<small>' + suffix + '</small>';
    el('stamp').textContent = stamp;
    const desc = `${unit === 1 ? 'Ride ' + p.track + '. ' : ''}${stamp}. ${metric} ${masked ? 'hidden' : val + ' ' + suffix}.`;
    el('scene-text').textContent = desc;
    el('plot').setAttribute('aria-label', metric + ' through time. ' + desc);
    drawPlot(el('plot'), unit, p, time, visible, kit);
    warn(
      'formula',
      failures.size
        ? 'Your ' +
            [...failures].map((i) => labels[i]).join(', ') +
            ' rule missed this frame. Showing the original calculation.'
        : ''
    );
    const available = labels.filter((_, i) => formulas[i]).join(' · ');
    el('my-kit').hidden = unit !== 1 || !visible || !available;
    el('kit-label').textContent = 'Your saved rules · ' + available;
    el('kit-toggle').setAttribute('aria-pressed', String(useKit));
    el('kit-toggle').textContent = useKit ? 'Use original rules' : 'Use my rules';
    seek.value = time;
    seek.setAttribute('aria-valuetext', desc);
    const { min, max } = bounds(unit);
    el('earlier').disabled = time <= min;
    el('later').disabled = time >= max;
    for (const b of document.querySelectorAll('[data-track]'))
      b.setAttribute('aria-pressed', String(b.dataset.track === p.track));
    for (const b of document.querySelectorAll('[data-layer]'))
      b.setAttribute('aria-pressed', String(!!p[b.dataset.layer]));
    for (const b of document.querySelectorAll('[data-view]'))
      b.setAttribute('aria-pressed', String(b.dataset.view === view));
    document.querySelector('.drag').style.visibility = view === 'perspective' ? 'visible' : 'hidden';
    for (const d of dials[unit]) {
      if (d.choices) continue;
      const text = round(p[d.key] * d.factor + d.offset) + d.suffix;
      const label = el('out-' + d.key);
      if (label.textContent !== text) {
        label.textContent = text;
        label.closest('label').querySelector('input').setAttribute('aria-valuetext', text);
      }
    }
    opening(unit, original);
    showPreview(unit, time, p, canvas);
    const html =
      describe(unit, p, time, s, visible, timing) +
      (fileJump && unit === 8 && open ? '<button class="guide" id="unplug">Restore lesson</button>' : '');
    if (html !== el('detail').innerHTML) el('detail').innerHTML = html;
    if (jumping(unit) && open) {
      send({
        track: 'jump',
        timeMs: Math.round(time * 1000),
        launch: p.launch,
        lane: p.lane,
        point: p.point,
      });
    }
    if (unit === 1 && Number.isInteger(time))
      send({
        track: p.track,
        step: time,
        heightCm: val,
        previousCm: visible && time > -1 ? round(s.previousHeight * 100, 1) : null,
      });
  }

  function pause() {
    const interrupted = running && unit === 7;
    running = false;
    cancelAnimationFrame(handle);
    play.innerHTML = icon('play');
    play.setAttribute('aria-label', 'Play');
    play.title = 'Play';
    if (interrupted) {
      timing = 'Paused. Choose Time all four seconds to measure a complete ride.';
      draw();
    }
  }
  function viewKey() {
    return JSON.stringify([
      view,
      canvas.clientWidth,
      canvas.clientHeight,
      window.devicePixelRatio,
      simulation.captureCamera(),
    ]);
  }
  function start() {
    if (!unlock('Played the replay')) return;
    const { min, max, seconds, tick } = bounds(unit);
    if (time >= max - 1e-4) time = min;
    const startTime = time;
    let clock = performance.now();
    const stamps = [];
    const calls = [];
    const camera = unit === 7 ? viewKey() : null;
    let changed = false;
    running = true;
    play.innerHTML = icon('pause');
    play.setAttribute('aria-label', 'Pause');
    play.title = 'Pause';
    timing = unit === 7 ? 'Timing this ride…' : '';
    function frame(now) {
      if (!running) return;
      if (unit === 7) {
        if (!stamps.length) clock = now;
        if (stamps.length && now <= stamps.at(-1)) {
          handle = requestAnimationFrame(frame);
          return;
        }
        stamps.push(now);
        if (viewKey() !== camera) changed = true;
      }
      const dt = Math.max(0, now - clock) / 1000;
      const raw = startTime + dt * (unit === 1 ? 1 / seconds : (max - min) / seconds);
      time = Math.min(max, round(raw / tick, 0) * tick);
      time = round(time, 3);
      if (unit === 7 && raw < max) time = Math.min(time, max - tick);
      if (unit === 7 && time >= max) {
        const stats = startTime === 0 && !changed ? summarizeFrames(stamps, calls) : null;
        if (stats) {
          previousRun = latest?.scale === p.scale ? previousRun : latest;
          latest = { ...stats, view: camera, scale: p.scale, width: canvas.width, height: canvas.height };
          timing = frameCard(latest, previousRun);
        } else {
          timing =
            'The camera, window or starting time changed. Keep the view still and choose Time all four seconds.';
        }
      }
      if (unit !== 1 || Number(seek.value) !== time) {
        draw(unit === 7 && time < max ? calls : undefined);
      }
      if (time >= max) {
        running = false;
        pause();
        say(
          jumping(unit)
            ? verdict[crossing(p).status] + '. Return at ' + round(crossing(p).landing) + ' metres.'
            : unit === 7
              ? el('detail').innerText
              : el('scene-text').textContent
        );
        return;
      }
      handle = requestAnimationFrame(frame);
    }
    handle = requestAnimationFrame(frame);
  }

  function seekTo(t) {
    pause();
    const { min, max } = bounds(unit);
    if (!unlock('Moved the replay cursor')) return draw();
    time = clamp(round(t, 3), min, max);
    draw();
  }
  function step(d) {
    seekTo(time + d * bounds(unit).tick);
    say(el('scene-text').textContent);
  }
  function unlock(reason) {
    if (open) return true;
    const accepted = reveal(reason);
    if (!accepted) return false;
    open = true;
    draw();
    return true;
  }
  function jumpTo(n, visible) {
    pause();
    unit = n;
    latest = previousRun = undefined;
    p = initial(n);
    timing = '';
    open = visible;
    if (n === 1 && fileRides && visible) p.rides = fileRides;
    if (n === 8 && fileJump && visible) Object.assign(p, fileJump);
    warn(
      'edit',
      n === 8 && fileJump && visible
        ? 'Attached jump. The questions refer to the original numbers. Restore the lesson to compare.'
        : ''
    );
    const { min, max, tick, start } = bounds(n);
    time = start;
    Object.assign(seek, { min, max, step: tick, value: start });
    seek.setAttribute('aria-label', n === 1 ? 'Replay position in steps' : 'Replay position in seconds');
    el('takes').hidden = n !== 1;
    makeControls(unit, p);
    simulation.setPixelScale(1);
    setCamera('perspective');
    draw();
  }
  function setCamera(v) {
    view = simulation.renderer === 'profile' ? 'side' : v;
    simulation.setView(view);
  }
  function expand() {
    const expanded = el('player').classList.toggle('full');
    el('expand').innerHTML = icon(expanded ? 'collapse' : 'expand');
    el('expand').setAttribute('aria-pressed', String(expanded));
    el('expand').setAttribute('aria-label', expanded ? 'Close full view' : 'Expand scene');
    el('expand').title = el('expand').getAttribute('aria-label');
    document
      .querySelectorAll('.mast,#lesson,#reader,#settings,#detail')
      .forEach((node) => (node.inert = expanded));
  }
  simulation = createScene(canvas, { onChange: draw });
  if (simulation.renderer === 'profile') {
    el('camera').hidden = true;
    el('reset').hidden = true;
    canvas.setAttribute('aria-label', 'Side view of the ocean. Use arrow keys to step through time.');
    warn('scene', 'Side view. For orbit and reflections, use a browser with WebGL 2.');
  }
  new ResizeObserver(() => {
    simulation.resize();
    draw();
  }).observe(el('stage'));
  el('settings').addEventListener('focusin', (e) => {
    const control = e.target;
    if (!control.matches('input:focus-visible,select:focus-visible')) return;
    // Keep the control and the water both visible for keyboard adjustments.
    requestAnimationFrame(() => {
      if (control !== document.activeElement) return;
      const { top, bottom } = control.closest('label').getBoundingClientRect();
      const stage = el('stage').getBoundingClientRect();
      const end = bottom + 12;
      if (end - stage.top <= innerHeight - 8 && (stage.top < 8 || end > innerHeight))
        window.scrollBy({ top: Math.min(stage.top - 8, end - innerHeight), behavior: 'instant' });
      else if (top < 0 || end > innerHeight || stage.bottom < 0)
        window.scrollBy({ top: end - innerHeight, behavior: 'instant' });
    });
  });
  el('settings').addEventListener('input', (e) => {
    const { key } = e.target.dataset;
    if (!key) return;
    if (!unlock('Adjusted the simulation')) return makeControls(unit, p);
    const spec = dials[unit].find((d) => d.key === key);
    p[key] = spec.choices ? e.target.value : round((Number(e.target.value) - spec.offset) / spec.factor, 8);
    if (key === 'scale') {
      pause();
      timing = '';
      simulation.setPixelScale(p.scale);
    }
    draw();
  });
  el('projection').addEventListener('click', (e) => {
    const probe = e.target.closest('[data-probe]')?.dataset.probe;
    if (!probe || !jumping(unit) || !open) return;
    pause();
    p.point = probe;
    el('settings').querySelector('select').value = probe;
    draw();
    say(el('detail').querySelector('.result').innerText);
  });
  el('layers').addEventListener('click', (e) => {
    const key = e.target.closest('[data-layer]')?.dataset.layer;
    if (!key) return;
    if (key === 'ghost' && !unlock('Revealed the previous board')) return;
    p[key] = !p[key];
    draw();
  });
  el('takes').addEventListener('click', (e) => {
    const track = e.target.closest('[data-track]')?.dataset.track;
    if (track) {
      p.track = track;
      draw();
      say(el('scene-text').textContent);
    }
  });
  el('camera').addEventListener('click', (e) => {
    const choice = e.target.closest('[data-view]')?.dataset.view;
    if (choice) setCamera(choice);
  });
  el('detail').addEventListener('click', (e) => {
    if (e.target.id === 'time-run') {
      pause();
      time = 0;
      draw();
      start();
      play.focus({ preventScroll: true });
    }
    if (e.target.id === 'dip') {
      seekTo(dip);
      seek.focus({ preventScroll: true });
      el('player').scrollIntoView({ block: 'nearest' });
    }
    if (e.target.id === 'save-timing' && latest) {
      const pair = previousRun && previousRun.view === latest.view && previousRun.scale !== latest.scale;
      download(
        'ocean-timing.json',
        JSON.stringify(
          {
            intervalUnit: 'ms',
            dipSeconds: dip,
            runs: pair ? [previousRun, latest] : [latest],
          },
          null,
          2
        )
      );
    }
    if (e.target.id === 'launch') {
      pause();
      time = 0;
      draw();
      start();
      canvas.focus({ preventScroll: true });
      if (el('stage').getBoundingClientRect().top < 0) el('stage').scrollIntoView({ block: 'start' });
    }
    if (e.target.id === 'unplug') {
      fileJump = null;
      warn('edit', '');
      jumpTo(8, true);
    }
    if (e.target.id === 'gate') seekTo(0.4);
    if (e.target.id === 'use-original') {
      p.rides = rides;
      fileRides = null;
      time = 0;
      draw();
    }
  });
  el('kit-toggle').onclick = () => {
    useKit = !useKit;
    draw();
    say(useKit ? 'Your saved rules are active.' : 'Original rules are active.');
  };
  el('reset').onclick = () => setCamera('perspective');
  el('expand').onclick = expand;
  play.onclick = () => (running ? pause() : start());
  el('earlier').onclick = () => step(-1);
  el('later').onclick = () => step(1);
  seek.oninput = () => seekTo(Number(seek.value));
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && el('player').classList.contains('full')) expand();
    if (e.altKey || e.ctrlKey || e.metaKey || e.target !== canvas) return;
    switch (e.key) {
      case ' ':
        e.preventDefault();
        play.click();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        step(-1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        step(1);
        break;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  return {
    jumpTo,
    pause,
    opening: () => atOpening(unit, time, p),
    restoreOpening() {
      pause();
      p = initial(unit);
      time = bounds(unit).start;
      timing = '';
      previousRun = latest = undefined;
      makeControls(unit, p);
      simulation.setPixelScale(1);
      if ((fileJump && unit === 8) || (fileRides && unit === 1))
        warn(
          'edit',
          'Showing the starting example. Save a change in the attached file to see your version again.'
        );
      draw();
    },
    show() {
      open = true;
      draw();
    },
    current: () => ({
      unit,
      time,
      view,
      camera: simulation.captureCamera(),
      settings: structuredClone(p),
      open,
      value: round(reading(unit, time, p), 3),
      metric: metrics[unit],
    }),
    restore(saved) {
      jumpTo(saved.unit, true);
      p = structuredClone(saved.settings);
      if (unit === 1 && JSON.stringify(p.rides) === JSON.stringify(rides)) p.rides = rides;
      time = saved.time;
      makeControls(unit, p);
      simulation.setPixelScale(p.scale ?? 1);
      setCamera(saved.view);
      if (saved.camera && simulation.renderer !== 'profile') simulation.restoreCamera(saved.camera);
      draw();
    },
  };
}
