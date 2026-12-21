(() => {
  const $ = (id) => document.getElementById(id);
  const clock = (minutes) => {
    const h = Math.floor(minutes / 60);
    return (
      (h % 12 || 12) +
      ":" +
      String(minutes % 60).padStart(2, "0") +
      (h < 12 ? " am" : " pm")
    );
  };
  let role = "singer";
  let encore = 7;
  let worked = false;
  function draw() {
    const crew = role === "crew";
    for (const [id, active] of Object.entries({
      crew,
      singer: !crew,
      yours: !worked,
      worked,
      seven: encore === 7,
      twelve: encore === 12,
    }))
      $(id).setAttribute("aria-pressed", String(active));
    $("cats").classList.toggle("crew", crew);
    $("cats").alt = crew
      ? "The crew cat in headphones coils a cable above a flight case."
      : "A tabby sings into a silver microphone and strums a guitar.";
    $("reader").textContent = crew ? "Crew" : "Singer";
    // Work back from closing time just as we worked back from moonrise.
    // Packing replaces setup. The song replaces the walk. The agent
    // only decides the reading order.
    const close = Number($("curfew").value);
    const [sing, pack] = shotOrder(close, encore, 15, false).map(
      (entry) => entry.time,
    );
    const labels = new Map([
      [sing, "Start singing"],
      [pack, "Start packing"],
      [close, "Hall closes"],
    ]);
    const output = $("clocks");
    output.replaceChildren();
    $("fault").hidden = true;
    try {
      const order = (worked ? recordedOrder : cueOrder)(
        role,
        sing,
        pack,
        close,
      );
      if (
        !Array.isArray(order) ||
        order.length !== 3 ||
        new Set(order).size !== 3 ||
        !order.every((time) => labels.has(time))
      ) {
        throw Error("Return each of the three time numbers once.");
      }
      for (const time of order) {
        const pair = document.createElement("div");
        const term = document.createElement("dt");
        const value = document.createElement("dd");
        term.textContent = labels.get(time);
        const [digits, period] = clock(time).split(" ");
        const suffix = document.createElement("span");
        suffix.textContent = " " + period;
        value.append(digits, suffix);
        pair.append(term, value);
        output.append(pair);
      }
      const expected = crew ? [pack, close, sing] : [sing, pack, close];
      let cue;
      if (order[0] !== expected[0]) {
        cue =
          (crew ? "The crew" : "The singer") +
          " needs " +
          clock(expected[0]) +
          " first. " +
          (worked ? "Check the worked file." : "Compare Worked version.");
      } else if (order[1] !== expected[1]) {
        cue =
          "The first time fits. Which comes next? Check " +
          labels.get(expected[1]) +
          ".";
      } else if (!crew) {
        cue =
          "The singer’s time leads. Switch to Crew. Should the same time stay first?";
      } else {
        cue =
          "Packing starts at " +
          clock(pack) +
          ". Change the length of the song. Which time moves?";
      }
      $("hint").textContent = cue;
    } catch (error) {
      output.replaceChildren();
      $("fault").hidden = false;
      $("fault").textContent =
        (worked ? "Worked version" : "Check cueOrder in job.js") +
        " · " +
        String(error.message || error);
      $("hint").textContent = worked
        ? "Try a fresh practice copy."
        : "Switch to Worked version to compare, then inspect your file.";
    }
  }
  function control(id, action) {
    $(id).onclick = () => {
      action();
      draw();
    };
  }
  control("crew", () => {
    role = "crew";
  });
  control("singer", () => {
    role = "singer";
  });
  control("seven", () => {
    encore = 7;
  });
  control("twelve", () => {
    encore = 12;
  });
  control("worked", () => {
    worked = true;
  });
  control("yours", () => {
    worked = false;
  });
  $("curfew").onchange = draw;
  // Show the same schedule. The preview changes only the space and type.
  $("pocket").onclick = () => {
    const narrow = $("ticket").classList.toggle("pocket");
    $("pocket").setAttribute("aria-pressed", String(narrow));
  };

  // Fixed observations for one input. No transcripts or reply code run here.
  const observations = [
    [
      "First on screen",
      "9:38 pm",
      "Our example put departure first for a photographer at home and setup first at the lookout. The AI copied the type and wrote two fixed times. There was no way to switch to the crew or change the song.",
    ],
    [
      "First time returned",
      "9:33 pm",
      "We supplied the page. We asked for one function, a piece of code that takes the inputs and gives us back the times in order. The crew got the singer’s start. The singer saw the closing time twice.",
    ],
    [
      "First time returned",
      "9:33 pm",
      "We showed it both mistakes and pointed to the photographer’s code. It rewrote the math. The crew still saw the singer’s time first.",
    ],
    [
      "First time returned",
      "9:45 pm",
      "We kept the calculation in the page. We asked only which time to show first. It put packing first and moved the singer’s time to the end. Try the worked version with a different closing time.",
    ],
  ];
  function select(index) {
    for (const button of document.querySelectorAll("[data-take]"))
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.take) === index),
      );
    const [label, time, finding] = observations[index];
    $("test-label").textContent = label;
    $("test-time").textContent = time;
    $("test-time").classList.toggle("ok", index === 3);
    $("finding").textContent = finding;
  }
  for (const button of document.querySelectorAll("[data-take]"))
    button.onclick = () => select(Number(button.dataset.take));
  select(0);
  draw();
})();
