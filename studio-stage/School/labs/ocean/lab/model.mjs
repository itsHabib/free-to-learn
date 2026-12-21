// Ocean Lab's teaching model. Scene lengths and time use metres and seconds.
// The plots and the recorder both read from sampleAt. Only labels use centimetres.
import { surface } from '../scene/waves.mjs';

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const round = (value, places = 2) => Number(value.toFixed(places));
const deg = (radians) => (radians * 180) / Math.PI;
const rad = (degrees) => (degrees * Math.PI) / 180;
const flat = { wave: 0, pitch: 0, cross: 0, time: 0, wind: 0.28, sun: 0.04 };

// The two rides share a height at the freeze. The first observation is one tick earlier.
export const rides = Object.freeze({ A: [18, 10], B: [2, 10] });
export function distanceAt([previous, now], step) {
  return now + step * (now - previous);
}

export function bounds(unit) {
  if (unit === 1) return { min: -1, max: 2, start: 0, tick: 1, seconds: 0.8 };
  if (unit === 6 || unit === 8) return { min: 0, max: 0.8, start: 0.4, tick: 0.025, seconds: 2.6 };
  return { min: 0, max: 4, start: unit === 4 || unit === 5 ? 0.5 : 0, tick: 0.05, seconds: 4 };
}

export function initial(unit) {
  const water = { wave: 0.16, wavelength: 4, speed: 2, sun: 0.04 };
  return {
    1: { track: 'A', rides, ghost: false, ruler: true, wire: false },
    2: water,
    3: { ...water, cross: 1, offset: 180 },
    4: { ...water, sun: 0.4 },
    5: { ...water, response: 0.0 },
    6: { launch: 2.45, lane: 0, point: 'base' },
    7: { ...water, scale: 1 },
    8: { launch: 3.2, lane: 1, point: 'base' },
  }[unit];
}

// Only compare inputs that can change the opening question. Moving a
// camera or turning on the ruler keeps the same measurement.
export function atOpening(unit, time, params) {
  if (unit === 1) return params.rides === rides && time === 0 && !params.ghost;
  if (time !== bounds(unit).start) return false;
  return Object.entries(initial(unit)).every(([key, value]) => params[key] === value);
}

// At the line x = 1.60, compare the underside of the board to the lip.
// Motion is a point projectile. This exercise samples at a gate. It does not
// model body collisions, roll, takeoff drag, or sloshing under the board.
export function crossing({ launch, lane = 0, point = 'base' }) {
  const lineTime = 0.4;
  const speed = 4;
  const lip = 0.32 + 0.36 * lane;
  const atLine = altitude(launch, lineTime);
  const gap = atLine - lip;
  const readout = gap + (point === 'eye' ? 1.35 : 0);
  const landing = (speed * launch) / 4.9;
  const status =
    gap < -1e-9 ? 'clip' : landing < 2.48 - 1e-9 ? 'short' : landing > 2.84 + 1e-9 ? 'long' : 'land';
  return { lip, atLine, gap, readout, landing, status, lineTime, speed };
}

export function altitude(launch, time) {
  return 0.1 + launch * time - 4.9 * time * time;
}

export function waveSample(time, p) {
  return {
    ...flat,
    ...p,
    time,
    phase: Math.PI / 2,
    phase2: Math.PI / 2 + rad(p.offset ?? 0),
    hideBoard: true,
    previousTime: time - 0.05,
    height: 0,
    previousHeight: 0,
  };
}

export function pitchAt(ocean) {
  const tail = surface(-1, 0, ocean);
  const nose = surface(1, 0, ocean);
  return { nose, tail, angle: Math.atan2(nose - tail, 2) };
}

export function sampleAt(unit, t, p) {
  if (unit === 1) {
    const pair = p.rides[p.track];
    return {
      ...flat,
      time: t * 0.1,
      height: distanceAt(pair, t) / 100,
      previousHeight: distanceAt(pair, Math.max(-1, t - 1)) / 100,
      ghost: p.ghost && t > -1,
      wire: p.wire,
    };
  }
  if (unit === 6 || unit === 8) {
    const { launch, lane } = p;
    const pose = (time) => (time >= launch / 4.9 ? 0.1 : altitude(launch, time));
    return {
      ...flat,
      time: t,
      height: pose(t),
      previousHeight: pose(Math.max(0, t - 0.025)),
      span: 4.25,
      focusY: 0.86,
      jump: { distance: Math.min(4 * t, (4 * launch) / 4.9), lane, sloping: unit === 8 },
      lane,
      wire: !!p.wire,
    };
  }
  const s = waveSample(t, p);
  if (unit === 5 || unit === 7) {
    const previous = waveSample(t - 0.05, p);
    const pose = (q) => {
      const { nose, tail, angle } = pitchAt(q);
      // Two supports give a target straight line. A little freeboard lets
      // the rider see both ends. Intermediate waves can still cross it.
      return {
        pitch: angle * (p.response ?? 1),
        height: (nose + tail) / 2 + 0.105 - surface(0, 0, q),
      };
    };
    const before = pose(previous);
    return {
      ...s,
      ...pose(s),
      previousHeight: before.height,
      previousPitch: before.pitch,
      hideBoard: false,
    };
  }
  return { ...s, span: 3.9, focusY: 0.03 };
}

export const metrics = {
  1: ['Board gap', 'cm'],
  2: ['Water height', 'cm'],
  3: ['Combined height', 'cm'],
  4: ['Surface tilt', '°'],
  5: ['Board tilt', '°'],
  6: ['Board height', 'cm'],
  7: ['Board tilt', '°'],
  8: ['Board height', 'cm'],
};

export function reading(unit, t, p) {
  const s = sampleAt(unit, t, p);
  if (unit === 2 || unit === 3) return surface(0, 0, s) * 100;
  if (unit === 4) {
    const slope = (surface(0.001, 0, s) - surface(-0.001, 0, s)) / 0.002;
    return deg(Math.atan(slope));
  }
  if (unit === 5 || unit === 7) return deg(s.pitch);
  return s.height * 100;
}

// A loaded experiment changes two measured gaps. It never supplies executable code.
export function parseExperiment(data) {
  const valid = (x) =>
    Array.isArray(x) &&
    x.length === 2 &&
    x.every((n) => Number.isFinite(n) && n >= 0 && n <= 35) &&
    distanceAt(x, 2) >= -12 &&
    distanceAt(x, 2) <= 46;
  if (!data || Object.keys(data).sort().join() !== 'A,B' || !valid(data.A) || !valid(data.B)) {
    throw new Error('Use A and B pairs in centimetres from 0 to 35. Keep step +2 between −12 and 46 cm.');
  }
  return { A: data.A.slice(), B: data.B.slice() };
}

// The player keeps measurements and launch controls separate. An edit can only
// replace the three controls. It cannot set the result of either test.
export function experiment(data) {
  if (!data || !Object.hasOwn(data, 'launch')) return { unit: 1, rides: parseExperiment(data) };
  const onScale = (x, lo, hi) =>
    Number.isFinite(x) && x >= lo && x <= hi && Math.abs(x * 20 - Math.round(x * 20)) < 1e-7;
  if (
    Object.keys(data).sort().join() !== 'lane,launch,point' ||
    !onScale(data.launch, 2.1, 3.8) ||
    !onScale(data.lane, 0, 1) ||
    !['base', 'eye'].includes(data.point)
  )
    throw Error(
      'Use launch from 2.1 to 3.8 and lane from 0 to 1, both in steps of 0.05. Set point to "base" or "eye".'
    );
  return { unit: 8, jump: { launch: data.launch, lane: data.lane, point: data.point } };
}

// Numbers the learner can feed through the same rule as the four checks.
// Some rules describe a whole recording or an event at a particular time.
export function replayInputs(unit, time, p, size) {
  switch (unit) {
    case 1: {
      if (time < 0) return { note: 'There is no earlier frame. Move to step 0 to compare two heights.' };
      const pair = p.rides[p.track];
      return {
        values: { now: distanceAt(pair, time), before: distanceAt(pair, time - 1) },
        note: `Ride ${p.track} · Step ${round(time, 2)} and one step earlier`,
      };
    }
    case 2:
      return {
        values: { spacing: p.wavelength, speed: p.speed },
        note: 'One crest interval · Change spacing or speed',
      };
    case 3: {
      const swell = reading(3, time, { ...p, cross: 0 });
      return {
        values: { swell, ripple: reading(3, time, p) - swell },
        note: `At the probe · ${time.toFixed(2)} s`,
      };
    }
    case 4: {
      const sample = waveSample(time, p);
      return {
        values: { left: surface(-0.001, 0, sample), right: surface(0.001, 0, sample), apart: 0.002 },
        note: `Two probes, 2 mm apart · ${time.toFixed(2)} s`,
      };
    }
    case 5: {
      const { nose, tail } = pitchAt(waveSample(time, p));
      return {
        values: { nose: nose * 100, tail: tail * 100 },
        note: `Under the two ends · ${time.toFixed(2)} s`,
      };
    }
    case 6: {
      const { atLine, lip } = crossing(p);
      return {
        values: { board: atLine, eyes: atLine + 1.35, lip },
        note: 'At the lip · 0.40 s on every jump',
      };
    }
    case 7: {
      const { width, height, drawnWidth, drawnHeight } = size;
      return {
        values: { width, height, scale: p.scale },
        note: `Your rule uses ${round(width * p.scale, 3)} × ${round(height * p.scale, 3)} before rounding. The canvas rounds each side down and draws ${drawnWidth} × ${drawnHeight} = ${drawnWidth * drawnHeight} pixels.`,
      };
    }
    case 8:
      return {
        values: { left: 32, right: 68, lane: p.lane },
        note: 'Across the lip · Change Lane from left',
      };
  }
}
