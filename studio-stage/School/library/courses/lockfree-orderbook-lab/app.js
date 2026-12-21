(() => {
  "use strict";
  const lab = globalThis.LockfreeLab;
  const $ = (selector) => document.querySelector(selector);
  const startHere = globalThis.labStartHere;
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
    if (m) return Number(m[1]);
    return 0;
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
    const startLink =
      '<a href="#start-here" ' +
      (n === 0 ? 'aria-current="page"' : "") +
      '><span class="num">00</span>' +
      escape(startHere.navLabel) +
      "</a>";
    $("#course-list").innerHTML =
      startLink +
      lessons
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
  const svgNS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs = {}, text) => {
    const n = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  function workedDiagram(n) {
    const pic = svgEl("svg", {
      viewBox: "0 0 640 155",
      role: "img",
      "aria-label": `Worked example diagram for lesson ${n}`,
    });
    if (n === 1) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Same 64-byte line (4,800 cycles) vs. 56 B gap (1,000 cycles)"),
        svgEl("rect", { x: 18, y: 38, width: 290, height: 46, rx: 4, fill: "#fdf2f2", stroke: "#ae4d2a" }),
        svgEl("text", { x: 30, y: 58, class: "lbl bad" }, "Line 0: [head 0-7][tail 8-15]"),
        svgEl("text", { x: 30, y: 76, class: "lbl muted" }, "Core A & B bounce Line 0 back & forth"),
        svgEl("rect", { x: 326, y: 38, width: 296, height: 46, rx: 4, fill: "#edf5ef", stroke: "#185c50" }),
        svgEl("text", { x: 338, y: 58, class: "lbl ok" }, "L0: [head][56 B pad] | L1: [tail]"),
        svgEl("text", { x: 338, y: 76, class: "lbl muted" }, "Both cores keep private L1s (4.8x)"),
        svgEl("text", { x: 18, y: 122, class: "lbl mono" }, "offsetof(Cursors, tail) == 64 -> Line 1 (zero false sharing)"),
      );
    } else if (n === 2) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "4-Slot Ring Mask = 3 (binary 011): Ticket 4 wraps to Slot 0"),
        ...[0, 1, 2, 3].map((slot) => {
          const x = 22 + slot * 150;
          const wrap = slot === 0;
          const g = svgEl("g");
          g.append(
            svgEl("rect", { x, y: 40, width: 134, height: 52, rx: 4, fill: wrap ? "#edf5ef" : "#fffef9", stroke: wrap ? "#185c50" : "#d6d6ca", "stroke-width": wrap ? 2 : 1.5 }),
            svgEl("text", { x: x + 67, y: 62, "text-anchor": "middle", class: wrap ? "lbl ok" : "lbl mono" }, `Slot ${slot}`),
            svgEl("text", { x: x + 67, y: 82, "text-anchor": "middle", class: "lbl muted" }, wrap ? "ticket 0 -> 4 (4&3=0)" : `ticket ${slot} (${slot}&3=${slot})`),
          );
          return g;
        }),
        svgEl("text", { x: 18, y: 128, class: "lbl muted" }, "Distance (head - tail) >>> 0 tracks item count (0 = empty, 4 = full)."),
      );
    } else if (n === 3) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Relaxed allows stale 0; Release-Acquire bridges the two fields"),
        svgEl("rect", { x: 18, y: 40, width: 290, height: 74, rx: 4, fill: "#fdf2f2", stroke: "#ae4d2a" }),
        svgEl("text", { x: 30, y: 64, class: "lbl bad" }, "Relaxed: ready=1 beats slot=42"),
        svgEl("text", { x: 30, y: 88, class: "lbl mono" }, "ready=1 seen -> reads slot=0!"),
        svgEl("rect", { x: 326, y: 40, width: 296, height: 74, rx: 4, fill: "#edf5ef", stroke: "#185c50" }),
        svgEl("text", { x: 338, y: 64, class: "lbl ok" }, "Release(ready) -> Acquire(ready)"),
        svgEl("text", { x: 338, y: 88, class: "lbl mono" }, "ready=1 -> guaranteed slot=42"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Release publishes all prior stores by the writer before the flag flips."),
      );
    } else if (n === 4) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Compare-And-Swap (CAS) on next = 7: only one claimant wins"),
        svgEl("rect", { x: 18, y: 40, width: 184, height: 64, rx: 4, fill: "#edf5ef", stroke: "#185c50" }),
        svgEl("text", { x: 110, y: 66, "text-anchor": "middle", class: "lbl ok" }, "Writer A: CAS(7 -> 8)"),
        svgEl("text", { x: 110, y: 88, "text-anchor": "middle", class: "lbl muted" }, "Wins ticket 7"),
        svgEl("rect", { x: 222, y: 40, width: 196, height: 64, rx: 4, fill: "#fdf2f2", stroke: "#ae4d2a" }),
        svgEl("text", { x: 320, y: 66, "text-anchor": "middle", class: "lbl bad" }, "Writer B: CAS(7 -> 8)"),
        svgEl("text", { x: 320, y: 88, "text-anchor": "middle", class: "lbl muted" }, "Sees 8 != 7 -> Misses"),
        svgEl("rect", { x: 438, y: 40, width: 184, height: 64, rx: 4, fill: "#eef4ff", stroke: "#2b4c7e" }),
        svgEl("text", { x: 530, y: 66, "text-anchor": "middle", class: "lbl cobalt" }, "Backoff: pause"),
        svgEl("text", { x: 530, y: 88, "text-anchor": "middle", class: "lbl muted" }, "3 fails -> 1 fail"),
        svgEl("text", { x: 18, y: 136, class: "lbl muted" }, "After winning a ticket, the writer still must fill and publish its slot."),
      );
    } else if (n === 5) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "ABA Bug (A -> B -> A) vs. Version Tag + Epoch Guard"),
        svgEl("rect", { x: 18, y: 40, width: 290, height: 74, rx: 4, fill: "#fdf2f2", stroke: "#ae4d2a" }),
        svgEl("text", { x: 30, y: 64, class: "lbl bad" }, "Address-only CAS(head: A -> B)"),
        svgEl("text", { x: 30, y: 88, class: "lbl mono" }, "A returns; re-links live B!"),
        svgEl("rect", { x: 326, y: 40, width: 296, height: 74, rx: 4, fill: "#edf5ef", stroke: "#185c50" }),
        svgEl("text", { x: 338, y: 64, class: "lbl ok" }, "Tag v1 != v3 + EpochGuard"),
        svgEl("text", { x: 338, y: 88, class: "lbl mono" }, "Rejects CAS; waits for readers"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Retired slot cannot be reused while any older reader remains in its epoch."),
      );
    } else if (n === 6) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Price-Time Priority: Best Ask (100) First, Then Arrival Order"),
        svgEl("rect", { x: 18, y: 40, width: 190, height: 64, rx: 4, fill: "#edf5ef", stroke: "#185c50" }),
        svgEl("text", { x: 113, y: 66, "text-anchor": "middle", class: "lbl ok" }, "1st Fill: Ben (2 @ 100)"),
        svgEl("text", { x: 113, y: 88, "text-anchor": "middle", class: "lbl muted" }, "Cheapest + oldest"),
        svgEl("rect", { x: 224, y: 40, width: 190, height: 64, rx: 4, fill: "#eef4ff", stroke: "#2b4c7e" }),
        svgEl("text", { x: 319, y: 66, "text-anchor": "middle", class: "lbl cobalt" }, "2nd Fill: Cy (1 @ 100)"),
        svgEl("text", { x: 319, y: 88, "text-anchor": "middle", class: "lbl muted" }, "1 unit stays at front"),
        svgEl("rect", { x: 430, y: 40, width: 192, height: 64, rx: 4, fill: "#fffef9", stroke: "#d6d6ca" }),
        svgEl("text", { x: 526, y: 66, "text-anchor": "middle", class: "lbl" }, "Waits: Ada (2 @ 101)"),
        svgEl("text", { x: 526, y: 88, "text-anchor": "middle", class: "lbl muted" }, "Higher price"),
        svgEl("text", { x: 18, y: 136, class: "lbl muted" }, "Market buy 3 sweeps 100 first; fixed pool indices avoid heap allocations."),
      );
    } else if (n === 7) {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Pipeline Backpressure: Check Outbound Room BEFORE Touching Book"),
        svgEl("rect", { x: 18, y: 42, width: 158, height: 54, rx: 4, fill: "#eef4ff", stroke: "#2b4c7e" }),
        svgEl("text", { x: 97, y: 66, "text-anchor": "middle", class: "lbl cobalt" }, "Inbound Ring"),
        svgEl("text", { x: 97, y: 86, "text-anchor": "middle", class: "lbl mono" }, "[#13 stays intact]"),
        svgEl("line", { x1: 176, y1: 69, x2: 228, y2: 69, stroke: "#ae4d2a", "stroke-width": 2, "stroke-dasharray": "4 3" }),
        svgEl("rect", { x: 230, y: 42, width: 168, height: 54, rx: 4, fill: "#fffef9", stroke: "#1c1917" }),
        svgEl("text", { x: 314, y: 66, "text-anchor": "middle", class: "lbl" }, "Single Worker"),
        svgEl("text", { x: 314, y: 86, "text-anchor": "middle", class: "lbl bad" }, "Returns 'blocked'"),
        svgEl("line", { x1: 398, y1: 69, x2: 450, y2: 69, stroke: "#ae4d2a", "stroke-width": 2 }),
        svgEl("rect", { x: 452, y: 42, width: 170, height: 54, rx: 4, fill: "#fdf2f2", stroke: "#ae4d2a" }),
        svgEl("text", { x: 537, y: 66, "text-anchor": "middle", class: "lbl bad" }, "Outbound FULL (2/2)"),
        svgEl("text", { x: 537, y: 86, "text-anchor": "middle", class: "lbl mono" }, "[#11, #12] waiting"),
        svgEl("text", { x: 18, y: 132, class: "lbl ok" }, "Drain one reply via receive() -> next step() matches #13 once."),
      );
    } else {
      pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Sorted 100 Timings: P50 (Index 49) = 10, P99 (Index 98) = 48"),
        svgEl("rect", { x: 18, y: 44, width: 536, height: 42, rx: 4, fill: "#edf5ef", stroke: "#185c50" }),
        svgEl("text", { x: 286, y: 70, "text-anchor": "middle", class: "lbl ok" }, "96 Fast Local Writes (10 cycles) · P50 = 10"),
        svgEl("rect", { x: 558, y: 44, width: 64, height: 42, rx: 4, fill: "#fdf2f2", stroke: "#ae4d2a" }),
        svgEl("text", { x: 590, y: 70, "text-anchor": "middle", class: "lbl bad" }, "4 × 48"),
        svgEl("line", { x1: 596, y1: 36, x2: 596, y2: 96, stroke: "#ae4d2a", "stroke-width": 2 }),
        svgEl("text", { x: 616, y: 114, "text-anchor": "end", class: "lbl bad" }, "Rank 99 (idx 98) lands in slow tail = 48 cycles!"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Fix shared counter layout with 56 B gap -> P99 drops 4.8x to 10 cycles."),
      );
    }
    return pic;
  }

  function renderStartHere(focus = false) {
    updateNav(0);
    $("#course-list").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    main.innerHTML =
      '<div class="eyebrow"><span class="signal"></span>Start Here <span aria-hidden="true">·</span> 3-Minute Visual Primer</div>' +
      "<h1>" +
      escape(startHere.title) +
      '</h1><p class="lead">' +
      escape(startHere.subtitle) +
      "</p>" +
      '<div id="primer-host"></div>' +
      '<div class="footnav"><span>00 · Start Here</span><a href="#lesson-1">Start Lesson 1 · False sharing →</a></div>';

    const host = $("#primer-host");
    // Part 1: Why Lock-Free Exists
    const p1 = document.createElement("section");
    p1.className = "primer-section";
    p1.innerHTML =
      '<span class="primer-kicker">Part 1 · The Problem With Locks &amp; Heap Allocations</span>' +
      "<h2>Why Can’t Fast Threads Just Use a Mutex Lock and <code>new</code>?</h2>" +
      "<p>Most everyday code uses an operating-system <strong>mutex lock</strong> to guard shared data, and creates objects freely with <code>new</code> or <code>malloc</code>. That works great for web forms—but it breaks down completely inside <strong>game audio threads</strong>, <strong>Linux <code>io_uring</code> kernel queues</strong>, and <strong>financial exchanges</strong>.</p>" +
      '<div class="primer-grid">' +
      '<div class="primer-card danger"><strong>Ordinary Lock + Heap Allocation</strong>When Thread B hits a busy mutex, the OS puts Thread B to sleep for ~10,000 ns (microseconds). Allocating objects on the fly also triggers garbage-collection or allocator stalls.</div>' +
      '<div class="primer-card safe"><strong>Lock-Free Ring Buffer + Fixed Pool</strong>Preallocate all slots once at startup. Threads pass messages using hardware atomic instructions and 64-byte cache-aligned counters—zero OS sleeps, zero allocations.</div>' +
      "</div>";

    // Part 2: Interactive Speed Ladder
    let speedId = "bounce";
    let workloadId = "audio";
    const p2 = document.createElement("section");
    p2.className = "primer-section";
    p2.innerHTML =
      '<span class="primer-kicker">Part 2 · Interactive Hardware Speed Ladder</span>' +
      "<h3>Click Each Memory Tier to Compare Real CPU Costs</h3>" +
      '<div class="seg" id="speed-btns"></div>' +
      '<div id="speed-svg-host"></div>' +
      '<div class="stage-caption" id="speed-cap"></div>' +
      '<div class="seg" id="workload-btns"></div>' +
      '<div class="stage-caption" id="workload-cap"></div>';

    const drawSpeed = () => {
      const sp = startHere.speedLadder.find((s) => s.id === speedId);
      const wl = startHere.workloads.find((w) => w.id === workloadId);
      p2.querySelector("#speed-btns").innerHTML = startHere.speedLadder
        .map(
          (s) =>
            '<button type="button" data-speed="' +
            s.id +
            '" aria-pressed="' +
            (s.id === speedId) +
            '">' +
            escape(s.label) +
            "</button>",
        )
        .join("");
      p2.querySelector("#workload-btns").innerHTML =
        "<strong>Real-world system</strong>" +
        startHere.workloads
          .map(
            (w) =>
              '<button type="button" data-wl="' +
              w.id +
              '" aria-pressed="' +
              (w.id === workloadId) +
              '">' +
              escape(w.label) +
              "</button>",
          )
          .join("");
      const pic = svgEl("svg", {
        viewBox: "0 0 640 150",
        role: "img",
        "aria-label": "Latency comparison from L1 cache to OS mutex sleep",
      });
      const widths = { l1: 14, bounce: 80, ram: 135, mutex: 230 };
      startHere.speedLadder.forEach((s, idx) => {
        const y = 16 + idx * 32;
        const active = s.id === speedId;
        pic.append(
          svgEl("text", { x: 14, y: y + 17, class: active ? "lbl ok" : "lbl muted" }, s.label.split(" (")[0]),
          svgEl("rect", {
            x: 168,
            y: y + 2,
            width: widths[s.id],
            height: 20,
            rx: 3,
            fill: active ? (s.id === "l1" ? "#185c50" : "#ae4d2a") : "#d6d6ca",
          }),
          svgEl("text", { x: 176 + widths[s.id], y: y + 17, class: "lbl mono" }, `${s.ns.toLocaleString("en-US")} ns (${s.cycles})`),
        );
      });
      p2.querySelector("#speed-svg-host").replaceChildren(pic);
      p2.querySelector("#speed-cap").innerHTML =
        "<strong>" + escape(sp.title) + ":</strong> " + escape(sp.body) + "<br><em>" + escape(sp.verdict) + "</em>";
      p2.querySelector("#workload-cap").innerHTML =
        "<strong>" + escape(wl.label) + ":</strong> " + escape(wl.desc);
    };
    p2.addEventListener("click", (e) => {
      const sb = e.target.closest("[data-speed]");
      if (sb) {
        speedId = sb.dataset.speed;
        drawSpeed();
      }
      const wb = e.target.closest("[data-wl]");
      if (wb) {
        workloadId = wb.dataset.wl;
        drawSpeed();
      }
    });
    drawSpeed();

    // Part 3: Plain-English Bid/Ask Order Book Primer
    let bookOrders = [
      { id: 1, side: "sell", name: "Ada", price: 101, qty: 2 },
      { id: 2, side: "sell", name: "Ben", price: 100, qty: 2 },
    ];
    let bookLog = "Two sellers are waiting. Click an action below to watch price-time matching!";
    const p3 = document.createElement("section");
    p3.className = "primer-section";
    p3.innerHTML =
      '<span class="primer-kicker">Part 3 · What Is an Exchange Order Book?</span>' +
      "<h3>Interactive Bid &amp; Ask Matching (Price First, Then Arrival Time)</h3>" +
      "<p>An <strong>order book</strong> keeps two sorted waiting lists: <strong>Bids</strong> (buyers offering money—highest price leads) and <strong>Asks</strong> (sellers offering shares—lowest price leads). Click below to add sellers or send a buyer:</p>" +
      '<div class="controls" id="ob-btns">' +
      '<button type="button" data-ob="addSell100">Add Seller Cy (2 @ $100)</button>' +
      '<button type="button" data-ob="addSell99">Add Cheaper Seller Dan (1 @ $99)</button>' +
      '<button type="button" class="primary" data-ob="buy2">Send Market Buyer (wants 2)</button>' +
      '<button type="button" data-ob="reset">Reset Book</button>' +
      "</div>" +
      '<div id="ob-svg-host"></div>' +
      '<div class="stage-caption" id="ob-log"></div>';

    const drawBook = () => {
      const asks = bookOrders
        .filter((o) => o.side === "sell" && o.qty > 0)
        .sort((a, b) => a.price - b.price || a.id - b.id);
      const pic = svgEl("svg", {
        viewBox: "0 0 640 135",
        role: "img",
        "aria-label": "Waiting sellers sorted by lowest price then arrival order",
      });
      pic.append(svgEl("text", { x: 16, y: 24, class: "lbl" }, "Waiting Asks Queue (Next seller to fill is on the left):"));
      if (!asks.length) {
        pic.append(svgEl("text", { x: 16, y: 74, class: "lbl muted" }, "Book is empty — reset or add sellers."));
      } else {
        asks.slice(0, 4).forEach((o, i) => {
          const x = 16 + i * 154;
          pic.append(
            svgEl("rect", {
              x,
              y: 40,
              width: 142,
              height: 68,
              rx: 4,
              fill: i === 0 ? "#edf5ef" : "#fffef9",
              stroke: i === 0 ? "#185c50" : "#d6d6ca",
              "stroke-width": i === 0 ? 2 : 1.5,
            }),
            svgEl("text", { x: x + 71, y: 64, "text-anchor": "middle", class: i === 0 ? "lbl ok" : "lbl" }, `${o.name}: $${o.price}`),
            svgEl("text", { x: x + 71, y: 88, "text-anchor": "middle", class: "lbl mono" }, `${o.qty} units (#${o.id})`),
          );
        });
      }
      p3.querySelector("#ob-svg-host").replaceChildren(pic);
      p3.querySelector("#ob-log").textContent = bookLog;
    };
    let nextObId = 3;
    p3.addEventListener("click", (e) => {
      const act = e.target.closest("[data-ob]")?.dataset.ob;
      if (!act) return;
      if (act === "addSell100") {
        bookOrders.push({ id: nextObId++, side: "sell", name: "Cy", price: 100, qty: 2 });
        bookLog = "Cy joined at $100 behind Ben (who arrived earlier at $100).";
      } else if (act === "addSell99") {
        bookOrders.push({ id: nextObId++, side: "sell", name: "Dan", price: 99, qty: 1 });
        bookLog = "Dan offered $99—cheaper than $100, so Dan jumps straight to the front!";
      } else if (act === "buy2") {
        const asks = bookOrders
          .filter((o) => o.side === "sell" && o.qty > 0)
          .sort((a, b) => a.price - b.price || a.id - b.id);
        let need = 2;
        const fills = [];
        for (const o of asks) {
          if (need === 0) break;
          const take = Math.min(need, o.qty);
          o.qty -= take;
          need -= take;
          fills.push(`${take} from ${o.name} @ $${o.price}`);
        }
        bookOrders = bookOrders.filter((o) => o.qty > 0);
        bookLog = fills.length
          ? "Filled: " + fills.join(" + ") + (need ? ` (${need} unfilled).` : " (zero heap allocations!).")
          : "No sellers left in the book.";
      } else if (act === "reset") {
        bookOrders = [
          { id: 1, side: "sell", name: "Ada", price: 101, qty: 2 },
          { id: 2, side: "sell", name: "Ben", price: 100, qty: 2 },
        ];
        nextObId = 3;
        bookLog = "Book reset: Ada (2 @ $101) and Ben (2 @ $100) are waiting.";
      }
      drawBook();
    });
    drawBook();

    // Part 4: Visual Glossary & Roadmap
    const p4 = document.createElement("section");
    p4.className = "primer-section";
    p4.innerHTML =
      '<span class="primer-kicker">Part 4 · Plain-English Glossary &amp; 8-Lesson Roadmap</span>' +
      "<h3>Six Terms You’ll See in Every Lesson</h3>" +
      '<div class="primer-grid three">' +
      startHere.glossary
        .map(
          (g) =>
            '<div class="primer-card ' +
            g.kind +
            '"><strong>' +
            escape(g.term) +
            "</strong>" +
            escape(g.desc) +
            "</div>",
        )
        .join("") +
      "</div>" +
      '<h3 class="alt-writes-head">Your 8-Lesson Path</h3>' +
      '<div class="primer-grid three">' +
      startHere.acts
        .map(
          (a) =>
            '<div class="primer-card info"><strong>' +
            escape(a.kicker) +
            "</strong><p><b>" +
            escape(a.title) +
            "</b></p><p>" +
            escape(a.desc) +
            "</p></div>",
        )
        .join("") +
      "</div>" +
      '<div class="cta-row"><a class="cta-btn" href="#lesson-1">Start Lesson 1: Watch Two Cores Fight Over One Cache Line →</a></div>';

    host.append(p1, p2, p3, p4);
    if (focus) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function mountHero3d(n) {
    if (activeStage3d) {
      activeStage3d.destroy();
      activeStage3d = null;
    }
    if (![1, 2, 3, 6].includes(n) || typeof lab.mountLockfree3dStage !== "function") return;
    const showBarrierControls = n >= 3;
    const card = document.createElement("section");
    card.className = "lf-3d-card";
    card.innerHTML =
      '<div class="step-label">Interactive 3D Ring Buffer &amp; Order-Book Stage</div>' +
      '<div class="lf-3d-mount"></div>' +
      '<div class="lf-3d-controls">' +
      '<button type="button" data-lf="push">Producer Write (+1)</button>' +
      '<button type="button" data-lf="pop">Consumer Read (+1)</button>' +
      (showBarrierControls
        ? '<button type="button" data-lf="barrier" aria-pressed="true">Acquire/Release Barrier</button>' +
          '<button type="button" data-lf="relaxed" aria-pressed="false">Torn Relaxed Read</button>'
        : "") +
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
      card.querySelector('[data-lf="barrier"]')?.setAttribute("aria-pressed", String(ordered));
      card.querySelector('[data-lf="relaxed"]')?.setAttribute("aria-pressed", String(!ordered));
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
    if (activeStage3d) {
      activeStage3d.destroy();
      activeStage3d = null;
    }
    const n = lessonNumber();
    if (n === 0) {
      renderStartHere(focus);
      return;
    }
    const l = lessons[n - 1];
    updateNav(n);
    $("#course-list").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
    const walkthroughItems = (l.codeWalkthrough || [])
      .map((w) => "<li><code>" + escape(w.line) + "</code> — " + escape(w.note) + "</li>")
      .join("");
    const workedSteps = (l.worked?.steps || [])
      .map((s) => "<li>" + s + "</li>")
      .join("");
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
      '<section class="section"><div class="step-label">1 · The Big Idea</div><div class="teach-prose">' +
      l.teach +
      "</div></section>" +
      '<section class="section"><div class="step-label">2 · Worked Step-by-Step Example</div>' +
      '<div class="worked-card"><div id="worked-svg-host"></div><div class="worked-title">' +
      escape(l.worked?.title || l.caption) +
      '</div><ol class="worked-steps">' +
      workedSteps +
      '</ol><div class="worked-result"><strong>Result:</strong> ' +
      escape(l.worked?.result || l.reason) +
      "</div></div>" +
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
      "</figcaption></figure></section>" +
      '<section class="section"><div class="step-label">3 · Interactive Lab: See It Live Before Quizzing</div><h2>' +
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
      '</h2><div class="try-box"><h3>Try This First</h3><p>' +
      escape(l.task) +
      '</p></div><div class="workspace" id="workspace"></div></section>' +
      choiceMarkup(l, "prediction") +
      '<section class="section"><div class="step-label">5 · Build the Engine &amp; Code Walkthrough</div><h2>' +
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
      "</p><pre>" +
      escape(l.code) +
      '</pre><ul class="code-walkthrough">' +
      walkthroughItems +
      '</ul><details class="build-card"><summary>Edit your own implementation locally</summary><p>With Node.js installed, open a terminal in the course folder. Run the first command once to create your own editable engine.</p><pre>node build-lab.cjs start</pre><p>In <code>my-engine/' +
      l.source +
      "</code>, find TODO " +
      n +
      ". " +
      escape(buildSteps[n - 1]) +
      " Run this check after your edit.</p><pre>node build-lab.cjs check " +
      n +
      "</pre><p>After lesson 8, run <code>node build-lab.cjs check</code> to check the whole engine together.</p></details>" +
      '<p><a href="' +
      l.source +
      '">Read ' +
      l.source +
      "</a></p></section>" +
      choiceMarkup(l, "transfer") +
      '<div class="takeaway-box"><h3>Key Takeaway &amp; Next Up</h3><p>' +
      escape(l.takeaway?.summary || l.reason) +
      "</p><p><strong>Next:</strong> " +
      escape(l.takeaway?.next || "") +
      "</p></div>" +
      '<div class="footnav">' +
      (n > 1
        ? '<a href="#lesson-' + (n - 1) + '">← Previous lesson</a>'
        : '<a href="#start-here">← Back to Start Here</a>') +
      (n < 8
        ? '<a href="#lesson-' +
          (n + 1) +
          '">Next · ' +
          escape(lessons[n].name) +
          " →</a>"
        : '<a href="#start-here">Return to Start Here</a>') +
      '</div><div class="course-footer"><details><summary>About this course &amp; sources</summary><p>Free to Learn: Build a Zero-Allocation Lock-Free Ring Buffer &amp; Order-Book Matcher. Every lesson runs offline. Progress counts completed transfer questions. The exam also requires a successful repair.</p><p>All three engine files and an optional editable starter ship with the course. See <a href="README.md">the course guide and technical sources</a>.</p></details><p id="storage"></p></div>';
    $("#storage").textContent = saveWarning;
    $("#worked-svg-host").replaceChildren(workedDiagram(n));
    if (n === 1) mountCache($("#workspace"));
    else lab.mountWorkspace(n, $("#workspace"));
    mountHero3d(n);
    if (history(n, "prediction").length) renderResponse(n, "prediction");
    if (history(n, "transfer").length) renderResponse(n, "transfer");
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
    updateNav(n);
  });
  $("#menu").addEventListener("click", () => {
    const open = $("#course-list").classList.toggle("open");
    $("#menu").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    const h = e.target.closest("a")?.hash;
    const curHash = lessonNumber() === 0 ? "#start-here" : "#lesson-" + lessonNumber();
    if (h === curHash) {
      $("#course-list").classList.remove("open");
      $("#menu").setAttribute("aria-expanded", "false");
    }
  });
  addEventListener("hashchange", () => display(true));
  display();
})();
