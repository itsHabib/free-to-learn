(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = { from: 90, to: 106, start: 0, duration: 800 };
  const half = start.duration / 2;
  const atTap = position(start, half);
  const next = 92;
  const x = (f) => 130 + (f - 88) * 27;
  const format = (f) => String(Number(f.toFixed(1)));
  let answer = 0,
    animation;
  for (let i = 0; i <= 80; i++) {
    const tick = x(88 + i / 4),
      major = i % 8 === 0,
      h = major ? 30 : i % 4 === 0 ? 20 : 10;
    const label = major ? `<text x="${tick}" y="193">${88 + i / 4}</text>` : "";
    $("scale").insertAdjacentHTML(
      "beforeend",
      `<rect x="${tick - 1}" y="${155 - h}" width="2.5" height="${h}"/>${label}`,
    );
  }
  $("prior").setAttribute("transform", "translate(" + x(atTap) + ")");
  function draw(before, now) {
    const f = now ?? atTap;
    $("needle").setAttribute("transform", "translate(" + x(f) + ")");
    $("hand").setAttribute("transform", "rotate(" + (f - 98) * 13 + ")");
    $("fm").textContent = format(f) + " FM";
    $("prior").style.visibility = before ? "hidden" : "visible";
    $("gap").setAttribute("d", before ? "" : "M" + x(atTap) + " 112 H" + x(f));
    $("moment").textContent = before
      ? (now == null ? "Halfway · " : "Tuning · ") + format(f) + " MHz"
      : Math.abs(atTap - f) + " MHz jump";
    document
      .querySelector(".radio")
      .setAttribute(
        "aria-label",
        "Radio tuned to " + format(f) + " MHz. " + $("moment").textContent,
      );
  }
  draw(true);
  function demonstrate() {
    cancelAnimationFrame(animation);
    if (!answer) return;
    const move = redirect(start, half, next, answer === atTap);
    // A third guess teleports to the requested station.
    const destination = answer === next ? next : move.from;
    if (reduced.matches) return draw(false, destination);
    const zero = performance.now();
    function step(now) {
      const t = Math.max(0, (now - zero) / 1.8);
      if (t < half + 140) {
        draw(true, position(start, Math.min(half, t)));
        animation = requestAnimationFrame(step);
      } else draw(false, destination);
    }
    animation = requestAnimationFrame(step);
  }
  for (const b of document.querySelectorAll("[data-start]"))
    b.onclick = () => {
      answer = Number(b.dataset.start);
      for (const btn of document.querySelectorAll("[data-start]"))
        btn.setAttribute("aria-pressed", String(btn === b));
      $("reply").textContent =
        answer === atTap
          ? "Yes. The needle reached 98. Slide from there to 92 and it won’t skip."
          : answer === next
            ? "The listener wants 92, but starting there skips the last 6 MHz. Try the needle’s position at the tap."
            : "It jumps forward 8 MHz to a station it never reached. Try the needle’s position at the tap.";
      $("follow-up").hidden = answer !== atTap;
      $("again").disabled = false;
      demonstrate();
    };
  $("again").onclick = demonstrate;
  reduced.addEventListener("change", () => {
    if (reduced.matches) demonstrate();
  });
  const winter = $("winter");
  const paint = () =>
    drawTrail(
      winter,
      { tick: 41, span: 1100, rate: 60, lag: 0 },
      Trail.recipe(),
    );
  paint();
  new ResizeObserver(paint).observe(winter);
})();

(function () {
  const jobs = Array.from(document.querySelectorAll("[data-job]"));
  function pick(chosen) {
    jobs.forEach((button) => {
      const selected = button === chosen;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(button.dataset.job).hidden = !selected;
    });
  }
  function restore() {
    const chosen = jobs.find((job) => location.hash === "#" + job.dataset.job);
    if (chosen) pick(chosen);
  }
  for (const button of jobs)
    button.addEventListener("click", () => {
      pick(button);
      try {
        history.replaceState(null, "", "#" + button.dataset.job);
      } catch {}
    });
  restore();
  window.addEventListener("hashchange", restore);
})();
