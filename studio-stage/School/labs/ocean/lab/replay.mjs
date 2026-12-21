import { initial, bounds, round, metrics, parseExperiment, reading, crossing } from './model.mjs';

const format = 'ocean-replay-1';
const inRange = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
const multiples = (v, min, max, step) =>
  inRange(v, min, max) && Math.abs((v - min) / step - Math.round((v - min) / step)) < 1e-7;
const member = (x, ...values) => values.includes(x);
const choices = {
  wave: [0.04, 0.28, 0.01],
  speed: [0.25, 3, 0.25],
  wavelength: [2, 8, 0.25],
  offset: [0, 360, 15],
  cross: [0, 1, 0.05],
  sun: [0, 1, 0.05],
  response: [0, 1, 0.05],
  launch: [2.1, 3.8, 0.05],
  lane: [0, 1, 0.05],
  scale: [0.5, 1, 0.25],
};
const controls = [
  [],
  ['track', 'ghost', 'ruler', 'rides'],
  ['wave', 'speed', 'wavelength'],
  ['offset', 'cross'],
  ['sun', 'wavelength'],
  ['response', 'wave'],
  ['point', 'launch'],
  ['scale'],
  ['point', 'launch', 'lane'],
];

function verifySettings(unit, input) {
  const fail = () => {
    throw Error('The controls in this replay are outside the lesson.');
  };
  if (!input || Array.isArray(input)) fail();
  const expected = initial(unit);
  const options = controls[unit].concat('wire');
  if (Object.keys(input).some((k) => !options.includes(k) && !Object.hasOwn(expected, k))) fail();
  for (const key of Object.keys(expected)) {
    if (!options.includes(key) && expected[key] !== input[key]) fail();
  }
  for (const key of options) {
    const value = input[key];
    if (key === 'rides') expected.rides = parseExperiment(value);
    else {
      if (key === 'wire' && value == null) continue;
      const ok = Object.hasOwn(choices, key)
        ? multiples(value, ...choices[key])
        : key === 'point'
          ? member(value, 'eye', 'base')
          : key === 'track'
            ? member(value, 'A', 'B')
            : typeof value === 'boolean';
      if (!ok) fail();
      expected[key] = value;
    }
  }
  return expected;
}

function signature(unit, time, settings) {
  const points = bounds(unit);
  const values = Array.from(
    { length: Math.round((points.max - points.min) / points.tick) + 1 },
    (_, i) => round(reading(unit, points.min + i * points.tick, settings), 4)
  );
  const proof = { time, controls: settings, values };
  if (unit === 6 || unit === 8) proof.crossing = crossing(settings);
  // A portable consistency check. It detects edits and stale teaching models.
  let hash = 2166136261;
  for (const c of JSON.stringify(proof, (_, v) => (typeof v === 'number' ? round(v, 6) : v)))
    hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}
export function checkReplay(saved) {
  const { unit, time, view, camera } = saved ?? {};
  if (!Number.isInteger(unit) || unit < 1 || unit > 8) throw Error('Choose an Ocean Lab replay.');
  const { min, max, tick } = bounds(unit);
  if (!multiples(time, min, max, tick) || !member(view, 'perspective', 'side', 'top'))
    throw Error('The recorded frame or camera is unavailable.');
  if (
    camera &&
    (!inRange(camera.yaw, -Math.PI, Math.PI) ||
      !inRange(camera.elevation, 0.135, 1.5) ||
      !inRange(camera.zoom, 0.55, 2.3))
  )
    throw Error('Camera position outside the replay.');
  const settings = verifySettings(unit, saved.settings);
  const value = round(reading(unit, time, settings), 3);
  if (saved.value !== value)
    throw Error('The recorded reading and the current model disagree. Keep these runs separate.');
  return {
    unit,
    time,
    view,
    settings,
    value,
    metric: metrics[unit],
    open: true,
    camera: camera && { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom },
  };
}
export function serializeReplay(replay) {
  const checked = checkReplay(replay);
  const { unit, time, settings } = checked;
  return JSON.stringify(
    { format, trace: signature(unit, time, settings), replay: checked },
    null,
    2
  );
}
export function importReplay(text) {
  if (typeof text !== 'string' || text.length > 8192)
    throw Error('Choose a single Ocean Lab replay under 8 KB.');
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error('The replay is incomplete or unreadable.');
  }
  if (data?.format !== format) throw Error('Choose an Ocean Lab replay saved by this edition.');
  const replay = checkReplay(data.replay);
  if (data.trace !== signature(replay.unit, replay.time, replay.settings))
    throw Error('This trace belongs to a different run. Your current replay is still here.');
  return replay;
}

export function describeReplay(record) {
  const { unit, settings: p, time, metric, value } = record;
  if (unit === 6 || unit === 8) {
    const r = crossing(p);
    return `${p.launch.toFixed(2)} m/s up · lane ${round(p.lane * 100)}% · board ${round(r.atLine * 100, 1)} cm · lip ${round(r.lip * 100, 1)} cm · gap ${round(r.gap * 100, 1)} cm · return ${round(r.landing)} m`;
  }
  return `${unit === 1 ? 'Ride ' + p.track + ' · Step ' + time : time.toFixed(2) + ' s'} · ${metric[0]} ${value} ${metric[1]}`;
}
