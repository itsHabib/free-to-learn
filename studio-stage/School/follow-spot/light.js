function lightDesk() {
  const $ = (id) => document.getElementById(id);
  const clock = $("clock");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let run,
    raf = 0,
    preview = false;
  const fmt = (n) => Number(n.toFixed(2));
  function draw(time, before = false) {
    const { frame, last } = run;
    const f = frame(time);
    const atCue = time === last.time;
    const x = before ? last.visible : f.spot;
    const live = x !== null;
    $("ms").textContent = time + " ms";
    $("percent").textContent = preview
      ? "?"
      : live
        ? fmt(x) + "%"
        : "No target";
    clock.value = time;
    clock.setAttribute(
      "aria-valuetext",
      time + " milliseconds, " + $("percent").textContent,
    );
    const phase = before
      ? "Before cue"
      : atCue
        ? "At cue"
        : time === run.stop
          ? "Finish"
          : !f.step
            ? "First move"
            : "After cue " + f.step;
    $("phase").textContent = phase;
    $("stopped").hidden = live;
    $("shine").style.display = live ? "" : "none";
    $("mark").hidden = !live;
    if (live) {
      $("mark").style.left = x + "%";
      const rail = 600 + (x * 12 - 600) * 0.82;
      $("beam").setAttribute(
        "d",
        `M${rail - 31} 0 L${rail + 31} 0 L${x * 12 + 138} 518 Q${x * 12} 551 ${x * 12 - 138} 518Z`,
      );
      $("pool").setAttribute("cx", x * 12);
    }
    const showOld = !before && atCue && (!live || last.gap >= 1e-7);
    $("ghost").style.display = showOld ? "" : "none";
    $("ghost").setAttribute("cx", last.visible * 12);
    $("caption").textContent = preview
      ? "The arrow marks the light just before the request for Keys. Positions measure how far across the stage the light has traveled from the left."
      : !live
        ? "The trip needs a usable " +
          last.fault +
          " value. The player has stopped."
        : showOld
          ? "The dotted ring marks the last position. The new beam starts " +
            (last.gap < 0.01 ? "less than 0.01" : fmt(last.gap)) +
            " points away."
          : before
            ? "Right before the request, the light is at " +
              fmt(last.visible) +
              "% of the stage width."
            : atCue
              ? last.matches
                ? "The new beam starts where the last one stopped."
                : "The position lines up. Check the returned " +
                  last.fault +
                  " value before taking the change."
              : "Drag the time control. Choose Before and At cue to compare the two readings at " +
                last.time +
                " ms.";
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
    $("play").textContent = reduced.matches
      ? "Step 50 ms"
      : "Replay at ⅓ speed";
  }
  function seek(ms, before = false) {
    pause();
    draw(ms, before);
  }
  clock.oninput = () => seek(Number(clock.value));
  $("before").onclick = () => seek(run.last.time, true);
  $("jump").onclick = () => seek(run.last.time);
  $("end").onclick = () => seek(run.stop);
  reduced.addEventListener("change", pause);
  window.addEventListener("pagehide", pause);

  $("play").onclick = () => {
    if (raf) {
      pause();
      return;
    }
    if (reduced.matches) {
      seek(
        +clock.value === run.stop ? 0 : Math.min(+clock.value + 50, run.stop),
      );
      return;
    }
    const start = performance.now();
    $("play").textContent = "Pause";
    const tick = (now) => {
      const time = Math.min(
        run.stop,
        Math.max(0, Math.floor((now - start) / 30) * 10),
      );
      draw(time);
      if (time === run.stop) pause();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  return function setScene(scene, rule, first = false, measure = position) {
    preview = first;
    run = Show.rehearse(scene, rule, measure);
    $("scene").textContent = run.name;
    $("jump").textContent = run.records.length > 1 ? "Last cue" : "At cue";
    $("clock").max = run.stop;
    for (const el of [clock, document.querySelector(".playback")])
      el.hidden = first;
    seek(run.last.time, first);
    return run;
  };
}
