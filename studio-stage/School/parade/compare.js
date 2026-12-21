(() => {
  const get = (id) => document.getElementById(id);
  const shots = {
    bright: [
      80,
      0,
      "At 80, both lamps on the right read 32. This view cannot tell the two rules apart. Try 40.",
    ],
    dim: [
      40,
      0,
      "At 40, the right lamp in A has switched off. In B, it still lights the gold. Now turn left with both main lamps at 40.",
    ],
    turn: [
      40,
      -30,
      "At 40, the right lamp in A is still off. The mask turned its star toward the main lamp. Trusting this view alone could hide a broken rule.",
    ],
  };
  function pair(name) {
    for (const btn of document.querySelectorAll("[data-test]"))
      btn.setAttribute("aria-pressed", String(btn.dataset.test === name));
    const [power, angle, text] = shots[name];
    // Reuse the real render target. Restore the visitor's shot before painting.
    try {
      for (const key of ["a", "b"]) {
        const fill = Desk.at(key, power);
        const settings = Desk.setup(power, fill, angle);
        Desk.stage(settings);
        const mask = Desk.visible(),
          w = mask.width;
        const { x, y, rgb } = Desk.imageMark("star", settings);
        const frame = get("shot-" + key),
          ctx = frame.getContext("2d");
        ctx.fillStyle = "#10363b";
        ctx.fillRect(0, 0, frame.width, frame.height);
        ctx.drawImage(
          mask,
          w * (x - 0.108),
          w * (y - 0.101),
          w * 0.216,
          w * 0.167,
          0,
          0,
          frame.width,
          frame.height,
        );
        get("reading-" + key).textContent = "Fill " + fill;
        const patch = get("swatch-" + key);
        patch.style.setProperty("--tone", "rgb(" + rgb.join(",") + ")");
        patch.textContent = key.toUpperCase() + " · " + rgb.join(" ");
        frame.setAttribute(
          "aria-label",
          `Idea ${key.toUpperCase()}, patch under the right eye. Main ${power}, fill ${fill}, angle ${angle} degrees.`,
        );
      }
    } finally {
      Desk.refresh();
    }
    get("compare").textContent = text;
  }
  for (const btn of document.querySelectorAll("[data-test]"))
    btn.onclick = () => pair(btn.dataset.test);
  get("try60").onclick = () => {
    Desk.set(60, "b", 0);
    get("main").focus({ preventScroll: true });
    get("poster").scrollIntoView();
  };
  const attempts = [];
  const answers = {};
  function rememberAnswer(id, i) {
    const box = get(id);
    const options = Array.from(box.querySelectorAll("button"));
    for (const [j, button] of options.entries())
      button.setAttribute("aria-pressed", String(j === i));
    answers[id] = i;
  }
  let revealed = false;
  get("reveal").addEventListener("toggle", () => {
    if (get("reveal").open) revealed = true;
  });
  function question(id, correct, feedback) {
    const box = get(id);
    const options = Array.from(box.querySelectorAll("button"));
    options.forEach((button, i) => {
      button.onclick = () => {
        rememberAnswer(id, i);
        const right = i === correct;
        const answer = (right ? "Yes. " : "Try again. ") + feedback[i];
        box.querySelector(".feedback").textContent = answer;
        attempts.push(
          [
            box.querySelector("legend").textContent.trim(),
            "Choices · " + options.map((b) => b.textContent).join(" / "),
            "I chose " + button.textContent,
            get("help").checked
              ? "I marked that I had help."
              : "I did not mark help.",
            revealed ? "I opened the replies first." : "Replies still closed.",
            answer,
          ].join("\n"),
        );
        get("tried").textContent =
          attempts.length +
          " choice" +
          (attempts.length === 1 ? "" : "s") +
          " in this tab. Save a copy before you close it.";
        keep();
      };
    });
  }
  question("judge", 2, [
    "A turn alone can light the star. Face forward at 40 and compare the right lamp readings.",
    "At 40, A still says zero. The turn lets the main lamp reach the star. What happens when you face forward?",
    "B keeps the fill at 16 when the main reads 40. A relies on the main lamp reaching the star in this pose.",
  ]);
  question("sixty", 1, [
    "12 is one fifth of 60. You need two fifths.",
    "Four tenths of 60 is 24. Now try it in the lighting desk.",
    "32 fits the earlier shot at 80. Take four tenths of the new power, 60.",
  ]);
  get("note").onclick = () => {
    if (!attempts.length) {
      get("tried").textContent =
        "Choose an answer first. You can save your choices even if you are unsure.";
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "Night Parade · Free to Learn\n\n",
          attempts.map((s, i) => "Attempt " + (i + 1) + "\n" + s).join("\n\n"),
          "\n\nCurrent lighting code · ",
          get("code").textContent,
          "\n",
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    a.download = "Night-Parade-notes.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  const slider = get("strength"),
    trial = get("trial");
  let mixFrame = null;
  function relight() {
    const fill = +slider.value;
    get("level").value = fill;
    slider.style.setProperty("--progress", 1.25 * fill + "%");
    const read = get("colorNote");
    for (const btn of document.querySelectorAll("[data-strength]"))
      btn.setAttribute("aria-pressed", String(+btn.dataset.strength === fill));
    const ctx = trial.getContext("2d");
    const params = Desk.setup(80, fill, 0);
    try {
      Desk.stage(params);
      ctx.clearRect(0, 0, trial.width, trial.height);
      ctx.drawImage(Desk.visible(), 0, 0, trial.width, trial.height);
    } finally {
      Desk.refresh();
    }
    const words =
      fill === 0
        ? "Only the left lamp is on. In this pose it misses most of the star."
        : fill === 32
          ? "The right cheek sits in shade. That change from light to dark helps the nose look round."
          : fill === 80
            ? "The fill has a cool tint. At full strength, its reflection makes parts of the star almost white. The cheek picks up the blue."
            : `The fill is ${Math.round((100 * fill) / 80)}% of the main lamp. Can you see a change in brightness across the face?`;
    read.textContent = words;
    trial.setAttribute("aria-label", `Main 80, fill ${fill}. ${words}`);
  }
  function change() {
    cancelAnimationFrame(mixFrame);
    mixFrame = requestAnimationFrame(relight);
  }
  slider.addEventListener("input", change);
  for (const btn of document.querySelectorAll("[data-strength]"))
    btn.onclick = () => {
      slider.value = btn.dataset.strength;
      change();
    };
  get("useMix").onclick = () => {
    Desk.openCode("FIG1-80-" + slider.value + "-C0");
    get("tag").focus({ preventScroll: true });
    get("souvenir").scrollIntoView();
  };
  // Back and Reload must keep each answer with its original feedback.
  // Remember a shot and its rule separately. A and B look identical at 80.
  const key = "ftl.night-parade.1." + location.pathname;
  let canSave = true;
  function unavailable() {
    canSave = false;
    get("memory").textContent =
      "This tab couldn’t save the workshop. Save your attempts and picture before leaving or reloading.";
  }
  function keep() {
    if (!canSave) return;
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          attempts,
          answers,
          revealed,
          help: get("help").checked,
          feedback: ["judge", "sixty"].map(
            (id) => get(id).querySelector(".feedback").textContent,
          ),
          code: get("code").textContent,
          caption: get("tag").value,
          lamp: document.querySelector("[data-light][aria-pressed=true]")
            .dataset.light,
          shot: document.querySelector("[data-test][aria-pressed=true]").dataset
            .test,
          fill: slider.value,
        }),
      );
    } catch {
      unavailable();
    }
  }
  function recover() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (!saved) return;
      if (
        !Array.isArray(saved.attempts) ||
        !saved.attempts.every((a) => typeof a === "string") ||
        typeof saved.caption !== "string" ||
        !Object.hasOwn(shots, saved.shot) ||
        !["a", "b", "off", "saved"].includes(saved.lamp) ||
        !Desk.openCode(saved.code)
      )
        return unavailable();
      attempts.push(...saved.attempts);
      if (attempts.length)
        get("tried").textContent =
          attempts.length +
          " saved in this tab. Your first choice and revisions are in the download.";
      for (const [i, id] of ["judge", "sixty"].entries()) {
        const pick = saved.answers[id];
        if (![0, 1, 2].includes(pick)) continue;
        rememberAnswer(id, pick);
        get(id).querySelector(".feedback").textContent = saved.feedback[i];
      }
      revealed = !!saved.revealed;
      get("help").checked = !!saved.help;
      get("tag").value = saved.caption.slice(0, 38);
      slider.value = saved.fill;
      Desk.set(get("main").value, saved.lamp, get("angle").value);
      return saved.shot;
    } catch {
      unavailable();
    }
  }
  const shot = recover();
  pair(shot || "dim");
  relight();
  window.addEventListener("pagehide", keep);
  // The browser may restore form controls after a history navigation.
  window.addEventListener("pageshow", () =>
    requestAnimationFrame(Desk.refresh),
  );
})();

document.getElementById("copyTask").onclick = async () => {
  const task = document.getElementById("brief");
  const output = document.getElementById("taken");
  try {
    await navigator.clipboard.writeText(task.textContent);
    output.textContent =
      "Copied the task. Share it with the extracted starter folder.";
  } catch {
    const selection = window.getSelection(),
      span = document.createRange();
    span.selectNodeContents(task);
    selection.removeAllRanges();
    selection.addRange(span);
    output.textContent = "Copy the selected task.";
  }
};
