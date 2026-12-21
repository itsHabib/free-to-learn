"use strict";
(function () {
  const $ = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const blank = () => ({
    current: false,
    frame: false,
    fit: false,
    verb: false,
  });
  const final = { current: true, frame: true, fit: true, verb: true };
  const words = { whale: "", kites: "" };
  const toggle = (el, on) => el.setAttribute("aria-pressed", String(on));
  const key = "ftl:updraft:1";
  const selected = (values, value) => values.includes(value);
  let design = blank();
  let example = "whale";
  let narrow = false;
  let size = 1;
  let editing = false;
  let polished = true;
  practice();
  let entry =
    "Start with the size of the letters. Which fact should get the biggest type?";
  const saveTip = $("#saved").textContent;
  function restore() {
    try {
      const record = JSON.parse(sessionStorage.getItem(key));
      if (!record) return;
      if (selected(["whale", "kites"], record.example))
        example = record.example;
      polished = record.polished !== false;
      for (const id of Object.keys(design))
        design[id] = record.design?.[id] === true;
      if (record.size === 2) size = 2;
      narrow = record.narrow === true;
      editing = record.editing === true;
      if (Object.values(design).some(Boolean))
        entry =
          "Your switches are back. Review the pass with a fresh pair of eyes.";
    } catch {}
  }
  function remember() {
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({ example, polished, design, size, narrow, editing }),
      );
    } catch {}
  }
  restore();

  function facts() {
    if (!editing) return shows.whale;
    const show = { ...shows[example] };
    if (words[example].trim()) show.gate = words[example].trim();
    return show;
  }
  const refresh = makeTicket(
    $("#pass"),
    ({ available, required, stack, pan, label, clock, gap, action }) => {
      const full = $("#pass").getBoundingClientRect().width;
      const { pixels, result } = widthReading(available, required);
      const caption = (width) => pixels(width) + " px";
      const edges = pixels(full - available);
      $(".tear").dataset.ruler = caption(available) + " inside";
      $("#extent").textContent = editing
        ? caption(full) +
          " wide  ·  " +
          size * 100 +
          "% type  ·  " +
          (pan ? "Button runs over" : stack ? "Two rows" : "One row")
        : "";
      const hint = pan
        ? " Use switch 04 to move the button below the clock."
        : stack
          ? " The button gets its own line."
          : "";
      const sum = pixels(clock) + pixels(gap) + pixels(action);
      $("#numbers").textContent =
        `Sides take ${edges} px. The ruler marks the ${caption(available)} left inside. Clock ${caption(clock)} + gap ${caption(gap)} + “${label}” ${caption(action)} need about ${caption(required)}. ` +
        result +
        hint +
        (Math.abs(sum - pixels(required)) > 0.0001
          ? " Each width is rounded for display. The layout uses the full measurements."
          : "") +
        (label === "Hide note"
          ? " Hide the note to measure the original label again."
          : "");
    },
  );
  // Don't pin a panel taller than the screen.
  function pin() {
    $("#desk").classList.toggle(
      "too-tall",
      $("#view").getBoundingClientRect().height > innerHeight - 105,
    );
  }
  new ResizeObserver(pin).observe($("#view"));
  addEventListener("resize", pin);

  function draw() {
    $(".work").classList.toggle("editing", editing);
    for (const s of [".opening", "#ask"]) $(s).hidden = editing;
    for (const s of ["#edit", "#choices", "#toChoices"]) $(s).hidden = !editing;
    $("#compare").setAttribute(
      "aria-labelledby",
      editing ? "rebuild" : "headline",
    );
    toggle($("#rough"), !polished);
    toggle($("#finished"), polished);
    all("[data-fix]").forEach((b) => toggle(b, design[b.dataset.fix]));
    all("[data-case]").forEach((b) => toggle(b, example === b.dataset.case));
    toggle($("#big"), size === 2);
    toggle($("#slim"), narrow);
    $("#desk").classList.toggle("narrow", editing && narrow);
    $("#mine").placeholder = shows[example].gate;
    if ($("#mine").value !== words[example]) $("#mine").value = words[example];
    $("#saved").textContent = saveTip;
    $("#focus").textContent = entry;
    refresh(
      facts(),
      editing ? design : polished ? final : blank(),
      editing ? size : 1,
    );
    pin();
    remember();
  }

  function navigate(on, focus = true) {
    if (editing !== on && $(".make").getAttribute("aria-expanded") === "true")
      $(".make").click();
    editing = on;
    draw();
    if (focus) {
      $(on ? "#rebuild" : "#headline").focus({ preventScroll: true });
      $(".work").scrollIntoView();
    }
  }
  function route() {
    const target = location.hash;
    if (["#edit", "#choices", "#view"].includes(target)) navigate(true, false);
    else if (target === "#compare") navigate(false, false);
    else return;
    document.getElementById(target.slice(1)).scrollIntoView();
  }
  addEventListener("hashchange", route);
  function jump(on) {
    // Local files may block history changes. Navigation still works there.
    try {
      history.replaceState(null, "", on ? "#edit" : "#compare");
    } catch {}
    navigate(on);
  }
  $("#toEdit").onclick = (e) => {
    e.preventDefault();
    jump(true);
  };
  $("#again").onclick = (e) => {
    e.preventDefault();
    jump(false);
  };
  $("#start").onclick = () => jump(true);
  $("#undo").onclick = () => jump(false);
  $("#rough").onclick = () => {
    polished = false;
    draw();
  };
  $("#finished").onclick = () => {
    polished = true;
    draw();
  };
  all("[data-case]").forEach(
    (b) =>
      (b.onclick = () => {
        example = b.dataset.case;
        entry =
          example === "kites"
            ? "Different artwork, longer words. Can a friend spot B12 and read the whole gate name?"
            : "Back to the evening show. Is C4 still first? Does 18:40 stay close to the action?";
        draw();
      }),
  );
  const feedback = {
    current: [
      "The old code has the biggest type. A friend reading fast could head to the wrong gate.",
      "The new code leads. Look away, glance back and read the code and name together.",
    ],
    frame: [
      "The festival name covers the subject. Check the whale’s eye or the face of a kite.",
      "The letters sit on navy. The drawing gets the whole window, at the cost of a taller ticket.",
    ],
    verb: [
      "“Continue” leaves the next step a mystery. Guess what it does before pressing it.",
      "The label tells you what you’ll get. Try it. Can you tell if the note went anywhere?",
    ],
    fit: [
      "A single row can run off the edge. Try the hard case with the full action label.",
      "The button may take its own line now. The decision depends on the words and the room available.",
    ],
  };
  all("[data-fix]").forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.fix;
        design[id] = !design[id];
        entry = feedback[id][Number(design[id])];
        draw();
      }),
  );
  $("#slim").onclick = () => {
    narrow = !narrow;
    entry = narrow
      ? "The pass is now at most 305 pixels wide. It may already be narrower on your screen."
      : "The pass can use the whole column again.";
    draw();
  };
  $("#big").onclick = () => {
    size = 3 - size;
    entry =
      size === 2
        ? "Only the type on the ticket grows. Try browser zoom separately to enlarge the entire page."
        : "The ticket is back to normal type. Does the line fit now?";
    draw();
  };
  $("#stress").onclick = () => {
    example = "kites";
    narrow = true;
    size = 2;
    entry =
      "Kite morning, a narrow pass and twice the type. Find B12. Read the button to its last word, then make a note.";
    draw();
    $("#view").focus({ preventScroll: true });
    $("#view").scrollIntoView();
  };
  $("#clear").onclick = () => {
    design = blank();
    example = "whale";
    narrow = false;
    size = 1;
    words.whale = "";
    words.kites = "";
    if ($(".make").getAttribute("aria-expanded") === "true") $(".make").click();
    entry =
      "Draft restored. Your custom gate names are clear. Try changing one thing at a time.";
    draw();
  };
  $("#mine").oninput = (e) => {
    words[example] = e.target.value;
    entry =
      "Check where the name breaks and whether the note uses the same words.";
    draw();
  };
  $("#save").onclick = () => {
    try {
      const config = JSON.stringify({
        which: example,
        size,
        gate: words[example].trim(),
        design,
      })
        .replaceAll("<", "\\u003c")
        .replaceAll(">", "\\u003e")
        .replaceAll("&", "\\u0026");
      const file = passFile.replace("%%CONFIG%%", () => config);
      const url = URL.createObjectURL(
        new Blob([file], { type: "text/html;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "Updraft-pass.html";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      $("#saved").textContent =
        "Look for Updraft-pass.html in your downloads. Open it in a browser and make the note again.";
    } catch {
      $("#saved").textContent =
        "This browser could not make the file. Keep this tab open and try the starter project below.";
    }
  };
  $("#copy").onclick = async () => {
    const job = $("#job");
    try {
      await navigator.clipboard.writeText(job.textContent.trim());
      $("#copied").textContent = "Task copied.";
    } catch {
      const sel = getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(job);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      $("#copied").textContent = "Select the task and use Copy.";
    }
  };
  draw();
  route();
})();
