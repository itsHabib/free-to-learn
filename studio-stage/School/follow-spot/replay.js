// The four numbers of a trip are its two positions, its start time and
// its duration. Positions use percent of stage width. Times use milliseconds.
const Show = (() => {
  const scenes = {
    opening: { name: "Drums to guitar", from: 20, to: 80, events: [[300, 50]] },
    reverse: { name: "Guitar to drums", from: 80, to: 20, events: [[300, 50]] },
    late: { name: "After arrival", from: 20, to: 80, events: [[1200, 50]] },
    double: {
      name: "Two quick cues",
      from: 80,
      to: 20,
      events: [
        [300, 50],
        [550, 80],
      ],
    },
  };
  function rehearse(scene, redirect, measure = position) {
    const read = (leg, ms) =>
      measure(
        { from: leg.left, to: leg.right, start: leg.begin, duration: leg.span },
        ms,
      );
    const valid = (leg) =>
      leg &&
      Number.isFinite(leg.span) &&
      leg.span > 0 &&
      Number.isFinite(leg.begin) &&
      [leg.left, leg.right].every(
        (x) => Number.isFinite(x) && x >= 0 && x <= 100,
      );
    const { name, events, from, to } =
      typeof scene === "string" ? scenes[scene] : scene;
    let leg = { left: from, right: to, begin: 0, span: 1000 };
    const legs = [leg],
      records = [];
    for (const [time, aim] of events) {
      const visible = read(leg, time);
      const next = redirect(Object.freeze({ ...leg }), time, aim);
      const ok = Boolean(valid(next));
      // A wrong start time can advance the light even with the right left value.
      const observed = ok ? read(next, time) : null;
      const gap = ok ? Math.abs(observed - visible) : null;
      const expected = {
        left: visible,
        right: aim,
        begin: time,
        span: leg.span,
      };
      const fault = Object.keys(expected).find((key) => {
        const actual = next?.[key];
        if (!Number.isFinite(actual)) return true;
        if (key === "left")
          return (
            Math.abs(actual - visible) >= 1e-7 || actual < 0 || actual > 100
          );
        return actual !== expected[key];
      });
      const matches = ok && !fault;
      records.push({
        time,
        aim,
        visible,
        next,
        ok,
        gap,
        matches,
        observed,
        expected,
        fault,
      });
      if (!ok) break;
      leg = next;
      legs.push(leg);
    }
    const last = records.at(-1);
    function frame(ms) {
      const changed = records.filter((r) => ms >= r.time).length;
      const trip = legs[changed];
      if (!trip) return { spot: null, step: changed };
      return { spot: read(trip, ms), step: changed };
    }
    return { name, frame, records, last, stop: last.time + 1000 };
  }
  return { scenes, rehearse };
})();
