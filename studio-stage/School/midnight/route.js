// One timetable drives the drawing, the handoff and the saved replay.
// All times below are whole game milliseconds, independent of playback speed.
const Rail = (() => {
  const duration = 720;
  const peak = 192;
  const reach = 28;
  const original = { tap: queueJump, crossing: crossed, start: startForScore };
  function route(name, tip, stops) {
    const mail = stops.map((slot) => ({
      at: Math.abs(slot),
      high: slot > 0,
      target: slot > 0 ? peak : 0,
    }));
    return { name, tip, mail, end: mail.at(-1).at + 880 };
  }
  const lesson = route(
    "The missed letter",
    "Watch two jumps on the same train.",
    [1440, 2160],
  );
  const routes = [
    route(
      "First post",
      "Jump for the high letters. Stay down for the low ones.",
      [1440, -2250, 3420, -4230, 5310],
    ),
    route(
      "Double stamps",
      "Jump twice for a pair. On the way down, tap again just before your feet touch.",
      [1440, 2160, -2850, 4080, 4800, -5850, 6840],
    ),
    route(
      "Night express",
      "Low letters now sit between jumps. Read the next height before tapping.",
      [1440, 2160, -2610, 3240, -3690, 4230, 4950, 5670, -6210, 7020, 7740],
    ),
  ];
  // A jump starts and ends at height 0. At half the flight it reaches 192.
  function height(elapsed) {
    if (elapsed <= 0 || elapsed >= duration) return 0;
    const t = elapsed / duration;
    return 4 * peak * t * (1 - t);
  }
  function jumpAt(jumps, at) {
    for (let i = jumps.length - 1; i >= 0; i--) {
      if (jumps[i].takeoffAt <= at) return jumps[i];
    }
    return null;
  }
  function pose(jumps, at) {
    const last = jumpAt(jumps, at);
    const age = last ? at - last.takeoffAt : duration;
    return { y: height(age), phase: age < duration ? age / duration : null };
  }

  function run(track, presses, rules = original, step = 40) {
    let readyAt = 0;
    const jumps = [],
      ignored = [];
    for (const time of presses) {
      const next = rules.tap(time, readyAt);
      if (next) {
        jumps.push(next);
        readyAt = next.takeoffAt + duration;
      } else ignored.push(time);
    }
    const mail = track.mail.map((letter) => {
      const { at, target } = letter;
      const after = Math.ceil(at / step) * step;
      const before = after - step;
      const checked = rules.crossing(before, after, at);
      const last = jumpAt(jumps, at);
      const bag = pose(jumps, at).y;
      const clockStart = last ? rules.start(last) : null;
      const readout = clockStart === null ? 0 : height(at - clockStart);
      return {
        ...letter,
        before,
        after,
        checked,
        last,
        bag,
        clockStart,
        readout,
        touch: Math.abs(target - bag) <= reach,
        point: checked && Math.abs(target - readout) <= reach,
      };
    });
    return { track, jumps, ignored, readyAt, mail };
  }
  function view(tape, at) {
    let points = 0,
      catches = 0,
      latest = null;
    for (const item of tape.mail) {
      if (item.at <= at) {
        if (item.touch) catches++;
        latest = item;
      }
      if (item.after <= at && item.point) points++;
    }
    return { ...pose(tape.jumps, at), points, catches, latest };
  }
  return { height, run, view, routes, lesson, duration, reach, peak };
})();
