"use strict";

// Keep the exact questions and choices with each attempt. No custom gate text.
function practice() {
  const $ = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const label = (el) => el.textContent.trim().replace(/\s+/g, " ");
  const key = "ftl:updraft:choices:1";
  const messages = {
    gate: {
      new: "C4 is the new gate. Press the button on the pass to check the note. Nothing leaves this page.",
      old: "A7 is where the friend is waiting. Find “New gate” and try again. Did the bigger letters pull your eye to the old one?",
    },
    song: {
      room: "The music player has six pixels left if the button touches the song title. Add the gap. Can you account for all 16 pixels?",
      stack:
        "Right. The row needs ten more pixels. 104 + 16 + 244 makes 364. With only 354 available, give the button its own line.",
      guess:
        "The phone might have wide margins or another panel. Use the 354 pixels inside the row. Add the two pieces and the gap.",
    },
  };
  let attempts = [];
  function remember() {
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          attempts,
          gate: $("#gateHelp").checked,
          song: $("#songHelp").checked,
        }),
      );
    } catch {
      $("#retention").textContent =
        "This browser can’t keep your choices through a reload. Save a copy before leaving. Custom names stay out of it.";
    }
  }
  function show() {
    for (const kind of ["gate", "song"]) {
      const last = attempts.findLast((a) => a.kind === kind);
      all("[data-" + kind + "]").forEach((b) => {
        b.setAttribute("aria-pressed", String(last?.pick === b.dataset[kind]));
      });
      const target = kind === "gate" ? $("#result") : $("#songResult");
      target.textContent = last?.feedback || "";
      if (kind === "song") $("#measure").hidden = !last;
    }
    $("#count").textContent = "(" + attempts.length + ")";
    $("#history").textContent =
      attempts
        .map((a, i) =>
          [
            i + 1 + ". " + a.question,
            a.options,
            "I chose " + a.chose,
            a.helped ? "I marked help." : "I didn’t mark help.",
            a.feedback,
          ].join("\n"),
        )
        .join("\n\n") || "Choose a gate or try the music player first.";
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (
      Array.isArray(saved?.attempts) &&
      saved.attempts.every(
        (a) =>
          a &&
          ["gate", "song"].includes(a.kind) &&
          Object.hasOwn(messages[a.kind], a.pick) &&
          [a.question, a.options, a.chose, a.feedback].every(
            (s) => typeof s === "string",
          ),
      )
    ) {
      attempts = saved.attempts;
      $("#gateHelp").checked = saved.gate === true;
      $("#songHelp").checked = saved.song === true;
    }
  } catch {}
  for (const kind of ["gate", "song"]) {
    const buttons = all("[data-" + kind + "]");
    $("#" + kind + "Help").onchange = remember;
    for (const b of buttons)
      b.onclick = () => {
        const context =
          kind === "gate"
            ? label($(".opening .lead")) +
              " " +
              label($(".pair [aria-pressed=true]")) +
              "."
            : label($("#songCase"));
        const pick = b.dataset[kind];
        attempts.push({
          kind,
          pick,
          question: context + " " + label($("#" + kind + "Question")),
          options: buttons.map(label).join(" / "),
          chose: label(b),
          helped: $("#" + kind + "Help").checked,
          feedback: messages[kind][pick],
        });
        remember();
        show();
        $("#wrote").textContent = "";
      };
  }
  $("#saveAnswers").onclick = () => {
    const content = $("#history").textContent;
    if (!attempts.length) {
      $("#wrote").textContent = content;
      return;
    }
    try {
      const file = new Blob(["Updraft · My choices\n\n" + content + "\n"], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Updraft-choices.txt";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      $("#wrote").textContent =
        "Look for Updraft-choices.txt in your downloads.";
    } catch {
      $("#wrote").textContent =
        "Select your choices above and copy them to a text file.";
    }
  };
  show();
  remember();
}
