import { surface } from "../scene/waves.mjs";
import { calculate } from "./expression.mjs";

export const start = Object.freeze({
  xMm: 0,
  zMm: 0,
  timeMs: 0,
  crossPct: 100,
});
export const limits = {
  xMm: [-3000, 3000],
  zMm: [-3000, 3000],
  timeMs: [0, 4000, 25],
  crossPct: [0, 100],
};

export function probeEvent(data) {
  const result = { track: "probe" };
  for (const [id, [min, max, step = 1]] of Object.entries(limits)) {
    const v = data[id];
    if (!Number.isInteger(v) || v % step || v < min || v > max)
      throw Error("Invalid " + id);
    result[id] = v;
  }
  return result;
}

export function measure(state) {
  const { timeMs, crossPct, xMm, zMm } = probeEvent(state);
  const x = xMm / 1000,
    z = zMm / 1000;
  const sample = {
    time: timeMs / 1000,
    wave: 0.16,
    wavelength: 4,
    speed: 2,
    cross: crossPct / 100,
    phase: Math.PI / 2,
    phase2: (3 * Math.PI) / 2,
    hideBoard: true,
    span: 3.9,
    focusY: 0.08,
  };
  const first = surface(x, z, { ...sample, cross: 0 }) * 100;
  const total = surface(x, z, sample) * 100;
  return { sample, x, z, first, second: total - first, total };
}

// The side camera draws z = 0. Shift the oblique wave by exactly the
// contribution of the selected z so the cut passes through that same pin.
export function sideSlice({ sample, z }) {
  return {
    ...sample,
    phase2: sample.phase2 + ((2 * Math.PI) / sample.wavelength) * 1.32 * z,
  };
}

// The screen and the terminal have two decimals. Add before rounding.
export function cm(value) {
  if (Math.abs(value) < 0.005) value = 0;
  return (value >= 0 ? "+" : "") + value.toFixed(2);
}

export function readMeter(code, { first, second }) {
  const value = calculate(code, { first, second });
  if (Math.abs(value) > 10000)
    throw Error("The meter is outside its ±100 m range. Check the units.");
  return value;
}

const checks = [
  start,
  { ...start, timeMs: 500 },
  { ...start, xMm: 375, zMm: -833, crossPct: 61 },
  { ...start, xMm: -889, zMm: 24, timeMs: 2825, crossPct: 0 },
  { ...start, xMm: 125, zMm: 326, timeMs: 1400, crossPct: 40 },
];

export function gradeMeter(code, here) {
  function check(state) {
    const { first, second, total } = measure(state);
    const reading = readMeter(code, { first, second });
    return {
      state,
      first,
      second,
      total,
      reading,
      pass: Math.abs(reading - total) < 1e-7,
    };
  }
  const rows = [probeEvent(here), ...checks].map(check);
  let miss = rows.find((row) => !row.pass);
  let moments = 0;
  // Check every point drawn on the four-second curve too. Keep only
  // the first counterexample in the table and in the learner record.
  while (!miss && moments <= 160) {
    const t = moments * 25;
    let candidate;
    try {
      candidate = check(probeEvent({ ...here, timeMs: t }));
    } catch (error) {
      throw Error(
        "At " + (t / 1000).toFixed(3) + " s on this pin. " + error.message,
      );
    }
    moments++;
    if (!candidate.pass) {
      miss = candidate;
      rows.push(candidate);
    }
  }
  let reason =
    "Your meter agrees on all 161 points at this pin and five other checks. Move the pin and test a place where the waves reinforce each other.";
  if (miss) {
    const { first, second, reading, total } = miss;
    const i = rows.indexOf(miss);
    const label = i === 0 ? "Pin" : "Test " + i;
    const surprise =
      Math.abs(reading - second) < 1e-7
        ? "Your number matches the second wave alone. What happened to the first?"
        : Math.abs(reading - first) < 1e-7
          ? "Your number matches the first wave alone. How much does the second change it?"
          : first * second < 0
            ? "These waves pull in opposite directions. Trace the sign of each one through your line."
            : "Both heights count. Follow each number through your line.";
    reason = `${label} at ${(miss.state.timeMs / 1000).toFixed(3)} s · First ${cm(first)} cm, second ${cm(second)} cm. Your meter gives ${cm(reading)} cm. The water is at ${cm(total)} cm. ${surprise}`;
  }
  return { pass: !miss, rows, reason, moments };
}
