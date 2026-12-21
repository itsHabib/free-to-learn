// Keep each decision tied to a fixed case. The pictures can change as the
// learner tries repairs. Their original answer and wording stay in the log.
function startLab(starter, apply, returnToPage) {
  const $ = (id) => document.getElementById(id);
  const notes = CinemaNotes;
  const text = (tag, s, cls) => {
    const el = document.createElement(tag);
    el.textContent = s;
    if (cls) el.className = cls;
    return el;
  };
  const cases = [
    {
      title: "One click. Two seats gone.",
      story:
        "The starter has two free seats at 9 pm. A first guest receives C3. The page closes bookings and C4 disappears. The count decides who can book. The sign puts that number into words.",
      role: "Assign a job",
      ask: "Which single change lets a second guest book?",
      options: [
        "Write “Sold out” when the count is zero.",
        "Take one place from the count per click.",
        "Keep the booking button on even at zero.",
      ],
      good: 1,
      feedback: [
        "The sign would read better, but the count would still be zero. A second guest needs an actual place.",
        "That restores C4. Try just the count change. The second person can book even while the sign says “1 seats left”. Give the wording to another helper.",
        "A button can promise a place the club no longer has. Check the number before changing the button.",
      ],
      study: '<a href="../Start.html#01">Return to the agent course →</a>',
      owners: ["book", "label"],
    },
    {
      title: "Right row, wrong film.",
      story:
        "The two Friday screenings of The Last Tram have different times. Friday’s 9 pm show has the permanent code F2. Sorting changes its place in the list. Compare the highlighted rows.",
      role: "Specify what stays put",
      ask: "Which value should a helper keep when the order changes?",
      options: [
        "The second place in the list.",
        "The title, The Last Tram.",
        "The screening code, F2.",
      ],
      good: 2,
      feedback: [
        "The second place moves to the 6 pm film. The guest didn’t choose a new show.",
        "Both the 3 pm and 9 pm tickets say The Last Tram. Which value names just one of them?",
        "F2 still means Friday at 9 pm when it moves to fourth place. Ask the helper to read both the highlighted time and the ticket. A check mark alone can hide a wrong booking.",
      ],
      owners: ["afterSort"],
      study:
        '<a href="../examples/index.html#setlist">Borrow the music player’s selection rule →</a>',
    },
    {
      title: "Catch the second tap.",
      story:
        "Tap Saturday. The underline under Friday slides from 10 to 110 in 800 milliseconds at a steady speed. Tap Sunday before it stops. The new target is 210. Use the ruler to freeze that instant. Predict the 70% result before checking it.",
      role: "Review a changed input",
      ask: "At 70% of that first slide, where must the new slide start to avoid a jump?",
      options: ["80", "70", "110"],
      good: 0,
      feedback: [
        "Yes. It traveled 70 of the 100 units, starting at 10. Sampling the current position also works when you turn back.",
        "It traveled 70, but the trip began at 10. Add that starting position.",
        "That’s where the old trip would have ended. At 70% it has 30 units to go. The underline would skip those 30.",
      ],
      study:
        '<a href="../examples/index.html#radio-dial">Try the same rule on a radio needle →</a>',
      owners: ["retarget"],
    },
    {
      title: "Are the two friends in?",
      story:
        "Two helpers fixed the count and the sign. Their reviewer picked the 9 pm show F2, sorted by time and booked twice. The page gave out C3 and C4. The reviewer never read the time. Friday started with four seats at 3 pm, six at 6 pm and two at 9 pm.",
      role: "Decide whether to accept",
      ask: "Which check can catch a pair of valid tickets for the wrong show?",
      options: [
        "Count how many tickets were issued.",
        "Check F2 and 9 pm on both tickets after sorting.",
        "Check the word “Sold” in the sign.",
      ],
      good: 1,
      feedback: [
        "C3 and C4 exist at several shows. Two tickets alone can still send the friends to the wrong film.",
        "Both tickets have to match the original request. Try a third seat. Now check that the 3 pm show still has four places.",
        "Two different rooms can sell out. The sign describes what’s left. Check the details on each ticket.",
      ],
      owners: ["book", "label", "afterSort", "retarget"],
      study: '<a href="#report">See which checks pass together ↓</a>',
    },
  ];
  const files = {
    book: ["Seat count", "ledger.js"],
    label: ["Sign", "poster.js"],
    afterSort: ["Keep the show", "selection.js"],
    retarget: ["Day underline", "motion.js"],
  };
  const chosen = new Set(),
    seen = new Set();
  let part = 0,
    percent = 40,
    pair = true;
  const rule = () =>
    Object.fromEntries(
      Object.keys(files).map((k) => [
        k,
        (chosen.has(k) ? cinemaWorked : starter)[k],
      ]),
    );
  const key = (n) => "cinema-v1-" + (n + 1);
  // Notes from an older wording are still readable. Only replay an answer
  // against the same question and the same options in the same order.
  const answers = (n) =>
    notes
      .log()
      .filter(
        (r) =>
          r.key === key(n) &&
          r.prompt === cases[n].story + " " + cases[n].ask &&
          JSON.stringify(r.options) === JSON.stringify(cases[n].options),
      );
  const helped = (n) => seen.has(n) || notes.seenHint(key(n));
  function updateHelp() {
    $("help").checked = helped(part);
    $("help").disabled = helped(part);
    $("assisted").textContent = helped(part)
      ? "Help seen · my next try counts as assisted"
      : "I’m using help on my next try";
  }
  function note(n) {
    if (!helped(n)) {
      seen.add(n);
      notes.add({ kind: "hint", key: key(n), help: true });
    }
    if (n === part) updateHelp();
  }
  function mark(details, callback) {
    const d = $(details);
    d.querySelector("summary").addEventListener("click", () => {
      if (!d.open) callback();
    });
    d.addEventListener("toggle", () => {
      if (d.open) callback();
    });
  }
  mark("changes", () => note(part));
  const seenAll = () => cases.forEach((q, i) => note(i));
  mark("answer", seenAll);
  mark("edit", () => note(0));
  editOneLine();
  const caption = (r, n) =>
    (n ? "Try " + (n + 1) : "First try") +
    (r.help ? " · with help" : " · on your own") +
    (r.correct ? " · correct" : " · try again");
  function history() {
    const log = notes.log();
    $("attempts").textContent = log.length
      ? " · " + log.length + (notes.temporary() ? " in this tab" : " saved")
      : "";
    const list = $("history");
    list.replaceChildren();
    const tally = new Map();
    for (const r of log) {
      const version = JSON.stringify([r.key, r.prompt, r.options]);
      const index = tally.get(version) || 0;
      const card = document.createElement("div");
      card.append(
        text("small", caption(r, index)),
        text("h4", r.prompt),
        text("p", "Your answer · " + r.options[r.chosen]),
        text("p", r.feedback),
      );
      list.append(card);
      tally.set(version, index + 1);
    }
    if (!log.length) list.textContent = "Choose an answer to keep a first try.";
  }
  function advice() {
    const records = answers(part),
      last = records.at(-1),
      q = cases[part];
    const output = $("advice");
    output.replaceChildren();
    output.className = "";
    for (const [i, b] of [...$("choices").children].entries())
      b.setAttribute("aria-pressed", String(last?.chosen === i));
    $("next-step").replaceChildren();
    if (!last) return;
    output.className = last.correct ? "yes" : "no";
    output.append(
      text("b", caption(last, records.length - 1)),
      text("p", last.feedback),
    );
    const next = part + 1;
    if (last.correct && next < cases.length) {
      const b = text("button", "Next · " + cases[next].title + " →");
      b.type = "button";
      b.onclick = () => show(next, true);
      $("next-step").append(b);
    } else if (last.correct) {
      const a = text("a", "Give the team a real project ↓");
      a.href = "#project";
      $("next-step").append(a);
    }
  }
  function test(q, chosen) {
    const row = notes.add({
      kind: "attempt",
      key: key(part),
      prompt: q.story + " " + q.ask,
      options: q.options.slice(),
      chosen,
      help: helped(part) || $("help").checked,
      correct: chosen === q.good,
      feedback: q.feedback[chosen],
    });
    if (row) {
      advice();
      history();
      updateHelp();
    } else {
      $("advice").textContent =
        q.feedback[chosen] + " This answer could not be saved.";
    }
  }

  function counter(r) {
    const journey = testCounter(shows[1], r);
    const cards = document.createElement("div");
    cards.className = "sequence";
    for (const [i, item] of journey.slice(0, 3).entries()) {
      const shot = document.createElement("div");
      const label =
        i === 0 ? "At start" : journey[i - 1].enabled ? "Click " + i : "Closed";
      shot.append(
        text("small", label),
        text("b", item.left),
        text("span", item.label),
      );
      const seats = document.createElement("div");
      for (const name of ["C3", "C4"]) {
        const sold = item.tickets.includes(name),
          lost = item.lost.includes(name);
        const seat = text(
          "span",
          lost ? "×" : sold ? "✓" : name,
          lost ? "lost" : sold ? "yours" : "free",
        );
        seat.setAttribute(
          "aria-label",
          name + (sold ? " booked" : lost ? " missing" : " free"),
        );
        seats.append(seat);
      }
      shot.append(seats);
      cards.append(shot);
    }
    $("scene").replaceChildren(cards);
    const first = journey[1];
    $("reading").textContent = first.lost.length
      ? "Only C3 has a ticket. The cross marks C4, the place that disappeared after one click."
      : first.label !== "1 seat left"
        ? "Both friends get a ticket. Read the middle sign aloud. Which word sounds wrong?"
        : "C3 and C4 each have one guest. No seat went missing. The button closes after the second ticket.";
  }
  function order(r) {
    const before = listShows(0, false),
      after = reorder(before, "F2", true, r.afterSort);
    const boards = document.createElement("div");
    boards.className = "orders";
    for (const [caption, shows, selected] of [
      ["By film", before, "F2"],
      ["By time", after.rows, after.id],
    ]) {
      const card = document.createElement("div");
      card.append(text("small", caption));
      for (const row of shows) {
        const line = text("div", "", row.id === selected ? "selected" : "");
        line.append(
          text("b", row.id),
          text("span", films[row.film].short),
          text("span", row.time),
          text("strong", row.id === selected ? "✓" : ""),
        );
        card.append(line);
      }
      boards.append(card);
    }
    $("scene").replaceChildren(boards);
    const current = after.rows.find((s) => s.id === after.id);
    $("reading").textContent =
      current.id === "F2"
        ? "The check mark moved from second to fourth. Both lists still point to The Last Tram at 9 pm."
        : "The check mark stayed in second place. Now the ticket is for " +
          films[current.film].title +
          " at " +
          current.time +
          ".";
  }
  function receipt(r) {
    const scene = $("scene");
    if (!$("compare-pair")) {
      scene.innerHTML =
        '<div id="compare-pair" role="group" aria-label="Which booking to inspect"><button type="button">Their two fixes</button><button type="button">My version</button></div><div id="ticket-pair"></div>';
      [...$("compare-pair").children].forEach(
        (b, i) =>
          (b.onclick = () => {
            pair = i === 0;
            receipt(rule());
          }),
      );
    }
    [...$("compare-pair").children].forEach((b, i) =>
      b.setAttribute("aria-pressed", String(pair === (i === 0))),
    );
    if (pair)
      r = { ...starter, book: cinemaWorked.book, label: cinemaWorked.label };
    const selected = reorder(listShows(0, false), "F2", true, r.afterSort);
    const show = selected.rows.find((s) => s.id === selected.id);
    const item = testCounter(show, r)[2];
    const box = text("div", "", "slips");
    for (const seat of [item.tickets[0], item.tickets[1]]) {
      const ticket = text("div", "", "stub");
      if (seat) {
        const poster = document.createElement("img");
        poster.src = films[show.film].poster + ".svg";
        poster.alt = "";
        const row = text("div", "");
        row.append(
          text("b", films[show.film].title),
          text("span", "Friday · " + show.time + " · " + show.id),
          text("strong", "Seat " + seat),
        );
        ticket.append(poster, row);
      } else ticket.append(text("b", "No ticket for the second friend"));
      box.append(ticket);
    }
    const chairs = document.createElement("details");
    chairs.id = "chairs";
    chairs.append(
      text("summary", "Why did the chair numbers change?"),
      text(
        "p",
        "The 6 pm show assigns its middle seats first, then moves out. The first four are C3, C4, C2 and C5. Follow just that show through two clicks.",
      ),
    );
    const evening = shows.find((s) => s.id === "F3");
    const pairOnly = {
      ...starter,
      book: cinemaWorked.book,
      label: cinemaWorked.label,
    };
    for (const [title, rules] of [
      ["Starter", starter],
      ["Count and sign repaired", pairOnly],
    ]) {
      const result = testCounter(evening, rules)[2];
      const explanation = result.tickets.map(
        (seat, i) =>
          "Ticket " + seat + (result.lost[i] ? ", lost " + result.lost[i] : ""),
      );
      chairs.append(
        text("h4", title),
        text("p", explanation.join(" → ") + ". " + result.label + "."),
      );
    }
    chairs.append(
      text(
        "p",
        "One click in the starter used up two places. The count repair brings back C4. You still have to keep F2 selected to reach the 9 pm show.",
      ),
    );
    $("ticket-pair").replaceChildren(box, chairs);
    $("reading").textContent =
      (pair
        ? "Their count and sign changes. "
        : "Your version after sorting and trying both bookings. ") +
      item.label +
      ". " +
      (item.lost.length ? "Missing · " + item.lost.join(", ") + ". " : "") +
      (show.id === "F2"
        ? "The time still matches."
        : "Check the time against the request.");
  }

  function turn(r) {
    const scene = $("scene");
    if (!$("interrupt")) {
      scene.innerHTML = `<div class="timing">
       <div class="range"><label for="interrupt">Second tap</label><output id="at" for="interrupt"></output></div>
       <input id="interrupt" type="range" min="0" max="100" step="5">
       <div class="measure"><span>10</span><span>110</span><span>210</span></div>
       <div class="tracks"><div class="axis"><i id="there"></i></div>
       <div class="axis"><i id="here"></i></div></div>
       <div class="legend-track"><span>Before <b id="before"></b></span><span>After <b id="after"></b></span><span>Jump <b id="gap"></b></span></div>
       <div class="presets"><button type="button">40%</button><button type="button">70%</button><button type="button">100%</button></div></div>`;
      $("interrupt").oninput = () => {
        percent = +$("interrupt").value;
        turn(rule());
      };
      for (const button of scene.querySelectorAll("button"))
        button.onclick = () => {
          percent = parseInt(button.textContent, 10);
          turn(rule());
        };
    }
    if (percent === 70) note(2);
    const t = sampleTurn((slideTime * percent) / 100, r.retarget);
    $("at").textContent = percent + "% · " + t.at + " ms";
    $("interrupt").value = percent;
    $("interrupt").setAttribute("aria-valuetext", $("at").textContent);
    $("there").style.left = (t.before - 10) / 2 + "%";
    $("here").style.left = (t.after - 10) / 2 + "%";
    for (const name of ["before", "after", "gap"])
      $(name).textContent = t[name];
    $("reading").textContent =
      "At " +
      percent +
      "%, the upper mark is at " +
      t.before +
      ". The next slide starts at " +
      t.after +
      " and ends at " +
      t.end +
      ". " +
      (t.gap
        ? "The lower mark jumps " + t.gap + " units."
        : percent === 100
          ? "The first slide finished. Try an earlier tap."
          : "The marks line up. No jump.");
  }
  const scenes = [counter, order, turn, receipt];
  function redraw(reset) {
    const scenario = rule();
    const name = !chosen.size
      ? "Starter"
      : chosen.size === 4
        ? "All repairs"
        : chosen.size + " of 4 repairs";
    scenes[part](scenario);
    $("selected").textContent = name;
    $("tests").textContent = reset
      ? apply(scenario, name)
      : $("check-count").textContent;
    $("branch").textContent = reset
      ? "New run · " + $("tests").textContent
      : "";
  }
  function changes() {
    const panel = $("switches");
    panel.replaceChildren();
    for (const owner of cases[part].owners) {
      const [title, file] = files[owner];
      const group = text("div", "", "patch");
      const label = text("label", "");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = chosen.has(owner);
      box.dataset.rule = owner;
      label.append(box, text("b", title));
      box.onchange = () => {
        note(part);
        if (part === 3) {
          pair = false;
          note(cases.findIndex((q) => q.owners.includes(owner)));
        }
        if (box.checked) chosen.add(owner);
        else chosen.delete(owner);
        redraw(true);
      };
      const detail = document.createElement("details");
      detail.addEventListener("toggle", () => {
        if (detail.open) note(cases.findIndex((q) => q.owners.includes(owner)));
      });
      const explanation = {
        book: "The three lines make one rule called book. The curly marks enclose the instructions. The page passes in the free count as left. Math.max keeps the larger number, so the count cannot go below zero. The word return sends the result back.",
        label:
          "The plus sign joins a number to some words. Three equals signs ask for an exact match. If left is exactly one, return sends the singular wording to the ticket.",
        afterSort:
          "Lines starting with // are notes for the reader. The brackets in rows[oldRow] find whoever is in the old place now. The dot reads that row’s id. The value selected is the original show code.",
        retarget:
          "Lines starting with // are notes for the reader. The last value tells redirect in dial.js where to start. With true it samples the moving line. With false it starts at the old target.",
      };
      detail.append(text("summary", file), text("p", explanation[owner]));
      for (const [name, code] of [
        ["Starter", cinemaKit.rules[file]],
        ["Proposed change", cinemaKit.fixed[file]],
      ]) {
        detail.append(text("h4", name), text("pre", code.trim()));
      }
      group.append(label, detail);
      panel.append(group);
    }
  }
  function show(i, jump = false) {
    part = i;
    if (part === 3) pair = true;
    const q = cases[i];
    const buttons = $("cases").children;
    for (const [index, b] of [...buttons].entries())
      b.setAttribute("aria-pressed", String(index === part));
    $("case-title").textContent = q.title;
    $("case-story").textContent = q.story;
    $("assistance").hidden = part !== 2;
    $("role").textContent = q.role;
    $("ask").textContent = q.ask;
    $("study").innerHTML = q.study;
    if (part === 0) {
      const demo = text("a", "Try a real AI reply ↓");
      demo.href = "#edit";
      demo.onclick = () => {
        note(0);
        $("edit").open = true;
      };
      $("study").append(document.createElement("br"), demo);
    }
    $("scene").replaceChildren();
    $("choices").replaceChildren(
      ...q.options.map((option, n) => {
        const b = text("button", option);
        b.type = "button";
        b.onclick = () => test(q, n);
        return b;
      }),
    );
    $("changes").open = false;
    $("try").textContent =
      part === 0
        ? "Try both bookings ↑"
        : part === 1
          ? "Sort at the box office ↑"
          : part === 2
            ? "Try the day buttons ↑"
            : "Try the full booking ↑";
    changes();
    advice();
    updateHelp();
    redraw(false);
    if (jump) {
      buttons[part].focus({ preventScroll: true });
      $("cases").scrollIntoView({ block: "start" });
    }
  }
  [...$("cases").children].forEach(
    (button, i) => (button.onclick = () => show(i)),
  );
  $("trace").addEventListener("click", () => show(0));
  $("try").onclick = () => returnToPage(part);
  $("starter").onclick = () => {
    chosen.clear();
    pair = false;
    changes();
    redraw(true);
  };
  $("restore").onclick = () => $("file").click();
  $("file").onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    try {
      if (file.size > 2000000)
        throw Error("Use a Night Owl decisions file under 2 MB.");
      notes.refresh();
      const had = notes.log().length;
      notes.restore(await file.text());
      $("restore-note").textContent =
        "Added " +
        (notes.log().length - had) +
        " decisions. Earlier attempts stay in your notes.";
      history();
      advice();
      updateHelp();
    } catch {
      $("restore-note").textContent =
        "Couldn’t add this file. Choose a Night Owl decisions JSON file under 2 MB. Your saved work hasn’t changed.";
    }
  };
  $("backup").onclick = () =>
    localDownload(
      "night-owl-decisions.json",
      notes.backup(),
      "application/json",
    );
  for (const [id, edition] of [
    ["crew", "team"],
    ["kit", "starter"],
    ["worked", "worked"],
  ]) {
    $(id).onclick = () => {
      if (id === "worked") seenAll();
      if (id === "crew") [0, 1, 3].forEach(note);
      const name = "night-owl-" + edition;
      localDownload(
        name + ".zip",
        Uint8Array.from(atob(cinemaKit.kit[name]), (ch) => ch.charCodeAt(0)),
        "application/zip",
      );
    };
  }
  const task = () => {
    const role = $("owner").value;
    const files = cinemaKit.chat[role];
    $("writer-files").hidden = !files;
    let message = cinemaKit.briefs[role];
    if (files) {
      const names = Object.keys(files);
      const included = $("include-code").checked;
      $("included").textContent =
        (included ? "Added " : "For a text chat, add ") +
        names.join(", ") +
        ". Only the original lesson files are available here.";
      if (included) {
        message =
          "You can see only the text here. We’re repairing a cinema booking page. Give me the complete replacement for " +
          names[0] +
          " in plain text. I will review it, save it and test the page. Describe what you predict and how I can check. Keep predictions separate from observations. Any other files below are examples.\n\n" +
          {
            count:
              "One click at a show with two seats left must leave one for the next person. Keep book(left). It receives a whole number of free seats and returns the number still free after one booking. Stop at zero. Predict the results from 2, 1, 0 and 5. Leave the sign to the other writer.",
            sign: "The sign takes the free seat count as label(left). It should return “Sold out” for 0, “1 seat left” for 1, and the number followed by “ seats left” for 2 or more. It never books a seat. Check the wording for 2, 1 and 0. Explain why an incorrect count can still shut someone out.",
            selection:
              "Keep the same screening after a sort. Keep afterSort(rows, selected, oldRow). Return the ID of the previously selected screening. There may be two shows with the same title. Use the music example as a reference. Predict which ID stays selected if F2 moves from second to fourth. Give a second case with different IDs.",
            motion:
              "Keep the underline moving smoothly when a second day is tapped mid-slide. Keep retarget(move, time, target) and the original duration. Reuse the radio rule in dial.js. Predict the new starting point when a steady slide from 10 to 110 in 800 milliseconds is redirected to 210 after 320 milliseconds, then after 520. Try a reverse slide too.",
          }[role];
        for (const name of names)
          message += "\n\n" + name + "\n" + files[name].trimEnd();
      }
    }
    $("request").value = message;
    $("copy-note").textContent = "";
  };
  $("prepare-sign").onclick = () => {
    $("owner").value = "sign";
    $("include-code").checked = true;
    task();
  };
  $("owner").onchange = task;
  $("include-code").onchange = task;
  $("copy").onclick = async () => {
    const brief = $("request");
    try {
      await navigator.clipboard.writeText(brief.value);
      $("copy-note").textContent = "Task copied.";
    } catch {
      brief.focus();
      brief.select();
      $("copy-note").textContent = "Text selected. Use Copy.";
    }
  };
  function syncNotes() {
    notes.refresh();
    if (helped(part)) updateHelp();
    history();
    advice();
  }
  window.addEventListener("storage", syncNotes);
  window.addEventListener("focus", syncNotes);
  task();
  history();
  show(0);
}
