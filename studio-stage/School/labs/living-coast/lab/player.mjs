import { chapters } from '../practice.mjs';
import { advance, clamp, defaults, difference, HZ, omitNeighbour } from './model.mjs';
import {
  Run,
  firstMismatch,
  maxBytes,
  pack,
  restore,
  starterRace,
  stride,
  unpack,
} from './replay.mjs';
import { capture } from './capture.mjs';
import { createOcean } from './ocean.mjs';
import { measure, nextFrame } from './study.mjs';
import { instruments, updateReadout } from './readout.mjs';
import { el, text, escapeMessage, num, glyph, download } from './dom.mjs';

const defaultReport = () => ({
  title: 'Both players agree',
  text: 'Remove one input from the second player. Gold circles will mark its changed fish.',
});
function startFor(unit) {
  return {
    ...defaults,
    count: unit === 4 ? 2048 : defaults.count,
    layout: unit === 6 ? 'channel' : 'lagoon',
  };
}

// Identify the validated rider positions in the private log. Keep file names
// and the full recording out of each answer.
function pathId(trace) {
  let hash = 2166136261;
  for (const c of JSON.stringify(trace)) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function setupPlayer({ begin, loaded }) {
  const canvas = el('cove'),
    ocean = createOcean(canvas);
  const track = el('track');
  let unit = 1,
    mode = 'predict';
  let config, trace, run, second, trial, report, fish;
  let follow = false,
    showRange = false,
    showGrid = false,
    forces = false;
  let playing = false,
    sequence = 0,
    custom = false,
    activeTimer;
  let sourceName = '',
    traceId = '',
    missing = 17,
    parked;
  let restorePower = 1;
  let probe = 9;

  function pause() {
    playing = false;
    sequence++;
    cancelAnimationFrame(activeTimer);
    el('busy').hidden = true;
    el('play').innerHTML = glyph('play');
    el('play').setAttribute('aria-label', 'Play');
    el('play').title = 'Play';
  }

  function status(s) {
    el('busy').hidden = !s;
    text('busy', s);
  }
  function readout() {
    const s = run.current;
    const current = s.step;
    const beforeLast = current < trace.frames.length;
    const record = advance(s, trace.frames[current] ?? null, config, 'grid', fish);
    const watch = record.watch;
    if (unit === 2 && mode !== 'predict' && beforeLast && watch.neighbours.length) {
      const target =
        watch.neighbours.find((n) => n.id === probe) ??
        watch.neighbours.find((n) => n.crowded) ??
        watch.neighbours[0];
      watch.omitted = omitNeighbour(s, trace.frames[current], config, fish, target.id);
    }
    const other = second?.current.step === current ? second.current : null;
    ocean.draw(s, {
      fish,
      config,
      trace,
      watch,
      follow,
      showRange,
      showGrid,
      forces: forces && beforeLast,
      other: mode === 'predict' ? null : other,
      candidate: unit === 1 && mode === 'predict' && !custom ? 23 : null,
    });
    track.value = current;
    track.setAttribute('aria-valuetext', 'State ' + current + ' of ' + trace.frames.length);
    text('tick', current);
    text('clock', (current / HZ).toFixed(2) + ' s');
    text('map-key', num(s.count) + ' fish');
    el('back').disabled = current === 0;
    el('forward').disabled = !beforeLast;
    const live = mode !== 'predict';
    if (el('experiment') && (unit === 1 || unit === 2)) {
      const starter = fish === 17 && current === 0 && !custom;
      const next =
        unit === 1
          ? 'Compare its neighbours at radii 47 and 48. Only fish farther than 47 and at most 48 units away change the count.'
          : beforeLast
            ? 'Read its starting speed and check the pushes at this step. A different fish may have different neighbours.'
            : 'Step back once to see the pushes that led to this state.';
      text(
        'experiment',
        starter
          ? chapters[unit - 1].try
          : 'Following Fish ' +
              fish +
              ' at state ' +
              current +
              '. ' +
              next +
              ' Choose Restore starter race to return to Fish 17 at state 0.',
      );
    }
    const position = 'Fish ' + fish + ' at (' + s.x[fish - 1] + ', ' + s.y[fish - 1] + '). ';
    text(
      'description',
      position +
        'Rider A wears orange. Rider B wears purple. ' +
        (live
          ? watch.neighbours.length +
            ' fish in range. Starting speed (' +
            watch.old.join(', ') +
            ').'
          : 'Choose a prediction to inspect this step.'),
    );
    text(
      'fish-prompt',
      live
        ? 'Choose another fish on the map or by number.'
        : 'Pick a fish in the water or enter its number.',
    );
    el('wide').setAttribute('aria-pressed', String(!follow));
    el('follow').setAttribute('aria-pressed', String(follow));
    el('range').setAttribute('aria-pressed', String(showRange));
    el('grid').setAttribute('aria-pressed', String(showGrid));
    el('vectors').setAttribute('aria-pressed', String(forces));
    el('follow').innerHTML = glyph('focus') + 'Follow ' + fish;
    if (document.activeElement !== el('selected')) el('selected').value = fish;
    updateReadout({ unit, state: s, config, stats: record, mode, report, beforeLast, trial });
  }

  function refreshPanel() {
    const panel = el('instruments');
    if (panel) panel.innerHTML = instruments(unit, config, trace.frames.length, missing, custom);
    el('inspection').hidden = mode === 'predict';
    readout();
  }

  function setup({
    settings = startFor(unit),
    race = starterRace(),
    selected = 17,
    source = '',
  } = {}) {
    pause();
    config = settings;
    trace = race;
    fish = selected;
    run = new Run(trace, config);
    trial = null;
    report = defaultReport();
    second = null;
    resetLayers();
    custom = Boolean(source);
    sourceName = source;
    traceId = custom ? pathId(trace) : '';
    missing = Math.min(trace.frames.length - 1, 17);
    probe = 9;
    restorePower = config.push || 1;
    bindRace();
  }

  function bindRace() {
    track.max = trace.frames.length;
    el('selected').max = config.count;
    const starter = parked
      ? 'This lesson uses the starter. Return to lesson 5 or 6 to resume your imported race.'
      : 'Starter race. In Replay Booth choose Coast path, then import the riders file here. You can also open a saved coast.';
    const count = trace.frames.length;
    text(
      'file-note',
      custom
        ? sourceName + ' · ' + count + (count === 1 ? ' input' : ' inputs') +
          ' at 30 Hz. Files stay on this device.'
        : starter,
    );
    refreshPanel();
  }

  function setLesson(number, keep = false) {
    pause();
    unit = number;
    mode = 'predict';
    resetLayers();
    if (keep || (custom && unit >= 5)) return;
    // Lessons 1–4 need their original school. Keep the imported runs and
    // checkpoints together so a return never reruns a long seek or loses a drop.
    if (custom) {
      parked = { trace, config, run, second, report, trial, fish, sourceName, traceId, missing };
    }
    if (unit >= 5 && parked) {
      ({ trace, config, run, second, report, trial, fish, sourceName, traceId, missing } = parked);
      parked = null;
      custom = true;
      bindRace();
      return;
    }
    setup();
  }

  function resetLayers() {
    const live = mode !== 'predict';
    showRange = live && [1, 3].includes(unit);
    showGrid = live && unit === 3;
    forces = live && unit === 2;
    follow = live && [1, 2, 3].includes(unit);
  }

  function setMode(page) {
    const wasPredict = mode === 'predict';
    mode = page;
    if (mode === 'predict' && !wasPredict && !custom) setup();
    if (mode === 'predict' || wasPredict) resetLayers();
    refreshPanel();
  }

  function change(key, value) {
    pause();
    config = { ...config, [key]: value };
    fish = Math.min(fish, config.count);
    el('selected').max = config.count;
    run = new Run(trace, config);
    second = null;
    trial = null;
    report = defaultReport();
    text(key + '-value', value);
    if (key === 'push') text('toggle-push', value ? 'Remove both pushes' : 'Restore rider push');
    readout();
  }

  // Seeking a long trace can take several frames on a phone. Never let a
  // superseded seek overwrite the new cursor or a newly imported race.
  async function finish(steps, token) {
    let slice = performance.now();
    while (token === sequence) {
      const result = steps.next();
      if (result.done) return result.value;
      if (performance.now() - slice < 18) continue;
      status('Replaying state ' + result.value);
      await nextFrame();
      slice = performance.now();
    }
    return null;
  }

  async function seek(target, comparison = second) {
    pause();
    const token = sequence;
    const goal = clamp(target, 0, trace.frames.length);
    const first = await finish(run.seek(goal, false), token);
    if (!first || token !== sequence) return false;
    const other = comparison ? await finish(comparison.seek(goal, false), token) : null;
    if (token !== sequence) return false;
    run.current = first;
    if (comparison) comparison.current = other;
    second = comparison;
    status('');
    readout();
    return true;
  }

  function start() {
    begin();
    if (playing) {
      pause();
      return;
    }
    pause();
    if (run.current.step === trace.frames.length) {
      run.current = run.saved.get(0);
      if (second) second.current = second.saved.get(0);
    }
    playing = true;
    const handle = sequence;
    const origin = run.current.step;
    const time = performance.now();
    el('play').innerHTML = glyph('pause');
    el('play').setAttribute('aria-label', 'Pause');
    el('play').title = 'Pause';
    function frame(now) {
      if (!playing || handle !== sequence) return;
      const target = Math.min(
        trace.frames.length,
        origin + Math.floor((Math.max(0, now - time) * HZ) / 1000),
      );
      if (run.current.step < target) {
        // Always run the missing physics steps. A slow machine gets a
        // slower replay rather than a different state.
        const end = Math.min(target, run.current.step + 2);
        while (run.current.step < end) {
          run.step(run.current);
          if (second) second.step(second.current);
        }
        readout();
      }
      if (run.current.step >= trace.frames.length) {
        pause();
        return;
      }
      activeTimer = requestAnimationFrame(frame);
    }
    activeTimer = requestAnimationFrame(frame);
  }

  async function compareInput(drop) {
    pause();
    if (!Number.isInteger(drop) || drop < 0 || drop >= trace.frames.length) {
      throw new Error('Choose a whole input number between 0 and ' + (trace.frames.length - 1) + '.');
    }
    const token = sequence;
    const before = await finish(run.seek(drop, false), token);
    if (!before || token !== sequence) return;
    status('');
    return { token, first: firstMismatch(before, trace.frames[drop], config) };
  }

  async function dropInput(drop, tick = null, selectFirst = true) {
    const result = await compareInput(drop).catch((error) => escapeMessage(error.message));
    if (!result || result.token !== sequence) return;
    const { first, token } = result;
    missing = drop;
    const pending = new Run(trace, config, drop);
    const start = drop - (drop % stride);
    // All state through the dropped input agrees. Reuse only trusted saves.
    for (const [t, s] of run.saved) if (t <= start) pending.saved.set(t, s);
    const moved = await seek(tick ?? Math.min(drop + 31, trace.frames.length), pending);
    if (!moved || token + 1 !== sequence) return;
    if (first && selectFirst) fish = first.id;
    report = {
      active: true,
      first,
      title: first ? 'First split at state ' + first.step : 'No change at state ' + (drop + 1),
      text: first
        ? 'First difference after missing input ' +
          drop +
          '. Fish ' +
          first.id +
          ' has ' +
          first.key +
          ' = ' +
          first.left +
          ' with both riders and ' +
          first.right +
          ' without them. Gold circles follow changed fish on the second screen.'
        : 'No fish changed after input ' +
          drop +
          ' was dropped. Equal states and equal later inputs stay equal. Try an input closer to the school.',
    };
    readout();
  }

  async function reconnect() {
    if (!second) return;
    pause();
    const start = second.drop - (second.drop % stride);
    const target = Math.min(trace.frames.length, Math.max(second.drop + 1, run.current.step));
    const token = sequence;
    const recovered = await finish(restore(second.saved.get(start), trace, config, target), token);
    if (!recovered || token !== sequence) return;
    const reference = await finish(run.seek(target), token);
    if (!reference || token !== sequence) return;
    const diff = difference(reference, recovered);
    status('');
    if (diff) {
      escapeMessage('Replay still differs at fish ' + diff.id + '.');
      return;
    }
    report = {
      title: 'Rejoined at state ' + target,
      text:
        'Restored state ' +
        start +
        ', then used inputs ' +
        start +
        ' to ' +
        (target - 1) +
        '. All ' +
        num(config.count * 4) +
        ' position and speed values agree after ' +
        (target - start) +
        ' steps.',
    };
    second = null;
    readout();
  }

  async function benchmark() {
    pause();
    const token = sequence;
    const paint = (s) => ocean.draw(s, { config, trace, fish, showLabels: false });
    const result = await measure(config, trace, paint, status, () => token === sequence);
    if (!result || token !== sequence) {
      readout();
      return;
    }
    trial = result;
    status('');
    readout();
    text('status', 'Timing complete. ' + trial.grid.above + ' grid gaps exceeded the budget.');
  }
  async function importFile(file) {
    if (!file) return;
    pause();
    const token = sequence;
    try {
      if (file.size > maxBytes) throw new Error('This file is larger than 600 KB.');
      const data = unpack(await file.text());
      if (token !== sequence) return;
      const next = data.drop !== null || unit === 5 ? 5 : 6;
      escapeMessage('');
      parked = null;
      setup({ settings: data.config, race: data.trace, selected: data.fish, source: file.name });
      if (data.drop !== null) missing = data.drop;
      loaded(next, next === 5 && data.drop === null ? 'predict' : 'inspect');
      if (data.drop === null) await seek(data.tick);
      else await dropInput(data.drop, data.tick, false);
    } catch (error) {
      const hint = error instanceof TypeError
        ? 'In Replay Booth, open the replay and choose Coast path. Import the riders file here, or choose a saved coast. '
        : '';
      escapeMessage(hint + error.message);
    }
  }
  function switchTask(next) {
    loaded(next, next === 5 && custom && !second ? 'predict' : 'inspect');
  }
  function chooseFish(n) {
    if (!Number.isInteger(n) || n < 1 || n > config.count) {
      el('selected').value = fish;
      escapeMessage('Pick a fish from 1 to ' + config.count + '.');
      return;
    }
    if (n !== fish) begin();
    fish = n;
    el('selected').value = fish;
    readout();
  }
  function snapshot() {
    return { unit, fish, tick: run.current.step, drop: second?.drop ?? null, config, trace, traceId, missing };
  }

  const tap = (id, fn) => el(id).addEventListener('click', fn);
  tap('play', start);
  tap('back', () => {
    begin();
    seek(run.current.step - 1);
  });
  tap('forward', () => {
    begin();
    seek(run.current.step + 1);
  });
  tap('reset', () => seek(0));
  track.oninput = () => {
    const t = Number(track.value);
    begin();
    seek(t);
  };
  tap('follow', () => {
    follow = true;
    readout();
  });
  tap('wide', () => {
    follow = false;
    readout();
  });
  tap('range', () => {
    const next = !showRange;
    begin();
    showRange = next;
    readout();
  });
  tap('vectors', () => {
    const next = !forces;
    begin();
    forces = next;
    readout();
  });
  tap('grid', () => {
    const next = !showGrid;
    begin();
    showGrid = next;
    readout();
  });
  tap('expand', () => {
    const open = el('stage').classList.toggle('big');
    el('expand').setAttribute('aria-pressed', String(open));
    el('expand').setAttribute('aria-label', open ? 'Shrink the scene' : 'Expand the scene');
    for (const node of [
      document.querySelector('.mast'),
      el('activity'),
      ...document.querySelectorAll('.viewer > :not(#stage)'),
    ])
      node.inert = open;
    readout();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el('stage').classList.contains('big')) el('expand').click();
  });
  canvas.addEventListener('click', (e) => {
    const id = ocean.nearest(run.current, e.offsetX, e.offsetY);
    if (id) chooseFish(id);
  });
  el('selected').onchange = (e) => chooseFish(Number(e.target.value));
  el('inspection').addEventListener('change', (e) => {
    if (e.target.id !== 'omit') return;
    pause();
    probe = Number(e.target.value);
    readout();
    el('omit')?.focus({ preventScroll: true });
  });
  el('inspection').addEventListener('focusin', (e) => {
    if (e.target.id === 'omit') pause();
  });
  tap('load', () => {
    pause();
    el('import').click();
  });
  el('import').onchange = (e) => {
    importFile(e.target.files[0]);
    e.target.value = '';
  };
  tap('save', () => {
    pause();
    download('living-coast.json', pack(snapshot()));
  });
  tap('export', () => download('riders.json', JSON.stringify(trace)));
  tap('restart', () => {
    const wasImported = custom;
    setup();
    if (wasImported) loaded(unit, mode);
    escapeMessage('');
  });
  el('task').addEventListener('input', (e) => {
    if (e.target.id === 'miss' || (custom && e.target.name === 'answer')) pause();
    if (e.target.id === 'miss' && e.target.validity.valid) missing = e.target.valueAsNumber;
    if (['count', 'layout', 'cell', 'radius', 'push'].includes(e.target.id)) {
      const key = e.target.id;
      change(key, key === 'layout' ? e.target.value : Number(e.target.value));
    }
  });
  el('task').addEventListener('click', (e) => {
    switch (e.target.closest('button')?.id) {
      case 'toggle-push':
        if (config.push) restorePower = config.push;
        change('push', config.push ? 0 : restorePower);
        el('push').value = config.push;
        break;
      case 'measure':
        benchmark();
        break;
      case 'compare-race':
        switchTask(unit === 5 ? 6 : 5);
        break;
      case 'preview-input':
        if (!el('miss').reportValidity()) return;
        seek(missing);
        el('stage').scrollIntoView({ block: 'nearest' });
        break;
      case 'drop':
        if (!el('miss').reportValidity()) return;
        begin();
        dropInput(missing);
        break;
      case 'jump':
        if (report.first) seek(report.first.step);
        break;
      case 'restore':
        reconnect();
        break;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  new ResizeObserver(() => {
    if (run) readout();
  }).observe(canvas);
  function captureStep() {
    const sample = capture(run.current, trace, config, fish, trial);
    download('coast-step.json', JSON.stringify(sample, null, 2));
  }
  return { setLesson, setMode, snapshot, pause, captureStep, compareInput, dropInput };
}
