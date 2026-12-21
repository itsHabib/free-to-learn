async function copyFrom(field, message) {
  const value = field.value.trim();
  if (!value) {
    message.textContent = "Finish a route first or paste a ride code.";
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    message.textContent = "Copied.";
  } catch {
    field.focus();
    field.select();
    message.textContent = "Use your keyboard to copy the selection.";
  }
}

// A ride code describes inputs, never a result. Replay calculates the
// score with the rules running in this copy. Its last part catches typos.
const Ride = (() => {
  function encode(track, taps) {
    const body = [
      "MAIL1",
      String(track + 1),
      ...taps.map((t) => t.toString(36).toUpperCase()),
    ].join("-");
    let mark = 1;
    for (const ch of body) mark = (mark * 37 + ch.charCodeAt(0)) % 997;
    return body + "-" + String(mark).padStart(3, "0");
  }
  function read(input) {
    const text = input.trim().toUpperCase();
    const parts = text.split("-"),
      number = Number(parts[1]) - 1;
    const taps = parts.slice(2, -1).map((t) => parseInt(t, 36));
    if (
      !Rail.routes[number] ||
      taps.length > 100 ||
      !taps.every(
        (t, i) =>
          Number.isInteger(t) &&
          t >= 0 &&
          t < Rail.routes[number].end &&
          (!i || t > taps[i - 1]),
      ) ||
      encode(number, taps) !== text
    )
      return null;
    return { number, taps };
  }
  return { encode, read };
})();

(async () => {
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const student = document.documentElement.hasAttribute("data-project");
  const intro = $("intro").textContent;
  const sound = bells($("audio"));
  const ms = (n) => n.toLocaleString("en-US") + " ms";
  const text = (id, value) => {
    if ($(id).textContent !== value) $(id).textContent = value;
  };
  const el = (tag, label) => {
    const node = document.createElement(tag);
    node.textContent = label;
    return node;
  };
  const rules = () => (student ? undefined : Trial[$("method").value]);
  const modeButtons = [...document.querySelectorAll("[data-mode]")];
  let mode = "review",
    state = "ready",
    time = 0,
    replaying = false;
  let tape,
    scene,
    review,
    clock,
    baseTime,
    anim,
    saved = "";
  let taps = [];
  const isReview = () => mode === "review";
  const manual = () => !isReview() && +$("speed").value === 0;
  const pace = () => (isReview() ? 0.6 : +$("speed").value);
  const anchor = () =>
    document.querySelector(".machine").scrollIntoView({ block: "nearest" });

  function summarize(at) {
    const f = Rail.view(tape, at);
    const count = tape.track.mail.length;
    const where = f.phase === null ? "on the roof" : "in the air";
    const pending =
      f.latest && f.latest.after > at
        ? " Next score check at " + ms(f.latest.after) + "."
        : "";
    return (
      ms(at) +
      ". Pip is " +
      where +
      ". " +
      f.catches +
      " of " +
      count +
      " letters touched. Score " +
      f.points +
      "." +
      pending
    );
  }
  function guide() {
    if (state === "ready") return "Get ready";
    if (state === "done") return "End of route";
    if (state === "paused") return "Paused";
    const next = tape.mail.find((m) => m.at > time);
    if (!next) return "Last stop";
    if (replaying) return "Replay";
    if (!$("signals").checked) return "Read the letters";
    if (!next.high) return "Stay low";
    if (next.touch) return "On course";
    // Signal the interval when a press now would collect this letter.
    const launch = (student ? queueJump : keepTap)(time, tape.readyAt);
    const height = launch ? Rail.height(next.at - launch.takeoffAt) : 0;
    if (launch && height >= Rail.peak - Rail.reach) return "Jump ↑";
    return next.at - time < 210 ? "Look ahead" : "Get ready";
  }
  function paint() {
    const frame = Rail.view(tape, time);
    const moving = time > 0 && time < tape.track.end;
    scene?.draw(tape, time, frame, moving, reduced.matches);
    text("points", frame.points + " / " + tape.mail.length);
    const count = taps.reduce((n, t) => n + (t <= time), 0);
    text(
      "status",
      isReview() ? count + (count === 1 ? " tap" : " taps") : ms(time),
    );
    $("field").setAttribute("aria-label", summarize(time));
    if (isReview()) {
      $("slider").value = time;
      text("read", ms(time));
      $("slider").setAttribute("aria-valuetext", summarize(time));
    }
    const sign = $("signal");
    const event =
      frame.latest && time - frame.latest.at < 190 ? frame.latest : null;
    if (isReview()) {
      const lastTap = taps.filter((t) => t <= time).at(-1);
      sign.hidden = !event && !(lastTap !== undefined && time - lastTap < 170);
      const press = tape.ignored.includes(lastTap)
        ? "Dropped tap"
        : tape.jumps.some((j) => j.pressedAt === lastTap && j.takeoffAt > time)
          ? "Tap saved"
          : "Tap";
      text("signal", event ? (event.touch ? "✦ Touch" : "Miss") : press);
      sign.dataset.hot = String(!!event?.touch);
    } else {
      sign.hidden = false;
      const call = guide();
      text("signal", call);
      sign.dataset.hot = String(call === "Jump ↑");
      text(
        "play-cue",
        manual()
          ? ms(time) + " · " + call + ". " + frame.points + " points."
          : call,
      );
    }
  }

  function controls() {
    const active = state === "moving",
      done = state === "done";
    text(
      "watch",
      active
        ? "Pause"
        : done
          ? "Replay taps"
          : time > 0
            ? "Continue"
            : "Watch two taps",
    );
    $("watch").disabled = !scene;
    $("signals").disabled = active;
    text(
      "go",
      active
        ? "Pause"
        : state === "paused"
          ? "Resume"
          : done
            ? "New run"
            : "Start",
    );
    $("go").disabled = !scene;
    $("jump").disabled = !active || replaying;
    $("forward").hidden = !manual();
    $("forward").disabled = !active;
    $("speed").disabled = active;
    $("track").disabled = active;
  }
  function tick(to) {
    const prev = time;
    time = Math.min(tape.track.end, Math.round(to));
    for (const j of tape.jumps)
      if (j.takeoffAt > prev && j.takeoffAt <= time) sound.jump();
    tape.mail.forEach((m, n) => {
      if (m.at > prev && m.at <= time) {
        if (m.touch) sound.stamp(n);
        else sound.miss();
      }
    });
    if (time >= tape.track.end) {
      stop();
      state = "done";
      controls();
      if (isReview()) text("speech", summarize(time));
      else result();
    }
    paint();
  }
  const now = () => baseTime + (performance.now() - clock) * pace();
  function loop() {
    tick(now());
    if (state === "moving") anim = requestAnimationFrame(loop);
  }
  function stop() {
    cancelAnimationFrame(anim);
    state = "paused";
  }
  function pause() {
    stop();
    controls();
    paint();
    text("speech", summarize(time));
  }
  function play() {
    stop();
    state = "moving";
    baseTime = time;
    clock = performance.now();
    text("speech", "");
    controls();
    paint();
    if (!manual()) anim = requestAnimationFrame(loop);
  }
  function show(at) {
    stop();
    time = at;
    state = at >= tape.track.end ? "done" : at ? "paused" : "ready";
    controls();
    paint();
    text("speech", time ? summarize(time) : "");
  }
  $("watch").onclick = () => {
    if (state === "moving") return pause();
    if (state === "done") time = 0;
    play();
  };
  $("slider").oninput = () => show(+$("slider").value);
  $("first").onclick = () => show(tape.mail[0].at);
  $("second").onclick = () => show(tape.mail[1].at);
  $("end").onclick = () => show(tape.track.end);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "moving") pause();
  });

  // Review the fixed input sequence without waiting for a perfect human tap.
  function facts() {
    const second = taps[1],
      early = 1800 - second;
    const age =
      early === 0
        ? "on landing"
        : ms(Math.abs(early)) + (early > 0 ? " early" : " late");
    text("time-of-tap", ms(second) + " · " + age);
    $("early").setAttribute("aria-valuetext", $("time-of-tap").textContent);
    const cards = $("facts");
    cards.replaceChildren();
    for (const [i, m] of tape.mail.entries()) {
      const cell = el("article", "");
      const lift = tape.jumps.find((j) => j.pressedAt === taps[i]);
      cell.append(
        el("h3", "Letter " + (i + 1) + " · " + ms(m.at)),
        el(
          "p",
          "Tap " +
            ms(taps[i]) +
            (lift ? " → launch " + ms(lift.takeoffAt) : " → no jump"),
        ),
        el(
          "p",
          "Counter checks at " + ms(m.before) + " and " + ms(m.after) + ".",
        ),
        el(
          "strong",
          (m.touch ? "Touched" : "Missed") +
            " · " +
            (m.point ? "one point" : "no point"),
        ),
      );
      if (!m.checked) cell.append(el("p", "The counter skipped this arrival."));
      else
        cell.append(
          el(
            "p",
            "The bag rose " +
              m.bag.toFixed(1) +
              " units. The counter calculated " +
              m.readout.toFixed(1) +
              ".",
          ),
        );
      cell.classList.toggle("bad", m.touch !== m.point);
      cards.append(cell);
    }
  }
  function tests() {
    const target = $("checks");
    const names = {
      controls: "Controls",
      letters: "Letters",
      together: "Together",
    };
    const results = reviewMail(rules());
    const total = results.filter((r) => r.pass).length;
    const label = student
      ? "Your files"
      : $("method").selectedOptions[0].textContent;
    text(
      "case-label",
      label + " · " + total + " of " + results.length + " checks passed.",
    );
    const keys = new Set(
      [...target.querySelectorAll("details[open]")].map((d) => d.dataset.team),
    );
    target.replaceChildren();
    for (const [id, name] of Object.entries(names)) {
      const group = results.filter((x) => x.team === id);
      const checks = el("details", "");
      checks.dataset.team = id;
      checks.open = keys.has(id);
      const passed = group.filter((g) => g.pass).length;
      checks.append(
        el("summary", name + " · " + passed + " of " + group.length),
      );
      for (const item of group) {
        const card = el("p", "");
        card.className = item.pass ? "ok" : "bad";
        card.append(
          el("b", (item.pass ? "Pass · " : "Retry · ") + item.name),
          el("span", "Expected " + item.want + ". Got " + item.actual + "."),
        );
        checks.append(card);
      }
      target.append(checks);
    }
  }

  function use(version, tap, at = 0, resetRate = true) {
    if (!student) $("method").value = version;
    $("early").value = tap;
    if (resetRate) $("rate").value = "40";
    taps = [1080, tap];
    tape = Rail.run(Rail.lesson, taps, rules(), +$("rate").value);
    text(
      "running-version",
      student
        ? "Your practice files"
        : $("method").selectedOptions[0].textContent,
    );
    facts();
    tests();
    review?.custom();
    show(at);
    if (student) text("preview-result", summarize(tape.track.end));
  }
  const change = () => use($("method")?.value, +$("early").value, 2160, false);
  if (!student) $("method").onchange = change;
  $("early").oninput = change;
  $("rate").onchange = change;
  for (const [id, tap] of [
    ["boundary", 1620],
    ["beyond", 1619],
    ["reset", 1640],
  ]) {
    $(id).onclick = () => use($("method")?.value, tap, 2160, false);
  }
  $("test").onclick = () => {
    show(0);
    $("watch").focus();
    anchor();
    play();
  };
  $("back").onclick = () => {
    (isReview() ? $("watch") : $("go")).focus();
    anchor();
  };
  // Play: the pace changes how fast the clock advances. The jump length,
  // allowed lead and event times are the same in every mode.
  const route = () => Rail.routes[+$("track").value];
  const newTape = () =>
    Rail.run(route(), taps, student ? undefined : Trial.joined);
  function configure() {
    stop();
    replaying = false;
    taps = [];
    time = 0;
    tape = newTape();
    state = "ready";
    text("tip", route().tip);
    text(
      "pace",
      manual()
        ? "Press Start. Choose +90 ms for one step or use Jump or ↑ to jump and step. Space activates the focused button."
        : "Pick a pace before you start. Pause to change it.",
    );
    text("outcome", "");
    text("speech", "");
    controls();
    paint();
  }
  function startGame(replay = false) {
    if (!replay) taps = [];
    replaying = replay;
    time = 0;
    tape = newTape();
    text(
      "outcome",
      replay ? "Playing a saved ride. Your controls are off." : "",
    );
    play();
    (replay ? (manual() ? $("forward") : $("go")) : $("jump")).focus({
      preventScroll: true,
    });
    anchor();
  }
  function jump() {
    if (replaying || state !== "moving" || isReview()) return;
    if (!manual()) tick(now());
    if (state !== "moving" || taps.at(-1) === time) return;
    if (taps.length >= 100) {
      text(
        "speech",
        "This run holds 100 taps. Finish or restart for a fresh run.",
      );
      return;
    }
    taps.push(time);
    tape = newTape();
    if (tape.jumps.at(-1)?.takeoffAt === time) sound.jump();
    if (manual()) tick(time + 90);
    else paint();
  }

  function result() {
    const end = Rail.view(tape, time),
      count = tape.mail.length;
    if (!replaying) {
      saved = Ride.encode(+$("track").value, taps);
      $("ride").value = saved;
      $("replay").disabled = $("keep").disabled = false;
      text("keep-info", "This code holds your last run.");
    }
    const miss = tape.mail.find((m) => !m.touch);
    const title =
      end.points === count
        ? "All " + count + " letters delivered!"
        : end.points + " of " + count + " delivered.";
    let coach = replaying
      ? "Start your own run to try this route."
      : "Can a friend match it? Copy your code below.";
    const issue = tape.mail.find((m) => m.touch !== m.point);
    if (issue && !issue.checked)
      coach =
        "At " +
        ms(issue.at) +
        " the bag touched a letter between checks. Read post.js. Did it look between " +
        ms(issue.before) +
        " and " +
        ms(issue.after) +
        "?";
    else if (issue)
      coach =
        "At " +
        ms(issue.at) +
        " the bag and the counter use different heights. Check which jump time bridge.js sends.";
    else if (miss)
      coach =
        "First miss at " +
        ms(miss.at) +
        ". " +
        (miss.high
          ? "Aim to jump near " + ms(miss.at - 360) + "."
          : "Stay low until this one passes.");
    text("outcome", title + " " + coach);
    text("speech", summarize(time));
  }
  $("jump").onpointerdown = (e) => {
    if (e.isPrimary && e.button === 0) jump();
  };
  $("jump").onclick = (e) => {
    if (!e.detail) jump();
  };
  $("console").onkeydown = (e) => {
    if (
      isReview() ||
      state !== "moving" ||
      replaying ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey
    )
      return;
    if (
      e.code === "ArrowUp" ||
      (e.code === "Space" && e.target === $("jump"))
    ) {
      e.preventDefault();
      if (!e.repeat) jump();
    }
  };
  $("forward").onclick = () => {
    if (state === "moving" && manual()) tick(time + 90);
  };
  $("go").onclick = () => {
    if (state === "moving") pause();
    else if (state === "paused") {
      play();
      if (!replaying) $("jump").focus({ preventScroll: true });
    } else startGame();
  };
  $("again").onclick = () => startGame();
  for (const [i, track] of Rail.routes.entries())
    $("track").add(new Option(track.name, i));
  $("track").onchange = configure;
  $("signals").onchange = paint;
  $("speed").onchange = () => {
    if (state === "paused") {
      text(
        "pace",
        manual() ? "Resume to step by 90 ms." : "Resume at the new pace.",
      );
      controls();
      paint();
    } else if (state === "ready") configure();
  };
  if (reduced.matches) $("speed").value = "0";
  $("keep").onclick = () => copyFrom($("ride"), $("keep-info"));
  function load(code) {
    const ticket = Ride.read(code);
    if (!ticket) {
      text(
        "load-info",
        "Check the full MAIL1 code, including the last three digits.",
      );
      return;
    }
    $("track").value = ticket.number;
    configure();
    taps = ticket.taps;
    text(
      "load-info",
      "Loaded " + route().name + " with " + taps.length + " taps.",
    );
    startGame(true);
  }

  $("replay").onclick = () => load(saved);
  $("load").onclick = () => load($("guest").value);
  function switchTo(next) {
    if (next === mode) return;
    mode = next;
    const watching = isReview();
    for (const b of modeButtons)
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    for (const id of [
      "review",
      "review-controls",
      "desk",
      "case",
      "boundary-test",
      "reviews",
      "report",
    ]) {
      if ($(id)) $(id).hidden = !watching;
    }
    for (const id of ["race", "play-controls", "take"]) $(id).hidden = watching;
    text(
      "intro",
      watching
        ? intro
        : student
          ? "Play your current files. Watch the bag and compare it with the points."
          : "Play the repaired game. Time your jumps, then send a friend the same ride.",
    );
    if (watching) use($("method")?.value, +$("early").value, 0, false);
    else configure();
  }
  modeButtons.forEach((b) => (b.onclick = () => switchTo(b.dataset.mode)));
  if (student) use(null, 1640);
  else {
    review = startReview(use);
    review.begin();
  }
  // The drawing can fail independently of the clock or text evidence.
  try {
    scene = await NightTrain.mount($("field"));
    new ResizeObserver(() => {
      scene.resize();
      paint();
    }).observe($("field"));
    reduced.addEventListener("change", () => {
      if (reduced.matches && state === "moving") pause();
      else paint();
    });
  } catch (e) {
    $("fault").hidden = false;
    text(
      "fault",
      "The train could not load. Extract the full folder, keep the pictures beside the page and reopen it. The timing desk and checks below still work.",
    );
    console.warn("Train pictures unavailable", e);
  }
  controls();
  paint();
})();
