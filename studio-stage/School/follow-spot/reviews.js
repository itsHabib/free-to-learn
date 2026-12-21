// Entries are learner decisions. The stage and downloadable project run independently.
const Reviews = (() => {
  const $ = (id) => document.getElementById(id);
  const log = ConcertNotes;
  const reasons = new Set();
  const seen = (step) => reasons.has(step) || log.seenHint(tag(step));
  const tag = (step) => "concert-v1-" + step;
  const answers = () =>
    Array.from(
      document.querySelectorAll("#lesson-panel [data-answer]"),
      (b) => b.textContent,
    );
  const earlierPrompt = () =>
    [
      $("title").textContent,
      $("title").nextElementSibling.textContent,
      $("decision").textContent,
    ].join(" ");
  const prompt = () =>
    Array.from(
      document.querySelectorAll("#title, #lesson-panel > p, #decision"),
      (el) => el.textContent,
    ).join(" ");
  function history(step) {
    const current = prompt(),
      old = earlierPrompt(),
      options = JSON.stringify(answers());
    return log
      .log()
      .filter(
        (row) =>
          row.key === tag(step) &&
          (row.prompt === current || row.prompt === old) &&
          JSON.stringify(row.options) === options,
      );
  }
  const draw = () => {
    const list = $("attempts"),
      rows = log.log();
    $("tally").textContent =
      rows.length +
      " " +
      (rows.length === 1 ? "attempt" : "attempts") +
      (log.temporary() ? " · this tab only" : "");
    for (const section of document.querySelectorAll("[data-after]")) {
      section.hidden = !rows.some(
        (row) => row.key === tag(section.dataset.after),
      );
    }
    list.replaceChildren();
    if (!$("reviews").open) return;
    const seen = new Set();
    for (const row of rows) {
      const item = document.createElement("li");
      const title = document.createElement("b");
      const label = seen.has(row.key) ? "Revision" : "First choice";
      seen.add(row.key);
      title.textContent =
        label +
        " · " +
        (row.help ? "with help" : "on your own") +
        " · " +
        new Date(row.at).toLocaleString();
      item.append(title);
      for (const text of [
        row.prompt,
        "You chose “" + row.options[row.chosen] + "”",
        (row.correct ? "Correct. " : "Try again. ") + row.feedback,
      ]) {
        const p = document.createElement("p");
        p.textContent = text;
        item.append(p);
      }
      list.append(item);
    }
  };
  $("reviews").ontoggle = draw;
  $("backup").onclick = () => {
    const link = document.createElement("a");
    link.download = "Concert-reviews.json";
    link.href = URL.createObjectURL(
      new Blob([log.backup()], { type: "application/json" }),
    );
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };

  function allowRestore(refresh) {
    const file = $("select-reviews"),
      status = $("restore-status");
    $("restore").onclick = () => file.click();
    file.onchange = async () => {
      const next = file.files[0];
      if (!next) return;
      file.value = "";
      try {
        if (next.size > 8000000) throw Error();
        log.restore(await next.text());
        showHelp();
        draw();
        refresh();
        status.textContent =
          "Reviews added. Repeated entries count once." +
          (log.temporary() ? " Save the merged copy before leaving." : "");
      } catch {
        status.textContent =
          "Could not add this file. Choose a Concert-reviews.json backup. Your reviews are unchanged.";
      }
    };
  }
  function save(step, index, pass, message) {
    const row = log.add({
      key: tag(step),
      kind: "attempt",
      prompt: prompt(),
      options: answers(),
      chosen: index,
      correct: pass,
      feedback: message,
      help: $("helped").checked || seen(step),
    });
    if (row) {
      draw();
      $("helped").checked = seen(step);
    }
    return row;
  }
  function noteHelp(step) {
    if (!seen(step)) {
      reasons.add(step);
      log.add({ kind: "hint", key: tag(step), help: true });
      draw();
    }
    showHelp();
  }
  function showHelp() {
    const current = +document.querySelector("[data-step][aria-current]").dataset
      .step;
    const box = $("helped");
    box.disabled = seen(current);
    if (box.disabled) box.checked = true;
    $("help-label").textContent = box.disabled
      ? "Hint or solution seen · with help"
      : "I used help on this try";
  }
  function describe(step) {
    const rows = history(step),
      last = rows.at(-1);
    if (!last) return "";
    const first = rows[0];
    const start =
      rows.length > 1
        ? "First choice · " + first.options[first.chosen] + ". "
        : "";
    return (
      start +
      "Try " +
      rows.length +
      " · " +
      (last.help ? "with help" : "on your own") +
      (log.temporary() ? " · in this tab only" : " · in My reviews")
    );
  }
  draw();
  return { save, showHelp, noteHelp, history, describe, allowRestore };
})();
