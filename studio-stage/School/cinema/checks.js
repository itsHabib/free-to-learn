// The extracted page and terminal run the same examples. A broken function
// should explain what it returned and leave the other writers' checks usable.
function reviewCinema(rule = { book, label, afterSort, retarget }) {
  const rows = [];
  function check(owner, trial, want, run) {
    let actual;
    try {
      actual = run();
    } catch (error) {
      actual = String(error.message || error);
    }
    rows.push({ owner, trial, actual, want, pass: actual === want });
  }
  for (const left of [0, 1, 2, 5]) {
    check(
      "count",
      "Book once with " + left + " free",
      Math.max(0, left - 1),
      () => rule.book(left),
    );
  }
  for (const [left, expected] of [
    [2, "2 seats left"],
    [1, "1 seat left"],
    [0, "Sold out"],
  ]) {
    check("sign", "Read the sign with " + left + " free", expected, () =>
      rule.label(left),
    );
  }
  function sorted(day, slot, sort) {
    const before = listShows(day, !sort);
    const selected = before[slot];
    const next = reorder(before, selected.id, sort, rule.afterSort);
    const show = next.rows.find((s) => s.id === next.id);
    if (!show)
      throw Error(
        "Selection needs to return a screening ID for this day, such as " +
          selected.id,
      );
    return show;
  }
  for (const [day, slot, sort] of [
    [0, 1, true],
    [0, 0, true],
    [1, 3, true],
    [2, 2, false],
  ]) {
    const s = listShows(day, !sort)[slot];
    check(
      "selection",
      "Keep " +
        days[day] +
        " at " +
        s.time +
        " (" +
        s.id +
        ") after sorting by " +
        (sort ? "time" : "film"),
      s.id,
      () => sorted(day, slot, sort).id,
    );
  }
  for (const [at, from, via, to, want] of [
    [320, 0, 1, 2, 50],
    [520, 0, 1, 2, 75],
    [100, 2, 0, 1, 185],
    [800, 0, 1, 2, 110],
  ]) {
    const path = days[from] + " to " + days[via] + " to " + days[to];
    const sample = () => sampleTurn(at, rule.retarget, from, via, to);
    check(
      "motion",
      path + " · interrupt at " + at + " ms",
      want,
      () => sample().after,
    );
    check(
      "motion",
      "Reach " + days[to] + " on time after the tap at " + at + " ms",
      10 + 100 * to,
      () => {
        const { next, end } = sample();
        if (next.duration !== 800)
          throw Error(
            "The slide should take 800 ms. It reports " + next.duration + " ms",
          );
        if (next.start !== at)
          throw Error("Begin the new slide at the second tap, " + at + " ms");
        return end;
      },
    );
  }
  let show, journey, reason;
  try {
    show = sorted(0, 1, true);
    journey = testCounter(show, rule);
  } catch (error) {
    reason = "Cannot check the booking yet. " + error.message;
  }
  const state = (i) =>
    reason ||
    [show.id, journey[i].label, journey[i].tickets.join("/")].join(" · ");
  check(
    "together",
    "Friday at 9 pm after sorting and booking once",
    "F2 · 1 seat left · C3",
    () => state(1),
  );
  check("together", "Both friends have tickets", "F2 · Sold out · C3/C4", () =>
    state(2),
  );
  check(
    "together",
    "Can a third person book?",
    "No",
    () => reason || (journey[2].enabled ? "Yes" : "No"),
  );
  check(
    "together",
    "A third attempt has no effect",
    "F2 · Sold out · C3/C4",
    () => state(3),
  );
  return rows;
}
