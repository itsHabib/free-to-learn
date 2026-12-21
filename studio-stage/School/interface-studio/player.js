// Controls shared by the course and a saved, portable tracker.
(function (root) {
  "use strict";
  const M = root.Trail;
  const spanValues = [1200, 720, 480];
  const rateValues = [60, 30, 15];
  const lagValues = [0, 5, 10];
  const labels = {
    frame: ["Fixed centre", "Follow fox"],
    anchor: ["Drag the dot", "Pin the dot"],
    cover: ["Always on", "Hide behind tree"],
    clock: ["Count drawings", "Use time"],
    stamp: ["Newest picture", "Match report"],
    share: ["Send pixels", "Send time"],
  };
  const names = ["Camera", "Pointer", "Tree", "Motion", "Report", "Bookmark"];
  const start = { tick: 45, span: 1200, rate: 60, lag: 0 };
  const valid = (s, r) =>
    s &&
    r &&
    Number.isInteger(s.tick) &&
    s.tick >= 0 &&
    s.tick <= 100 &&
    spanValues.includes(s.span) &&
    rateValues.includes(s.rate) &&
    lagValues.includes(s.lag) &&
    M.keys.every((k) => typeof r[k] === "boolean");

  // A bookmark contains only the six rule switches, the clip time, sample rate and delay.
  // A receiving window is free to have another width. The last two digits catch simple copying mistakes.
  function bookmark(s, r) {
    if (!valid(s, r)) throw Error("Select a time and six rules first.");
    const body = [
      String(s.tick).padStart(3, "0"),
      rateValues.indexOf(s.rate),
      lagValues.indexOf(s.lag),
      ...M.keys.map((k) => Number(r[k])),
    ].join("");
    const check =
      Array.from(body).reduce((n, v, i) => n + (i + 1) * Number(v), 0) % 97;
    return (
      "FOX1-" +
      body.slice(0, 5) +
      "-" +
      body.slice(5) +
      "-" +
      String(check).padStart(2, "0")
    );
  }
  function decode(input) {
    const value = input.trim().toUpperCase();
    const bits = /^FOX1-(\d{3})([0-2])([0-2])-([01]{6})-(\d\d)$/.exec(value);
    if (!bits) return null;
    const state = {
      tick: Number(bits[1]),
      rate: rateValues[bits[2]],
      lag: lagValues[bits[3]],
      span: 480,
    };
    const rules = Object.fromEntries(
      M.keys.map((k, i) => [k, bits[4][i] === "1"]),
    );
    if (!valid(state, rules) || bookmark(state, rules) !== value) return null;
    return { state, rules };
  }

  function describe(s, f) {
    const x = Math.round(f.x * 10) / 10;
    if (f.missed)
      return `Shoulder at ${x}, outside the view from ${f.left} to ${f.left + s.span}.`;
    if (f.waiting)
      return "Waiting for the first report. The clip has started without a mark.";
    if (f.hidden && !f.visible)
      return `Tree covers the shoulder at ${x}. The mark is hidden.`;
    if (f.hidden && f.visible)
      return `The tree covers the shoulder at ${x}. The dot is still visible.`;
    if (!f.visible)
      return "The report points outside the view or behind the tree.";
    if (f.error > 0.05)
      return `Dot is ${Math.round(f.error * 10) / 10} units ${f.box.tip < f.local ? "left" : "right"} of the shoulder.`;
    return `Dot on shoulder at ${x}. The view starts at ${Math.round(f.left * 10) / 10}.`;
  }
  const showTime = (t) => (t / 10).toFixed(2) + " s";
  function mount(
    host,
    {
      state: seed = start,
      rules: initial = M.recipe(),
      controls = [],
      ruleKeys = [],
      compare = false,
      poster = false,
      readonly = false,
      change = () => {},
      onPlay = () => {},
    } = {},
  ) {
    const state = { ...seed },
      rules = { ...initial };
    if (!valid(state, rules)) throw Error("Invalid tracker settings.");
    const setting = (key, title, values, text) =>
      `<label>${title}<select data-control="${key}">${values.map((v, i) => `<option value="${v}">${text[i]}</option>`).join("")}</select></label>`;
    const panels = {
      span: setting("span", "View", spanValues, [
        "Wide · 1200",
        "Medium · 720",
        "Phone · 480",
      ]),
      rate: setting("rate", "Drawings per second", rateValues, [
        "60",
        "30",
        "15",
      ]),
      lag: setting("lag", "Report delay", lagValues, [
        "None",
        "0.5 seconds",
        "1 second",
      ]),
    };
    const switcher = (key) =>
      `<fieldset class="mode"><legend>${names[M.keys.indexOf(key)]}</legend><div>${labels[key].map((label, i) => `<button type="button" data-key="${key}" data-value="${i}">${label}</button>`).join("")}</div></fieldset>`;
    host.innerHTML = `<div class="trail-view ${poster ? "poster" : ""}">
 <div class="forest">
  <canvas role="img" class="ridge"></canvas>
  <div class="stamp"><span>Ridge 01</span><span data-picture></span></div>
 </div>
 <div class="tools">
 <button class="run" type="button" data-run>Play</button>
 <input type="range" min="0" max="100" step="1" aria-label="Position in the ten second clip" data-time>
 <output data-playhead></output>
 </div>
 ${poster ? "" : `<div class="readback"><p data-reading></p><div><button type="button" data-step="-1" aria-label="Step back one tenth of a second">−0.1</button><button type="button" data-step="1" aria-label="Step forward one tenth of a second">+0.1</button></div></div>`}
 </div>
 ${
   compare
     ? `<div class="second-screen">
 <div><strong>Friend’s screen</strong><span data-friend></span></div>
 <canvas role="img" class="friend"></canvas>
 <div class="time-key"><span>Your bar · 600 px</span><progress data-first max="100" aria-label="Your time"></progress>
 <span>Their bar · 300 px</span><progress data-second max="100" aria-label="Their time"></progress></div>
 <p data-compare></p></div>`
     : ""
 }
 ${
   controls.length || ruleKeys.length
     ? `<div class="instrument">
 <div class="parameters">${controls.map((k) => panels[k]).join("")}</div>
 <div class="switches">${ruleKeys.map(switcher).join("")}</div>
 </div>`
     : ""
 }`;
    const find = (q) => host.querySelector(q);
    const canvas = find(".ridge"),
      friend = find(".friend"),
      time = find("[data-time]"),
      run = find("[data-run]");
    const inputs = Array.from(host.querySelectorAll("[data-control]"));
    const toggles = Array.from(host.querySelectorAll("[data-key]"));
    const steps = Array.from(host.querySelectorAll("[data-step]"));
    let frame = 0,
      previous;
    const snapshot = () => ({ state: { ...state }, rules: { ...rules } });
    function paint(at = state.tick) {
      canvas.style.aspectRatio = state.span + "/" + M.height;
      canvas.classList.toggle("wide", state.span === M.width);
      canvas.style.setProperty(
        "--picture-width",
        (state.span / M.height) * 430 + "px",
      );
      const s = { ...state, tick: at };
      const f = root.drawTrail(canvas, s, rules);
      const reading = describe(s, f);
      const current = showTime(at);
      canvas.setAttribute(
        "aria-label",
        "Winter forest at " + showTime(f.image) + ". " + reading,
      );
      find("[data-picture]").textContent = showTime(f.image);
      time.value = String(Math.round(at));
      time.setAttribute("aria-valuetext", current);
      find("[data-playhead]").textContent = current;
      if (find("[data-reading]")) find("[data-reading]").textContent = reading;
      for (const button of steps)
        button.disabled =
          at + Number(button.dataset.step) < 0 ||
          at + Number(button.dataset.step) > M.ticks;
      if (compare) {
        const other = { ...s, span: s.span === 480 ? 1200 : 480, tick: f.next };
        friend.style.aspectRatio = other.span + "/" + M.height;
        const receipt = root.drawTrail(friend, other, rules);
        friend.setAttribute(
          "aria-label",
          "Second view at " +
            showTime(receipt.image) +
            ". " +
            describe(other, receipt),
        );
        find("[data-first]").value = at;
        find("[data-second]").value = f.next;
        find("[data-friend]").textContent = showTime(f.next);
        find("[data-compare]").textContent = rules.share
          ? `Same moment. Their handle sits at ${Math.round(at * 3)} pixels, yours at ${Math.round(at * 6)}.`
          : `You sent ${Math.round(at * 6)} pixels. Their bar reads ${showTime(f.next)}.${at > 50 ? " The handle hit the end." : ""}`;
      }
      previous = f;
      return f;
    }
    function sync() {
      for (const el of inputs) el.value = String(state[el.dataset.control]);
      for (const el of toggles) {
        el.setAttribute(
          "aria-pressed",
          String(rules[el.dataset.key] === Boolean(+el.dataset.value)),
        );
        if (readonly) el.disabled = true;
      }
      paint();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      run.textContent = state.tick >= 100 ? "Replay" : "Play";
    }
    function update(next = {}, patch = {}) {
      if (!valid({ ...state, ...next }, { ...rules, ...patch }))
        throw Error("Invalid tracker settings.");
      Object.assign(state, next);
      Object.assign(rules, patch);
      stop();
      sync();
      change(snapshot(), previous);
    }
    function play() {
      if (frame) {
        update();
        return;
      }
      if (state.tick >= 100) state.tick = 0;
      let last = -1;
      const begin = performance.now(),
        from = state.tick;
      run.textContent = "Pause";
      onPlay();
      function loop(now) {
        const elapsed = Math.max(0, now - begin) / 1000;
        const drawn = Math.floor(elapsed * state.rate);
        if (from + elapsed * 10 >= 100) {
          update({ tick: 100 });
          return;
        }
        if (drawn !== last) {
          const tick = from + (drawn / state.rate) * 10;
          state.tick = Math.round(tick);
          paint(tick);
          last = drawn;
        }
        frame = requestAnimationFrame(loop);
      }
      frame = requestAnimationFrame(loop);
    }
    run.onclick = play;
    time.oninput = () => update({ tick: Number(time.value) });
    for (const el of inputs)
      el.onchange = () => update({ [el.dataset.control]: +el.value });
    for (const el of toggles)
      el.onclick = () =>
        update({}, { [el.dataset.key]: Boolean(+el.dataset.value) });
    for (const el of steps)
      el.onclick = () =>
        update({
          tick: Math.max(
            0,
            Math.min(100, state.tick + Number(el.dataset.step)),
          ),
        });
    const observer = new ResizeObserver(() => {
      if (!frame) paint();
    });
    observer.observe(canvas);
    if (friend) observer.observe(friend);
    function blur() {
      if (document.hidden && frame) update();
    }
    document.addEventListener("visibilitychange", blur);
    sync();
    stop();
    return {
      update,
      snapshot,
      get observation() {
        return previous;
      },
      destroy() {
        stop();
        observer.disconnect();
        document.removeEventListener("visibilitychange", blur);
      },
    };
  }
  root.Tracker = {
    mount,
    valid,
    bookmark,
    decode,
    start,
    names,
    labels,
    describe,
    showTime,
  };
})(globalThis);
