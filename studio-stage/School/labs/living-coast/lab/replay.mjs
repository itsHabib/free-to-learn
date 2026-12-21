import { HZ, advance, makeSchool, defaults, difference, clamp } from './model.mjs';

export const traceFormat = 'ftl-riders-v1';
export const replayFormat = 'ftl-coast-v1';
export const maxBytes = 600000;
export const stride = 15;

export function starterRace() {
  const frames = [];
  const unit = (x) => Number(clamp(x, 0, 1).toFixed(5));
  for (let t = 0; t < 300; t++) {
    const s = t / 300;
    frames.push([
      unit(0.5 + 0.343 * Math.sin(s * 2 * Math.PI - 0.23)),
      unit(0.5 - 0.25 * Math.sin(s * 4 * Math.PI - 0.32)),
      unit(0.56 + 0.214 * Math.cos(s * 2 * Math.PI + 0.74)),
      unit(0.5 + 0.29 * Math.sin(s * 4 * Math.PI - 0.72)),
    ]);
  }
  return { format: traceFormat, hz: HZ, frames };
}

function integer(v, min, max) {
  return Number.isInteger(v) && min <= v && v <= max;
}

export function validateTrace(input) {
  if (input?.format !== traceFormat || input.hz !== HZ) {
    throw new TypeError('Choose a race in ftl-riders-v1 format at 30 Hz.');
  }
  const frames = input.frames;
  if (!Array.isArray(frames) || !integer(frames.length, 1, 3600)) {
    throw new TypeError('A race needs 1 to 3,600 frames.');
  }
  const clean = [];
  for (const [i, row] of frames.entries()) {
    if (
      !Array.isArray(row) ||
      row.length !== 4 ||
      !row.every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
    ) {
      throw new TypeError('Frame ' + i + ' needs four numbers from 0 to 1 for the two riders.');
    }
    clean.push([...row]);
  }
  return { format: traceFormat, hz: HZ, frames: clean };
}

export function validateConfig(input) {
  if (
    !input ||
    !integer(input.seed, 1, 999999) ||
    !integer(input.count, 24, 3072) ||
    !integer(input.radius, 16, 96) ||
    ![24, 48, 96].includes(input.cell) ||
    !Number.isFinite(input.push) ||
    input.push < 0 ||
    input.push > 2 ||
    !['lagoon', 'channel'].includes(input.layout)
  ) {
    throw new TypeError('The saved school settings are out of range.');
  }
  return Object.fromEntries(Object.keys(defaults).map((key) => [key, input[key]]));
}

export function unpack(text) {
  if (text.length > maxBytes) throw new RangeError('Use a race or coast file smaller than 600 KB.');
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    throw new TypeError('This file is not valid JSON. Choose an exported race or coast.');
  }
  if (input?.format === traceFormat) {
    return { trace: validateTrace(input), config: { ...defaults }, tick: 0, fish: 17, drop: null };
  }
  if (input?.format !== replayFormat)
    throw new TypeError('Choose an ftl-riders-v1 race or ftl-coast-v1 replay.');
  const trace = validateTrace(input.trace);
  const config = validateConfig(input.config);
  const { tick, fish, drop } = input;
  if (
    !integer(tick, 0, trace.frames.length) ||
    !integer(fish, 1, config.count) ||
    (drop !== null && !integer(drop, 0, trace.frames.length - 1))
  ) {
    throw new RangeError('Check the saved state number, fish ID and missing input.');
  }
  return { trace, config, tick, fish, drop };
}

export function pack({ trace, config, tick, fish, drop }) {
  return JSON.stringify({ format: replayFormat, trace, config, tick, fish, drop });
}

// Keep only a snapshot every 15 steps and the most recent state. For a long
// imported race, yield during large seeks. A new seek can cancel the old one.
export class Run {
  constructor(trace, config, drop = null) {
    this.trace = trace;
    this.config = { ...config };
    this.drop = drop;
    this.current = makeSchool(config);
    this.saved = new Map([[0, this.current]]);
  }

  frame(tick) {
    return tick === this.drop ? null : this.trace.frames[tick];
  }

  nearest(tick) {
    const snap = tick - (tick % stride);
    let start = snap;
    while (!this.saved.has(start)) start -= stride;
    if (this.current.step <= tick && this.current.step > start) return this.current;
    return this.saved.get(start);
  }

  step(state, commit = true) {
    if (state.step >= this.trace.frames.length) throw new RangeError('No more rider inputs.');
    const { next } = advance(state, this.frame(state.step), this.config);
    if (next.step % stride === 0) this.saved.set(next.step, next);
    if (commit) this.current = next;
    return next;
  }

  *seek(tick, commit = true) {
    if (!integer(tick, 0, this.trace.frames.length))
      throw new RangeError('State lies outside the race.');
    let state = this.nearest(tick);
    while (state.step < tick) {
      state = this.step(state, false);
      yield state.step;
    }
    if (commit) this.current = state;
    return state;
  }
}

// Until the single missing input both runs are identical. If it makes no
// measurable change, all future states also agree because later inputs match.
export function firstMismatch(before, frame, config) {
  const left = advance(before, frame, config).next;
  const right = advance(before, null, config).next;
  return difference(left, right);
}

// Reconnect by using a trusted state strictly before or at the missed input,
// then the correct log. Never copy the reference result at the target step.
export function* restore(checkpoint, trace, config, target) {
  if (!integer(target, checkpoint.step, trace.frames.length))
    throw new RangeError('Choose a reachable state.');
  let state = checkpoint;
  while (state.step < target) {
    state = advance(state, trace.frames[state.step], config).next;
    yield state.step;
  }
  return state;
}

export function timing(intervals, budget = 1000 / HZ) {
  if (intervals.length === 0) throw new RangeError('Measure at least one frame gap.');
  const sorted = [...intervals].sort((a, b) => a - b);
  const above = intervals.filter((x) => x > budget).length;
  const middle = Math.floor(sorted.length / 2);
  return {
    worst: sorted.at(-1),
    median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    above,
    n: intervals.length,
  };
}
