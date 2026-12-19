(function () {
  "use strict";
  const $ = (q) => document.querySelector(q);
  const data = window.UIExamples;
  const groups = Array.from(new Map(data.map((x) => [x.group, x.category])));
  const esc = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const query = $("#query");
  let active = "all";
  let modified = false;
  // Start with a range of problems. Topic tabs retain their natural order.
  const feature = [
    "moonrise",
    "alpine-parallax",
    "branch-posters",
    "spring-tag",
    "fox-frame",
    "firefly-count",
    "glaze-light",
    "sticker-shift",
    "last-train",
    "kiln-shelf",
    "paper-wings",
    "orrery",
  ];
  const order = (x) => {
    const i = feature.indexOf(x.id);
    return i < 0 ? feature.length : i;
  };
  function setGroup(group) {
    active = group;
    for (const button of document.querySelectorAll("[data-group]"))
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.group === group),
      );
    list();
  }
  for (const [key, name] of [["all", "Everything"], ...groups]) {
    const b = document.createElement("button");
    b.dataset.group = key;
    b.textContent = name;
    b.onclick = () => setGroup(key);
    $(".group").append(b);
  }
  const filler = new Set(
    "me mine you your we he she they them their its it who how why where what can could should would does did will when with i m s t re a an to on my and in of is into from for the do this that any are was if as by be please want using use make help".split(
      " ",
    ),
  );
  const terms = (text) =>
    text
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((s) => s && !filler.has(s));
  function score(x, need) {
    const id = terms(x.id),
      subject = terms([x.title, x.category, x.problem, ...x.tags].join(" ")),
      description =
        x.source["SKILL.md"].match(/^description:(.*)$/m)?.[1] || "",
      notes = terms(x.tip + " " + description);

    let matches = 0,
      weight = 0;
    for (const word of need) {
      const strength =
        (id.includes(word) ? 8 : 0) +
        (subject.includes(word) ? 3 : 0) +
        (notes.includes(word) ? 1 : 0);
      if (strength) matches++;
      weight += strength;
    }
    return { matches, weight };
  }
  function list() {
    const need = [...new Set(terms(query.value))];
    const ranked = data
      .filter((x) => active === "all" || x.group === active)
      .map((x) => ({ x, ...score(x, need) }))
      .filter(({ matches }) => matches || !query.value.trim())
      .sort(
        (a, b) =>
          b.matches - a.matches ||
          b.weight - a.weight ||
          (!need.length && active === "all" ? order(a.x) - order(b.x) : 0),
      );
    // As in ftl tips, keep every full match. If nobody covers every word,
    // show the closest matches and label them as suggestions.
    const top = ranked[0],
      partial = top && top.matches < need.length;
    const found =
      !top || !need.length
        ? ranked
        : ranked.filter(
            (row) =>
              row.matches === top.matches &&
              (!partial || row.weight === top.weight),
          );
    $("#count").textContent = partial
      ? found.length === 1
        ? "1 close match"
        : found.length + " close matches"
      : found.length === 1
        ? "1 working example"
        : found.length + " working examples";
    $("#none").hidden = found.length > 0;
    const showing = !!query.value.trim();
    $(".samples").hidden = showing;
    $(".first-hit").hidden = !showing;
    const hit = $("#top-match");
    hit.hidden = !top;
    $("#no-match").hidden = !!top;
    if (showing && top) {
      hit.href = "#" + top.x.id;
      $("#top-match img").src = "preview/" + top.x.id + ".jpg";
      $("#top-match span").textContent = top.x.title + "\u00a0→";
    }
    $("#cards").innerHTML = found
      .map(
        ({ x }, i) => `<article>
 <a href="#${x.id}" class="hero" data-id="${x.id}">
 <div><img loading="${i < 6 ? "eager" : "lazy"}" src="preview/${x.id}.jpg" alt="" width="620" height="390"></div>
 <span class="small">${esc(x.category)}</span>
 <h2>${esc(x.title)} <span>→</span></h2></a><p>${need.length ? `<strong class="problem">${esc(x.problem)}</strong>` : ""}${esc(x.tip)}</p>
 <nav><a href="#${x.id}/edit" aria-label="Edit ${esc(x.title)}">Edit</a><a href="#${x.id}/source" aria-label="Source for ${esc(x.title)}">Source</a><a href="#${x.id}/agent" aria-label="Agent guide for ${esc(x.title)}">Agent guide</a>
 <a class="launch" href="${x.id}/index.html" aria-label="Open ${esc(x.title)} full size">Open ↗</a></nav></article>`,
      )
      .join("");
  }
  query.oninput = list;
  query.onkeydown = (e) => {
    if (
      e.key === "Enter" &&
      !e.isComposing &&
      query.value.trim() &&
      !$("#top-match").hidden
    ) {
      e.preventDefault();
      $("#top-match").click();
    }
  };
  for (const b of document.querySelectorAll(".samples button"))
    b.onclick = () => {
      query.value = b.textContent;
      setGroup("all");
      query.focus();
    };
  $("#clear").onclick = $("#none button").onclick = () => {
    query.value = "";
    setGroup("all");
    query.focus();
  };
  function copy(
    text,
    field = $("#copied"),
    message = "Copied.",
    current = () => true,
  ) {
    const fallback = () => {
      if (!field.isConnected || !current()) return;
      field.innerHTML =
        '<label>Copy the selected text<textarea readonly rows="4"></textarea></label>';
      const a = field.querySelector("textarea");
      a.value = text;
      a.focus();
      a.select();
    };
    if (!navigator.clipboard?.writeText) return fallback();
    navigator.clipboard.writeText(text).then(() => {
      if (field.isConnected && current()) field.textContent = message;
    }, fallback);
  }
  function download(name, content, type) {
    const a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(new Blob([content], { type }));
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function brief(x) {
    return `Use the local Free to Learn example ${x.id} as a reference. Work in a fresh copy only. Read SKILL.md and ${x.starting}. Reproduce the original failure and repair before editing.
${x.challenge}
Check this result
${x.verify}
Open the changed page at desktop and phone widths. Try another input. Show the changed lines, what you saw on both screens and anything you could not verify. Keep other files and work intact. Do not publish.

${x.skill.trim()}`;
  }

  function chatTask(x) {
    return `Build “${x.next.title}” as one offline index.html using only this message. Return the complete file in chat. No installs or publishing.

${x.next.task}

Check the result
${x.next.check}

Adapt the rule below to the task’s values. Try a second input and check phone and desktop widths. Say what you tested and what remains unverified.

Reference from Free to Learn · ${x.id}
`;
  }

  // Plain text only. Leave drafts out of the URL, storage, exports and examples.
  function adapt(x, pattern) {
    const inputs = ["#own-area", "#own-change", "#own-proof"].map((id) =>
      $(id),
    );
    const preview = $("#own-message");
    const status = $("#own-status");
    let revision = 0;
    const refresh = () => {
      revision++;
      const [area, change, proof] = inputs.map((f) => f.value.trim());
      const ready = Boolean(area && change && proof);
      $("#own-copy").disabled = !ready;
      $("#own-ready").hidden = !ready;
      status.replaceChildren();
      preview.value = ready
        ? `Help me adapt one rule to my project. Reply in chat only.

Work on this part
${area}

Change one thing
${change}

Check the result
${proof}

If the current code is missing, ask me for the smallest relevant snippet first. Keep existing names, inputs and outputs. Adapt the rule to my units and values. Return just the replacement and a check I can run. Leave other behavior alone. Say which results you predict and which you actually observed.

Example from Free to Learn · ${x.id}
${pattern}`
        : "";
    };
    for (const input of inputs) input.oninput = refresh;
    $("#own-clear").onclick = () => {
      for (const input of inputs) input.value = "";
      refresh();
      inputs[0].focus();
    };
    $("#own-copy").onclick = () => {
      // A delayed permission answer must not recreate a cleared draft.
      const requested = ++revision;
      copy(
        preview.value,
        status,
        "Copied your job and the example.",
        () => revision === requested,
      );
    };
    refresh();
  }

  function showVersion(x, edited) {
    modified = edited;
    const path = edited
      ? "edited/" + x.id + "-edit.html"
      : x.id + "/index.html";
    const frame = $("#detail iframe");
    if (frame.getAttribute("src") !== path) frame.src = path;
    $(".views a").href = path;
    $("#version").textContent = edited ? "Edit" : "Original";
    $("#version").classList.toggle("changed", edited);
  }
  function panel(x, mode) {
    const section = $("#lesson");
    section.className = mode;
    for (const el of document.querySelectorAll(".panels a"))
      el.setAttribute(
        "aria-current",
        el.dataset.panel === mode ? "page" : "false",
      );
    const links = `<div class="take"><h3>Change the example</h3><p>${esc(x.challenge)}</p><h3>Check the edit</h3><p>${esc(x.verify)}</p></div>`;
    const tools = `<p id="copied" role="status"></p>`;
    const live = document.documentElement.hasAttribute("data-school");
    const festival =
      live && x.id === "night-bloom"
        ? '<p><a href="../updraft/index.html">Redesign a festival pass with this rule in Updraft →</a></p>'
        : live && x.id === "toy-bot"
          ? '<p><a href="../parade/index.html">Try the finished mask in Night Parade →</a></p>'
          : "";
    const workshop =
      live && ["setlist", "radio-dial"].includes(x.id)
        ? '<p><a href="../cinema/index.html">Try this rule at the Night Owl film club →</a></p>'
        : live && ["star-skip", "lantern-hop"].includes(x.id)
          ? '<p><a href="../midnight/index.html">Try this rule in Pip’s Midnight Mail →</a></p>'
          : festival;
    const handoff = live
      ? `<p><a href="../tools.html?study=${x.id}">Get the Windows or Mac commands for this example →</a></p>`
      : '<p><a href="https://github.com/itsHabib/free-to-learn#install-ftl">Get FTL and the Windows, Mac or Linux commands ↗</a></p>';
    const cmd = `<p>To make an editable copy, extract the original ZIP or run the optional Free to Learn program (FTL) from its own folder. Pick a new folder name.</p><pre><code>./ftl example ${x.id} --out try-${x.id}</code></pre>
 <p>On Windows replace <code>./ftl</code> with <code>.\\ftl.exe</code>. Open the new folder’s <code>index.html</code> in a browser. To compare the worked edit, run the command again with <code>--edited</code> and a different folder name.</p>${handoff}`;
    if (mode === "edit") {
      const diffs = x.edit
        .map(
          ([f, a, b]) =>
            `<div class="diff"><h3>${esc(f)}</h3><pre><del><span>Before</span>${esc(a)}</del><ins><span>After</span>${esc(b)}</ins></pre></div>`,
        )
        .join("");
      section.innerHTML = `<h2>Try a code edit</h2>
    <p>${esc(x.challenge)} What do you expect to change?</p><p>Try both versions here without installing anything. To edit a copy yourself, open the file below in a text editor, make the change, save and reload the page. The <a href="#${x.id}/agent">Agent guide</a> has the original project ZIP and a task you can copy.</p>
    <div class="buttons"><button id="apply" class="primary">Run the edit</button><button id="reset">Restore original</button></div>
    <p id="version-note" role="status"></p>
    <details><summary>What to check</summary><p>${esc(x.verify)}</p></details>
    ${diffs}
    <p><a href="edited/${x.id}-edit.html" download="${x.id}-edit.html">Save the edited page ↓</a></p>
    <p>Open the saved HTML in your browser or edit it in a text editor. It includes the drawing and code. The original folder stays untouched.</p>${cmd}`;
      section.querySelector("a[download]").onclick = (e) => {
        e.preventDefault();
        // Local links with download can navigate instead. A blob works offline.
        const page = portablePage({ ...x.source, ...x.revision }, x.id);
        download(e.currentTarget.download, page, "text/html;charset=utf-8");
      };
      const refresh = () => {
        $("#version-note").textContent = modified
          ? "The demo now runs the changed code. Try both designs again."
          : "The demo runs the original code.";
        $("#apply").disabled = modified;
        $("#reset").disabled = !modified;
      };
      for (const id of ["apply", "reset"])
        $("#" + id).onclick = () => {
          showVersion(x, id === "apply");
          refresh();
          $("#" + (modified ? "reset" : "apply")).focus({
            preventScroll: true,
          });
          if (innerWidth < 935) $(".demo").scrollIntoView({ block: "start" });
        };
      refresh();
      return;
    }
    if (mode === "source") {
      section.innerHTML = `<h2>Working source</h2><p><a href="#${x.id}/agent">Get the original project and the brief →</a></p><p>${modified ? "The demo runs your edit. Changed files have a star." : "The demo uses these files. Start with <code>" + x.starting + "</code>."} <a href="#${x.id}/edit">${modified ? "Review the change" : "Try an edit"} →</a></p>
   <div class="files"><select aria-label="Source file">${x.files.map((name) => `<option value="${esc(name)}">${esc(name)}${modified && x.revision[name] ? " ★" : ""}</option>`).join("")}</select><button>Copy file</button></div>${tools}
   <pre class="source-file" tabindex="0"><code></code></pre>${links}${cmd}`;
      const select = $(".files select");
      const current = (name) =>
        modified && Object.hasOwn(x.revision, name)
          ? x.revision[name]
          : x.source[name];
      select.value = modified ? x.edit[0][0] : x.starting;
      const view = () => {
        $(".source-file code").textContent = current(select.value);
        $("#copied").textContent = "";
        $(".source-file").scrollTo(0, 0);
      };
      select.onchange = view;
      view();
      $(".files button").onclick = () => copy(current(select.value));
      return;
    }
    if (mode === "agent") {
      const pattern = x.source["PATTERN.md"];
      const task = chatTask(x);
      const title = pattern.split("\n", 1)[0].replace(/^# /, "");
      section.innerHTML = `<section class="pattern" aria-labelledby="pattern-title">
    <span class="small">Chat · No files needed</span>
    <h2 id="pattern-title">${esc(title)}</h2>
    <p>Copy just the rule and code, or add the task “${esc(x.next.title)}”.</p>
    ${x.source["HANDOFF.md"] ? `<p class="one-project"><a href="${x.id}/workshop.html">Try a working page with one job for an agent →</a></p>` : ""}
    <div class="buttons"><button class="primary" id="copy-pattern">Copy pattern</button><button id="copy-task-pattern">Copy task + pattern</button></div>
    <p id="copied-pattern" role="status"></p>
    <details id="preview-pattern">
      <summary>Preview pattern and task</summary>
      <h3>Pattern · PATTERN.md</h3>
      <pre tabindex="0" role="region" aria-label="Pattern text"><code></code></pre>
      <h3>Task · pasted before the pattern</h3>
      <p class="task-text"></p>
    </details>
    <details id="own-job">
      <summary>Use in my project</summary>
      <p>Ask for one change in chat. Use made-up names. Keep private code and personal details out. Leaving this view clears your draft.</p>
      <label>Which part should change?<input type="text" autocomplete="off" id="own-area" placeholder="A menu tab, the score, a camera…" maxlength="130"></label>
      <label>What should it do?<textarea id="own-change" rows="2" autocomplete="off" placeholder="Describe one visible improvement" maxlength="480"></textarea></label>
      <label>How will you know?<textarea id="own-proof" rows="2" autocomplete="off" placeholder="Try a specific input. What should you see?" maxlength="480"></textarea></label>
      <label hidden id="own-ready">Exact message<textarea id="own-message" readonly rows="7" autocomplete="off"></textarea></label>
      <div class="buttons"><button class="primary" id="own-copy" disabled>Copy my job + pattern</button><button id="own-clear">Clear</button></div>
      <p id="own-status" role="status"></p>
    </details>
    </section>
    <h2>Practice with the original</h2>
    <p>Extract the ZIP into a fresh folder. Give your agent that folder and the practice brief.</p>
    <div class="buttons"><button id="get-project">Get the original ZIP ↓</button><button id="brief">Copy brief and guide</button></div>${tools}
    <details id="practice">
      <summary>Preview the practice edit and guide</summary>
      ${links}<div class="markdown">${x.guide}</div>
    </details>
    <details id="elsewhere">
    <summary>New project · ${esc(x.next.title)}</summary>
    <p>${esc(x.next.task)}</p>
    <h3>Check the result</h3><p>${esc(x.next.check)}</p>
    <p>Borrow the rule from <code>${esc(x.starting)}</code>. Build the new page in a folder of its own. This task is in <code>NEXT.md</code>. Send it with your copy. Open the new <code>project/index.html</code> and try a second input before you accept the result.</p>
    <div class="buttons"><button id="copy-next">Copy new project task</button></div><p id="copied-next" role="status"></p>${festival}
    </details>
    <details id="commands">
      <summary>Use local FTL or MCP</summary>
      <h3>Read the pattern</h3>
      <pre><code>./ftl example ${esc(x.id)} --pattern</code></pre>
      <p>With MCP, call <code>ftl_examples</code> with these arguments.</p>
      <pre><code>${esc(JSON.stringify({ id: x.id, file: "PATTERN.md" }))}</code></pre>
      ${x.source["HANDOFF.md"] ? `<h3>Give the model one function</h3><pre><code>./ftl example ${x.id} --file HANDOFF.md</code></pre>` : ""}
      <h3>Copy the project</h3>${cmd}
    </details>`;
      $("#preview-pattern code").textContent = pattern;
      $("#preview-pattern .task-text").textContent = task;
      adapt(x, pattern);
      const status = $("#copied-pattern");
      $("#copy-pattern").onclick = () =>
        copy(pattern, status, "Pattern copied.");
      $("#copy-task-pattern").onclick = () =>
        copy(task + pattern, status, "Task and pattern copied.");
      $("#get-project").onclick = () =>
        download(
          x.id + ".zip",
          Uint8Array.from(atob(x.project), (c) => c.charCodeAt(0)),
          "application/zip",
        );
      $("#brief").onclick = () => copy(brief(x));
      $("#copy-next").onclick = () =>
        copy(x.source["NEXT.md"], $("#copied-next"));
      for (const a of section.querySelectorAll(".markdown a")) {
        const name = a.getAttribute("href").split("#")[0];
        if (!x.files.includes(name)) {
          a.replaceWith(document.createTextNode(a.textContent));
          continue;
        }
        a.href = "#" + x.id + "/source";
        a.onclick = (e) => {
          e.preventDefault();
          history.pushState(null, "", a.href);
          panel(x, "source");
          const sel = $(".files select");
          sel.value = name;
          sel.onchange();
          sel.focus();
        };
      }
      return;
    }
    section.innerHTML = `<h2>What to watch</h2><p><strong class="problem">${esc(x.problem)}</strong>${esc(x.tip)}</p><p>Change the input in the demo, compare both versions and check what stayed put. Open <strong>Full size</strong> to use the whole screen.</p>${links}
  <a href="#${x.id}/edit">Try the edit in the browser →</a>
    ${x.source["HANDOFF.md"] ? `<p class="one-project"><a href="${x.id}/workshop.html">Play ${esc(x.next.title)} →</a> Try one function with an agent.</p>` : ""}
   <p><a href="#${x.id}/agent">Get a ZIP and agent brief →</a></p><p>Want to use this rule elsewhere? Try <a class="next-page" href="#${x.id}/project">${esc(x.next.title)}</a>.</p>${workshop}`;
  }
  let last = "",
    returnId = "";
  function render() {
    const [id, page] = location.hash.slice(1).split("/");
    const x = data.find((r) => r.id === id);
    $("#browse").hidden = !!x;
    $("#detail").hidden = !x;
    document.title = x
      ? x.title + " · UI field guide"
      : "UI field guide · Free to Learn";
    if (!x) {
      $("#detail").replaceChildren();
      last = "";
      if (id === "agent") $("#agent").scrollIntoView();
      else if (id === "browse") {
        returnId = "";
        window.scrollTo(0, 0);
      } else if (returnId) {
        const back = $('[data-id="' + returnId + '"]');
        back?.focus({ preventScroll: true });
        back?.scrollIntoView({ block: "center" });
        returnId = "";
      } else window.scrollTo(0, 0);
      return;
    }
    if (id !== last) {
      $("#detail").innerHTML =
        `<div class="back"><a href="#all">← All examples</a><span class="small">${esc(x.category)}</span></div><h1>${esc(x.title)}</h1>
  <div class="work"><div class="demo">
   <div class="views"><button aria-pressed="true" data-width="fit">Fit</button>
     <button aria-pressed="false" data-width="phone">Phone</button><span id="version">Original</span><a href="${id}/index.html">Full size ↗</a></div>
   <iframe src="${id}/index.html" title="Interactive example · ${esc(x.title)}"></iframe>
   <p class="more-room">Scroll inside the example for all controls or open <strong>Full size</strong>.</p>
  </div>
  <div class="info"><nav class="panels" aria-label="How to use this example">
   <a href="#${id}" data-panel="try">Try it</a><a href="#${id}/edit" data-panel="edit">Edit</a><a href="#${id}/source" data-panel="source">Source</a><a href="#${id}/agent" data-panel="agent">Agent guide</a>
  </nav><div id="lesson"></div></div></div>`;
      for (const b of document.querySelectorAll("[data-width]"))
        b.onclick = () => {
          for (const btn of document.querySelectorAll("[data-width]"))
            btn.setAttribute("aria-pressed", String(b === btn));
          $("#detail iframe").classList.toggle(
            "phone",
            b.dataset.width === "phone",
          );
        };
      modified = false;
      window.scrollTo(0, 0);
      last = id;
      returnId = id;
      const title = $("#detail h1");
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
    panel(
      x,
      page === "project" || page === "adapt"
        ? "agent"
        : ["source", "agent", "edit"].includes(page)
          ? page
          : "try",
    );
    if (page === "project" || page === "adapt") {
      const box = $(page === "adapt" ? "#own-job" : "#elsewhere");
      box.open = true;
      box.querySelector("summary").focus({ preventScroll: true });
      box.scrollIntoView({ block: "start" });
    } else if (page && innerWidth < 935)
      $(".panels").scrollIntoView({ block: "start" });
  }
  setGroup("all");
  window.addEventListener("hashchange", render);
  // A browser may keep the whole page alive when the learner follows a link.
  window.addEventListener("pagehide", () => $("#own-clear")?.click());
  render();
})();
