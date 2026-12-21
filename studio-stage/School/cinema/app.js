function startCinema() {
  const $ = (id) => document.getElementById(id);
  // Keep the checks visible when a learner renamed a required function
  // or made a syntax mistake in an edited file.
  const missing = (file) => () => {
    throw Error("Check the function and spelling in " + file);
  };
  const original = {
    book: typeof book === "function" ? book : missing("ledger.js"),
    label: typeof label === "function" ? label : missing("poster.js"),
    afterSort:
      typeof afterSort === "function" ? afterSort : missing("selection.js"),
    retarget: typeof retarget === "function" ? retarget : missing("motion.js"),
  };
  let rule = original,
    byTime = false,
    day = 0,
    id = "F2",
    rows = listShows(day, byTime);
  let receipts = [];
  const show = () => rows.find((s) => s.id === id);
  const buttons = (el) => [...$(el).querySelectorAll("button")];
  const press = (el, i) =>
    buttons(el).forEach((b, n) =>
      b.setAttribute("aria-pressed", String(n === i)),
    );
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let anim = 0,
    move = { from: 10, to: 10, start: 0, duration: slideTime };
  function paint() {
    const t = performance.now();
    const at = position(move, t);
    $("stripe").style.transform = "translateX(" + (at / 80) * 100 + "%)";
    if (t < move.start + move.duration) anim = requestAnimationFrame(paint);
  }
  function point(day, instant = false) {
    cancelAnimationFrame(anim);
    const goal = tabLeft(day);
    if (instant || reduce.matches) {
      move = { from: goal, to: goal, start: -slideTime, duration: slideTime };
    } else {
      move = rule.retarget(move, performance.now(), goal);
    }
    paint();
  }
  reduce.addEventListener("change", () => point(day, true));
  const tick =
    '<span class="choice" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="m5 14 6 6 12-13" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span>';
  $("films").innerHTML = films
    .map(
      (f) =>
        `<button type="button" aria-label="Choose ${f.title}, ${f.genre}, ${f.duration} minutes"><img src="${f.poster}.svg" alt="${f.title}" width="420" height="600">${tick}<span class="film-note">${f.genre}<i> · </i><span>${f.duration} min</span></span></button>`,
    )
    .join("");
  function times() {
    $("times").replaceChildren(
      ...rows.map((s) => {
        const b = document.createElement("button"),
          f = films[s.film];
        b.type = "button";
        b.dataset.show = s.id;
        b.innerHTML = `<span><b>${s.time}</b><i>${s.id}</i></span><small>${f.title}</small>`;
        b.setAttribute(
          "aria-label",
          days[day] + ", " + s.time + ", " + f.title + ", " + s.id,
        );
        b.onclick = () => pick(s);
        return b;
      }),
    );
  }
  const place = (s) =>
    films[s.film].title +
    ", " +
    days[s.day] +
    " at " +
    s.time +
    " (" +
    s.id +
    ")";
  function pick(s, note) {
    id = s.id;
    const state = inventory(s, receipts);
    $("change").textContent = note ?? place(s) + " · " + rule.label(state.left);
    press("times", rows.indexOf(s));
    press("films", s.film);
    press("sort", Number(byTime));
    press("days", day);
    $("name").textContent = films[s.film].title;
    $("show-id").textContent = s.id;
    $("date").textContent =
      days[s.day] + " · " + s.time + " · " + films[s.film].duration + " min";
    room(s);
  }
  function room(s, event = "") {
    const { left, tickets, free, lost, orders } = inventory(s, receipts);
    const seats = $("seats");
    seats.replaceChildren();
    for (const letter of "ABC") {
      for (let n = 1; n <= 6; n++) {
        const code = letter + n,
          seat = document.createElement("i");
        const type = free.includes(code)
          ? "free"
          : tickets.includes(code)
            ? "yours"
            : lost.includes(code)
              ? "lost"
              : "taken";
        seat.className = "seat " + type;
        seat.setAttribute("aria-hidden", "true");
        seat.title = code + " · " + (type === "lost" ? "missing" : type);
        seat.textContent = type === "yours" ? "✓" : type === "lost" ? "×" : "";
        seats.append(seat);
      }
    }
    const desc = (list) => (list.length ? list.join(", ") : "none");
    seats.setAttribute(
      "aria-label",
      "Free seats: " +
        desc(free) +
        ". Your tickets: " +
        desc(tickets) +
        ". Missing seats: " +
        desc(lost) +
        ". All others taken.",
    );
    $("missing").hidden = !lost.length;
    $("sign").textContent = rule.label(left);
    $("book").disabled = left === 0;
    $("book").querySelector("span").textContent = left
      ? "Book a seat"
      : "Booking closed";
    $("undo").disabled = !tickets.length;
    let message = left
      ? "Each click should save one seat."
      : "This show started full. Choose another time.";
    if (tickets.length) {
      message = "Yours · " + tickets.join(", ") + ". ";
      if (lost.length)
        message +=
          lost.length === 1
            ? "One seat went missing."
            : lost.length + " seats went missing.";
      else if (!left)
        message +=
          s.capacity === 2 ? "Both friends have tickets." : "The room is full.";
      else message += "The next free seat is " + free[0] + ".";
    }
    $("booking").textContent = event + message;
    $("trace").hidden = !tickets.length;
    $("trace").textContent = lost.length
      ? "Trace the mistake ↓"
      : "Check the result ↓";
    $("downloads").replaceChildren(
      ...orders.map((r) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = "Save ticket " + r.seat + " ↓";
        b.onclick = () => ticketFile(s, r);
        return b;
      }),
    );
  }
  buttons("days").forEach(
    (b, n) =>
      (b.onclick = () => {
        if (day === n) return;
        const slot = Number(id.slice(1)) - 1;
        day = n;
        point(day);
        rows = listShows(day, byTime);
        times();
        pick(listShows(day, false)[slot]);
      }),
  );
  buttons("films").forEach(
    (b, n) =>
      (b.onclick = () =>
        pick(show().film === n ? show() : rows.find((s) => s.film === n))),
  );
  buttons("sort").forEach(
    (b, n) =>
      (b.onclick = () => {
        if (byTime === Boolean(n)) return;
        const before = show();
        let next;
        try {
          next = reorder(rows, id, Boolean(n), rule.afterSort);
          if (!next.rows.some((s) => s.id === next.id))
            throw Error("Return the screening ID, such as " + before.id + ".");
        } catch (error) {
          $("change").textContent = "Check selection.js. " + error.message;
          return;
        }
        byTime = Boolean(n);
        rows = next.rows;
        id = next.id;
        times();
        pick(
          show(),
          before.id === id
            ? "Same screening · " + place(before)
            : "The choice moved from " +
                before.id +
                " at " +
                before.time +
                " to " +
                id +
                " at " +
                show().time +
                ".",
        );
      }),
  );
  $("book").onclick = () => {
    const s = show(),
      left = inventory(s, receipts).left;
    const ticket = sale(s, left, rule.book);
    if (!ticket) return;
    receipts.push(ticket);
    $("change").textContent = "";
    room(s);
    if ($("book").disabled) $("trace").focus({ preventScroll: true });
  };
  $("undo").onclick = () => {
    const s = show();
    const last = inventory(s, receipts).orders.at(-1);
    if (!last) return;
    receipts.splice(receipts.indexOf(last), 1);
    $("change").textContent = "";
    room(s, "Returned " + last.seat + ". ");
    $("book").focus({ preventScroll: true });
  };
  function report() {
    const results = reviewCinema(rule);
    const groups = {
      count: "Seat count",
      sign: "Ticket sign",
      selection: "Selection",
      motion: "Day indicator",
      together: "Full booking",
    };
    const passed = results.filter((r) => r.pass).length;
    const checks = $("checks");
    const open = Array.from(checks.querySelectorAll("details[open]")).map(
      (d) => d.dataset.group,
    );
    checks.replaceChildren();
    for (const [group, title] of Object.entries(groups)) {
      const list = results.filter((r) => r.owner === group);
      const ok = list.filter((r) => r.pass).length;
      const details = document.createElement("details");
      details.dataset.group = group;
      details.open = open.includes(group);
      const summary = document.createElement("summary");
      summary.textContent =
        title + " · " + ok + " of " + list.length + " passed";
      details.className = ok === list.length ? "all" : "";
      details.append(summary);
      for (const item of list) {
        const row = document.createElement("div"),
          badge = document.createElement("strong"),
          sample = document.createElement("span");
        badge.textContent = item.pass ? "Pass" : "Try again";
        sample.textContent = item.trial;
        const facts = document.createElement("small");
        facts.textContent =
          (item.pass
            ? "Observed " + item.actual
            : "Expected " + item.want + ". Got " + item.actual) + ".";
        sample.append(facts);
        row.append(badge, sample);
        row.className = item.pass ? "good" : "bad";
        details.append(row);
      }
      checks.append(details);
    }
    const score = passed + " of " + results.length + " checks passed";
    $("check-count").textContent = score;
    return score;
  }
  function reset() {
    receipts = [];
    day = 0;
    byTime = false;
    rows = listShows(0, false);
    point(0, true);
    times();
    pick(rows[1], "");
  }
  report();
  point(day, true);
  times();
  pick(show(), "");
  if (typeof startLab === "function")
    startLab(
      original,
      (rules, label) => {
        rule = rules;
        $("version").textContent = label;
        reset();
        return report();
      },
      (part) => {
        reset();
        if (part === 1) buttons("sort")[1].click();
        if (part === 2) buttons("days")[1].click();
        const where = part === 0 ? "book" : part === 1 ? "times" : "days";
        const el = $(where);
        (part === 0 ? el : el.querySelector("button[aria-pressed=true]")).focus(
          { preventScroll: true },
        );
        el.scrollIntoView({ block: "center" });
      },
    );
}
window.addEventListener("error", (event) => {
  const error = document.getElementById("error");
  error.hidden = false;
  error.textContent =
    "This copy hit a problem. " +
    event.message +
    " Compare your last edit with a fresh starter, save and reload.";
});
startCinema();
