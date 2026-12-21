// These three calls always refer to the same test train. A learner can
// change the replay freely without answering against a different question.
function startReview(use) {
  const $ = (id) => document.getElementById(id);
  const questions = [
    {
      name: "The report",
      title: "Did both count?",
      situation:
        "Watch two taps. A burst of stars means Pip touched a letter. Each touch should add one point. Compare the stars with the score.",
      ask: "How many letters did Pip actually touch?",
      answers: ["One", "Two"],
      correct: 1,
      note: [
        "The counter says one. Choose 1st letter, then 2nd letter. Count the bursts around Pip, even if the counter stays put.",
        "Two touches, one point. Check the second jump before accepting the repair.",
      ],
      next: "Trace the score",
    },
    {
      name: "Your handoff",
      title: "Which clock?",
      situation:
        "You tapped at 1,640 ms while Pip was still in the air. The next jump started on landing at 1,800 ms. At 2,160 ms the bag touched the letter. The counter says Pip has been jumping for 520 ms.",
      ask: "Which time should you send as the start of that jump?",
      answers: ["1,640 · tap", "1,800 · lift"],
      correct: 1,
      note: [
        "That makes the jump 520 ms old. The counter thinks Pip is already coming down. Check when the feet left the roof.",
        "The jump was 360 ms old. Pip was at the top. Your change now runs on this page. The practice ZIP stays the same. Try the second letter again.",
      ],
      next: "Try a tougher case",
    },

    {
      name: "One millisecond",
      title: "Move the tap.",
      situation:
        "The repaired controls keep a tap for up to 180 ms. The next jump can start at 1,800 ms. Imagine moving the second tap to 1,619 ms. The two letters still arrive at 1,440 and 2,160 ms.",
      ask: "What should you see with that earlier tap?",
      answers: [
        "One jump, one point",
        "Two jumps, two points",
        "Two jumps, one point",
      ],
      correct: 0,
      note: [
        "Yes. At 181 ms early, the second tap expires. Both the bag and the board register one. Compare with 180 ms early for two jumps and two points.",
        "Subtract 1,619 from 1,800. The controls only keep a tap for 180 ms. Does it last long enough?",
        "That was the previous bug. The clocks agree now. Will this tap still be waiting at 1,800 ms?",
      ],
      next: "Play your own route",
    },
  ];
  const book = MailNotes;
  const key = (n) => "train-v1-" + (n + 1);
  const prompt = (n) => questions[n].situation + " " + questions[n].ask;
  const matches = (r, n) =>
    r.key === key(n) &&
    r.prompt === prompt(n) &&
    JSON.stringify(r.options) === JSON.stringify(questions[n].answers);
  const history = (n) => book.log().filter((r) => matches(r, n));
  const text = (tag, str) => {
    const node = document.createElement(tag);
    node.textContent = str;
    return node;
  };
  let step = 0;
  function entries() {
    const list = $("entries"),
      rows = book.log();
    $("tally").textContent =
      rows.length +
      (rows.length === 1 ? " attempt" : " attempts") +
      (book.temporary() ? " · this tab only" : "");
    list.replaceChildren();
    const seen = new Set();
    for (const r of rows) {
      const el = document.createElement("li");
      el.append(
        text(
          "b",
          (seen.has(r.key) ? "Revision" : "First try") +
            (r.help ? " · with help" : " · on your own"),
        ),
        text("p", r.prompt),
        text("strong", "You chose “" + r.options[r.chosen] + "”."),
        text("p", (r.correct ? "Correct. " : "Try again. ") + r.feedback),
      );
      list.append(el);
      seen.add(r.key);
    }
    $("lead-example").hidden = !history(1).length;
  }
  const caption = (r, n) =>
    "Try " +
    n +
    " · " +
    (r.help ? "with help" : "on your own") +
    (book.temporary() ? " · only in this tab" : " · in My decisions");
  function showSaved(n) {
    const q = questions[n],
      rows = history(n),
      r = rows.at(-1);
    $("verdict").replaceChildren();
    $("continue").hidden = !r?.correct;
    $("continue").textContent = q.next + " →";
    if (!r) return;
    $("verdict").className = r.correct ? "pass" : "retry";
    $("verdict").append(
      text("p", r.feedback),
      text("small", caption(r, rows.length)),
    );
    for (const btn of $("decisions").children)
      btn.setAttribute(
        "aria-pressed",
        String(+btn.dataset.answer === r.chosen),
      );
  }

  function help() {
    const seen = book.seenHint(key(step));
    $("helped").disabled = seen;
    $("helped").checked = seen;
    $("help-text").textContent = seen
      ? "Test or solution seen · next try with help"
      : "I used help on this try";
  }
  function note(n) {
    if (!book.seenHint(key(n)))
      book.add({ kind: "hint", key: key(n), help: true });
    if (n === step) help();
  }
  // Selecting the reference repair or seeing it in the lead's note is help.
  $("lead-example").querySelector("summary").onclick = () => note(1);
  $("method").addEventListener("change", () => {
    if ($("method").value === "joined") note(1);
  });
  function setup() {
    const right = history(step).at(-1)?.correct;
    return [
      step === 2 || (step === 1 && right) ? "joined" : "both",
      step === 2 && right ? 1619 : 1640,
    ];
  }
  // A learner can test the proposed boundary before predicting it.
  // Preserve that exploration and distinguish it from a blind first try.
  $("checks").addEventListener("click", (e) => {
    if (e.target.closest('details[data-team="together"]:not([open]) > summary'))
      note(2);
  });
  const helpVersion = {
    draft:
      "The three starting files in the project ZIP. The second jump can disappear.",
    first: "The two initial AI replies, before we showed any failures.",
    coached:
      "Both replies after we shared the missed cases. Only Letters changed its code.",
    both: "The new Controls reply with the corrected Letters reply. Recreate the original two touches and one point here.",
    joined:
      "The new Controls and corrected Letters replies plus your change to the shared clock. This runs here. The ZIP still starts with three mistakes.",
  };
  $("lost").onclick = () => {
    use("both", 1640, 2160);
    $("second").focus();
    document.querySelector(".machine").scrollIntoView({ block: "nearest" });
  };
  function custom() {
    $("version-key").textContent = helpVersion[$("method").value];
    if (+$("early").value === 1619) note(2);
    const [mode, tap] = setup();
    const other =
      mode !== $("method").value ||
      tap !== +$("early").value ||
      +$("rate").value !== 40;
    for (const id of ["prompt", "ask", "decisions", "verdict"])
      $(id).hidden = other;
    $("arc").hidden = other || step !== 1;
    $("helped").parentElement.hidden = other;
    $("continue").hidden = other || !history(step).at(-1)?.correct;
    $("changed").hidden = $("restore").hidden = !other;
    $("changed").textContent =
      "You changed the test. Compare the bag and the score on this run. Your earlier choices are safe.";
    $("call").textContent = other
      ? "Timing desk"
      : "0" + (step + 1) + " · " + questions[step].name;
    $("judge-title").textContent = other
      ? "Your experiment"
      : questions[step].title;
  }
  function question(n, jump) {
    step = n;
    const q = questions[n];
    $("prompt").textContent = q.situation;
    $("ask").textContent = q.ask;
    $("decisions").replaceChildren();
    for (const [i, label] of q.answers.entries()) {
      const btn = text("button", label);
      btn.dataset.answer = i;
      btn.onclick = () => {
        const r = book.add({
          key: key(n),
          kind: "attempt",
          prompt: prompt(n),
          options: q.answers,
          chosen: i,
          correct: i === q.correct,
          feedback: q.note[i],
          help: $("helped").checked,
        });
        if (!r) return;
        entries();
        showSaved(n);
        help();
        if (n > 0) use(...setup(), n === 1 || r.correct ? 2160 : 0);
      };
      $("decisions").append(btn);
    }
    showSaved(n);
    help();
    use(...setup(), jump ? 2160 : 0);
    if (jump) $("decisions").firstElementChild.focus();
  }

  $("continue").onclick = () => {
    if (step === 2) {
      document.querySelector('[data-mode="race"]').click();
      $("go").focus();
    } else question(step + 1, true);
  };
  $("restore").onclick = () => question(step, true);

  $("first-tap").textContent = firstTap
    .toString()
    .replace("firstTap", "queueJump");
  $("first-mail").textContent = firstCrossing
    .toString()
    .replace("firstCrossing", "crossed");
  $("line").textContent = crossedOnce
    .toString()
    .replace("crossedOnce", "crossed");
  $("arrival").onchange = () => $("evidence").replaceChildren();
  $("probe").onclick = () => {
    const when = +$("arrival").value,
      table = $("evidence");
    const times = [2110, 2160, 2210];
    table.replaceChildren();
    for (const [i, name] of ["First", "Second"].entries()) {
      const left = times[i],
        right = times[i + 1];
      const claim = left <= when && when < right;
      const actual = crossedOnce(left, right, when);
      const show = (v) => (v ? "count" : "skip");
      const row = text("p", "");
      row.className = claim === actual ? "ok" : "bad";
      row.append(
        text("b", name + " · " + left + " to " + right + " ms"),
        text(
          "span",
          "Words say " + show(claim) + ". Code says " + show(actual) + ".",
        ),
      );
      table.append(row);
    }
    table.append(
      text(
        "p",
        when === 2160
          ? "The code counts the ending instant. The explanation says the opposite. Keep the code and correct the handoff before the next helper builds on it."
          : "Both agree here. Move the letter to exactly 2,160 ms to test the claim.",
      ),
    );
  };
  $("jump-patch").textContent = keepTap
    .toString()
    .replace("keepTap", "queueJump");
  $("post-patch").textContent = crossedOnce
    .toString()
    .replace("crossedOnce", "crossed");
  $("lead-patch").textContent = startAtLift
    .toString()
    .replace("startAtLift", "startForScore");
  // The backup contains the learner's responses, never the project files.
  $("download").onclick = () =>
    giveFile("Pip-decisions.json", book.backup(), "application/json");
  $("open-notes").onclick = () => $("restore-notes").click();
  $("restore-notes").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    try {
      if (f.size > 8000000) throw Error();
      book.restore(await f.text());
      entries();
      question(step, false);
      $("restore-status").textContent =
        "Added your decisions. Repeated entries appear once." +
        (book.temporary() ? " Save another copy before leaving." : "");
    } catch {
      $("restore-status").textContent =
        "Use a Pip-decisions.json file. Your saved choices are unchanged.";
    }
  };
  $("package").onclick = () =>
    giveFile(
      "midnight-mail.zip",
      Uint8Array.from(atob(Kit.zip), (v) => v.charCodeAt(0)),
      "application/zip",
    );
  const role = $("role");
  const assign = () => {
    $("brief").value = Kit.tasks[role.value];
    $("restart-note").hidden = role.value !== "restart";
    $("copy-note").textContent = "";
  };
  role.onchange = assign;
  assign();
  $("copy-task").onclick = () => copyFrom($("brief"), $("copy-note"));
  entries();
  return { custom, begin: () => question(0, false) };
}

function giveFile(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
