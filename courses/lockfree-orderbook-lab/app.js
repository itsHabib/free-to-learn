(() => {
  "use strict";
  const lab = globalThis.LockfreeLab;
  const $ = (selector) => document.querySelector(selector);
  const lessons = globalThis.labLessons;
  const main = $("#lesson");
  const key = "ftl-orderbook-attempts-v1";
  const version = "1.0";
  let activeStage3d = null;
  let attempts = [],
    saveWarning = "";
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(saved)) throw Error("Unexpected format");
    attempts = saved;
  } catch {
    saveWarning =
      "Progress is available in this tab only. Browser storage could not be read.";
  }
  const num = (n) => String(n).padStart(2, "0");
  const escape = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const buildSteps = [
    "Move tail past the unused bytes and compare ownership transfers.",
    "Build the mask that reuses all N slots in order.",
    "Make the trace publish the payload when an acquire reads the release.",
    "Delay the losing producer so it misses the next two retries.",
    "Keep a retired slot off the free list while an older reader can see it.",
    "Insert a new order behind earlier orders at the same price.",
    "Stop before the book changes when the outbound ring is full.",
    "Convert the nearest-rank percentile into a zero-based sample index.",
  ];
  const alts = [
    "Core A points to head at bytes 0–7. Core B points to tail at bytes 8–15 of the same 64-byte line.",
    "Slot 0 is free. Slots 1, 2 and 3 still hold tickets 1, 2 and 3.",
    "The writer stores 42 in a slot and then sets the ready flag to 1.",
    "Writers A and B both expect ticket 7 at the shared counter.",
    "The free-list head starts at A, changes to B and returns to A.",
    "In arrival order, Ada offers two at 101, Ben two at 100 and Cy two at 100.",
    "The input ring leads to a single book writer and then to the reply ring.",
    "There are 100 requests. Numbers 25, 50, 75 and 100 have an extra transfer.",
  ];
  const figures = [
    "Counter layout",
    "Ticket to slot",
    "Writer and reader",
    "Two claimants",
    "Free-list history",
    "Waiting sell orders",
    "Command path",
    "Request sample",
  ];
  $(".skip").addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
    main.scrollIntoView({ block: "start" });
  });
  function lessonNumber() {
    const m = /^#lesson-([1-8])$/.exec(location.hash);
    return m ? Number(m[1]) : 1;
  }
  function history(n, stage) {
    return attempts.filter(
      (a) => a && a.n === n && a.stage === stage && a.version === version,
    );
  }
  function done(n) {
    return (
      history(n, "transfer").some((a) => a.correct) &&
      (n !== 8 || history(n, "repair").some((a) => a.correct))
    );
  }
  function updateNav(n) {
    $("#course-list").innerHTML = lessons
      .map((l, i) => {
        const k = i + 1;
        return (
          '<a href="#lesson-' +
          k +
          '" ' +
          (k === n ? 'aria-current="page"' : "") +
          '><span class="num">' +
          num(k) +
          "</span>" +
          escape(l.name) +
          (done(k) ? '<span aria-label="complete">✓</span>' : "") +
          "</a>"
        );
      })
      .join("");
    const count = lessons.filter((_, i) => done(i + 1)).length;
    $("#progressText").textContent = count + " / 8 complete";
    $(".segments").innerHTML = lessons
      .map((_, i) => '<i class="' + (done(i + 1) ? "done" : "") + '"></i>')
      .join("");
  }
  function choiceMarkup(l, stage) {
    const q = stage === "prediction" ? l.question : l.transfer,
      options = stage === "prediction" ? l.choices : l.fixes;
    return (
      '<section class="' +
      stage +
      '" data-stage="' +
      stage +
      '"><div class="step-label">' +
      (stage === "prediction"
        ? "Make a prediction"
        : "Test your understanding") +
      "</div><h2>" +
      escape(q) +
      '</h2><div class="choices">' +
      options
        .map(
          (o, i) =>
            '<button type="button" data-choice="' +
            i +
            '" aria-pressed="false"><span class="letter" aria-hidden="true">' +
            String.fromCharCode(65 + i) +
            "</span>" +
            escape(o) +
            "</button>",
        )
        .join("") +
      '</div><div class="response" role="status"></div></section>'
    );
  }
  function renderResponse(n, stage) {
    const list = history(n, stage);
    if (!list.length) return;
    const latest = list[list.length - 1],
      box = $('[data-stage="' + stage + '"]'),
      label =
        stage === "transfer" && latest.correct
          ? done(n)
            ? "Lesson complete. "
            : "Correct. Replay the successful repair above to finish the exam. "
          : latest.correct
            ? "That prediction holds. "
            : "Look again. ";
    for (const button of box.querySelectorAll("[data-choice]"))
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.choice) === latest.choice),
      );
    const response = box.querySelector(".response");
    response.classList.toggle("wrong", !latest.correct);
    response.textContent =
      label +
      (stage === "prediction" ? lessons[n - 1].reason : lessons[n - 1].why);
  }
  function mountCache(host) {
    let padding = 0,
      cache = new lab.CacheSim(padding),
      next = 0,
      opCount = 0,
      note =
        "Both cores start without a copy. Step a write to fetch the first line.",
      last = "";
    const states = { M: "Modified", E: "Exclusive", S: "Shared", I: "Invalid" };
    function draw() {
      const active = document.activeElement?.dataset.cache;
      const trial = lab.queueTrial(padding);
      const lines = padding ? [0, 1] : [0];
      const strips = lines
        .map((line) => {
          const cells = Array.from({ length: 64 }, (_, i) => {
            const offset = line * 64 + i;
            const type =
              offset < 8
                ? "head"
                : offset >= 8 + padding && offset < 16 + padding
                  ? "tail"
                  : padding && offset < 64
                    ? "pad"
                    : "";
            return '<i class="byte ' + type + '"></i>';
          }).join("");
          return (
            '<div class="line-title">Line ' +
            line +
            " · bytes " +
            64 * line +
            "–" +
            (64 * line + 63) +
            '</div><div class="bytes" aria-label="64 byte positions">' +
            cells +
            "</div>"
          );
        })
        .join("");
      const rows = lines
        .map(
          (line) =>
            "<tr><th>" +
            line +
            "</th>" +
            cache
              .states(line)
              .map((s) => "<td>" + s + " · " + states[s] + "</td>")
              .join("") +
            "</tr>",
        )
        .join("");
      host.innerHTML =
        '<div class="panel"><div class="seg"><strong>Gap after head</strong>' +
        [0, 56]
          .map(
            (p) =>
              '<button data-cache="pad' +
              p +
              '" aria-pressed="' +
              (p === padding) +
              '">' +
              p +
              " B padding</button>",
          )
          .join("") +
        "</div>" +
        strips +
        '<div class="legend"><span><i class="dot head"></i>head · 0–7</span><span><i class="dot tail"></i>tail · ' +
        (8 + padding) +
        "–" +
        (15 + padding) +
        "</span>" +
        (padding ? '<span><i class="dot pad"></i>unused · 8–63</span>' : "") +
        "</div>" +
        '<p class="note">Each core keeps a small local cache, called L1. A first read can fetch from the larger shared cache, L3. Read head with A and then B to see a clean copy become shared. A write gives one core ownership.</p>' +
        '<table class="statetable"><caption class="line-title">Copies held by each core</caption><thead><tr><th>Line</th><th>Core A</th><th>Core B</th></tr></thead><tbody>' +
        rows +
        "</tbody></table>" +
        '<div class="controls"><button class="primary" data-cache="write">Step write · ' +
        (next ? "B / tail" : "A / head") +
        '</button><button data-cache="readA">A reads head</button><button data-cache="readB">B reads head</button><button data-cache="reset">Reset trace</button></div>' +
        '<p class="trace-read" role="status">' +
        escape(note) +
        '</p><p class="note">Writes taking ownership from a peer in your trace: ' +
        cache.bounces +
        ".</p>" +
        '<h3 class="alt-writes-head">The same 100 alternating writes</h3><p class="note">This run starts with warm counters. The totals below use the selected layout.</p>' +
        '<div class="metrics"><div><strong>' +
        trial.multiplier.toFixed(1) +
        "×</strong>throughput</div><div><strong>" +
        trial.cycles.toLocaleString("en-US") +
        "</strong>total cycles</div><div><strong>" +
        trial.bounces +
        "</strong>transfers</div></div>" +
        '<details><summary>Read the states and timing model</summary><div class="detail-body"><p>M means a core owns a changed copy. E means it holds the only clean copy. S means both can read clean copies. I means the local copy is invalid. Together these states are called MESI.</p><p>A local L1 cache hit costs 4 modeled cycles. Fetching from the larger shared L3 cache costs 36. Contacting the other core costs 42. Each update adds 6 cycles of work. After warmup, 48 cycles per update divided by 10 gives 4.8×. Actual hardware, line sizes and timings vary.</p><p>Here only the two counter writers are timed. A full queue also reads the other cursor and transfers payloads.</p></div></details></div>';
      if (active)
        host
          .querySelector('[data-cache="' + active + '"]')
          ?.focus({ preventScroll: true });
    }
    host.addEventListener("click", (e) => {
      const id = e.target.closest("[data-cache]")?.dataset.cache;
      if (!id) return;
      if (id === "reset" || id.startsWith("pad")) {
        if (id.startsWith("pad")) padding = Number(id.slice(3));
        if (activeStage3d) activeStage3d.update({ ordered: padding === 56 });
        cache = new lab.CacheSim(padding);
        next = 0;
        opCount = 0;
        last = "";
        note = "Fresh trace. Both cores start without a copy.";
      } else {
        const core = id === "write" ? next : Number(id === "readB"),
          field = id === "write" && core ? "tail" : "head";
        const line = lab.lineOf(cache.offsets[field]),
          before = cache.states(line).join("/");
        const event = cache.access(
          core,
          id === "write" ? "write" : "read",
          field,
        );
        last = event.states.join("/");
        note =
          "#" +
          ++opCount +
          " · " +
          (core ? "B" : "A") +
          (id === "write" ? " writes " : " reads ") +
          field +
          " · line " +
          line +
          " · " +
          before +
          " → " +
          last +
          " · " +
          event.source +
          " · " +
          event.cycles +
          " access cycles.";
        if (id === "write") next = 1 - next;
      }
      draw();
    });
    draw();
  }
  function openLab(n) {
    const extra = $("#after");
    if (!extra.hidden) return;
    extra.hidden = false;
    if (n === 1) mountCache($("#workspace"));
    else lab.mountWorkspace(n, $("#workspace"));
    renderResponse(n, "transfer");
  }
  function mountHero3d(n) {
    if (activeStage3d) {
      activeStage3d.destroy();
      activeStage3d = null;
    }
    if (![1, 2, 3, 6].includes(n) || typeof lab.mountLockfree3dStage !== "function") return;
    const card = document.createElement("section");
    card.className = "lf-3d-card";
    card.innerHTML =
      '<div class="step-label">Interactive 3D Ring Buffer &amp; Order-Book Stage</div>' +
      '<div class="lf-3d-mount"></div>' +
      '<div class="lf-3d-controls">' +
      '<button type="button" data-lf="push">Producer Write (+1)</button>' +
      '<button type="button" data-lf="pop">Consumer Read (+1)</button>' +
      '<button type="button" data-lf="barrier" aria-pressed="true">Acquire/Release Barrier</button>' +
      '<button type="button" data-lf="relaxed" aria-pressed="false">Torn Relaxed Read</button>' +
      "</div>";
    const pred = main.querySelector('[data-stage="prediction"]');
    if (pred) main.insertBefore(card, pred);
    else main.append(card);
    let head = 5, tail = 2, ordered = n !== 3;
    const stage3d = lab.mountLockfree3dStage(card.querySelector(".lf-3d-mount"), {
      capacity: 8, head, tail, ordered, bids: [3, 2, 1], asks: [2, 3, 1],
    });
    activeStage3d = stage3d;
    const syncButtons = () => {
      card.querySelector('[data-lf="barrier"]').setAttribute("aria-pressed", String(ordered));
      card.querySelector('[data-lf="relaxed"]').setAttribute("aria-pressed", String(!ordered));
    };
    syncButtons();
    card.addEventListener("click", (e) => {
      const act = e.target.closest("[data-lf]")?.dataset.lf;
      if (!act) return;
      if (act === "push") {
        if ((head - tail) < 8) head++;
        else tail++;
      } else if (act === "pop") {
        if (tail < head) tail++;
      } else if (act === "barrier") {
        ordered = true;
      } else if (act === "relaxed") {
        ordered = false;
      }
      syncButtons();
      stage3d.update({ head, tail, ordered });
    });
  }
  function display(focus = false) {
    const n = lessonNumber(),
      l = lessons[n - 1];
    updateNav(n);
    $("#course-list").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    main.innerHTML =
      '<div class="eyebrow"><span class="signal"></span>Lesson ' +
      num(n) +
      ' / 08 <span aria-hidden="true">·</span> ' +
      escape(l.group) +
      "</div><h1>" +
      escape(l.title) +
      '</h1><p class="lead">' +
      escape(l.intro) +
      "</p>" +
      '<figure class="figure"><div class="diagram-head"><span class="schem"><span class="trace-symbol" aria-hidden="true"></span>' +
      escape(figures[n - 1]) +
      "</span><b>FIG. " +
      num(n) +
      '</b></div><div class="figure-body"><img src="figures/' +
      num(n) +
      '.svg" alt="' +
      escape(alts[n - 1]) +
      '"></div><figcaption>' +
      escape(l.caption) +
      "</figcaption></figure>" +
      choiceMarkup(l, "prediction") +
      '<div id="after" hidden><section class="section"><div class="step-label">Hands-on lab</div><h2>' +
      escape(
        [
          "Trace line ownership",
          "Run the ring",
          "Step the handoff",
          "Race two writers",
          "Delay slot reuse",
          "Operate the book",
          "Step the pipeline",
          "Repair the tail",
        ][n - 1],
      ) +
      "</h2><p>" +
      escape(l.task) +
      '</p><div class="workspace" id="workspace"></div></section>' +
      '<section class="section"><div class="step-label">Build the engine</div><h2>' +
      escape(
        [
          "Place the counters",
          "Map a ticket to a slot",
          "Order the handoff",
          "Retry a claim",
          "Protect a paused reader",
          "Keep the waiting order",
          "Reserve room for a reply",
          "Calculate the rank",
        ][n - 1],
      ) +
      "</h2><p>" +
      escape(l.rule) +
      '</p><details class="build-card"><summary>Edit your own implementation</summary><p>With Node.js installed, open a terminal in the course folder. Run the first command once to create your own editable engine.</p><pre>node build-lab.cjs start</pre><p>In <code>my-engine/' +
      l.source +
      "</code>, find TODO " +
      n +
      ". " +
      escape(buildSteps[n - 1]) +
      " Run this check after your edit.</p><pre>node build-lab.cjs check " +
      n +
      "</pre><p>After lesson 8, run <code>node build-lab.cjs check</code> to check the whole engine together.</p></details>" +
      "<details><summary>Inspect the worked example</summary><pre>" +
      escape(l.code) +
      '</pre><a href="' +
      l.source +
      '">Read ' +
      l.source +
      "</a></details></section>" +
      choiceMarkup(l, "transfer") +
      '</div><div class="footnav">' +
      (n > 1
        ? '<a href="#lesson-' + (n - 1) + '">← Previous lesson</a>'
        : "<span>Lesson 01 of 08</span>") +
      (n < 8
        ? '<a href="#lesson-' +
          (n + 1) +
          '">Next · ' +
          escape(lessons[n].name) +
          " →</a>"
        : '<a href="#lesson-1">Return to lesson 1</a>') +
      '</div><div class="course-footer"><details><summary>About this course &amp; sources</summary><p>Free to Learn: Build a Zero-Allocation Lock-Free Ring Buffer &amp; Order-Book Matcher. For programmers familiar with arrays and variables. Every lesson runs offline. Progress counts completed transfer questions. The exam also requires a successful repair.</p><p>All three engine files and an optional editable starter ship with the course. See <a href="README.md">the course guide and technical sources</a>.</p></details><p id="storage"></p></div>';
    $("#storage").textContent = saveWarning;
    mountHero3d(n);
    if (history(n, "prediction").length) {
      renderResponse(n, "prediction");
      openLab(n);
    }
    if (focus) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function record(attempt) {
    attempts.push(attempt);
    if (!saveWarning) {
      try {
        localStorage.setItem(key, JSON.stringify(attempts));
      } catch {
        saveWarning =
          "Progress is available in this tab only. Browser storage could not save this attempt.";
        $("#storage").textContent = saveWarning;
      }
    }
  }
  main.addEventListener("exam-attempt", (event) => {
    const attempt = event.detail;
    record({
      n: 8,
      version,
      ...attempt,
      at: new Date().toISOString(),
      feedbackSeen: history(8, attempt.stage).length > 0,
    });
    renderResponse(8, "transfer");
    updateNav(8);
  });
  main.addEventListener("click", (e) => {
    const b = e.target.closest("[data-choice]");
    if (!b) return;
    const n = lessonNumber(),
      l = lessons[n - 1],
      stage = b.closest("[data-stage]").dataset.stage,
      prediction = stage === "prediction",
      choice = Number(b.dataset.choice);
    record({
      n,
      stage,
      version,
      question: prediction ? l.question : l.transfer,
      options: prediction ? l.choices : l.fixes,
      choice,
      correct: choice === (prediction ? l.answer : l.fix),
      at: new Date().toISOString(),
      feedbackSeen: history(n, stage).length > 0,
    });
    renderResponse(n, stage);
    if (prediction) openLab(n);
    updateNav(n);
  });
  $("#menu").addEventListener("click", () => {
    const open = $("#course-list").classList.toggle("open");
    $("#menu").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("a")?.hash === "#lesson-" + lessonNumber()) {
      $("#course-list").classList.remove("open");
      $("#menu").setAttribute("aria-expanded", "false");
    }
  });
  addEventListener("hashchange", () => display(true));
  display();
})();
