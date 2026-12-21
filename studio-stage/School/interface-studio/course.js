(function () {
  "use strict";
  const { practice, chapters, home, gallery, project, repairs } =
    window.FoxBook;
  const M = window.Trail,
    T = window.Tracker,
    notes = window.FoxNotes;
  const $ = (selector, root = document) => root.querySelector(selector);
  const main = $("#main");
  const esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  $("#catalog").href = home;
  $("#shelf").href = gallery;
  const chapter = (id) => chapters.find((c) => c.id === id);
  let player = null;
  let positionLab = null;
  window.addEventListener("resize", () => positionLab?.());
  const storeLabel = () =>
    notes.temporary() ? "in this tab" : "in your notes";
  const count = (key) =>
    entries(key).filter((x) => x.kind === "attempt").length;
  function saveFile(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const entries = (key) => notes.log().filter((a) => a.key === key);
  const helpCheck = () =>
    `<label class="help"><input type="checkbox"> I used help on this try</label>`;
  const small = (s) => `<span class="eyebrow">${esc(s)}</span>`;
  function mapList() {
    return `<div class="lineup">${chapters
      .map(
        (c) => `<a href="#${c.id}"><span class="unit">${c.id}</span>
 <span><strong>${c.title}</strong><span>${c.subtitle}</span></span>
 <span class="arrow">${c.items.some((key) => count(key)) ? "Resume " : ""}→</span></a>`,
      )
      .join("")}</div>`;
  }
  function cover() {
    const last = notes
      .log()
      .toReversed()
      .find((n) => chapter(n.key.slice(0, 2)));
    const jump = last ? last.key.slice(0, 2) : "01";
    main.innerHTML = `<section class="cover">
 <div class="pitch">
 ${small("Free interactive course   ·   Beginner")}
 <h1>Design a<br> <em>wildlife tracker</em></h1>
 <p>A fox crosses a snowy ridge. On a phone it vanishes. Fix the camera, label and timing, then give a friend a replay that lands on the same moment.</p>
 <div class="actions"><a href="#${jump}" class="button primary">${last ? "Resume lesson " + jump : "Start the course"} <span>→</span></a>
 <a class="link" href="#map">View lessons</a></div>
 <p class="small">Works offline. No account, install or coding experience required.</p>
 </div>
 <div class="preview">
 <div class="cap"><strong>Try the scene</strong><span>10 seconds · drawn in code</span></div>
 <div id="poster"></div>
 <div class="switch" role="group" aria-label="Try a different crop"><button data-sample="full" aria-pressed="true">Wide</button><button data-sample="miss" aria-pressed="false">Phone</button><button data-sample="fix" aria-pressed="false">Follow fox</button></div>
 <p id="watch" aria-live="polite">Choose <strong>Phone</strong> to see the visitor’s view at nine seconds.</p>
 </div></section>
 <section class="takeaways"><div><b>6</b> live experiments</div><div><b>12</b> practice problems</div><div><b>1</b> tracker to take home</div></section>
 <section class="course-map" id="map">
 <div>${small("Inside the course")}<h2>A design choice<br>in every frame</h2>
 <p>Predict what a visitor will see, change one rule and check your answer on the ridge. Keep your first tries and revisions in <a href="#notes">My notes</a>.</p>
 <p>Have a moment to compare? <a href="#build">Open the tracker builder</a> with a friend’s code.</p>
 ${repairs ? '<p>Know a little JavaScript? <a href="practice/index.html">Fix three pieces of the tracker</a>. Predict what breaks, edit the code, then save a working function for your own page.</p>' : ""}
 </div>${mapList()}</section>
 <section class="plug"><div>${small("For builders")}<h2>Take the technique elsewhere</h2>
 <p>Try a broken radio dial, an autumn book cover or a moon that slips behind a planet. Each example includes source, an edit to try and a guide you can hand to a coding agent.</p>
 <a class="button" href="${esc(gallery)}">Open the UI examples →</a></div>
 <div class="sample-cards">${["radio-dial", "fox-frame", "orrery"].map((id, i) => `<a href="../examples/${id}/index.html"><img src="../examples/preview/${id}.jpg" alt="${["Repair the radio dial", "Frame a book cover", "Track a moving moon"][i]}" loading="lazy"></a>`).join("")}</div>
 </section>`;
    player = T.mount($("#poster"), { poster: true });
    for (const el of main.querySelectorAll("[data-sample]"))
      el.onclick = () => {
        const type = el.dataset.sample;
        const narrow = type !== "full";
        player.update(
          { tick: 90, span: narrow ? 480 : 1200 },
          { frame: type !== "miss" },
        );
        for (const b of main.querySelectorAll("[data-sample]"))
          b.setAttribute("aria-pressed", String(b === el));
        $("#watch").textContent =
          type === "miss"
            ? "At nine seconds the phone is still looking at the middle. Try Follow fox."
            : type === "fix"
              ? "The window now slides with the fox. Drag back and watch where the camera stops."
              : "The full view shows the whole route. Switch to Phone to test the crop.";
      };
  }
  function choice(host, key, question, prediction = false, after) {
    const prompt = question.prompt || question.ask;
    const current = () =>
      entries(key).filter(
        (a) =>
          a.prompt === prompt &&
          a.options &&
          JSON.stringify(a.options) === JSON.stringify(question.options),
      );
    const remember = current();
    const last = remember.at(-1);
    const buttons = question.options
      .map(
        (text, i) =>
          `<button class="option" data-choice="${i}"><i>${String.fromCharCode(65 + i)}</i><span>${esc(text)}</span></button>`,
      )
      .join("");
    host.innerHTML = `${small(prediction ? "First look   ·   Make a prediction" : "Try it   ·   " + key)}
 <h3>${esc(prompt)}</h3><div class="choices">${buttons}</div>${helpCheck()}<div class="response" role="status"></div>`;
    function show(row) {
      const attempts = current();
      for (const b of host.querySelectorAll("button")) {
        const chosen = +b.dataset.choice === row.chosen;
        b.setAttribute("aria-pressed", String(chosen));
        b.classList.toggle("repair", chosen && row.correct === false);
      }
      const status = prediction
        ? "Check the scene"
        : row.correct
          ? "Yes"
          : "Try again";
      const earlier =
        attempts.length > 1
          ? `<small>Your first choice was “${esc(attempts[0].options[attempts[0].chosen])}”.</small>`
          : "";
      $(".response", host).innerHTML =
        `<b>${status}</b><p>${esc(row.feedback)}</p>${earlier}<small>Try ${attempts.length} · ${row.help ? "with help" : "on your own"} · kept ${storeLabel()}</small>`;
    }
    for (const button of host.querySelectorAll(".option"))
      button.onclick = () => {
        const chosen = +button.dataset.choice;
        const helped = $("input", host);
        const row = notes.add({
          key,
          kind: prediction ? "prediction" : "attempt",
          prompt,
          options: question.options,
          chosen,
          feedback: prediction ? question.result : question.feedback[chosen],
          correct: prediction ? null : chosen === question.answer,
          help: helped.checked,
        });
        if (!row) return;
        helped.checked = false;
        show(row);
        if (after) after();
      };
    if (last) show(last);
    return Boolean(last);
  }
  function lesson(c) {
    const prev = chapters[+c.id - 2],
      next = chapters[+c.id];
    main.innerHTML = `<div class="breadcrumb"><a href="#map">← Lessons</a>
 <div class="progress" aria-label="Lessons">${chapters.map((a) => `<a href="#${a.id}" ${a.id === c.id ? 'aria-current="step"' : ""} aria-label="${a.id} · ${a.title}">${a.id}</a>`).join("")}</div></div>
 <div class="spread">
 <article class="intro">${small("Lesson " + c.id + "   /   06")}<h1>${c.title}</h1>${c.intro}</article>
 <aside class="lab" aria-label="Try the scene">
 <div id="current"></div>
 <div class="prediction"></div>
 <div id="instructions"></div></aside>
 <article class="body">${c.content}
 <div class="example">${small("Another project")}<h3>${c.analog}</h3>
 <p>Test the idea on a different screen, then try an edit in the working example.</p>
 <a href="../examples/${c.example}/index.html">Open the example ↗</a></div>
 ${repairs && !next ? '<p>Want to change how it works? <a href="practice/index.html">Repair the camera, label and button in JavaScript →</a></p>' : ""}
 <div class="pager"><a href="#${prev?.id || "map"}">← ${prev ? "Previous" : "Lessons"}</a><a class="button primary" href="#${next?.id || "build"}">${next ? "Next lesson" : "Build a tracker"} →</a></div>
 </article></div>`;
    const fresh = { ...T.start, ...c.seed };
    function reveal(visit = true) {
      player?.destroy();
      player = T.mount($("#current"), {
        state: fresh,
        rules: { ...M.recipe(), [c.key]: false },
        ruleKeys: [c.key],
        controls: c.controls,
        compare: c.key === "share",
      });
      $("#instructions").innerHTML =
        `<p>${c.tryIt}</p><details><summary>What should stay true?</summary><p>${c.mechanism}</p></details>`;
      const box = $(".prediction");
      if (!box.closest("details")) {
        const node = document.createElement("details");
        node.innerHTML = "<summary>Your prediction</summary>";
        box.replaceWith(node);
        node.append(box);
      }
      box.closest("details").open = false;
      $("#instructions").insertAdjacentHTML(
        "afterbegin",
        `<p class="result" role="status">${c.result}</p>`,
      );
      const record = entries(c.id + "-p").at(-1);
      if (record)
        $("#instructions .result").insertAdjacentHTML(
          "afterbegin",
          `<strong>You chose “${esc(record.options[record.chosen])}”.</strong> `,
        );
      positionLab?.();
      if (visit) {
        const first = $("#current");
        first.tabIndex = -1;
        first.focus({ preventScroll: true });
        first.scrollIntoView({ block: "nearest" });
      }
    }
    const prior = choice($(".prediction"), c.id + "-p", c, true, reveal);
    if (prior) reveal(false);
    else {
      $("#current").innerHTML =
        '<canvas class="still" role="img" aria-label="A fox crosses a clearing in the full picture before the experiment."></canvas>';
      window.drawTrail($(".still"), T.start, M.recipe());
    }
    for (const el of main.querySelectorAll("[data-question]"))
      choice(el, el.dataset.question, practice[el.dataset.question], false);
    for (const image of main.querySelectorAll(".body img")) {
      const button = document.createElement("button");
      button.className = "show-diagram";
      button.setAttribute("aria-label", "Enlarge diagram. " + image.alt);
      image.replaceWith(button);
      button.append(image);
      button.onclick = () => {
        const pop = document.createElement("dialog");
        pop.setAttribute("aria-label", "Diagram");
        pop.innerHTML = '<form method="dialog"><button>Close</button></form>';
        pop.append(image.cloneNode(true));
        main.append(pop);
        pop.onclose = () => pop.remove();
        pop.showModal();
      };
    }
    const lab = $(".lab");
    positionLab = () =>
      lab.classList.toggle("long", lab.offsetHeight > window.innerHeight - 40);
    positionLab();
  }

  function build(code = "", saved = null) {
    const spec = saved ||
      T.decode(code) || { state: T.start, rules: M.recipe(false) };
    main.innerHTML = `<div class="build-intro">${small("Take-home project")}<h1>Build a tracker</h1>
 <p>Make a replay for a friend on a smaller screen. Pick six rules, test a tricky moment and save your own working copy. The drawing and controls stay in the file.</p></div>
 <div class="workroom">
 <section aria-label="Design your tracker"><div id="work"></div>
 <details><summary>What do the two bars mean?</summary><p>Both cover ten seconds. Imagine a bar 600 pixels wide and another half that width. The small bars here show that same ratio. On the second screen the picture also uses a different crop.</p></details></section>
 <section class="tasks">
 <h2>Test your design</h2>
 <p>Start with an experiment below. It changes the inputs and keeps your six design choices. Check the picture and the pointer before you change a rule.</p>
 <div class="cases">
 <button data-load="0">01 · Right edge</button><button data-load="1">02 · Hidden shoulder</button>
 <button data-load="2">03 · Slow display</button><button data-load="3">04 · Late report</button>
 </div>
 <p class="evidence" role="status"></p>
 <details><summary>Read the six design rules</summary><ol>${chapters.map((c) => `<li><a href="#${c.id}">${c.title}</a>. ${c.mechanism}</li>`).join("")}</ol></details>
 <h2>Try it with a friend</h2>
 <p>Agree on one sighting. Send the code to a partner or try another window yourself. It carries the time, drawing rate, delay and rules. Your partner starts in the phone view.</p>
 <div class="ticket" aria-live="polite"></div>
 <label class="bold" for="code">Open a sighting</label><form id="open"><input id="code" type="text" autocomplete="off" spellcheck="false" placeholder="FOX1-…" maxlength="32"><button>Open</button></form>
 <p id="reply" role="status"></p>
 <h2>Keep the design</h2>
 <label for="why">Which moment did you test? What must the other person see, and what may differ?</label>
 <textarea id="why" maxlength="700" rows="4"></textarea>
 ${helpCheck()}
 <div class="actions"><button type="button" class="primary" id="keep">Save in My notes</button><button type="button" id="download">Download my tracker</button></div>
 <p class="small">The file includes the selected design and editable code. Your notes stay here. Pause to choose the exact moment you want.</p>
 <p id="kept" role="status"></p></section></div>`;
    let index = -1;
    const tests = [
      { tick: 100, span: 480, lag: 0, rate: 60 },
      { tick: 70, span: 720, lag: 0, rate: 60 },
      { tick: 60, span: 1200, lag: 0, rate: 15 },
      { tick: 70, span: 480, lag: 5, rate: 60 },
    ];
    function test(snapshot, f) {
      const { state: s, rules: r } = snapshot;
      const clip = T.showTime(f.image);
      const measured = f.missed
        ? "outside the view"
        : f.hidden
          ? "behind the tree"
          : "in view";
      const preset =
        index >= 0 &&
        Object.keys(tests[index]).every((k) => tests[index][k] === s[k]);
      const aim = [
        "The shoulder should remain in the frame at 1,050, with the dot on it.",
        "The shoulder is behind the tree at 780. Look for a stray dot.",
        "At six seconds the shoulder should be at 690, even at 15 drawings a second.",
        "The playhead should read 7 seconds and the picture 6.5. The shoulder is just clear of the tree at 735.",
      ];
      const actual = `Picture at ${clip}. Shoulder at ${Math.round(f.x * 10) / 10}, ${measured}. ${f.visible ? "The dot is " + (f.error < 0.05 ? "on the shoulder." : Math.round(f.error * 10) / 10 + " units away.") : "No dot."}`;
      $(".evidence").innerHTML =
        `${preset ? `<span>Look for</span>${aim[index]}` : ""}<span>In this frame</span>${actual}`;
      for (const b of main.querySelectorAll("[data-load]"))
        b.setAttribute(
          "aria-pressed",
          String(preset && +b.dataset.load === index),
        );
      $(".ticket").innerHTML = r.share
        ? `<code>${T.bookmark(s, r)}</code> <button id="copy">Copy</button>`
        : "Choose <b>Send time</b> under Bookmark to save a moment that travels between screens.";
      if ($("#copy"))
        $("#copy").onclick = async () => {
          const value = $(".ticket code").textContent;
          try {
            await navigator.clipboard.writeText(value);
            $("#reply").textContent = "Copied " + value + ".";
          } catch {
            $("#reply").textContent = "Select the code to copy it by hand.";
          }
        };
      $("#kept").textContent = "";
    }
    player = T.mount($("#work"), {
      state: spec.state,
      rules: spec.rules,
      controls: ["span", "rate", "lag"],
      ruleKeys: M.keys,
      compare: true,
      change: test,
      onPlay() {
        $(".evidence").textContent =
          "Pause to inspect a frame or step by a tenth of a second.";
        $(".ticket").textContent =
          "Pause to choose a sighting for your friend.";
        for (const b of main.querySelectorAll("[data-load]"))
          b.setAttribute("aria-pressed", "false");
        $("#reply").textContent = "";
        $("#kept").textContent = "";
      },
    });
    test(player.snapshot(), player.observation);
    if (saved) {
      $("#why").value = saved.note;
      $(".help input").checked = saved.help;
    }
    if (code)
      $("#reply").textContent = T.decode(code)
        ? "Opened a sighting in the phone view."
        : "That code could not be read. Ask your friend to copy it again.";
    for (const b of main.querySelectorAll("[data-load]"))
      b.onclick = () => {
        index = +b.dataset.load;
        player.update(tests[index]);
        showView();
      };
    function showView() {
      const view = $("#work");
      view.tabIndex = -1;
      view.focus({ preventScroll: true });
      view.scrollIntoView({ block: "start" });
    }
    $("#open").onsubmit = (e) => {
      e.preventDefault();
      const item = T.decode($("#code").value);
      if (!item) {
        $("#reply").textContent =
          "Check the code, including its last two digits. Your current design is unchanged.";
        return;
      }
      index = -1;
      player.update(item.state, item.rules);
      $("#reply").textContent =
        "Sighting opened at " +
        T.showTime(item.state.tick) +
        " in the phone view.";
      showView();
    };
    $("#keep").onclick = () => {
      player.update();
      const record = notes.add({
        key: "build",
        kind: "design",
        note: $("#why").value,
        help: $(".help input").checked,
        ...player.snapshot(),
      });
      if (record)
        $("#kept").textContent =
          "This version is " + storeLabel() + ". Reopen it from My notes.";
    };
    $("#download").onclick = () => {
      player.update();
      const html = project.replace("__SETTINGS__", () =>
        JSON.stringify(player.snapshot()),
      );
      saveFile("My-fox-tracker.html", html, "text/html");
      $("#kept").textContent =
        "Open My-fox-tracker.html in your browser. The original controls are inside.";
    };
  }
  function notebook() {
    const log = notes.log(),
      designs = log.filter((a) => a.kind === "design");
    const card = (
      row,
    ) => `<li><strong>${row.correct === null ? "Prediction" : row.correct ? "Correct" : "Try again"} · ${esc(row.options[row.chosen])}</strong>
 <span>${esc(row.feedback)}</span><small>${esc(new Date(row.at).toLocaleString())} · ${row.help ? "with help" : "on your own"}</small></li>`;
    main.innerHTML = `<div class="notes">${small("Your local notebook")}<h1>My notes</h1>
 <p>Your first choice stays beside each revision. Predictions are for comparison. Practice answers include feedback. This record belongs to this browser.</p>
 <div class="actions"><button class="primary" id="backup">Download notes</button><button id="import">Add a backup</button><input hidden type="file" accept=".json" id="upload"></div>
 <p id="note-result" role="status"></p>
 <h2>Tracker designs</h2>
 ${
   designs.length
     ? designs
         .map(
           (
             d,
             i,
           ) => `<div class="version"><b>Version ${i + 1} · ${T.showTime(d.state.tick)}</b>
 <p>${esc(d.note || "No comment recorded.")}</p><small>${esc(new Date(d.at).toLocaleString())} · ${d.help ? "with help" : "on your own"}</small>
 <button data-version="${i}">Open version ${i + 1}</button></div>`,
         )
         .join("")
     : `<p>When you <a href="#build">build a tracker</a>, save the settings here to compare different designs.</p>`
 }
 <h2>Attempts</h2>${chapters
   .map((c) => {
     const rows = log.filter(
       (r) => r.key.startsWith(c.id + "-") && r.kind !== "design",
     );
     return `<details><summary>${c.id} · ${c.title} (${rows.length})</summary>
   <a href="#${c.id}">Open lesson</a>
   ${Array.from(new Set(rows.map((r) => r.prompt)))
     .map(
       (prompt) =>
         `<h3>${esc(prompt)}</h3><ol>${rows
           .filter((r) => r.prompt === prompt)
           .map(card)
           .join("")}</ol>`,
     )
     .join("")}</details>`;
   })
   .join("")}</div>`;
    for (const el of main.querySelectorAll("[data-version]"))
      el.onclick = () => {
        location.hash = "design-" + el.dataset.version;
      };
    $("#backup").onclick = () =>
      saveFile("Interface-Studio.json", notes.backup(), "application/json");
    $("#import").onclick = () => $("#upload").click();
    $("#upload").onchange = async () => {
      const file = $("#upload").files[0];
      if (!file) return;
      try {
        if (file.size > 8000000) throw Error();
        notes.restore(await file.text());
        notebook();
        $("#note-result").textContent =
          "Added any missing entries. Your earlier versions are still available.";
      } catch {
        $("#note-result").textContent =
          "Could not add this backup. Check that it is an Interface Studio notes file and fits. Your existing entries are unchanged.";
      }
    };
  }
  function render() {
    const id = location.hash.slice(1);
    if (id === "main") {
      main.focus();
      return;
    }
    player?.destroy();
    player = null;
    positionLab = null;
    const c = chapter(id);
    const design = /^design-(\d+)$/.exec(id);
    if (c) lesson(c);
    else if (id === "notes") notebook();
    else if (id === "build" || id.startsWith("FOX1-"))
      build(id === "build" ? "" : id);
    else if (design)
      build(
        "",
        notes.log().filter((a) => a.kind === "design")[Number(design[1])],
      );
    else cover();
    document.title =
      (c?.title || $("h1").textContent.trim()) + " · Interface Studio";
    if (id === "map") $("#map").scrollIntoView();
    else {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }
  $(".skip").onclick = (e) => {
    e.preventDefault();
    main.focus();
  };
  window.addEventListener("hashchange", render);
  render();
})();
