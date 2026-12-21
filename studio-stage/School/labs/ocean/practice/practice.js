(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const byText = (tag, label, style = "") => {
    const item = document.createElement(tag);
    item.className = style;
    item.textContent = label;
    return item;
  };
  const button = (label, action) => {
    const item = byText("button", label, "quiet");
    item.type = "button";
    item.addEventListener("click", action);
    return item;
  };
  const editor = $("draft");
  const prediction = $("prediction");
  const maxDraft = 65536;
  const key = "ftl.practice.v1." + material.slug;
  const cases = material.cases;
  const current = () => cases[selected];
  const record = () => work[selected];
  const attempted = entry => entry.history.filter(item => item.result);
  const passed = item => item.result?.checks?.every(check => check.ok) === true;
  const earned = index => attempted(work[index]).some(item => item.version === cases[index].version && passed(item));
  const newDraft = item => ({
    version: item.version, code: item.starter, prediction: "", assistance: [],
    question: item.question, history: []
  });

  let selected = 0;
  let running = false;
  let warning = "";
  let stored = null;
  const work = load();

  function load() {
    const empty = cases.map(newDraft);
    try {
      stored = localStorage.getItem(key);
      if (!stored) return empty;
      const data = JSON.parse(stored);
      if (!Array.isArray(data) || data.length !== cases.length) throw Error();
      return data.map((entry, i) => {
        if (!entry || typeof entry.code !== "string" || typeof entry.prediction !== "string" ||
            !Array.isArray(entry.history) || !Array.isArray(entry.assistance)) throw Error();
        if (entry.version === cases[i].version) return entry;
        const { history, ...old } = entry;
        return { ...empty[i], history: [...history, { ...old, backup: "Earlier edition" }] };
      });
    } catch {
      warning = "This browser could not load or store practice work. Earlier records have been left in place.";
      return empty;
    }
  }

  function save() {
    if (!warning) {
      try {
        if (localStorage.getItem(key) !== stored) {
          warning = "Another tab changed this course. Its work has been left in place.";
        } else {
          const json = JSON.stringify(work);
          localStorage.setItem(key, json);
          stored = json;
        }
      } catch {
        warning = "Browser storage is full or unavailable.";
      }
    }
    $("storage").textContent = warning ? "Only in this tab" : "Draft saved in this browser";
    if (!warning) return;
    $("saveWarning").hidden = false;
    $("saveWarning").textContent = warning + " New trials stay in this tab only. Download My work before closing it.";
  }

  function snapshot() {
    const entry = record();
    return {
      time: new Date().toISOString(), version: entry.version, question: entry.question,
      prediction: entry.prediction, code: entry.code, assistance: [...entry.assistance]
    };
  }

  function matches(item) {
    return item && item.code === editor.value && item.prediction === prediction.value &&
      item.version === current().version;
  }

  function stash(label) {
    const latest = record().history.at(-1);
    if (matches(latest) || (editor.value === current().starter && !prediction.value)) return;
    record().history.push({ ...snapshot(), backup: label });
  }

  function change() {
    record().code = editor.value;
    record().prediction = prediction.value;
    prediction.removeAttribute("aria-invalid");
    $("predictHelp").classList.remove("error");
    $("predictHelp").textContent = "Predict first. Try the starter, edit a line and run the checks again.";
    $("stale").hidden = matches(attempted(record()).at(-1));
    save();
  }

  function tabs() {
    $("tabs").replaceChildren();
    cases.forEach((item, i) => {
      const state = earned(i) ? "Passed at least once" : attempted(work[i]).length ? "Tried" : "";
      const tab = button("", () => choose(i, true));
      tab.append(byText("span", "0" + (i + 1)), byText("strong", item.label));
      const badge = byText("span", earned(i) ? "✓" : state ? "•" : "", "badge");
      badge.setAttribute("aria-hidden", "true");
      tab.append(badge);
      tab.setAttribute("aria-label", "Repair " + (i + 1) + ". " + item.label + ". " + state);
      if (selected === i) tab.setAttribute("aria-current", "step");
      tab.disabled = running;
      $("tabs").append(tab);
    });
    $("progress").textContent = cases.filter((_, i) => earned(i)).length + " of " + cases.length + " passed at least once";
  }

  // Text nodes keep arbitrary source inert, including markup inside strings.
  const paint = $("paint");
  function coloredLine(source) {
    const row = byText("span", "", "source-line");
    const tokens = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60[^\x60\n]*\x60)|(\b(?:if|else|for|of|return|export|const|let|function|new|throw|while|continue|break|try|catch|typeof|true|false|null|undefined)\b)|(\b\d+(?:\.\d+)?\b)|([a-zA-Z_$][\w$]*)(?=\()/g;
    let at = 0;
    for (const match of source.matchAll(tokens)) {
      const kind = match[1] ? "comment" : match[2] ? "string" : match[3] ? "key" : match[4] ? "num" : "call";
      row.append(source.slice(at, match.index), byText("span", match[0], kind));
      at = match.index + match[0].length;
    }
    row.append(source.slice(at) || (at === 0 ? "\u200b" : ""));
    return row;
  }

  function highlight() {
    const lines = editor.value.split("\n");
    const plain = editor.value.length > 24000 || lines.length > 1000 || lines.some(line => line.length > 600);
    paint.replaceChildren(...(plain ? [] : lines.map(coloredLine)));
    alignText();
  }

  function alignText() {
    // Account for non-overlay scrollbars and font differences. Fall back to
    // native textarea ink whenever virtual and actual lines do not align.
    paint.style.right = editor.offsetWidth - editor.clientWidth + "px";
    const plain = !paint.children.length || Math.abs(paint.scrollHeight - editor.scrollHeight) > 2;
    editor.parentElement.classList.toggle("plain", plain);
    followScroll();
  }

  function followScroll() {
    paint.scrollTop = editor.scrollTop;
  }
  new ResizeObserver(alignText).observe(editor);

  function setCode(code) {
    editor.value = code;
    editor.scrollTop = editor.scrollLeft = 0;
    highlight();
  }

  function findFunction() {
    const name = current().focus;
    const index = editor.value.indexOf("function " + name);
    if (index < 0) {
      $("notice").textContent = "Keep the function named " + name + ".";
      editor.focus();
      return;
    }
    const start = index + "function ".length;
    const lines = editor.value.slice(0, index).split("\n").length;
    editor.focus();
    editor.setSelectionRange(start, start + name.length);
    const line = paint.children[lines - 1];
    if (line) editor.scrollTop = Math.max(0, line.offsetTop - 50);
    editor.scrollLeft = 0;
  }

  function choose(index, focus = false) {
    selected = index;
    const item = current();
    $("caseTitle").textContent = item.title;
    $("brief").textContent = item.brief;
    $("question").textContent = item.question;
    // Only prebuilt drawing elements go here. No edited code or trial data.
    $("diagram").innerHTML = item.diagram;
    $("diagram").setAttribute("aria-label", item.alt);
    $("terminal").textContent = "ftl jam " + material.slug + " --case " + (selected + 1);
    $("randomNote").hidden = !item.random;
    $("jump").title = "Find " + item.focus;
    $("jump").setAttribute("aria-label", "Find function " + item.focus);
    prediction.value = record().prediction;
    setCode(record().code);
    change();
    tabs();
    results();
    if (focus) $("tabs").children[index].focus();
  }

  // The only programmatic path from the page to learner execution is a
  // one-shot, sandboxed document. Never fall back to executing on this page.
  function evaluate(item, draft) {
    return new Promise(resolve => {
      const frame = document.createElement("iframe");
      frame.hidden = true;
      frame.title = "Temporary exercise checker";
      frame.sandbox = "allow-scripts";
      const channel = new MessageChannel();
      const timer = setTimeout(() => finish({ error: "runner" }), 5000);
      function finish(result) {
        clearTimeout(timer);
        channel.port1.close();
        frame.remove();
        resolve(result);
      }
      channel.port1.onmessage = event => {
        const report = event.data;
        if (report?.error) return finish(report);
        const valid = report?.checks?.length === item.names.length &&
          report.checks.every((c, i) => c.title === item.names[i] && typeof c.ok === "boolean");
        finish(valid ? report : { error: "runner" });
      };
      frame.onload = () => {
        frame.contentWindow.postMessage({ engine: item.engine, draft }, "*", [channel.port2]);
      };
      frame.src = "runner.html";
      document.body.append(frame);
    });
  }

  function busy(state) {
    running = state;
    editor.readOnly = prediction.readOnly = state;
    for (const id of ["run", "reset", "journalButton", "hint", "unsure"]) $(id).disabled = state;
    $("run").lastElementChild.textContent = state ? "Checking…" : "Run checks";
    $("results").inert = state;
    tabs();
  }

  async function run() {
    if (running) return;
    if (!prediction.value.trim()) {
      prediction.setAttribute("aria-invalid", "true");
      $("predictHelp").textContent = "Make a prediction before the first run. Choose Unsure if you want to see the example.";
      $("predictHelp").classList.add("error");
      prediction.focus();
      return;
    }
    const trial = snapshot();
    if (trial.code.length > maxDraft) return;
    busy(true);
    try {
      trial.result = await evaluate(current(), trial.code);
    } catch {
      trial.result = { error: "runner" };
    } finally {
      busy(false);
    }
    record().history.push(trial);
    save();
    tabs();
    results();
    $("status").focus({ preventScroll: true });
    $("results").scrollIntoView({ block: "start" });
  }

  function card(title, body) {
    const entry = byText("div", "", "explain");
    entry.append(byText("h3", title), byText("p", body));
    return entry;
  }

  function showChecks(checks) {
    const firstMiss = checks.findIndex(check => !check.ok);
    for (const [i, check] of checks.entries()) {
      const detail = document.createElement("details");
      const title = check.title.replace(/^\[INV-\d+\] (?:M\d+\. )?/, "");
      detail.className = check.ok ? "pass" : "miss";
      const summary = byText("summary", "");
      summary.append(byText("span", check.ok ? "Pass" : "Fix"), byText("span", title));
      detail.append(summary);
      if (check.ok) detail.append(byText("p", "All examples in this check passed."));
      if (check.message) detail.append(byText("code", check.message));
      if ("expected" in check) {
        const sample = document.createElement("dl");
        sample.append(byText("dt", "Expected"), byText("dd", check.expected),
          byText("dt", "Your result"), byText("dd", check.actual));
        detail.append(sample);
      }
      if (check.note) detail.append(byText("p", check.note, "seed"));
      detail.open = i === firstMiss;
      $("checks").append(detail);
    }
  }

  function showHints() {
    const revealed = record().assistance;
    $("hints").replaceChildren();
    for (const hint of revealed) $("hints").append(card("Try this", hint));
    $("hint").hidden = revealed.length >= current().hints.length;
    $("hint").textContent = revealed.length ? "Another hint" : "Show a hint";
  }

  function results() {
    const trial = attempted(record()).filter(item => item.version === current().version).at(-1);
    $("results").hidden = !trial;
    if (!trial) return;
    $("stale").hidden = matches(trial);
    const report = trial.result;
    const ok = passed(trial);
    const count = report.checks?.filter(check => check.ok).length || 0;
    $("results").classList.toggle("success", ok);
    $("status").textContent = report.error ? "Check paused" :
      count + " of " + report.checks.length + " checks passed" + (ok ? " · Repaired" : "");
    $("trace").replaceChildren(card("Your prediction", trial.prediction));
    $("extra").replaceChildren();
    $("checks").replaceChildren();
    showHints();
    if (report.error) {
      const messages = {
        module: "Check the JavaScript syntax and keep the original exports. Use only functions in this file.",
        timeout: "The checker stopped after 1.5 seconds. Check that each loop advances and can finish.",
        runner: "The isolated checker could not start. Keep all practice files together. Try opening the folder through FTL Studio in a current browser."
      };
      $("checks").append(card("Try again", messages[report.error] || messages.runner));
      if (report.message) $("checks").append(byText("code", report.message));
      return;
    }
    $("trace").append(card("Compare your reasoning", current().explanation));
    if (!ok && earned(selected)) {
      $("trace").append(card("Earlier success", "A previous version passed. Check the differences below or restore the passing version from My work."));
    }
    showChecks(report.checks);
    $("hint").hidden ||= ok;
    if (!ok) {
      $("extra").append(button("Back to code", () => editor.focus()));
      return;
    }
    $("extra").append(card("One more prediction", current().transfer));
    const next = cases.findIndex((_, i) => !earned(i));
    if (next >= 0) $("extra").append(button("Try " + cases[next].label, () => choose(next, true)));
    else $("extra").append(button("Review all three repairs", openJournal));
  }

  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function restore(attempt) {
    stash("Before restore");
    record().assistance = [...attempt.assistance];
    prediction.value = attempt.prediction;
    setCode(attempt.code);
    change();
    results();
    $("journal").close();
    editor.focus();
  }

  function showHistory(index) {
    const list = $("history");
    list.replaceChildren();
    $("historyNote").textContent = cases[index].title + " · Restoring opens this repair. The download keeps all three repairs and their current drafts.";
    const { history } = work[index];
    if (!history.length) list.append(byText("p", "Run the checks to record your first attempt."));
    for (const [i, item] of history.entries()) {
      const row = document.createElement("details");
      const count = item.result?.checks?.filter(check => check.ok).length;
      const note = item.backup || (count == null ? "Check paused" : count + "/" + item.result.checks.length + " passed");
      row.append(byText("summary", "Version " + (i + 1) + " · " + note));
      row.append(byText("p", item.question), byText("p", item.prediction || "No prediction saved."));
      if (item.assistance.length) row.append(byText("p", item.assistance.join(" ")));
      row.append(byText("pre", item.code), button("Restore this version", () => {
        if (selected !== index) choose(index);
        restore(item);
      }));
      list.prepend(row);
    }
  }

  function openJournal() {
    const menu = $("historyRepair");
    menu.replaceChildren(...cases.map((entry, i) => new Option((i + 1) + ". " + entry.label, i)));
    menu.value = String(selected);
    menu.onchange = () => showHistory(Number(menu.value));
    showHistory(selected);
    $("journal").showModal();
    $("journal").scrollTop = 0;
  }

  $("journalButton").onclick = openJournal;
  $("closeJournal").onclick = () => $("journal").close();
  $("export").onclick = () => {
    const attempts = work.map((entry, i) => ({ id: cases[i].id, title: cases[i].title,
      testSHA256: cases[i].testSHA256, ...entry }));
    const data = { course: material.slug, saved: new Date().toISOString(), attempts };
    download(material.slug + "-practice.json", JSON.stringify(data, null, 2) + "\n", "application/json");
  };
  $("reset").onclick = () => $("resetBox").showModal();
  $("resetBox").onclose = () => {
    if ($("resetBox").returnValue !== "reset") return;
    $("resetBox").returnValue = "";
    stash("Before reset");
    record().assistance = [];
    prediction.value = "";
    setCode(current().starter);
    change();
    results();
    editor.focus();
  };
  $("unsure").onclick = () => {
    if (!prediction.value.trim()) prediction.value = "I’m unsure. Show me the example.";
    change();
    $("run").focus();
  };
  $("jump").onclick = findFunction;
  $("download").onclick = () => download("solution.mjs", editor.value, "text/javascript");
  $("hint").onclick = () => {
    const seen = record().assistance;
    if (seen.length < current().hints.length) seen.push(current().hints[seen.length]);
    showHints();
    $("hints").scrollIntoView({ block: "nearest" });
    save();
  };
  $("run").onclick = run;
  editor.oninput = () => { change(); highlight(); };
  editor.onscroll = followScroll;
  prediction.oninput = change;
  document.addEventListener("keydown", event => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    run();
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $("shortcut").textContent = "⌘ + Enter";
  choose(0);
})();
