import { calculate } from "./expression.mjs";
import { initial, sampleAt, pitchAt, round } from "./model.mjs";
import { surface } from "../scene/waves.mjs";

// The wave graph and camera sample the same program the lessons use.
// The learner's result, including a plausible mistake, drives only the pitch.
export function observation(
  time,
  {
    wave = 0.16,
    speed = 2,
    cross = 0,
    board = false,
    code = "nose / 100",
  } = {},
) {
  const unit = board ? 5 : cross ? 3 : 2;
  const settings = { ...initial(unit), wave, speed, cross, offset: 180 };
  const ocean = sampleAt(unit, time, settings);
  const { nose, tail } = pitchAt(ocean);
  const atPost = surface(0, 0, ocean);
  const inputs = { nose: round(nose * 100, 8), tail: round(tail * 100, 8) };
  const rise = board ? calculate(code, inputs) : nose - tail;
  if (Math.abs(rise) > 1000)
    throw Error(
      "The rise exceeds a kilometre. Check the units before drawing it.",
    );
  const degrees = (Math.atan2(rise, 2) * 180) / Math.PI;
  if (board) ocean.pitch = Math.atan2(rise, 2);
  return {
    ocean,
    inputs,
    atPost,
    rise,
    degrees,
    correct: Math.abs(rise - (nose - tail)) < 1e-7,
  };
}

// A match on a level board or symmetric pair is easy to fake. Use shallower,
// unequal positive heights and a falling nose as well.
export const examples = [
  { nose: 16, tail: -16 },
  { nose: 12, tail: 7 },
  { nose: -4, tail: 9 },
  { nose: 8, tail: 8 },
];
function checkPair(code, pair) {
  const value = calculate(code, pair);
  const expected = (pair.nose - pair.tail) / 100;
  return { pair, value, expected, ok: Math.abs(value - expected) < 1e-8 };
}

export function tryRule(code, at = 0.5) {
  const results = examples.map((pair) => checkPair(code, pair));
  for (const { pair, value, expected, ok } of results) {
    if (ok) continue;
    const hint = results.every(
      ({ pair: { nose, tail }, value }) =>
        Math.abs(value - (nose + tail) / 100) < 1e-8,
    )
      ? "Look at the row with two 8 cm readings. A level board has no rise. What does adding the readings give you?"
      : value === pair.nose / 100
        ? "Hold the nose still. If you lower the tail, should the rise change?"
        : value === pair.tail / 100
          ? "Hold the tail still. If you raise the nose, should the rise change?"
          : value === pair.nose - pair.tail / 100 ||
              value === pair.nose / 100 - pair.tail
            ? "Which end did you divide by 100? Group the climb before converting it to metres."
            : value === pair.nose - pair.tail
              ? "The change is in centimetres. How many of them make one metre?"
              : Math.abs(expected + value) < 1e-8
                ? "Look from the tail towards the nose. Which end is higher?"
                : "A rise must keep its sign and use metres. Check both end readings.";
    return {
      ok: false,
      pair,
      value,
      results,
      message: `At a nose of ${pair.nose} cm and tail of ${pair.tail} cm your rule returns ${round(value, 5)} m. ${hint}`,
    };
  }
  for (let mark = 0; mark <= 40; mark++) {
    const time = mark / 20;
    const { inputs } = observation(time, { board: true });
    let result;
    try {
      result = checkPair(code, inputs);
    } catch (error) {
      throw Error(
        `At ${time} s, the nose is ${inputs.nose} cm and the tail is ${inputs.tail} cm. ${error.message}`,
      );
    }
    if (!result.ok)
      return {
        ...result,
        results,
        message: `Four examples work. At ${time} s your rule gives ${round(result.value, 5)} m for a nose of ${inputs.nose} cm and tail of ${inputs.tail} cm. Which two readings determine the climb?`,
      };
  }
  return {
    ok: true,
    results,
    message:
      "Four pairs and 41 instants passed. " +
      (at === 0
        ? "The ends are level. Is the middle dry? Look at the gap below the picture."
        : at === 1.5
          ? "The nose points down now. Step to 0 s. Can two level ends guarantee a dry middle?"
          : "Try the same line at 1.5 s. Then look at 0 s. Can two level ends guarantee a dry middle?"),
  };
}
