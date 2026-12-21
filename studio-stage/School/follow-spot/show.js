(() => {
  const $ = (id) => document.getElementById(id);
  const desk = $("lesson-panel");
  const setScene = lightDesk();
  const implementations = { old: cue, ...Takes, shared: sharedCue };
  const labels = {
    old: "Original",
    A: "A",
    B: "B",
    C: "B revised",
    shared: "Shared rule",
  };
  let step = 1,
    who = "old",
    which = "opening";
  const options = (keys, group, text, picked) =>
    keys
      .map(
        (k) =>
          `<button data-${group}="${k}" aria-pressed="${picked === k}">${text[k]}</button>`,
      )
      .join("");
  const choices = (items) =>
    `<label class="help"><input id="helped" type="checkbox"><span id="help-label">I used help on this try</span></label>
    <div class="answers" role="group" aria-labelledby="decision">${items.map((s, i) => `<button data-answer="${i}">${s}</button>`).join("")}</div><div id="feedback" role="status"></div>`;
  const badge = (k) => `<span class="flag">Your call · 0${k}</span>`;
  const boards = {
    opening: "Opening",
    reverse: "Reverse",
    late: "Late cue",
    double: "Third cue",
    encore: "Soft start",
  };
  const controls = (people, scenes) => `<div class="controls">
      <h3>Which rule runs the light?</h3>
      <div class="choices" role="group" aria-label="Run a rule">${options(people, "rule", labels, who)}</div>
      ${
        scenes.length > 1
          ? `<h3>Which rehearsal?</h3>
        <div class="choices" role="group" aria-label="Run a rehearsal">${options(scenes, "scene", boards, which)}</div>`
          : ""
      }
      <div class="log" id="results" role="status"></div>
      <button class="cross" id="see-stage">See this cue on stage ↑</button></div>`;

  function panel() {
    if (step === 1)
      return `${badge(1)}
      <h2 tabindex="-1" id="title">The solo changed.</h2>
      <p>The light takes one second to travel from Drums at <b>20%</b> to Guitar at <b>80%</b>. It moves at a steady speed.</p>
      <p>After <b>300 milliseconds</b>, three tenths of a second, the keyboard player gets the solo. The new cue tells the spotlight to go to <b>Keys at 50%</b>.</p>
      <h3 id="decision">Where should the new move start?</h3>
      ${choices(["At 50% · the new destination", "At 38% · the light’s current spot", "At 80% · where it was going"])}
      <details data-help="1"><summary>Hint · Show the arithmetic</summary><p>The full move covers 80 − 20 = 60 points. Three tenths of 60 is 18. Add that to 20.</p></details>`;
    if (step === 2)
      return `${badge(2)}
      <h2 tabindex="-1" id="title">Try the two proposals.</h2>
      <p>Two AI helpers got the same working example of a radio needle changing direction. Each wrote a new rule for our spotlight. Try A and B with the same cue.</p>
      <p>A complete cue gives four numbers. We want a start (<code>left</code>) of 38, a destination (<code>right</code>) of 50, a start time of 300 ms and a duration of 1,000 ms. The names stay the same when the light moves left.</p>
      <details><summary>Read one line of code</summary><p>The current trip, called <code>leg</code>, has start 20, end 80, start time 0 and duration 1,000. <code>leg.left</code> reads that first number. The new destination is just the number 50. It has no <code>right</code> field.</p><p><code>const</code> gives a value a name and <code>return</code> sends the new trip to the stage. The first request asked for a standalone rule. We change that request later.</p></details>
      ${controls(["old", "A", "B"], ["opening"])}
      <h3 id="decision">Who earned another test?</h3>
      ${choices(["A · it starts closer to the drums", "Neither · the original gets to Keys", "B · no jump and a complete cue"])}`;
    if (step === 3)
      return `${badge(3)}
      <h2 tabindex="-1" id="title">Try the other direction.</h2>
      <p>B starts at 38% in the opening. For the next song Guitar starts at 80% and the light moves toward Drums at 20%. The cue for Keys still comes after 300 ms.</p>
      ${controls(["old", "B"], ["opening", "reverse", "late"])}
      <div id="return-to-review" hidden><p>That was a comparison. Check the move that failed before writing your review.</p><button class="primary" id="review-cue">Return to B · Reverse</button></div>
      <div id="review-panel">
      <h3 id="decision">What should go back to B about the reverse move?</h3>
      ${choices(["Start at 62%. You returned 80%. Keep the share of time used between 0 and 1.", "Start at 38% as in the opening.", "Slow the entire show down."])}
      <details id="worked" data-help="3" hidden><summary>After your first try · Why check the time?</summary><p>After three tenths of this move the light has traveled 18 points to the left. B treats the start as the smallest possible position. In reverse, 62 is less than 80, so B pushes it back to 80. The fraction of time still runs forward from 0 to 1. A late cue at 1,200 ms gives 1.2, so stop at 1. The beam waits at its destination.</p></details></div>`;

    return `${badge(4)}
      <h2 tabindex="-1" id="title">Would you take the change?</h2>
      <p>We asked B to fix the reverse move and call <code>position()</code> from the radio example. Read B’s revised code. Try a third cue, back to Guitar just 250 ms into the move to Keys.</p>
      <p>Look for <code>position(move, now)</code>. This line asks the radio rule for the spot at a given time. A name like <code>visiblePosition</code> just stores a number. Compare the two versions under <b>Soft start</b> to see why the difference matters.</p>
      ${controls(["C", "shared"], ["opening", "reverse", "late", "double", "encore"])}
      <details id="inspect" open><summary id="source-label">Read the rule</summary><pre id="source"></pre><p id="annotation"></p></details>
      <h3 id="decision">Does B’s revision meet both requests?</h3>
      ${choices(["Yes. The light moves correctly.", "No. It also has to call the shared helper.", "No. It should still start the third move at 62%."])}`;
  }
  const next = [
    "",
    "Run the original and both proposals",
    "Try a different song",
    "Review the revision",
  ];
  const fmt = (x) => Number(x.toFixed(2));
  function redraw() {
    for (const key of ["rule", "scene"])
      for (const b of desk.querySelectorAll("[data-" + key + "]"))
        b.setAttribute(
          "aria-pressed",
          String(b.dataset[key] === (key === "rule" ? who : which)),
        );
    // The encore swaps the movement rule under both proposals. Leave the
    // recorded functions and the original radio example untouched.
    const encore = which === "encore";
    const scene = encore
      ? { name: "Soft start", from: 20, to: 80, events: [[500, 50]] }
      : which;
    const rule =
      encore && who === "shared" ? useRadio(softStart) : implementations[who];
    const run = setScene(
      scene,
      rule,
      step === 1,
      encore ? softStart : position,
    );
    $("return-to-choices").hidden = step === 1;
    if (step === 1) return;
    if (step === 3) {
      const reviewing = who === "B" && which === "reverse";
      $("return-to-review").hidden = reviewing;
      $("review-panel").hidden = !reviewing;
    }
    const r = run.last;
    const actual = r.ok ? fmt(r.next.left) + "%" : "No move";
    const matched = r.ok && r.matches && r.gap < 0.00001;
    const verdict = !r.ok
      ? "Missing destination"
      : !r.matches
        ? "Wrong cue"
        : matched
          ? "No jump"
          : "Jump of " + fmt(r.gap) + " points";
    const hint = encore
      ? "For tomorrow’s show the shared rule changes. Starting at Drums, the beam now covers just a quarter of the trip in half the time. Keys calls at 500 ms. Expect 20 + 60 ÷ 4 = 35%. Try both rules."
      : which === "late"
        ? "The first trip ends at 1,000 ms. Wait 200 ms, then call Keys."
        : which === "double"
          ? "Start at Guitar and aim for Drums. Cue Keys at 300 ms. Cue Guitar again at 550 ms."
          : which === "reverse"
            ? "Guitar to Drums. Request Keys at 300 ms."
            : "Drums to Guitar. Request Keys at 300 ms.";
    $("results").innerHTML = `<p>${hint}</p><div class="trace">
      <span>Just before<b>${fmt(r.visible)}%</b></span><span>New start<b>${actual}</b></span>
      <span class="${matched ? "ok" : "warning"}">${verdict}</span></div>
      ${r.ok ? `<p>To ${fmt(r.next.right)}% · Start ${r.next.begin} ms · Duration ${r.next.span} ms</p>` : ""}`;
    if (step === 4) {
      $("source-label").textContent = labels[who] + " · see the code";
      $("source").textContent = rule.toString();
      $("annotation").textContent =
        who === "C"
          ? "B divides time used by the length of the move. Math.min caps the result at 1 and Math.max keeps it at least 0. Look at what B multiplies the distance by."
          : "The editor matches the field names and uses the number returned by position(move, now). When the team changes how the light moves, this line keeps using the current rule.";
    }
  }

  const feedback = {
    1: [
      "50% is the destination. Starting there would skip the remaining 12 points.",
      "The light has covered 18 of the 60 points. Keep it at 38% when the second cue arrives, then move to 50%.",
      "80% is the first destination. Starting there would jump 42 points to the right before coming back.",
    ],
    2: [
      "A tries to read a field named right from the number 50. The player has no destination. Ask A to show the four returned values.",
      "The original does reach Keys. Compare the picture just before the request with the one at the cue. The missed part of the trip is the defect.",
      "B starts at 38% and reaches 50%. A leaves the destination blank. This one performance tells you B deserves a harder case.",
    ],
    3: [
      "80 − 18 = 62. A time fraction between 0 and 1 works in either direction. We gave B this exact failing test and asked B to use the radio’s position function.",
      "The starting point changed. The light traveled the same distance to the left this time. Subtract 18 from 80.",
      "Changing the tempo hides the original case. Hold the timing fixed so the next attempt can be checked on the same evidence.",
    ],
    4: [
      "B passes the original seven tests. The team also asked for a calculation it could change in one place. Look for a call to position().",
      "B fixed the motion and repeated the arithmetic inside the new rule. It missed our request to call position(). The editor’s Shared rule keeps that calculation in one place.",
      "The second trip starts at 62% and goes to 50%. A quarter of that 12-point trip takes the light to 59%. Check the separate request about the shared helper.",
    ],
  };
  function respond(i, saved = null) {
    const row =
      saved ||
      Reviews.save(step, i, i === [0, 1, 2, 0, 1][step], feedback[step][i]);
    if (!row) {
      $("feedback").textContent =
        "Could not add this response. Download your existing reviews before trying again.";
      return;
    }
    const pass = row.correct;
    if ($("worked")) $("worked").hidden = false;
    for (const button of desk.querySelectorAll("[data-answer]"))
      button.setAttribute("aria-pressed", String(+button.dataset.answer === i));
    const more =
      step === 4
        ? '<p>The project tests check seven movements. B’s revision and Shared rule both pass all seven. In Soft start, only Shared rule follows the new motion. B still expects a steady speed and jumps from 35% to 50%.</p><p><b>One last check</b> · Choose Shared rule and Third cue. At 550 ms the light should be at 59%. Try a new timing in your project.</p><button class="primary" id="take">Take the stage project ↓</button>'
        : `<button class="primary" id="next">${next[step]} →</button>`;
    $("feedback").innerHTML =
      `<p class="${pass ? "ok" : "warning"}"></p><p class="record"></p>${pass ? more : ""}`;
    $("feedback").firstElementChild.textContent =
      (pass ? "Correct. " : "Try again. ") + row.feedback;
    $("feedback").querySelector(".record").textContent = Reviews.describe(step);
  }

  function restoreCurrent() {
    const recorded = Reviews.history(step).at(-1);
    if (recorded) respond(recorded.chosen, recorded);
  }
  Reviews.allowRestore(restoreCurrent);
  function markHints(el) {
    for (const step of el.dataset.help.split(" "))
      Reviews.noteHelp(Number(step));
  }
  // A reload can interrupt the queued toggle event. Record pointer or keyboard
  // activation in this turn. Keep toggle for browser-initiated reveals too.
  document.addEventListener("click", (e) => {
    const hint = e.target.closest(
      "details[data-help] > summary",
    )?.parentElement;
    if (hint && !hint.open && !e.defaultPrevented) markHints(hint);
  });
  document.addEventListener(
    "toggle",
    (e) => {
      if (e.target.open && e.target.dataset.help) markHints(e.target);
    },
    true,
  );
  function open(n, initial = false) {
    step = n;
    who = ["", "old", "old", "B", "C"][n];
    which = ["", "opening", "opening", "reverse", "double"][n];
    document.querySelectorAll("[data-step]").forEach((b) => {
      if (+b.dataset.step === n) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    desk.innerHTML = panel();
    redraw();
    if (n > 1) Reviews.noteHelp(1);
    Reviews.showHelp();
    restoreCurrent();
    if (!initial) {
      const target = document.querySelector(".steps");
      target.scrollIntoView({ block: "start" });
      if ($("title").getBoundingClientRect().bottom <= innerHeight) {
        $("title").focus({ preventScroll: true });
      } else {
        document
          .querySelector('[data-step="' + n + '"]')
          .focus({ preventScroll: true });
      }
    }
  }
  $("return-to-choices").onclick = () => {
    const selected = desk.querySelector('[data-rule][aria-pressed="true"]');
    selected?.focus({ preventScroll: true });
    desk.querySelector(".controls")?.scrollIntoView({ block: "start" });
  };
  for (const b of document.querySelectorAll("[data-step]"))
    b.onclick = () => open(+b.dataset.step);
  desk.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { rule, scene, answer } = b.dataset;
    if (rule || scene) {
      if (rule) who = rule;
      if (scene) which = scene;
      redraw();
    } else if (b.id === "see-stage") {
      $("clock").focus({ preventScroll: true });
      const stage = document.querySelector(".stage");
      stage.scrollIntoView({ block: "start" });
      if ($("clock").getBoundingClientRect().bottom > innerHeight)
        $("clock").scrollIntoView({ block: "nearest" });
    } else if (b.id === "review-cue") {
      who = "B";
      which = "reverse";
      redraw();
      const selected = desk.querySelector('[data-scene="reverse"]');
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: "start" });
    } else if (answer !== undefined) {
      respond(+answer);
      if ($("feedback").getBoundingClientRect().bottom > innerHeight)
        $("feedback").scrollIntoView({ block: "nearest" });
    } else if (b.id === "next") open(step + 1);
    else if (b.id === "take") {
      $("job").open = true;
      $("kit").focus({ preventScroll: true });
      $("job").scrollIntoView();
    }
  };
  for (const k of ["A", "B", "C"])
    $("draft" + k).textContent = Takes[k].toString();
  $("shared").textContent = sharedCue.toString();
  $("request").textContent = Notes.request;
  $("review").textContent = Notes.review;
  $("brief").value = Notes.task;
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(Notes.task);
      $("copied").textContent = "Starter task copied.";
    } catch {
      $("brief").focus();
      $("brief").select();
      $("copied").textContent =
        "The task is selected. Use your keyboard to copy it.";
    }
  };
  $("kit").onclick = (e) => {
    e.preventDefault();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([Uint8Array.from(atob(Notes.zip), (c) => c.charCodeAt(0))], {
        type: "application/zip",
      }),
    );
    a.download = "follow-spot.zip";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  open(1, true);
  const link = () => {
    if (location.hash === "#job") {
      $("job").open = true;
      $("job").scrollIntoView();
    }
  };
  link();
  window.addEventListener("hashchange", link);
})();
