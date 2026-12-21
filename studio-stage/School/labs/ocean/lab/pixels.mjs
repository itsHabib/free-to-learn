import { calculate, expressionText } from './expression.mjs';
import { download } from './record.mjs';
import { checkFrames } from '../skills/replay-kit/project/trace.mjs';

const $ = (id) => document.getElementById(id);
const fmt = (v, p = 3) => (Math.abs(v) > 1e6 ? v.toExponential(2) : Number(v.toFixed(p)));
const announce = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text;
};
const focus = (el) => {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest' });
};

export function boardPose({ time, height }) {
  return {
    time,
    height: height / 100,
    wave: 0,
    cross: 0,
    span: 3.1,
    focusY: 0.05,
    wind: 0.28,
    sun: 0.04,
  };
}

export function tryPin(code, { point, rect, seen }) {
  const { x, y } = point,
    { width, height } = rect;
  const row = calculate(code, { y, height });
  const column = ((x + 1) * width) / 2;
  return { x: column, y: row, gap: Math.hypot(column - seen.x, row - seen.y) };
}

export function pinFile(code, frames) {
  frames.forEach((f) => tryPin(code, f));
  // A newline after return would change the JavaScript result.
  const expression = expressionText(code).replace(/\s+/g, ' ');
  return `// The row expression comes from your Pin editor. Units are displayed pixels.
export function pin(point, rect) {
  const { x, y } = point;
  const { left, top, width, height } = rect;
  const row = ${expression};
  return { x: left + (1 + x) * width / 2, y: top + row };
}
`;
}

export function onlyInputs(marks) {
  const frames = marks.map(({ ms, point, rect, seen }) => ({ ms, point, rect, seen }));
  checkFrames(frames);
  return frames;
}
export function magnify(mark, pin) {
  const { crop: c, rect, seen, targetWidth: w, targetHeight: h } = mark;
  const inside = (p) => ({ x: (p.x * w) / rect.width - c.left, y: (p.y * h) / rect.height - c.top });
  const centre = inside(seen),
    p = pin && inside(pin);
  const off = p && (p.x < 0 || p.x > c.width || p.y < 0 || p.y > c.height);
  const cells = c.values
    .map(
      (v, i) =>
        `<rect x="${i % c.width}" y="${Math.floor(i / c.width)}" width="1" height="1" fill="rgb(${v},${v},${v})" stroke="#22434b" stroke-width=".035"/>`
    )
    .join('');
  const cross = `<g transform="translate(${centre.x} ${centre.y})"><circle r="1.08"/><path d="M-1.58 0H1.58M0 -1.58V1.58"/></g>`;
  let answer = '';
  if (p) {
    const x = Math.min(c.width - 0.52, Math.max(0.52, p.x)),
      y = Math.min(c.height - 0.52, Math.max(0.52, p.y));
    const shape = off
      ? `<path d="M-.43 0H.45L0 -.4M.45 0L0 .4" transform="rotate(${(180 * Math.atan2(p.y - y, p.x - x)) / Math.PI})"/>`
      : '<path d="M-.41 -.41L.41 .41M-.41 .41L.41 -.41"/>';
    answer = `<g transform="translate(${x} ${y})">${shape}</g>`;
  }
  const highlight = (shape, color) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#002329" stroke-width=".2">${shape}</g>
    <g stroke="${color}" stroke-width=".108">${shape}</g></g>`;
  return {
    off,
    svg: `<svg viewBox="0 0 ${c.width} ${c.height}" width="240" height="240">${cells}${highlight(cross, '#60ffd2')}${highlight(answer, '#ff8a3c')}</svg>`,
  };
}

export function makePixelCheck({ scene, renderInstant, recording, restore, select, remember }) {
  const panel = $('marker');
  let marks,
    readingPose,
    recorded = false,
    refreshKey = '',
    lastIndex = 0;
  function pose() {
    return JSON.stringify([scene.captureCamera(), $('bay').clientWidth, $('bay').clientHeight]);
  }
  function refresh(index) {
    lastIndex = index;
    if (!marks || !panel.open) return;
    const changed = readingPose !== pose();
    const code = $('formula').value;
    const key = JSON.stringify([index, changed, code]);
    if (key === refreshKey) return;
    refreshKey = key;
    announce(
      'pixel-status',
      recorded
        ? 'Saved measurements from a different browser. Changing your camera here will not change that recording.'
        : changed
          ? 'The picture has changed. These readings still use the previous camera. Measure again to update them.'
          : 'Five measured positions. Choose Edit my pin to change the calculation. These measurements will stay in place.'
    );
    announce(
      'saving-view',
      recorded
        ? 'You will save the five readings from the sample recording.'
        : changed
          ? 'These five readings use the previous camera. Measure again to save the current view.'
          : 'You will save the five readings from this camera.'
    );
    const mark = marks[index];
    const { point, rect, seen, targetWidth, targetHeight, crop } = mark;
    let checks = [],
      pin;
    try {
      checks = marks.map((m) => tryPin(code, m));
      pin = checks[index];
    } catch (error) {
      announce('mark-judgment', error.message);
    }
    $('keep-rule').disabled = !pin;
    const { svg, off } = magnify(mark, pin);
    $('zoom').innerHTML = svg;
    const count = checks.filter((item) => item.gap <= 0.51).length;
    announce('mark-size', crop.width + ' × ' + crop.height + ' crop');
    announce('mark-title', pin ? count + ' of 5 pins meet the mark' : 'Check your expression');
    const buttons = $('raster-frames').children;
    for (const [i, b] of Array.from(buttons).entries()) {
      b.setAttribute('aria-pressed', String(i === index));
      b.textContent = i + 1 + (checks[i] ? (checks[i].gap <= 0.51 ? ' ✓' : ' ×') : '');
      b.setAttribute(
        'aria-label',
        `Frame ${i + 1}, ${marks[i].ms} milliseconds` +
          (checks[i] ? ', offset ' + fmt(checks[i].gap) + ' pixels' : '')
      );
    }
    announce(
      'captured-size',
      `Frame ${index + 1} · ${mark.ms / 1000} s · display ${rect.width} × ${rect.height}. Each box in the grid is one pixel. Test image · ${targetWidth} × ${targetHeight}.`
    );
    announce(
      'mark-math',
      `The green cross marks the centre of the light. Brighter pixels count more. Converting that centre to displayed pixels gives column ${fmt(seen.x)} and row ${fmt(seen.y)}. Camera y = ${fmt(point.y, 5)}.`
    );
    if (pin)
      announce(
        'mark-judgment',
        `Your pin is at column ${fmt(pin.x)}, row ${fmt(pin.y)}. Including both directions, the two points are ${fmt(pin.gap)} pixels apart.${off ? ' Your pin is beyond this crop. The arrow points towards it.' : ''}`
      );
    announce(
      'mark-result',
      !pin
        ? 'Use the Pin editor above.'
        : count === 5
          ? 'All five gaps are within 0.51 displayed pixels. The tiny difference comes from measuring light on a grid. Check another camera angle before trusting the rule.'
          : 'A miss is a gap above 0.51 displayed pixels. If camera y goes up, which way should the row number change?'
    );
  }
  function set(m, source) {
    onlyInputs(m);
    marks = m;
    recorded = source === 'saved';
    $('marks').hidden = false;
    readingPose = pose();
    refreshKey = '';
    const samples = $('raster-frames');
    samples.replaceChildren();
    m.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.onclick = () => select(i);
      samples.append(b);
    });
    refresh(lastIndex);
    const pin = $('formula').value;
    const offsets = m.map((f) => {
      try {
        return tryPin(pin, f).gap;
      } catch {
        return null;
      }
    });
    remember('drawn pixels', { source, offsets, frames: onlyInputs(m) });
    focus($('mark-title'));
  }
  $('open-marker').onclick = () => {
    panel.open = true;
    focus($('take-pixels'));
    panel.scrollIntoView({ block: 'start' });
  };
  panel.ontoggle = () => refresh(lastIndex);
  $('take-pixels').onclick = async () => {
    if (scene.renderer === 'profile') {
      try {
        const result = await fetch('lab/observed-marks.json');
        if (!result.ok) throw Error('Missing recording.');
        set(await result.json(), 'saved');
      } catch (error) {
        announce('pixel-status', 'Unable to open the sample. ' + error.message);
      }
      return;
    }
    let frames;
    try {
      scene.resize();
      frames = recording.map((instant) => {
        renderInstant(instant);
        const sample = scene.measureBoard();
        if (!sample)
          throw Error(
            'The mark could not be read. Reset the camera and make sure the board is in view.'
          );
        return { ms: Math.round(1000 * instant.time), ...sample };
      });
      onlyInputs(frames);
    } catch (error) {
      marks = null;
      frames = undefined;
      $('marks').hidden = true;
      announce('pixel-status', error.message);
    } finally {
      restore();
    }
    if (frames && frames.length === recording.length) set(frames, 'live');
  };
  if (scene.renderer === 'profile') {
    announce(
      'capture-help',
      'This browser has the side view. Open a saved five-frame measurement from a WebGL 2 browser and test your own expression on it.'
    );
    announce('take-pixels', 'Use five recorded frames');
  }
  function revise() {
    $('formula').focus({ preventScroll: true });
    const box = $('formula').getBoundingClientRect();
    const top = Math.max($('story').getBoundingClientRect().top - 12, box.bottom - innerHeight + 56);
    window.scrollBy({ top, behavior: 'instant' });
  }
  $('revise').onclick = $('edit-now').onclick = revise;
  $('show-board').onclick = () => {
    $('bay').focus({ preventScroll: true });
    $('player').scrollIntoView({ block: 'start' });
  };
  $('keep-frames').onclick = () =>
    download('board-frames.json', JSON.stringify(onlyInputs(marks), null, 2));
  $('keep-rule').onclick = () => {
    try {
      download('board-pin.mjs', pinFile($('formula').value, marks), 'text/javascript');
    } catch (error) {
      announce('mark-judgment', error.message);
    }
  };
  return { refresh };
}
