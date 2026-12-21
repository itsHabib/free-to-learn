// Checks for two separate assignments and the combination. Use the same
// functions in the local page and in node check.mjs.
function reviewMail(
  rules = { tap: queueJump, crossing: crossed, start: startForScore },
) {
  const results = [];
  const check = (team, name, actual, want) => {
    results.push({ team, name, actual, want, pass: actual === want });
  };
  // A queued tap keeps its original time.
  for (const [press, target] of [
    [1801, 1801],
    [1800, 1800],
    [1640, 1800],
    [1620, 1800],
    [1619, null],
  ]) {
    const jump = rules.tap(press, 1800);
    const show = (p, l) => (l === null ? "ignore" : p + " → " + l);
    check(
      "controls",
      "Tap at " + press + " ms, ready at 1800",
      jump === null ? "ignore" : show(jump.pressedAt, jump.takeoffAt),
      show(press, target),
    );
  }
  for (const [from, to, counts] of [
    [2100, 2150, false],
    [2150, 2200, true],
    [2120, 2160, true],
    [2160, 2200, false],
    [2200, 2240, false],
  ]) {
    check(
      "letters",
      "At 2160 ms, check " + from + " to " + to,
      rules.crossing(from, to, 2160),
      counts,
    );
  }
  function describe(touch, point) {
    const format = (bits) => bits.split("").join(" + ");
    return format(touch) + " on screen · " + format(point) + " on board";
  }
  // These go through the actual train. The score must agree with the bag
  // even for a miss. A fixed award of two points is a broken repair.
  for (const [tap, step, expected] of [
    [1800, 40, "11"],
    [1640, 40, "11"],
    [1620, 50, "11"],
    [1619, 50, "10"],
    [1970, 40, "10"],
  ]) {
    const run = Rail.run(Rail.lesson, [1080, tap], rules, step);
    const outcome = (field) =>
      run.mail.map((item) => Number(item[field])).join("");
    check(
      "together",
      "Tap again at " + tap + " ms, checks every " + step + " ms",
      describe(outcome("touch"), outcome("point")),
      describe(expected, expected),
    );
  }
  return results;
}
