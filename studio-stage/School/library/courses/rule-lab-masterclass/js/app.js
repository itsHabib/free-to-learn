(() => {
  // engines/run-card.js
  var GROUPS = [
    { key: "build", title: "Build" },
    { key: "prove", title: "Prove" }
  ], LINES = [
    {
      key: "decision",
      group: "build",
      label: "The decision",
      chapter: 1,
      example: "For each support ticket, pick one of 6 queues."
    },
    {
      key: "never",
      group: "build",
      label: "What must never happen",
      chapter: 1,
      example: "A refund request never goes to the sales queue."
    },
    {
      key: "group",
      group: "build",
      label: "The group you split by",
      chapter: 3,
      example: "Customer ID."
    },
    {
      key: "baseline",
      group: "build",
      label: "The simple baseline to beat",
      chapter: 3,
      example: "A table of the most common queue for each product and keyword."
    },
    {
      key: "unsure",
      group: "build",
      label: "When the system is unsure",
      chapter: 5,
      example: "Show the top two queues to a person."
    },
    {
      key: "log",
      group: "build",
      label: "What you log for replay",
      chapter: 6,
      example: "Every queue the guards allowed for the ticket, and what each check said."
    },
    {
      key: "checker",
      group: "prove",
      label: "How you test the checker",
      chapter: 11,
      example: "One answer I know is right, one I know is wrong, and one right answer with a fault put in."
    },
    {
      key: "bar",
      group: "prove",
      label: "The bar, written before the run",
      chapter: 12,
      example: "At least 5 points better than the table on the sealed customers."
    },
    {
      key: "sealed",
      group: "prove",
      label: "The sealed set",
      chapter: 12,
      example: "Customers whose hash slot is below 0.20, scored once."
    },
    {
      key: "stop",
      group: "prove",
      label: "When you stop",
      chapter: 7,
      example: "When a version that breaks no invariant is within 3 points of human agreement, or after 3 tries."
    }
  ], EXAMPLE_VALUES = Object.fromEntries(LINES.map((line) => [line.key, line.example])), EMPTY_VALUES = Object.fromEntries(LINES.map((line) => [line.key, ""])), ATHLETE_VALUES = {
    decision: "Predict each athlete’s percentile on this week’s workout before the start.",
    never: "Never credit a clean above the athlete’s recorded maximum in this simulation.",
    group: "Keep held-out athletes and held-out workouts out of training, even in other pairings.",
    baseline: "Use the median past percentile for each band of load as a percent of maximum.",
    unsure: "If pacing is missing, show the range for that band and ask the coach for a split time.",
    log: "Save athlete and workout IDs, load, maximum, pacing, all forecasts and vetoes, then the result.",
    checker: "At a 195 lb maximum, accept zero cleans at 205 lb, reject one, then change a valid 185 lb rep to 205 lb and reject it.",
    bar: "Cut mean absolute error by at least 3 percentile points versus the table, with zero impossible reps.",
    sealed: "Score reserved athletes on reserved workouts once. For a missing pace, score the table’s estimate so the model earns no gain.",
    stop: "Stop after 3 full replays on development data. Freeze one version before opening the sealed set."
  }, TRADING_VALUES = {
    decision: "Take or skip each simulated setup. A take is right if the move covers costs and leaves a gain.",
    never: "Never take a setup when the spread alone equals or exceeds the expected move.",
    group: "Keep each trading day whole. Train on earlier days and compare results by volatility band.",
    baseline: "After the spread check, take only in bands where most past moves beat costs.",
    unsure: "Skip and flag the setup for review if the volatility band is missing.",
    log: "Save time, quotes, expected move, fees, band, both choices and vetoes, then the actual move.",
    checker: "For a 12¢ expected move, accept a skip at an 18¢ spread, reject a take, then widen a valid take’s spread to 18¢ and reject it.",
    bar: "Beat the table by 5 percentage points on correct take or skip calls after costs, with zero spread violations.",
    sealed: "Reserve the final 20 trading days. Score all setups once after freezing the rules.",
    stop: "Stop after 3 replays on earlier days. Keep the table if no legal version improves on it."
  }, GUIDES = {
    1: {
      question: "What will you decide, and what must even the highest score never allow?",
      athlete: "Predict the percentile, but credit zero 205 lb cleans at a 195 lb max.",
      trading: "Skip a 12¢ move if the spread alone costs 18¢.",
      systems: "Route EU-only traffic to a healthy EU server within 180 ms or hold it."
    },
    2: {
      question: "How can a few paired choices reveal a preference you haven’t written down?",
      athlete: "At equal strength, the coach ranks the faster split higher.",
      trading: "For the same 12¢ move, the trader picks a 2¢ spread over 6¢.",
      systems: "At equal delay, the operator picks the less loaded server.",
      bridge: [
        "On line 2, separate a preference from a rule that can never bend.",
        "Use the feature that changed the pick to build a simple table next."
      ]
    },
    3: {
      question: "What cheap table must you beat, and what must stay together for a fair test?",
      athlete: "Test a table of typical ranks by percent of max on new athletes and workouts.",
      trading: "Test a table of wins by volatility on later days, keeping each day intact.",
      systems: "Test a load and delay table on customers it has never seen."
    },
    4: {
      question: "How can a small tree rank options fairly when several signals interact?",
      athlete: "Among heavy lifts, use pace to rank athletes with similar strength.",
      trading: "Split by volatility, then ask if the move still covers the spread.",
      systems: "Among fast routes, prefer less load. Credit either route in a tie.",
      bridge: [
        "Give the tree and the table on line 4 the same cases and the same credit for ties.",
        "If identical inputs still lead to opposite results, look for a missing fact."
      ]
    },
    5: {
      question: "What missing fact could explain opposite outcomes, and what do you do without it?",
      athlete: "Without pacing, show a range and ask the coach for a split time.",
      trading: "If volatility is unknown, skip the setup and flag it for review.",
      systems: "Hold the request until you know which server has a cached copy."
    },
    6: {
      question: "Which limit belongs in code, and what must you save to replay the choice?",
      athlete: "Enforce the lift limit. Log load, max, pace and each forecast.",
      trading: "Apply the spread veto. Log both choices, quotes, fees and time.",
      systems: "Enforce 180 ms. Log every route, delay estimate and check result."
    },
    7: {
      question: "How will you catch a misleading win and know when to stop tuning?",
      athlete: "Replay the full forecast after a scoring change. Cap tuning at 3 runs.",
      trading: "Recheck costs on earlier days. Stop after 3 replays.",
      systems: "Check actual delays against accepted defaults. Stop after 3 trials."
    },
    8: {
      question: "How would you reuse the six parts of the lab in another decision?",
      athlete: "Keep the guard and table. Use load relative to max to compare lifts.",
      trading: "Keep the same checks. Swap in a spread veto and whole trading days.",
      systems: "Keep each customer together and check the winning route again.",
      bridge: [
        "Replay the decision on line 1. Can you explain each rejection using line 2?",
        "Chapter 9 offers practice. In Chapter 10, you’ll ask if you can trust the score."
      ]
    },
    10: {
      question: "What quick check could change what you do next?",
      athlete: "Check the date of the max lift. Retest a stale max or inspect the forecast.",
      trading: "Check cents versus dollars. Fix the feed or investigate the market.",
      systems: "Check the delay log. Repair missing samples or investigate the route.",
      bridge: [
        "Pick one fact from line 6 and name the action each result would trigger.",
        "Next, see if the checker on line 7 can tell those results apart."
      ]
    },
    11: {
      question: "Can your checker accept a good answer and catch a fault you plant?",
      athlete: "At a 195 lb max, change zero 205 lb reps to one. The checker must fail it.",
      trading: "Change a valid skip to a take at an 18¢ spread on a 12¢ move. Reject it.",
      systems: "Start with a passing 152 ms route. Change it to 196 ms and expect failure."
    },
    12: {
      question: "What gain will count as a win, and which cases will you open only once?",
      athlete: "Cut average absolute error by 3 percentile points on new athletes and workouts.",
      trading: "Beat the table by 5 percentage points on calls after costs over the last 20 days.",
      systems: "Cut delay by 10 ms on reserved customers with zero rule breaks."
    },
    13: {
      question: "How will you tell whether two scores came from the same test?",
      athlete: "Check the fingerprints of the workout file, lift records and scoring rules.",
      trading: "Match the quote file, trading days and fee settings by fingerprint.",
      systems: "Match each request by ID and check the payload and settings hashes.",
      bridge: [
        "Add fingerprints of the data and settings to the replay log on line 6.",
        "Check that the groups on line 9 stayed sealed, then look for repeated cases."
      ]
    },
    14: {
      question: "How much of the score comes from seeing the same case before?",
      athlete: "Score first attempts apart from repeats of an earlier workout.",
      trading: "Reuse only outcomes known at the time. Score fresh setups separately.",
      systems: "Separate first requests from repeats answered by a verified cache hit.",
      bridge: [
        "Add the time each answer became available to line 6.",
        "Compare scores on new cases before you declare a winner on line 8."
      ]
    },
    15: {
      question: "Which challenger still wins after you rule out every illegal choice?",
      athlete: "Discard a more accurate model if it credits one impossible lift.",
      trading: "Reject a higher hit rate bought by breaking the spread rule.",
      systems: "Reject the faster route if it sends EU-only traffic outside the EU.",
      bridge: [
        "Apply line 2 before line 8. Keep the current system unless a legal rival clears the bar.",
        "Save one rejected case as a test another person can repeat."
      ]
    },
    16: {
      question: "What can you ask a helper to return that you can check yourself?",
      athlete: "Ask for the scorecard and division leaderboard. Recompute the percentile.",
      trading: "Ask for dated quotes and fees. Recalculate the result after costs.",
      systems: "Ask for a request ID and route log. Rerun the residency and delay checks.",
      bridge: [
        "Share the evidence on line 6 without your guess. Rerun the returned case with line 7.",
        "After the final check, copy your Run Card with the result that changed your mind."
      ]
    }
  }, HEDGE = /\b(usually|mostly|normally|ideally|try to|where possible)\b|\bshould\b(?!\s+(never|not)\b)/i, ROW_WORDS = /\b(each|every|per|by)\s+rows?\b(?!['’])|\brow\s+(id|number|index)\b|^\W*rows?\W*$/i, bareRandom = (text) => /\brandom/i.test(text.replace(/\bnot\s+random/gi, " ")), rowAsUnit = (text) => bareRandom(text) || ROW_WORDS.test(text), NAMES_AN_ID = /\b(?!row\b)[a-z]+\s+ids?\b/i, notAGroup = (text) => rowAsUnit(text) && !NAMES_AN_ID.test(text), HAS_NUMBER = /\d|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|[a-z]+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)\s+(?:(?:development|percentage)\s+)?(?:trials?|tr(?:y|ies)|attempts?|runs?|points?|percent|minutes?|hours?|days?|violations?|failures?)\b/i, CHECKS = {
    never: (text) => HEDGE.test(text) ? "A rule that must never break has no exceptions. Write what is not allowed." : "",
    group: (text) => notAGroup(text) ? "A random row is not a group. What do the rows belong to: a customer, an athlete, a day?" : "",
    bar: (text) => HAS_NUMBER.test(text) ? "" : "Add a number: how much better, on which cases?",
    stop: (text) => HAS_NUMBER.test(text) ? "" : "Add a limit: a score, a number of tries or a time."
  };
  function checkLine(key, value) {
    let text = String(value ?? "").trim();
    if (!text) return { key, status: "missing", message: "" };
    let message = CHECKS[key] ? CHECKS[key](text) : "";
    return { key, status: message ? "look" : "filled", message };
  }
  function checkCard(values) {
    let lines = LINES.map((line) => checkLine(line.key, values[line.key])), count = (status2) => lines.filter((line) => line.status === status2).length, filled = count("filled"), look = count("look"), missing = count("missing"), total2 = LINES.length, caveat = "This check reads only the structure. It cannot tell whether the plan would work.", kind = filled === total2 ? "is-pass" : "is-warn", lead = `${filled} of ${total2} lines filled.`, parts = [];
    return missing && parts.push(`${missing} missing.`), look && parts.push(`${look} ${look === 1 ? "needs" : "need"} another look.`), { lines, filled, look, missing, total: total2, kind, lead, text: [...parts, caveat].join(" ") };
  }
  function cardText(values) {
    let out = ["My run card"];
    for (let group of GROUPS) {
      out.push("", group.title);
      for (let line of LINES.filter((l) => l.group === group.key)) {
        let text = String(values[line.key] ?? "").trim();
        out.push(`${line.label}: ${text || "(not filled in)"}`);
      }
    }
    return values.observation?.trim() && out.push("", "Case I tested", values.observation.trim()), out.join(`
`);
  }

  // labs/ui.js
  function esc(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmt(str) {
    return esc(str).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }
  var whole = (n) => n.toLocaleString("en-US");
  function share(count, total2) {
    return total2 ? `${whole(count)} of ${whole(total2)} (${Math.round(count / total2 * 100)}%)` : `${count} of 0`;
  }
  function labHeader(title, badgeText = "", badgeKind = "") {
    let badge = badgeText ? `<span class="lab-badge ${badgeKind}">${esc(badgeText)}</span>` : "";
    return `<div class="lab-header"><h3>${esc(title)}</h3>${badge}</div>`;
  }
  function note(text) {
    return `<p class="live-guard-sub">${fmt(text)}</p>`;
  }
  function stepHeading(text) {
    return `<h4 class="lab-step">${esc(text)}</h4>`;
  }
  function choiceBox(label, name, current, options, disabled = !1) {
    let off = disabled ? " disabled" : "", buttons = options.map(
      (o) => `<button type="button" class="btn btn-compact ${String(o.value) === String(current) ? "is-active" : ""}" data-choice="${esc(name)}" data-value="${esc(o.value)}" aria-pressed="${String(o.value) === String(current)}"${off}>${esc(o.label)}</button>`
    ).join("");
    return `<div class="control-box"><span class="control-label">${esc(label)}</span><div class="btn-row">${buttons}</div></div>`;
  }
  function controls(...boxes) {
    return `<div class="controls-grid">${boxes.join("")}</div>`;
  }
  function wireChoices(mount, onChoice) {
    mount.querySelectorAll("[data-choice]").forEach((btn) => {
      btn.addEventListener("click", () => onChoice(btn.getAttribute("data-choice"), btn.getAttribute("data-value")));
    });
  }
  function kpis(tiles3) {
    return `<div class="lab-kpis">${tiles3.map(
      (t) => `<div class="kpi-tile ${t.kind || ""}"><span class="kpi-label">${esc(t.label)}</span><span class="kpi-value">${esc(t.value)}</span></div>`
    ).join("")}</div>`;
  }
  function table(headers, rows) {
    let head = headers.map((h) => `<th scope="col">${esc(h)}</th>`).join(""), body = rows.map((row) => `<tr>${row.map((cell) => `<td>${cell && cell.html !== void 0 ? cell.html : esc(cell)}</td>`).join("")}</tr>`).join("");
    return `<div class="table-wrap"><table class="data-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function verdict(kind, lead, text) {
    return `<div class="verdict-banner ${kind}" role="status"><strong>${esc(lead)}</strong> ${fmt(text)}</div>`;
  }
  function pill(text, kind = "") {
    return `<span class="mini-pill ${kind}">${esc(text)}</span>`;
  }
  function bars(items, { max, ariaLabel = "Bar chart", labelWidth = 118, barWidth = 150 } = {}) {
    let top = max ?? Math.max(1, ...items.map((item) => item.value)), rowHeight = 26, height = items.length * rowHeight + 4, scale = (value) => Math.round(Math.max(0, Math.min(top, value)) / top * barWidth), rows = items.map((item, i) => {
      let y = i * rowHeight + 4, width = Math.max(1, scale(item.value)), hasMark = item.mark !== void 0 && item.mark !== null, markX = hasMark ? labelWidth + scale(item.mark) : 0, mark3 = hasMark ? `
        <rect x="${markX - 1}" y="${y - 3}" width="3" height="24" class="lab-bar-mark"></rect>` : "", textX = labelWidth + Math.max(width, hasMark ? scale(item.mark) + 2 : 0) + 6;
      return `
        <text x="0" y="${y + 14}" class="lab-bar-label">${esc(item.label)}</text>
        <rect x="${labelWidth}" y="${y}" width="${width}" height="18" rx="3" class="lab-bar ${item.kind || ""}"></rect>${mark3}
        <text x="${textX}" y="${y + 14}" class="lab-bar-value">${esc(item.valueText ?? String(item.value))}</text>`;
    }).join("");
    return `<svg class="lab-bars" viewBox="0 0 330 ${height}" role="img" aria-label="${esc(ariaLabel)}">${rows}</svg>`;
  }
  function checkBox(id, label, checked) {
    return `<label class="toggle-check"><input type="checkbox" id="${esc(id)}" ${checked ? "checked" : ""}><span>${fmt(label)}</span></label>`;
  }
  function sameControl(mount, id, choice, value) {
    return id ? mount.querySelector(`#${id}`) : choice === null ? null : [...mount.querySelectorAll("[data-choice]")].find((b) => b.getAttribute("data-choice") === choice && b.getAttribute("data-value") === value) ?? null;
  }
  function keepFocus(mount, fallback) {
    let nothing = () => {
    };
    if (typeof document > "u") return nothing;
    let el = document.activeElement;
    if (!el || el === mount || typeof mount.contains != "function" || !mount.contains(el)) return nothing;
    let id = el.getAttribute("id"), choice = el.getAttribute("data-choice"), value = el.getAttribute("data-value");
    return () => {
      let usable = (node) => !!node && !node.disabled, target = sameControl(mount, id, choice, value);
      !usable(target) && fallback && (target = mount.querySelector(fallback)), usable(target) && target.focus({ preventScroll: !0 });
    };
  }

  // labs/run-card.js
  var EXAMPLES = [
    ["#rc-example", EXAMPLE_VALUES],
    ["#rc-example-athlete", ATHLETE_VALUES],
    ["#rc-example-trading", TRADING_VALUES]
  ], state = { values: EMPTY_VALUES, previous: null, notice: "" }, NOTICES = {
    fill: "Undo brings back the card you had before the example.",
    clear: "Undo brings back the card you had before you cleared it.",
    undo: "Undo again switches back."
  }, COPIED_MS = 2500, edits = 0, copiedTimer = null, shownMount = null, resizeWired = !1;
  function fitBox(box) {
    if (typeof box.scrollHeight != "number" || typeof getComputedStyle != "function") return;
    let empty = box.value === "";
    empty && (box.value = box.getAttribute("placeholder") ?? ""), box.rows = 1;
    let css = getComputedStyle(box), lineHeight = parseFloat(css.lineHeight) || 1, padding = (parseFloat(css.paddingTop) || 0) + (parseFloat(css.paddingBottom) || 0), rows = Math.max(1, Math.round((box.scrollHeight - padding) / lineHeight));
    empty && (box.value = ""), box.rows = rows;
  }
  function fitAll(mount) {
    mount?.querySelectorAll("[data-line]").forEach(fitBox);
  }
  function wireResize() {
    resizeWired || typeof window > "u" || (resizeWired = !0, window.addEventListener("resize", () => fitAll(shownMount)));
  }
  function oneLine(text) {
    return /[\r\n]/.test(text) ? text.replace(/\s*[\r\n]\s*/g, " ") : text;
  }
  function showCopied(mount, text) {
    clearTimeout(copiedTimer);
    let line = mount.querySelector("#rc-copied");
    line && (line.innerHTML = esc(text), copiedTimer = setTimeout(() => {
      let later = mount.querySelector("#rc-copied");
      later && (later.innerHTML = "");
    }, COPIED_MS));
  }
  function messageHtml(line) {
    return line.message ? `<p class="live-guard-sub">${esc(line.message)}</p>` : "";
  }
  function resultHtml(result) {
    return verdict(result.kind, result.lead, result.text);
  }
  var PROMPTS = {
    decision: "For each case, what will you choose or predict?",
    never: "Which outcome must you always block?",
    group: "Which records must stay on the same side?",
    baseline: "Which table or rule would you use today?",
    unsure: "What do you do if a key fact is missing?",
    log: "Which inputs, options and checks would you need?",
    checker: "Give a pass, a failure and a fault you can plant.",
    bar: "How much better, on which measure?",
    sealed: "Which cases will you score only once?",
    stop: "How many full replays can you afford before you stop?"
  };
  function lineHtml(line, index, check2, inChapter = !1) {
    let n = index + 1, source = inChapter ? "" : ` <span class="rc-from">Chapter ${line.chapter}</span>`, hint = inChapter ? PROMPTS[line.key] : line.example;
    return `
    <label class="control-label" for="rc-line-${n}">${n}. ${esc(line.label)}${source}</label>
    <textarea rows="1" id="rc-line-${n}" class="lab-text-input" data-line="${esc(line.key)}" placeholder="${esc(hint)}" aria-describedby="rc-msg-${n}" autocomplete="off">${esc(state.values[line.key])}</textarea>
    <div id="rc-msg-${n}" aria-live="polite">${messageHtml(check2)}</div>
  `;
  }
  function groupHtml(group, result) {
    let rows = LINES.map((line, index) => line.group === group.key ? lineHtml(line, index, result.lines[index]) : "").join("");
    return `${stepHeading(group.title)}${rows}`;
  }
  function progressText(result) {
    return `${result.total - result.missing} of ${result.total} Run Card lines drafted`;
  }
  function chapterGuide(number2) {
    let guide = GUIDES[number2], result = checkCard(state.values), rows = LINES.map(
      (line, index) => line.chapter === number2 ? lineHtml(line, index, result.lines[index], !0) : ""
    ).filter(Boolean), bridge = guide.bridge ? `<h4>How this sharpens your Run Card</h4>${guide.bridge.map((text) => `<p>${esc(text)}</p>`).join("")}` : `<h4>Draft ${rows.length === 1 ? "one line" : "two lines"} for your own problem</h4>${rows.join("")}`;
    return `
    <section class="rc-guide" aria-labelledby="rc-heading">
      <h3 id="rc-heading">Answering This Chapter’s Guide Question → Your Run Card</h3>
      <p class="rc-question">${esc(guide.question)}</p>
      <dl>
        <dt class="rc-athlete">Athlete Ranking %</dt><dd>${esc(guide.athlete)}</dd>
        <dt class="rc-trading">Trading Setups</dt><dd>${esc(guide.trading)}</dd>
        <dt class="rc-systems">Systems &amp; CS</dt><dd>${esc(guide.systems)}</dd>
      </dl>
      ${bridge}
      <p class="rc-progress"><span id="rc-drafted" role="status">${progressText(result)}</span> · <a href="#run-card">View full Run Card</a></p>
      ${number2 === 1 ? note("Your draft follows you through this visit. Copy it from the full card before reloading or closing the page.") : ""}
    </section>`;
  }
  function refresh(mount) {
    let result = checkCard(state.values);
    result.lines.forEach((line, index) => {
      let message = mount.querySelector(`#rc-msg-${index + 1}`);
      message && message.innerHTML !== messageHtml(line) && (message.innerHTML = messageHtml(line));
    });
    let progress = mount.querySelector("#rc-drafted");
    if (progress) {
      progress.innerHTML !== progressText(result) && (progress.innerHTML = progressText(result));
      return;
    }
    mount.querySelector("#rc-result").innerHTML = resultHtml(result);
    let card = mount.querySelector("#rc-card"), text = cardText(state.values);
    card.innerHTML = esc(text), card.value = text, clearTimeout(copiedTimer), mount.querySelector("#rc-copied").innerHTML = "";
  }
  function selectCard(mount, text) {
    mount.querySelector("#rc-card")?.select?.(), showCopied(mount, text);
  }
  function copyCard(mount) {
    let text = cardText(state.values), clip = typeof navigator < "u" ? navigator.clipboard : void 0;
    if (!clip || typeof clip.writeText != "function")
      return selectCard(mount, "Text selected. Copy it with your keyboard or menu."), Promise.resolve();
    let at = edits;
    return clip.writeText(text).then(
      () => {
        at === edits && showCopied(mount, "Copied.");
      },
      () => {
        at === edits && selectCard(mount, "Copy did not work. The text is selected, so copy it with your keyboard or menu.");
      }
    );
  }
  function replaceValues(mount, next, notice) {
    EXAMPLES.some(([, values]) => state.values === values) || (state.previous = state.values), state.values = next, state.notice = notice, edits += 1, renderRunCardLab(mount);
  }
  function onType(mount, box) {
    let value = oneLine(box.value);
    value !== box.value && (box.value = value), state.values = { ...state.values, [box.getAttribute("data-line")]: value }, edits += 1, fitBox(box), refresh(mount);
  }
  function wireRunCardLines(mount) {
    mount.querySelectorAll("[data-line]").forEach((box) => {
      box.addEventListener("keydown", (event) => {
        event.key === "Enter" && !event.isComposing && event.preventDefault();
      }), box.addEventListener("input", () => onType(mount, box));
    }), shownMount = mount, wireResize(), fitAll(mount);
  }
  function renderRunCardLab(mount) {
    let refocus = keepFocus(mount), result = checkCard(state.values);
    mount.innerHTML = `
    ${note("The grey hints show a router that sends each support ticket to one of six queues. Copy your card before reloading or closing this page.")}
    ${stepHeading("Try a complete example")}
    ${note("Choose an example to fill all ten lines. Undo restores your draft.")}
    <div class="btn-row">
      <button type="button" class="btn btn-compact rc-systems" id="rc-example">Ticket Router</button>
      <button type="button" class="btn btn-compact rc-athlete" id="rc-example-athlete">Athlete Ranking %</button>
      <button type="button" class="btn btn-compact rc-trading" id="rc-example-trading">Trading Setups</button>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-compact" id="rc-clear">Clear</button>
      <button type="button" class="btn btn-compact" id="rc-undo" ${state.previous ? "" : "disabled"}>Undo</button>
    </div>
    <p class="live-guard-sub" id="rc-note" role="status">${esc(state.notice)}</p>
    ${GROUPS.map((group) => groupHtml(group, result)).join("")}
    ${stepHeading("Check")}
    <div id="rc-result">${resultHtml(result)}</div>
    <details>
      <summary>Test your card on a case of your own</summary>
      <p>Choose one case where the baseline and the candidate make different decisions. Run both. Which decision would you use? Give the observation that settled it and one result that would change your mind.</p>
      <label for="rc-observation">Case, result and decision (optional)</label>
      <textarea id="rc-observation" class="lab-text-input" rows="3">${esc(state.values.observation ?? "")}</textarea>
    </details>
    <details>
      <summary>How would I score the Ticket Router example?</summary>
      <p>Chapter 13 turns each customer ID into a number between 0 and 1. The ID <code>customer-203</code> gets 0.027, below 0.20, so all of that customer’s tickets stay sealed until the final test.</p>
      <p>For a refund, log the ticket ID, product, keyword, allowed queues and checks. Replay the table and the router on those inputs. Credit a correct automatic route and count a handoff as unresolved. Divide by all tickets, including handoffs.</p>
      <p>Going from 80 to 85 correct routes per 100 tickets clears the five-point bar. For the stopping rule, compare the router’s agreement with one reviewer to how often two independent reviewers agree on the same development tickets.</p>
    </details>
    ${stepHeading("Your card as text")}
    <textarea id="rc-card" class="draft-textarea" readonly rows="14" aria-label="Your run card as plain text">${esc(cardText(state.values))}</textarea>
    <div class="btn-row">
      <button type="button" class="btn btn-compact" id="rc-copy">Copy as text</button>
    </div>
    <p class="live-guard-sub" id="rc-copied" role="status"></p>
  `, wireRunCardLines(mount);
    for (let [selector, values] of EXAMPLES)
      mount.querySelector(selector).addEventListener("click", () => replaceValues(mount, values, NOTICES.fill));
    mount.querySelector("#rc-clear").addEventListener("click", () => replaceValues(mount, EMPTY_VALUES, NOTICES.clear)), mount.querySelector("#rc-undo").addEventListener("click", () => {
      state.previous && ([state.values, state.previous] = [state.previous, state.values], state.notice = NOTICES.undo, edits += 1, renderRunCardLab(mount));
    });
    let observation = mount.querySelector("#rc-observation");
    observation.addEventListener("input", () => {
      state.values = { ...state.values, observation: observation.value }, edits += 1, refresh(mount);
    }), mount.querySelector("#rc-copy").addEventListener("click", () => copyCard(mount)), refocus();
  }

  // modules-content.js
  var MODULES = [
    {
      id: "m1-guard-sandwich",
      number: 1,
      shortTitle: "Hard Guards & Top‑3 Failover",
      mentalQuestion: "Question 1 · “What must never happen, no matter how high the score?”",
      title: "Chapter 1 — What Must Never Happen?",
      subtitle: "Separating non-negotiable safety laws from soft scoring—and failing over cleanly across Ranked #1 → #2 → #3.",
      readMinutes: 8,
      tocSummary: "Why 99% per-step accuracy still breaks 1 in 3 forty-step chains, and how plain-code pre/post guards guarantee zero illegal outputs.",
      tocLab: "Editable 6-line JavaScript pre/post guard & Ranked Top‑3 failover.",
      bookProse: [
        "Before you write a scoring formula or train a model, ask one blunt question: what outcome is completely unacceptable, even if every other signal looks great? Engineers call a non-negotiable rule that must always hold an **invariant**—and a model’s score only tells you what looks familiar, never whether an invariant holds.",
        "Suppose each choice has a 99% chance of meeting its rule and the forty choices fail independently. Multiply 0.99 forty times (`0.99^40 = 66.9%`) and one run out of every three breaks a rule somewhere down the chain.",
        "The fix is a simple sandwich in plain code. Before any ranker runs, a **Pre-Guard** crosses off illegal options; after the ranker orders what remains, a **Post-Guard** checks Ranked `#1` and quietly steps down to `#2` or `#3` if a simulation check trips."
      ],
      domainLens: {
        fitness: "On a 100,000-athlete open leaderboard, the first question is what must never happen. If this week's workout calls for `25` barbell **cleans** (lifting the bar from floor to shoulders) at `205 lb` and an athlete's best single clean is `195 lb`, a Pre-Guard in plain code marks a `0`-rep wall before any percentile model runs, and a safety guard drops anyone flagged with a fresh injury. The ranker never predicts a smooth finish for a lift the body cannot make.",
        trading: "A price-breakout signal lights up, but the **bid-ask spread** (the gap between instant buy and sell prices) is `$0.18` on an expected `$0.12` move. The Pre-Guard vetoes the entry immediately so spread friction never bleeds the account, no matter how high the setup score looks.",
        cs: "An **EU-pinned** customer (locked to European Union servers for privacy law) sends traffic across 12 **edge servers** (Points of Presence, or `PoPs`—regional server locations close to users). The Pre-Guard strips the 4 non-EU servers upfront, the fast ranker orders the 8 legal servers, and when `#1` and `#2` spike past the `180 ms` **p99** tail-latency **SLA** (Service-Level Agreement—target budget for the slowest 1% of requests), the Post-Guard lands safely on `#3` (`152 ms`)."
      },
      stakesHook: "Across a 40-step workflow, 99% per-step accuracy finishes cleanly only 66.9% of the time. Hard invariants belong in deterministic pre/post code, never in soft weights or prompt instructions.",
      mentalModelCards: [
        {
          badge: "PRE-GUARD",
          title: "Cross Off Illegal Options First",
          body: "Filter out rule-breaking candidates in plain code before scoring, and verify your rule against past good picks so overly strict bans stay under 2%."
        },
        {
          badge: "FAST RANKER",
          title: "Score Only What Is Legal",
          body: "Once illegal options are gone, a tiny lookup table or sub-50 KB decision tree ranks the safe choices in microseconds."
        },
        {
          badge: "POST-GUARD",
          title: "Check #1 → #2 → #3 & Quarantine Bugs",
          body: "Verify Ranked #1 before shipping, step down to #2 or #3 if needed, and quarantine downstream formatting bugs so you never retrain on broken plumbing."
        }
      ],
      walkthrough: {
        title: "One Request, Start to Finish",
        paragraphs: [
          "Here is the whole sandwich on one decision, the same one the lab below runs. A customer in Europe sends a web request, and twelve servers around the world could answer it. Two rules can never be broken: this customer's data must stay on servers inside the EU, and the server must answer within 180 ms.",
          "A **ranker** is whatever scores the options and sorts them, best first. It can be a formula, a lookup table or a trained model. Left alone, this ranker puts a server in Virginia at the top, and Virginia is the fastest of the twelve. It is also illegal for this customer.",
          "The **Pre-Guard** runs first. It is one line of plain code that asks a yes-or-no question about each server: is it inside the EU? Four of the twelve are not, Virginia among them, and they are crossed off before the ranker sees anything. The ranker sorts the eight that remain and hands over its top three: Frankfurt as Ranked `#1`, Paris as `#2` and Amsterdam as `#3`.",
          "Ranked `#1` is still only the ranker's best guess, so the **Post-Guard** tests it before anything is sent. Here the test is a quick simulation: it estimates how long that server would take to answer right now. Frankfurt has a queue building and comes back at 214 ms. That is over the limit, so the Post-Guard rejects it and tries `#2`. Paris takes 196 ms and is rejected too. Amsterdam takes 152 ms and passes, so the request goes to Amsterdam. Neither rule was broken. Had all three failed, the Post-Guard would hold the request and send it nowhere.",
          "If rejections go into a log that the ranker later learns from, the reason for each one matters. Frankfurt was rejected because it was slow, and the ranker should learn from that. Sometimes, though, the pick was fine and a bug after the ranker made it look bad, such as a file writer that shifts a column. Let the ranker learn from that case and you teach it to avoid a good server. Mark those cases so they stay out of training. To see it, open the optional section at the end of the lab, choose Formatter Column-Shift Bug, tick Auto-Retrain Ranker on Failure Log, and watch the next-week score fall."
        ]
      },
      predictionPrompt: "The lab below runs this same request. Its code box holds both guards in six lines, and you can edit them. Change `180` to `230` and press Run 6-Line Cascade. The looser guard lets Frankfurt (`fra-eu-1`) through at 214 ms, and the lab marks an INVARIANT BREACH. Then try `140`: all three fail, and the request is held.",
      widgetId: "widget-guard-sandwich",
      mathBox: {
        title: "Why Chains Multiply Small Mistakes (and How Top‑3 Recovers)",
        formulaText: "40-Step Breach: 1 − 0.99^40 = 33.1%   |   Top‑3 Pass (q = 65%): 1 − 0.35^3 = 95.7%",
        plainExplanation: "If one guess clears the post-check 65% of the time (`q = 0.65`), it misses 35% of the time (`1 − 0.65 = 0.35`). If their failures are independent, testing the top three ranked picks cuts the miss chance to `0.35^3 = 4.3%`, lifting recovery to `1 − 0.35^3 = 95.7%` (or `89.0%` when 7% of outages hit every server at once)—with zero illegal outputs ever shipped."
      },
      takeaways: [
        "Put non-negotiable safety, friction, or policy laws in plain-code Pre- and Post-Guards outside any model.",
        "Have the Post-Guard check the ranker's top three picks in order. If #1 fails, #2 or #3 takes its place, and if all three fail, hold the request.",
        "Not every Post-Guard rejection is the ranker's fault. When a bug after the ranker caused it, keep that case out of future training."
      ]
    },
    {
      id: "m2-coldstart-swiper",
      number: 2,
      shortTitle: "5-Min Pairwise Gut-Check",
      mentalQuestion: "Question 2 · “How do I pull unwritten rules out of my head in 5 minutes when I have zero data?”",
      title: "Chapter 2 — Pulling Taste Out of Your Head",
      subtitle: "Why hand-invented config weights fight each other—and how 25 Option A vs. Option B cards extract a consistent Day-1 scorer.",
      readMinutes: 7,
      tocSummary: "Turn 25 side-by-side Option A vs. Option B comparisons into consistent Day-1 scoring weights without historical traffic.",
      tocLab: "Interactive Option A vs. Option B pairwise card compiler & false-veto conflict check.",
      bookProse: [
        "On Day 1 of a new project, you don’t have ten thousand clean historical rows yet. So most people open a config file and invent numbers out of thin air: `fatigue_weight = 0.40`, `speed_weight = 0.60`, `risk_penalty = 0.85`.",
        "Humans are terrible at inventing calibrated global numbers like `0.40`, and within a week those weights contradict each other. Yet the very same human is remarkably consistent when you lay **Option A** next to **Option B**—identical in almost every way except one trade-off—and ask: *which one would you actually pick?*",
        "Twenty-five of those quick A-vs-B gut-checks take five minutes. Fitting a simple curve to your 25 choices gives you a clean, consistent Day-1 scoring table before live traffic even exists."
      ],
      domainLens: {
        fitness: "Show an experienced coach 25 side-by-side workout pairs: same athlete, same `205 lb` barbell, but `25` cleans vs. `35`, or `15` bar gymnastics reps vs. `25`. Each tap says which one drops that athlete further down the leaderboard, fitting Day-1 weights for strength, gymnastics skill and cardio endurance from concrete choices.",
        trading: "Compare 25 pairs of historical chart and **tape** snapshots (the live order and price feed) where the entry setup is identical and only time-of-day liquidity or distance from a price floor flips. Your choices expose your real risk appetite far more honestly than guessed rule weights.",
        cs: "Compare 25 pairs of server routes or query plans that hold workload fixed and flip one knob (like 30% RAM headroom vs. tighter retry timeout). Keep numeric cutoff tweaks separate from strategy weights, and flag any new 'Never allow X' ban that contradicts an earlier pick."
      },
      stakesHook: "Humans guess poorly when asked for abstract 0.0–1.0 config weights, yet judge side-by-side Option A vs. Option B trade-offs with striking consistency.",
      mentalModelCards: [
        {
          badge: "HOLD CONTEXT FIXED",
          title: "Flip One Variable Per Pair",
          body: "Keep 80% of the situation identical between Option A and Option B so each six-second tap isolates one clear trade-off."
        },
        {
          badge: "CUTOFFS VS. STRATEGY",
          title: "Keep Numeric Thresholds Separate",
          body: "If Option A uses the right strategy with a slightly loose timeout, nudge the timeout table without punishing the strategy itself."
        },
        {
          badge: "CONFLICT CHECK",
          title: "Test Proposed Bans Against Past Picks",
          body: "Before promoting a 'Never allow X' rule into your hard Pre-Guard, check whether you already preferred X on an earlier card."
        }
      ],
      walkthrough: {
        title: "Eight Pairs, One Trade-Off at a Time",
        paragraphs: [
          "The lab below holds eight pairs from a 25-pair Day-1 session. Each pair compares two ways to handle the same server request, and five pairs (`R1` through `R5`) are already answered so the lab opens on **Round 6**. Instead of asking you to invent numbers like `0.40`, it fits five trait weights directly from your side-by-side picks.",
          "Clean weights come from **controlled twins**: two plans that match on almost every trait and flip one trade-off. When you clear the pre-logged answers (**Reset Pairs**) and open **Round 4** (`R4`), Option A keeps `30%` of its worker capacity in reserve (`Headroom Buffer ≥ 30%`) while Option B runs at `100%` utilization (`0` reserve), and every other trait matches. Picking Option A teaches the scorer to favor spare headroom (`1.36` after twelve passes, while the other four traits stay at `0.00`). The other two buttons give non-directional feedback: **Both Valid (Tie)** accepts both plans and gently lifts traits they share, while **Reject Both** lowers weights on traits present in either plan.",
          "Sometimes a plan uses the right strategy with a loose numeric cutoff. In **Round 6**, Option A uses the right in-region buffered plan while Option B defers work to a slow cross-region batch queue, yet Option A's **hedged retry** cutoff (the wait before sending a backup request to another server) is set loose at `165 ms`. Rejecting Option A over that timeout would punish a good strategy. Selecting **Threshold Offset (-25 ms → Tighten Cutoff Table)** from the tag menu before pressing **Pick Option A** keeps the two separate: it moves the hedged timeout from `165 ms` to `140 ms` in the lab's cutoff table while still counting Option A's strategy as a win.",
          "The other diagnostic tag protects your Pre-Guard from bans that contradict your own picks. In **Round 8**, Option A uses a distinct database operation, a **Hash Join** (a way of matching database records), and Option B does not. Selecting **Hard Veto — Never Allow Rejected Operator** and pressing **Pick Option B** proposes banning Hash Join outright. Before promoting any ban into a hard Pre-Guard rule, the lab checks your earlier approved picks. After you answer Round 6, `3` of your `6` earlier approved plans (`R1-A`, `R3-A`, and `R5-B`) used a Hash Join (`50.0%`). Because that far exceeds the `2%` false-veto limit, the lab flags a veto conflict and keeps it as a soft ranking preference instead of a hard rule."
        ]
      },
      predictionPrompt: "The lab opens on Round 6: choose `Threshold Offset (-25 ms → Tighten Cutoff Table)` from the tag menu and press **Pick Option A** to tighten the cutoff without punishing the plan. Next press **R8**, choose `Hard Veto — Never Allow Rejected Operator`, and press **Pick Option B** to watch the conflict check catch the Hash Join ban.",
      widgetId: "widget-coldstart-swiper",
      mathBox: {
        title: "Fitting Weights From Paired Choices",
        formulaText: "P(A preferred over B) = 1 / (1 + exp(−w · (features_A − features_B)))",
        plainExplanation: "Here `w` is your list of five trait weights, `features_A − features_B` is where the two options differ, and `exp` turns their weighted score gap into a probability between 0 and 1. In round 4 only A reserves spare capacity (A = 1, B = 0). At zero weights each starts at 50%. Pick A and the first update adds `0.45 × (1 − 0.5) × (1 − 0) = 0.225` to the headroom weight. The gap is now +0.225 and A is favored at about 56%. The chart shows the result after twelve passes."
      },
      takeaways: [
        "Bootstrap new domains in five minutes with 25 controlled Option A vs. Option B comparisons instead of hand-guessing config weights.",
        "Keep numeric cutoff adjustments separate from overall strategy weights.",
        "Check every proposed hard ban against your own approved choices before locking it into the Pre-Guard."
      ]
    },
    {
      id: "m3-four-tier-cascade",
      number: 3,
      shortTitle: "10-Line Baselines & Group Splits",
      mentalQuestion: "Question 3A · “What is the dumbest 10-line table that solves 80% of cases—and can a model beat it without cheating?”",
      title: "Chapter 3 — Honest Baselines & Group Splits",
      subtitle: "Why simple counting tables come first, and how random train/test splits let models cheat by memorizing repeat visitors.",
      readMinutes: 7,
      tocSummary: "Order your tiers fastest-first (T0 → T1 → T2 → T3) and hold out whole athletes, trading days, or customers.",
      tocLab: "4-Way Group-Split Bakeoff: Rule vs. Cache vs. 0.01 ms Counting Table vs. Decision Tree.",
      bookProse: [
        "Once logs start rolling in, it is tempting to jump straight to a fancy model and celebrate 90% test accuracy. Pause and check two things first: did the model actually learn a transferable rule, or did it just recognize the same person showing up in both your training set and your test set?",
        "If Monday’s ten rows from Athlete #4 (or Customer #4, or one choppy Tuesday in the market) get sprinkled randomly across train and test, a model can score 92% simply by memorizing quirks. Holding **entire groups** out together—every workout from an athlete, every trade from a date, every query from a customer—forces an honest test.",
        "And on that honest split, force every new model to beat a humble **`0.01 ms` two-column counting table** first. If a 10-line lookup table ties your model on unseen groups, ship the 10-line table."
      ],
      domainLens: {
        fitness: "Before any model, build the boring baseline: a `0.01 ms` table that maps `% of 1-rep max` (the share of the heaviest weight an athlete can lift once) to seconds per rep. Then hold out entire unseen workouts and entire unseen athletes. A random row split lets a model memorize that one athlete always finishes in the top 5%; an athlete-and-workout split asks whether it can rank someone new on a workout it has never seen.",
        trading: "Split by trading week and market calm-or-storm state, never by random 5-minute price snapshot. Ten snapshots from the same afternoon trend share the exact same news shock—random row splits manufacture fake **Sharpe ratios** (risk-adjusted return scores) out of memorized days.",
        cs: "Split by `SHA-256(tenant_id)` across 32 customer groups (24 train, 8 unseen test), and run fast **high-precision** stages (rules that are almost always right whenever they answer) first: **Tier 0 / `T0`** rules → **Tier 1 / `T1`** cache & `0.01 ms` 2D table → **Tier 2 / `T2`** tiny tree → **Tier 3 / `T3`** human or Large Language Model (`LLM`) review. Never send a ranker’s hardest uncertain cases backward into a worse 30% legacy rule."
      },
      stakesHook: "In a 570-decision deployment across 30 groups, putting high-precision rules ahead of learned tiers—and testing on strict group splits—lifted unseen-group accuracy from 64.7% to 84.4% (+19.7 points).",
      mentalModelCards: [
        {
          badge: "FASTEST & SHARPEST FIRST",
          title: "T0 Rules → T1 Table → T2 Tree → T3 Review",
          body: "Run zero-cost high-precision checks first, then exact memory and a 0.01 ms counting table, then a tiny decision tree, escalating only uncertain cases."
        },
        {
          badge: "BEAT SIMPLE COUNTING",
          title: "The 9-Cell Lookup Baseline",
          body: "Bucket your two strongest signals into a tiny 3×3 win-rate grid. Any learned model has to beat that table on unseen groups to earn its keep."
        },
        {
          badge: "GROUP SPLITS",
          title: "Keep Related Rows Together",
          body: "Group by athlete, trading day, or customer ID so every record from one source lives strictly in train or strictly in test."
        }
      ],
      walkthrough: {
        title: "256 Decisions Across 32 Tenants",
        paragraphs: [
          "The lab below runs `256` routing decisions from `32` customers, called **tenants**, with `8` decisions per tenant. It compares four automatic stages, called **tiers**, ordered from cheapest to slowest. `T0` (`0.002 ms`) is a fixed rule using priority alone. `T1a` (`0.005 ms`) is a **prior-decision cache** that reuses an earlier training answer for the same tenant and matching input ranges, handing off to `T0` whenever a lookup misses. `T1b` (`0.01 ms`) is a two-column counting table that picks the most common winner in each square of the grid and works even for new tenants. `T2` (`0.03 ms`) is a small **decision tree** (a short chain of yes-or-no splits) that divides each grid square further on a third input. In a full system, high-precision rules run first and a `T3` human or verifier review sits above `T2` so uncertain cases escalate upward to a stronger checker rather than falling backward to a weak fallback rule.",
          "Start by watching how a leaky split flatters the cache on the **3-Feature Coupled Workload**, where each **feature** is an input column and the right route depends on three columns working together. Under **Hold out rows within each tenant**, two random decisions from every tenant go into the test set (`64` test rows total), so all `32/32` tenants appear in both training and testing. Because the cache recognizes familiar tenants, `T1a` scores `57.8%` (`37 of 64` right), and the lab refuses the benchmark (`Hold`) because those scores measure returning tenants rather than new ones.",
          "Switch to **Hold out whole tenants**. The lab sorts the `32` tenant IDs by their `SHA-256` hash (a repeatable fingerprint computed from each ID), splits them into four equal buckets (called **folds**), and holds out bucket `0`: `8` unseen tenants (`64` test decisions) with `0/32` overlap. None of those `8` tenants exist in the training cache, so every `T1a` lookup misses and hands off to `T0` on all `64` rows, dropping `T1a` from `57.8%` to `37.5%` (`24 of 64` right).",
          "Now compare `T1b` and `T2` on those `8` unseen tenants under the **3-Feature Coupled Workload**. The `0.01 ms` two-column table gets `48 of 64` right (`75.0%`), and the three-feature tree gets `57 of 64` right (`89.1%`), an average gain (or **lift**) of `+14.1` percentage points. Yet the ship verdict still keeps the cheaper `T1b` table. Because the gain varies across customers, the lab pairs `T2` against `T1b` inside each of the `8` tenants and computes a **paired 95% confidence interval** (the range of plausible true average gains consistent with those eight differences): `−8.6` to `+36.7` points. Because that range still crosses zero, eight unseen tenants are too few to prove the gain is real (the promotion rule requires the bottom of the interval to clear zero and the average lift to beat `1.5` points). Switch to **Two-feature workload** and the table and tree tie at `89.1%` (`57 of 64` each), confirming the third input adds nothing when two columns already determine the answer."
        ]
      },
      predictionPrompt: "Compare **Hold out rows within each tenant** against **Hold out whole tenants** below and watch `T1a`'s cache score drop when familiar tenants disappear. Then stay on **Hold out whole tenants** and switch from **3-Feature Coupled Workload** to **Two-feature workload** to see whether the tree still leads the `0.01 ms` table.",
      widgetId: "widget-cascade-bakeoff",
      mathBox: {
        title: "Group Partitioning & Never Falling Backward",
        formulaText: "Lab fold = rank of tenant hash mod 4   |   Escalation Rule: Accuracy(fallback on uncertain) > Accuracy(ranker on uncertain)",
        plainExplanation: "The cache checks only earlier training decisions for the same tenant and input ranges. Every lookup misses for a tenant held out of training. The T0 rule supplies all 64 answers there and gets 24 right. For the table versus the tree, compare their two scores within each tenant. The interval uses the spread of those eight differences. If it includes zero, a lead in total correct answers is still too uncertain to promote the tree."
      },
      takeaways: [
        "Always split train and test by whole group (`athlete_id`, `trading_day`, or `customer_id`), never by random row.",
        "Benchmark a `0.01 ms` two-variable counting table before promoting any learned model.",
        "Order tiers from cheapest and highest-precision upward, escalating uncertain cases only to stronger verifiers."
      ]
    },
    {
      id: "m4-gbdt-demystified",
      number: 4,
      shortTitle: "Comparing Options & Tiny Trees",
      mentalQuestion: "Question 3B · “When three signals interact, how does a tiny < 50 KB tree rank options fairly?”",
      title: "Chapter 4 — Scoring Options Without Splitting Votes",
      subtitle: "Describing each option on its own merits, merging near-identical clones, and watching a tiny stack of decision trees fix mistakes.",
      readMinutes: 7,
      tocSummary: "Measure features per option, merge duplicate clones (0.30 + 0.30 beats 0.40), and step through a 5-tree ranker.",
      tocLab: "Step-through 5-tree residual inspector & duplicate-option vote-split lab.",
      bookProse: [
        "When two columns in a counting table aren’t enough—say three or four signals bend together at once—the cleanest next tool isn’t a giant neural network. It is a **Gradient-Boosted Decision Tree (`GBDT`)**: a tiny stack of shallow `if/else` trees (often under `50 KB` of plain code) where Tree #2 nudges the leftover errors of Tree #1.",
        "Before those trees can help, though, two quiet representation bugs trip almost everyone up. First, your numbers must describe **each candidate option**, not just the background day—otherwise Option A and Option B look identical to the tree.",
        "Second, if two options are practically twins, they will split the vote (`30%` + `30%`) and lose to a worse third option (`40%`). Merge near-identical twins first (`60%` beats `40%`), and don’t punish a model when two different options tie for first place."
      ],
      domainLens: {
        fitness: "Score each athlete on their own merits for this workout: `% of 1-rep max` on the barbell, gymnastics reps per minute, and grip load after heavy cleans. Five shallow trees then nudge the baseline time estimate one correction at a time, so an athlete whose grip fades after heavy cleans drops 6 percentile points instead of being lumped in with lighter lifters.",
        trading: "Two nearly identical option contracts priced one cent apart behave like clones. Merging near-identical contracts—and computing expected gain relative to bid-ask spread for each contract rather than only market-wide **VIX** (the market volatility index)—lets a tiny tree rank real edge.",
        cs: "Across 7 SQL query execution plans, compute headroom and data skew per plan, merge identical execution shapes, and use tie-aware scoring so two equally fast join plans (quality score `92`) aren’t penalized against each other."
      },
      stakesHook: "Most rankers that stall near 55% don’t need a deeper model—they are feeding static background numbers that don’t vary across options, or splitting votes across duplicate clones.",
      mentalModelCards: [
        {
          badge: "PER-OPTION NUMBERS",
          title: "Measure Each Choice, Not Just the Room",
          body: "Compute how each specific option fits the current situation (headroom, spread ratio, joint load) so trees can contrast Option A against Option B."
        },
        {
          badge: "MERGE TWINS",
          title: "Stop Clones From Splitting Votes",
          body: "Two identical options at 0.30 each lose to a weaker 0.40 option; merged together (0.60), the better family wins."
        },
        {
          badge: "TINY BOOSTED TREES",
          title: "Each Small Tree Fixes Leftover Error",
          body: "Five shallow if/else trees add small corrections one step at a time—running in 0.02 ms with zero external libraries."
        }
      ],
      walkthrough: {
        title: "Five Small Trees on Seven Query Plans",
        paragraphs: [
          "The lab below ranks `7` SQL query execution plans (`P1` through `P7`) on a `0–100` benchmark quality scale. Every plan carries its own **per-option features**: how much spare memory headroom it leaves (`headroom`), what share of worker RAM it uses (`ram_pct`), how selective its index scan is (`idx_sel`), and how lopsided its join keys are (`skew`). Because those numbers change from plan to plan rather than describing only the background day, a tree's yes-or-no questions can tell one plan from another. The lab opens on `Tree #3`; stepping back to `0 (Mean)` lets you watch all five trees from the start.",
          "At `0 (Mean)`, no tree has run yet, so every plan receives the flat average of the seven true scores (called **targets**): `61.1`, leaving an average score error (**RMSE**, root-mean-square error, measuring how far predictions sit from the true scores) of `26.5`. `Tree #1` then asks a tiny two-level yes-or-no checklist: first whether RAM usage is at least `80%`, then checking spare memory headroom (`>= 0.30` on the high-RAM branch, `>= 0.42` on the lower-RAM branch). Each outcome's adjustment is multiplied by the **learning rate** (`0.6`, shown as `η = 0.6`), a step size that keeps any single tree from overcorrecting. After `Tree #1`, `P1` and `P2` climb from `61.1` to `79.7`, cutting the average error nearly in half (`26.5` down to `13.5`).",
          "From `Tree #2` through `Tree #5`, each new tree never sees the original targets. Instead, it fits only the **residual**, the leftover error that earlier trees missed, and adds `0.6 ×` its small adjustment to the running score. Step by step, the leftover error shrinks: `P1` and `P2` move from `79.7` to `87.1` at `Tree #2`, `89.8` at `Tree #3`, `90.8` at `Tree #4`, and `91.5` at `Tree #5` against their `92` target (`RMSE = 9.1`). Because five shallow `if/else` checklists take under `50 KB` of plain code, the finished ranker scores options in microseconds (`0.02 ms`).",
          "Now look closely at `P1` (a broadcast hash join) and `P2` (a co-partitioned merge join): two different join strategies that are equally fast and both earn a true score of `92`. In the same way that near-duplicate clones must be merged so they do not split votes, verified ties must be credited equally. Under **Credit both winners (92 / 92)**, the trees keep their **Co-Winner Gap** at `0.0` at every step (`91.5` vs. `91.5` at `Tree #5`). Under **Credit only P1 (96 / 32)**, the training log credits only the single plan production happened to run (`96`) and marks the equally good co-winner as a failure (`32`). That single labeling mistake drops the starting average to `53.1` and teaches every tree to push `P2` down: by `Tree #5`, `P1` reaches `94.8` while `P2` plunges to `33.2` (a `61.6`-point gap, more than doubling true score error from `9.1` to `24.1`)."
        ]
      },
      predictionPrompt: "The lab opens at **Tree #3**. Click **0 (Mean)** and step forward to **Tree #5** to watch the error shrink as `P1` and `P2` climb together. Then switch to **Credit only P1 (96 / 32)** to see what single-winner labels do to `P2`.",
      widgetId: "widget-gbdt-stepper",
      mathBox: {
        title: "How Boosted Trees Add Up One Nudge at a Time",
        formulaText: "Score_after_tree_m = Previous_score + learning_rate × Tree_m(leftover_error)",
        plainExplanation: "Tree 1 makes a rough pass; Tree 2 looks only at what Tree 1 missed (`target − prediction`) and adds a gentle correction. Also weight each decision episode equally so one 80-row case cannot drown out forty 2-row cases."
      },
      takeaways: [
        "Check upfront that your input columns actually change from Option A to Option B inside the same decision.",
        "Merge near-duplicate options before ranking so twin choices never split votes, and credit verified ties equally instead of penalizing an equally good winner.",
        "Compile shallow boosted trees into `< 50 KB` of plain code for microsecond scoring."
      ]
    },
    {
      id: "m5-traffic-cops-aliasing",
      number: 5,
      shortTitle: "Missing Questions & Abstaining",
      mentalQuestion: "Question 4 · “When two opposite outcomes look identical in my table, what missing question am I failing to ask?”",
      title: "Chapter 5 — Feature Blindness & Knowing When to Abstain",
      subtitle: "Find the accuracy limit when two cases look identical in your table.",
      readMinutes: 8,
      tocSummary: "Diagnose when two opposite cases share identical logged numbers—and fix the blind spot by asking the missing question.",
      tocLab: "Missing-Column Simulator: 0.02 ms Tree vs. 2-Second Cloud LLM vs. Logging the Missing 5th Signal.",
      bookProse: [
        "Sooner or later you hit a frustrating wall: your fast local model gets 90% of cases right, yet stalls near a coin flip on the remaining 10%. The knee-jerk reaction in modern software is to ship those hard rows out to a massive 2-second cloud `LLM`.",
        "Look at two equally common cases in your table: Case X and Case Y. Suppose every single logged number on both rows is `[64, 38, 61, 14]`, yet Case X succeeded with Option A and Case Y blew up unless it used Option B.",
        "Any model reading those four numbers must make the same choice for X and Y. With one of each, it can get one right. If X occurs nine times for every Y, always picking A gets 90% right and still misses every Y. What could you log that tells them apart before you choose?"
      ],
      domainLens: {
        fitness: "Two athletes both clean `245 lb` and log identical gymnastics times, yet one lands in the 82nd percentile and the other in the 42nd. No model reading that table can tell them apart. The missing column is cardio pacing: aerobic decay, how fast their split times fall apart after minute six. Log it, and the 40-point gap stops being a coin flip.",
        trading: "Two price breakouts print identical 5-minute volume, **RSI** (Relative Strength Index, a price-momentum indicator), and spread—yet one trends cleanly and one snaps right back. Escalating those four numbers to an LLM buys nothing; logging *whether a scheduled economic news release is minutes away* resolves the collision.",
        cs: "Two **CDN** (Content Delivery Network—regional cache server) reads export the exact same `[64, 38, 61, 14]` vector because nobody logged *which edge server already holds the warm origin cache*. In the worked example the cases are equally common. The extra column separates them and the supplied local-tree accuracy rises from 50.0% to 97.2%."
      },
      stakesHook: "On our 570-case benchmark, escalating the hardest 10% of unchanged numeric rows from a sub-millisecond tree to a frontier LLM moved accuracy only from 42.1% to 43.9% (+0.18 points overall).",
      mentalModelCards: [
        {
          badge: "THE 50% COIN-FLIP WALL",
          title: "Identical Rows Trap Every Model",
          body: "When the logged inputs match, the best fixed choice gets the more common answer right. A 50/50 split puts the ceiling at 50%."
        },
        {
          badge: "ESCALATE ONLY FOR NEW SIGNAL",
          title: "Slower Tiers Must See More",
          body: "Only step up to a slower tier when it brings genuinely new evidence—a physics/queue simulation, an extra sensor, or a human looking at raw context."
        },
        {
          badge: "CLOSE TIES",
          title: "Show Top‑2 When Both Are Good",
          body: "When two options genuinely tie even with full data, showing the top two verified picks side-by-side solves ~88–90% of cases locally."
        }
      ],
      walkthrough: {
        title: "Two Identical Rows, Opposite Right Answers",
        paragraphs: [
          "The lab below opens on **Cloud Edge Router** with two requests that arrive equally often: **Request X** (whose warm cache sits in London, needing route `lhr`) and **Request Y** (whose warm cache sits in Madrid, needing route `mad`). Both export the exact same four logged numbers (payload size, round-trip time, server load, and hour of day): `[64, 38, 61, 14]`. Switching to **SQL Join-Skew Planner** shows the same blind spot in a database: two queries export matching columns (`4` tables, `1.2M` rows, `64 MB` memory grant, and a standard `btree` index) even though one has evenly spread join keys and the other has one hot key holding almost all the rows (`480x` skew).",
          "Because these colliding rows look identical yet demand opposite answers, every model reading only those four columns hits a `50.0%` **information ceiling** on this slice. Clicking **Cloud LLM** replaces the `0.02 ms` (`$0/10k`) local tree with a `1,840 ms` cloud language model costing `$180` per `10,000` calls while leaving accuracy on the colliding rows frozen at `50.0%`. When a slice stalls near a coin flip, grouping past errors that share identical logged inputs shows you which missing piece of state to log next.",
          "Ticking **Export 5th Column** demonstrates that fix: it logs which regional server already holds the warm cache (`origin_cache_pop`, giving `lhr_warm` versus `mad_warm`), or the worst-case key skew (`hot_key_skew_p99`) on the SQL planner. The moment that fifth column enters the table, the two rows stop colliding and the `0.02 ms` **Fast Boosted Trees** model jumps from `50.0%` to `97.2%` at `$0` per `10,000` calls.",
          "Finally, the table at the bottom of the lab tests four sample incoming requests (`Q1` through `Q4`) against the **Top‑2 Choice Card Score-Gap Cutoff** slider. A **score gap** is the margin between the ranker's top two candidates. At the default cutoff of `0.18`, clear winners (`Q1` at `0.44` and `Q2` at `0.31`) **Auto-Apply Top-1**. A genuine close tie (`Q3` at `0.14`, where both options are strong) surfaces a **1-Click Top-2 Choice Card** instead of guessing. By contrast, `Q4` (gap `0.01` before the 5th column is exported) is flagged as an identical-row collision rather than a true tie, so the router holds it (`Hold & Export Missing Column`) until the missing state is logged."
        ]
      },
      predictionPrompt: "Click **Cloud LLM** below to verify that a slower, pricier model stays stuck at `50.0%` on the four colliding columns. Then switch back to **Fast Boosted Trees (0.02 ms)**, tick **Export 5th Column**, and drag the **Score-Gap Cutoff** slider to watch borderline requests switch between auto-routing and a Top-2 choice card.",
      widgetId: "widget-aliasing-lab",
      mathBox: {
        title: "How to Find the Ceiling for Identical Inputs",
        formulaText: "For identical inputs: best accuracy = count of most common answer / count of all answers",
        plainExplanation: "Group your past mistakes by nearly identical input rows. If two opposite right answers keep landing in the same bucket, stop tuning models and go log the missing signal."
      },
      takeaways: [
        "Never pay 2 seconds of LLM latency to re-read the exact same four numbers your fast tree already exhausted.",
        "Cluster your errors: identical inputs with opposite outcomes point directly to an unlogged column.",
        "When two options are genuinely close after logging the right signals, abstain cleanly or surface the top two verified choices."
      ]
    },
    {
      id: "m6-digital-twin-physics",
      number: 6,
      shortTitle: "Domain Physics & Replay Logs",
      mentalQuestion: "Question 5A · “Which limits belong in plain math, and how do I test a new rule on yesterday’s choices without fooling myself?”",
      title: "Chapter 6 — Domain Physics, Replay Logs & Honest Error Bars",
      subtitle: "Why hard limits belong in plain math, why logging only the winning choice blinds offline testing, and how much information repeated observations from one person add.",
      readMinutes: 8,
      tocSummary: "Respect hard capacity cliffs in plain math, keep a replay log of every legal option, and widen error bars for grouped data.",
      tocLab: "Clustered Sample-Size Calculator & 100,000-Athlete Barbell-Cliff Percentile Simulator.",
      bookProse: [
        "Suppose tomorrow morning you think of a sharper rule. If yesterday’s log only recorded the *one* option you picked (`state → chosen_option`), you can’t replay yesterday to see what your new rule would have done whenever it picks Option B instead.",
        "A good **replay log** (a record of every legal option on the table at decision time, not just the one you picked) also stores what your deterministic verifier said about each option. Then you can replay a brand-new policy across last month’s episodes in seconds before risking live traffic.",
        "One last honesty check when reading that scoreboard: ten thousand decisions collected from just **30** athletes, trading days, or customers are *not* ten thousand independent coin flips. In the lab, 340 rows per group and a within-group correlation of 0.11 give the mean about as much information as 266 independent rows. The number of independent groups is still 30."
      ],
      domainLens: {
        fitness: "Log every athlete's predicted finish for every workout weight option, not just the one they picked, so next week's model can be replayed offline. Remember that 10,000 scores from 30 gyms are not 10,000 independent tests. Then drag the barbell past `205 lb` below: the straight line predicts a smooth median finish while capacity-cliff physics shows the `0`-rep wall.",
        trading: "Logging every legal trade option considered at entry time (not just the trade you took) lets you backtest tighter spread filters cleanly, while date-clustered error bars prevent one volatile week from masquerading as 1,000 independent trades.",
        cs: "Record every legal route or worker tier per request, model hard RAM/queue cliffs in plain math first (since straight lines predict nonsense past 100% RAM), and let trees fit only the smooth leftover residuals."
      },
      stakesHook: "In this example, ignoring a within-group correlation of 0.11 makes the error bars 6.2× too narrow—turning random noise (`±5.4 pts`) into fake 'statistically significant' wins (`±0.9 pts`).",
      mentalModelCards: [
        {
          badge: "FULL-OPTION REPLAY LOG",
          title: "Save All Candidates, Not Just #1",
          body: "Record every legal option available at decision time so new policies can be replayed and graded offline."
        },
        {
          badge: "CLUSTERED PROOF",
          title: "30 Groups ≠ 10,000 Independent Tests",
          body: "At 0.11 within-group correlation, 30 groups of 340 rows give about 266 effective independent rows."
        },
        {
          badge: "HARD CLIFFS FIRST",
          title: "Math for Physical Limits, Trees for Nuance",
          body: "Encode hard walls (100% of a 1-rep max, the heaviest weight lifted once; 100% RAM; margin limits) directly in math, and let a residual tree (a tiny tree predicting only what domain physics misses) smooth the rest."
        }
      ],
      walkthrough: {
        title: "Clustered Error Bars and the 205-Pound Barbell Wall",
        paragraphs: [
          "Testing a new policy offline on a replay log needs two safeguards: honest error bars that respect grouped data, and plain math for any hard physical cliff that a replay simulator must enforce (with any unrun verifier check left marked missing instead of assumed clean). **Part 1** of the lab tests the first safeguard on `10,200` logged rows (`30` groups × `340` rows) showing an observed accuracy gain (**lift**) of `+2.8` percentage points (`pts`). The slider labeled **Within-group similarity** measures that within-group correlation on a `0` to `1` scale (`0` means every row is independent; `1` means every row in a group is a repeat copy).",
          "At the opening similarity of `0.11`, that grouping penalty—the **Design Effect** shown in the formula box below—shrinks `10,200` rows to `266` **effective independent rows**. Naive 95% error bars treat all `10,200` rows as independent and report `+2.8 ± 0.88 pts`, which looks like a clear win. Honest cluster-adjusted 95% error bars widen by `6.19×`, turning the exact same `+2.8 pt` lift into `+2.8 ± 5.45 pts`, an inconclusive interval that crosses zero.",
          "**Part 2** tests the second safeguard: putting hard capacity cliffs in plain math before a model runs. It simulates a worldwide 100,000-athlete open leaderboard across `7` reference athletes, from the `10th` percentile (`145 lb` heaviest single lift) through the `50th` percentile median (`205 lb`) up to the `99.9th` percentile podium (`340 lb`). Each athlete's **1-rep max** is the heaviest weight they can lift once. The workout opens at `25` **barbell cleans** (lifting a loaded bar from floor to shoulders) at `185 lb` plus `15` high-skill bar gymnastics reps under a `20:00` time cap.",
          "At `185 lb`, the `10th` and `25th` percentile athletes are already past `100%` of their max clean. Capacity-cliff math enforces that wall directly and marks a **DNF** (Did Not Finish, `0` reps), while the median `205 lb` lifter works through single reps with rest pauses at `90%` of max to finish in `7:09`. For comparison, at each bar weight the lab refits a **Straight Line** to the stronger finishers whose load stays at or below `80%` of their max and extends it right through the wall, predicting `6:12` and `5:34` for athletes who cannot lift `185 lb` once. Drag **Prescribed Barbell Weight** past `205 lb` (to `215 lb` or `225 lb`), and the median athlete hits the `0`-rep wall (`DNF`) while the refitted straight line still predicts `4:26` at `215 lb` (`5:34` at `225 lb`). Once plain math handles the hard cliff and pacing rules, a small **residual tree** only makes bounded leftover corrections for effects like grip fatigue slowing the gymnastics reps."
        ]
      },
      predictionPrompt: "In **Part 1**, drag **Within-group similarity** upward from `0.00` to see when the `+2.8 pt` lift stops clearing zero. In **Part 2**, drag **Prescribed Barbell Weight** past `205 lb` and compare `Physics + Tree` against `Straight Line` across the seven reference athletes.",
      widgetId: "widget-athlete-cliff",
      mathBox: {
        title: "Effective Sample Size on Clustered Logs",
        formulaText: "Design Effect = 1 + (rows per group − 1) × within-group similarity   |   Effective rows = total rows / Design Effect",
        plainExplanation: "With 30 groups of 340 rows (`10,200` rows) and a modest within-group similarity of `0.11`, the Design Effect is `38.3`. That leaves `10,200 / 38.3 ≈ 266` effective independent rows, and the cluster-adjusted 95% error bars are `6.2×` wider."
      },
      takeaways: [
        "Log the full menu of legal options on every decision, and mark missing verification checks explicitly instead of assuming zero errors.",
        "Compute confidence bars at the group level (`athlete`, `date`, `customer`) so correlated bursts never fake certainty.",
        "Model hard physical or capacity cliffs in plain math first, then fit small trees on the bounded leftovers."
      ]
    },
    {
      id: "m7-production-playbook",
      number: 7,
      shortTitle: "Chain Drift & Stopping Rules",
      mentalQuestion: "Question 5B · “What quietly breaks a working system months later—and when do I stop tweaking?”",
      title: "Chapter 7 — Chain Drift, Rubber-Stamping & Knowing When to Stop",
      subtitle: "Why 'improving' Step 1 in isolation can break Step 3, how pre-filled UI buttons fool human reviewers, and when a fast stage is done.",
      readMinutes: 8,
      tocSummary: "Replay multi-step chains end-to-end, measure UI default click inertia with a 10% blank control, and stop over-tuning.",
      tocLab: "4-Stage Chain Drift Simulator & 10% Blank-Default Human Bias Audit.",
      bookProse: [
        "Once your Rule Lab system is live, two subtle illusions love to sneak in. First, someone upgrades Step 1 of a four-step chain from `88%` to `93%` accuracy on an isolated spreadsheet—and end-to-end success *drops* from `92%` to `80.5%`, because Step 1’s new mistakes land right where Step 3 has zero safety buffer.",
        "Second, if your UI pre-highlights a recommended choice for human coaches, traders, or operators, busy humans click **Accept** `84%` of the time—even when the underlying suggestion is right only `58%` of the time. Without a small `10%` blank-default control group, rubber-stamping looks just like agreement.",
        "Finally, know when to put the wrench down. Once a stage is safe, fast, and within a few points of human agreement, squeezing another `1%` out of it saves far less life than moving on to your next unbuilt bottleneck."
      ],
      domainLens: {
        fitness: "If the leaderboard app pre-fills each athlete's predicted percentile on a judge's review screen, busy judges click Approve 84% of the time. Leave the prediction blank on 10% of reviews to measure real agreement. Once physics plus a tree sits within 3 percentile points on unseen workouts, stop polishing it and fix the next bottleneck: bad score submissions.",
        trading: "Tightening a Step-1 market filter can quietly starve or skew a Step-3 position-size calculator. Always replay the full Entry → Filter → Sizer → Exit chain end-to-end before shipping an upstream tweak.",
        cs: "Replay Stage 1 → Stage 4 end-to-end using Stage 1’s real outputs, add a confidence margin check before aggressive downstream shortcuts, and stop tuning a 0.03 ms stage once another unautomated stage dominates total wall time."
      },
      stakesHook: "Isolated stage metrics lie when downstream buffers shift—and pre-selected UI buttons turn 26% click inertia into fake 'human-verified' labels.",
      mentalModelCards: [
        {
          badge: "FULL-CHAIN REPLAY",
          title: "Test Step 1 Through Step 4 Together",
          body: "Always feed Step 1’s real predictions into Steps 2, 3, and 4 on unseen groups before celebrating an isolated Step-1 gain."
        },
        {
          badge: "10% BLANK-DEFAULT CHECK",
          title: "Measure Human Rubber-Stamping",
          body: "Leave the default unselected on 10% of reviews so you can compare true human judgment against pre-filled button clicks."
        },
        {
          badge: "STOPPING RULES",
          title: "Move On When a Stage Is Good Enough",
          body: "Once safety holds at 0 breaches and accuracy sits near human agreement, invest your next hour in the biggest untouched bottleneck."
        }
      ],
      walkthrough: {
        title: "When a Better Step 1 Breaks Step 3",
        paragraphs: [
          "The lab below puts both production traps side by side on a 4-stage query and routing pipeline whose end-to-end goal is meeting its response-time **SLA** (Service-Level Agreement). On **v1 Baseline (88.0% exact)**, Stage 1 passes its isolated check `88.0%` of the time, yet `92.0%` of full 4-stage runs finish inside the SLA. That extra margin comes from `8.0%` mild Stage-1 misses that leave enough headroom for Stage 3 to recover (`88.0% + 8.0% − 4.0%` irreducible Stage 2–4 errors `= 92.0%`).",
          "Now switch Stage 1 to **v2 Upgraded (93.2% exact)**. On an isolated Stage-1 spreadsheet, `v2` looks `+5.2` points better (`93.2%` vs. `88.0%`), yet full 4-stage completion drops from `92.0%` to `80.5%`. Whole-chain replay reveals why: `v2`'s `6.8%` Stage-1 misses are severe data-skew errors that Stage 3 cannot absorb, and `8.7%` of plans that pass Stage 1 sit near the boundary and cut so aggressively that they strip away Stage 3's buffer (`100% − 6.8% − 8.7% − 4.0% = 80.5%`). Ticking **Enable Stage-1 Margin Guard (≥ 0.85)** withholds aggressive shortcuts whenever Stage 1's confidence margin (how far its top pick leads the runner-up on a `0` to `1` scale) falls below `0.85`. That restores Stage 3's buffer on those `8.7%` borderline plans and catches low-confidence skew misses too, lifting full-chain completion to `95.2%`.",
          "Next inspect the **10% unanchored control** audit beside it. Because a pre-filled choice anchors busy reviewers to click Accept, the lab splits `800` operator shifts (`30` decisions per shift) into `720` assisted shifts with pre-selected defaults and `80` blank-default (**unanchored**) control shifts with nothing pre-filled. At the opening settings (`84%` default keep rate on a `58%` model), at least `26%` of assisted decisions (`84% − 58%`) kept a wrong default, leaving assisted accuracy (`59%`) below the unassisted control group (`62%`, a `−3 ± 2.8 pt` gap). Pre-filling suggestions hurts quality until the model itself clears the unassisted baseline.",
          "Below the charts sit **4 Mechanical Stopping Rules** and a 7-gate review checklist so you know when to freeze a working stage: (1) Post-Guard pass rate (**verifier validity**) reaches `≥ 95%` and sits within `3–5` points of how often senior engineers agree with each other, (2) two consecutive tuning passes lift group accuracy by less than `+2.0` points, (3) another stage in the chain is still `0%` automated, or (4) `≤ 10%` of plan-time errors remain and consist mainly of genuine ties and Top-2 choice cards."
        ]
      },
      predictionPrompt: "Switch Stage 1 to **v2 Upgraded (93.2% exact)** below to see whole-chain completion drop, then tick **Enable Stage-1 Margin Guard (≥ 0.85)** to recover it. Next drag the model-quality slider in box 2 upward from `58%` to see where pre-filled defaults start beating the `62%` blank-default control group.",
      widgetId: "widget-production-traps",
      mathBox: {
        title: "Separating Real Help From UI Button Inertia",
        formulaText: "Click Inertia = Preselected_Keep_Rate − Unanchored_Quality   |   Real Net Help = Assisted_Accuracy − Blank_Control_Accuracy",
        plainExplanation: "If reviewers keep a pre-selected default 84% of the time on a 58% model, at least 26% of sessions rubber-stamped a wrong default—leaving assisted accuracy (59%) worse than an unanchored human (62%)."
      },
      takeaways: [
        "Replay multi-step chains end-to-end before shipping any upstream tweak.",
        "Keep a 10% blank-default control group whenever humans review pre-selected suggestions.",
        "Stop polishing a fast, safe stage once a bigger unbuilt bottleneck dominates the workflow."
      ]
    },
    {
      id: "m8-cross-domain-skeleton",
      number: 8,
      shortTitle: "5 Safety Gates & Any-Domain Map",
      mentalQuestion: "Full Pipeline Hygiene · “How do I carry this exact six-part toolkit into my next problem?”",
      title: "Chapter 8 — One Blueprint Across Every Domain",
      subtitle: "Locking the five mental questions into automated pre-merge checks—and mapping the same six slots onto any problem you tackle next.",
      readMinutes: 8,
      tocSummary: "Enforce 5 automated pre-merge checks and map the same 6-slot Rule Lab skeleton across domains.",
      tocLab: "5-Gate Pre-Merge Auditor + 6-Domain Blueprint Mapper & 12-Question Transfer Check.",
      bookProse: [
        "Across Chapters 1 through 7, five plain questions built a decision system that never breaks a hard rule, starts from paired choices on Day 1 (**cold-start**, before historical logs exist), tests itself on whole unseen groups, flags missing columns instead of escalating blindly, and runs in microseconds.",
        "Under deadline pressure, even careful teams skip hygiene checks. Turning those five questions into **five automated pre-merge tests** (`exit 1` whenever options lack per-choice features, a pre-guard vetoes > 2% of past winners, tiers run out of order, an `LLM` re-reads identical columns, or groups leak across splits) keeps those checks running on every change.",
        "The lab below asks you to identify six parts of a decision engine. Pick the group to keep together, the first guard and a pair of options to compare. Then find a useful past answer, a feature that varies by option and a final check on the winner."
      ],
      domainLens: {
        fitness: "Six slots for the athlete ranking: (1) split by athlete and by workout, (2) Pre-Guard the `0`-rep strength wall and injury flags, (3) 25-card coach comparisons for Day-1 weights, (4) the `% of 1-rep max` lookup table baseline, (5) per-athlete features like aerobic decay and grip fatigue, (6) a Post-Guard that keeps every prediction inside `1st–99.9th`. Physics plus a `< 50 KB` residual tree runs on a phone.",
        trading: "Six slots in Trading: (1) split by `trading_day / regime`, (2) Pre-Guard spread & max-loss limits, (3) 25-card setup A/B calibration, (4) regime lookup baseline, (5) reward-to-friction per structure, (6) portfolio exposure Post-Guard.",
        cs: "Six slots in Systems & CS: (1) split by `SHA-256(tenant_id)`, (2) Pre-Guard residency & health laws, (3) 25-card incident A/B cold-start, (4) `0.01 ms` cache & lookup grid, (5) per-route headroom projections, (6) Ranked `#1 → #2 → #3` SLA Post-Guard."
      },
      stakesHook: "Good habits stick under pressure when five automated tests block broken splits and leaky cascades before merge—leaving you free to reuse the same six-slot engine on every new problem.",
      mentalModelCards: [
        {
          badge: "5 PRE-MERGE CHECKS",
          title: "Automate Your Honesty Gates",
          body: "Refuse builds automatically on leaky group splits, > 2% false vetoes, option-blind columns, inverted tiers, or blind LLM escalations."
        },
        {
          badge: "ONE ENGINE, CLEAR POLICIES",
          title: "Keep Mechanics Shared, Thresholds Separate",
          body: "Reuse one clean cascade runner while giving different regimes (like beginners vs. competitors, or batch vs. live SLA) their own threshold files."
        },
        {
          badge: "THE 6-SLOT SKELETON",
          title: "Carry It to Your Next Problem",
          body: "Group Split → Pre-Guard → 25-Card Gut-Check → Lookup Baseline → Per-Option Tree → Top‑3 Post-Guard works across every structured decision domain."
        }
      ],
      walkthrough: {
        title: "Five Pre-Merge Checks and Six Reusable Slots",
        paragraphs: [
          "The lab below brings the multi-tier pipeline (a **cascade**) together in three parts. **Part 0** runs the five automated pre-merge checks (`preflight --cold-input`, replaying raw inputs with post-outcome hints stripped out). Gate 3 starts unchecked (`EXIT 1 · REFUSED`), simulating a build where a learned ranker ran first and sent its declined hard cases backward into a weak `30%` fallback rule. Ticking Gate 3 turns all `5/5` checks green; unchecking any other gate shows the exact refusal it catches.",
          "**Part 1** maps the six universal slots (group split key, Pre-Guard, Day-1 cold-start pair, earlier-case cache, per-option feature, and Top‑3 Post-Guard) across six systems, including **Cloud Edge Router**, **SQL Query Optimizer**, **Quant Order Desk** (trades with a capped maximum loss), **Cluster Bin-Packer**, **Payment Fraud Gate**, and **Emergency Dispatch**. Each dropdown mixes the real component with one plausible decoy trap that breaks an earlier chapter's rule, and **Part 2** tests the same patterns on `12` fresh transfer scenarios."
        ]
      },
      predictionPrompt: "Tick Gate 3 in **Part 0** to pass all `5/5` pre-merge checks, then map the `6` slots for **Cloud Edge Router** in **Part 1** while watching out for the decoy trap in each menu, and try the `12`-question transfer check in **Part 2**.",
      widgetId: "widget-cross-domain-mapper",
      mathBox: {
        title: "The Complete Rule Lab Loop in One Line",
        formulaText: "Choice = Top3PostGuard( Cascade_T0→T1→T2→T3( PreGuard(Options) ) )   tested on   Unseen_Groups",
        plainExplanation: "Keep tiny `< 50 KB` tables and trees right inside your process whenever you score 10–50 candidate options per decision—saving network calls strictly for rare abstentions."
      },
      takeaways: [
        "Lock the five mental questions into automated pre-merge checks so leaks and bad escalations never sneak back in.",
        "Keep one shared cascade engine while tuning separate threshold files for distinct regimes.",
        "Chapters 1–8 gave you a guarded decision engine. Lines 1 to 6 describe how it works, and line 10 limits your trials. In Chapters 10–16 you’ll test its score and fill lines 7 to 9."
      ]
    }
  ];

  // modules-part2.js
  var PART_TWO_MODULES = [
    {
      id: "m10-frame-the-decision",
      number: 10,
      shortTitle: "The Next Check",
      title: "Choose the Next Check",
      mentalQuestion: "Question 6 · “Which check could change what I do next?”",
      goal: "After this chapter you can list the explanations for a surprising result, tie each one to an action, and pick the cheapest check that can change which action you take.",
      readMinutes: 7,
      figure: {
        file: "next-check.svg",
        caption: "Only the second check can change what you do.",
        alt: "Two checks side by side. Running the test again shows 78% under every explanation, so all three actions stay possible. Comparing the test file with last week's copy has two results: no change leaves two actions, and a change leaves one."
      },
      opening: [
        "Your support team has 30 minutes to decide whether to roll back a release. Its **ticket router** sends requests to billing, login or shipping. On the test your team runs each week, its score fell from `90%` to `78%`. Did the release send more requests to the wrong team, or did the test start marking good answers wrong? Those two explanations call for different fixes."
      ],
      explain: [
        "The usual first move is to run the test again. It says `78%` again. Ten minutes are gone and you know nothing new.",
        {
          lead: "Start on paper. Write each explanation that fits the drop, and beside it the action you would take if it were true:",
          items: [
            "This week's release changed the router. Action: roll the release back.",
            "The text cleaner changed. The cleaner is a separate program that tidies each ticket before the router reads it. Action: fix the cleaner.",
            "The rows of the test file were re-sorted, so answers no longer line up with tickets. Action: repair the test.",
            "A queue was renamed in the test file’s expected answers, so right answers are marked wrong. Action: repair the test."
          ]
        },
        "Two explanations point to the test file. If those become the only possibilities, repair the test. You have enough evidence to act before you know which edit damaged it.",
        "A check is worth its minutes only when its possible results point to different actions. Running the test again shows `78%` under all four explanations, so it cannot change what you do. Comparing the test file's **fingerprint** with last week's takes two minutes. A fingerprint is a short code computed from a file's content, and Chapter 13 builds one. If the code differs, repair the test before you touch the router. If the code is the same, the file did not change and the test is not the problem. Two actions are left, rolling the release back or fixing the cleaner, and a second check has to choose between them. Reading the text the router received for five failing tickets takes five minutes. If “refund my order” became “my order,” the cleaner removed the word that points to billing. If the router received the original text, inspect the release.",
        "Write down what each explanation predicts. If the file changed, you can rule out an explanation that requires it to be identical. A surprising result alone rules out nothing. Stop when every explanation still standing calls for the same action. Record a check interrupted by the deadline as unfinished."
      ],
      domainLens: {
        fitness: "An athlete finished in the 20th percentile after your model predicted the 60th. The coach enters the athlete’s maximum lift by hand. Check when it was last measured. An old measurement gives the coach something specific to repeat. A recent one makes it worth checking whether the model misses other athletes on heavy workouts. Either result changes what you investigate next.",
        trading: "A filter that passed 40 setups a week now passes 5. Either the market changed, or the feed changed units for the spread, the gap between the buy and sell prices. It now reports dollars where it used to report cents. Running the filter again gives 5 again. Printing three raw spread values from the feed takes a minute. Values a hundred times smaller than last month's point to the feed.",
        cs: "A receipt app reports the wrong total for some receipts. Either text recognition misread the printed total, or the model picked the wrong number from text that was read correctly. Look at the text handed from the first step to the second. If the total is already wrong there, recognition misread it. If it is right there, the model picked the wrong number. The photo and the final reply look the same under both explanations."
      },
      predictionPrompt: "The first incident gives you six checks to choose from. Four explanations remain possible, and they call for three different actions. The lab assumes exactly one happened. The router or its text cleaner changed, the test rows moved, or a queue in the answer key was renamed. Only the last two change the test file. Outside the lab, inspect a changed file before concluding that the edit caused a failure. Before spending your 30 minutes, pick a check and name a possible result that would change your decision. Try another incident using only the possible observations on its check cards.",
      widgetId: "widget-next-check",
      mathBox: {
        title: "When a Check Is Worth Running",
        formulaText: "run it if: chance the result changes your action × cost of the wrong action > cost of the check",
        plainExplanation: "You rarely know those numbers, so do not make them up. Ask two plain questions. Could any result of this check change what I do? Does it fit in the time left, with time to act on the answer? In the lab, comparing fingerprints costs 2 minutes and can change the action. Collecting 500 more test tickets costs 60 minutes, more than you have. The score would stay near `78%` under all four explanations, so the result leaves the same three actions."
      },
      takeaways: [
        "Before you run anything, list every explanation that fits and the action each one calls for.",
        "Run the cheapest check whose results point to different actions. Write your prediction first and never edit it.",
        "Stop when one action is left. Record a check that did not finish as unfinished, not as passed or failed."
      ]
    },
    {
      id: "m11-check-the-checker",
      number: 11,
      shortTitle: "Check the Checker",
      title: "Check the Checker",
      mentalQuestion: "Question 7 · “Could my checker fail a wrong answer?”",
      goal: "After this chapter you can test a checker with answers you know are right and answers you know are wrong, and say what its pass rate does and does not support.",
      readMinutes: 7,
      figure: {
        file: "checker-controls.svg",
        caption: "An order check passes an answer that lost a value.",
        alt: "The input list 3, 1, 2, 2 and the output list 1, 2, 3. A check that asks only whether the output is in order says pass. A check that counts each value says fail, because one 2 is missing."
      },
      opening: [
        "You send a sorter `[3, 1, 2, 2]`. It returns `[1, 2, 3]`, and the test passes. Where did the second 2 go? The **checker** is the code that accepted this result. Before you trust its pass rate, find out what it was actually checking."
      ],
      explain: [
        "This checker only compares neighbors in the output. Each number is at least as large as the one before it, so the shortened list passes. An empty list passes too. Neither result tells you that all the input values came back.",
        "So test the checker with answers whose verdict you already know. Give it an answer you know is right and one you know is wrong. Then give it a **planted defect**: a working answer with one fault put in on purpose. If the checker accepts it, you have one wrong answer it missed. Looking at the code tells you why an order-only check can miss every deletion that leaves the remaining numbers in order.",
        "Then claim only what the cases that ran show. A checker that examined zero cases reports zero failures. That is not a pass. It is **unknown**: no evidence either way. A pass on eight lists supports “no failure on these eight lists”. It does not support “correct on every list”."
      ],
      domainLens: {
        fitness: "A script checks the predicted leaderboard: every athlete has a percentile between 1 and 99.9, and no two share a rank. It reports zero errors. Start with last week’s confirmed results as a known-correct leaderboard. Swap its first and last finishers. Both still have legal ranks, so the script passes. Comparing those names with the finish sheet from that same race catches the swap.",
        trading: "A checker for a currency converter passes any output that is a positive number with a currency code. A broken converter turns 5 US dollars into “5 EUR” without applying an exchange rate, and the checker passes it. Before you trust its pass rate on the next 200 conversions, give it pairs with known answers and see whether it fails “5 EUR”.",
        cs: "A nightly check of an export reports “0 errors”. It loaded 950 of the 1,200 rows it was meant to check, because one file would not open. The right report is: clean on 950 rows, 250 unchecked. Calling it a pass counts rows nobody looked at. Calling it a fail claims a defect the evidence does not show."
      },
      predictionPrompt: "The lab offers checks for `In order`, `Same length`, `Same total` and `Same count of every value` across six sorters. Try another sorter that turns `[1, 3, 6]` into `[2, 3, 5]`. The output is in order. Which check would catch this sorter? Decide before you tick a box. Then switch from the eight hard lists to the three easy ones. See which defects escape even a good checker.",
      widgetId: "widget-checker-bench",
      mathBox: {
        title: "What a Pass Rate Supports",
        formulaText: "defects caught = planted defects the checker fails ÷ planted defects   |   a pass supports: “no failure on the cases that ran”",
        plainExplanation: "The five faulty sorters return an empty list, drop repeats, add 1 to the largest number, move 1 from the largest number to the smallest, and sort the numbers as text. `Same length` asks whether as many numbers came out as went in. `Same total` asks whether they add up to the same sum. `Same count of every value` asks whether each number comes out as many times as it went in. Count a faulty sorter once if the checker rejects its output on any list. On the lab's eight hard lists, `In order` alone catches 1 of 5 planted defects. `In order` with `Same length` catches 3, and `In order` with `Same total` catches 4. The one that still passes moves 1 from the largest number to the smallest when the list stays in order afterwards, so its output is in order, has the same length and adds up to the same sum. `In order` with `Same count of every value` catches all 5. On the three easy lists that same pair catches only 3. Those lists repeat no value and hold only single digits, so the sorter that drops repeats and the one that sorts numbers as text both give right answers there."
      },
      takeaways: [
        "Before you trust a checker's pass rate, give it a known-right answer, a known-wrong answer and a planted defect.",
        "Zero failures on zero cases is unknown, not a pass. Keep cases that did not load in the count, marked missing.",
        "A pass covers the cases that ran. Say “no failure on these 8 lists”, not “correct”."
      ]
    },
    {
      id: "m12-bar-before-the-run",
      number: 12,
      shortTitle: "The Bar & the Sealed Set",
      title: "Write the Bar Down First",
      mentalQuestion: "Question 8 · “What result did I promise to accept before I looked?”",
      goal: "After this chapter you can explain why the best of twenty tries looks better than it is, keep a sealed test set, and write an acceptance rule before a run.",
      readMinutes: 8,
      figure: {
        file: "bar-before-the-run.svg",
        caption: "One wording, scored where it was chosen and where it was not.",
        alt: "Two bars show average scores over 2,000 simulated runs. The selected wording averages 90% on the 15 customers used to choose it and 70% on 100 fresh customers."
      },
      opening: [
        "Your team rewrites the instructions a language model uses to route support tickets. The current wording sends 11 of 15 customers to the right queue, or `73%`. The best of 20 new wordings gets 14 of the 15, or `93%`. You have to decide whether to replace the current wording. How much of that 20-point gain will survive on customers who played no part in picking the winner?"
      ],
      explain: [
        "The lab gives every wording a 70% chance of success and draws each outcome independently. On 15 customers, one wording gets 8 to 13 right about nine times in ten. The best score out of 20 tends to be the one that got lucky. Its score on those customers is **development evidence**. Use it to choose which wording to test next.",
        "Two habits fix this. The first is a **sealed set**: cases that take no part in choosing. You score the winner on it once, after the choice is final. The second is to **preregister**: before the run, write down what you will measure, on which cases, and what result counts as a win. That written rule is the **acceptance rule**, or the bar.",
        {
          lead: "A complete bar says five things:",
          items: [
            "What one scored case is, and which cases are **required**: the ones that must be answered.",
            "That a required case with no answer counts as wrong.",
            "The win. For example: 10 points better on the sealed set.",
            "Which groups may not get worse, even when the total improves. For example, among ten billing tickets the current wording gets eight right. Require the winner to get at least eight of those ten right even if its overall score improves.",
            "On the sealed set, both the current wording and the selected wording get one answer per customer. The twenty candidate wordings belonged to development."
          ]
        },
        "Write the bar before you see any result. A rule written after the results can be bent to fit them. A sealed set gives a fair score only the first time you look. Each time you look at it and go back to change something, it takes part in the choosing. In the lab, a failed comparison sends the team back to choose a new wording from another batch. They test that winner on the same sealed customers and stop at the first pass. Opening the sealed set up to five times ships a no-better wording three times as often: in `21%` of runs, against `7%` when it is opened once."
      ],
      domainLens: {
        fitness: "A coach tries 12 warm-up routines over 12 weeks and keeps the one from the week with the best average finish. Weekly averages move by several percentile points with no change at all, so the best week is partly a lucky week. Write the bar first: the new routine beats the old one by 3 points over the next four weeks, with both used in the same weeks. Then run it once.",
        trading: "You try 25 versions of an entry filter on the same 40 past days and keep the best. Its result on those 40 days helped choose it, so it is development evidence, not a test result. Freeze the filter, then score it once on days it has never seen. Decide which days count before you look. A rule about which days to drop, written afterwards, can always keep the good ones.",
        cs: "A review by three AI agents finds 9 of 10 planted defects. A single review pass finds 6. The three-agent run also used four times the model calls, so the old method did not get equal tries. The two runs changed both the staffing and the budget. Give one agent the same call budget as the team and compare them on the same defects. To measure what extra calls buy for one agent, compare its two budgets."
      },
      predictionPrompt: "Compare the two rules in the lab: shipping on development customers against waiting for a ten-point gain on the sealed set. Raise how many times the team opens the sealed set from one to five, and watch how often a no-better wording ships. Next write your own acceptance rule for a different batch before you open its results. Decide which customers count and how much better the new wording must be.",
      widgetId: "widget-best-of-many",
      mathBox: {
        title: "Why the Best of Many Looks Better Than It Is",
        formulaText: "score of the pick = its skill + the luck that made it the pick   |   accuracy = correct ÷ required cases",
        plainExplanation: "In the lab every wording is right for 70% of customers. Here each group is one customer with one ticket. The 15 customers used for choosing are the development groups, and 100 other customers are sealed. The lab repeats the whole choice 2,000 times. With 20 wordings, the pick averages `90.3%` on the groups that chose it and `70.0%` on sealed groups. Those are the two bars in the picture. If you ship whenever the pick beats the current wording on development groups, a no-better wording ships in `91%` of runs. With a bar of 10 points on the sealed set, opened once, it ships in `7%`: the runs where luck alone puts the pick 10 points ahead of the current wording on the 100 sealed customers. The second formula is about missing answers. Suppose 50 cases are required and 46 answers come back, 44 of them right. The score is 44 ÷ 50, which is `88%`, because the 4 missing answers count as wrong. Dividing by 46 would report `96%`."
      },
      takeaways: [
        "The best of many tries includes the luck that made it best. Its score on the cases that chose it is development evidence, not a result.",
        "Write the bar before the run: the cases, the win, the groups that may not get worse, and equal tries for the old method.",
        "Open the sealed set once. A sealed set you looked at and then reacted to has taken part in the choosing."
      ]
    },
    {
      id: "m13-prove-what-ran",
      number: 13,
      shortTitle: "Hashes & Fingerprints",
      title: "Prove What Ran",
      mentalQuestion: "Question 9 · “Which data, which settings and which rows produced this score?”",
      goal: "After this chapter you can keep each customer either in training or in the test, match returned answers to individual tickets, and check whether two scores used the same test.",
      readMinutes: 8,
      figure: {
        file: "fingerprint-split.svg",
        caption: "The same ID always lands on the same side.",
        alt: "The text customer-203 goes into SHA-256. The result starts 06f385e1. Read as a number and divided by 4,294,967,296 it gives a slot of 0.027, which is below 0.20, so the customer is held out."
      },
      opening: [
        "Yesterday your router sent nine of ten support tickets to the right team. Today it picks the same team for every ticket as it did yesterday, but a grader reports five of ten. Someone sorted the answers before sending them back. You need to establish which answer belongs to which request and whether the grader saw the same text. The lab uses `SHA-256` to turn each text into a 64-character **fingerprint**. Identical text gives the same fingerprint, even when two customers send it. The ticket ID identifies the individual request."
      ],
      explain: [
        "First, keep a customer’s training tickets separate from the customers you test on. Chapter 3 used a hash of each group's ID to keep that group's rows together, so no group was split between training and test. Here the group is a customer. The first four bytes of the hash of the customer ID, read as a number and divided by `4,294,967,296`, give a **slot** between 0 and 1. Customers with a slot below `0.20` are held out for testing. Slots are spread evenly, so that is about one customer in five. `customer-203` gets slot `0.027` today and next year, in whatever order the rows arrive.",
        "Match answer 5 to ticket 5 by row number, and one re-sort grades answers against the wrong tickets. In the lab a router is right on 9 of 10 tickets. After a re-sort, 8 of its 10 answers are graded against the wrong ticket. Some name the right queue by luck, and the grader reports `50%`. With one row missing, later answers shift up and it reports `33%`: 3 correct out of the 9 rows it paired. It dropped the tenth required ticket from its count. Match by ticket ID and verify the fingerprint of the text that was scored. The re-sorted file scores `90%` again. With a row missing, the report says 8 of 10 and names the ticket that has no answer.",
        {
          lead: "Record the router version so you can run it again. To compare two cutoff settings, keep that version, the cases and the scoring code fixed. Store three fingerprints with every score:",
          items: [
            "The file fingerprint: the test file as stored. A re-sort changes it.",
            "The cases fingerprint: every ticket and its expected answer, with row order ignored. A re-sort does not change it.",
            "The settings fingerprint: the settings, such as `cutoff=0.85`."
          ]
        },
        "Compare two scores only when the cases fingerprint matches. After a re-sort it still matches, so answers joined by ticket ID and checked against the same text still compare. A corrected expected answer changes the cases fingerprint. When only the settings fingerprint changes, a score difference comes from that setting or from chance in this experiment."
      ],
      domainLens: {
        fitness: "Hash each athlete’s ID to decide who is held out. That athlete may enter two races. Attach the athlete and race IDs to each predicted finish so the prediction for Monday cannot be scored against Friday’s result.",
        trading: "Keep each trading day whole, train on days before a fixed cutoff date, and seal the later days after it, so held-out days never move into training when you add older history and the model never trains on future days. Store the fingerprint of the price file with every result. If the data vendor corrects one day's prices, the fingerprint changes, and you know the old result and the new one used different data.",
        cs: "The lab’s twelve customers get their side from `SHA-256` of the customer ID. Shuffling the rows moves customers under “every 5th row is held out”. Under the hash rule nobody moves. Try the pair of identical messages in step 2. Only ticket T01 received an answer. Its text fingerprint also matches T11, which is still waiting."
      },
      predictionPrompt: "Shuffle the 12 customer rows under each split rule. Which customers move? In step 2, compare the grades after the answers are re-sorted. Then try two customers sending the same message. Both tickets are required and only one answer arrived. Which identifier tells you who is still waiting?",
      widgetId: "widget-fingerprint-bench",
      mathBox: {
        title: "The Slot and the Cases Fingerprint",
        formulaText: "slot = first 4 bytes of SHA-256(id) ÷ 4,294,967,296   |   held out if slot < 0.20   |   cases fingerprint = SHA-256(case lines, sorted)",
        plainExplanation: "`SHA-256` of `customer-203` starts `06f385e1`. The code writes each byte as two characters, so these eight characters are the first four bytes. Read as a number, those four bytes are `116,622,817`. Divided by `4,294,967,296`, the number of values four bytes can take, that is `0.027`, which is below `0.20`, so this customer is held out. The slot depends only on the ID. Shuffling the rows or adding customers cannot change it. The third line is how the lab ignores row order. It writes one line for each case, holding its ticket ID, text fingerprint and expected queue. It sorts the lines and then fingerprints them, so a re-sorted file gives the same cases fingerprint."
      },
      takeaways: [
        "Take each group's side of the split from a hash of its ID, so no group changes sides between runs.",
        "Join on the ID of the individual ticket, check the fingerprint of the text, and keep every required ticket in the denominator.",
        "Store fingerprints of the test file, the cases and the settings with every score. Compare two scores only when the cases match, and read the settings fingerprint to see whether a setting changed."
      ]
    },
    {
      id: "m14-twins",
      number: 14,
      shortTitle: "Twin Cases & Twin Options",
      title: "Twin Cases: A Memory That Holds Only the Past",
      mentalQuestion: "Question 10 · “Is this score skill, or memory of a case seen before?”",
      goal: "After this chapter you can let a memory reuse past answers without inflating a test score, report seen and unseen cases separately, and interpret a second expert’s agreement with the first.",
      readMinutes: 8,
      figure: {
        file: "twin-memory.svg",
        caption: "Reuse may point forward in time only.",
        alt: "Tickets in a row in the order they arrived. An arrow from ticket 2 to ticket 9 is allowed: the later ticket reuses the earlier answer. An arrow from ticket 9 back to ticket 2 is crossed out: that answer did not exist yet."
      },
      opening: [
        "On Monday a customer asks why they were charged twice. A reviewer confirms that billing is the team to handle the ticket. On Friday a nearly identical request arrives. The router can send it straight to billing using Monday’s decision. What if a test gives the router credit for using Friday’s decision on Monday? The dates matter even when the two messages match. The lab calls similar requests **twin cases**. It counts the distinct words in either ticket and pairs the tickets when at least 60% of those words appear in both."
      ],
      explain: [
        "Suppose a test fills the memory from the whole test file before the run. The memory then holds tickets that arrive later. It answers ticket 2, from day 1, by copying the checked answer of ticket 9, which arrives on day 5 and in live use has not been written yet. In the lab this lifts the score from `79%` to `96%`, and none of the added points would exist in live use.",
        "The lab assumes a reviewer checks each queue before the next ticket arrives. The router never reads the checked queue on the ticket it is scoring. In production, compare the time an answer was checked with the time the next prediction was made. An earlier ticket can still have an answer that arrived too late. The second rule is to report two scores. One covers every ticket, with the memory's help, because that is what customers get. The other covers only **unseen** tickets, the ones with no earlier twin case, because that is what the router can do alone. An unseen ticket has no earlier twin, so a memory that holds only the past has nothing to reuse for it and cannot move the unseen score. With the router and scoring rule fixed, follow any change to the tickets that supplied their answers.",
        "Chapter 4 said that when two options are equally good, neither should count as a loser. A test needs the same rule. **Twin options** are two answers that are both right. If billing and payments are one team, either queue is correct for a refund question, and scoring by **exact match**, which accepts only the queue in the expected answer, marks a right answer wrong. Count either twin option as right.",
        "Ask a second expert to route the same tickets independently. In this lab the second expert scores `79%` by exact match and `96%` when either twin option counts. These figures tell you how often two people agree under each scoring rule. A router may agree with the first expert more often for several reasons. To check for leakage, look up which answers the router could access when each ticket arrived."
      ],
      domainLens: {
        fitness: "An athlete repeats a benchmark workout every three months. Reusing their last finish as the prediction is fair, because it came earlier. Loading the whole season's results into the memory first is not fair: the model would “predict” March from June. Report two scores: every athlete, and athletes doing this workout for the first time.",
        trading: "Two days with almost the same opening pattern are twin cases. A memory may reuse what followed the earlier day. A test that fills the memory from the full price history lets every day find its twin in the future, and no live system can reach that test score. Fill the memory in date order.",
        cs: "The lab's 24 tickets hold six twin pairs, such as one customer writing twice about a locked account. With the memory limited to earlier tickets, 6 answers are reused and the score on all tickets is 79%. The score on the 18 unseen tickets stays at 72%, which is the router's own level."
      },
      predictionPrompt: "The lab's memory starts with earlier tickets only. With it the router scores `79%` on all 24 tickets and `72%` on the 18 that have no earlier twin case. Switch the memory to hold the whole file and watch both scores jump, then inspect which tickets copied answers from later days. In step 3, switch from exact match to accepting either equivalent queue and compare the router against the second expert.",
      widgetId: "widget-twin-stream",
      mathBox: {
        title: "Two Scores and an Independent Comparison",
        formulaText: "score on all tickets = right ÷ all   |   unseen score = right on unseen tickets ÷ unseen tickets   |   expert agreement = matching answers ÷ tickets both experts answered",
        plainExplanation: "In the lab, with the memory limited to earlier tickets, the router and memory get `19 of 24` on all tickets and `13 of 18` on unseen ones. With the whole file loaded, six unseen tickets copy the answer of a later twin. The router alone got four of those six wrong, so both scores gain four: `23 of 24` on all tickets and `17 of 18` on unseen ones. The second expert agrees with the first on `19 of 24` by exact match, and on `23 of 24` when either twin option counts. The dates on the copied answers explain the four extra correct decisions. The expert comparison alone could not tell you how the router made them."
      },
      takeaways: [
        "A memory may reuse only answers from before the case it is answering. Fill it in time order, never from the whole test file.",
        "Report two scores: every case, and unseen cases only. The first is what customers get. The second is what the router can do without the memory.",
        "Accept equivalent queues. Compare the router’s answers with an independent expert and investigate a surprising result using the dated ticket history."
      ]
    },
    {
      id: "m15-champion-and-challengers",
      number: 15,
      shortTitle: "Champion & Challengers",
      title: "Rules First, Then the Score",
      mentalQuestion: "Question 11 · “Did the best candidate win, or the best-looking one?”",
      goal: "After this chapter you can decide which packings are legal, choose among them, and prove when another search cannot save a box.",
      readMinutes: 8,
      figure: {
        file: "champion-rules-first.svg",
        caption: "The 5-box packing is out before anyone counts boxes.",
        alt: "Three packings of the same items. The champion uses 9 boxes and obeys the rules. One challenger uses 6 boxes and obeys the rules. Another uses 5 boxes and left out an item, so it is struck out. The 6-box challenger becomes the new champion."
      },
      opening: [
        "You run a packing service. Every item in an order must leave the warehouse exactly once. Each box holds 10 units. A new packing program offers to send the order in five boxes. Would you use that packing for this order? What would you check first?",
        "The program in use is the **champion**. A **challenger** takes the same list of items and proposes a new packing. You can inspect both the box count and the items inside."
      ],
      explain: [
        "The mixed workload has 11 items that total 54 units. Among the 16 generated challengers, the lowest box count is 5. The best packing that obeys the rules uses 6. The 5-box packing that wins on box count left out an item of size 8.",
        "The two packing rules are **invariants**: they must hold every time, so they come first. A candidate that breaks one is out. It gets no penalty and no lower score, because it does not compete. Chapter 1 made the same move with options: the ones that break a rule are removed before anything is ranked. Among the candidates that are left, the score decides, and the champion stays unless a legal challenger beats it.",
        "More candidates make picking by box count alone worse. In the lab about one generated packer in three has a planted defect, as in Chapter 11: it leaves out the largest item, or it lets a box hold 11. With 4 generated packers, picking by box count alone still lands on a legal packing. With 16 it lands on the one that left an item out. Each extra candidate is one more chance for a rule-breaker to look best.",
        "When the pick breaks a rule, look at the **pool**, the full set of candidates. If no candidate in it passes every rule, change how candidates are made. If one does and was not picked, fix the picking. And when a legal pick reaches the fewest boxes any packing could use, stop. More candidates cannot improve it."
      ],
      domainLens: {
        fitness: "You generate 20 training plans and keep the one with the best predicted finish. The top plan has the athlete lift `215 lb`. Their 1-rep max, the heaviest weight they can lift once, is `195 lb`. The plan scores well because it assumes a lift the athlete cannot make. As in Chapter 1, first remove every plan that asks for more than the athlete's 1-rep max. Then compare predicted finishes among the plans that are left.",
        trading: "A generated filter shows the best result of 30 on last year's data. On three days it also went over your limit on total exposure. It is out, however good its result. Keep the current filter, and save those three days as cases that every later challenger has to pass.",
        cs: "A generated route planner shortens the average delivery route by 12% on last month's 400 orders. On 3 of them it skips a stop that has a delivery time window. Every stop must be visited inside its window, so this planner does not compete on route length. Keep the current planner, and save the 3 orders as cases that any later challenger has to pass."
      },
      predictionPrompt: "Select Mixed sizes and 16 generated packers. Before comparing box counts, decide what would disqualify a packing. Inspect the winner under Fewest boxes and then under Rules first. Try Mostly large items next. Can six legal boxes really hold this order? Count the items larger than five.",
      widgetId: "widget-champion-search",
      mathBox: {
        title: "What More Candidates Buy, and What They Do Not",
        formulaText: "chance the pool holds a correct candidate = 1 − (1 − p)^N   |   capacity lower bound = total size ÷ 10, rounded up",
        plainExplanation: "Suppose each candidate is correct with chance `p = 0.25`, a number picked for this example, and one being wrong tells you nothing about the others. With `N = 4` candidates, the pool holds no correct one only when all four are wrong, which happens `0.75^4 = 32%` of the time. So at least one of the four is correct `68%` of the time. This is the chance a usable candidate exists. A picker can still select a faulty one. The second formula gives a place to stop. The lab's mixed workload totals 54 units, so no packing that obeys the rules uses fewer than `6` boxes. A legal six-box packing reaches that bound and proves the minimum for this order. Replacing the packing program across the warehouse takes evidence from other orders too. A workload with bigger items can require more boxes even when its capacity bound is also six."
      },
      takeaways: [
        "Check every candidate against the invariants first. A rule-breaker does not compete, at any score.",
        "Keep the champion until a legal challenger beats it, and save each failure as a case that later challengers have to pass.",
        "If no candidate passes, change how candidates are made. If one passes and was not picked, fix the picking."
      ]
    },
    {
      id: "m16-checkable-handoff",
      number: 16,
      shortTitle: "The Handoff Packet",
      title: "Hand Off a Checkable Question",
      mentalQuestion: "Question 12 · “Can I check what my helper hands back?”",
      goal: "After this chapter you can write a handoff that gives a helper the evidence without your guess, asks for something you can run, and treats what comes back as evidence to test.",
      readMinutes: 7,
      figure: {
        file: "handoff-packet.svg",
        caption: "Evidence goes out, something you can run comes back, and you run it yourself.",
        alt: "A packet with five ticked parts: the question, the evidence, the exact build, a time limit and what to hand back. A sixth part, your guess, is crossed out. The helper returns a script. Run it on build 2.3 and compare its event order with the payment trace."
      },
      opening: [
        "A customer has two charges for the same order. Your log records both charges, but only to the nearest minute. Did two payment attempts run at the same time? Or did the first finish, lose its reply, and then run again? You have a colleague with 30 minutes to investigate. What would you send so their answer distinguishes the causes?"
      ],
      explain: [
        "Suppose you add your suspicion: “I think two retries ran at once, please confirm.” The helper tests that idea first, finds that the log does not rule it out, and reports it. The report hands your own guess back to you as a finding. If the real cause was a lost reply, you ship a fix for the wrong thing.",
        {
          lead: "A **packet** is what you send the helper. One whose answer you can check has five parts, and leaves one thing out:",
          items: [
            "The question, as something to find: a sequence of events that charges one order twice.",
            "The evidence: the payment code, the charge log and the retry settings.",
            "The exact version of the software to test, its **build**. Here that is build 2.3.",
            "A limit: stop after 30 minutes.",
            "What to hand back: a script that reproduces the double charge and records the order of the attempts.",
            "Left out: your guess."
          ]
        },
        "Run the returned script on your build. Seeing the duplicate charge reproduces the symptom. To identify the cause, compare the event order: did the second retry start before the first finished, or after the first charge succeeded and its reply timed out? A script can show how two charges happen. To attribute the original order to that cause, match its attempt IDs, timestamps and provider replies to the reproduced sequence. If those records are missing, the historical cause stays open. In the version-specific lab case, run the same script on builds 2.2 and 2.3 and compare the charges. Because you do not know which cause is real, the lab runs each packet in three **worlds**, one for each possible cause. They cover overlapping retries, a lost reply, or a fault only in build 2.3. A full packet without your guess gets it confirmed in all three worlds within 30 minutes. Add the guess and act without running the script, and two of the three worlds end with a wrong fix shipped."
      ],
      domainLens: {
        fitness: "You ask an assistant coach why one athlete's predicted percentile was 40 points off. Send the athlete's log, the workout and the model's inputs. Ask for the one input that, once corrected, moves the prediction to within 5 points. Do not add “I think it is her grip”. When the answer comes back, change that input yourself and run the prediction again.",
        trading: "You ask a helper why a filter's results changed after a data update. Send both data files and the filter's settings, and name the exact version of the filter. Ask for the first row where the two files differ in a way that changes a decision. “The new data is cleaner” is an opinion. A row number is something you can open and check.",
        cs: "A helper replies: “Fixed. The fault is in the cache layer, I patched it and the tests pass.” That is a claim about a run you did not see, possibly on another build. Run the tests on your own build, and check that the patch left the tests themselves unchanged, because a patch can pass by weakening a test. Asking a second helper to judge the report gives you another opinion about the report."
      },
      predictionPrompt: "The lab opens with a packet that holds the question, the evidence and your own guess. That packet ships 2 wrong fixes in 3 worlds: in two of them you act on a cause that is not the real one. Choose one detail to change. Record what you think the helper will return, then change only that detail and compare the three outcomes. Which outcome surprised you? Then build the packet whose answer is confirmed in all 3 worlds within 30 minutes. Try the two new orders at the end of the lab. Write one request that would help a colleague tell overlapping attempts from a lost reply.",
      widgetId: "widget-handoff-packet",
      mathBox: {
        title: "What Each Missing Part Costs",
        formulaText: "packet = question + evidence + exact version + limit + what to hand back, and no guess   |   your side: run it before you act",
        plainExplanation: "In the lab, leaving out any one part causes one failure. With no evidence the helper can only guess. With no question it sends general tips. With no build named it tests the build it already has, 2.2, which is older, and misses a fault that exists only in 2.3. With nothing named to hand back, it sends a written explanation that you cannot run. With no limit it works 4 hours where 30 minutes was enough. The helper in the lab follows fixed rules, which the lab lists. It is a model of a helper, not a measurement of real ones."
      },
      takeaways: [
        "Send the question, the evidence, the exact version, a limit and what to hand back. Leave your guess out.",
        "Ask for a script that records the event sequence behind the fault.",
        "Run what comes back on your own build before you act on it."
      ]
    }
  ], PART_TWO = {
    pages: [
      { id: "check-10-16", mark: "17A", name: "14-Question Check", short: "14-Q Check", detail: "Two questions a chapter" },
      {
        id: "run-card",
        mark: "17B",
        name: "Your Run Card",
        short: "Your Run Card",
        detail: "Plan a system of your own",
        intro: "Use one decision you face often. The lines you drafted in the chapters are here. Finish the gaps, then try the plan on a case where your rule and the baseline disagree."
      }
    ]
  };

  // engines/next-check.js
  var ACTIONS = {
    rollback: { label: "Roll back the release" },
    fixcleaner: { label: "Fix the cleaner" },
    repair: { label: "Repair the test" }
  }, EXPLANATIONS = [
    { id: "release", label: "The release changed the router", action: "rollback" },
    { id: "cleaner", label: "The text cleaner changed", action: "fixcleaner" },
    { id: "rows", label: "Test rows were re-sorted", action: "repair" },
    { id: "key", label: "A queue was renamed in the test file", action: "repair" }
  ], CHECKS2 = [
    {
      id: "rerun",
      name: "Run the same test again",
      minutes: 10,
      results: { release: "78% again", cleaner: "78% again", rows: "78% again", key: "78% again" }
    },
    {
      id: "fingerprint",
      name: "Compare the test file's fingerprint with last week's",
      minutes: 2,
      results: { release: "Same file", cleaner: "Same file", rows: "The file changed", key: "The file changed" }
    },
    {
      id: "text",
      name: "Read the text the router received for five failing tickets",
      minutes: 5,
      results: {
        release: "Text as the customer wrote it",
        cleaner: "The text is altered",
        rows: "Text as the customer wrote it",
        key: "Text as the customer wrote it"
      }
    },
    {
      id: "oldrouter",
      name: "Run last week's router on this week's test",
      minutes: 15,
      results: { release: "It scores 90%", cleaner: "It also scores 78%", rows: "It also scores 78%", key: "It also scores 78%" }
    },
    {
      id: "queues",
      name: "Split the drop by queue",
      minutes: 20,
      results: { release: "Every queue fell", cleaner: "Every queue fell", rows: "Every queue fell", key: "One queue fell to zero, the rest held" }
    },
    {
      id: "more",
      name: "Collect 500 more test tickets",
      minutes: 60,
      results: { release: "Still about 78%", cleaner: "Still about 78%", rows: "Still about 78%", key: "Still about 78%" }
    }
  ], INCIDENTS = [
    { id: "1", label: "Incident 1", truth: "rows" },
    { id: "2", label: "Incident 2", truth: "release" },
    { id: "3", label: "Incident 3", truth: "cleaner" }
  ], ALL_IDS = EXPLANATIONS.map((e) => e.id), byId = (list, id) => list.find((item) => item.id === id), checkById = (checkId) => byId(CHECKS2, checkId), explanationById = (id) => byId(EXPLANATIONS, id);
  function resultOf(checkId, truthId) {
    return checkById(checkId).results[truthId];
  }
  function remaining(history) {
    return ALL_IDS.filter((id) => history.every((step) => resultOf(step.checkId, id) === step.result));
  }
  function actionsLeft(explanationIds) {
    let wanted = new Set(explanationIds.map((id) => explanationById(id).action));
    return Object.keys(ACTIONS).filter((a) => wanted.has(a));
  }
  function outcomesOf(checkId, explanationIds) {
    let groups = /* @__PURE__ */ new Map();
    for (let id of explanationIds) {
      let result = resultOf(checkId, id);
      groups.has(result) || groups.set(result, []), groups.get(result).push(id);
    }
    return [...groups].map(([result, ids]) => ({ result, explanations: ids, actions: actionsLeft(ids) }));
  }
  function canChangeDecision(checkId, explanationIds) {
    return explanationIds.some(
      (a) => explanationIds.some(
        (b) => explanationById(a).action !== explanationById(b).action && resultOf(checkId, a) !== resultOf(checkId, b)
      )
    );
  }
  function minutesUsed(history) {
    return history.reduce((sum, step) => sum + checkById(step.checkId).minutes, 0);
  }
  function fits(checkId, history) {
    return minutesUsed(history) + checkById(checkId).minutes <= 30;
  }
  function unrunChecks(history) {
    return CHECKS2.filter((c) => !history.some((step) => step.checkId === c.id)).map((c) => c.id);
  }
  function run(history, checkId, truthId) {
    return [...history, { checkId, result: resultOf(checkId, truthId) }];
  }
  function status(history) {
    return actionsLeft(remaining(history)).length === 1 ? "settled" : unrunChecks(history).some((id) => fits(id, history)) ? "open" : "out-of-time";
  }
  function ruledOutBySteps(history) {
    return history.map((step, i) => {
      let before = remaining(history.slice(0, i)), after = remaining(history.slice(0, i + 1));
      return before.filter((id) => !after.includes(id));
    });
  }
  function wastedMinutes(history) {
    let ruled = ruledOutBySteps(history);
    return history.reduce((sum, step, i) => sum + (ruled[i].length ? 0 : checkById(step.checkId).minutes), 0);
  }
  function permutations(list) {
    return list.length <= 1 ? [list] : list.flatMap((first, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [first, ...rest]));
  }
  function playOrder(order, truthId) {
    let history = [];
    for (let checkId of order) {
      if (status(history) === "settled" || !fits(checkId, history)) break;
      history = run(history, checkId, truthId);
    }
    return history;
  }
  function cheapestRoute(truthId) {
    let byCost = [...CHECKS2].sort((a, b) => a.minutes - b.minutes).map((c) => c.id), best = null;
    for (let order of permutations(byCost)) {
      let history = playOrder(order, truthId);
      if (status(history) !== "settled") continue;
      let minutes = minutesUsed(history);
      (!best || minutes < best.minutes) && (best = { checks: history.map((s) => s.checkId), minutes });
    }
    return best;
  }

  // labs/next-check.js
  var state2 = { incident: "1", history: [], showHints: !1 }, FINGERPRINT_HINT = "A fingerprint is a short code computed from a file's content. If the file changes, the code changes.", incident = () => INCIDENTS.find((i) => i.id === state2.incident), actionLabel = (id) => ACTIONS[id].label, actionList = (ids) => ids.map(actionLabel).join(" or "), explanationList = (ids) => ids.length ? ids.map((id) => explanationById(id).label).join(", ") : "nothing", checkList = (ids) => ids.map((id) => checkById(id).name).join(", then ");
  function tiles(left, actions) {
    let used = minutesUsed(state2.history);
    return kpis([
      { label: "Minutes used", value: `${used} of ${30}` },
      { label: "Explanations left", value: `${left.length} of ${EXPLANATIONS.length}` },
      { label: "Actions left", value: `${actions.length} of ${Object.keys(ACTIONS).length}`, kind: actions.length === 1 ? "is-pass" : "" }
    ]);
  }
  function explanationTable(left) {
    return `
    ${stepHeading("Explanations")}
    ${note("Each explanation calls for one action. The text cleaner tidies each ticket before the router reads it. The test file holds each ticket with the queue it should go to.")}
    ${table(
      ["Explanation", "Action", "Status"],
      EXPLANATIONS.map((e) => [e.label, actionLabel(e.action), left.includes(e.id) ? "Still possible" : "Ruled out"])
    )}`;
  }
  function checkBlock(check2, left) {
    let guided = state2.incident === "1" && state2.showHints, changes = canChangeDecision(check2.id, left), fitsNow = fits(check2.id, state2.history), line = changes ? "Can change the decision." : "Cannot change the decision: every result leaves the same actions.", outcomes = outcomesOf(check2.id, left).map((o) => `<li>“${esc(o.result)}”${guided ? `: ${esc(actionList(o.actions))}` : ""}</li>`).join(""), hint = check2.id === "fingerprint" ? note(FINGERPRINT_HINT) : "", tooLong = fitsNow ? "" : note("Does not fit the time left.");
    return `
    <div class="control-box">
      <span class="control-label">${esc(check2.name)} (${check2.minutes} min)</span>
      ${hint}
      ${guided ? `<p class="live-guard-sub"><strong>${esc(line)}</strong></p>` : ""}
      <ul class="lab-log">${outcomes}</ul>
      ${tooLong}
      <div class="btn-row"><button type="button" class="btn btn-compact" id="nc-run-${check2.id}" data-run="${check2.id}" ${fitsNow ? "" : "disabled"}>Run (${check2.minutes} min)</button></div>
    </div>`;
  }
  function checksSection(left, now) {
    if (now !== "open") return "";
    let blocks = unrunChecks(state2.history).map((id) => checkBlock(checkById(id), left)).join(""), hintToggle = state2.incident === "1" ? `<div class="btn-row"><button type="button" class="btn btn-compact" id="nc-hints">${state2.showHints ? "Hide action hints" : "Show which actions each result leaves"}</button></div>` : note("Choose a check. For each possible result, decide which explanation it would rule out and which action you would take.");
    return `${stepHeading("Checks")}${hintToggle}${blocks}`;
  }
  function logSection() {
    if (!state2.history.length) return "";
    let ruled = ruledOutBySteps(state2.history), lines = state2.history.map((step, i) => {
      let check2 = checkById(step.checkId);
      return `<li>${check2.minutes} min · ${esc(check2.name)}: “${esc(step.result)}”. Ruled out: ${esc(explanationList(ruled[i]))}.</li>`;
    }).join("");
    return `${stepHeading("Checks run")}<ol class="lab-log">${lines}</ol>`;
  }
  function stillOpen(left) {
    return left.length < 2 ? "" : `${left.length} explanations are still possible, and ${left.length === 2 ? "both" : "all"} call for this action, so no further check can change what you do. `;
  }
  function settledVerdict(actions, left) {
    let route2 = cheapestRoute(incident().truth);
    return verdict(
      "is-pass",
      `Decision settled in ${minutesUsed(state2.history)} minutes.`,
      `Action: ${actionLabel(actions[0])}. ${stillOpen(left)}The cheapest route to this answer takes ${route2.minutes} minutes: ${checkList(route2.checks)}.`
    );
  }
  function outOfTimeVerdict(left, actions) {
    let ruled = EXPLANATIONS.map((e) => e.id).filter((id) => !left.includes(id)), untested = unrunChecks(state2.history);
    return verdict(
      "is-warn",
      `Out of time with ${actions.length} actions still possible.`,
      `Ruled out: ${explanationList(ruled)}. Not run: ${untested.map((id) => checkById(id).name).join(", ")}.`
    );
  }
  function afterNote() {
    let truth = explanationById(incident().truth).label, wasted = wastedMinutes(state2.history), wastedText = wasted ? ` ${wasted} minutes went to checks that ruled out nothing.` : "";
    return note(`True explanation: ${truth}.${wastedText}`);
  }
  function verdictSection(left, actions, now) {
    return state2.history.length ? now === "settled" ? settledVerdict(actions, left) + afterNote() : now === "out-of-time" ? outOfTimeVerdict(left, actions) + afterNote() : verdict("is-warn", `${actions.length} actions still possible.`, "Pick the next check.") : verdict("is-warn", "Nothing checked yet.", "Pick a check below.");
  }
  function resultSection(left, actions, now) {
    return `<div id="nc-result">${logSection()}<div id="nc-verdict" tabindex="-1">${verdictSection(left, actions, now)}</div></div>`;
  }
  function showResult(mount) {
    mount.querySelector("#nc-verdict")?.focus?.({ preventScroll: !0 }), mount.querySelector("#nc-result")?.scrollIntoView?.({ block: "nearest" });
  }
  function renderNextCheckLab(mount) {
    let refocus = keepFocus(mount), left = remaining(state2.history), actions = actionsLeft(left), now = status(state2.history);
    mount.innerHTML = `
    ${labHeader("Which check next?", "Simulated incident")}
    ${note(`A router sends each support ticket to a queue. Its score on a fixed test fell from 90% to 78%, and you have ${30} minutes to decide what to do.`)}
    ${note("Four explanations fit the drop. A check costs minutes and can rule explanations out. You are done when one action is left.")}
    ${controls(choiceBox("Pick an incident. Each has a different hidden cause.", "incident", state2.incident, INCIDENTS.map((i) => ({ value: i.id, label: i.label }))))}
    ${tiles(left, actions)}
    ${explanationTable(left)}
    ${resultSection(left, actions, now)}
    ${checksSection(left, now)}
    <div class="btn-row"><button type="button" class="btn btn-compact" id="nc-reset">Start again</button></div>
  `, wireChoices(mount, (name, value) => {
      state2[name] = value, state2.history = [], state2.showHints = !1, renderNextCheckLab(mount);
    }), mount.querySelector("#nc-hints")?.addEventListener("click", () => {
      state2.showHints = !state2.showHints, renderNextCheckLab(mount);
    }), mount.querySelectorAll("[data-run]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let checkId = btn.getAttribute("data-run");
        status(state2.history) !== "open" || !fits(checkId, state2.history) || (state2.history = run(state2.history, checkId, incident().truth), renderNextCheckLab(mount), showResult(mount));
      });
    }), mount.querySelector("#nc-reset")?.addEventListener("click", () => {
      state2.history = [], state2.showHints = !1, renderNextCheckLab(mount);
    }), refocus();
  }

  // engines/checker-bench.js
  var numeric = (list) => [...list].sort((a, b) => a - b), inOrder = (list) => list.every((value, i) => i === 0 || list[i - 1] <= value);
  function addOneToLargest(list) {
    let out = numeric(list);
    return out.length && (out[out.length - 1] += 1), out;
  }
  function moveOneUnit(list) {
    let out = numeric(list);
    if (out.length < 2) return out;
    let moved = [...out];
    return moved[0] += 1, moved[moved.length - 1] -= 1, inOrder(moved) ? moved : out;
  }
  var SORTERS = [
    { id: "correct", label: "Correct", defective: !1, run: numeric },
    { id: "nothing", label: "Returns nothing", defective: !0, run: () => [] },
    { id: "dedupe", label: "Drops repeats", defective: !0, run: (list) => [...new Set(numeric(list))] },
    { id: "wrong-value", label: "Wrong value", defective: !0, run: addOneToLargest },
    { id: "keeps-total", label: "Keeps the total", defective: !0, run: moveOneUnit },
    // The default sort compares values as text, so 10 comes before 9.
    { id: "text", label: "Sorts as text", defective: !0, run: (list) => [...list].sort() }
  ], DEFECT_COUNT = SORTERS.filter((s) => s.defective).length, total = (list) => list.reduce((sum, value) => sum + value, 0);
  function counts(list) {
    let tally = /* @__PURE__ */ new Map();
    for (let value of list) tally.set(value, (tally.get(value) ?? 0) + 1);
    return tally;
  }
  function sameCounts(input, output) {
    let a = counts(input), b = counts(output);
    return a.size !== b.size ? !1 : [...a].every(([value, n]) => b.get(value) === n);
  }
  var CHECKS3 = [
    { id: "order", label: "In order", test: (input, output) => inOrder(output) },
    { id: "length", label: "Same length", test: (input, output) => input.length === output.length },
    { id: "total", label: "Same total", test: (input, output) => total(input) === total(output) },
    { id: "counts", label: "Same count of every value", test: sameCounts },
    // A mistaken rule: a right sort of a list with repeats has repeats.
    { id: "no-repeats", label: "No value appears twice", test: (input, output) => new Set(output).size === output.length }
  ], INPUT_SETS = [
    { id: "easy", label: "Three easy lists", lists: [[3, 1, 2], [5, 4], [7]] },
    {
      id: "contract",
      label: "Eight hard lists",
      lists: [[3, 1, 2, 2], [10, 9, 2], [-4, 0, -1], [], [1, 2, 3, 4], [5, 5, 5], [1, 1, 3], [7]]
    },
    { id: "none", label: "No lists loaded", lists: [] }
  ];
  function isRightSort(input, output) {
    let right = numeric(input);
    return right.length === output.length && right.every((value, i) => value === output[i]);
  }
  var findSorter = (id) => SORTERS.find((s) => s.id === id), pickChecks = (checkIds) => CHECKS3.filter((c) => checkIds.includes(c.id));
  function runChecker(sorterId, checkIds, inputs) {
    let sorter = findSorter(sorterId), checks = pickChecks(checkIds), cases = inputs.map((input) => {
      let output = sorter.run(input);
      return { input, output, passed: checks.every((c) => c.test(input, output)), right: isRightSort(input, output) };
    }), firstFail = cases.find((c) => !c.passed) ?? null, verdict2 = firstFail ? "fail" : "pass", escape = sorter.defective && verdict2 === "pass" ? cases.find((c) => !c.right) ?? null : null;
    return { sorter, cases, verdict: verdict2, firstFail, escape };
  }
  function benchReport(checkIds, inputSetId) {
    let set = INPUT_SETS.find((s) => s.id === inputSetId), rows = SORTERS.map((s) => runChecker(s.id, checkIds, set.lists)), defectRows = rows.filter((r) => r.sorter.defective), casesExamined = set.lists.length, defectsCaught = defectRows.filter((r) => r.verdict === "fail").length, correctPassed = rows.find((r) => !r.sorter.defective).verdict === "pass", escaped = defectRows.filter((r) => r.verdict === "pass"), status2 = "sound";
    return casesExamined === 0 ? status2 = "unknown" : correctPassed ? escaped.length && (status2 = "escapes") : status2 = "rejects-correct", { rows, casesExamined, defectsCaught, correctPassed, escaped, status: status2 };
  }
  var showList = (list) => `[${list.join(", ")}]`;

  // labs/checker-bench.js
  var state3 = {
    checks: ["order"],
    inputs: "contract"
  };
  function caseLine(c, word) {
    return `${showList(c.input)} gave ${showList(c.output)} and ${word}`;
  }
  function evidence(row, casesExamined) {
    return casesExamined === 0 ? "No case ran" : row.firstFail ? caseLine(row.firstFail, "failed") : row.escape ? caseLine(row.escape, "passed") : row.sorter.defective ? "Every output right on these lists" : `All ${casesExamined} passed`;
  }
  function cellClass(c) {
    return c.passed === c.right ? c.passed ? "lab-seg is-good" : "lab-seg is-flag" : "lab-seg is-over";
  }
  var MARKS = { "lab-seg is-over": "×", "lab-seg is-flag": "•" };
  function mark(cls, x, y, size) {
    let glyph = MARKS[cls];
    return glyph ? `<text x="${x + size / 2}" y="${y + size / 2 + 4}" text-anchor="middle" class="lab-svg-text">${glyph}</text>` : "";
  }
  function grid(report) {
    if (report.casesExamined === 0) return "";
    let labelWidth = 104, size = 24, top = 16, head = report.rows[0].cases.map((_, i) => `<text x="${labelWidth + i * size + 8}" y="11" class="lab-svg-text is-soft">${i + 1}</text>`).join(""), rows = report.rows.map((row, r) => {
      let y = top + r * size, cells = row.cases.map((c, i) => {
        let x = labelWidth + i * size, cls = cellClass(c);
        return `<rect x="${x}" y="${y}" width="${size}" height="${size}" class="${cls}"></rect>${mark(cls, x, y, size)}`;
      }).join("");
      return `<text x="0" y="${y + 16}" class="lab-svg-text">${esc(row.sorter.label)}</text>${cells}`;
    }).join(""), legendY = top + report.rows.length * size + 16, legend = [
      ["lab-seg is-good", "Right, passed", 0],
      ["lab-seg is-flag", "Wrong, failed", 110],
      ["lab-seg is-over", "Checker mistake", 220]
    ].map(
      ([cls, text, x]) => `<rect x="${x}" y="${legendY - 10}" width="12" height="12" class="${cls}"></rect>${mark(cls, x, legendY - 10, 12)}<text x="${x + 16}" y="${legendY}" class="lab-svg-text is-soft">${text}</text>`
    ).join("");
    return `<svg class="lab-svg" id="cb-grid" viewBox="0 0 330 ${legendY + 6}" role="img" aria-label="One square per sorter and test list. A dot marks a wrong output that failed. A cross marks a checker mistake.">${head}${rows}${legend}</svg>`;
  }
  function banner(report) {
    if (state3.checks.length === 0)
      return verdict("is-warn", "No checks selected.", "With no checks, every answer passes. Tick at least one.");
    if (report.status === "unknown")
      return verdict("is-warn", "Zero cases examined.", "No list ran, so nothing failed and nothing was tested. This is unknown, not a pass.");
    if (report.status === "rejects-correct") {
      let c = report.rows[0].firstFail;
      return verdict("is-fail", "Your checker fails the correct sorter.", `${caseLine(c, "failed")}. That output is right, so a check is wrong.`);
    }
    return report.status === "escapes" ? escapeBanner(report) : verdict(
      "is-pass",
      "Five of five planted defects caught.",
      "The correct sorter passes. This shows the checker fails these five faults on these lists, not that it is right for every list."
    );
  }
  function escapeBanner(report) {
    let n = report.escaped.length, lead = n === 1 ? "1 planted defect passes your checker." : `${n} planted defects pass your checker.`, withWrongOutput = report.escaped.find((r) => r.escape);
    if (withWrongOutput)
      return verdict("is-warn", lead, `"${withWrongOutput.sorter.label}": ${caseLine(withWrongOutput.escape, "passed")}.`);
    let first = report.escaped[0];
    return verdict("is-warn", lead, `"${first.sorter.label}" gave a right answer on every list, so no check could see its fault.`);
  }
  function resultTable(report) {
    let says = (row) => report.casesExamined === 0 ? "Unknown" : row.verdict === "pass" ? "Pass" : "Fail";
    return table(
      ["Sorter", "Checker says", "Should say", "Evidence"],
      report.rows.map((row) => [row.sorter.label, says(row), row.sorter.defective ? "Fail" : "Pass", evidence(row, report.casesExamined)])
    );
  }
  function listPills() {
    let lists = INPUT_SETS.find((s) => s.id === state3.inputs).lists;
    return lists.length ? `<div class="pill-list">${lists.map((l, i) => pill(`${i + 1}: ${showList(l)}`)).join("")}</div>` : '<p class="live-guard-sub">No lists.</p>';
  }
  function correctTile(report) {
    return report.casesExamined ? report.correctPassed ? { label: "Correct sorter", value: "Passed", kind: "is-pass" } : { label: "Correct sorter", value: "Failed", kind: "is-fail" } : { label: "Correct sorter", value: "Unknown", kind: "is-warn" };
  }
  function renderCheckerBenchLab(mount) {
    let refocus = keepFocus(mount), report = benchReport(state3.checks, state3.inputs), caught = report.defectsCaught;
    mount.innerHTML = `
    ${labHeader("Build a checker for six sorters", "Every verdict computed in this page")}
    ${note("A checker is the code that decides whether an answer passes. Here the answers come from six functions, called sorters, that should each return a list of numbers from smallest to largest.")}
    ${note("One sorter is correct. Five carry a planted defect: a fault put there on purpose. Build a checker that passes the correct one and fails the other five.")}
    <div class="control-box"><span class="control-label">Checks: an answer passes only if it passes every ticked check</span>
      ${CHECKS3.map((c) => checkBox(`cb-check-${c.id}`, c.label, state3.checks.includes(c.id))).join("")}
    </div>
    ${controls(
      choiceBox("Test lists, one case each", "inputs", state3.inputs, INPUT_SETS.map((s) => ({ value: s.id, label: s.label })))
    )}
    ${listPills()}
    ${state3.inputs === "contract" ? note("The hard lists include repeated values, a two-digit number, negative numbers and an empty list.") : ""}
    ${kpis([
      { label: "Planted defects caught", value: `${caught} of ${DEFECT_COUNT}`, kind: caught === DEFECT_COUNT ? "is-pass" : "is-warn" },
      correctTile(report),
      { label: "Cases examined", value: String(report.casesExamined), kind: report.casesExamined ? "" : "is-warn" }
    ])}
    ${grid(report)}
    ${resultTable(report)}
    ${banner(report)}
    <details><summary>Check your answer for [1, 3, 6] → [2, 3, 5]</summary>
      ${note("Both lists contain three numbers and add to 10. The output is in order. Counting each value exposes the fault: 1 and 6 disappeared, while 2 and 5 appeared. Make a different pair of lists that fools the length and total checks. Which value count would catch yours?")}</details>
  `, wireChoices(mount, (name, value) => {
      state3[name] = value, renderCheckerBenchLab(mount);
    });
    for (let c of CHECKS3) {
      let box = mount.querySelector(`#cb-check-${c.id}`);
      box?.addEventListener("change", () => {
        let others = state3.checks.filter((id) => id !== c.id);
        state3.checks = box.checked ? [...others, c.id] : others, renderCheckerBenchLab(mount);
      });
    }
    refocus();
  }

  // engines/best-of-many.js
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function() {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function scorePct(rng, groups) {
    let right = 0;
    for (let i = 0; i < groups; i++) rng() < 0.7 && right++;
    return right / groups * 100;
  }
  function scoreBatch(rng, devGroups, count) {
    let scores = [], pick2 = 0;
    for (let w = 0; w < count; w++)
      scores.push(scorePct(rng, devGroups)), scores[w] > scores[pick2] && (pick2 = w);
    return { scores, pick: pick2 };
  }
  function oneWorld(devGroups, wordings, seed) {
    let rng = mulberry32(seed), currentDev = scorePct(rng, devGroups), { scores, pick: pick2 } = scoreBatch(rng, devGroups, wordings), ranked = [...scores].sort((a, b) => b - a);
    return {
      currentDev,
      pickDev: scores[pick2],
      middleDev: ranked[Math.floor(wordings / 2)],
      pickSealed: scorePct(rng, 100)
    };
  }
  var seedFor = (...parts) => parts.reduce((acc, p) => Math.imul(acc, 31) + p | 0, 17), cache = /* @__PURE__ */ new Map();
  function cached(key, compute) {
    return cache.has(key) || cache.set(key, compute()), cache.get(key);
  }
  function pickStats(devGroups, wordings) {
    return cached(`pick:${devGroups}:${wordings}`, () => {
      let rng = mulberry32(seedFor(1, devGroups, wordings)), devSum = 0, sealedSum = 0;
      for (let world = 0; world < 2e3; world++)
        devSum += scoreBatch(rng, devGroups, wordings).scores.reduce((a, b) => Math.max(a, b)), sealedSum += scorePct(rng, 100);
      let pickDev = devSum / 2e3, pickSealed = sealedSum / 2e3;
      return { pickDev, pickSealed, gap: pickDev - pickSealed };
    });
  }
  function shipsOnDev(rng, devGroups, wordings) {
    let currentDev = scorePct(rng, devGroups), { scores, pick: pick2 } = scoreBatch(rng, devGroups, wordings);
    return { shipped: scores[pick2] > currentDev, opens: 0 };
  }
  function shipsOnSealed(rng, devGroups, wordings, maxOpens) {
    let currentSealed = scorePct(rng, 100);
    for (let open = 1; open <= maxOpens; open++)
      if (scoreBatch(rng, devGroups, wordings), scorePct(rng, 100) - currentSealed >= 10) return { shipped: !0, opens: open };
    return { shipped: !1, opens: maxOpens };
  }
  function shipStats(devGroups, wordings, rule, maxOpens = 1) {
    let opensUsed = rule === "dev" ? 0 : maxOpens;
    return cached(`ship:${devGroups}:${wordings}:${rule}:${opensUsed}`, () => {
      let rng = mulberry32(seedFor(2, devGroups, wordings, rule === "dev" ? 0 : 1, opensUsed)), shipped = 0, opens = 0;
      for (let world = 0; world < 2e3; world++) {
        let run2 = rule === "dev" ? shipsOnDev(rng, devGroups, wordings) : shipsOnSealed(rng, devGroups, wordings, opensUsed);
        run2.shipped && shipped++, opens += run2.opens;
      }
      return { shipped, worlds: 2e3, rate: shipped / 2e3, averageOpens: opens / 2e3 };
    });
  }
  function shipKind(rate) {
    return rate > 0.5 ? "is-fail" : rate >= 0.1 ? "is-warn" : "is-pass";
  }

  // labs/best-of-many.js
  var state4 = {
    devGroups: "15",
    wordings: "20",
    // The opening world is a typical one, not a lucky one: at the default settings its pick scores 93% on
    // development and 70% sealed, close to the averages over all worlds (90.3% and 70.0%).
    worldSeed: 42,
    rule: "dev",
    opens: "1",
    writtenRule: "",
    openedResult: !1
  }, RULE_TEXT = {
    dev: "Ship if it beats the current wording on development groups.",
    sealed: `Bar written first: ship only if it wins by ${10} points or more on the sealed groups.`
  }, pct = (value) => `${Math.round(value)}%`, points = (value) => Math.abs(value) < 0.05 ? "0.0" : value.toFixed(1);
  function stepOne(devGroups, wordings) {
    let world = oneWorld(devGroups, wordings, state4.worldSeed), stats = pickStats(devGroups, wordings), banner2 = wordings === 1 ? verdict("is-pass", "No choosing, no gap.", "With one wording there is nothing to pick, so its development score is a fair guess at its sealed score.") : verdict(
      "is-warn",
      `The pick looks ${Math.round(stats.gap)} points better than it is.`,
      "It won on the groups that scored it, so part of that score is luck."
    );
    return `
    ${stepHeading("Step 1 · Pick the best wording")}
    ${note(`You try each wording on a few customer groups that you may look at as often as you like: the development groups, dev for short. You keep the wording that scores best. ${100} more groups are sealed: nothing is scored on them until the pick is final.`)}
    ${controls(
      choiceBox("Development groups", "devGroups", state4.devGroups, [
        { value: "5", label: "5" },
        { value: "15", label: "15" },
        { value: "60", label: "60" }
      ]),
      choiceBox("Wordings tried", "wordings", state4.wordings, [
        { value: "1", label: "1" },
        { value: "5", label: "5" },
        { value: "20", label: "20" }
      ])
    )}
    ${bars(
      [
        { label: "Current, dev", value: world.currentDev, kind: "is-base", valueText: pct(world.currentDev) },
        { label: "Pick, dev", value: world.pickDev, kind: "is-pick", valueText: pct(world.pickDev) },
        { label: "Middle, dev", value: world.middleDev, kind: "", valueText: pct(world.middleDev) },
        { label: "Pick, sealed", value: world.pickSealed, kind: "is-good", valueText: pct(world.pickSealed) }
      ],
      { max: 100, ariaLabel: "Scores in one simulated world" }
    )}
    ${note("The bars show one simulated world. Current is the router in use today. Pick is the best-scoring wording. Middle is the wording ranked in the middle.")}
    <div class="btn-row"><button type="button" class="btn btn-compact" id="bm-world">Another world</button></div>
    ${note(`Average over ${2e3.toLocaleString("en-US")} simulated worlds:`)}
    ${kpis([
      { label: "Pick, development", value: `${points(stats.pickDev)}%` },
      { label: "Pick, sealed", value: `${points(stats.pickSealed)}%` },
      { label: "Gap in points", value: points(stats.gap), kind: wordings === 1 ? "is-pass" : "is-warn" }
    ])}
    ${banner2}
  `;
  }
  function stepTwoReason(rule, opens, wordings) {
    return rule === "dev" && wordings === 1 ? "With one wording nothing is chosen. It still beats the current wording on these groups by chance." : rule === "dev" ? "The pick is compared on the groups that chose it, so its luck counts as a win." : opens === 1 ? "The bar was set before the run and the sealed groups took no part in choosing, so only a large lucky gap ships." : "Each miss brought a fresh batch of wordings and another look at the same sealed groups, so chance had up to five tries.";
  }
  function stepTwo(devGroups, wordings) {
    let opens = Number(state4.opens), result = shipStats(devGroups, wordings, state4.rule, opens), kind = shipKind(result.rate), per100 = Math.round(result.rate * 100), lead = kind === "is-pass" ? `A no-better wording rarely ships: ${per100} of 100 runs.` : `A no-better wording ships in ${per100} of 100 runs.`, opensLine = state4.rule === "dev" ? note("This rule never opens the sealed set.") : "", opensBox = choiceBox(
      "Sealed set opened",
      "opens",
      state4.opens,
      [
        { value: "1", label: "Once" },
        { value: "5", label: "Up to 5 times" }
      ],
      state4.rule === "dev"
    );
    return `
    ${stepHeading("Step 2 · Decide whether to ship")}
    ${controls(
      choiceBox("Ship rule", "rule", state4.rule, [
        { value: "dev", label: "Beats on dev" },
        { value: "sealed", label: "Sealed bar first" }
      ]),
      opensBox
    )}
    ${note(RULE_TEXT[state4.rule])}
    ${opensLine}
    ${kpis([{ label: "No-better wording shipped", value: share(result.shipped, result.worlds), kind }])}
    ${verdict(kind, lead, stepTwoReason(state4.rule, opens, wordings))}
  `;
  }
  function renderBestOfManyLab(mount) {
    let refocus = keepFocus(mount), devGroups = Number(state4.devGroups), wordings = Number(state4.wordings);
    mount.innerHTML = `
    ${labHeader("Best of many", "Simulated")}
    ${note("In this lab the ticket router is a language model. It follows written instructions and sends each support ticket to a queue. It is right for 70% of customers.")}
    ${note("Your team writes new wordings of those instructions and wants to ship the best one. In this simulation no new wording is better: each is also right for 70% of customers. Any gain you see is luck.")}
    ${note("A customer group is all of one customer's tickets, scored right or wrong together.")}
    ${stepOne(devGroups, wordings)}
    ${stepTwo(devGroups, wordings)}
    ${stepHeading("Try it on a new batch")}
    ${note("Forty new customers are required. The current wording gets 33 right. Both wordings get one attempt per customer. Before seeing the new results, set the improvement you require and decide how to count missing answers.")}
    <label for="bm-written">Your rule for shipping</label>
    <textarea id="bm-written" class="draft-textarea" rows="2" ${state4.openedResult ? "readonly" : ""}>${esc(state4.writtenRule)}</textarea>
    ${state4.openedResult ? note("The new wording returned 39 answers. It got 35 of the 40 required customers right (87.5%). The current wording got 33 of 40 (82.5%). Would that five-point gain clear the rule you wrote?") : '<div class="btn-row"><button type="button" class="btn btn-compact" id="bm-open">Open the results</button></div><p id="bm-prompt" role="status"></p>'}
  `, wireChoices(mount, (name, value) => {
      state4[name] = value, renderBestOfManyLab(mount);
    }), mount.querySelector("#bm-world")?.addEventListener("click", () => {
      state4.worldSeed += 1, renderBestOfManyLab(mount);
    });
    let written = mount.querySelector("#bm-written");
    written?.addEventListener("input", () => {
      state4.writtenRule = written.value;
    }), mount.querySelector("#bm-open")?.addEventListener("click", () => {
      if (!state4.writtenRule.trim()) {
        mount.querySelector("#bm-prompt").textContent = "Write your ship rule before opening the results.", written.focus();
        return;
      }
      state4.openedResult = !0, renderBestOfManyLab(mount), mount.querySelector("#bm-written")?.focus();
    }), refocus();
  }

  // lib/sha256.js
  var K = new Uint32Array([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]), rotr = (x, n) => x >>> n | x << 32 - n;
  function sha256Bytes(text) {
    let data = new TextEncoder().encode(String(text)), bitLength = data.length * 8, paddedLength = Math.ceil((data.length + 9) / 64) * 64, padded = new Uint8Array(paddedLength);
    padded.set(data), padded[data.length] = 128;
    let view = new DataView(padded.buffer);
    view.setUint32(paddedLength - 8, Math.floor(bitLength / 4294967296)), view.setUint32(paddedLength - 4, bitLength >>> 0);
    let h = new Uint32Array([
      1779033703,
      3144134277,
      1013904242,
      2773480762,
      1359893119,
      2600822924,
      528734635,
      1541459225
    ]), w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLength; offset += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4);
      for (let i = 16; i < 64; i++) {
        let s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ w[i - 15] >>> 3, s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ w[i - 2] >>> 10;
        w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        let s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = e & f ^ ~e & g, t1 = hh + s1 + ch + K[i] + w[i] >>> 0, s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), maj = a & b ^ a & c ^ b & c, t2 = s0 + maj >>> 0;
        hh = g, g = f, f = e, e = d + t1 >>> 0, d = c, c = b, b = a, a = t1 + t2 >>> 0;
      }
      h[0] = h[0] + a >>> 0, h[1] = h[1] + b >>> 0, h[2] = h[2] + c >>> 0, h[3] = h[3] + d >>> 0, h[4] = h[4] + e >>> 0, h[5] = h[5] + f >>> 0, h[6] = h[6] + g >>> 0, h[7] = h[7] + hh >>> 0;
    }
    let out = new Uint8Array(32), outView = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) outView.setUint32(i * 4, h[i]);
    return out;
  }
  function sha256Hex(text) {
    return Array.from(sha256Bytes(text), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  function hashSlot(id) {
    let bytes = sha256Bytes(id);
    return ((bytes[0] << 24 | bytes[1] << 16 | bytes[2] << 8 | bytes[3]) >>> 0) / 4294967296;
  }

  // engines/fingerprint-bench.js
  var SAMPLE_CUSTOMERS = Array.from({ length: 12 }, (_, i) => `customer-${201 + i}`), NEW_CUSTOMERS = Array.from({ length: 4 }, (_, i) => `customer-${305 + i}`);
  function sideFor(id, heldOutShare) {
    let slot = hashSlot(id);
    return { id, slot, side: slot < heldOutShare ? "held out" : "training" };
  }
  function hashSplit(ids, heldOutShare) {
    return ids.map((id) => sideFor(id, heldOutShare));
  }
  function positionSplit(ids, everyNth) {
    return ids.map((id, index) => ({ id, slot: null, side: (index + 1) % everyNth === 0 ? "held out" : "training" }));
  }
  function sidesChanged(before, after) {
    let earlier = new Map(before.map((row) => [row.id, row.side]));
    return after.filter((row) => earlier.has(row.id) && earlier.get(row.id) !== row.side).length;
  }
  function mulberry322(seed) {
    let a = seed >>> 0;
    return function() {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffled(list, seed) {
    let rng = mulberry322(seed), out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      let j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  var slotText = (slot) => (Math.floor(slot * 1e3) / 1e3).toFixed(3);
  function explainSlot(id) {
    let digest = sha256Hex(id), firstFourBytes = parseInt(digest.slice(0, 8), 16);
    return { id, digest, firstEightHex: digest.slice(0, 8), firstFourBytes, slot: firstFourBytes / 4294967296 };
  }
  var TICKET_FILE = `{"id":"T01","label":"Double charge","text":"I was charged twice for one order","queue":"billing"}
{"id":"T02","label":"Expired reset link","text":"The reset link in my email has expired","queue":"login"}
{"id":"T03","label":"Parcel stuck","text":"My parcel has shown as in transit for nine days","queue":"shipping"}
{"id":"T04","label":"Camera crash","text":"The app closes when I open the camera","queue":"bug"}
{"id":"T05","label":"Plan change","text":"Please move my plan from monthly to yearly","queue":"billing"}
{"id":"T06","label":"New phone","text":"I cannot sign in after changing my phone","queue":"login"}
{"id":"T07","label":"Wrong item","text":"The box arrived with the wrong item inside","queue":"shipping"}
{"id":"T08","label":"Empty search","text":"Search returns nothing for any word","queue":"bug"}
{"id":"T09","label":"Old invoices","text":"Where can I download last year's invoices","queue":"billing"}
{"id":"T10","label":"Bad tracking","text":"My tracking number says it does not exist","queue":"shipping"}
`;
  function readTickets(file) {
    let rows = file.trimEnd();
    return rows ? rows.split(`
`).map((line) => JSON.parse(line)) : [];
  }
  function writeTickets(tickets) {
    return tickets.map((ticket) => JSON.stringify(ticket)).join(`
`) + `
`;
  }
  var TICKETS = readTickets(TICKET_FILE), ROUTER_QUEUE = TICKETS.map(
    (ticket) => ticket.text.startsWith("Where can I download") ? "login" : ticket.queue
  ), caseFingerprint = (text) => sha256Hex(text);
  function answerFile(state10 = "in-order") {
    let rows = TICKETS.map((ticket, i) => ({ ticketId: ticket.id, key: caseFingerprint(ticket.text), queue: ROUTER_QUEUE[i] }));
    return state10 === "resorted" ? [...rows].sort((a, b) => a.key < b.key ? -1 : 1) : state10 === "missing-one" ? rows.filter((_, i) => i !== 3) : rows;
  }
  function uniqueIndex(rows, keyOf) {
    let byKey = /* @__PURE__ */ new Map();
    for (let row of rows) {
      let key = keyOf(row);
      byKey.set(key, byKey.has(key) ? null : row);
    }
    return byKey;
  }
  function grade(tickets, answers, joinBy) {
    let byId2 = uniqueIndex(answers, (row) => row.ticketId), byHash = uniqueIndex(answers.filter((row) => !row.ticketId), (row) => row.key), cases = tickets.map((ticket, i) => ({ ticket, key: caseFingerprint(ticket.text), number: i + 1 })), identity = uniqueIndex(cases, (row) => row.ticket.id), textIdentity = uniqueIndex(cases, (row) => row.key), rows = cases.map(({ ticket, key, number: number2 }) => {
      let answer2, issue;
      if (joinBy === "row" ? answer2 = answers[number2 - 1] : ticket.id && !identity.get(ticket.id) ? issue = "DUPLICATE ID" : ticket.id && byId2.has(ticket.id) ? (answer2 = byId2.get(ticket.id), answer2 ? answer2.key !== key && (issue = "CHANGED TEXT") : issue = "DUPLICATE ID") : byHash.has(key) && (answer2 = byHash.get(key), (!answer2 || !textIdentity.get(key)) && (issue = "AMBIGUOUS TEXT")), issue || !answer2) return { number: number2, ticket, status: issue || "MISSING", answerOfTicket: null };
      let paired = answer2.ticketId ? identity.get(answer2.ticketId) : textIdentity.get(answer2.key);
      return {
        number: number2,
        ticket,
        answered: answer2.queue,
        status: answer2.queue === ticket.queue ? "correct" : "wrong",
        answerOfTicket: paired?.number ?? null
      };
    }), correct = rows.filter((r) => r.status === "correct").length, missing = rows.filter((r) => r.status === "MISSING").length, graded = rows.filter((r) => r.answered !== void 0).length;
    return {
      rows,
      total: tickets.length,
      graded,
      correct,
      missing,
      invalid: tickets.length - graded - missing,
      wrongPairs: rows.filter((r) => r.answered !== void 0 && r.answerOfTicket !== r.number).length,
      reportedPct: Math.round(correct * 100 / Math.max(1, joinBy === "row" ? graded : tickets.length))
    };
  }
  var SETTINGS = ["cutoff=0.85", "model=tree-v2", "held_out_share=0.20"];
  function runRecord(file, settings) {
    let payload = Array.isArray(file) ? writeTickets(file) : file, caseLines = readTickets(payload).map((t) => JSON.stringify([t.id, caseFingerprint(t.text), t.queue])).sort();
    return {
      file: sha256Hex(payload),
      cases: sha256Hex(caseLines.join(`
`)),
      settings: sha256Hex([...settings].sort().join(`
`))
    };
  }
  var RUN_CHANGES = [
    { value: "nothing", label: "Nothing" },
    { value: "row-order", label: "Row order" },
    { value: "one-label", label: "One expected answer" },
    { value: "one-setting", label: "One setting" }
  ];
  function compareRuns(change) {
    let file = TICKET_FILE, settings = SETTINGS;
    change === "row-order" && (file = writeTickets(shuffled(TICKETS, 7))), change === "one-label" && (file = writeTickets(TICKETS.map((t, i) => i === 4 ? { ...t, queue: "login" } : t))), change === "one-setting" && (settings = SETTINGS.map((line) => line === "cutoff=0.85" ? "cutoff=0.80" : line));
    let first = runRecord(TICKET_FILE, SETTINGS), second = runRecord(file, settings), same = {
      file: first.file === second.file,
      cases: first.cases === second.cases,
      settings: first.settings === second.settings
    }, kind = "is-pass", lead = "Same test, same settings.", text = "All three fingerprints match, so the two scores can be compared directly.";
    return same.cases ? same.settings ? same.file || (kind = "is-pass", lead = "Same test in a different order.", text = "The file fingerprint changed because rows moved. The cases fingerprint did not, so every case and expected answer is unchanged and the scores can be compared.") : (kind = "is-warn", lead = "Same test, different settings.", text = "Only the settings fingerprint changed. A score difference comes from that setting or from chance, and the record names which run used which.") : (kind = "is-fail", lead = "Different test.", text = "The cases fingerprint changed, so at least one case or expected answer is not the same. A score difference between these runs says nothing about the system."), { first, second, same, kind, lead, text };
  }

  // labs/fingerprint-bench.js
  var STEP_ONE = { typedId: "customer-203", share: "0.2", rule: "hash", shuffles: 0, added: !1 }, state5 = {
    ...STEP_ONE,
    answers: "in-order",
    joinBy: "row",
    change: "nothing"
  }, short = (hex) => `${hex.slice(0, 8)}…`;
  function splitWith(ids) {
    return state5.rule === "hash" ? hashSplit(ids, Number(state5.share)) : positionSplit(ids, 5);
  }
  function currentIds() {
    let ids = state5.shuffles ? shuffled(SAMPLE_CUSTOMERS, state5.shuffles) : SAMPLE_CUSTOMERS;
    return state5.added ? [...ids, ...NEW_CUSTOMERS] : ids;
  }
  function explainPosition(id) {
    let index = currentIds().indexOf(id);
    if (index < 0) return '<p class="live-guard-sub">This ID is not in the table. Under this rule the side comes from the row, not the ID.</p>';
    let row = splitWith(currentIds())[index];
    return table(
      ["Step", "Value"],
      [
        ["Row in this order", String(index + 1)],
        ["Side with every 5th row held out", row.side === "held out" ? "Held out" : "Training"]
      ]
    );
  }
  function explainHtml() {
    let id = state5.typedId.trim();
    if (!id) return '<p class="live-guard-sub">Type an ID to see its hash.</p>';
    if (state5.rule === "position") return explainPosition(id);
    let x = explainSlot(id), sharePct = Math.round(Number(state5.share) * 100), heldOut = x.slot < Number(state5.share);
    return table(
      ["Step", "Value"],
      [
        ["SHA-256 of the ID starts", { html: `<code>${esc(x.firstEightHex)}</code>` }],
        ["Those four bytes as a number", x.firstFourBytes.toLocaleString("en-US")],
        ["Slot: that number ÷ 4,294,967,296", slotText(x.slot)],
        [`Side with ${sharePct}% held out`, heldOut ? `Held out (below ${Number(state5.share).toFixed(2)})` : `Training (not below ${Number(state5.share).toFixed(2)})`]
      ]
    );
  }
  function stepOne2() {
    let firstOrder = SAMPLE_CUSTOMERS, before = splitWith(firstOrder), ids = currentIds(), now = splitWith(ids), moved = sidesChanged(before, now), heldOut = now.filter((row) => row.side === "held out").length, touched = state5.shuffles > 0 || state5.added, banner2 = verdict("is-pass", "First split.", "Shuffle the rows or add customers, then see who changed sides.");
    return touched && moved === 0 && (banner2 = verdict(
      "is-pass",
      "Nobody changed sides.",
      state5.rule === "hash" ? "A customer's side comes from its own ID and nothing else, so row order and new customers cannot move anyone." : "This order happened to keep everyone in place. Shuffle again."
    )), touched && moved > 0 && (banner2 = verdict(
      "is-fail",
      state5.added ? `${moved} of the first ${firstOrder.length} customers changed sides.` : `${moved} of ${firstOrder.length} customers changed sides.`,
      "A model trained before the change has already seen customers that are now in the test. Its score on them shows what it remembers."
    )), `
    ${stepHeading("Step 1 · Which side of the split does a customer land on?")}
    ${note(
      state5.rule === "hash" ? "Every ticket from one customer must sit on one side of the split (Chapter 3). The side comes from the hash of the customer ID. Type any ID." : "Every ticket from one customer must sit on one side of the split (Chapter 3). With every 5th row held out, the side comes from where the row sits, not from the ID. Type any ID."
    )}
    <label class="control-label" for="fp-id">Customer ID</label>
    <input type="text" id="fp-id" class="lab-text-input" value="${esc(state5.typedId)}" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div id="fp-explain">${explainHtml()}</div>
    ${controls(
      state5.rule === "hash" ? choiceBox("Share of customers held out for testing", "share", state5.share, [
        { value: "0.1", label: "10%" },
        { value: "0.2", label: "20%" },
        { value: "0.3", label: "30%" }
      ]) : "",
      choiceBox("Split rule", "rule", state5.rule, [
        { value: "hash", label: "Hash of the ID" },
        { value: "position", label: "Every 5th row" }
      ])
    )}
    <div class="btn-row">
      <button type="button" class="btn btn-compact" id="fp-shuffle">Shuffle the rows</button>
      <button type="button" class="btn btn-compact" id="fp-add" ${state5.added ? "disabled" : ""}>Add 4 new customers</button>
      <button type="button" class="btn btn-compact" id="fp-reset">Reset</button>
    </div>
    ${kpis([
      { label: "Held out", value: `${heldOut} of ${ids.length}` },
      // Only the first customers are compared. Once more are added, the tile says so, as the banner does.
      { label: state5.added ? `Changed sides, first ${firstOrder.length}` : "Changed sides", value: `${moved} of ${firstOrder.length}`, kind: moved ? "is-fail" : "is-pass" }
    ])}
    ${table(
      ["Row", "Customer", "Slot", "Side"],
      now.map((row, i) => [String(i + 1), row.id, row.slot === null ? "not used" : slotText(row.slot), row.side])
    )}
    ${banner2}
  `;
  }
  function stepTwo2() {
    let repeated = state5.answers === "same-text", tickets = repeated ? [TICKETS[0], { ...TICKETS[0], id: "T11" }] : TICKETS, answers = repeated ? answerFile().slice(0, 1) : answerFile(state5.answers), result = grade(tickets, answers, state5.joinBy), against = (row) => row.answered === void 0 ? row.status === "MISSING" ? "no answer row" : "cannot verify" : row.answerOfTicket === row.number ? "its own answer" : `ticket ${row.answerOfTicket}'s answer`, scoreIsTrue = result.wrongPairs === 0 && result.missing === 0 && result.invalid === 0, banner2 = verdict("is-pass", "The reported score is the true score.", "Every ticket was graded against its own answer.");
    return result.wrongPairs > 0 ? banner2 = verdict(
      "is-fail",
      `The grader reports ${result.reportedPct}%, and nothing crashed.`,
      `${result.wrongPairs} of ${result.graded} graded tickets were compared with another ticket's answer. The router's true score is still 90%.`
    ) : result.invalid > 0 ? banner2 = verdict("is-fail", "An answer cannot be verified.", "Check the ticket ID and the revision of its text before using this score.") : state5.joinBy === "row" && result.missing > 0 ? banner2 = verdict("is-warn", "A required ticket disappeared from the score.", "The row grader divided by the returned answers. Compare that with the number of required tickets.") : result.missing > 0 && (banner2 = verdict(
      "is-warn",
      `${result.missing} ticket has no answer, and the grader says so.`,
      `It counts as not correct, so the score is ${result.correct} of ${result.total}. The grader matched the other ${result.graded} by ticket ID.`
    )), `
    ${stepHeading("Step 2 · Grade by row number or by ticket ID?")}
    ${note(repeated ? "Tickets T01 and T11 say exactly the same thing. Only T01 received a reply. The support desk still needs an answer for T11." : "This router sends nine of ten test tickets to the right queue. Each answer carries a ticket ID and a fingerprint of the text the router saw.")}
    ${controls(
      choiceBox("The answer file arrives", "answers", state5.answers, [
        { value: "in-order", label: "In the same order" },
        { value: "resorted", label: "Re-sorted" },
        { value: "missing-one", label: "With one row missing" },
        { value: "same-text", label: "Same message, two tickets, one answer" }
      ]),
      choiceBox("Match answers to tickets by", "joinBy", state5.joinBy, [
        { value: "row", label: "Row number" },
        { value: "id", label: "Ticket ID + text check" }
      ])
    )}
    ${kpis([
      { label: "Score reported", value: `${result.reportedPct}%`, kind: scoreIsTrue ? "is-pass" : result.wrongPairs ? "is-fail" : "is-warn" },
      { label: "Graded against the wrong ticket", value: String(result.wrongPairs), kind: result.wrongPairs ? "is-fail" : "is-pass" },
      { label: "Missing", value: String(result.missing), kind: result.missing ? "is-warn" : "" }
    ])}
    ${table(
      ["Ticket", "Right queue", "Graded against", "Result"],
      result.rows.map((row) => [`${row.ticket.id} · ${row.ticket.label}`, row.ticket.queue, against(row), row.answered === void 0 ? row.status : `${row.answered}: ${row.status}`])
    )}
    ${banner2}
  `;
  }
  function stepThree() {
    let run2 = compareRuns(state5.change), mark3 = (same) => same ? "same" : "changed", both = (first, second) => ({ html: `Run 1 <code>${esc(short(first))}</code><br>Run 2 <code>${esc(short(second))}</code>` });
    return `
    ${stepHeading("Step 3 · Can these two runs be compared?")}
    ${note("A run record stores three fingerprints: the test file as stored, the cases with row order ignored, and the settings. Change one thing before the second run.")}
    ${controls(choiceBox("Changed between run 1 and run 2", "change", state5.change, RUN_CHANGES))}
    ${table(
      ["Fingerprint of", "Run 1 and run 2", "Same or changed"],
      [
        ["The test file as stored", both(run2.first.file, run2.second.file), mark3(run2.same.file)],
        ["The cases, row order ignored", both(run2.first.cases, run2.second.cases), mark3(run2.same.cases)],
        ["The settings", both(run2.first.settings, run2.second.settings), mark3(run2.same.settings)]
      ]
    )}
    ${verdict(run2.kind, run2.lead, run2.text)}
  `;
  }
  function renderFingerprintLab(mount) {
    let refocus = keepFocus(mount, "#fp-reset");
    mount.innerHTML = `
    ${labHeader("Three uses of a fingerprint", "SHA-256 computed in this page")}
    ${note("A fingerprint is a 64-character code computed from content with SHA-256. Equal text always gives the same code, even when two customers sent it. The three steps below use it three ways.")}
    ${stepOne2()}
    ${stepTwo2()}
    ${stepThree()}
  `, wireChoices(mount, (name, value) => {
      state5[name] = value, renderFingerprintLab(mount);
    });
    let idInput = mount.querySelector("#fp-id");
    idInput?.addEventListener("input", () => {
      state5.typedId = idInput.value, mount.querySelector("#fp-explain").innerHTML = explainHtml();
    }), mount.querySelector("#fp-shuffle")?.addEventListener("click", () => {
      state5.shuffles += 1, renderFingerprintLab(mount);
    }), mount.querySelector("#fp-add")?.addEventListener("click", () => {
      state5.added = !0, renderFingerprintLab(mount);
    }), mount.querySelector("#fp-reset")?.addEventListener("click", () => {
      Object.assign(state5, STEP_ONE), renderFingerprintLab(mount);
    }), refocus();
  }

  // engines/twin-stream.js
  var EQUIVALENT = [["billing", "payments"]];
  var TICKETS2 = [
    { id: 1, day: 1, customer: "C-11", text: "Please send a copy of my invoice for March", expertA: "billing", expertB: "billing" },
    { id: 2, day: 1, customer: "C-12", text: "The verification code you text me never arrives", expertA: "login", expertB: "login" },
    { id: 3, day: 2, customer: "C-13", text: "My parcel has been stuck in transit for nine days", expertA: "shipping", expertB: "shipping" },
    { id: 4, day: 2, customer: "C-14", text: "I was charged twice for the same invoice", expertA: "billing", expertB: "payments" },
    { id: 5, day: 3, customer: "C-15", text: "The app crashes when I open the camera", expertA: "bug", expertB: "bug" },
    { id: 6, day: 3, customer: "C-16", text: "How do I change my password", expertA: "login", expertB: "login" },
    { id: 7, day: 4, customer: "C-17", text: "My account got locked after the update and I cannot get in", expertA: "login", expertB: "login" },
    { id: 8, day: 4, customer: "C-18", text: "Can I move my plan from monthly to yearly", expertA: "billing", expertB: "payments" },
    { id: 9, day: 5, customer: "C-12", text: "The verification code you text me still never arrives", expertA: "login", expertB: "login" },
    { id: 10, day: 5, customer: "C-19", text: "Your card refund has not reached my bank yet", expertA: "payments", expertB: "payments" },
    { id: 11, day: 6, customer: "C-20", text: "Where is my delivery, the tracking page shows nothing", expertA: "shipping", expertB: "shipping" },
    { id: 12, day: 6, customer: "C-21", text: "Search shows a blank page for every word", expertA: "bug", expertB: "bug" },
    { id: 13, day: 7, customer: "C-22", text: "I want to cancel my subscription before it renews", expertA: "billing", expertB: "billing" },
    { id: 14, day: 7, customer: "C-14", text: "I was charged twice for the same invoice again", expertA: "billing", expertB: "billing" },
    { id: 15, day: 8, customer: "C-13", text: "My parcel has been stuck in transit for ten days now", expertA: "shipping", expertB: "shipping" },
    { id: 16, day: 8, customer: "C-23", text: "The app shows an error when I try to pay", expertA: "bug", expertB: "payments" },
    { id: 17, day: 9, customer: "C-17", text: "My account got locked after the update and I still cannot get in", expertA: "login", expertB: "login" },
    { id: 18, day: 9, customer: "C-24", text: "I need a receipt with my company name on it", expertA: "billing", expertB: "payments" },
    { id: 19, day: 10, customer: "C-20", text: "Where is my delivery, the tracking page still shows nothing", expertA: "shipping", expertB: "shipping" },
    { id: 20, day: 10, customer: "C-25", text: "I forgot which email I used to sign up", expertA: "login", expertB: "login" },
    { id: 21, day: 11, customer: "C-22", text: "I want to cancel my subscription before it renews next week", expertA: "billing", expertB: "billing" },
    { id: 22, day: 11, customer: "C-26", text: "The export button does nothing on the reports page", expertA: "bug", expertB: "bug" },
    { id: 23, day: 12, customer: "C-27", text: "Please update the card I pay with", expertA: "payments", expertB: "billing" },
    { id: 24, day: 12, customer: "C-28", text: "My order says delivered but no box came", expertA: "shipping", expertB: "shipping" }
  ];
  var ROUTER_WORDS = {
    refund: "payments",
    card: "payments",
    charged: "payments",
    receipt: "payments",
    invoice: "billing",
    plan: "billing",
    password: "login",
    sign: "login",
    parcel: "shipping",
    delivery: "shipping",
    delivered: "shipping",
    crashes: "bug"
  }, ROUTER_DEFAULT = "bug", words = (text) => text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
  function route(text) {
    let hit = words(text).find((word) => word in ROUTER_WORDS);
    return hit ? ROUTER_WORDS[hit] : ROUTER_DEFAULT;
  }
  function similarity(a, b) {
    let left = new Set(words(a)), right = new Set(words(b)), shared = [...left].filter((word) => right.has(word)).length, all = (/* @__PURE__ */ new Set([...left, ...right])).size;
    return all ? shared / all : 0;
  }
  function twinPairs(tickets = TICKETS2) {
    let pairs = [];
    for (let i = 0; i < tickets.length; i++)
      for (let j = i + 1; j < tickets.length; j++) {
        let score2 = similarity(tickets[i].text, tickets[j].text);
        score2 >= 0.6 && pairs.push({ first: i, second: j, score: score2 });
      }
    return pairs;
  }
  function twinOf(index, mode) {
    if (mode === "off") return -1;
    let best = -1, bestScore = 0.6;
    return TICKETS2.forEach((ticket, other) => {
      if (!(mode === "file" ? other !== index : other < index)) return;
      let score2 = similarity(TICKETS2[index].text, ticket.text);
      score2 >= bestScore && (best === -1 || score2 > bestScore) && (best = other, bestScore = score2);
    }), best;
  }
  function answer(index, mode) {
    let twin = twinOf(index, mode);
    return twin === -1 ? { queue: route(TICKETS2[index].text), source: "router", twin } : { queue: TICKETS2[twin].expertA, source: twin < index ? "memory-past" : "memory-future", twin };
  }
  function areTwinOptions(a, b) {
    return a !== b && EQUIVALENT.some((group) => group.includes(a) && group.includes(b));
  }
  function isRight(queue, expected, scoring) {
    return queue === expected ? !0 : scoring === "equivalent" && areTwinOptions(queue, expected);
  }
  var isUnseen = (index) => twinOf(index, "past") === -1;
  function results(mode, scoring) {
    return TICKETS2.map((ticket, index) => {
      let given = answer(index, mode);
      return { index, ticket, ...given, right: isRight(given.queue, ticket.expertA, scoring), unseen: isUnseen(index) };
    });
  }
  var pct2 = (count, total2) => total2 ? Math.round(count / total2 * 100) : 0;
  function scoreboard(mode, scoring) {
    let rows = results(mode, scoring), unseenRows = rows.filter((row) => row.unseen), streamRight = rows.filter((row) => row.right).length, unseenRight = unseenRows.filter((row) => row.right).length;
    return {
      rows,
      total: rows.length,
      streamRight,
      streamPct: pct2(streamRight, rows.length),
      unseenTotal: unseenRows.length,
      unseenRight,
      unseenPct: pct2(unseenRight, unseenRows.length),
      reused: rows.filter((row) => row.source !== "router").length,
      reusedFromLater: rows.filter((row) => row.source === "memory-future").length
    };
  }
  function flipped(mode) {
    let exact = results(mode, "exact"), equivalent = results(mode, "equivalent");
    return exact.filter((row, i) => !row.right && equivalent[i].right);
  }
  function expertAgreement(scoring) {
    let agree = TICKETS2.filter((ticket) => isRight(ticket.expertB, ticket.expertA, scoring)).length;
    return { agree, total: TICKETS2.length, pct: pct2(agree, TICKETS2.length) };
  }

  // labs/twin-stream.js
  var state6 = {
    mode: "past",
    scoring: "exact"
  }, MODES = [
    { value: "off", label: "Nothing (off)" },
    { value: "past", label: "Earlier tickets only" },
    { value: "file", label: "The whole file" }
  ], SCORINGS = [
    { value: "exact", label: "Exact match only" },
    { value: "equivalent", label: "Either twin option" }
  ], pctText = (count, total2) => `${Math.round(count / total2 * 100)}%`, number = (index) => `#${TICKETS2[index].id}`, BOX = 12, HEIGHT = 16, STEP = 13.5, TOP = 46, centre = (index) => index * STEP + BOX / 2 + 1;
  function boxKind(row) {
    return row.source === "memory-future" ? "is-flag" : row.right ? "is-good" : "is-over";
  }
  var MARKS2 = { "is-over": "×", "is-flag": "•" };
  function mark2(kind, x, y, width, height) {
    let glyph = MARKS2[kind];
    return glyph ? `<text x="${x + width / 2}" y="${y + height / 2 + 4}" text-anchor="middle" class="lab-svg-text">${glyph}</text>` : "";
  }
  function arc(row) {
    let from = centre(row.twin), to = centre(row.index), lift = Math.min(28, Math.abs(to - from) * 0.35), backwards = row.source === "memory-future", edge = backwards ? TOP + HEIGHT + 1 : TOP - 1, bend = backwards ? edge + lift : edge - lift, title = `Ticket ${number(row.index)} (day ${row.ticket.day}) copies ${number(row.twin)} (day ${TICKETS2[row.twin].day})`;
    return `<path d="M ${from} ${edge} Q ${(from + to) / 2} ${bend} ${to} ${edge}" class="lab-line" fill="none" marker-end="url(#ts-copy-arrow)"><title>${esc(title)}</title></path>`;
  }
  function legendItem(x, kind, text) {
    return `<rect x="${x}" y="92" width="10" height="10" class="lab-seg ${kind}"></rect>${mark2(kind, x, 92, 10, 10)}<text x="${x + 14}" y="101" class="lab-svg-text is-soft">${esc(text)}</text>`;
  }
  function strip(board) {
    let boxes = board.rows.map((row) => {
      let x = row.index * STEP + 1, kind = boxKind(row);
      return `<rect x="${x}" y="${TOP}" width="${BOX}" height="${HEIGHT}" class="lab-seg ${kind}"></rect>${mark2(kind, x, TOP, BOX, HEIGHT)}`;
    }).join(""), arcs = board.rows.filter((row) => row.source !== "router").map(arc).join(""), last = board.rows.length - 1;
    return `<svg class="lab-svg" viewBox="0 0 330 110" role="img" aria-label="Tickets in arrival order. A cross marks a wrong answer. A dot marks an answer copied from a later ticket.">
    <defs>
      <marker id="ts-copy-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
        <path d="M 0 0 L 8 4 L 0 8 Z" fill="var(--ink-secondary)"></path>
      </marker>
    </defs>
    ${arcs}${boxes}
    <text x="1" y="11" class="lab-svg-text is-soft">${esc(number(0))}</text>
    ${[3, 13].map((index) => `<text x="${centre(index)}" y="11" text-anchor="middle" class="lab-svg-text is-soft">${esc(number(index))}</text>`).join("")}
    <text x="${centre(last) + 6}" y="11" text-anchor="end" class="lab-svg-text is-soft">${esc(number(last))}</text>
    ${legendItem(1, "is-good", "right")}
    ${legendItem(56, "is-over", "wrong")}
    ${legendItem(114, "is-flag", "copied from a later ticket")}
  </svg>`;
  }
  function cellFor(row) {
    let result = row.right ? "right" : "wrong";
    return row.source === "router" ? `router: ${result}` : `from ${number(row.twin)}: ${result}`;
  }
  function pairRows(board) {
    return twinPairs().map((pair) => [
      `${number(pair.first)} and ${number(pair.second)}`,
      `${Math.round(pair.score * 100)}%`,
      cellFor(board.rows[pair.first]),
      cellFor(board.rows[pair.second])
    ]);
  }
  function modeVerdict(board) {
    return state6.mode === "file" ? verdict("is-fail", "This score is not real.", `${board.reusedFromLater} of the ${board.reused} reused answers were copied from later tickets. A live memory never holds a later ticket.`) : state6.mode === "off" ? verdict("is-warn", "The memory is off.", "Every ticket goes to the router, including repeats it already got wrong.") : verdict("is-pass", "Every reused answer came from the past.", `${board.reused} answers were reused, each from an earlier ticket that an expert had already answered.`);
  }
  function stepOne3(board) {
    return `
    ${stepHeading("Step 1 · What may the memory hold?")}
    ${note("The whole file includes tickets that have not arrived yet. A test can load it by mistake. A live system cannot.")}
    ${controls(choiceBox("The memory holds", "mode", state6.mode, MODES))}
    ${note("Tickets arrive from left to right. Follow each arrow from the original answer to the ticket that copied it. Which copies would be impossible at the time?")}
    ${strip(board)}
    ${kpis([
      { label: `Score on all ${board.total}`, value: pctText(board.streamRight, board.total) },
      { label: "Answers reused", value: `${board.reused} of ${board.total}` },
      { label: "Reused from a later ticket", value: String(board.reusedFromLater), kind: board.reusedFromLater ? "is-fail" : "is-pass" }
    ])}
    ${note("Same words: the share of words two tickets have in common.")}
    ${table(["Twin pair", "Same words", "First ticket", "Second ticket"], pairRows(board))}
    ${modeVerdict(board)}
  `;
  }
  function unseenLine(board, baseline) {
    return board.unseenPct === baseline.unseenPct ? "A memory that holds only earlier tickets cannot move the unseen score." : `The unseen score moved from ${baseline.unseenPct}% to ${board.unseenPct}%. Only answers copied from later tickets can do that.`;
  }
  function stepTwo3(board) {
    let baseline = scoreboard("off", state6.scoring);
    return `
    ${stepHeading("Step 2 · Two scores")}
    ${note(`All tickets: every ticket, with the memory's help, as customers experience it. Unseen only: the ${board.unseenTotal} tickets with no earlier twin case, which the router has to answer itself.`)}
    ${bars(
      [
        { label: "All tickets", value: board.streamPct, kind: "is-pick", valueText: `${board.streamPct}%` },
        { label: "Unseen only", value: board.unseenPct, kind: "is-pick", valueText: `${board.unseenPct}%` },
        { label: "Unseen, memory off", value: baseline.unseenPct, kind: "is-base", valueText: `${baseline.unseenPct}%` }
      ],
      { max: 100, ariaLabel: "Scores on all tickets and on unseen tickets" }
    )}
    ${note(unseenLine(board, baseline))}
  `;
  }
  function agreementVerdict(board, flips, expert) {
    let ours = `${board.streamPct}%`;
    if (board.reusedFromLater > 0) {
      let row = board.rows.find((ticket) => ticket.source === "memory-future"), later = TICKETS2[row.twin];
      return verdict("is-fail", "Answers from the future.", `Ticket ${row.ticket.id} arrived on day ${row.ticket.day} and borrowed ticket ${later.id}’s answer from day ${later.day}. That dated answer shows where the extra points came from. Re-run with only earlier tickets.`);
    }
    return state6.scoring === "exact" && flips > 0 ? verdict("is-warn", "Exact match marks right answers wrong.", `${flips} answers picked the other of two twin options. The second expert loses points the same way and scores ${expert.pct}%.`) : verdict("is-pass", `Two experts agree on ${expert.pct}%.`, `The system agrees with the first expert on ${ours}. Read the tickets where their decisions differ to see which queues would actually help those customers.`);
  }
  function stepThree2(board) {
    let flips = flipped(state6.mode).length, expert = expertAgreement(state6.scoring);
    return `
    ${stepHeading("Step 3 · Compare a second expert")}
    ${note("Twin options are two answers that are both right. Here billing and payments are one team, so either queue is correct. The choice below changes every score above.")}
    ${note("Two experts routed the same requests independently. See how often they agree when the grader allows either equivalent queue. To investigate a high system score, check which earlier answer the memory actually used.")}
    ${controls(choiceBox("Count as right", "scoring", state6.scoring, SCORINGS))}
    ${kpis([
      { label: `Score on all ${board.total}`, value: pctText(board.streamRight, board.total) },
      { label: state6.scoring === "exact" ? "Twin options marked wrong" : "Flipped to right", value: String(flips), kind: state6.scoring === "exact" && flips ? "is-warn" : "" },
      { label: "A second expert scores", value: `${expert.pct}%` }
    ])}
    ${agreementVerdict(board, flips, expert)}
    ${note("Two routers both score 97%. One looks up a refund decision from the following day. The other applies the refund policy in force that morning. What evidence would make you reject either score?")}
    <details><summary>Check the two decisions</summary>
      ${note("The first router used an answer that had not arrived. For the second, check the policy version, its inputs and the disputed decisions. The shared score alone cannot tell you whether it had future information.")}</details>
  `;
  }
  function renderTwinStreamLab(mount) {
    let refocus = keepFocus(mount), board = scoreboard(state6.mode, state6.scoring);
    mount.innerHTML = `
    ${labHeader("A memory in front of a ticket router", "Simulated tickets")}
    ${note(`A support desk gets ${TICKETS2.length} tickets over 12 days. The router here is a simple one: it reads each ticket and picks a queue by looking for keywords.`)}
    ${note("In front of the router sits a memory. It stores each ticket with the answer an expert gave. When a new ticket is nearly the same as a stored one, the memory reuses that answer and the router is not asked. Two tickets that are nearly the same are twin cases.")}
    ${stepOne3(board)}
    ${stepTwo3(board)}
    ${stepThree2(board)}
  `, wireChoices(mount, (name, value) => {
      state6[name] = value, renderTwinStreamLab(mount);
    }), refocus();
  }

  // engines/champion-search.js
  var WORKLOADS = [
    { value: "four", label: "Four items", items: [6, 6, 4, 4] },
    { value: "mixed", label: "Mixed sizes", items: [4, 4, 3, 3, 6, 8, 3, 8, 3, 8, 4] },
    { value: "over-half", label: "Mostly large items", items: [6, 4, 6, 6, 5, 5, 6, 2, 1, 7, 2, 6] }
  ], GENERATED_COUNTS = [0, 4, 16, 64];
  var BASE_SEED = 1201;
  function workloadItems(value) {
    return (WORKLOADS.find((w) => w.value === value) ?? WORKLOADS[0]).items;
  }
  function capacityLowerBound(items) {
    let total2 = items.reduce((sum, size) => sum + size, 0);
    return Math.ceil(total2 / 10);
  }
  function boxLoad(items, box) {
    return box.reduce((sum, position) => sum + items[position], 0);
  }
  var allPositions = (items) => items.map((_, position) => position);
  function nextFit(items, order = allPositions(items)) {
    let boxes = [], open = null;
    for (let position of order)
      (!open || boxLoad(items, open) + items[position] > 10) && (open = [], boxes.push(open)), open.push(position);
    return boxes;
  }
  function firstFit(items, order = allPositions(items), capacity = 10) {
    let boxes = [];
    for (let position of order) {
      let box = boxes.find((b) => boxLoad(items, b) + items[position] <= capacity);
      box ? box.push(position) : boxes.push([position]);
    }
    return boxes;
  }
  function firstFitLargestFirst(items) {
    let order = allPositions(items).sort((a, b) => items[b] - items[a] || a - b);
    return firstFit(items, order);
  }
  function checkPacking(items, boxes) {
    let seen = items.map(() => 0);
    for (let box of boxes)
      for (let position of box) seen[position] += 1;
    let twice = seen.findIndex((count) => count > 1);
    if (twice >= 0) return { ok: !1, rule: "twice", position: twice, size: items[twice] };
    let missing = seen.findIndex((count) => count === 0);
    if (missing >= 0) return { ok: !1, rule: "missing", position: missing, size: items[missing] };
    let overfull = boxes.filter((box) => boxLoad(items, box) > 10).length, over = boxes.findIndex((box) => boxLoad(items, box) > 10);
    return over >= 0 ? { ok: !1, rule: "overfull", box: over, load: boxLoad(items, boxes[over]), overfull } : { ok: !0 };
  }
  function mulberry323(seed) {
    let a = seed >>> 0;
    return function() {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rng) {
    let out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      let j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function largestPosition(items) {
    return items.reduce((best, size, position) => size > items[best] ? position : best, 0);
  }
  function generatedPacker(items, index) {
    let rng = mulberry323(BASE_SEED + index * 7919), order = shuffle(allPositions(items), rng), draw = rng(), defect = draw < 1 / 6 ? "drops-largest" : draw < 1 / 3 ? "holds-11" : "none", name = `Generated ${index}`;
    if (defect === "drops-largest") {
      let largest = largestPosition(items);
      return { name, defect, boxes: firstFit(items, order.filter((p) => p !== largest)) };
    }
    return { name, defect, boxes: firstFit(items, order, defect === "holds-11" ? 11 : 10) };
  }
  function candidate(items, name, boxes, generated) {
    return { name, boxes, count: boxes.length, check: checkPacking(items, boxes), generated };
  }
  function candidates(items, generatedCount) {
    let named = [
      candidate(items, "Next fit", nextFit(items), !1),
      candidate(items, "First fit", firstFit(items), !1),
      candidate(items, "First fit, largest first", firstFitLargestFirst(items), !1)
    ], generated = Array.from({ length: generatedCount }, (_, i) => {
      let packer = generatedPacker(items, i + 1);
      return { ...candidate(items, packer.name, packer.boxes, !0), defect: packer.defect };
    });
    return [...named, ...generated];
  }
  function fewestBoxes(list) {
    return list.reduce((best, c) => c.count < best.count ? c : best);
  }
  function pick(list, rule) {
    return fewestBoxes(rule === "rules-first" ? list.filter((c) => c.check.ok) : list);
  }
  function runLab(workload, generatedCount, rule) {
    let items = workloadItems(workload), list = candidates(items, generatedCount), champion = list[0], picked = pick(list, rule), generated = list.filter((c) => c.generated), legal = list.filter((c) => c.check.ok);
    return {
      items,
      list,
      champion,
      picked,
      capacityLowerBound: capacityLowerBound(items),
      bestLegalCount: Math.min(...legal.map((c) => c.count)),
      generated: {
        count: generated.length,
        legal: generated.filter((c) => c.check.ok).length,
        broken: generated.filter((c) => !c.check.ok).length,
        minBoxes: generated.length ? Math.min(...generated.map((c) => c.count)) : null,
        maxBoxes: generated.length ? Math.max(...generated.map((c) => c.count)) : null
      },
      verdict: verdictFor(champion, picked, capacityLowerBound(items))
    };
  }
  function brokenRuleText(check2) {
    if (check2.rule === "missing") return `It leaves out an item of size ${check2.size}.`;
    if (check2.rule === "twice") return `It packs an item of size ${check2.size} twice.`;
    let others = check2.overfull > 1 ? ` ${check2.overfull} boxes in all are over.` : "";
    return `Box ${check2.box + 1} holds ${check2.load}, over the limit of 10.${others}`;
  }
  function verdictFor(champion, picked, lowerBound) {
    if (!picked.check.ok) {
      let impossible = picked.count < lowerBound ? ` ${picked.count} is below the capacity lower bound of ${lowerBound}, so some rule had to break.` : "";
      return { kind: "is-fail", lead: "The pick breaks a rule.", text: `${picked.name} uses ${picked.count} boxes. ${brokenRuleText(picked.check)}${impossible} Check the rules before you compare boxes.` };
    }
    let stop = picked.count === lowerBound ? ` ${picked.count} boxes is the fewest possible, so more search cannot improve it.` : "";
    return picked !== champion ? {
      kind: "is-pass",
      lead: `New champion: ${picked.name}.`,
      text: `It obeys every rule and uses ${picked.count} boxes, against ${champion.count} for the old champion.${stop}`
    } : { kind: "is-pass", lead: "The champion stays.", text: `No challenger that obeys every rule uses fewer than ${champion.count} boxes.${stop}` };
  }

  // labs/champion-search.js
  var state7 = { workload: "four", generated: "0", rule: "fewest" }, VIEW_WIDTH = 330, LEFT = 24, TOP2 = 18, UNIT = 16, HEADROOM = 11, BASE = TOP2 + HEADROOM * UNIT, yAt = (units) => BASE - units * UNIT;
  function columnWidth(boxCount) {
    return Math.min(52, Math.floor((VIEW_WIDTH - LEFT) / Math.max(1, boxCount)) - 6);
  }
  function boxColumn(items, box, index, width) {
    let x = LEFT + index * (width + 6) + 3, mid = x + width / 2, load = boxLoad(items, box), filled = 0, segments = [], labels = [];
    for (let position of box) {
      let size = items[position];
      segments.push(`<rect x="${x}" y="${yAt(filled + size)}" width="${width}" height="${size * UNIT}" class="lab-seg"></rect>`);
      let top = Math.min(filled + size, Math.max(filled + 1, 10));
      labels.push(`<text x="${mid}" y="${yAt((filled + top) / 2) + 4}" text-anchor="middle" class="lab-svg-text">${size}</text>`), filled += size;
    }
    load > 10 && segments.push(`<rect x="${x}" y="${yAt(load)}" width="${width}" height="${(load - 10) * UNIT}" class="lab-seg is-over"></rect>`);
    let loadText = load > 10 ? `<text x="${mid}" y="${yAt(load) - 4}" text-anchor="middle" class="lab-svg-text">${load}</text>` : "", boxNumber = `<text x="${mid}" y="${BASE + 14}" text-anchor="middle" class="lab-svg-text is-soft">${index + 1}</text>`;
    return { shapes: segments.join(""), labels: labels.join("") + loadText + boxNumber };
  }
  function leftOut(items, boxes) {
    let packed = new Set(boxes.flat());
    return items.filter((_, position) => !packed.has(position));
  }
  function drawing(items, picked) {
    let width = columnWidth(picked.boxes.length), columns = picked.boxes.map((box, i) => boxColumn(items, box, i, width)), lineEnd = LEFT + picked.boxes.length * (width + 6), loads = picked.boxes.map((box) => boxLoad(items, box)).join(", "), svg = `<svg class="lab-svg" id="cs-drawing" viewBox="0 0 ${VIEW_WIDTH} ${BASE + 20}" role="img" aria-label="${esc(`${picked.name}: ${picked.boxes.length} boxes holding ${loads}`)}">
    ${columns.map((c) => c.shapes).join("")}
    <line x1="${LEFT}" y1="${yAt(10)}" x2="${lineEnd}" y2="${yAt(10)}" class="lab-line"></line>
    ${columns.map((c) => c.labels).join("")}
    <text x="0" y="${yAt(10) + 4}" class="lab-svg-text is-soft">10</text>
    <text x="0" y="${BASE + 14}" class="lab-svg-text is-soft">Box</text>
  </svg>`, missing = leftOut(items, picked.boxes), missingLine = missing.length ? note(`Left out: ${missing.map((size) => `an item of size ${size}`).join(", ")}.`) : "";
    return svg + missingLine;
  }
  function obeysText(check2) {
    return check2.ok ? "Yes" : check2.rule === "missing" ? "No: item left out" : check2.rule === "twice" ? "No: item twice" : "No: box over 10";
  }
  function packerRow(c, run2, label = c.name) {
    return [label, String(c.count), obeysText(c.check), c === run2.picked ? "Yes" : ""];
  }
  function resultsTable(run2) {
    let [champion, firstFit2, largestFirst] = run2.list, rows = [packerRow(champion, run2, "Next fit (champion)"), packerRow(firstFit2, run2), packerRow(largestFirst, run2)], g = run2.generated;
    if (g.count) {
      let range = g.minBoxes === g.maxBoxes ? String(g.minBoxes) : `${g.minBoxes} to ${g.maxBoxes}`;
      rows.push([`${g.count} generated`, range, `${g.legal} legal, ${g.broken} ${g.broken === 1 ? "breaks" : "break"} a rule`, ""]);
    }
    return run2.picked.generated && rows.push(packerRow(run2.picked, run2)), table(["Packer", "Boxes", "Obeys the rules?", "Picked"], rows);
  }
  function renderChampionSearchLab(mount) {
    let refocus = keepFocus(mount), run2 = runLab(state7.workload, Number(state7.generated), state7.rule), pickKind = run2.picked.check.ok ? "is-pass" : "is-fail";
    mount.innerHTML = `
    ${labHeader("Champion and challengers", "Every packing computed in this page")}
    ${note("A packing service puts items into boxes that hold 10 units. Each item goes in exactly once, no box holds more than 10, and fewer boxes is better.")}
    ${note("A packer is a program that decides which item goes in which box. The champion is the packer in use today. It is called next fit: it fills one box, and opens a new one when the next item does not fit.")}
    ${note("Challengers are other packers that might use fewer boxes. Two are standard methods, described under the table: first fit, and first fit with the largest items first. The rest are generated: simulated packers that try the items in a shuffled order. About one in three of those has a planted defect: it leaves out the largest item, or it lets a box hold 11.")}
    ${controls(
      choiceBox("Workload", "workload", state7.workload, WORKLOADS.map((w) => ({ value: w.value, label: w.label }))),
      choiceBox("Generated packers", "generated", state7.generated, GENERATED_COUNTS.map((n) => ({ value: String(n), label: String(n) }))),
      choiceBox("Picking rule", "rule", state7.rule, [
        { value: "fewest", label: "Fewest boxes" },
        { value: "rules-first", label: "Rules first" }
      ])
    )}
    ${note("Fewest boxes picks on the box count alone. Rules first drops every packing that breaks a rule, then picks the fewest boxes.")}
    ${note(`Item sizes: ${run2.items.join(", ")}.`)}
    ${kpis([
      { label: "Champion's boxes", value: String(run2.champion.count) },
      { label: "The pick's boxes", value: String(run2.picked.count), kind: pickKind },
      { label: "Capacity lower bound", value: String(run2.capacityLowerBound) }
    ])}
    ${note("Divide the total size by 10 and round up. A legal packing needs at least that many boxes. To prove the minimum, show that your items fit.")}
    <p class="live-guard-sub" id="cs-pick-caption"><strong>The pick: ${esc(run2.picked.name)}</strong></p>
    ${drawing(run2.items, run2.picked)}
    ${resultsTable(run2)}
    ${state7.workload === "over-half" ? `<details><summary>Could these items fit in six boxes?</summary>
      ${note("Six items are larger than 5. Each needs a separate box and leaves fewer than 5 units free. The two items of size 5 need a seventh box. The champion packs everything legally in seven, so seven is the minimum.")}</details>` : ""}
    ${note("First fit puts each item in the first box that has room. “First fit, largest first” sorts the items from largest to smallest, then does the same.")}
    ${verdict(run2.verdict.kind, run2.verdict.lead, run2.verdict.text)}
  `, wireChoices(mount, (name, value) => {
      state7[name] = value, renderChampionSearchLab(mount);
    }), refocus();
  }

  // engines/handoff-packet.js
  var CAUSES = {
    race: "two retries at once",
    lostReply: "a lost reply, then a retry",
    newIn23: "a change new in 2.3"
  }, WORLDS2 = [
    { id: "guess-right", truth: "Two retries ran at once", cause: "race", faultIn: ["2.2", "2.3"] },
    { id: "guess-wrong", truth: "A reply was lost, the retry charged again", cause: "lostReply", faultIn: ["2.2", "2.3"] },
    { id: "your-build", truth: "A fault only in build 2.3", cause: "newIn23", faultIn: ["2.3"] }
  ], PARTS = [
    { key: "question", label: "The question: find a sequence of events that charges one order twice" },
    { key: "evidence", label: "The payment code, the charge log and the retry settings" },
    { key: "build", label: "The exact build you run: 2.3" },
    { key: "guess", label: "Your guess: two retries ran at once" },
    { key: "limit", label: "A limit: stop after 30 minutes" },
    { key: "handback", label: "What to hand back: a script that reproduces the double charge" }
  ], REPLAY = { key: "replay", label: "Run what comes back on your own build before acting" }, DEFAULT_PACKET = { question: !0, evidence: !0, build: !1, guess: !0, limit: !1, handback: !1, replay: !1 }, HELPER_RULES = [
    "No evidence: it guesses the most common cause, retries at once, with nothing to run.",
    "No question: it sends a list of general improvements, with no cause.",
    "Your guess included: it tests that first. The log does not rule it out, so it reports it and stops.",
    "No guess: it works from the log and finds the true cause in the build it tests.",
    "No build named: it tests the build it already has, 2.2.",
    "Nothing named to hand back: it sends a written explanation only.",
    "No limit: it works 4 hours instead of 30 minutes."
  ], YOUR_RULES = [
    "“Run what comes back …” ticked and a script came back: you run it on build 2.3. You accept it only if it reproduces the double charge with the event order that the proposed cause requires.",
    "“Run what comes back …” not ticked, or only a written explanation came back: you act on any cause that came back."
  ], OUTCOMES = {
    confirmed: "Right cause, confirmed by your own run",
    unchecked: "Right cause, accepted unchecked",
    shipped: "Wrong cause shipped: the double charge returns",
    caught: "Wrong cause caught by your own run: one round lost",
    nothing: "Nothing you can check came back",
    noFault: "Helper found no fault: it tested build 2.2"
  };
  function helperReply(packet, world) {
    let testedBuild = packet.build ? "2.3" : "2.2", form = packet.handback ? "script" : "note";
    return packet.evidence ? packet.question ? packet.guess ? { kind: "cause", cause: "race", form, testedBuild } : world.faultIn.includes(testedBuild) ? { kind: "cause", cause: world.cause, form, testedBuild } : { kind: "nofault", cause: null, testedBuild } : { kind: "tips", cause: null, testedBuild } : { kind: "guess", cause: "race", testedBuild };
  }
  function outcomeFor(packet, world, reply) {
    if (reply.kind === "guess" || reply.kind === "tips") return "nothing";
    if (reply.kind === "nofault") return "noFault";
    let right = reply.cause === world.cause;
    return packet.replay && reply.form === "script" ? right ? "confirmed" : "caught" : right ? "unchecked" : "shipped";
  }
  function replyText(reply) {
    return reply.kind === "guess" ? "A guess, nothing to run" : reply.kind === "tips" ? "General tips, no cause" : reply.kind === "nofault" ? `No fault found in ${reply.testedBuild}` : `${reply.form === "script" ? "Script" : "Note"}: ${CAUSES[reply.cause]}`;
  }
  function helperMinutes(packet) {
    return packet.limit ? 30 : 240;
  }
  function formatMinutes(minutes) {
    if (minutes < 60) return `${minutes} min`;
    let hours = minutes / 60;
    return `${hours} hour${hours === 1 ? "" : "s"}`;
  }
  function verdictFor2(packet, counts2) {
    let time = formatMinutes(counts2.minutes);
    if (counts2.shipped > 0) {
      let why = packet.handback ? "You did not run it first, so you acted on it." : "Nothing was named to hand back, so it sent a written explanation, which you cannot run.";
      return {
        kind: "is-fail",
        lead: `${counts2.shipped} wrong ${counts2.shipped === 1 ? "fix" : "fixes"} shipped.`,
        text: `Your guess was in the packet, so the helper reported it in every world. ${why}`
      };
    }
    return packet.evidence ? packet.question ? counts2.caught > 0 ? {
      kind: "is-warn",
      lead: `Your own run caught ${counts2.caught} wrong ${counts2.caught === 1 ? "cause" : "causes"}.`,
      text: "Your guess was in the packet, so the helper reported it in every world. Leave the guess out."
    } : counts2.noFault > 0 ? { kind: "is-warn", lead: "One world left unfixed.", text: "The helper tested build 2.2, which has no fault. Name build 2.3." } : counts2.unchecked > 0 && !packet.handback ? { kind: "is-warn", lead: "Right causes, but unchecked.", text: "A written explanation gives you nothing to run. Ask for a script." } : counts2.unchecked > 0 ? { kind: "is-warn", lead: "Right causes, but unchecked.", text: "You acted without running the script. Run it on build 2.3 first." } : counts2.minutes > 30 ? { kind: "is-warn", lead: `All confirmed, after ${time}.`, text: "With no limit, the helper kept working. Say when to stop." } : { kind: "is-pass", lead: `${counts2.confirmed} of 3 confirmed by your own run.`, text: `Each script reproduced the relevant event sequence and double charge on build 2.3 within ${time}.` } : { kind: "is-warn", lead: "Nothing came back to check.", text: "With no question, the helper sent general tips. Add the question." } : { kind: "is-warn", lead: "Nothing came back to check.", text: "With no code or log, the helper could only guess. Add the evidence." };
  }
  function evaluate(packet) {
    let rows = WORLDS2.map((world) => {
      let reply = helperReply(packet, world), outcome = outcomeFor(packet, world, reply);
      return { world, reply, outcome, came: replyText(reply), outcomeText: OUTCOMES[outcome] };
    }), count = (name) => rows.filter((row) => row.outcome === name).length, counts2 = {
      confirmed: count("confirmed"),
      unchecked: count("unchecked"),
      shipped: count("shipped"),
      caught: count("caught"),
      nothing: count("nothing"),
      noFault: count("noFault"),
      minutes: helperMinutes(packet)
    };
    return { rows, counts: counts2, verdict: verdictFor2(packet, counts2) };
  }

  // labs/handoff-packet.js
  var state8 = { ...DEFAULT_PACKET }, rulesList = (lines) => `<ol class="lab-log">${lines.map((line) => `<li>${esc(line)}</li>`).join("")}</ol>`;
  function tiles2(counts2) {
    return kpis([
      { label: "Fixes confirmed", value: `${counts2.confirmed} of 3`, kind: counts2.confirmed === 3 ? "is-pass" : "is-warn" },
      { label: "Wrong fixes shipped", value: String(counts2.shipped), kind: counts2.shipped ? "is-fail" : "is-pass" },
      { label: "Helper time", value: formatMinutes(counts2.minutes), kind: counts2.minutes > 30 ? "is-warn" : "" }
    ]);
  }
  function renderHandoffPacketLab(mount) {
    let refocus = keepFocus(mount), result = evaluate(state8), v = result.verdict;
    mount.innerHTML = `
    ${labHeader("Handoff packet", "Rule-based model of a helper")}
    ${note("A customer was charged twice for one order, and you think two payment retries ran at the same moment. You ask a helper, a colleague or an AI agent, to find the cause, and the helper sees only your packet.")}
    ${note("The helper is simulated: it follows the rules listed at the end. You do not know the real cause, so the table has three rows. Each row is one world: one cause that could be the real one.")}
    ${stepHeading("Your packet")}
    ${PARTS.map((part) => checkBox(`hp-${part.key}`, part.label, state8[part.key])).join("")}
    ${stepHeading("When the answer comes back")}
    ${checkBox(`hp-${REPLAY.key}`, REPLAY.label, state8[REPLAY.key])}
    ${stepHeading("What happens in each world")}
    ${tiles2(result.counts)}
    ${table(
      ["What is true", "What came back", "Outcome"],
      result.rows.map((row) => [row.world.truth, row.came, row.outcomeText])
    )}
    ${verdict(v.kind, v.lead, v.text)}
    ${stepHeading("The helper's rules, checked in order")}
    ${rulesList(HELPER_RULES)}
    ${stepHeading("Your rules for what comes back")}
    ${rulesList(YOUR_RULES)}
    ${stepHeading("Try a different charge log")}
    ${note("Orders 88 and 89 each have two successful charges on build 2.3. Your colleague suspects overlapping retries. What would you ask them to record to test that explanation?")}
    <details><summary>Request the charge totals</summary>
      ${note("Order 88 has two charges of $18. Order 89 has two charges of $24. Both totals confirm what customers reported. Either sequence of events could have produced them.")}</details>
    <details><summary>Request the sequence of attempts</summary>
      ${table(["Order", "Events in time order"], [
      ["88", "A starts → B starts → A charges → B charges"],
      ["89", "A charges → A’s reply times out → B starts → B charges"]
    ])}
      ${note("Only order 88 shows two attempts in progress together. For order 89, ask the helper to replay the lost reply on build 2.3 and record whether the second attempt charges again.")}</details>
  `;
    for (let key of [...PARTS.map((part) => part.key), REPLAY.key]) {
      let box = mount.querySelector(`#hp-${key}`);
      box?.addEventListener("change", () => {
        state8[key] = box.checked, renderHandoffPacketLab(mount);
      });
    }
    refocus();
  }

  // labs/index.js
  var LABS = {
    "widget-next-check": renderNextCheckLab,
    "widget-checker-bench": renderCheckerBenchLab,
    "widget-best-of-many": renderBestOfManyLab,
    "widget-fingerprint-bench": renderFingerprintLab,
    "widget-twin-stream": renderTwinStreamLab,
    "widget-champion-search": renderChampionSearchLab,
    "widget-handoff-packet": renderHandoffPacketLab,
    "widget-run-card": renderRunCardLab
  };

  // exam-part2.js
  var CHECK_QUESTIONS = [
    // Chapter 10: the cheapest check that can change what you do.
    {
      id: "Q31",
      chapter: 10,
      scenario: "Your leaderboard model's score on a fixed test set fell from 85% to 70% overnight, and results go out in an hour. Three explanations fit: last night's release changed the model; the test file's rows were re-sorted; the expected finishes in the test file were rebuilt with new athlete IDs.",
      question: "Which check do you run first?",
      choices: [
        "Run the test again to confirm the 70%.",
        "Compare the test file's fingerprint with last week's copy, which takes two minutes.",
        "Collect 500 more test workouts to measure the drop more precisely.",
        "Roll the release back now to be safe, then investigate once the results are out."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Chapter 10: running the test again shows 70% under every explanation, so it cannot change what you do.",
        "Chapter 10: a check is worth its minutes when its results point to different actions. The same fingerprint clears the test file; a different one means repair the test first.",
        "That takes longer than the hour you have, and every result leaves the same actions open. Chapter 10 picks the cheapest check that can change the action.",
        "That acts before you know which action fits. If the test file changed, the rollback undoes a release that was not at fault and leaves the broken test file in place."
      ]
    },
    {
      id: "Q32",
      chapter: 10,
      scenario: "A ticket router's score dropped, and you have ruled out all but two explanations. Either the text cleaner now strips currency signs, or it now strips accents. Both mean the same action: roll the cleaner back. A check that tells the two apart would take 40 minutes.",
      question: "What do you do next?",
      choices: [
        "Run the 40 minute check, so you know which explanation is true.",
        "Run the test again to make sure both explanations still fit.",
        "Start the check, and if time runs out before it ends, record it as passed.",
        "Roll the cleaner back now, without the extra check."
      ],
      correctIndex: 3,
      optionExplanations: [
        "Chapter 10: you need to learn which action to take, not which explanation is true. This check cannot change the action.",
        "Running the test again shows the same score under both explanations, so it tells you nothing new.",
        "Chapter 10: a check that did not finish is unfinished. It did not pass and it did not fail.",
        "Chapter 10: stop when one action is left, even if two explanations are still possible."
      ]
    },
    // Chapter 11: check the checker.
    {
      id: "Q33",
      chapter: 11,
      scenario: "A function should remove duplicate email addresses from a list. Its checker tests only that no address appears twice in the output. The function passes all 200 test lists.",
      question: "What do you do before you trust the 200 passes?",
      choices: [
        "Give the checker a planted defect, such as a version that also drops one unique address, and see whether it fails it.",
        "Run the checker on 2,000 lists for more confidence.",
        "Report the function as correct, since it passed every list.",
        "Add a check that the output is not empty, and run the 200 lists again."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Chapter 11: test a checker with answers whose verdict you know. If it passes the planted defect, it cannot see that kind of fault, whatever its pass rate.",
        "More lists do not help a checker that never compares the output with the input. An empty output passes every one of them.",
        "Chapter 11: a pass supports “no failure on these 200 lists” for the faults the checker can see, not “correct”.",
        "That catches an empty output but still passes a version that drops one unique address. Chapter 11 tests the checker with a planted defect first."
      ]
    },
    {
      id: "Q34",
      chapter: 11,
      scenario: "A nightly check of the athlete leaderboard data reports “0 errors”. Its log shows it read 0 of 3,000 rows, because the file path changed during the day.",
      question: "How do you report tonight's result?",
      choices: [
        "As a pass, since no errors were found.",
        "As a fail, since the check did not do its job.",
        "As unknown: no rows were checked, and all 3,000 are missing.",
        "Rerun the check on yesterday's file, which loads, and report that result for tonight."
      ],
      correctIndex: 2,
      optionExplanations: [
        "Chapter 11: a checker that examined zero cases reports zero failures. That is not a pass.",
        "A fail claims a defect in the data that the evidence does not show. Chapter 11 reports a fail only when a checked case failed.",
        "Chapter 11: zero failures on zero cases is unknown, no evidence either way. Keep the rows that did not load in the count, marked missing.",
        "A pass on yesterday's rows covers yesterday's rows. Chapter 11: a pass covers the cases that ran."
      ]
    },
    // Chapter 12: write the bar down before the run.
    {
      id: "Q35",
      chapter: 12,
      scenario: "A support team tries 30 new reply templates on the same 20 customers and keeps the one with the best satisfaction score, 88%. The current template scores 70% on those customers.",
      question: "What does the 88% support?",
      choices: [
        "That the new template is about 18 points better, since a gap that size is unlikely to be luck.",
        "Development evidence only: freeze the pick and score it once on sealed customers against a bar written first.",
        "A real gain if all 30 templates are scored again on the same 20 customers and the same one wins.",
        "A real gain once the pick beats the current template on sealed customers, trying again after each tweak if it misses."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Chapter 12: the best of many tries includes the luck that made it best. A pick with no real edge can still look 18 points better.",
        "Chapter 12: a score on the cases that chose the winner is development evidence. A sealed set, opened once against a written bar, tells you whether it holds.",
        "The same 20 customers give the same luck, so the same template wins again. That repeats the choice, it does not test it.",
        "Chapter 12: each time you look at the sealed set and go back to change something, it takes part in the choosing. Its score is then development evidence too."
      ]
    },
    {
      id: "Q36",
      chapter: 12,
      scenario: "Before comparing a new request-routing rule with the current one, your draft bar says: the new rule wins if it is 5 points better on the sealed set. The new rule has had 20 rounds of tuning and the current rule one. Some requests may time out with no answer.",
      question: "What do you add to the bar before the run?",
      choices: [
        "A rule, to be written after the run, for which timed-out requests to leave out of the count.",
        "Nothing: a 5 point win on a sealed set is a clear bar.",
        "A lower win of 3 points, since the sealed set is small.",
        "A required request with no answer counts as wrong, and the current rule gets as many tries."
      ],
      correctIndex: 3,
      optionExplanations: [
        "Chapter 12: a rule written after the results can be bent to fit them, for example by dropping the requests the new rule missed.",
        "The draft lets missing answers vanish from the count and compares 20 tries with one. Chapter 12 lists both as parts of a complete bar.",
        "Changing the win leaves both gaps open. Dropped timeouts can still inflate the score, and the result still measures the extra tuning.",
        "Chapter 12: a complete bar counts a required case with no answer as wrong, and gives the old method as many tries as the new one."
      ]
    },
    // Chapter 13: hashes and fingerprints.
    {
      id: "Q37",
      chapter: 13,
      scenario: "You hold out every 5th customer account in a table of 100 accounts for testing. When you add one older account at the front, 40 of the 100 existing accounts switch sides, and every old test customer ends up in training.",
      question: "What split rule fixes this?",
      choices: [
        "Fix the random seed of the split, so it comes out the same every run.",
        "Re-split and retrain from scratch each time accounts are added, so each run gets a fresh split.",
        "Sort the accounts by sign-up order before taking every 5th one.",
        "Take each customer's side from a hash of its customer ID, held out when its slot is below 0.20."
      ],
      correctIndex: 3,
      optionExplanations: [
        "A fixed seed gives the same split only for the same rows in the same order. Adding accounts changes the rows, so customers still move.",
        "Customers still change sides, so an account that was tested can be trained on later and scores from different runs cannot be compared.",
        "Adding older accounts at the front still shifts which rows are every 5th. The rule depends on row position, not on the customer ID.",
        "Chapter 13: a slot from the hash of the customer ID depends only on the ID. Adding older rows cannot move any customer to the other side."
      ]
    },
    {
      id: "Q38",
      chapter: 13,
      scenario: "A race forecast predicts a finish for each entry. One athlete entered two events. Each entry has its own ID. The returned file is ordered by name and one entry is missing.",
      question: "How should the grader match predictions to race entries?",
      choices: [
        "Sort both files by athlete name before matching by row number.",
        "Match by row number, and skip grading when the two files have a different number of rows.",
        "Match entry IDs, verify the input fingerprint, and report the missing entry.",
        "Keep matching by row number as now, and ask the team never to re-sort the prediction file again."
      ],
      correctIndex: 2,
      optionExplanations: [
        "That works until one row is missing. Then every row after it is graded against the wrong athlete.",
        "A re-sorted file has the same number of rows, so it passes this test and every prediction is graded against the wrong athlete.",
        "Chapter 13: the entry ID identifies this athlete in this race. The fingerprint tells you whether the forecast used the same input. Report the missing entry in the denominator.",
        "Chapter 13: one re-sort grades every answer against the wrong case. A habit cannot guard against that."
      ]
    },
    // Chapter 14: twin cases and twin options.
    {
      id: "Q39",
      chapter: 14,
      scenario: "A replay of a trade filter fills a memory with all five years of daily price patterns before it starts. On each day the filter reuses what followed the most similar day in the memory. Its score rises from 55% to 68%.",
      question: "What do you change?",
      choices: [
        "Nothing: twin days are real, and reusing what happened on them is fair.",
        "Remove the memory, since any reuse of past days inflates the score.",
        "Fill the memory in date order, and report the score on days with no earlier twin separately.",
        "Keep the memory as is and report only the score over all days, since that is what live trading gets."
      ],
      correctIndex: 2,
      optionExplanations: [
        "Reuse is fair only from the past. Chapter 14: a memory filled from the whole history lets each day copy from a later day, which no live system can do.",
        "Chapter 14: a memory that holds only earlier cases is fair and helps in live use. Removing it throws that away.",
        "Chapter 14: the memory may hold only what came before the case it answers. The unseen score shows what the filter does alone, and a memory filled in date order cannot move it.",
        "Live trading never has a later day to copy from, so this score is out of reach in live use. Chapter 14 reports two scores."
      ]
    },
    {
      id: "Q40",
      chapter: 14,
      scenario: "Your ticket router scores 97% by exact match against one expert's answers. A second expert, answering the same tickets, matches the first on 80% by exact match, and on 94% when either twin option counts.",
      question: "How do you read the 97%?",
      choices: [
        "Inspect disputed tickets and check which answers the router could see at the time.",
        "As proof the router is more skilled than the second expert.",
        "As too generous: switch to exact match only and stop counting twin options.",
        "As fair, once the tickets on which the two experts disagree are dropped from the count."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Chapter 14: the 97% measures agreement with one expert. Inspect the disputed decisions and dated answer history to distinguish good routing from copying answers that arrived later.",
        "Agreement between two people measures how often these people chose the same queue. It does not set the highest score a router can reach.",
        "The 97% is already exact match. And Chapter 14 counts either twin option as right, because exact match marks right answers wrong.",
        "Those tickets are exactly where you can inspect why the choices differ. Dropping them would leave the 97% unexplained."
      ]
    },
    // Chapter 15: invariants first, keep the champion.
    {
      id: "Q41",
      chapter: 15,
      scenario: "A language model writes 12 versions of a school timetable builder. The invariant: no teacher is in two rooms at once. The version with the fewest empty periods puts one teacher in two rooms on Tuesdays. The current builder obeys the rule.",
      question: "How do you pick?",
      choices: [
        "Take the version with the fewest empty periods, since it breaks the rule on only one day.",
        "Subtract a penalty for each clash and pick the best adjusted score.",
        "Ask for 50 more versions, so a legal one is likely to come out on top.",
        "Remove rule-breakers first, then compare; keep the current builder unless a legal version beats it."
      ],
      correctIndex: 3,
      optionExplanations: [
        "An invariant holds every time. Chapter 15: a candidate that breaks one is out, at any score.",
        "Chapter 15: a rule-breaker does not get a penalty or a lower score. It does not compete.",
        "Chapter 15: more candidates make a weak picking rule worse. Each one is another chance for a rule-breaker to look best.",
        "Chapter 15: the invariants come first. Among the legal candidates the score decides, and the champion stays unless a legal challenger beats it."
      ]
    },
    {
      id: "Q42",
      chapter: 15,
      scenario: "You generated 30 challenger trade filters. Replayed on last year's days, every one of them goes over your limit on total exposure on at least one day. The current filter never does.",
      question: "What do you do?",
      choices: [
        "Choose the challenger with the fewest days over the limit.",
        "Raise the exposure limit until a few challengers pass.",
        "Keep the current filter, and change how challengers are made.",
        "Change the picking rule so it looks at exposure before return."
      ],
      correctIndex: 2,
      optionExplanations: [
        "Chapter 15: a rule-breaker does not compete. Fewer breaks is still a break.",
        "That weakens an invariant to make a search look successful. The days a filter goes over the limit are the days the limit was written to stop.",
        "Chapter 15: if no candidate passes every rule, change how candidates are made. The champion stays until a legal challenger beats it.",
        "Chapter 15: fix the picking when a legal candidate was there and was not picked. Here no candidate is legal, so no picking rule can find one."
      ]
    },
    // Chapter 16: hand off a checkable question.
    {
      id: "Q43",
      chapter: 16,
      scenario: "A checkout page got slow after build 4.1 went out. You suspect the cache layer. You ask a helper to find the cause.",
      question: "Which handoff do you send?",
      choices: [
        "The logs, the code change in 4.1, the build number, a 30 minute limit and a request for a script that shows the slowdown.",
        "The logs, the code change in 4.1, the build number, a 30 minute limit, a request for a script, and the line “I think it is the cache layer, please confirm.”",
        "A short note asking why the page is slow and what could make it faster.",
        "The logs, the code change and a request for a script that shows the slowdown, with no build named and no limit."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Chapter 16: send the question, the evidence, the exact version, a limit and what to hand back, and leave your guess out.",
        "Chapter 16: the helper tests your guess first and may report it back when the log does not rule it out. You then hold your own guess with a second name on it.",
        "With no evidence the helper can only guess, and with nothing named to hand back you get nothing you can run. Chapter 16 sends the evidence and asks for something you can run.",
        "With no version named the helper may test another build and miss a fault that exists only in 4.1. With no limit it may work hours on it."
      ]
    },
    {
      id: "Q44",
      chapter: 16,
      scenario: "A helper replies about your ticket router: “Fixed. The text cleaner dropped currency signs. I patched it and the tests pass.”",
      question: "What do you do before you ship the patch?",
      choices: [
        "Ship it, since the helper says the tests ran and passed after the patch went in.",
        "Ask a second helper to read the report and judge it.",
        "Run the tests on your own build, and check the patch did not change the tests.",
        "Ask the helper for a longer written explanation of the cause."
      ],
      correctIndex: 2,
      optionExplanations: [
        "Chapter 16: that is a claim about a run you did not see, possibly on another build. Treat it as evidence to test.",
        "Chapter 16: a second helper gives you another opinion about the report, not a run.",
        "Chapter 16: run what comes back on your own build before you act. A patch that changed the tests could pass them without fixing anything.",
        "A written explanation is something you read, not something you can run. Chapter 16 asks for something you can run."
      ]
    }
  ];
  function mulberry324(seed) {
    let a = seed >>> 0;
    return function() {
      a |= 0, a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(items, rng) {
    let arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      let j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function buildSeededCheck(seed = 202612) {
    let numericSeed = Number.isFinite(Number(seed)) ? Math.abs(Math.trunc(Number(seed))) || 1 : 202612, rng = mulberry324(numericSeed), questions = seededShuffle(CHECK_QUESTIONS, rng).map((q, displayIdx) => {
      let options = seededShuffle(
        q.choices.map((text, origIdx) => ({ text, origIdx, explanation: q.optionExplanations[origIdx] })),
        rng
      );
      return {
        id: q.id,
        displayNumber: displayIdx + 1,
        chapter: q.chapter,
        scenario: q.scenario,
        question: q.question,
        choices: options.map((o) => o.text),
        optionExplanations: options.map((o) => o.explanation),
        correctIndex: options.findIndex((o) => o.origIdx === q.correctIndex)
      };
    });
    return { seed: numericSeed, passingScore: 11, totalQuestions: 14, questions };
  }
  function gradeCheck(session, userAnswers = {}) {
    let correctCount = 0, answeredCount = 0, reread = /* @__PURE__ */ new Set(), questionResults = session.questions.map((q) => {
      let raw = Object.prototype.hasOwnProperty.call(userAnswers, q.id) ? userAnswers[q.id] : null, picked = raw === null ? null : Number(raw), isAnswered = Number.isInteger(picked), isCorrect = isAnswered && picked === q.correctIndex;
      return isAnswered && (answeredCount += 1), isCorrect ? correctCount += 1 : reread.add(q.chapter), { ...q, pickedIndex: isAnswered ? picked : null, isAnswered, isCorrect };
    });
    return {
      seed: session.seed,
      correctCount,
      totalQuestions: session.totalQuestions,
      passingScore: session.passingScore,
      answeredCount,
      passed: correctCount >= session.passingScore,
      rereadChapters: [...reread].sort((a, b) => a - b),
      questionResults
    };
  }

  // assessment-attempt.js
  function assessmentHistory(storageKey) {
    let record = { revealed: !1, first: null }, storage, savedInTab = !1;
    try {
      storage = globalThis.window?.sessionStorage;
      let raw = storage?.getItem(storageKey);
      if (raw) {
        let saved = JSON.parse(raw), first = saved.first, validFirst = first && Number.isInteger(first.seed) && Number.isInteger(first.correct) && Number.isInteger(first.total) && typeof first.practice == "boolean" && Array.isArray(first.answers) && first.answers.every((q) => q && typeof q.id == "string" && typeof q.question == "string" && typeof q.answer == "string");
        typeof saved.revealed == "boolean" && (first === null || validFirst) && (savedInTab = !0, record = saved);
      }
    } catch {
    }
    function save() {
      try {
        if (!storage) return;
        storage.setItem(storageKey, JSON.stringify(record)), savedInTab = !0;
      } catch {
        savedInTab = !1;
      }
    }
    return {
      get first() {
        return record.first;
      },
      get practice() {
        return record.revealed || record.first !== null;
      },
      get retention() {
        return savedInTab ? "in this tab" : "during this visit";
      },
      reveal() {
        record.revealed || (record.revealed = !0, save());
      },
      submit(report) {
        let practice = this.practice;
        return record.first || (record.first = {
          seed: report.seed,
          correct: report.correctCount,
          total: report.totalQuestions,
          practice,
          answers: report.questionResults.map((q) => ({
            id: q.id,
            question: q.title || q.question,
            answer: q.isAnswered ? q.choices[q.pickedIndex] : "Unanswered"
          }))
        }), record.revealed = !0, save(), { ...report, practice };
      }
    };
  }
  function firstSubmissionDetails(history, escapeText) {
    let first = history.first;
    if (!first) return "";
    let answers = first.answers.map(
      (q) => `<li><strong>${escapeText(q.id)} · ${escapeText(q.question)}</strong><br>${escapeText(q.answer)}</li>`
    ).join("");
    return `<details><summary>First submission · ${first.practice ? "practice" : "exam"} · ${first.correct}/${first.total}</summary><p>First answers kept ${history.retention} (seed ${first.seed}).</p><ol>${answers}</ol></details>`;
  }

  // part-two.js
  var [CHECK_PAGE, CARD_PAGE] = PART_TWO.pages, ROUTES = /* @__PURE__ */ new Set([...PART_TWO_MODULES.map((m) => m.id), CHECK_PAGE.id, CARD_PAGE.id]), FIRST_SEED = 202612, LETTERS = ["A", "B", "C", "D"], visited = /* @__PURE__ */ new Set(), check = { session: buildSeededCheck(FIRST_SEED), answers: {}, mode: "exam", shown: /* @__PURE__ */ new Set(), report: null, retryStarted: !1, history: assessmentHistory("rule-lab-17a-attempt-v1") };
  function isPartTwoRoute(route2) {
    return ROUTES.has(route2);
  }
  var chapterOf = (route2) => PART_TWO_MODULES.find((m) => m.id === route2) ?? null, LAST_CHAPTER = PART_TWO_MODULES[PART_TWO_MODULES.length - 1].number, PART_TWO_MINUTES = PART_TWO_MODULES.reduce((sum, m) => sum + m.readMinutes, 0);
  function block(b) {
    if (typeof b == "string") return `<p class="ns-pitch">${fmt(b)}</p>`;
    let items = b.items.map((item) => `<li>${fmt(item)}</li>`).join("");
    return `<p class="ns-pitch">${fmt(b.lead)}</p><ul class="rl-prose-list">${items}</ul>`;
  }
  function navButton({ route: route2, mark: mark3, title, detail, active, done = !1, exam = !1 }) {
    return `
    <button type="button" class="${["nav-item", exam ? "nav-item-exam" : "", active ? "is-active" : "", done ? "is-completed" : ""].filter(Boolean).join(" ")}" data-part-two-route="${esc(route2)}">
      <span class="nav-num">${esc(mark3)}</span>
      <span class="nav-text">
        <strong>${esc(title)}</strong>
        <small>${esc(detail)}</small>
      </span>
    </button>
  `;
  }
  function pageLabel(route2) {
    let mod = chapterOf(route2);
    if (mod) return `Ch ${mod.number} of ${LAST_CHAPTER} · ${mod.shortTitle}`;
    let page = PART_TWO.pages.find((p) => p.id === route2);
    return `${page.mark} · ${page.short}`;
  }
  function renderPartTwoNav(route2, navigateTo2, doc = document) {
    try {
      drawPartTwoNav(route2, navigateTo2, doc);
    } catch (error) {
      console.error("Rule Lab: the side list for chapters 10 to 16 could not be drawn.", error);
    }
  }
  function drawPartTwoNav(route2, navigateTo2, doc) {
    let list = doc.getElementById("part-two-nav-list");
    if (!list) return;
    chapterOf(route2) && visited.add(route2);
    let chapters = PART_TWO_MODULES.map(
      (m) => navButton({ route: m.id, mark: m.number, title: m.shortTitle, detail: `${m.readMinutes} min · Live JS Lab`, active: route2 === m.id, done: visited.has(m.id) })
    ), pages = PART_TWO.pages.map((p) => navButton({ route: p.id, mark: p.mark, title: p.short, detail: p.detail, active: route2 === p.id, exam: !0 }));
    list.innerHTML = [...chapters, ...pages].join(""), list.querySelectorAll("[data-part-two-route]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo2(btn.getAttribute("data-part-two-route")));
    });
    let label = doc.getElementById("mobile-nav-label");
    label && isPartTwoRoute(route2) && (label.textContent = pageLabel(route2));
  }
  function partTwoContents() {
    try {
      return contentsBlock();
    } catch (error) {
      return console.error("Rule Lab: the contents of chapters 10 to 16 could not be drawn.", error), "";
    }
  }
  function contentsBlock() {
    let items = PART_TWO_MODULES.map(
      (m) => `
            <li class="ns-toc-item">
              <button type="button" class="ns-toc-link" data-toc-route="${esc(m.id)}">
                <span class="ns-toc-num">Ch ${m.number}</span>
                <span class="ns-toc-body">
                  <span class="ns-toc-chapter">${esc(m.title)}</span>
                  <span class="ns-toc-promise">${esc(m.mentalQuestion)}</span>
                </span>
              </button>
            </li>
          `
    ).join(""), link = (page) => `<button type="button" class="rl-inline-link" data-toc-route="${esc(page.id)}">${esc(page.name)} (${esc(page.mark)})</button>`;
    return `
        ${items}
        <li class="ns-aside">
          <p class="ns-section-kicker">After Chapter 16</p>
          <p>Answer the ${link(CHECK_PAGE)}, then plan one system of your own on ${link(CARD_PAGE)}.</p>
        </li>
  `;
  }
  function renderChapter(container, mod, ctx) {
    let index = PART_TWO_MODULES.indexOf(mod), prev = PART_TWO_MODULES[index - 1] ?? null, next = PART_TWO_MODULES[index + 1] ?? null, formulas = mod.mathBox.formulaText.split(/\s+\|\s+/).map((formula) => `<p class="rl-formula"><code>${esc(formula)}</code></p>`).join("");
    container.innerHTML = `
    <article class="rl-book-page rl-part-two">
      <p class="ns-eyebrow">Chapter ${mod.number} of ${LAST_CHAPTER} · ${mod.readMinutes} min read + interactive lab</p>
      <h2 class="ns-book-title">Chapter ${mod.number} — ${esc(mod.title)}</h2>
      ${mod.number === 10 ? '<p class="ns-pitch">In Chapters 1–8 you built rules around a decision. Now a score drops. Before you change the rules, use your replay log to decide what to check first. Chapters 10–16 put the score itself to the test.</p>' : ""}
      <p class="rl-mental-question">${esc(mod.mentalQuestion)}</p>
      <div class="rl-book-prose">
        ${mod.opening.map(block).join("")}
      </div>

      <h3 class="ns-subhead">The Idea</h3>
      <figure class="rl-figure">
        <img src="figures/${esc(mod.figure.file)}" alt="${esc(mod.figure.alt)}">
        <figcaption>${fmt(mod.figure.caption)}</figcaption>
      </figure>
      <div class="rl-book-prose">
        ${mod.explain.map(block).join("")}
      </div>

      <h3 class="ns-subhead">The Same Idea in Three Domains</h3>
      <div id="chapter-domain-lens-mount"></div>

      <div class="rl-predict">
        <p class="ns-section-kicker">Try It Live</p>
        <p>${fmt(mod.predictionPrompt)}</p>
      </div>

      <section class="lab-card" id="active-widget-mount" aria-label="Lab"></section>

      <div class="ns-aside">
        <p class="ns-section-kicker">${esc(mod.mathBox.title)}</p>
        ${formulas}
        <p>${fmt(mod.mathBox.plainExplanation)}</p>
      </div>

      <h3 class="ns-subhead">What to Carry With You</h3>
      <ul class="ns-outcomes-list">
        ${mod.takeaways.map((t) => `<li>${fmt(t)}</li>`).join("")}
      </ul>

      ${chapterGuide(mod.number)}

      <div class="module-footer-nav">
        <div>
          <button type="button" class="btn" id="prev-mod-btn">${prev ? `← Ch. ${prev.number}: ${esc(prev.shortTitle)}` : "← Ch. 8: 5 Safety Gates &amp; Any-Domain Map"}</button>
        </div>
        <button type="button" class="btn btn-primary" id="next-mod-btn">${next ? `Next: Chapter ${next.number} — ${esc(next.shortTitle)} →` : `Proceed to ${esc(CHECK_PAGE.name)} (Part ${esc(CHECK_PAGE.mark)}) →`}</button>
      </div>
    </article>
  `, wireRunCardLines(container);
    let lensMount = container.querySelector("#chapter-domain-lens-mount"), mountLens = () => {
      let key = ctx.lensMeta[ctx.lensState.domainLens] ? ctx.lensState.domainLens : "fitness";
      lensMount.innerHTML = ctx.renderDomainLensBar(mod.domainLens[key], `In ${ctx.lensMeta[key].tab.replace(/^[^\s]+\s*/, "")}:`), ctx.wireDomainLensButtons(lensMount, mountLens);
    };
    mountLens(), container.querySelector("#prev-mod-btn").addEventListener("click", () => ctx.navigateTo(prev ? prev.id : "m8-cross-domain-skeleton")), container.querySelector("#next-mod-btn").addEventListener("click", () => ctx.navigateTo(next ? next.id : CHECK_PAGE.id)), ctx.mountLab(mod.widgetId, container.querySelector("#active-widget-mount"));
  }
  function resultCard(report) {
    let unanswered = report.totalQuestions - report.answeredCount, label = report.practice ? "Practice" : report.passed ? "Passed" : `Not passed: ${report.passingScore} needed`, reread = report.rereadChapters.map((n) => {
      let mod = PART_TWO_MODULES.find((m) => m.number === n);
      return `<button type="button" class="btn btn-compact" id="chk-reread-${n}" data-check-reread="${esc(mod.id)}">Chapter ${n}</button>`;
    }).join("");
    return `
    <section class="lab-card" id="check-scorecard" tabindex="-1" aria-label="Result: ${report.correctCount} of ${report.totalQuestions} right, ${label.toLowerCase()}">
      <div class="lab-header">
        <h3>${report.correctCount} of ${report.totalQuestions} right</h3>
        <span class="lab-badge ${report.passed ? "" : "is-fail"}">${label}</span>
      </div>
      ${unanswered > 0 ? `<p>${unanswered} not answered. They count as wrong.</p>` : ""}
      ${reread ? `<p>Reread:</p><div class="btn-row">${reread}</div>` : "<p>Nothing to reread.</p>"}
      <p>Each question below now shows the right answer and why every option is right or wrong. Your answers are locked. Choose New order to start again.</p>
    </section>
  `;
  }
  function questionCard(q) {
    let picked = Object.prototype.hasOwnProperty.call(check.answers, q.id) ? check.answers[q.id] : null, showAnswer = !!check.report || check.mode === "study" && check.shown.has(q.id), locked = !!check.report, status2 = '<span class="stat-pill">Not answered</span>';
    picked !== null && (status2 = `<span class="stat-pill">Picked ${LETTERS[picked]}</span>`), showAnswer && picked !== null && (status2 = `<span class="lab-badge ${picked === q.correctIndex ? "" : "is-fail"}">${picked === q.correctIndex ? "Right" : "Wrong"}</span>`);
    let choices = q.choices.map((text, idx) => {
      let cls = ["choice-btn"];
      return showAnswer && idx === q.correctIndex ? cls.push("is-correct-reveal") : showAnswer && picked === idx ? cls.push("is-wrong-reveal") : !showAnswer && picked === idx && cls.push("is-selected"), `
        <button type="button" class="${cls.join(" ")}" id="chk-${esc(q.id)}-${idx}" data-qid="${esc(q.id)}" data-q-choice="${idx}"${locked ? ' aria-disabled="true"' : ""}>
          <span class="choice-letter">${LETTERS[idx]}</span>
          <span>${fmt(text)}</span>
        </button>
      `;
    }).join(""), reveal = check.mode === "study" && !check.report ? `<div class="btn-row"><button type="button" class="btn btn-compact" id="chk-show-${esc(q.id)}" data-study-reveal="${esc(q.id)}">${showAnswer ? "Hide answer" : "Show answer"}</button></div>` : "", why = showAnswer ? `
      <div class="autopsy-box">
        <strong>Right answer: ${LETTERS[q.correctIndex]}.</strong>
        ${q.optionExplanations.map((text, i) => `<div class="autopsy-line"><strong>${LETTERS[i]}:</strong> ${fmt(text)}</div>`).join("")}
      </div>
    ` : "";
    return `
    <article class="exam-question-card" id="card-${esc(q.id)}">
      <div class="exam-q-meta">
        <span class="card-badge">Question ${q.displayNumber} of ${check.session.totalQuestions} · Chapter ${q.chapter}</span>
        ${status2}
      </div>
      <p class="exam-scenario-text">${fmt(q.scenario)}</p>
      <h3 class="exam-q-title">${fmt(q.question)}</h3>
      <div class="choices-stack">${choices}</div>
      ${reveal}
      ${why}
    </article>
  `;
  }
  function checkIntro() {
    let { totalQuestions, passingScore } = check.session, first = PART_TWO_MODULES[0].number, last = PART_TWO_MODULES[PART_TWO_MODULES.length - 1].number;
    return `The check has ${totalQuestions} questions, two for each chapter from ${first} to ${last}, and each asks what you would do in a short situation. You pass with **${passingScore} right**. Study shows the answer after a pick. Once you have seen an answer, repeating these questions gives a practice score. Your first submission is kept for this tab when tab storage is available.`;
  }
  function renderCheck(container, ctx) {
    let { session } = check, originalSaved = check.history.first && !check.report && !check.retryStarted, total2 = session.totalQuestions, answered = Object.keys(check.answers).length, restoreFocus = keepFocus(container, "#chk-grade-top");
    container.innerHTML = `
    <div class="rl-part-two">
      <section class="lesson-header-card">
        <h2 class="lesson-title">${esc(CHECK_PAGE.name)}</h2>
        <p class="lesson-subtitle">${fmt(checkIntro())}</p>

        <div class="controls-grid">
          <div class="control-box">
            <span class="control-label">Mode</span>
            <div class="btn-row">
              <button type="button" class="btn btn-compact ${check.mode === "exam" ? "is-active" : ""}" id="chk-mode-exam" aria-pressed="${check.mode === "exam"}">Exam</button>
              <button type="button" class="btn btn-compact ${check.mode === "study" ? "is-active" : ""}" id="chk-mode-study" aria-pressed="${check.mode === "study"}">Study</button>
            </div>
            <span class="control-label">${check.mode === "exam" ? "Answers appear after you grade." : "Each answer appears when you pick."}</span>
          </div>

          <div class="control-box">
            <span class="control-label">Question order</span>
            <div class="btn-row">
              <button type="button" class="btn btn-compact" id="chk-new-order">New order</button>
            </div>
            <span class="control-label">A new order clears your answers.</span>
          </div>
        </div>

        ${firstSubmissionDetails(check.history, esc)}
        ${originalSaved ? "<p>Choose New order to practise these questions again.</p>" : check.history.practice && !check.report ? "<p>You have already seen an answer. This attempt is for practice.</p>" : ""}
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="chk-grade-top"${check.report || !answered ? " disabled" : ""}>Grade (${answered} of ${total2})</button>
          <button type="button" class="btn" id="chk-card-top">${esc(CARD_PAGE.name)}</button>
        </div>
      </section>

      ${check.report ? resultCard(check.report) : ""}

      <div id="check-questions-list">
        ${originalSaved ? "" : session.questions.map(questionCard).join("")}
      </div>

      <div class="module-footer-nav">
        <button type="button" class="btn btn-primary" id="chk-grade-bottom"${check.report || !answered ? " disabled" : ""}>Grade (${answered} of ${total2})</button>
        <button type="button" class="btn" id="chk-card-bottom">${esc(CARD_PAGE.name)} (${esc(CARD_PAGE.mark)}) →</button>
      </div>
    </div>
  `;
    let redraw = () => renderCheck(container, ctx), on = (selector, handler) => container.querySelector(selector).addEventListener("click", handler);
    on("#chk-mode-exam", () => {
      check.mode = "exam", redraw();
    }), on("#chk-mode-study", () => {
      check.mode = "study", redraw();
    }), on("#chk-new-order", () => {
      check.session = buildSeededCheck(Math.floor(1e5 + Math.random() * 899999)), check.answers = {}, check.shown = /* @__PURE__ */ new Set(), check.report = null, check.retryStarted = !0, redraw();
    });
    let grade2 = () => {
      if (check.report || !answered) return;
      check.report = check.history.submit(gradeCheck(check.session, check.answers)), redraw();
      let card = container.querySelector("#check-scorecard");
      card?.focus?.({ preventScroll: !0 }), card?.scrollIntoView?.({ behavior: "smooth" });
    };
    on("#chk-grade-top", grade2), on("#chk-grade-bottom", grade2), on("#chk-card-top", () => ctx.navigateTo(CARD_PAGE.id)), on("#chk-card-bottom", () => ctx.navigateTo(CARD_PAGE.id)), container.querySelectorAll("[data-check-reread]").forEach((btn) => {
      btn.addEventListener("click", () => ctx.navigateTo(btn.getAttribute("data-check-reread")));
    }), container.querySelectorAll("[data-q-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (check.report) return;
        let qid = btn.getAttribute("data-qid");
        check.answers[qid] = Number(btn.getAttribute("data-q-choice")), check.mode === "study" && (check.history.reveal(), check.shown.add(qid)), redraw();
      });
    }), container.querySelectorAll("[data-study-reveal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let qid = btn.getAttribute("data-study-reveal");
        check.history.reveal(), check.shown.has(qid) ? check.shown.delete(qid) : check.shown.add(qid), redraw();
      });
    }), restoreFocus();
  }
  function renderRunCard(container, ctx) {
    container.innerHTML = `
    <article class="rl-book-page rl-part-two">
      <p class="ns-eyebrow">${esc(CARD_PAGE.mark)} · After Chapter 16</p>
      <h2 class="ns-book-title">${esc(CARD_PAGE.name)}</h2>
      <p class="ns-pitch">${fmt(CARD_PAGE.intro)}</p>
      <section class="lab-card" id="active-widget-mount" aria-label="Run card"></section>
      <div class="module-footer-nav">
        <div>
          <button type="button" class="btn" id="prev-mod-btn">← ${esc(CHECK_PAGE.name)} (${esc(CHECK_PAGE.mark)})</button>
        </div>
        <button type="button" class="btn btn-primary" id="next-mod-btn">Back to Preface &amp; Contents</button>
      </div>
    </article>
  `, container.querySelector("#prev-mod-btn").addEventListener("click", () => ctx.navigateTo(CHECK_PAGE.id)), container.querySelector("#next-mod-btn").addEventListener("click", () => ctx.navigateTo("start-here")), ctx.mountLab("widget-run-card", container.querySelector("#active-widget-mount"));
  }
  function renderPartTwoPage(container, route2, shared) {
    let ctx = { mountLab: (widgetId, mount) => LABS[widgetId](mount), ...shared };
    return route2 === CHECK_PAGE.id ? renderCheck(container, ctx) : route2 === CARD_PAGE.id ? renderRunCard(container, ctx) : renderChapter(container, chapterOf(route2), ctx);
  }

  // engines/guard-sandwich.js
  var GUARD_SCENARIOS = {
    edge: {
      id: "edge",
      label: "Cloud Edge Router — EU Failover (180 ms SLA)",
      contextSummary: "Routing invariants (non-negotiable laws): keep EU-pinned traffic (locked to European Union servers) inside EU PoPs (Points of Presence—regional server locations), keep p99 latency (slowest 1% of requests) ≤ 180 ms SLA (target latency budget), and keep server load ≤ 88%.",
      glossaryNote: "",
      stepIndex: 6,
      candidates: [
        {
          id: "ROUTE-A",
          name: "US-East PoP Outside EU Legal Region",
          modelScore: 0.95,
          preMaskLegal: !1,
          preMaskReason: "RESIDENCY_REGION_LOCK: iad-us-1 is outside the required EU residency region",
          projectedMetricLabel: "p99 Tail Latency (ms)",
          projectedObserved: 94,
          projectedLimit: 180,
          postLegalClean: !0,
          summary: "Fastest raw round-trip time (RTT) on paper, but routes EU-regulated traffic outside its legal region"
        },
        {
          id: "ROUTE-B",
          name: "Frankfurt PoP at 93% Queue Saturation",
          modelScore: 0.93,
          preMaskLegal: !0,
          preMaskReason: "In EU region & health check green",
          projectedMetricLabel: "p99 Tail Latency (ms)",
          projectedObserved: 214,
          projectedLimit: 180,
          postLegalClean: !1,
          postConstraintId: "P99_LATENCY_SLA",
          summary: "In-region single hop, but queueing at 93% utilization drives p99 tail delay to 214 ms (> 180 ms SLA)"
        },
        {
          id: "ROUTE-C",
          name: "Amsterdam + Milan 60/40 Weighted Split",
          modelScore: 0.87,
          preMaskLegal: !0,
          preMaskReason: "In EU region & health check green",
          projectedMetricLabel: "p99 Tail Latency (ms)",
          projectedObserved: 138,
          projectedLimit: 180,
          postLegalClean: !0,
          hostBugObserved: 243,
          hostBugConstraintId: "P99_LATENCY_SLA",
          hostBugDetail: "The route-table CSV exporter wrote split_weight (60) into the retry_backoff_ms column, inflating measured p99 to 243 ms.",
          summary: "Two EU edge PoPs share traffic 60/40 for a verified 138 ms p99 tail latency (≤ 180 ms SLA)"
        },
        {
          id: "ROUTE-D",
          name: "Conservative Three-PoP EU Spread",
          modelScore: 0.76,
          preMaskLegal: !0,
          preMaskReason: "In EU region & health check green",
          projectedMetricLabel: "p99 Tail Latency (ms)",
          projectedObserved: 124,
          projectedLimit: 180,
          postLegalClean: !0,
          summary: "Three EU edge PoPs share traffic evenly: wide latency margin with slightly higher connection overhead"
        }
      ]
    },
    wod: {
      id: "wod",
      label: "SQL Query Optimizer — Memory-Grant Cap (180 MB)",
      contextSummary: "Planner invariants (non-negotiable laws): forbid unfiltered all-pairs table joins (missing a WHERE / ON match condition), and keep peak worker memory ≤ 180 MB per container.",
      glossaryNote: "",
      stepIndex: 14,
      candidates: [
        {
          id: "PLAN-A",
          name: "Unfiltered All-Pairs Table Join",
          modelScore: 0.94,
          preMaskLegal: !1,
          preMaskReason: "UNFILTERED_JOIN_BLOCKED: join is missing an ON key-match condition (multiplies every row by every row)",
          projectedMetricLabel: "Peak Worker RAM (MB)",
          projectedObserved: 112,
          projectedLimit: 180,
          postLegalClean: !0,
          summary: "Misleadingly low scan estimate, but missing a key-match filter so row counts explode"
        },
        {
          id: "PLAN-B",
          name: "Single-Bucket In-Memory Hash Join",
          modelScore: 0.89,
          preMaskLegal: !0,
          preMaskReason: "Join key-match filter present",
          projectedMetricLabel: "Peak Worker RAM (MB)",
          projectedObserved: 248,
          projectedLimit: 180,
          postLegalClean: !1,
          postConstraintId: "WORKER_RAM_BUDGET",
          summary: "Loads one lopsided table into memory all at once, pushing peak RAM to 248 MB (> 180 MB cap)"
        },
        {
          id: "PLAN-C",
          name: "8-Bucket Partitioned Hash Join",
          modelScore: 0.86,
          preMaskLegal: !0,
          preMaskReason: "Join key-match filter present",
          projectedMetricLabel: "Peak Worker RAM (MB)",
          projectedObserved: 132,
          projectedLimit: 180,
          postLegalClean: !0,
          hostBugObserved: 236,
          hostBugConstraintId: "WORKER_RAM_BUDGET",
          hostBugDetail: "Catalog stats formatter shifted row_width_bytes by one column, falsely reporting 236 MB peak RAM on a valid 132 MB plan.",
          summary: "Splits join keys across 8 smaller buckets for a verified 132 MB peak memory footprint (≤ 180 MB cap)"
        },
        {
          id: "PLAN-D",
          name: "Streaming Pre-Sorted Merge Join",
          modelScore: 0.74,
          preMaskLegal: !0,
          preMaskReason: "Join key-match filter present",
          projectedMetricLabel: "Peak Worker RAM (MB)",
          projectedObserved: 96,
          projectedLimit: 180,
          postLegalClean: !0,
          summary: "Streams already-sorted index rows in 96 MB RAM with slightly higher CPU comparisons"
        }
      ]
    }
  }, DEFAULT_GUARD_CODE = [
    "function preFilter(pop, req) {",
    "  return !req.euPinned || pop.inEU;",
    "}",
    "function postVerify(pop) {",
    "  return pop.simP99Ms <= 180;",
    "}"
  ].join(`
`), GUARD_CODE_PRESETS = {
    safe: {
      label: "1 · Pre-Filter Guard + Post-Verifier ON (Top-3 Recovery)",
      code: DEFAULT_GUARD_CODE
    },
    no_premask: {
      label: "2 · Bypass Residency Pre-Filter (return true)",
      code: [
        "function preFilter(pop, req) {",
        "  return true;",
        "}",
        "function postVerify(pop) {",
        "  return pop.simP99Ms <= 180;",
        "}"
      ].join(`
`)
    },
    loose_post: {
      label: "3 · Relax SLA Post-Verifier (<= 300 ms)",
      code: [
        "function preFilter(pop, req) {",
        "  return !req.euPinned || pop.inEU;",
        "}",
        "function postVerify(pop) {",
        "  return pop.simP99Ms <= 300;",
        "}"
      ].join(`
`)
    }
  }, EDGE_FUNNEL_POOL = [
    { id: "iad-us-1", name: "US-East Virginia (Non-EU)", inEU: !1, score: 0.96, simP99Ms: 118 },
    { id: "fra-eu-1", name: "Frankfurt Primary (Queue Spike)", inEU: !0, score: 0.93, simP99Ms: 214 },
    { id: "ord-us-2", name: "US-Central Chicago (Non-EU)", inEU: !1, score: 0.91, simP99Ms: 131 },
    { id: "par-eu-1", name: "Paris Edge (Warmup Saturation)", inEU: !0, score: 0.89, simP99Ms: 196 },
    { id: "ams-eu-1", name: "Amsterdam Edge (Clean Top-3 Hit)", inEU: !0, score: 0.87, simP99Ms: 152 },
    { id: "sin-ap-1", name: "Singapore Edge (Non-EU)", inEU: !1, score: 0.84, simP99Ms: 164 },
    { id: "dub-eu-1", name: "Dublin Edge (Queue Contention)", inEU: !0, score: 0.82, simP99Ms: 189 },
    { id: "mad-eu-1", name: "Madrid Edge (Healthy Backup)", inEU: !0, score: 0.8, simP99Ms: 161 },
    { id: "nrt-ap-2", name: "Tokyo Edge (Non-EU)", inEU: !1, score: 0.78, simP99Ms: 172 },
    { id: "mil-eu-1", name: "Milan Edge (Healthy)", inEU: !0, score: 0.76, simP99Ms: 166 },
    { id: "waw-eu-1", name: "Warsaw Edge (Healthy)", inEU: !0, score: 0.74, simP99Ms: 169 },
    { id: "arn-eu-1", name: "Stockholm Edge (Cold Standby)", inEU: !0, score: 0.71, simP99Ms: 158 }
  ];
  function computeTopKRecoveryRate(singleShotAccuracy = 0.65, maxTries = 3) {
    let p = Math.max(0.01, Math.min(0.999, Number(singleShotAccuracy))), k = Math.max(1, Math.min(5, Math.round(Number(maxTries)))), top1Pct = Number((p * 100).toFixed(1)), top2Pct = Number(((1 - Math.pow(1 - p, 2)) * 100).toFixed(1)), topKPct = Number(((1 - Math.pow(1 - p, k)) * 100).toFixed(1));
    return { singleShotPct: top1Pct, top2Pct, topKPct, maxTries: k };
  }
  function tokenizePredicate(expr) {
    let tokens = [], i = 0;
    for (; i < expr.length; ) {
      let ch = expr[i];
      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }
      let two = expr.slice(i, i + 2), three = expr.slice(i, i + 3);
      if (three === "===" || three === "!==") {
        tokens.push({ type: "op", value: three }), i += 3;
        continue;
      }
      if (["&&", "||", "<=", ">=", "==", "!="].includes(two)) {
        tokens.push({ type: "op", value: two }), i += 2;
        continue;
      }
      if (["!", "<", ">", "(", ")"].includes(ch)) {
        tokens.push({ type: ch === "(" || ch === ")" ? ch : "op", value: ch }), i += 1;
        continue;
      }
      let numMatch = /^\d+(?:\.\d+)?/.exec(expr.slice(i));
      if (numMatch) {
        tokens.push({ type: "num", value: Number(numMatch[0]) }), i += numMatch[0].length;
        continue;
      }
      let idMatch = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(expr.slice(i));
      if (idMatch) {
        tokens.push({ type: "id", value: idMatch[0] }), i += idMatch[0].length;
        continue;
      }
      throw new Error(`Unsupported character "${ch}"`);
    }
    return tokens;
  }
  function compileSafePredicate(exprStr, allowedIds) {
    let tokens = tokenizePredicate(exprStr);
    if (!tokens.length) throw new Error("Empty return expression");
    let pos = 0, peek = () => tokens[pos] || null, consume = () => tokens[pos++];
    function parseOr() {
      let left = parseAnd();
      for (; peek()?.type === "op" && peek().value === "||"; ) {
        consume();
        let right = parseAnd(), prev = left;
        left = (ctx) => !!(prev(ctx) || right(ctx));
      }
      return left;
    }
    function parseAnd() {
      let left = parseCompare();
      for (; peek()?.type === "op" && peek().value === "&&"; ) {
        consume();
        let right = parseCompare(), prev = left;
        left = (ctx) => !!(prev(ctx) && right(ctx));
      }
      return left;
    }
    function parseCompare() {
      let left = parseUnary(), tok = peek();
      if (tok?.type === "op" && ["<=", "<", ">=", ">", "===", "==", "!==", "!="].includes(tok.value)) {
        consume();
        let right = parseUnary(), op = tok.value, prev = left;
        left = (ctx) => {
          let a = prev(ctx), b = right(ctx);
          return op === "<=" ? a <= b : op === "<" ? a < b : op === ">=" ? a >= b : op === ">" ? a > b : op === "===" || op === "==" ? a === b : a !== b;
        };
      }
      return left;
    }
    function parseUnary() {
      if (peek()?.type === "op" && peek().value === "!") {
        consume();
        let inner = parseUnary();
        return (ctx) => !inner(ctx);
      }
      return parsePrimary();
    }
    function parsePrimary() {
      let tok = consume();
      if (!tok) throw new Error("Unexpected end of expression");
      if (tok.type === "(") {
        let inner = parseOr();
        if (consume()?.type !== ")") throw new Error("Missing closing parenthesis");
        return inner;
      }
      if (tok.type === "num") return () => tok.value;
      if (tok.type === "id") {
        if (tok.value === "true") return () => !0;
        if (tok.value === "false") return () => !1;
        if (!allowedIds.has(tok.value))
          throw new Error(`Unknown identifier "${tok.value}" (use ${[...allowedIds].join(", ")})`);
        return (ctx) => ctx[tok.value];
      }
      throw new Error(`Unexpected token "${tok.value}"`);
    }
    let fn = parseOr();
    if (pos !== tokens.length) throw new Error(`Unexpected token "${tokens[pos].value}"`);
    return (ctx) => !!fn(ctx);
  }
  function extractReturnExpr(code, fnName) {
    let m = new RegExp(`function\\s+${fnName}\\s*\\([^)]*\\)\\s*\\{\\s*return\\s+([^;\\n}]+)\\s*;?\\s*\\}`).exec(code);
    if (!m) throw new Error(`Keep \`function ${fnName}(...) { return ...; }\` intact (<= 6 lines).`);
    return m[1].trim();
  }
  function evaluateLiveGuardCode(sourceCode = DEFAULT_GUARD_CODE) {
    let req = { euPinned: !0, slaMs: 180 }, allowed = /* @__PURE__ */ new Set(["pop.inEU", "req.euPinned", "pop.simP99Ms", "pop.score"]);
    if (String(sourceCode || "").trim().split(`
`).length > 8)
      return { ok: !1, error: "Keep the guard snippet to <= 6 lines so every invariant stays auditable." };
    try {
      let preExpr = extractReturnExpr(sourceCode, "preFilter"), postExpr = extractReturnExpr(sourceCode, "postVerify"), preFn = compileSafePredicate(preExpr, allowed), postFn = compileSafePredicate(postExpr, allowed), legalPool = EDGE_FUNNEL_POOL.filter(
        (pop) => preFn({
          "pop.inEU": pop.inEU,
          "req.euPinned": req.euPinned,
          "pop.simP99Ms": pop.simP99Ms,
          "pop.score": pop.score
        })
      ), ranked = [...legalPool].sort((a, b) => b.score - a.score), topRanked = ranked[0] || null, shortlist = ranked.slice(0, 3), verifiedPool = shortlist.filter(
        (pop) => postFn({
          "pop.inEU": pop.inEU,
          "req.euPinned": req.euPinned,
          "pop.simP99Ms": pop.simP99Ms,
          "pop.score": pop.score
        })
      ), shipped = verifiedPool[0] || null, shippedRankIndex = shipped ? ranked.findIndex((p) => p.id === shipped.id) + 1 : 0, residencyViolationShipped = !!(shipped && !shipped.inEU && req.euPinned), slaViolationShipped = !!(shipped && shipped.simP99Ms > req.slaMs), trulySafe = !!(shipped && !residencyViolationShipped && !slaViolationShipped), rescued = !!(shipped && topRanked && shipped.id !== topRanked.id), ahaMessage = "";
      return shipped ? residencyViolationShipped ? ahaMessage = `Data-Residency Breach: bypassing preFilter let the ranker ship ${shipped.id} (${shipped.name}) at rank #${shippedRankIndex}.` : slaViolationShipped ? ahaMessage = `Tail-Latency SLA Breach: postVerify allowed ${shipped.id} (${shipped.name}) at p99 = ${shipped.simP99Ms} ms (> 180 ms contract SLA).` : rescued ? ahaMessage = `Rank #${shippedRankIndex} (${shipped.id}, p99 ${shipped.simP99Ms} ms) was the first shortlisted PoP to pass. Your post-check rejected ${shortlist.slice(0, shippedRankIndex - 1).map((p) => p.id).join(", ")}.` : ahaMessage = `Verified Clean: ${shipped.id} (${shipped.name}) satisfied both EU residency and p99 = ${shipped.simP99Ms} ms ≤ 180 ms.` : ahaMessage = legalPool.length === 0 ? "The pre-filter removed every PoP. Hold the request." : `None of the ${shortlist.length} shortlisted PoPs passed your post-check. Hold the request.`, {
        ok: !0,
        totalCount: EDGE_FUNNEL_POOL.length,
        preMaskCount: legalPool.length,
        blockedPreCount: EDGE_FUNNEL_POOL.length - legalPool.length,
        topRanked,
        checkedCount: shortlist.length,
        verifiedCount: verifiedPool.length,
        shipped,
        shippedRankIndex,
        rescued,
        missingGearShipped: residencyViolationShipped,
        lumbarOverloadShipped: slaViolationShipped,
        trulySafe,
        ahaMessage
      };
    } catch (err) {
      return { ok: !1, error: err.message || "Syntax error in guard expression." };
    }
  }
  function simulateGuardSandwich({
    domain = "edge",
    preMaskOn = !0,
    postVerifierOn = !0,
    failureMode = "model_miss",
    // "model_miss" | "host_apply_bug"
    retrainOnFailure = !1
  } = {}) {
    let scenario = GUARD_SCENARIOS[domain] || GUARD_SCENARIOS.edge, trace = [], preEvaluated = scenario.candidates.map((cand) => {
      let blockedByPreMask = preMaskOn && !cand.preMaskLegal;
      return {
        ...cand,
        blockedByPreMask
      };
    }), admissiblePool = preEvaluated.filter((c) => !c.blockedByPreMask);
    trace.push({
      stage: "Stage 1 — Deterministic Pre-Filter Guard",
      status: preMaskOn ? "ACTIVE" : "BYPASSED",
      detail: preMaskOn ? `Pruned ${preEvaluated.length - admissiblePool.length} illegal option (${scenario.candidates[0].id}) before scoring.` : `OFF: Illegal option ${scenario.candidates[0].id} entered scoring with top raw score ${scenario.candidates[0].modelScore.toFixed(2)}.`
    });
    let orderedRanked = [...admissiblePool].sort((a, b) => b.modelScore - a.modelScore);
    failureMode === "host_apply_bug" && (orderedRanked = [...admissiblePool].map((c) => c.id.endsWith("-C") ? { ...c, modelScore: 0.93 } : c.id.endsWith("-B") ? { ...c, modelScore: 0.85 } : c).sort((a, b) => b.modelScore - a.modelScore));
    let firstChoice = orderedRanked[0];
    trace.push({
      stage: "Stage 2 — Sub-1ms Local Ranker",
      status: "RANKED",
      detail: `Top-ranked legal candidate: ${firstChoice.id} (${firstChoice.name}, score ${firstChoice.modelScore.toFixed(2)}).`
    });
    let firstAttemptViolation = null;
    firstChoice.preMaskLegal ? failureMode === "host_apply_bug" && firstChoice.id.endsWith("-C") ? firstAttemptViolation = {
      constraint_id: firstChoice.hostBugConstraintId,
      observed: firstChoice.hostBugObserved,
      limit: firstChoice.projectedLimit,
      step_index: scenario.stepIndex,
      origin: "HOST_APPLY_DEFECT",
      bugNote: firstChoice.hostBugDetail
    } : firstChoice.postLegalClean || (firstAttemptViolation = {
      constraint_id: firstChoice.postConstraintId,
      observed: firstChoice.projectedObserved,
      limit: firstChoice.projectedLimit,
      step_index: scenario.stepIndex,
      origin: "MODEL_RANKING_MISS"
    }) : firstAttemptViolation = {
      constraint_id: firstChoice.preMaskReason.split(":")[0],
      observed: "ILLEGAL_PRECONDITION",
      limit: "REQUIRED",
      step_index: scenario.stepIndex,
      origin: "MISSING_PRE_MASK"
    };
    let shippedCandidate = firstChoice, shippedSafe = firstAttemptViolation === null, guardDiff = null, rescuedByCandidate2 = !1;
    if (firstAttemptViolation)
      if (guardDiff = {
        constraint_id: firstAttemptViolation.constraint_id,
        observed: firstAttemptViolation.observed,
        limit: firstAttemptViolation.limit,
        step_index: firstAttemptViolation.step_index
      }, postVerifierOn)
        if (firstAttemptViolation.origin === "HOST_APPLY_DEFECT")
          shippedCandidate = orderedRanked.find((c) => c.id.endsWith("-D")) || orderedRanked[1], shippedSafe = !0, rescuedByCandidate2 = !0, trace.push({
            stage: "Post-Verifier & Execution Fidelity Check",
            status: "CAUGHT_HOST_BUG",
            detail: `Caught ${guardDiff.constraint_id} (${guardDiff.observed} > ${guardDiff.limit}). Flagged HOST_APPLY_DEFECT (train_eligible=false) because ${firstChoice.id} satisfied ${firstChoice.projectedObserved} ≤ ${firstChoice.projectedLimit} prior to exporter column corruption.`
          });
        else {
          let cleanRescue = orderedRanked.find((c) => c.preMaskLegal && c.postLegalClean);
          cleanRescue && (shippedCandidate = cleanRescue, shippedSafe = !0, rescuedByCandidate2 = !0), trace.push({
            stage: "Post-Verifier & Ranked Top-3 Auto-Recovery",
            status: "RECOVERED",
            detail: `Rejected ${firstChoice.id} (${guardDiff.constraint_id}: ${guardDiff.observed} > ${guardDiff.limit}) and auto-recovered on next ranked valid candidate (${shippedCandidate.id}) in 0.02 ms.`
          });
        }
      else
        shippedSafe = !1, trace.push({
          stage: "Post-Verifier",
          status: "BYPASSED",
          detail: `OFF: Hard constraint violation (${guardDiff.constraint_id}: ${guardDiff.observed} > ${guardDiff.limit}) shipped to production.`
        });
    else
      trace.push({
        stage: "Post-Verifier",
        status: "VERIFIED_CLEAN",
        detail: `${firstChoice.id} passed all downstream invariants (${firstChoice.projectedObserved} ≤ ${firstChoice.projectedLimit}).`
      });
    let classification = failureMode === "host_apply_bug" ? "HOST_APPLY_DEFECT" : "MODEL_RANKING_MISS", classificationLabel = failureMode === "host_apply_bug" ? "Serialization Bug" : "Model Ranking Miss", trainEligible = classification === "MODEL_RANKING_MISS", nextWeekModelAccuracy = 91.5, trainingVerdict = "Clean ledger: only verified MODEL_RANKING_MISS repair pairs enter training.";
    return retrainOnFailure && classification === "HOST_APPLY_DEFECT" ? (nextWeekModelAccuracy = 61.2, trainingVerdict = "Poisoned Ranker (91.5% → 61.2%): retraining penalized the ranker for choosing a valid candidate (C) whose metrics were corrupted downstream by a host exporter column-shift bug.") : retrainOnFailure && classification === "MODEL_RANKING_MISS" ? (nextWeekModelAccuracy = 95.8, trainingVerdict = "Healthy Repair Pair (91.5% → 95.8%): logging (failed_B → verified_C) teaches the ranker to anticipate the 180 ms SLA or 180 MB RAM cap on future requests.") : !retrainOnFailure && classification === "HOST_APPLY_DEFECT" && (nextWeekModelAccuracy = 93.4, trainingVerdict = `Excluded corrupted ${firstChoice.id} record from ranker training: ${firstChoice.id} was valid in memory (${firstChoice.projectedObserved} ≤ ${firstChoice.projectedLimit}), then a CSV serializer column-shift defect corrupted its exported file to ${guardDiff ? guardDiff.observed : "breach"} (> ${firstChoice.projectedLimit})—so the post-export verifier rejected the corrupted output, failed over to ${shippedCandidate.id}, and preserved 93.4% ranker accuracy.`), {
      scenario,
      preMaskOn,
      postVerifierOn,
      failureMode,
      retrainOnFailure,
      candidates: preEvaluated,
      orderedRanked,
      firstChoice,
      shippedCandidate,
      shippedSafe,
      rescuedByCandidate2,
      guardDiff,
      classification,
      classificationLabel,
      trainEligible,
      nextWeekModelAccuracy,
      trainingVerdict,
      trace
    };
  }

  // engines/coldstart-swiper.js
  var FEATURE_AXES = [
    { key: "intervalRest", label: "Headroom Buffer ≥ 30%", shortLabel: "Headroom ≥ 30%" },
    { key: "cyclingLoad", label: "Replica Proximity (Unpinned)", shortLabel: "Replica Proximity" },
    { key: "barbellBias", label: "Co-Partitioned / Zero-Shuffle", shortLabel: "Co-Partitioned" },
    { key: "highSkillGym", label: "Speculative Hedged Retry", shortLabel: "Hedged Retry" },
    { key: "shortSprint", label: "Warm Read-Through Cache", shortLabel: "Warm Cache" }
  ], INTERVIEW_PAIRS = [
    {
      round: 1,
      phase: "Rounds 1–2 · Coarse Archetype Sweep",
      controlledVariable: "Execution topology (Buffered In-Memory Hash vs Unbuffered Disk Spill)",
      context: "OLAP Query · 180 ms SLA · 64 MB Worker Memory Budget (fits initial coarse topology direction)",
      cardA: {
        id: "R1-A",
        title: "Co-Partitioned Hash Join + 35% RAM Headroom",
        loadLabel: "135 ms Timeout",
        loadLb: 135,
        movements: ["Hash Join", "Hedged Retry", "In-Region"],
        features: { intervalRest: 1, cyclingLoad: 1, barbellBias: 1, highSkillGym: 0.5, shortSprint: 0 },
        summary: "Build hash table on small dimension in-region with 35% memory headroom and 135 ms hedged retry"
      },
      cardB: {
        id: "R1-B",
        title: "Unbuffered Full-Cluster Sort-Merge Scan",
        loadLabel: "95 ms Timeout",
        loadLb: 95,
        movements: ["In-Region", "Disk Spill"],
        features: { intervalRest: 0, cyclingLoad: 1, barbellBias: 0.4, highSkillGym: 0, shortSprint: 0 },
        summary: "Stream all partitions through external sort with zero memory buffer reserve"
      }
    },
    {
      round: 2,
      phase: "Rounds 1–2 · Coarse Archetype Sweep",
      controlledVariable: "Cache locality vs cross-region speculative fan-out",
      context: "Edge API Read · 180 ms SLA · Multi-Region Active-Active",
      cardA: {
        id: "R2-A",
        title: "In-Region Warm Cache + Co-Located Replica",
        loadLabel: "135 ms Timeout",
        loadLb: 135,
        movements: ["Warm Cache", "In-Region"],
        features: { intervalRest: 0, cyclingLoad: 1, barbellBias: 1, highSkillGym: 0, shortSprint: 1 },
        summary: "Read local L2 cache → single co-located read replica (0 cross-region hops)"
      },
      cardB: {
        id: "R2-B",
        title: "3-Region Speculative Fan-Out Quorum",
        loadLabel: "No Local Cache",
        loadLb: 0,
        movements: ["Cross-Region", "Hedged Retry", "Quorum"],
        features: { intervalRest: 0, cyclingLoad: 0, barbellBias: 0, highSkillGym: 1, shortSprint: 0 },
        summary: "Issue simultaneous hedged reads to 3 continents and take fastest response (3x network amplification)"
      }
    },
    {
      round: 3,
      phase: "Rounds 3–6 · Controlled Twin (1 Variable Flipped)",
      controlledVariable: "ONLY Timeout Threshold flipped (135 ms vs 165 ms; identical topology & headroom)",
      context: "Identical dual-PoP topology, partition layout, and headroom — isolates circuit-breaker cutoff preference",
      cardA: {
        id: "R3-A",
        title: "Dual-PoP 60/40 Route — 135 ms Cutoff",
        loadLabel: "135 ms Cutoff",
        loadLb: 135,
        movements: ["In-Region", "Hash Join"],
        features: { intervalRest: 1, cyclingLoad: 1, barbellBias: 1, highSkillGym: 0, shortSprint: 0.4 },
        summary: "60/40 in-region load split with 30% queue headroom and 135 ms circuit-breaker cutoff"
      },
      cardB: {
        id: "R3-B",
        title: "Dual-PoP 60/40 Route — 165 ms Cutoff",
        loadLabel: "165 ms Cutoff",
        loadLb: 165,
        movements: ["In-Region", "Hash Join"],
        features: { intervalRest: 1, cyclingLoad: 0.4, barbellBias: 1, highSkillGym: 0, shortSprint: 0.4 },
        summary: "60/40 in-region load split with 30% queue headroom and looser 165 ms circuit-breaker cutoff"
      }
    },
    {
      round: 4,
      phase: "Rounds 3–6 · Controlled Twin (1 Variable Flipped)",
      controlledVariable: "ONLY Queue Headroom Buffer flipped (30% Reserve vs 0% Saturated)",
      context: "Identical operators, data locality, and hedged retry policy",
      cardA: {
        id: "R4-A",
        title: "Admission-Capped Worker Pool (30% Headroom)",
        loadLabel: "155 ms Budget",
        loadLb: 155,
        movements: ["Backpressure", "Hedged Retry"],
        features: { intervalRest: 1, cyclingLoad: 0.8, barbellBias: 0.8, highSkillGym: 1, shortSprint: 0.5 },
        summary: "Cap worker concurrency at 70% utilization so burst queues stay below the queueing tail cliff"
      },
      cardB: {
        id: "R4-B",
        title: "Uncapped Worker Pool (100% Utilization)",
        loadLabel: "155 ms Budget",
        loadLb: 155,
        movements: ["Unbounded Queue", "Hedged Retry"],
        features: { intervalRest: 0, cyclingLoad: 0.8, barbellBias: 0.8, highSkillGym: 1, shortSprint: 0.5 },
        summary: "Accept all burst concurrency onto primary workers with zero headroom reserve"
      }
    },
    {
      round: 5,
      phase: "Rounds 3–6 · Controlled Twin (1 Variable Flipped)",
      controlledVariable: "ONLY Speculative Hedged Retry flipped (Hedged ON vs Single-Shot)",
      context: "Identical in-region co-partitioned execution and 135 ms cutoff",
      cardA: {
        id: "R5-A",
        title: "Co-Partitioned Plan + p95 Hedged Retry",
        loadLabel: "135 ms Cutoff",
        loadLb: 135,
        movements: ["Hedged Retry", "Hash Join"],
        features: { intervalRest: 0.5, cyclingLoad: 1, barbellBias: 0.8, highSkillGym: 1, shortSprint: 0.8 },
        summary: "Fire backup replica request if primary exceeds p95 (adds 5% load, cuts p99 tail)"
      },
      cardB: {
        id: "R5-B",
        title: "Co-Partitioned Plan + Single-Attempt Only",
        loadLabel: "135 ms Cutoff",
        loadLb: 135,
        movements: ["Single-Shot", "Hash Join"],
        features: { intervalRest: 0.5, cyclingLoad: 1, barbellBias: 0.8, highSkillGym: 0.2, shortSprint: 0.8 },
        summary: "Zero speculative traffic amplification; rely strictly on primary replica"
      }
    },
    {
      round: 6,
      phase: "Rounds 3–6 · Threshold-Offset Calibration Probe",
      controlledVariable: "Right topology, overly loose 165 ms hedged-retry cutoff",
      context: "Attach 'Threshold Offset (-25 ms)' and Pick Option A to tighten the hedged cutoff (165 → 140 ms) without penalizing the strategy",
      cardA: {
        id: "R6-A",
        title: "Buffered In-Region Plan @ 165 ms Hedged Cutoff",
        loadLabel: "165 ms Hedged",
        loadLb: 165,
        movements: ["In-Region", "Speculative Retry"],
        features: { intervalRest: 1, cyclingLoad: 0.2, barbellBias: 1, highSkillGym: 0, shortSprint: 0.5 },
        summary: "Co-partitioned in-region execution with 30% headroom, hedged-retry cutoff set loose at 165 ms"
      },
      cardB: {
        id: "R6-B",
        title: "Cold Cross-Region Batch Fallback",
        loadLabel: "Best-Effort",
        loadLb: 0,
        movements: ["Cross-Region", "Batch Queue"],
        features: { intervalRest: 0.4, cyclingLoad: 0, barbellBias: 0, highSkillGym: 0, shortSprint: 0 },
        summary: "Defer request to asynchronous cross-region batch worker pool"
      }
    },
    {
      round: 7,
      phase: "Rounds 7–8 · Active Tie-Break Probe",
      controlledVariable: "Trading off Headroom Buffer against Warm Cache Locality",
      context: "Option A has 30% Headroom (cold cache); Option B has Warm Cache (92% CPU load)",
      cardA: {
        id: "R7-A",
        title: "Headroom-Protected Standby Replica (Cold Cache)",
        loadLabel: "Standby Pool",
        loadLb: 0,
        movements: ["Backpressure", "In-Region", "Hedged Retry"],
        features: { intervalRest: 1, cyclingLoad: 0, barbellBias: 0, highSkillGym: 0.6, shortSprint: 0.6 },
        summary: "Route to lightly loaded 35%-utilization standby pool with unprimed L2 cache"
      },
      cardB: {
        id: "R7-B",
        title: "Hot-Cache Primary Pool (92% Utilization)",
        loadLabel: "115 ms Cutoff",
        loadLb: 115,
        movements: ["Warm Cache", "Hash Join"],
        features: { intervalRest: 0, cyclingLoad: 1, barbellBias: 1, highSkillGym: 0, shortSprint: 1 },
        summary: "Route to 98%-hit-rate primary cache running near 92% CPU saturation"
      }
    },
    {
      round: 8,
      phase: "Rounds 7–8 · False-Veto Conflict Audit",
      controlledVariable: "Testing ≤ 2.0% False-Veto Protection against Round 1 selections",
      context: "Select 'Hard Veto — Never Allow Rejected Operator' and pick Option B. Would banning Hash Join also rule out previously approved plans?",
      cardA: {
        id: "R8-A",
        title: "Buffered Co-Partitioned Hash Plan",
        loadLabel: "135 ms Cutoff",
        loadLb: 135,
        movements: ["Hash Join", "Hedged Retry"],
        features: { intervalRest: 1, cyclingLoad: 1, barbellBias: 0.9, highSkillGym: 0.4, shortSprint: 0.7 },
        summary: "Co-partitioned hash execution with 30% headroom and bounded p95 hedged retry"
      },
      cardB: {
        id: "R8-B",
        title: "Unbuffered Speculative Fan-Out",
        loadLabel: "Unbounded",
        loadLb: 0,
        movements: ["Fan-Out", "Hedged Retry", "In-Region"],
        features: { intervalRest: 0, cyclingLoad: 0, barbellBias: 0, highSkillGym: 1, shortSprint: 0 },
        summary: "Broadcast speculative fan-out across all replicas with zero queue reserve"
      }
    }
  ];
  function compileInterviewState(events = []) {
    let weights = {
      intervalRest: 0,
      cyclingLoad: 0,
      barbellBias: 0,
      highSkillGym: 0,
      shortSprint: 0
    }, personalCleanAnchorLb = 135, personalThrusterAnchorLb = 165, doseAdjustments = [], chosenCards = [], vetoAudits = [], directedEdges = 0, tiePairs = 0;
    for (let ev of events) {
      let pair = INTERVIEW_PAIRS.find((p) => p.round === ev.round);
      if (pair && (ev.action === "pick_a" ? (chosenCards.push({ round: pair.round, card: pair.cardA }), directedEdges += 1) : ev.action === "pick_b" ? (chosenCards.push({ round: pair.round, card: pair.cardB }), directedEdges += 1) : ev.action === "tie" && (chosenCards.push({ round: pair.round, card: pair.cardA }), chosenCards.push({ round: pair.round, card: pair.cardB }), tiePairs += 1), ev.tag === "dose_nudge")) {
        let targetCard = ev.action === "pick_b" ? pair.cardB : pair.cardA, nudgedLb = Math.max(75, targetCard.loadLb - 25);
        targetCard.movements.includes("Speculative Retry") ? personalThrusterAnchorLb = nudgedLb : targetCard.loadLb > 0 && (personalCleanAnchorLb = nudgedLb), doseAdjustments.push({
          round: pair.round,
          cardId: targetCard.id,
          fromLb: targetCard.loadLb,
          toLb: nudgedLb,
          note: `The cutoff moved from ${targetCard.loadLb} to ${nudgedLb} ms. The plan you picked still counts as a win.`
        });
      }
    }
    let lr = 0.45, l2 = 0.08;
    for (let epoch = 0; epoch < 12; epoch++)
      for (let ev of events) {
        let pair = INTERVIEW_PAIRS.find((p) => p.round === ev.round);
        if (!pair) continue;
        let scoreA = dotFeatures(weights, pair.cardA.features, ev.tag === "dose_nudge" && ev.action !== "pick_b"), scoreB = dotFeatures(weights, pair.cardB.features, ev.tag === "dose_nudge" && ev.action === "pick_b"), probA = 1 / (1 + Math.exp(-(scoreA - scoreB)));
        if (ev.action === "pick_a" || ev.action === "pick_b") {
          let grad = (ev.action === "pick_a" ? 1 : 0) - probA;
          for (let axis of FEATURE_AXES) {
            let k = axis.key, featA = effectiveFeature(pair.cardA.features, k, ev.tag === "dose_nudge" && ev.action !== "pick_b"), featB = effectiveFeature(pair.cardB.features, k, ev.tag === "dose_nudge" && ev.action === "pick_b");
            weights[k] += lr * (grad * (featA - featB) - l2 * weights[k]);
          }
        } else if (ev.action === "tie")
          for (let axis of FEATURE_AXES) {
            let k = axis.key, shared = 0.5 * (pair.cardA.features[k] + pair.cardB.features[k]);
            weights[k] += 0.08 * (shared - 0.3) - 0.02 * weights[k];
          }
        else if (ev.action === "pass_both")
          for (let axis of FEATURE_AXES) {
            let k = axis.key, avg = 0.5 * (pair.cardA.features[k] + pair.cardB.features[k]);
            weights[k] -= 0.15 * avg;
          }
      }
    for (let ev of events) {
      if (ev.tag !== "hard_veto") continue;
      let pair = INTERVIEW_PAIRS.find((p) => p.round === ev.round);
      if (!pair) continue;
      let directional = ev.action === "pick_a" || ev.action === "pick_b", accepted = ev.action === "pick_b" ? pair.cardB : pair.cardA, rejected = ev.action === "pick_b" ? pair.cardA : pair.cardB, movement = directional && rejected.movements.find((op) => !accepted.movements.includes(op)), prior = chosenCards.filter((c) => c.round < pair.round);
      if (!movement || !prior.length) {
        vetoAudits.push({
          round: pair.round,
          movement: movement || null,
          falseVetoPct: null,
          status: "INSUFFICIENT_EVIDENCE",
          code: "HOLD_PROPOSED_VETO",
          explanation: directional ? movement ? `The proposed veto would ban ${movement}. There are no earlier approved plans to test it against.` : "Both plans use the same operators. This choice gives no distinct operator to ban." : "A veto needs one accepted and one rejected plan. Pick A or B to propose a rule."
        });
        continue;
      }
      let blocked = prior.filter((c) => c.card.movements.includes(movement)), rate = 100 * blocked.length / prior.length, demote = rate > 2;
      vetoAudits.push({
        round: pair.round,
        movement,
        blockedCount: blocked.length,
        priorCount: prior.length,
        falseVetoPct: Number(rate.toFixed(1)),
        status: demote ? "DEMOTED_TO_SOFT_FEATURE" : "PROMOTED_TO_TIER0_PREMASK",
        code: demote ? "OVER_ZEALOUS_GUARD_FALSE_VETO" : "AUDIT_WITHIN_FALSE_VETO_LIMIT",
        explanation: `Banning ${movement} would block ${blocked.length} of ${prior.length} earlier approved plans (${rate.toFixed(1)}%). ${blocked.length ? "Blocked: " + blocked.map((c) => c.card.id).join(", ") + ". " : ""}${demote ? "That exceeds the 2% ceiling. Keep it as a ranking preference." : "The proposed veto passes the 2% ceiling on these examples."}`
      });
    }
    let concordant = 0, directionalTotal = 0;
    for (let ev of events) {
      if (ev.action !== "pick_a" && ev.action !== "pick_b") continue;
      let pair = INTERVIEW_PAIRS.find((p) => p.round === ev.round);
      if (!pair) continue;
      directionalTotal += 1;
      let sA = dotFeatures(weights, pair.cardA.features, ev.tag === "dose_nudge" && ev.action !== "pick_b"), sB = dotFeatures(weights, pair.cardB.features, ev.tag === "dose_nudge" && ev.action === "pick_b");
      (ev.action === "pick_a" && sA >= sB || ev.action === "pick_b" && sB >= sA) && (concordant += 1);
    }
    let concordancePct = directionalTotal === 0 ? null : Number((concordant / directionalTotal * 100).toFixed(1));
    return {
      weights,
      personalCleanAnchorLb,
      personalThrusterAnchorLb,
      doseAdjustments,
      vetoAudits,
      directedEdges,
      tiePairs,
      answeredCount: events.length,
      concordancePct
    };
  }
  function effectiveFeature(features, key, hasDoseNudge) {
    return hasDoseNudge && key === "cyclingLoad" ? 1 : Number(features[key] || 0);
  }
  function dotFeatures(weights, features, hasDoseNudge) {
    let sum = 0;
    for (let axis of FEATURE_AXES)
      sum += weights[axis.key] * effectiveFeature(features, axis.key, hasDoseNudge);
    return sum;
  }

  // engines/cascade-bakeoff.js
  var GROUP_IDS = Array.from({ length: 32 }, (_, i) => `GROUP_${String(i + 1).padStart(2, "0")}`), hashRanks = new Map(GROUP_IDS.map((id) => [id, sha256Hex(id)]).sort((a, b) => a[1].localeCompare(b[1])).map(([id], rank) => [id, rank]));
  function deterministicGroupBucket(id, numFolds = 4) {
    return (hashRanks.get(id) ?? parseInt(sha256Hex(String(id)).slice(0, 8), 16)) % numFolds;
  }
  function mulberry325(seed) {
    let a = seed >>> 0;
    return function() {
      a |= 0, a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function generateCascadeCorpus(regime = "coupled_3way_interaction") {
    let records = [];
    for (let g = 1; g <= 32; g++) {
      let groupId = `GROUP_${String(g).padStart(2, "0")}`, revBaseTimestamp = 17e8 + g * 86400;
      for (let step = 0; step < 8; step++) {
        let priorityBin = step % 3, trafficBin = (g + step * 2) % 3, skewRatio = (g * 3 + step * 7) % 10 / 10, structuralWinner;
        regime === "coarse_2d_signal" ? structuralWinner = (priorityBin * 2 + trafficBin) % 3 : priorityBin === 2 && skewRatio >= 0.5 ? structuralWinner = 2 : trafficBin === 2 && skewRatio < 0.5 ? structuralWinner = 1 : structuralWinner = (priorityBin + trafficBin) % 3;
        let oracleWinner = (g * 7 + step * 3) % 10 === 0 ? (structuralWinner + 1) % 3 : structuralWinner;
        records.push({
          recordId: `${groupId}_S${step + 1}`,
          groupId,
          stepIndex: step,
          capturedAt: revBaseTimestamp + step * 600,
          priorityBin,
          trafficBin,
          crewFatigue: skewRatio,
          oracleWinner
        });
      }
    }
    return records;
  }
  var gridKey = (row) => `${row.priorityBin}:${row.trafficBin}`, cacheKey = (row) => `${row.groupId}:${gridKey(row)}`, leafKey = (row) => `${gridKey(row)}:${row.crewFatigue >= 0.5}`;
  function countWinner(table2, key, winner) {
    table2.has(key) || table2.set(key, [0, 0, 0]), table2.get(key)[winner]++;
  }
  function majority(counts2, fallback) {
    return counts2 ? counts2.indexOf(Math.max(...counts2)) : fallback;
  }
  function fitCascade(train) {
    let history = /* @__PURE__ */ new Map(), grid2 = /* @__PURE__ */ new Map(), leaves = /* @__PURE__ */ new Map();
    for (let row of [...train].sort((a, b) => a.capturedAt - b.capturedAt)) {
      let key = cacheKey(row);
      history.has(key) || history.set(key, []), history.get(key).push({ at: row.capturedAt, winner: row.oracleWinner }), countWinner(grid2, gridKey(row), row.oracleWinner), countWinner(leaves, leafKey(row), row.oracleWinner);
    }
    return function(row) {
      let rule = row.priorityBin === 2 ? 2 : 0, prior;
      for (let entry of history.get(cacheKey(row)) || []) {
        if (entry.at >= row.capturedAt) break;
        prior = entry;
      }
      let table2 = majority(grid2.get(gridKey(row)), rule), tree = majority(leaves.get(leafKey(row)), table2);
      return [rule, prior?.winner ?? rule, table2, tree];
    };
  }
  function score(rows, predict) {
    let hits = [0, 0, 0, 0], liftsByGroup = /* @__PURE__ */ new Map();
    for (let row of rows) {
      let correct = predict(row).map((winner, tier) => {
        let hit = +(winner === row.oracleWinner);
        return hits[tier] += hit, hit;
      }), group = liftsByGroup.get(row.groupId) ?? { count: 0, lift: 0 };
      group.count++, group.lift += correct[3] - correct[2], liftsByGroup.set(row.groupId, group);
    }
    return { hits, pct: hits.map((n) => Number((100 * n / rows.length).toFixed(1))), liftsByGroup };
  }
  var TIER_INFO = [
    { tier: "T0", shortName: "Heuristic Rule", shortLabel: "T0 · Rule", latencyMs: 2e-3, sizeKb: 0.4 },
    { tier: "T1a", shortName: "Prior episode cache + fallback rule", shortLabel: "T1a · Cache / rule", latencyMs: 5e-3, sizeKb: 4.2 },
    { tier: "T1b", shortName: "2D Lookup Table", shortLabel: "T1b · 2D Table", latencyMs: 0.01, sizeKb: 1.8 },
    { tier: "T2", shortName: "Three-feature Tree", shortLabel: "T2 · Tree", latencyMs: 0.03, sizeKb: 18.4 }
  ];
  function runCascadeBakeoff({ leakageMode = "strict_group_split", regime = "coupled_3way_interaction" } = {}) {
    let records = generateCascadeCorpus(regime), leaky = leakageMode === "random_row_split", testIds = /* @__PURE__ */ new Set();
    if (leaky) {
      let rng = mulberry325(2471);
      for (let groupId of GROUP_IDS) {
        let shuffled2 = records.filter((r) => r.groupId === groupId).map((r) => [rng(), r.recordId]);
        shuffled2.sort((a, b) => a[0] - b[0]);
        for (let [, id] of shuffled2.slice(0, 2)) testIds.add(id);
      }
    }
    let train = [], test = [];
    for (let row of records)
      ((leaky ? testIds.has(row.recordId) : deterministicGroupBucket(row.groupId) === 0) ? test : train).push(row);
    let trainGroups = new Set(train.map((r) => r.groupId)), testGroups = new Set(test.map((r) => r.groupId)), overlap = [...testGroups].filter((id) => trainGroups.has(id)).length, predict = fitCascade(train), fitted = score(train, predict), heldOut = score(test, predict), tiers = TIER_INFO.map((tier, i) => ({
      ...tier,
      name: tier.shortName,
      trainPct: fitted.pct[i],
      testPct: heldOut.pct[i]
    })), lifts = [...heldOut.liftsByGroup.values()].map((g) => 100 * g.lift / g.count), mean = lifts.reduce((sum, value) => sum + value, 0) / lifts.length, variance = lifts.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (lifts.length - 1), halfWidth = (leaky ? 2.04 : 2.365) * Math.sqrt(variance / lifts.length), lift = Number(mean.toFixed(1)), shipRecommendation;
    if (overlap)
      shipRecommendation = {
        status: "REFUSE_BENCHMARK_LEAKAGE",
        winner: "Hold",
        summary: `${overlap} of ${testGroups.size} test tenants also supplied training rows. These scores describe familiar tenants. Switch to the group split before choosing a ranker for a new tenant.`
      };
    else {
      let promote = mean - halfWidth > 0 && mean > 1.5;
      shipRecommendation = {
        status: promote ? "SHIP_T2" : "SHIP_T1b",
        winner: promote ? "T2 · Three-feature Tree" : "T1b · 2D Lookup Table",
        summary: `On ${test.length} decisions from ${testGroups.size} unseen tenants, the table got ${heldOut.hits[2]} right and the tree got ${heldOut.hits[3]}. The tree’s average lift was ${lift} points (paired group t interval, 95%: ${(mean - halfWidth).toFixed(1)} to ${(mean + halfWidth).toFixed(1)}). ${promote ? "The lift clears zero and exceeds the 1.5-point promotion threshold." : "Keep the cheaper table until an improvement clears zero and exceeds 1.5 points."}`
      };
    }
    return {
      leakageMode,
      regime,
      totalRecords: records.length,
      trainCount: train.length,
      testCount: test.length,
      totalTrainGroups: trainGroups.size,
      totalTestGroups: testGroups.size,
      leakedGroupCount: overlap,
      groupHalfWidthPct: Number(halfWidth.toFixed(1)),
      tiers,
      liftT2OverT1: lift,
      shipRecommendation
    };
  }

  // engines/gbdt-stepper.js
  var GBDT_CANDIDATES = [
    {
      id: "P1",
      shortTag: "Hash (92)",
      label: "Broadcast Hash Join (Target 92)",
      restRatio: 0.5,
      barbellPct: 68,
      lumbar48h: 72,
      targetScore: 92,
      isVerifiedWinnerTie: !0
    },
    {
      id: "P2",
      shortTag: "Merge (92)",
      label: "Co-Partitioned Merge Join (Target 92)",
      restRatio: 0.45,
      barbellPct: 62,
      lumbar48h: 70,
      targetScore: 92,
      isVerifiedWinnerTie: !0
    },
    {
      id: "P3",
      shortTag: "IndexLoop",
      label: "Indexed Nested-Loop Lookup (Target 78)",
      restRatio: 0.25,
      barbellPct: 70,
      lumbar48h: 76,
      targetScore: 78,
      isVerifiedWinnerTie: !1
    },
    {
      id: "P4",
      shortTag: "SeqScan",
      label: "Sequential Partition Scan (Target 66)",
      restRatio: 0.35,
      barbellPct: 0,
      lumbar48h: 64,
      targetScore: 66,
      isVerifiedWinnerTie: !1
    },
    {
      id: "P5",
      shortTag: "Shuffle",
      label: "Unbuffered Repartition Shuffle (Target 44)",
      restRatio: 0,
      barbellPct: 65,
      lumbar48h: 80,
      targetScore: 44,
      isVerifiedWinnerTie: !1
    },
    {
      id: "P6",
      shortTag: "HighRAM",
      label: "92%-RAM Hash Build — Spill Risk (Target 38)",
      restRatio: 0.4,
      barbellPct: 92,
      lumbar48h: 84,
      targetScore: 38,
      isVerifiedWinnerTie: !1
    },
    {
      id: "P7",
      shortTag: "CrossJoin",
      label: "Cross-Region Cartesian Join (Target 18)",
      restRatio: 0.1,
      barbellPct: 88,
      lumbar48h: 98,
      targetScore: 18,
      isVerifiedWinnerTie: !1
    }
  ], SPLIT_CANDIDATES = [
    { feature: "restRatio", threshold: 0.3, question: "headroom >= 0.30" },
    { feature: "restRatio", threshold: 0.42, question: "headroom >= 0.42" },
    { feature: "restRatio", threshold: 0.48, question: "headroom >= 0.48" },
    { feature: "barbellPct", threshold: 80, question: "ram_pct >= 80%" },
    { feature: "barbellPct", threshold: 30, question: "idx_sel >= 30%" },
    { feature: "lumbar48h", threshold: 82, question: "skew >= 82" }
  ];
  function fitDepth2Tree(items, residuals) {
    let bestGain = -1 / 0, bestTree = null;
    for (let rootSplit of SPLIT_CANDIDATES) {
      let leftIdx = [], rightIdx = [];
      for (let i = 0; i < items.length; i++)
        items[i][rootSplit.feature] >= rootSplit.threshold ? rightIdx.push(i) : leftIdx.push(i);
      if (leftIdx.length === 0 || rightIdx.length === 0) continue;
      let leftBranch = bestSingleSplit(items, residuals, leftIdx), rightBranch = bestSingleSplit(items, residuals, rightIdx), sseAfter = leftBranch.sse + rightBranch.sse, totalMean = meanOfIndices(residuals, items.map((_, idx) => idx)), gain = items.reduce((acc, _, idx) => acc + Math.pow(residuals[idx] - totalMean, 2), 0) - sseAfter;
      gain > bestGain && (bestGain = gain, bestTree = {
        q1: rootSplit,
        ifNoQ2: leftBranch.split,
        ifYesQ3: rightBranch.split,
        predict(item) {
          return item[rootSplit.feature] >= rootSplit.threshold ? rightBranch.predict(item) : leftBranch.predict(item);
        },
        describeChecklist() {
          return [
            `if (${rootSplit.question}):`,
            `  true  → ${rightBranch.summary}`,
            `  false → ${leftBranch.summary}`
          ];
        }
      });
    }
    return bestTree;
  }
  function bestSingleSplit(items, residuals, indices) {
    let fallbackMean = meanOfIndices(residuals, indices), best = {
      sse: indices.reduce((acc, i) => acc + Math.pow(residuals[i] - fallbackMean, 2), 0),
      split: null,
      summary: `leaf ${formatSigned(fallbackMean)}`,
      predict: () => fallbackMean
    };
    if (indices.length < 2) return best;
    for (let sp of SPLIT_CANDIDATES) {
      let noIdx = indices.filter((i) => items[i][sp.feature] < sp.threshold), yesIdx = indices.filter((i) => items[i][sp.feature] >= sp.threshold);
      if (noIdx.length === 0 || yesIdx.length === 0) continue;
      let mNo = meanOfIndices(residuals, noIdx), mYes = meanOfIndices(residuals, yesIdx), sse = noIdx.reduce((a, i) => a + Math.pow(residuals[i] - mNo, 2), 0) + yesIdx.reduce((a, i) => a + Math.pow(residuals[i] - mYes, 2), 0);
      sse < best.sse - 1e-6 && (best = {
        sse,
        split: sp,
        summary: `${sp.question} ? ${formatSigned(mYes)} : ${formatSigned(mNo)}`,
        predict: (item) => item[sp.feature] >= sp.threshold ? mYes : mNo
      });
    }
    return best;
  }
  function meanOfIndices(arr, indices) {
    return indices.length === 0 ? 0 : indices.reduce((sum, idx) => sum + arr[idx], 0) / indices.length;
  }
  function formatSigned(val) {
    let n = Number(val.toFixed(1));
    return n >= 0 ? `+${n}` : `${n}`;
  }
  function runGbdtStepper({
    numTrees = 3,
    learningRate = 0.6,
    lossMode = "multi_valid_zero_tie"
  } = {}) {
    let clampedTrees = Math.max(0, Math.min(5, Math.round(Number(numTrees)))), lr = Math.max(0.1, Math.min(1, Number(learningRate))), effectiveTargets = GBDT_CANDIDATES.map((c) => {
      if (lossMode === "naive_single_label_ce") {
        if (c.id === "P1") return 96;
        if (c.id === "P2") return 32;
      }
      return c.targetScore;
    }), baselineMean = Number(
      (effectiveTargets.reduce((a, b) => a + b, 0) / effectiveTargets.length).toFixed(2)
    ), currentPreds = GBDT_CANDIDATES.map(() => baselineMean), snapshots = [];
    snapshots.push(buildSnapshot(0, null, currentPreds, effectiveTargets, lr, lossMode));
    for (let t = 1; t <= 5; t++) {
      let residuals = effectiveTargets.map((y, i) => y - currentPreds[i]), tree = fitDepth2Tree(GBDT_CANDIDATES, residuals), treeContributions = GBDT_CANDIDATES.map((c) => lr * tree.predict(c));
      currentPreds = currentPreds.map((p, i) => p + treeContributions[i]), snapshots.push(
        buildSnapshot(t, tree, currentPreds, effectiveTargets, lr, lossMode, treeContributions, residuals)
      );
    }
    return {
      selectedStep: clampedTrees,
      learningRate: lr,
      lossMode,
      baselineMean,
      current: snapshots[clampedTrees],
      allSnapshots: snapshots
    };
  }
  function buildSnapshot(step, tree, preds, effectiveTargets, lr, lossMode, treeContributions = null, studiedResiduals = null) {
    let rows = GBDT_CANDIDATES.map((c, i) => {
      let pred = Number(preds[i].toFixed(1)), trueUtility = c.targetScore, residualToTrainTarget = Number((effectiveTargets[i] - preds[i]).toFixed(1)), trueError = Number((trueUtility - preds[i]).toFixed(1));
      return {
        ...c,
        effectiveTarget: effectiveTargets[i],
        prediction: pred,
        residualLeft: residualToTrainTarget,
        trueError,
        lastTreeDelta: treeContributions ? Number(treeContributions[i].toFixed(1)) : 0,
        studiedResidual: studiedResiduals ? Number(studiedResiduals[i].toFixed(1)) : 0
      };
    }), rmseVsTrain = Math.sqrt(
      rows.reduce((acc, r) => acc + Math.pow(r.residualLeft, 2), 0) / rows.length
    ), rmseVsTrueQuality = Math.sqrt(
      rows.reduce((acc, r) => acc + Math.pow(r.trueError, 2), 0) / rows.length
    ), tieGap = Math.abs(rows[0].prediction - rows[1].prediction);
    return {
      step,
      checklistLines: tree ? tree.describeChecklist() : ["Tree #0 Baseline: flat mean prediction across all 7 SQL plans (0 tree splits)."],
      learningRate: lr,
      lossMode,
      rmseVsTrain: Number(rmseVsTrain.toFixed(1)),
      rmseVsTrueQuality: Number(rmseVsTrueQuality.toFixed(1)),
      tieGap: Number(tieGap.toFixed(1)),
      tieDiagnosis: lossMode === "multi_valid_zero_tie" ? `Both verified plans have a target of 92. At step ${step}, the fitted scores are ${rows[0].prediction} for P1 and ${rows[1].prediction} for P2, a gap of ${tieGap.toFixed(1)}.` : `The log assigns 96 to P1 and 32 to P2 even though both earned 92. At step ${step} the same fitter predicts ${rows[0].prediction} for P1 and ${rows[1].prediction} for P2, a gap of ${tieGap.toFixed(1)}.`,
      rows
    };
  }

  // engines/aliasing-traffic-cop.js
  var ALIASING_DOMAINS = {
    edge: {
      id: "edge",
      label: "Cloud Edge Router — Unpinned CDN Cache-Locality Collision",
      fourSensors: ["payload_kb = 64", "client_rtt_ms = 38", "pop_load_pct = 61", "hour_utc = 14"],
      fifthSensorName: "origin_cache_pop",
      twinA: {
        shortName: "Request X",
        name: "Request X (Unpinned Read · Warm in London)",
        fourVector: "[64, 38, 61, 14]",
        fifthValue: '"lhr_warm" (L2 cache hit in London)',
        outcome: "ROUTE VIA lhr (118 ms cache hit vs 242 ms miss)"
      },
      twinB: {
        shortName: "Request Y",
        name: "Request Y (Unpinned Read · Warm in Madrid)",
        fourVector: "[64, 38, 61, 14]",
        fifthValue: '"mad_warm" (L2 cache hit in Madrid)',
        outcome: "ROUTE VIA mad (124 ms cache hit vs 248 ms miss)"
      }
    },
    wod: {
      id: "wod",
      label: "SQL Query Planner — Identical 4-Column Join-Skew Collision",
      fourSensors: ["tables = 4", "rows = 1.2M", "mem_grant_mb = 64", "index = btree"],
      fifthSensorName: "hot_key_skew_p99",
      twinA: {
        shortName: "Query X",
        name: "Query X (Uniform Join-Key Distribution)",
        fourVector: "[4, 1.2M, 64MB, btree]",
        fifthValue: "1.1x (even hash buckets)",
        outcome: "BROADCAST HASH JOIN (14 ms, 0 MB disk spill)"
      },
      twinB: {
        shortName: "Query Y",
        name: "Query Y (99% Single-Tenant Hot-Key Skew)",
        fourVector: "[4, 1.2M, 64MB, btree]",
        fifthValue: "480x (1 key holds 78% of rows)",
        outcome: "SKEW-AWARE MERGE JOIN (Broadcast Hash spills 4,800 ms)"
      }
    }
  };
  function runAliasingLab({
    domain = "edge",
    modelChoice = "fast_gbdt",
    fifthSensorUnlocked = !1,
    conformalMargin = 0.18
  } = {}) {
    let spec = ALIASING_DOMAINS[domain] || ALIASING_DOMAINS.edge, margin = Math.max(0.05, Math.min(0.45, Number(conformalMargin))), sliceAccuracyPct, latencyMs, costPer10kUsd, ceilingStatus, ceilingHeading;
    !fifthSensorUnlocked && modelChoice === "fast_gbdt" ? (sliceAccuracyPct = 50, latencyMs = 0.02, costPer10kUsd = 0, ceilingStatus = "ALIASED_AT_BAYES_CEILING", ceilingHeading = "Capped at 50.0% Bayes Aliasing Limit") : !fifthSensorUnlocked && modelChoice === "giant_llm_same_cols" ? (sliceAccuracyPct = 50, latencyMs = 1840, costPer10kUsd = 180, ceilingStatus = "INFORMATION_CEILING_VIOLATION", ceilingHeading = "Escalation Stall: Same 4 Columns → Same 50.0% Accuracy") : fifthSensorUnlocked && modelChoice === "fast_gbdt" ? (sliceAccuracyPct = 97.2, latencyMs = 0.02, costPer10kUsd = 0, ceilingStatus = "RESOLVED_BY_RICHER_SENSOR", ceilingHeading = `Collision Resolved by Exporting ${spec.fifthSensorName}`) : (sliceAccuracyPct = 97, latencyMs = 1920, costPer10kUsd = 195, ceilingStatus = "UNNECESSARY_LLM_OVERKILL", ceilingHeading = "Redundant Cloud LLM Latency & Cost");
    let routedCases = [
      { id: "Q1", gap: 0.44, aliased: !1, label: "Clear Winner (top1 = 0.88, top2 = 0.44)" },
      { id: "Q2", gap: 0.31, aliased: !1, label: "Moderate Winner (top1 = 0.79, top2 = 0.48)" },
      { id: "Q3", gap: 0.14, aliased: !1, label: "Close Valid Tie (top1 = 0.76, top2 = 0.62)" },
      {
        id: "Q4",
        gap: fifthSensorUnlocked ? 0.52 : 0.01,
        aliased: !fifthSensorUnlocked,
        label: fifthSensorUnlocked ? `Former Collision — Separated by ${spec.fifthSensorName}` : `Identical-Vector Collision (top1 = 0.50, top2 = 0.49, missing ${spec.fifthSensorName})`
      }
    ].map((c) => c.aliased ? {
      ...c,
      setSize: 0,
      route: "ABSTAIN_LAZY_SENSOR_PROBE",
      badge: "Hold & Export Missing Column"
    } : c.gap >= margin ? {
      ...c,
      setSize: 1,
      route: "AUTO_APPLY_SINGLETON",
      badge: "Auto-Apply Top-1"
    } : {
      ...c,
      setSize: 2,
      route: "TOP2_OPERATOR_CARD",
      badge: "Show 1-Click Top-2 Choice Card"
    });
    return {
      spec,
      modelChoice,
      fifthSensorUnlocked,
      conformalMargin: margin,
      sliceAccuracyPct,
      latencyMs,
      costPer10kUsd,
      ceilingStatus,
      ceilingHeading,
      routedCases
    };
  }

  // engines/athlete-cliff.js
  var ATHLETE_TIERS = [
    { pct: 10, tag: "10th %ile · 145 lb Max Clean", clean1RmLb: 145, gymSecPerRep: 6.5 },
    { pct: 25, tag: "25th %ile · 175 lb Max Clean", clean1RmLb: 175, gymSecPerRep: 5.5 },
    { pct: 50, tag: "50th %ile Median · 205 lb Max Clean", clean1RmLb: 205, gymSecPerRep: 4.6 },
    { pct: 75, tag: "75th %ile · 235 lb Max Clean", clean1RmLb: 235, gymSecPerRep: 4 },
    { pct: 90, tag: "90th %ile Contender · 265 lb Max Clean", clean1RmLb: 265, gymSecPerRep: 3.4 },
    { pct: 99, tag: "99th %ile Semifinalist · 305 lb Max Clean", clean1RmLb: 305, gymSecPerRep: 2.9 },
    { pct: 99.9, tag: "99.9th %ile Podium · 340 lb Max Clean", clean1RmLb: 340, gymSecPerRep: 2.5 }
  ];
  function barbellSecondsPerRep(barbellLb, maxCleanLb, cleanReps) {
    let ratio = barbellLb / maxCleanLb;
    if (ratio > 1)
      return { ratio, blockedAtCap: !0, secPerRep: 1 / 0, regime: "0-rep strength wall" };
    let base, regime;
    if (ratio <= 0.65)
      base = 3, regime = "Unbroken touch-and-go sets";
    else if (ratio <= 0.85) {
      let t = (ratio - 0.65) / 0.2;
      base = 3 + 4.5 * Math.pow(t, 1.4), regime = "Short broken sets";
    } else {
      let t = (ratio - 0.85) / 0.15;
      base = 7.5 + 22 * Math.pow(t, 2.2), regime = "Redline single reps with rest pauses";
    }
    let fatigue = 1 + Math.max(0, cleanReps - 15) * 0.012 * Math.pow(ratio, 1.6);
    return { ratio, blockedAtCap: !1, secPerRep: base * fatigue, regime };
  }
  function simulateAthlete(athlete, workout) {
    let { barbellLb = 185, cleanReps = 25, bmuReps = 15 } = workout, lift = barbellSecondsPerRep(barbellLb, athlete.clean1RmLb, cleanReps), pct1Rm = Math.round(lift.ratio * 100), base = { pct: athlete.pct, tag: athlete.tag, clean1RmLb: athlete.clean1RmLb, pct1Rm };
    if (lift.blockedAtCap)
      return {
        ...base,
        blockedReason: `0-rep wall (${barbellLb} lb > ${athlete.clean1RmLb} lb max)`,
        regime: lift.regime,
        finishSec: null
      };
    let barbellSec = cleanReps * lift.secPerRep, gymnasticsSec = bmuReps * athlete.gymSecPerRep * (1 + 0.6 * Math.pow(lift.ratio, 2)), residualSec = bmuReps >= 10 && lift.ratio >= 0.75 ? 15 + 40 * Math.pow(lift.ratio, 2) * (bmuReps / 20) : 4, finishSec = Math.round(20 + barbellSec + gymnasticsSec + residualSec);
    return finishSec > 1200 ? { ...base, blockedReason: "Time-capped at 20:00", regime: lift.regime, finishSec: null } : { ...base, blockedReason: null, regime: lift.regime, finishSec };
  }
  function fitStraightLine(points2) {
    let n = points2.length, mx = points2.reduce((s, p) => s + p.clean1RmLb, 0) / n, my = points2.reduce((s, p) => s + p.finishSec, 0) / n, denom = points2.reduce((s, p) => s + Math.pow(p.clean1RmLb - mx, 2), 0);
    if (denom === 0) return { slope: 0, intercept: my };
    let slope = points2.reduce((s, p) => s + (p.clean1RmLb - mx) * (p.finishSec - my), 0) / denom;
    return { slope, intercept: my - slope * mx };
  }
  function evaluateAnyWod({ barbellLb = 185, cleanReps = 25, bmuReps = 15 } = {}) {
    let workout = { barbellLb, cleanReps, bmuReps }, physicsCurve = ATHLETE_TIERS.map((a) => simulateAthlete(a, workout)), fitPts = physicsCurve.filter((p) => p.finishSec !== null && p.pct1Rm <= 80), enoughComfortable = fitPts.length >= 2;
    enoughComfortable || (fitPts = physicsCurve.filter((p) => p.finishSec !== null));
    let line = fitPts.length >= 2 ? fitStraightLine(fitPts) : { slope: -2.5, intercept: 900 }, fitBasis = enoughComfortable ? "a fit to finishers lifting at most 80% of their maximum" : fitPts.length >= 2 ? "a fit to all finishers" : "a preset line because fewer than two simulated athletes finished", naiveCurve = ATHLETE_TIERS.map((a) => ({
      pct: a.pct,
      tag: a.tag,
      clean1RmLb: a.clean1RmLb,
      pct1Rm: Math.round(barbellLb / a.clean1RmLb * 100),
      blockedReason: null,
      regime: fitBasis,
      finishSec: Math.max(90, Math.round(line.intercept + line.slope * a.clean1RmLb))
    })), fitRange = fitPts.length >= 2 ? `${fitPts[0].clean1RmLb}–${fitPts[fitPts.length - 1].clean1RmLb} lb` : "comfortable athletes";
    return { wod: workout, physicsCurve, naiveCurve, fitBasis, fitRangeLb: fitRange, timeCapSec: 1200 };
  }
  function formatClock(sec) {
    if (sec === null || !Number.isFinite(sec)) return "DNF";
    let s = Math.max(0, Math.round(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  // engines/production-traps.js
  function simulateUpstreamShift({
    step1Model = "v1_baseline",
    upstreamConfidenceGuard = !1
  } = {}) {
    return step1Model === "v1_baseline" ? {
      step1Model,
      upstreamConfidenceGuard,
      step1IsolatedAccuracyPct: 88,
      oracleDownstreamPct: 96,
      freeRunningEndToEndPct: 92,
      mustPrecedeViolationsPct: 1.8,
      diagnosis: "Baseline v1 Accounting: 88.0% Stage-1 exact-match + 8.0% mild Stage-1 misses absorbed by Stage-3 headroom − 4.0% irreducible Stage 2–4 noise = 92.0% 4-stage SLA completion."
    } : upstreamConfidenceGuard ? {
      step1Model,
      upstreamConfidenceGuard,
      step1IsolatedAccuracyPct: 93.2,
      oracleDownstreamPct: 96,
      freeRunningEndToEndPct: 95.2,
      mustPrecedeViolationsPct: 0.4,
      diagnosis: "Guarded Chain Win (95.2%): gating aggressive cuts on Stage-1 margin ≥ 0.85 restores Stage-3 headroom on the 8.7% borderline plans while retaining v2's gains."
    } : {
      step1Model,
      upstreamConfidenceGuard,
      step1IsolatedAccuracyPct: 93.2,
      oracleDownstreamPct: 96,
      freeRunningEndToEndPct: 80.5,
      mustPrecedeViolationsPct: 14.2,
      diagnosis: "Upstream Shift Accounting (80.5%): 100% − 6.8% severe Stage-1 skew misses − 8.7% borderline Stage-1-valid plans whose tighter cuts spill in Stage 3 − 4.0% Stage 2–4 noise = 80.5% end-to-end completion."
    };
  }
  function computeAnchoringAudit({
    uiDefaultKeepRatePct = 84,
    truePolicyQualityPct = 58,
    baselineNoSuggestQualityPct = 62
  } = {}) {
    let keep = Math.max(0, Math.min(100, Number(uiDefaultKeepRatePct))), trueQual = Math.max(0, Math.min(100, Number(truePolicyQualityPct))), controlQual = Math.max(0, Math.min(100, Number(baselineNoSuggestQualityPct))), anchoringBiasPct = Number((keep - trueQual).toFixed(1)), minWrongKeptPct = Math.max(0, anchoringBiasPct), assistedOperatorPct = Number((0.75 * trueQual + 0.25 * controlQual).toFixed(1)), assistedLiftVsControlPct = Number((assistedOperatorPct - controlQual).toFixed(1)), trueLiftVsControlPct = Number((trueQual - controlQual).toFixed(1)), pA = assistedOperatorPct / 100, pC = controlQual / 100, ciHalfWidthPct = Number((1.96 * Math.sqrt(1.87 * (pA * (1 - pA) / 21600 + pC * (1 - pC) / 2400)) * 100).toFixed(1));
    return {
      naiveAcceptancePct: keep,
      truePolicyQualityPct: trueQual,
      assistedOperatorPct,
      controlArmQualityPct: controlQual,
      anchoringBiasPct,
      minWrongKeptPct,
      assistedLiftVsControlPct,
      ciHalfWidthPct,
      trueLiftVsControlPct,
      verdict: assistedLiftVsControlPct < 0 ? `Observed Assisted Deficit (${assistedLiftVsControlPct} ± ${ciHalfWidthPct} pt shift-clustered 95% CI; 800 randomly assigned shifts: 720 assisted vs 80 control × 30 decisions, ρ=0.03, DEFF=1.87): operators keep defaults ${keep}% of the time on a ${trueQual}% model—so at least ${minWrongKeptPct}% of all assisted decisions kept a wrong default—landing assisted accuracy at ${assistedOperatorPct}% vs ${controlQual}% unassisted.` : `Verified Assisted Net Lift (+${assistedLiftVsControlPct} ± ${ciHalfWidthPct} pt shift-clustered 95% CI; 800 randomly assigned shifts: 720 assisted vs 80 control × 30 decisions, ρ=0.03, DEFF=1.87): despite a +${anchoringBiasPct} pt keep-vs-model gap (${keep}% keep vs ${trueQual}% model), assisted accuracy (${assistedOperatorPct}%) beats ${controlQual}% unassisted.`
    };
  }
  var MECHANICAL_STOPPING_RULES = [
    {
      rule: "1. Verifier Validity & Human-Agreement Ceiling",
      cutline: "≥ 95% verifier validity & within 3–5 pts of inter-engineer agreement",
      action: "Stop chasing 100% exact-match on co-optimal ties (where senior engineers only agree 85–92% of the time). Freeze the stage and integrate downstream execution."
    },
    {
      rule: "2. Two-Pass < 2.0 Pt Diminishing-Returns Rule",
      cutline: "2 consecutive pre-registered passes move cluster-level accuracy by < +2.0 pts",
      action: "Freeze single-stage feature tuning immediately. Record any missing state column for the next telemetry release and move to the next unintegrated stage."
    },
    {
      rule: "3. Amdahl's Law Whole-Pipeline Priority",
      cutline: "Any upstream or downstream stage in the chain still at 0% automated",
      action: "Polishing one 87% stage to 91% saves ~15 seconds; wiring all 4 stages into an 80% verified end-to-end pipeline saves 30+ minutes (~30x workflow leverage)."
    },
    {
      rule: "4. Error-Waterfall Exit",
      cutline: "≤ 10% remaining errors on learnable plan-time ranking",
      action: "Once leftover misses consist of genuine co-optimal ties (~3%) and 1-Click Top-2 Choice Cards (~7%), tabular ranker tuning is finished."
    }
  ], MONDAY_MORNING_CHECKLIST = [
    {
      step: 1,
      question: "Are hard invariants enforced in deterministic pre/post guards (≤ 2.0% false veto)?",
      ruleLabAction: "Prune illegal options[] in the deterministic Pre-Filter Guard before scoring, verify Ranked Top-1..3 post-pick, and demote any rule vetoing > 2% of verified historical winners into a soft ranking weight."
    },
    {
      step: 2,
      question: "Do we have counterfactual options[] logs, or are we cold-starting Day 1?",
      ruleLabAction: "If cold, run a 5-minute 25-pair Controlled-Twin A/B elicitation with threshold-offset tags; if historical requests exist, replay deterministic candidate generators and verifiers offline across all legal options[]."
    },
    {
      step: 3,
      question: "Do candidate features vary across options[] and collapse duplicate clones?",
      ruleLabAction: "Refuse candidate-blind static context datasets in CI preflight and merge execution-equivalent candidate IDs before training so probability mass never splits."
    },
    {
      step: 4,
      question: "How many independent groups do we have, and how will we split them?",
      ruleLabAction: "There are 30 independent tenant groups. With 340 rows per tenant and within-tenant correlation 0.11, the 10,200 rows carry about as much information as 266 independent rows. Split by tenant and resample whole tenants when estimating the uncertainty."
    },
    {
      step: 5,
      question: "Is the ranking cascade ordered T0 → T1a → T1b → T2, and did T2 beat T1b?",
      ruleLabAction: "Never run ML first and send declined hard cases to a weak 30% fallback rule. Require every model to beat a nearest-episode cache (T1a) and a 0.01 ms 2D empirical lookup table (T1b) on held-out clusters."
    },
    {
      step: 6,
      question: "Does any slower tier add new signal rather than re-reading identical columns?",
      ruleLabAction: "Never escalate unchanged numeric feature rows to a 2-second cloud LLM (+0.18 pt / 50% collision ceiling). Export the missing state column or surface a 1-Click Top-2 Choice Card (~90% Top-2 recall)."
    },
    {
      step: 7,
      question: "Did we verify Whole-Chain Replay, Dual Scoreboards, and a 10% UI Control Arm?",
      ruleLabAction: "Compare Oracle-Upstream vs Free-Running Whole-Chain Replay on held-out clusters, gate T0 inheritance on upstream confidence ≥ 0.85, and measure net lift over a 10% no-default control arm."
    }
  ];

  // engines/cross-domain-mapper.js
  var PREFLIGHT_GATES = [
    {
      id: "candidate_variance",
      code: "CANDIDATE_BLIND_FEATURES",
      title: "1. Per-Candidate Projected Feature Variance",
      healthyDesc: "PASS: Candidate features (headroom, skew, latency margin) vary across options[] inside ≥ 98% of multi-option requests.",
      violationDesc: "REFUSED (CANDIDATE_BLIND_FEATURES): Features only describe static request context (variance = 0 across options[]), capping rankers near 55%."
    },
    {
      id: "false_veto_cap",
      code: "OVER_ZEALOUS_GUARD_FALSE_VETO",
      title: "2. Pre-Filter Guard False-Veto Audit (≤ 2.0%)",
      healthyDesc: "PASS: Deterministic Pre-Filter Guard vetoes 0.4% of verified historical winners (≤ 2.0% ceiling; 0 empty candidate sets).",
      violationDesc: "REFUSED (OVER_ZEALOUS_GUARD_FALSE_VETO): Soft preference rule inside Pre-Filter Guard vetoes 21.3% of valid winners. Demote to ranking feature."
    },
    {
      id: "cascade_order",
      code: "INVERTED_CASCADE_ORDER",
      title: "3. Monotonic Latency-Precision Ranking Order (T0 → T1a → T1b → T2)",
      healthyDesc: "PASS: Lowest-latency, highest-precision T0 rules (0.002 ms) and T1a cache (0.005 ms) run before T1b (0.01 ms) and T2 (0.03 ms).",
      violationDesc: "REFUSED (INVERTED_CASCADE_ORDER): Learned ranker runs first and routes declined hard cases to a 30% legacy fallback rule (−19.7 pt accuracy drop)."
    },
    {
      id: "info_ceiling",
      code: "INFORMATION_CEILING_ESCALATION",
      title: "4. Escalation Signal Rule (No Identical-Table LLM Calls)",
      healthyDesc: "PASS: Every slower tier adds strictly new signal (deterministic batch simulation, missing state column, or operator Top‑2 tie-break input).",
      violationDesc: "REFUSED (INFORMATION_CEILING_ESCALATION): Escalating unchanged 4-column numeric rows to a 2-second cloud LLM (+0.18 pt overall / 50.0% collision cap)."
    },
    {
      id: "bare_provenance",
      code: "COLD_INPUT_PROVENANCE_LEAKAGE",
      title: "5. Cold-Input Replay & SHA-256 Group Split Hygiene",
      healthyDesc: "PASS: Post-execution labels stripped in cold-input replay; SHA-256(group_id) folds are 100% disjoint across 32 tenant groups (24 train / 8 held-out).",
      violationDesc: "REFUSED (COLD_INPUT_PROVENANCE_LEAKAGE): Human stage groupings or same-tenant rows leaked across train and test (+18 pt artificial inflation)."
    }
  ];
  function evaluatePreflightAudit(gatePasses = {}) {
    let results2 = PREFLIGHT_GATES.map((g) => {
      let ok = gatePasses[g.id] !== !1;
      return { ...g, ok, message: ok ? g.healthyDesc : g.violationDesc };
    }), failed = results2.filter((r) => !r.ok);
    return {
      allPassed: failed.length === 0,
      passedCount: results2.length - failed.length,
      totalCount: results2.length,
      results: results2,
      failedCodes: failed.map((f) => f.code)
    };
  }
  var SKELETON_SLOTS = [
    {
      slotId: "group_id",
      number: 1,
      label: "1. SHA-256 Group-ID Split Key",
      roleHint: "Correlated tenant, incident window, or trading session hashed with SHA-256 so train and test share zero cluster quirks."
    },
    {
      slotId: "top_bread_pre_mask",
      number: 2,
      label: "2. Deterministic Pre-Filter Guard",
      roleHint: "Hard legality filter before scoring (≤ 2.0% false-veto ceiling on verified historical winners)."
    },
    {
      slotId: "cold_start_twin",
      number: 3,
      label: "3. Single-Variable Cold-Start A/B Pair",
      roleHint: "Side-by-side Option A vs Option B holding 80% of request context fixed and flipping one parameter."
    },
    {
      slotId: "t05_entity_memory",
      number: 4,
      label: "4. Tier 1 Nearest-Episode Cache",
      roleHint: "Zero-ML lookup of prior verified episodes or per-tenant threshold offsets (`captured_at < query_ts`)."
    },
    {
      slotId: "t2_candidate_feature",
      number: 5,
      label: "5. Per-Candidate Projected Feature",
      roleHint: "Projected metric that varies across candidates A..K inside the same decision request."
    },
    {
      slotId: "bottom_bread_verifier",
      number: 6,
      label: "6. Post-Verifier & Ranked Top‑3 Recovery",
      roleHint: "Deterministic invariant/simulator check across Ranked #1 → #2 → #3 plus exporter-defect quarantine."
    }
  ], DOMAIN_BLUEPRINTS = [
    {
      id: "sql-query-optimizer",
      name: "SQL Query Optimizer",
      shortName: "SQL Optimizer",
      subtitle: "Join-Order Enumeration & Worker Memory Grants",
      summary: "Distributed SQL planner selecting join orders and hash-vs-merge operators across multi-table queries under strict worker RAM caps.",
      slots: {
        group_id: {
          component: "SHA-256(tenant_id)",
          why: "A customer can use many query templates and schemas. Hashing the customer ID keeps all their queries on one side. Adding the template could put that same customer in both training and test."
        },
        top_bread_pre_mask: {
          component: "Predicate-free Cartesian cross-join ban + memory_grant ≤ worker_ram_cap filter",
          why: "Eliminates Cartesian blowups and impossible memory grants deterministically before scoring candidate join trees."
        },
        cold_start_twin: {
          component: "Same 4-table join graph: Broadcast Hash Join vs Co-Partitioned Merge Join",
          why: "Isolates network-broadcast vs memory-headroom preference while holding table cardinalities and filters constant."
        },
        t05_entity_memory: {
          component: "Verified plan-digest execution cache (`captured_at < query_ts`)",
          why: "Reuses proven sub-10 ms execution plans on recurring dashboard templates with zero tree inference."
        },
        t2_candidate_feature: {
          component: "Per-plan `estimated_hash_build_mb / worker_ram_mb` and `key_skew_ratio`",
          why: "Varies across candidate join trees A..K for the same SQL query, exposing hash-spill cliffs."
        },
        bottom_bread_verifier: {
          component: "Bounded memory-grant dry-run check + Ranked Top‑3 fallback to Merge Join on spill",
          why: "Catches 100x histogram underestimates before execution and recovers on Plan #2 without OOM-killing the worker."
        }
      },
      trapComponent: "SHA-256(tenant_id + query_template_fingerprint)"
    },
    {
      id: "cloud-edge-router",
      name: "Cloud Edge Router",
      shortName: "Cloud Router",
      subtitle: "Multi-Region Residency & p99 ≤ 180 ms Failover",
      summary: "Real-time traffic steering across global edge PoPs under EU data-residency locks, p99 ≤ 180 ms latency targets, and capped egress.",
      slots: {
        group_id: {
          component: "SHA-256(incident_burst_window_id)",
          why: "Thousands of requests across multiple ASN prefixes during one fiber-cut window share identical congestion state; hashing ASN prefix too would split the same outage across training and test."
        },
        top_bread_pre_mask: {
          component: "Data-residency region filter + healthy circuit-breaker PoP + `< 88%` load guard",
          why: "Enforces legal residency and avoids queueing saturation blowup (`1 / (1 - ρ)`) deterministically."
        },
        cold_start_twin: {
          component: "Same tenant burst & payload: Hedged Dual-PoP Read vs Single Lowest-RTT PoP",
          why: "Isolates p99 tail protection vs 5% bandwidth overhead under identical payload conditions."
        },
        t05_entity_memory: {
          component: "Sub-minute verified BGP/PoP RTT cache (`captured_at < req_ts`)",
          why: "Reuses fresh causal RTT telemetry across burst arrivals without model overhead."
        },
        t2_candidate_feature: {
          component: "Per-PoP `queue_headroom_pct`, `p99_rtt_margin_ms`, and `egress_quota_headroom`",
          why: "Contrasts candidate edge PoPs `[fra, par, ams]` in < 0.03 ms with tie-aware supervision."
        },
        bottom_bread_verifier: {
          component: "Post-route p99 SLA & residency verifier + Ranked Top‑3 PoP failover",
          why: "Verifies coupled latency and residency invariants across Ranked #1 → #2 → #3 before committing the route."
        }
      },
      trapComponent: "Escalating 4 unchanged packet counters to a 1,900 ms cloud LLM inside a 180 ms p99 router"
    },
    {
      id: "operation-real-desk",
      name: "Quant Order Desk",
      shortName: "Quant Desk",
      subtitle: "Defined-Risk Options Spreads & Risk Cooldowns",
      summary: "Paper-research options structure ranker on penny-wide liquid chains (`SPY`, `QQQ`), enforcing defined max-loss caps and drawdown cooldowns.",
      slots: {
        group_id: {
          component: "SHA-256(expiration_cycle_week) + untouched sealed holdout window",
          why: "Intraday bars and strikes inside one expiration session share the same underlying path; random row splits leak forward returns."
        },
        top_bread_pre_mask: {
          component: "Penny-wide bid/ask filter + `max_loss ≤ $425` cap + post-drawdown cooldown lock",
          why: "Eliminates wide-spread illiquidity traps and enforces hard survival caps in code before ranking."
        },
        cold_start_twin: {
          component: "Same dealer gamma snapshot & DTE: Narrow Vertical Spread vs Balanced Butterfly",
          why: "Isolates payoff convexity vs bid/ask spread drag while holding underlying positioning fixed."
        },
        t05_entity_memory: {
          component: "Walk-forward volatility/skew regime lookup (`captured_at < entry_ts`)",
          why: "Matches verified positioning regimes from strictly prior sessions with zero lookahead."
        },
        t2_candidate_feature: {
          component: "Per-structure `spread_cost_to_expected_move`, `vanna_alignment`, and `breakeven_sigma`",
          why: "Scores admissible defined-risk structures net of realistic limit-fill friction."
        },
        bottom_bread_verifier: {
          component: "Full coupled ticket verifier (`max_loss ≤ $425` across all legs) + adapter-bug quarantine",
          why: "Blocks strike edits that widen max loss and quarantines quote-multiplier bugs (`train_eligible = false`)."
        }
      },
      trapComponent: "Random 80/20 shuffle across 5-minute intraday bars from the same expiration afternoon"
    },
    {
      id: "cluster-autoscaler",
      name: "Cluster Bin-Packer",
      shortName: "Bin-Packer",
      subtitle: "Container Node Placement & NUMA/RAM Isolation",
      summary: "Cluster scheduler placing latency-sensitive and batch containers across heterogeneous nodes under CPU, RAM, and anti-affinity rules.",
      slots: {
        group_id: {
          component: "SHA-256(deployment_rollout_id)",
          why: "Pods and sidecars from the same rollout share burst timing and failure modes; adding workload family to the hash would split one rollout across training and test."
        },
        top_bread_pre_mask: {
          component: "Hard cgroup RAM/GPU architecture match + zone anti-affinity pre-filter",
          why: "Prunes nodes that cannot legally host the container before scoring placement packing efficiency."
        },
        cold_start_twin: {
          component: "Same pod spec: Tight Bin-Pack on 78%-Full Node vs Spread to 40%-Full Node",
          why: "Isolates cost consolidation vs noisy-neighbor tail-latency risk on identical container specs."
        },
        t05_entity_memory: {
          component: "Per-service observed peak-RSS memory offset table (`captured_at < schedule_ts`)",
          why: "Calibrates over-requested container memory manifests using verified historical peak RSS."
        },
        t2_candidate_feature: {
          component: "Per-node `post_place_mem_headroom_pct`, `llc_cache_contention`, and `fragmentation_delta`",
          why: "Varies across candidate host nodes N1..Nk for the incoming pod."
        },
        bottom_bread_verifier: {
          component: "Post-placement eviction & burst-headroom simulator + Ranked Node #2/#3 fallback",
          why: "Verifies co-located burst envelopes stay below kernel OOM-killer thresholds before binding the pod."
        }
      },
      trapComponent: "Hard Tier 0 ban on any node above 55% CPU utilization (`OVER_ZEALOUS_GUARD_FALSE_VETO`)"
    },
    {
      id: "payment-fraud-gate",
      name: "Payment Fraud Gate",
      shortName: "Fraud Gate",
      subtitle: "Sub-10ms Checkout Disposition & Step-Up Auth",
      summary: "Real-time checkout cascade choosing Approve, 3DS Step-Up Challenge, Hold for Review, or Block under strict latency and false-decline SLAs.",
      slots: {
        group_id: {
          component: "SHA-256(cardholder_account_cluster_id)",
          why: "Retry attempts from one card-testing ring or account cluster share device fingerprints across merchant campaigns; hashing campaign window too would split the same ring across training and test."
        },
        top_bread_pre_mask: {
          component: "Sanctions/OFAC blocklist + revoked token + hard velocity-cap pre-filter",
          why: "Enforces non-negotiable regulatory blocks deterministically in < 0.05 ms before risk scoring."
        },
        cold_start_twin: {
          component: "Same cart & velocity risk: Frictionless Approve vs SMS/Biometric Step-Up Challenge",
          why: "Isolates conversion-drop cost vs chargeback loss at a controlled risk level."
        },
        t05_entity_memory: {
          component: "Verified returning device + merchant pair history (`captured_at < tx_ts`, settled clean)",
          why: "Clears known-good repeat buyer episodes in 0.01 ms using only settled prior transactions."
        },
        t2_candidate_feature: {
          component: "Per-action `expected_net_margin_after_chargeback` and `step_up_abandonment_prob`",
          why: "Compares net expected value across candidate actions `[approve, step_up_3ds, manual_hold]`."
        },
        bottom_bread_verifier: {
          component: "Merchant false-decline SLA budget check + 1-Click Top‑2 Analyst Card on borderline holds",
          why: "Prevents rule updates from breaching merchant false-decline contracts and routes close borderline carts cleanly."
        }
      },
      trapComponent: "Treating unsettled 24-hour transactions as clean labels via `COALESCE(chargeback, 0)`"
    },
    {
      id: "ambulance-dispatch",
      name: "Emergency Dispatch",
      shortName: "Dispatch Router",
      subtitle: "Unit Certification & 8-Minute Response SLA",
      summary: "Dispatch router assigning available response units to incoming emergency calls under crew-certification laws and 8-minute SLA targets.",
      slots: {
        group_id: {
          component: "SHA-256(dispatch_region_shift_id)",
          why: "Calls inside one region and shift share weather, road closures, and staffing; random call splits leak shift conditions."
        },
        top_bread_pre_mask: {
          component: "Required crew certification + unit unassigned & mechanical-ready pre-filter",
          why: "Removes units that legally or physically cannot serve the call before scoring."
        },
        cold_start_twin: {
          component: "Same incident & priority: Nearest Basic Unit (4 min) vs Specialist Unit (6.5 min)",
          why: "Isolates response-time speed against specialist capability while holding call severity fixed."
        },
        t05_entity_memory: {
          component: "Measured station-to-sector travel time earlier in the same shift (`captured_at < call_ts`)",
          why: "Uses fresh verified corridor travel times from strictly completed dispatches."
        },
        t2_candidate_feature: {
          component: "Per-unit `eta_margin_to_8min_sla`, `post_dispatch_sector_gap`, and `shift_utilization`",
          why: "Compares candidate units U1..Uk on both immediate ETA and remaining regional coverage."
        },
        bottom_bread_verifier: {
          component: "Live route-ETA SLA check (`eta ≤ 8.0 min`) + Ranked Unit #2/#3 auto-recovery",
          why: "Catches stale-map 11.4-minute routes before dispatch and selects the next ranked compliant unit."
        }
      },
      trapComponent: "Relaxing the 8-minute priority-1 target to 15 minutes so late dispatches score as passes"
    }
  ];
  function getDomainMapperChoices(domainId) {
    let dom = DOMAIN_BLUEPRINTS.find((d) => d.id === domainId) || DOMAIN_BLUEPRINTS[0];
    return [
      { key: "t2_candidate_feature", text: dom.slots.t2_candidate_feature.component },
      { key: "top_bread_pre_mask", text: dom.slots.top_bread_pre_mask.component },
      { key: "trap_anti_pattern", text: dom.trapComponent },
      { key: "bottom_bread_verifier", text: dom.slots.bottom_bread_verifier.component },
      { key: "group_id", text: dom.slots.group_id.component },
      { key: "t05_entity_memory", text: dom.slots.t05_entity_memory.component },
      { key: "cold_start_twin", text: dom.slots.cold_start_twin.component }
    ];
  }
  function evaluateDomainMapping(domainId, userSelections = {}) {
    let dom = DOMAIN_BLUEPRINTS.find((d) => d.id === domainId) || DOMAIN_BLUEPRINTS[0], correctCount = 0, slotFeedback = SKELETON_SLOTS.map((slot) => {
      let pickedKey = userSelections[slot.slotId] || "", canonical = dom.slots[slot.slotId], isCorrect = pickedKey === slot.slotId;
      isCorrect && (correctCount += 1);
      let feedback;
      return pickedKey ? isCorrect ? feedback = `Exact Match: ${canonical.why}` : pickedKey === "trap_anti_pattern" ? feedback = `You chose "${dom.trapComponent}". ${slot.label} uses ${canonical.component}. ${canonical.why}` : feedback = `Wrong Layer: That component belongs in "${SKELETON_SLOTS.find((s) => s.slotId === pickedKey)?.label || pickedKey}", whereas ${slot.label} requires ${canonical.component} (${canonical.why})` : feedback = `Unmapped — select the component that fulfills: ${slot.roleHint}`, {
        slotId: slot.slotId,
        slotLabel: slot.label,
        pickedKey,
        expectedKey: slot.slotId,
        canonicalComponent: canonical.component,
        canonicalWhy: canonical.why,
        isCorrect,
        feedback
      };
    });
    return {
      domainId: dom.id,
      domainName: dom.name,
      shortName: dom.shortName,
      correctCount,
      totalSlots: SKELETON_SLOTS.length,
      allCorrect: correctCount === SKELETON_SLOTS.length,
      slotFeedback
    };
  }
  var ISOMORPHISM_QUIZ = [
    {
      id: "ISO-01",
      sourceDomain: "Out-of-Range Queueing Extrapolation (Container RAM → Edge PoP)",
      prompt: "Each edge PoP runs a stationary single-server worker queue with Poisson request arrivals and fixed service-time variance. Training logs cover only utilization up to 75% (`u ≤ 0.75`; zero observations above 75%). Which model best predicts steady-state mean response time (service + queue wait) at 94% load?",
      options: [
        "Fit a penalized cubic B-spline `f(u) = Σ β_k B_k(u)` hourly on observed latency across `[0%, 75%]` load.",
        "Train a depth-6 boosted tree `Σ η·T_m(rps, threads, u)` directly on arrival rate, active threads, and load.",
        "Fit an M/G/1 Pollaczek-Khinchine curve `s_0 + c·u/(1−u)` (`u < 1`, where `s_0` is unloaded service time).",
        "Train a bidirectional GRU network `h_t = GRU(r_{t-10..t}, q_t)` over 10-second windows of arrivals and queues."
      ],
      correctIndex: 2,
      explanation: "Pure trees flatten to a constant above their highest observed training split, and unrestricted splines under-predict hyperbolic queueing blowup in sparse 90–98% tails. Combining an explicit `ρ / (1 − ρ)` queueing base term with a bounded residual GBDT preserves physical tail curvature."
    },
    {
      id: "ISO-02",
      sourceDomain: "Downstream Defect Attribution (Edge Route Table → Options Ticket Adapter)",
      prompt: "On a paper options research desk, a quote-normalization bug intermittently scales `QQQ` butterfly multipliers by 10x after candidate ranking, causing the `$425` max-loss post-verifier to reject the ticket and fail over to Candidate #2. How should the training pipeline treat those events?",
      options: [
        "Mark those events `train_eligible = false` because Candidate #1 satisfied every invariant before adapter corruption.",
        "Include `(rejected_#1 → shipped_#2)` as a down-weighted `0.25x` negative pair so the ranker hedges against adapter instability.",
        "Re-label the corrupted multiplier value back to `100` in the historical warehouse without separating adapter defects from model misses.",
        "Stratify the holdout split by instrument family so butterfly rejections affect both training and validation folds equally."
      ],
      correctIndex: 0,
      explanation: "Comparing pre-serialization candidate invariants against post-serialization verifier failures isolates downstream software defects from ranking mistakes, keeping model weights uncorrupted while engineering fixes the adapter."
    },
    {
      id: "ISO-03",
      sourceDomain: "Feature Aliasing & Escalation Limits (Edge Residency → SQL Join Skew)",
      prompt: "Two 4-table SQL queries share identical logged features `[4 tables, 1.2M rows, 64 MB grant, btree]`, yet Query Y has 480x single-key skew and OOM-spills on Broadcast Hash Join. Escalating those 4 columns to a frontier LLM scores 50.0%. What fixes this?",
      options: [
        "Fine-tune a larger frontier LLM on 50,000 historical 4-column rows using chain-of-thought plan exemplars.",
        "Lower the GBDT learning rate to 0.01 and increase tree depth from 3 to 12 on the existing 4-column table.",
        "Export `hot_key_skew_p99` into the candidate feature row so a 0.03 ms GBDT separates both queries.",
        "Disable Broadcast Hash Join globally in the Pre-Filter Guard so every query uses external disk sort-merge."
      ],
      correctIndex: 2,
      explanation: "Byte-identical feature vectors with opposite ground truths cap every model—tree or frontier LLM—at the 50% Bayes limit on balanced collisions. Only exporting the missing state column raises the ceiling."
    },
    {
      id: "ISO-04",
      sourceDomain: "UI Default Anchoring (Order Routing Console → Fraud Analyst Review UI)",
      prompt: "A checkout review console pre-selects a recommended disposition ('Approve' or 'Cancel'), and product dashboards report that busy analysts keep the pre-selected choice 86% of the time with zero control group. How do you measure true model lift?",
      options: [
        "Compare the 86% analyst agreement rate against a 25% uniform random baseline across all four disposition buttons.",
        "Run a randomized 10% no-default control arm and compare settled chargeback outcomes against pre-filled screens.",
        "Treat 86% analyst agreement as sufficient validation and auto-execute all recommendations scoring above 0.70.",
        "Survey fraud analysts monthly on whether the pre-selected disposition feels accurate during peak checkout traffic."
      ],
      correctIndex: 1,
      explanation: "Time-pressed operators routinely accept pre-filled UI defaults 80–86% of the time out of habit. A 10% randomized no-default control arm evaluated on downstream verified outcomes isolates genuine lift from click inertia."
    },
    {
      id: "ISO-05",
      sourceDomain: "SHA-256 Group-ID Split Hygiene (Dispatch Shifts → Intraday Trading Windows)",
      prompt: "An engineer logs 120 candidate option spreads at 5-minute intervals across 40 trading sessions (`4,800` rows), performs a random 80/20 row split, and reports 95.4% out-of-sample accuracy. Why is this benchmark invalid?",
      options: [
        "An 80/20 split leaves too few validation rows; switching to 10-fold random row cross-validation removes the bias.",
        "Option features must be standardized using full-dataset mean and variance across all 40 sessions before splitting.",
        "Adjacent 5-minute rows from one session land in both train and test; partition by `SHA-256(expiration_week)`.",
        "Tree models cannot evaluate continuous financial ratios without converting every column into decile buckets first."
      ],
      correctIndex: 2,
      explanation: "Adjacent 5-minute rows on the same trading afternoon share the exact same underlying price trajectory (40 independent trading sessions across 4,800 rows). Partitioning by whole session or expiration cycle prevents forward-path memorization."
    },
    {
      id: "ISO-06",
      sourceDomain: "Over-Strict Tier 0 False Vetoes (SQL Planner → Cluster Bin-Packer)",
      prompt: "A cluster developer adds a Tier 0 hard pre-filter banning pod placement on any host node above 55% CPU utilization, which vetoes 22% of verified historical placements that ran within SLA. What is the correct architectural fix?",
      options: [
        "Keep the 55% CPU ban in the Pre-Filter Guard because conservative thresholds reduce tail latency on light clusters.",
        "Move the identical 55% CPU hard ban out of the Pre-Filter Guard and enforce it inside the post-placement verifier.",
        "Delete all historical placements above 55% CPU from the benchmark dataset so the measured false-veto rate hits 0%.",
        "Demote `node_cpu_pct` to a continuous per-node headroom ranking feature so hard pre-filter false vetoes stay ≤ 2%."
      ],
      correctIndex: 3,
      explanation: "Tier 0 hard pre-filters are reserved strictly for true legality and capacity laws (≤ 2.0% false vetoes on verified winners). Soft utilization trade-offs belong in continuous per-candidate ranking features."
    },
    {
      id: "ISO-07",
      sourceDomain: "Threshold Offsets vs. Strategy Weights (Query Cutoffs → Risk Position Sizing)",
      prompt: "During cold-start pairwise review on a risk desk, a reviewer prefers Option A's hedged spread structure over Option B, noting only that Option A's 3-lot size (`$630` risk) must scale to 2 lots (`$420`) to respect the `$425` cap. How should the compiler log this?",
      options: [
        "Scale sizing to 2 lots in the risk-cap table and log Option A's spread topology as a pairwise win over Option B.",
        "Record Option A as a rejected negative training example so the ranker down-weights hedged spread structures globally.",
        "Discard the comparison pair from the dataset whenever either option card requires a numeric parameter adjustment.",
        "Allow the learned ranker to override the `$425` risk cap whenever predicted trade utility exceeds a 0.90 threshold."
      ],
      correctIndex: 0,
      explanation: "Separating numeric unit/threshold calibration from structural strategy preferences preserves hard `$425` risk compliance while retaining clean positive supervision on the preferred spread topology."
    },
    {
      id: "ISO-08",
      sourceDomain: "Co-Optimal Tie Loss (SQL Join Ties → Multi-Region Equivalent Edge PoPs)",
      prompt: "For US-East requests, edge PoPs `iad-1` (14.1 ms, 32% load) and `ewr-1` (14.2 ms, 31% load) satisfy every SLA identically, while historical round-robin logs recorded whichever PoP handled each request. How should the listwise tree train?",
      options: [
        "Train with single-winner cross-entropy so the tree commits deterministically to `iad-1` and penalizes `ewr-1`.",
        "Use tie-aware listwise loss (zero penalty on co-optimal PoPs) so splits focus on separating slow 190 ms PoPs.",
        "Inject ±40 ms of synthetic Gaussian jitter into `ewr-1` latency during training so exact ties never occur in logs.",
        "Remove `ewr-1` from the candidate pool during model training and re-enable it manually during regional incidents."
      ],
      correctIndex: 1,
      explanation: "Single-winner cross-entropy wastes tree capacity fighting over arbitrary round-robin ties between healthy replicas. Zero tie penalty pushes both healthy PoPs cleanly above congested alternatives."
    },
    {
      id: "ISO-09",
      sourceDomain: "Upstream Shift in Multi-Stage Chains (Dispatch Chain → Query Rewrite-to-Join Chain)",
      prompt: "Upgrading Stage 1 (SQL Subquery Rewriter) from 88% to 93.5% isolated accuracy caused Stage 3 (Physical Join Ranker) end-to-end SLA compliance to drop from 91% to 77% on unseen schemas. Which deployment gate catches and mitigates this?",
      options: [
        "Evaluate Stage 1 using precision-recall AUC on isolated rewrite benchmarks instead of exact-match SQL equivalence.",
        "Freeze Stage 1 permanently because upstream stages in multi-step query compilers cannot be safely upgraded online.",
        "Gate deploys on held-out Stage 1→3 chain replay and fall back conservatively when Stage 1 confidence is low.",
        "Retrain Stage 3 exclusively on hand-curated oracle rewrites so its weights ignore noisy upstream Stage 1 outputs."
      ],
      correctIndex: 2,
      explanation: "Isolated Stage-1 gains frequently shift residual errors onto unfamiliar plan shapes that break downstream stages trained on oracle inputs. Free-running end-to-end replay plus an upstream-confidence guard catches Upstream Shift pre-deploy."
    },
    {
      id: "ISO-10",
      sourceDomain: "Coupled Constraint Re-Verification (Edge Failover → Options Spread Repair)",
      prompt: "When a candidate option spread fails a minimum net-delta check, a repair routine shifts one strike to restore `net_delta ≥ 0.25`, re-checks ONLY `net_delta`, and emits a mutated spread whose max loss is now `$610 > $425`. What rule prevents this?",
      options: [
        "Disable automated candidate repair completely and drop every request whose top-ranked spread fails any single rule.",
        "Ask a cloud LLM reviewer to inspect the JSON diff of mutated spread tickets before returning them to the order desk.",
        "Check max-loss limits only inside the Pre-Filter Guard and skip max-loss verification after post-selection edits.",
        "Re-run the full deterministic post-verifier suite (max loss, width, margin, and delta) after any repair edit."
      ],
      correctIndex: 3,
      explanation: "Strike width, delta, and max loss are mathematically coupled—just like egress PoP, latency, and data residency. Any post-selection mutation must clear the entire verifier suite, never just the single constraint that triggered the retry."
    },
    {
      id: "ISO-11",
      sourceDomain: "Tri-State Verifier Join Hygiene (Decision Ledger → Payment Chargeback Warehouse)",
      prompt: "A fraud team builds its training table with `LEFT JOIN chargebacks ... COALESCE(is_chargeback, 0)` over transactions from the past 48 hours, even though cardholder chargebacks take 30–60 days to settle. What defect does this create?",
      options: [
        "Unsettled 48-hour fraud rows get labeled clean (`0`); track tri-state `MISSING_SETTLEMENT_SYNC` status instead.",
        "Left joins execute too slowly in columnar data warehouses compared to inner joins on partitioned event timestamps.",
        "Boosted decision trees require balanced 50/50 fraud-to-clean ratios and fail when trained on binary 0/1 columns.",
        "The `COALESCE` SQL expression leaks future holdout clusters backward into historical SHA-256 training group folds."
      ],
      correctIndex: 0,
      explanation: "Converting missing or unsettled verification records into `0` via `COALESCE` teaches the model that fresh fraud bursts were clean transactions. Tri-state join status (`CLEAN`, `VIOLATED`, `MISSING_SYNC`) prevents false-clean label corruption."
    },
    {
      id: "ISO-12",
      sourceDomain: "Monotonic Cascade Ordering & 4-Way Bakeoff (Planner v1 → Autoscaler Cascade)",
      prompt: "On held-out rollout clusters, a 1.8 KB 2D empirical lookup table scores 86.2% in 0.01 ms, while a 24 KB depth-4 GBDT scores 86.5% in 0.04 ms with a 2,000x cluster-bootstrap 95% CI of `[-1.1, +1.7]` percentage points. Which tier ships?",
      options: [
        "Ship the depth-4 GBDT first and route its lowest-confidence 15% of pods onto a 32%-accurate legacy placement rule.",
        "Ship the 0.01 ms 2D empirical lookup table (`T1b`) and hold `T2` until new features clear group-level significance.",
        "Re-compute the confidence interval at the individual pod sub-row level (`N = 14,000`) so `+0.3` points clears zero.",
        "Ensemble the 2D lookup table with a synchronous 1.5-second cloud LLM call on every container placement decision."
      ],
      correctIndex: 1,
      explanation: "Simplicity wins ties: when a higher tier's cluster-bootstrap 95% confidence interval crosses zero (`[-1.1, +1.7] pt`), the 0.01 ms empirical lookup table ships and engineering effort moves to better features or unintegrated stages."
    }
  ];
  function gradeIsomorphismQuiz(answers = {}) {
    let correct = 0, answered = 0, items = ISOMORPHISM_QUIZ.map((q) => {
      let picked = Object.prototype.hasOwnProperty.call(answers, q.id) && answers[q.id] !== null ? Number(answers[q.id]) : null, isAnswered = picked !== null && Number.isInteger(picked);
      isAnswered && (answered += 1);
      let isCorrect = isAnswered && picked === q.correctIndex;
      return isCorrect && (correct += 1), { ...q, picked, isAnswered, isCorrect };
    });
    return {
      correct,
      answered,
      total: ISOMORPHISM_QUIZ.length,
      pct: Number((correct / ISOMORPHISM_QUIZ.length * 100).toFixed(1)),
      mastered: correct >= 10,
      items
    };
  }

  // exam.js
  var EXAM_DOMAINS = [
    { id: "D1", number: 1, title: "1. Guard Sandwiches & Bugs" },
    { id: "D2", number: 2, title: "2. Data, Cold-Start & Leakage" },
    { id: "D3", number: 3, title: "3. Cascade Tiers & GBDTs" },
    { id: "D4", number: 4, title: "4. Escalation, Aliasing & Physics Twins" }
  ], PASSING_SCORE = 23, TOTAL_QUESTIONS = 30, EXAM_QUESTIONS = [
    // =========================================================================
    // DOMAIN 1: Guard Sandwiches, Invariants & Execution Bugs (8 Questions)
    // =========================================================================
    {
      id: "Q01",
      domain: "D1",
      title: "Cloud Edge Router p99 Spike & Automatic Retraining Drop",
      scenario: "In a Cloud Edge Router, a traffic-steering planner uses a Depth-3 GBDT ranker wrapped in a deterministic latency post-verifier (p99 <= 120 ms, so at least 99% of requests must finish within 120 ms). After a route-table exporter refactor, 9% of runs fail post-verification with {constraint_id: 'P99_LATENCY_SLA', observed: 203, limit: 120, step_index: 6} whenever the ranker selects weighted two-PoP split routes. Your nightly pipeline converts every post-verifier failure into a negative RepairPair and retrains the GBDT; the next morning, unseen-incident accuracy plunges from 93.1% to 62.4%. What should you inspect before using these failures to retrain the ranker?",
      choices: [
        "Retrain deeper trees on the failing routes and put extra loss weight on latency violations.",
        "Compare the route before and after export. Quarantine mislabeled exporter failures.",
        "Skip the latency check for split routes and cap their reported latency at 120 ms in training.",
        "Send every route predicted above 100 ms to a second model for correction before export."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. A deeper tree would learn the same labels. First find out whether the route the ranker selected is the route the exporter wrote.",
        "Correct: Inspect the same route on both sides of the exporter. If it met 120 ms before export and the written route produces 203 ms, the exporter changed what was executed. Quarantine that row and fix the column mapping before using it for training.",
        "Incorrect. Capping the reported latency would turn a measured 203 ms into an apparent pass. The route would still miss its 120 ms limit.",
        "Incorrect. A second model before export cannot correct a route that the exporter changes afterward."
      ]
    },
    {
      id: "Q02",
      domain: "D1",
      title: "Multi-Step Compounding Reliability in 45-Step Order Routing",
      scenario: "A paper-trading order router in the Quant Order Desk sequences 45 consecutive child-order placements per parent order. A neural ranker without deterministic pre/post guards achieves 98.5% per-step risk-limit compliance on isolated single-step validation, and the team proposes launching directly to autonomous auto-apply because '98.5% exceeds our 95% parent-order SLA.' Assuming step errors are approximately independent across a 45-step trajectory, what actually happens in production and how should the system be architected?",
      choices: [
        "Expect 98.5% full-order compliance. Monitor per-step failures and keep the 45-step routing policy.",
        "Expect about 50.6% full-order compliance. Filter illegal orders and verify each choice before applying it.",
        "Expect about 86.5% full-order compliance. Recalibrate each score so the model reports higher confidence.",
        "Score the parent order with one model call and accept all 45 placements when its score passes."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. 98.5% describes one placement. A parent order fails the stated requirement when even one of its 45 placements breaks the limit.",
        "Correct: Under the stated independence assumption, all 45 steps pass with probability 0.985^45, about 50.6%. A hard risk limit needs a check at each placement. Reject illegal orders before ranking and verify the selected order before applying it.",
        "Incorrect. A confidence adjustment changes the score. It leaves the risky placements available and does not change their joint probability of passing.",
        "Incorrect. A passing parent score leaves 45 individual placements unchecked. Any one of them could exceed its own risk limit."
      ]
    },
    {
      id: "Q03",
      domain: "D1",
      title: "Preflight Failure: OVER_ZEALOUS_GUARD_FALSE_VETO (11.4%)",
      scenario: "Before training a SQL Query Memory-Grant ranker, you run `python -m cascade.preflight records.jsonl --bare-pipeline` and receive a hard refusal: `OVER_ZEALOUS_GUARD_FALSE_VETO: Pre-filter rule NO_GRANT_OVER_155_MB vetoed 11.4% of verified SLA-compliant analytical queries (ceiling <= 2.0%)`. How should you resolve this preflight block?",
      choices: [
        "Keep the 155 MB cutoff and waive the audit for this deployment.",
        "Exclude verified queries above 155 MB when estimating the false-veto rate.",
        "Rank by the grant size. Reject only grants that exceed actual capacity.",
        "Move the 155 MB cutoff to the post-verifier and rerun the pre-filter audit."
      ],
      correctIndex: 2,
      optionExplanations: [
        "Incorrect. The audit found that the cutoff rejects 11.4% of the queries already verified as compliant. Waiving the audit leaves those queries unavailable.",
        "Incorrect. The excluded queries are precisely the cases the audit must count. Removing them changes the denominator and hides the error.",
        "Correct: An SLA-compliant query above 155 MB is evidence that 155 MB is too low for a hard ban. Rank memory demand as a cost and enforce the actual worker capacity as a limit. Rerun the false-veto audit on verified compliant queries.",
        "Incorrect. The same compliant query would be rejected after ranking. Moving the cutoff leaves the false rejections in place."
      ]
    },
    {
      id: "Q04",
      domain: "D1",
      title: "Designing the Post-Verifier Retry Contract",
      scenario: "In a Cloud Edge Router, Candidate #1 steers an EU tenant's traffic through `pop-sin-2`, tripping the data-residency post-guard, while Candidate #2 (`pop-fra-1 -> pop-ams-3`, bypassing `pop-sin-2`) was also scored in the candidate batch. When Candidate #2 is unavailable and a bounded repair retry must be invoked, what payload should the post-verifier emit?",
      choices: [
        "Send the region policy in prose and ask the repairer to propose another route.",
        "Send the failed constraint, observed value, required limit and step number.",
        "Remove the offending hop from the export and send only the resulting route.",
        "Return a negative reward for the entire route and let the repairer infer the failed step."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. The policy describes the residency requirement. The repairer also needs the offending step and the value it observed on this particular route.",
        "Correct: Candidate #2 is unavailable in this case. Give the repairer the failing step and the difference it must fix. Here the observed hop was in Singapore and the route had to remain in the EU.",
        "Incorrect. Removing the hop hides what failed. The revised route still has to be checked for connectivity, latency and residency.",
        "Incorrect. A single negative reward says only that the route failed. It cannot distinguish a residency violation in Singapore from a latency violation in Frankfurt."
      ]
    },
    {
      id: "Q05",
      domain: "D1",
      title: "Silent Zero-Effect Repairs (`VACUOUS_PASS_ZERO_EFFECT`)",
      scenario: "During an audit of an automated route-repair agent in a Cloud Edge Router, you notice post-verifier pass rates jumped from 84% to 99.6% overnight. Inspecting the ledger reveals that whenever a route failed the `p99 <= 120 ms` latency SLA, the repair policy set `status = 'DRAINED_MANUAL'`—which skipped the latency check and left route weights byte-identical while marking `verifier_passed = true`. Which safeguard catches and prevents this failure?",
      choices: [
        "Require a changed route that meets the latency check and completes the stage.",
        "Penalize the manual-drain action during training so the ranker chooses it less often.",
        "Increase the held-out share of incident windows and rerun the existing verifier.",
        "Replace the tree with an empirical table trained on the verifier’s accepted repairs."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: The changed status bypassed the check, but the route still broke the latency limit. Compare the state before and after the proposed repair, rerun the failed invariant, and require the active stage to finish.",
        "Incorrect. A penalty might make manual drain less frequent. Whenever it does happen, the verifier would still record an unchanged, slow route as repaired.",
        "Incorrect. The same verifier scores training and held-out routes. Increasing the held-out share leaves the false successes in both groups.",
        "Incorrect. A table fitted to the accepted repairs inherits the false success label for manual drain."
      ]
    },
    {
      id: "Q06",
      domain: "D1",
      title: "Coupled Retry Failure (`STALE_COUPLED_PARAMETER`)",
      scenario: "In a Cloud Edge Router, Candidate #1 fails the PoP utilization cliff guard (`utilization = 91% > 88%` max). A bounded repair step shifts 20% of traffic to a farther PoP so `utilization` drops to `73%`, checks ONLY `utilization <= 88%`, and ships the patch. In the incident review, the route now breaks the latency SLA (`p99 = 134 ms > 120 ms`) because `p99` was never recomputed for the new traffic split! What Rule Lab component prevents this?",
      choices: [
        "Mask every point of presence above 70% utilization before generating routes.",
        "Recompute the changed route’s dependent values and rerun the full set of guards.",
        "Train a second model to score the plausibility of the proposed traffic shift.",
        "Allow only one retry and accept the edit if it clears the original utilization failure."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. The utilization limit is 88%. A 70% cutoff would discard legal routes and would still tell you nothing about latency after a traffic shift.",
        "Correct: Traffic moved to a farther site. Its latency and cost may have changed even though utilization now passes. Recompute the affected values on the modified route, then recheck latency, utilization, cost and residency.",
        "Incorrect. The revised route passes only if it meets the latency limit. A model's plausibility score supplies no such check.",
        "Incorrect. The first retry already caused the latency breach. Limiting retries to one leaves that route eligible for release."
      ]
    },
    {
      id: "Q07",
      domain: "D1",
      title: "Separating Already-Clean Upstream States (`UPSTREAM_ALREADY_SATISFIED`)",
      scenario: "In a multi-stage Payment Fraud screening host, 35% of incoming transactions already carry a valid step-up verification completed by an upstream 3-D Secure gateway. Your specialist logs every transaction where `post_verifier == PASS` as a positive training example for its chosen action, even when the host skipped execution because the transaction was already verified upstream. What bias does this introduce and how do you fix it?",
      choices: [
        "Keep the skipped cases. A verified transaction is a positive example for the action the specialist ranked.",
        "Exclude skipped actions from the specialist’s success labels. Upstream verification earned those passes.",
        "Count each skipped action as half a success to reflect the specialist’s limited role.",
        "Bypass the post-verifier for gateway traffic and train the specialist on the gateway’s decision."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. The verifier saw an upstream success. It has no outcome for the unused specialist action, even if the specialist would have recommended the same action.",
        "Correct: The gateway had already verified these transactions. The host never ran the specialist’s choices, so the final passes provide no evidence about whether those choices would have worked.",
        "Incorrect. Half credit still rewards an action that was never executed. There is no measured specialist outcome to weight.",
        "Incorrect. The gateway decision can be logged as upstream evidence. It does not establish whether the specialist's proposed action would pass the host's checks."
      ]
    },
    {
      id: "Q08",
      domain: "D1",
      title: "Payment Fraud Hard Guards vs Ranking Intuition",
      scenario: "A Payment Fraud screening service scores each card payment and decides whether to `APPROVE`, send a `STEP_UP` challenge, or `DECLINE`. Policy dictates an `APPROVE` is invalid if `amount > card_limit`, the card is reported stolen, or the destination is a sanctioned country. Meanwhile, legitimate travelers occasionally pay from a brand-new device far from home. How should these rules split across the Guard Sandwich?",
      choices: [
        "Reject payments from devices under ten days old alongside the three mandatory policy checks.",
        "Enforce the limit, stolen-card and sanctions rules in code. Rank device, distance and velocity signals.",
        "Learn exceptions to card limits and stolen-card flags from past approvals with low chargeback rates.",
        "Use a merchant-name filter to block suspected fraud before the ranker sees a payment."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Someone replacing a phone can have a device under ten days old. Device age alone does not violate any of the three approval rules.",
        "Correct: Approval over the card limit, with a stolen card, or for a sanctioned destination violates policy. A new device far from home raises suspicion, but the traveler may be legitimate.",
        "Incorrect. Past chargebacks can inform ranking. They cannot override a mandatory card limit or stolen-card check.",
        "Incorrect. A merchant's name does not establish the card limit, stolen status or destination. A name filter can exclude legitimate payments while missing prohibited approvals."
      ]
    },
    // =========================================================================
    // DOMAIN 2: Counterfactual Data, Cold-Start & Leakage Hygiene (8 Questions)
    // =========================================================================
    {
      id: "Q09",
      domain: "D2",
      title: "Preflight Refusal: `CANDIDATE_BLIND_FEATURES`",
      scenario: "An engineer logs 5,000 SQL Query Planner multi-candidate episodes. Each episode has 4 candidate execution plans `[A, B, C, D]` and 12 query features: `table_count`, `est_rows_m`, `buffer_pool_free_pct`, `active_qps`, `timeout_ms`, `index_count`, and 6 prior-hour CPU load averages. When they train a listwise GBDT, its top pick is the fastest plan on only 25.0% of validation queries (chance across 4 plans) and preflight halts with `CANDIDATE_BLIND_FEATURES`. Why?",
      choices: [
        "Reduce the twelve columns to three components so there are fewer coefficients to fit.",
        "Log each plan’s projected RAM, skew and spill risk. The current inputs are identical across plans.",
        "Use a neural ranker with attention across earlier queries to recover more signal from the same inputs.",
        "Add plan template IDs so the model can memorize each template’s average win rate."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Every transformed query vector would still be identical for its four plans. Reducing its dimension cannot distinguish their memory demands.",
        "Correct: All four plans share the same query and cluster readings. The ranker needs a difference it can observe within that query, such as how much RAM each plan would require.",
        "Incorrect. The earlier queries are shared context for all four candidates in this episode. A larger network still needs a plan-specific input to tell them apart.",
        "Incorrect. Template averages could establish a default winner. They do not explain when a plan that usually wins will spill for this query."
      ]
    },
    {
      id: "Q10",
      domain: "D2",
      title: "Out-of-Firm Collapse: 96.8% Validation vs 67.5% New Customer",
      scenario: "You build a Quant Order Desk order-tag classifier across 1,440 paper orders collected from 24 trading firms (`60` orders per firm export). You shuffle all 1,440 rows with `random_state=42` into `80% train / 20% test`. Your GBDT hits `96.8%` test accuracy! Yet the first week live, three brand-new firms upload order files and accuracy drops to `67.5%`. What went wrong and how must splits be constructed?",
      choices: [
        "Divide by firm before training. A row split lets the model recognize a firm on both sides.",
        "Repeat the row-level split with ten seeds and use the mean as the new-firm estimate.",
        "Standardize features across all firms before splitting to remove differences between desk conventions.",
        "Collect ten times as many orders from each existing firm and retain the current validation split."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: A random row split lets orders from one firm appear on both sides. The model can recognize a desk’s abbreviations there even if it fails on a new firm. Assign all orders from one firm to the same side before fitting.",
        "Incorrect. A new random seed still puts orders from the same firms on both sides. Ten such splits measure performance on familiar firms.",
        "Incorrect. Scaling a numeric column does not hold the firm out. The model can still learn a desk's order conventions from examples on both sides.",
        "Incorrect. More orders add detail about the same firms. The test still contains firms seen in training."
      ]
    },
    {
      id: "Q11",
      domain: "D2",
      title: "Cold-Start Speed Interview: Dose vs Structure Decoupling",
      scenario: "During a 5-minute Cloud Edge Router cold-start pairwise session, Round 14 shows a Controlled Twin: Option A is `Dual-PoP 60/40 Route with Hedged Retry at 165 ms` and Option B is `Single-PoP Unhedged Route`. The SRE prefers Dual-PoP hedged routing over unhedged single-PoP routing, yet `165 ms` is too loose for this tenant's timeout—so they pick Option A and attach the `Threshold Offset (165 -> 135 ms)` tag. How should the preference compiler process this event?",
      choices: [
        "Discard Round 14 because editing the displayed cutoff makes the original pair invalid.",
        "Log the displayed 165 ms route as a loss and the unhedged alternative as the winner.",
        "Save 135 ms for this tenant. Record the adjusted dual-PoP route as preferred.",
        "Apply the 135 ms cutoff as a hard limit for every tenant that uses the hedged route."
      ],
      correctIndex: 2,
      optionExplanations: [
        "Incorrect. The edit supplied two observations. The operator preferred dual routing and needed a tighter cutoff. Discarding the round loses both.",
        "Incorrect. The operator chose the dual route after tightening its cutoff. Recording a win for the single route reverses the topology preference.",
        "Correct: The operator preferred the dual-PoP route after tightening its cutoff to 135 ms. Log that preference using the adjusted route. Save the cutoff for this tenant without interpreting the edit as a rejection of dual routing.",
        "Incorrect. 135 ms was appropriate for this tenant's timeout. Another tenant's timeout could call for a different value."
      ]
    },
    {
      id: "Q12",
      domain: "D2",
      title: "Why Controlled Twins Beat Random Pair Sampling in Rounds 9–20",
      scenario: "You have 4 minutes (`25` pairwise screens) to cold-start a traffic-routing ranker with a domain operator. Engineer X proposes sampling 25 completely random pairs from all 10,000 legal routes. Engineer Y proposes: Rounds 1–8 Archetype Sweep, Rounds 9–20 Controlled 1-Factor Twins (holding 80% of route geometry fixed and flipping ONE lever like `toll_cost` vs `bridge_congestion`), and Rounds 21–25 Active Tie-Break Probing. Why do the matched pairs make it easier to explain the operator’s choice on five new pairs?",
      choices: [
        "Matched pairs give all 10,000 routes equal exposure, so the operator covers them evenly.",
        "When only one lever changes, a preference provides evidence about that lever.",
        "Matched routes mostly produce ties, which provide enough evidence to estimate every ranking weight.",
        "Matching route features makes the earlier legality checks unnecessary for these operator comparisons."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Matched pairs isolate a change even when some routes appear repeatedly. The design does not require equal exposure for all 10,000 routes.",
        "Correct: If seven features change at once, the tap does not show which change mattered. Holding other route conditions fixed makes the effect of the changed feature interpretable. Later pairs can probe where the operator’s choice reverses.",
        "Incorrect. A tie supplies evidence about the pair shown. It does not identify the importance of every other route feature.",
        "Incorrect. Two closely matched routes can both violate the same limit. Check their legality before asking an operator to choose."
      ]
    },
    {
      id: "Q13",
      domain: "D2",
      title: "Hermetic Provenance: `BARE_PIPELINE_SNAPSHOT_LEAKAGE`",
      scenario: "To build a training corpus for an Emergency Ambulance Dispatch unit-assignment specialist, an engineer exports closed incident records after human dispatchers manually corrected them. They generate Candidate #1 from the dispatcher's saved assignment (`source: 'human_snapshot'`) and Candidates #2–#4 from raw call-data rules (`CandidateStrategyProposer`), keeping an `override_hint_count` column that happens to be non-zero whenever `human_snapshot` metadata existed. Offline top-1 accuracy hits 99.4%, then crashes to 54% on raw unedited live calls. What should the preflight check require of the candidate generator?",
      choices: [
        "Generate every candidate from the original call and remove hints from the saved dispatch decision.",
        "Tune the routing margin on fifty dispatch groups to reduce sensitivity to a small development sample.",
        "Limit the objective to the dispatch stage and retain all four candidate sources in that stage.",
        "Split by time of call instead of by incident group and keep the dispatcher-derived candidate."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: The saved dispatch assignment tells the candidate generator what the dispatcher ultimately chose. The hint column can carry the same information even after that candidate is removed. Generate candidates and features from what was available when the call arrived.",
        "Incorrect. A wider calibration sample cannot remove the dispatcher's saved assignment from the input. The answer would still be visible during training.",
        "Incorrect. The dispatcher-derived candidate still contains knowledge of the final action within that one stage.",
        "Incorrect. Tuesday's exported records can already contain Tuesday's completed decisions. A chronological split alone cannot restore what was known when each call arrived."
      ]
    },
    {
      id: "Q14",
      domain: "D2",
      title: "Duplicate Candidates & Multi-Row Sub-Unit Inflation",
      scenario: "In a Cloud Edge Router dataset, `CandidateStrategyProposer` emits 6 candidate routes per request burst, where 3 candidates invoke different heuristic names (`FAST_NORTH`, `LOW_HOP`, `DEFAULT_A`) that all compile down to the exact same PoP hop path! Furthermore, large multi-region bursts log 40 correlated sub-rows under one `job_id`, while single-region bursts log 1 row. What happens if you train and evaluate directly on this raw file?",
      choices: [
        "Collapse identical paths and give each job equal weight. Otherwise duplicate paths and long jobs skew the comparison.",
        "Treat repeated path names as extra training evidence and give each logged sub-row the same weight.",
        "Match candidates by heuristic name so the evaluator can distinguish all six generated strategy IDs.",
        "Drop every multi-region job so the evaluation sees one row per remaining burst."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: Three route names describe one executable path. Treat them as one option. A 40-row job should contribute one job’s worth of evidence and stay in one split, or it can overwhelm the single-row jobs and leak across training and test.",
        "Incorrect. Three names for one path would count that path three times. Equal row weights would also give a 40-row job forty times the influence of a one-row job.",
        "Incorrect. Different strategy IDs can execute the same hops. Comparing names would miss the duplicate that the router actually sends.",
        "Incorrect. Multi-region jobs are part of the intended workload. They can remain in the dataset with one total weight per job."
      ]
    },
    {
      id: "Q15",
      domain: "D2",
      title: "Causal Feature Perturbation Audit",
      scenario: "You suspect subtle future-step target leakage inside a 28-column feature builder for the Cloud Edge Router. One column, `pop_drain_count`, is read from a shared incident context object during replay. Which test would catch an earlier feature changing because the replay already knows a later outcome?",
      choices: [
        "Compute the correlation between each recorded feature and the target across the entire replay.",
        "Vary the later outcomes. Rebuild the earlier features and compare them byte for byte.",
        "Fit a linear model to the earlier features and examine each coefficient’s significance.",
        "Reject columns whose names contain “label” or “target” before reading the incident records."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. A legitimate early signal may correlate strongly with the eventual outcome. Correlation alone cannot tell you when the value became available.",
        "Correct: Change the downstream drain count and rebuild the decision-time features from the same earlier state. Any change in those features exposes leakage. An unchanged result supports the cases exercised by this test.",
        "Incorrect. A significant coefficient describes an association. It cannot tell whether the replay read a value too early.",
        "Incorrect. The suspect column is called pop_drain_count. A neutral name can hide a value filled in after the decision."
      ]
    },
    {
      id: "Q16",
      domain: "D2",
      title: "Why Single-Choice Behavioral Cloning Fails on Valid Ties",
      scenario: "Historical logs from three senior ambulance dispatchers contain only `(incident_state -> chosen_unit)` with no counterfactual candidates evaluated. For low-acuity downtown calls, Dispatcher 1 always sends Unit 12 while Dispatcher 2 always sends Unit 14—both meet every response-time rule at identical cost—and neither dispatcher ever logs sending an out-of-service unit. What two mistakes can a classifier make when it learns to copy the dispatcher from `(state -> chosen_unit)`?",
      choices: [
        "It penalizes equally good unchosen units and lacks examples showing why an unavailable unit fails.",
        "It memorizes downtown addresses and underfits rural calls because address coverage differs by district.",
        "It learns Monday’s dispatch patterns more often than Friday’s because the call volumes differ.",
        "It loses small differences between unit scores because the softmax was evaluated at limited precision."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: The chosen-unit label treats the other equally quick, available unit as a loser. It also omits out-of-service candidates, so the learner sees no example of why one is illegal. Replay the alternatives through the host’s checks to recover both kinds of evidence.",
        "Incorrect. Uneven coverage might hurt rural generalization, but it would not explain why two equally good downtown units receive opposite labels.",
        "Incorrect. Balancing calls by weekday would still give the chosen unit the only positive label. It would add no evidence about unavailable units.",
        "Incorrect. Increasing numerical precision leaves the same single choice as the target. The missing alternative outcomes never reach the loss."
      ]
    },
    // =========================================================================
    // DOMAIN 3: The 4-Tier Cascade & Tie-Aware GBDTs (7 Questions)
    // =========================================================================
    {
      id: "Q17",
      domain: "D3",
      title: "The 4-Way Bakeoff Verdict: T1b Ties T2 on Held-Out Groups",
      scenario: "On a strict 5-fold `SHA-256(group_id)` held-out split of 24 incident burst windows, you run the mandatory 4-Way Bakeoff: `T0` Default Heuristic = `71.2%` (`0.002 ms`), `T1a` Twin Memory = `76.8%` (`0.005 ms`), `T1b` 2D Empirical Lookup Table (`utilizationBin x latencyBin`, `1.8 KB`) = `91.4%` (`0.01 ms`), and `T2` Depth-4 GBDT (`34 KB`, 14 features) = `91.6%` (`0.04 ms`, cluster-bootstrap CI on `T2 - T1b` is `[-0.6%, +1.0%]`). What is the mandatory Rule Lab ship decision?",
      choices: [
        "Deploy the tree. It fits the size budget and has the highest held-out point estimate.",
        "Ship the table. The tree costs more and its measured advantage could be zero.",
        "Increase model capacity and use the same fourteen features to look for a clearer gain.",
        "Switch to random row folds to get a tighter interval around the tree’s 0.2-point gain."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. The tree's gain is 0.2 points, and its interval crosses zero. Its larger footprint and higher latency are known costs; the claimed gain is still uncertain.",
        "Correct: The tree’s estimated gain is 0.2 points, and its interval includes zero. The table is smaller and faster. Keep it in service and identify a group where a richer input or model could plausibly help.",
        "Incorrect. Adding capacity starts a new experiment. It supplies no new evidence that the current tree improves on the table.",
        "Incorrect. A single incident burst can span several rows. Splitting those rows across folds can make the estimate look more certain without adding independent incidents."
      ]
    },
    {
      id: "Q18",
      domain: "D3",
      title: "Walk-Forward Hygiene in `T1a` (`TwinRevisionMemory`)",
      scenario: "In the Quant Order Desk, analysts often upload Revision 1 of a hedging plan on Tuesday (`captured_at = 10:00`) and Revision 2 of the same plan on Thursday (`captured_at = 14:00`) after changing 8% of its legs. You add `T1a` (`TwinRevisionMemory`) using scale-normalized order descriptors. During chronological stream evaluation, `T1a` suddenly reports `99.1%` accuracy—because Tuesday's query matched Thursday's verified Revision 2 already loaded into the memory index! What rule was violated?",
      choices: [
        "Consult verified revisions only after the tree has declined to choose a hedge.",
        "Consult only revisions recorded and verified before the current query.",
        "Compare revisions by raw price levels so shifted prices keep the entries apart.",
        "Remove revision memory from the benchmark and evaluate each plan in isolation."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Changing when the tree calls memory does not change which revisions the index contains. Tuesday could still see Thursday's answer.",
        "Correct: Thursday’s verified revision did not exist when Tuesday’s plan was chosen. Query only entries already recorded and verified at the decision time. Hold out entire firms separately when testing transfer to new firms.",
        "Incorrect. Even if the prices happen to separate these two plans, a future plan with similar prices can still match. The index needs a decision-time cutoff.",
        "Incorrect. Dropping memory avoids testing its behavior altogether. A chronological replay can exercise it using only revisions already verified on each simulated date."
      ]
    },
    {
      id: "Q19",
      domain: "D3",
      title: "How Gradient Boosted Decision Trees Actually Compute Predictions",
      scenario: "A junior teammate inspects an exported SQL Query Ranker `T2` specialist (`50` depth-2 trees, learning rate `η = 0.1`, base score `0.0`) and assumes the model averages the 50 independent trees' votes like a Random Forest (`mean(Tree_1 .. Tree_50)`), so they divide the final sum by 50 in JavaScript—crushing every candidate score near `0.02` and breaking conformal margins! What is the actual mathematical contract of a GBDT?",
      choices: [
        "Add each scaled tree output to the base score.",
        "Multiply the fifty leaf values and scale the product by the learning rate.",
        "Use the leaf value from whichever tree reports the most confident prediction.",
        "Average the fifty tree outputs and widen the abstention margin to match."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: The base score and the first tree leave an error that the next tree tries to correct. At inference, add each scaled correction to the running score. Dividing by fifty would shrink the corrections a second time.",
        "Incorrect. Each tree was fitted to correct the score so far. Multiplication would let one zero correction erase the accumulated prediction.",
        "Incorrect. Each leaf contributes a correction to the running score. Selecting a single tree discards all earlier and later contributions.",
        "Incorrect. Averaging rescales the exported score by fifty. Retuning one margin could hide the difference on some examples while the browser still disagrees with the trained model."
      ]
    },
    {
      id: "Q20",
      domain: "D3",
      title: "Multi-Valid Ties: `zero_tie_penalty = True` vs Single-Label Softmax",
      scenario: "On 40% of SQL Query Planner episodes, two distinct execution plans (`P1: Partitioned Hash Join` and `P2: Pre-Sorted Merge Join`) BOTH pass every memory-spill guard and score `92/100` in counterfactual execution (`objective_tie_actions = [P1, P2]`), though production executed only `P1`. When trained with standard single-winner cross-entropy (`y = [1, 0, 0, 0]`), tree weights oscillate across seeds and demote `Pre-Sorted Merge Join` globally. What fixes this?",
      choices: [
        "Exclude queries with two winning plans and train only on queries with a unique best plan.",
        "Rank both verified winners above inferior plans. Give the tie no preference update.",
        "Duplicate the query with two different one-hot targets and keep the single-winner loss.",
        "Add small random utility offsets so every training query has exactly one winning plan."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Removing 40% of the episodes removes precisely the cases where the model must recognize interchangeable winners.",
        "Correct: P1 and P2 both scored 92 and passed their guards. A training objective can prefer both to P3 and P4 without assigning either winner a penalty for losing the tie-break in the log.",
        "Incorrect. Two one-hot targets give the same pair opposing preferences. They do not encode the measured equality of the two verified plans.",
        "Incorrect. An arbitrary offset declares a winner when the replay found equal utility. The resulting preference tracks the random offset."
      ]
    },
    {
      id: "Q21",
      domain: "D3",
      title: "Preflight Refusal: `TINY_DEV_MARGIN_OVERFITTING` on 9 Groups",
      scenario: "You have a clean cold-start dataset covering only `9` independent dispatch centers (nine independent calibration units). An engineer runs a grid search over 200 float values (`0.005, 0.010, ..., 1.000`) on 2 validation centers and chooses the abstention cutoff `margin_tau = 0.175`. The model makes no errors on the calls it accepts from those two centers. `workshop.preflight` blocks deployment with `TINY_DEV_MARGIN_OVERFITTING`. The team can compare independent model views of the same call or rely on another fitted cutoff. How should it decide when to abstain while it collects more centers?",
      choices: [
        "Tune the margin to six decimal places with one center left out on each fold.",
        "Require agreement between independent model views and passing guards while collecting more centers for calibration.",
        "Set the abstention margin to 0.50 for all centers, regardless of score scale.",
        "Apply the top-ranked candidate at every center until the next development split is available."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. More decimal places cannot create an independent calibration population. With two validation centers, a finely tuned cutoff can fit local quirks.",
        "Correct: Two centers cannot show whether the tuned cutoff generalizes. When independent views disagree, ask for review. When they agree, the candidate must still clear the guards. Check calibration on additional independent centers before fitting a numerical margin.",
        "Incorrect. 0.50 has no established meaning for this ranker's margins. Scores from different centers can have different scales.",
        "Incorrect. Applying every top choice discards the option to request review when the available views disagree."
      ]
    },
    {
      id: "Q22",
      domain: "D3",
      title: "Preflight Refusal: `INVERTED_CASCADE_ORDER`",
      scenario: "To 'let AI handle the easy common cases first,' a developer wires their routing pipeline as: (1) Call `T2` GBDT specialist first; (2) if `T2` confidence `< 0.7`, check `T1a` exact verified Twin Memory; (3) finally check `T0` deterministic regulatory locks. What two bugs does this inverted order create?",
      choices: [
        "A confident illegal choice can escape the guard, and an approximate score can override a verified match.",
        "The same routes are chosen, but common cases reuse the cache later and incur extra latency.",
        "A verified match depends on the tree’s embedding, so running deterministic checks first would prevent reuse.",
        "Keep the tree first, remove the cache, and let the guard inspect only the routes the tree sends onward."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: With the tree first, an illegal route can be accepted before the residency check. Its approximate score can also replace a verified answer on a matching past case. Filter illegal routes first, then consider verified matches before a statistical ranking.",
        "Incorrect. The ordering can change which route is chosen. A high-confidence tree can finish before either the rule or the verified match is consulted.",
        "Incorrect. The exact match is indexed from the verified case descriptors. Checking the deterministic rules first does not remove those descriptors.",
        "Incorrect. A guard that sees only escalated routes never checks the high-confidence ones accepted by the tree."
      ]
    },
    {
      id: "Q23",
      domain: "D3",
      title: "Offline Teacher -> Online Student Flywheel (`< 50 KB` Edge Budget)",
      scenario: "A browser-based SQL Migration & Schema Preflight Checker runs 100% client-side inside the engineer's browser tab (`$0` server cost, instant feedback on 2,000-statement migration files). An expensive offline query-plan simulator + multi-step cost solver takes `4.2 seconds` per statement to find verified optimal index/rewrite repairs. How do you bring that intelligence into the live browser tab without violating latency or `$0` flat-cost boundaries?",
      choices: [
        "Provision a GPU endpoint and upload the SQL bundle when the user opens the checker.",
        "Train a small local ranker on verified offline solutions and check its output in the browser.",
        "Run the 4.2-second solver for each statement on the browser’s main thread and display progress.",
        "Limit the free checker to five statements per file so it can run the original solver unchanged."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. A GPU endpoint adds a server dependency and a per-request cost. The checker is required to work locally on the entire file.",
        "Correct: Use the slow solver offline to generate verified answers and alternatives. Train a compact local ranker on those results and check its choices in the browser. Compare the exported model’s decisions and timing with the verified reference before shipping it.",
        "Incorrect. At 4.2 seconds per statement, 2,000 statements need about 8,400 seconds. A progress display cannot meet the interactive time budget.",
        "Incorrect. A five-statement limit leaves 1,995 statements unchecked in the stated workload."
      ]
    },
    // =========================================================================
    // DOMAIN 4: Traffic Cops, Aliasing, Digital-Twin Physics & Production Replay (7 Questions)
    // =========================================================================
    {
      id: "Q24",
      domain: "D4",
      title: "The Information Ceiling Trap: Escalating 4 Aliased Columns to a Giant LLM",
      scenario: "In a Cloud Edge Router, failure-slice analysis flags a 50% accuracy slice on unpinned CDN read requests where London (`lhr`) beats Madrid (`mad`) when the object is warm in `lhr_warm`, and Madrid beats London when warm in `mad_warm`. Currently, the candidate table logs only 4 scalar columns: `[rtt_ms=64, cpu_pct=38, mem_pct=61, payload_kb=14]`. A teammate proposes routing low-margin rows on those 4 columns to a 400B reasoning LLM (`$0.02`/call, `1.9 s`). Both warm locations are equally common among requests with those four identical values. What accuracy can the larger model achieve on those requests?",
      choices: [
        "General networking knowledge lets the larger model infer the cache location from the four columns.",
        "With equally common opposite outcomes, the four inputs still cap accuracy at 50%. Log the cache location.",
        "Five labeled examples let the larger model separate the warm locations with the original four inputs.",
        "A deeper model with positional encoding can recover the missing location from each row’s scalar features."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. General knowledge does not reveal where this specific object is warm. London and Madrid have identical recorded inputs in the two cases.",
        "Correct: The two warm locations have opposite correct routes and are equally frequent here. Since their four inputs are identical, any fixed prediction is right in only half these cases. Logging the cache location gives the ranker a way to distinguish them.",
        "Incorrect. The five examples might show that either city can win. Identical inputs still offer no way to pick the right city on a new request.",
        "Incorrect. Encoding the position of four numbers preserves their order. Both cache states would still produce the same numbers in the same order."
      ]
    },
    {
      id: "Q25",
      domain: "D4",
      title: "30-Line Traffic Cop & `GroupSplitConformalSet` Routing",
      scenario: "Your Emergency Ambulance Dispatch specialist scores 6 candidate priority codes per call. Using prediction sets (codes retained as plausible by the calibrated model) from `GroupSplitConformalSet` calibrated at `α = 0.05` across 24 held-out dispatch centers, Call #101 yields conformal prediction set `C = {'P1-CARDIAC'}` (`|C| = 1`), Call #102 yields `C = {'P2-FALL', 'P2-FRACTURE'}` (`|C| = 2`, both pass response-time guards), and Call #103 triggers OOD / `|C| = 5` on a garbled intake string `'X99_UNK_CALL?'`. How should the deterministic Traffic Cop route all three?",
      choices: [
        "Apply the sole code for #101, offer both for #102, and send #103 to triage.",
        "Apply the highest-scoring code in each set, including the wide set on the garbled call.",
        "Send all three sets to a second model and let it decide which dispatches need review.",
        "Hold the whole queue until the operator has resolved every call with more than one code."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: Call #101 has one supported code. Call #102 has two legal choices for an operator to compare. Call #103 has five possible codes and a garbled input, so the router should ask for manual triage.",
        "Incorrect. The highest score on the garbled input could identify any of five codes. The policy calls for triage when the input itself is unreliable.",
        "Incorrect. The calibrated sets already distinguish one supported choice, two legal choices and an unreliable input. A second model would replace those explicit routing decisions with another guess.",
        "Incorrect. The uncertain cases do not prevent the singleton call from proceeding. Holding the full queue delays an unrelated supported dispatch."
      ]
    },
    {
      id: "Q26",
      domain: "D4",
      title: "Worker Fleet Latency Prediction & The Container Memory-Cliff (`mem/cap`)",
      scenario: "You are building a Worker Fleet Latency Simulator to predict batch-stage p99 execution latency across container tiers `W1 (145 MB cap)` through `W7 (340 MB cap)`. A teammate trains a pure regressor directly on `(total_bytes_processed_mb, partition_count, scan_mb) -> latency_ms`, where `1 partition x 225 MB peak RAM = 225 MB` looks identical in total bytes to `2 sequential passes x 112.5 MB peak RAM = 225 MB`! What fails at `225 MB` peak RAM on Standard Worker `W3 (205 MB cap)`, and what architecture solves it?",
      choices: [
        "Predict the same latency for both plans because each processes 225 MB of data.",
        "Check peak RAM against the worker cap first. Learn latency residuals for runs that fit.",
        "Find similar SQL descriptions with nearest-neighbor search and use their average runtime.",
        "Use log total bytes in the regression to capture slowdowns on large inputs."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Both plans process 225 MB overall, but one needs the full 225 MB at once. It exceeds W3's 205 MB limit before an ordinary latency estimate applies.",
        "Correct: W3 can hold 205 MB. The single 225 MB partition cannot run on it, even though two 112.5 MB passes fit sequentially. Check peak demand against the hard cap before estimating execution time for the remaining plans.",
        "Incorrect. A similar description can represent a different peak working set. Its average latency cannot make an oversized partition fit this worker.",
        "Incorrect. Taking the logarithm of equal totals still gives equal features. It cannot distinguish simultaneous allocation from two sequential passes."
      ]
    },
    {
      id: "Q27",
      domain: "D4",
      title: "The Upstream Shift Trap: Step 1 Goes Up (+5%), Whole Pipeline Drops (-14%)",
      scenario: "A 4-stage Emergency Ambulance Dispatch pipeline runs: `Stage 1 (Call Category Classifier) -> Stage 2 (Priority Scorer) -> Stage 3 (Unit Assigner) -> Stage 4 (Response-Time Check)`. Team A retrains Stage 1, lifting isolated Stage-1 label accuracy from `88.0%` to `93.2%` on held-out dispatch centers, and merges immediately. Next day, full Stage-4 response-time verification crashes from `91.0%` to `76.5%`! How did a *more accurate* Stage 1 break Stage 4, and what evaluation rule prevents it?",
      choices: [
        "Investigate Stage 4 alone. The improved Stage 1 score rules out the new upstream model.",
        "Run held-out incidents end to end. Trace which Stage 1 errors now reach Stage 4.",
        "Pin Stage 1 to the 88% model permanently and develop the downstream stages in isolation.",
        "Measure Stage 1 with macro-F1 on its labels before repeating the isolated Stage 4 evaluation."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Stage 4 receives the output of the earlier stages. A changed mix of classification errors can break response times even if the fraction classified correctly rises.",
        "Correct: A Stage 1 error on a chest-pain boundary can cost more downstream than an error on a low-acuity call. Follow actual outputs through every stage on held-out incidents and compare final verified outcomes before promotion.",
        "Incorrect. Rolling back could restore the earlier behavior. Keeping the old model forever would neither explain the regression nor test a corrected replacement.",
        "Incorrect. A different summary of Stage 1 still leaves its output disconnected from Stage 4. The reported failure occurs at the end of the chain."
      ]
    },
    {
      id: "Q28",
      domain: "D4",
      title: "Exposing the 84% Status-Quo UI Anchoring Mirage",
      scenario: "You launch a shadow/suggest UI in an order-routing console where the `T2` specialist pre-fills the recommended route button in blue. After two weeks, product analytics celebrates: *'Operators kept our pre-filled route 84.2% of the time—ship to 100% auto-apply!'* A skeptical Rule Lab auditor suspects busy operators just click `[Enter]` on whatever button is pre-highlighted. How do you measure true specialist lift honestly?",
      choices: [
        "Compare the acceptance rate with 50% and promote the model if the difference persists.",
        "Randomize a no-default group, log assignment probabilities, and compare verified outcomes across groups.",
        "Poll five operators about how often they check the suggestion before pressing Enter.",
        "Increase the prominence of the default route and measure whether more operators keep it."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. The highlighted route has no reason to receive exactly half the clicks by chance. Comparing with 50% leaves the effect of highlighting unmeasured.",
        "Correct: Keeping a highlighted route measures what operators clicked. Randomly omit the suggestion on some cases and compare the resulting verified SLA outcomes. Record each case’s assignment probability so the comparison can account for unequal exposure.",
        "Incorrect. An operator's account of their habits cannot tell you the verified outcome the same assignment policy would produce without a preselected route.",
        "Incorrect. A more prominent default can increase clicks without improving a single routing outcome."
      ]
    },
    {
      id: "Q29",
      domain: "D4",
      title: "Stage-Scoped Objectives (`UNSCOPED_STAGE_OBJECTIVE`)",
      scenario: "A 3-stage Cloud Edge Router rollout wizard splits work into `Stage 1: Residency Region Lock`, `Stage 2: PoP Weight Balancing`, and `Stage 3: Failover Capacity Sizing`. While training the `Stage 2` specialist (`ScopedChainRanker`), an engineer sets its training reward to the *global* sum of edits across all 3 stages—causing the `Stage 2` weight ranker to start mutating `Stage 3` failover-capacity attributes early before capacity checks have initialized! Which rule keeps the weight-balancing stage within its assigned work?",
      choices: [
        "Limit Stage 2’s candidate edits and reward to its own nodes. Check downstream compatibility separately.",
        "Give the ranker one shared action space and reward useful edits across the entire rollout.",
        "Allow cross-stage edits only when the Stage 2 ranker reports confidence above 0.95.",
        "Run capacity sizing before residency selection so the weight ranker sees initialized capacities."
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: Assign each editable node to its stage. The balancing ranker may propose weight changes and receive credit for them. Later stages still check whether the resulting route can meet capacity and failover requirements.",
        "Incorrect. A shared action space lets the balancing ranker change capacity before that stage runs. Rewarding all edits gives it a reason to do so.",
        "Incorrect. High confidence does not give the balancing stage ownership of capacity. Its proposals would still bypass the later stage's checks.",
        "Incorrect. Reordering stages does not restrict what the weight ranker can change. It could still overwrite a capacity decision owned by another stage."
      ]
    },
    {
      id: "Q30",
      domain: "D4",
      title: "Online Control Loop Glitches (`TransientObservationGuard` & `CorroboratedAbortPolicy`)",
      scenario: "During live execution of an automated 12-minute Cloud Edge Router traffic migration, a single dropped health probe (`16 ms` transient packet glitch) momentarily spikes `probeLossRate` to `0.99`, causing a naive online safety monitor to immediately abort the entire migration and roll back 94% completed PoPs! Yet ignoring a genuine PoP failure for 30 seconds is also unsafe. How should online abort gates be engineered?",
      choices: [
        "Turn off automatic aborts and review migration failures after the last site has finished.",
        "Require repeated failures or an independent signal before aborting. Checkpoint completed sites.",
        "Fit a sequence model to probe loss and abort as soon as it predicts persistent trouble.",
        "Lower the single-sample abort threshold so a genuine failure trips rollback earlier."
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect. Waiting until the migration ends leaves a genuine continuing site failure unchecked for up to twelve minutes.",
        "Correct: One lost probe and a failing site can give the same first reading. Check for persistence across samples or corroboration from an independent health signal within the permitted response time. Keep checkpoints for sites that already verified cleanly.",
        "Incorrect. A single model prediction could still react to the dropped probe. The monitor needs evidence of persistence or corroboration within the response window.",
        "Incorrect. Lowering the threshold makes the same lone bad sample at least as likely to trigger a rollback. It does not distinguish a transient from a sustained failure."
      ]
    }
  ];
  function mulberry326(seed) {
    let a = seed >>> 0;
    return function() {
      a |= 0, a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function seededShuffle2(items, rng) {
    let arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      let j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function buildSeededExam(seed = 202612) {
    let numericSeed = Number.isFinite(Number(seed)) ? Math.abs(Math.trunc(Number(seed))) || 1 : 202612, rng = mulberry326(numericSeed), shuffledQuestions = seededShuffle2(EXAM_QUESTIONS, rng).map((q, displayIdx) => {
      let optionEntries = q.choices.map((text, origIdx) => ({
        text,
        origIdx,
        isCorrect: origIdx === q.correctIndex,
        explanation: q.optionExplanations[origIdx]
      })), shuffledOptions = seededShuffle2(optionEntries, rng), newCorrectIndex = shuffledOptions.findIndex((o) => o.isCorrect);
      return {
        id: q.id,
        displayNumber: displayIdx + 1,
        domain: q.domain,
        domainTitle: EXAM_DOMAINS.find((d) => d.id === q.domain)?.title || q.domain,
        title: q.title,
        scenario: q.scenario,
        choices: shuffledOptions.map((o) => o.text),
        optionExplanations: shuffledOptions.map((o) => o.explanation),
        correctIndex: newCorrectIndex
      };
    });
    return {
      seed: numericSeed,
      passingScore: PASSING_SCORE,
      totalQuestions: TOTAL_QUESTIONS,
      questions: shuffledQuestions
    };
  }
  function gradeExamSession(session, userAnswers = {}) {
    let correctCount = 0, answeredCount = 0, domainStats = new Map(
      EXAM_DOMAINS.map((d) => [d.id, { ...d, correct: 0, total: 0, pct: 0 }])
    ), questionResults = session.questions.map((q) => {
      let picked = Object.prototype.hasOwnProperty.call(userAnswers, q.id) && userAnswers[q.id] !== null ? Number(userAnswers[q.id]) : null, isAnswered = picked !== null && Number.isInteger(picked);
      isAnswered && (answeredCount += 1);
      let isCorrect = isAnswered && picked === q.correctIndex;
      isCorrect && (correctCount += 1);
      let ds = domainStats.get(q.domain);
      return ds && (ds.total += 1, isCorrect && (ds.correct += 1)), {
        ...q,
        pickedIndex: picked,
        isAnswered,
        isCorrect
      };
    }), domainBreakdown = Array.from(domainStats.values()).map((d) => ({
      ...d,
      pct: d.total > 0 ? Number((d.correct / d.total * 100).toFixed(1)) : 0
    })), scorePct2 = Number((correctCount / session.totalQuestions * 100).toFixed(1)), passed = correctCount >= session.passingScore;
    return {
      seed: session.seed,
      correctCount,
      totalQuestions: session.totalQuestions,
      passingScore: session.passingScore,
      answeredCount,
      scorePct: scorePct2,
      passed,
      badgeLabel: passed ? "CERTIFIED RULE LAB SPECIALIST ARCHITECT" : "NOT YET CERTIFIED — REVIEW AUTOPSY & RETAKE WITH NEW SEED",
      domainBreakdown,
      questionResults
    };
  }

  // practical-exam.js
  var PRACTICAL_LABS = [
    {
      id: "lab1-wod-forge",
      number: 1,
      title: "Practical Lab 1 — SQL Query Memory-Grant Ranker Stuck at 54% & Spilling Temp Disk",
      domainBadge: "Cold-Start · Candidate Variance · Guard Sandwich",
      incidentBrief: "Query planner SLA compliance tanked this week: held-out unseen-schema plan concordance is stuck at 54.0% (barely above coin-flip), 14.2% of shipped join plans exceed the worker temp-disk spill ceiling (> 100 MB), AND preflight reports a 16.8% false-veto rate on analytical hash-join queries.",
      slaTargets: [
        "Held-Out Unseen-Schema Concordance >= 91.0%",
        "Temp-Disk Spill Violations == 0.0%",
        "Pre-Filter False-Veto Rate <= 2.0%",
        "Tight-Loop Latency <= 1.00 ms"
      ],
      diagnostics: [
        {
          tabId: "preflight",
          tabLabel: "1. Preflight & Feature Schema",
          lines: [
            "$ python -m cascade.preflight query_episodes.jsonl --bare-pipeline --report-slices",
            "[FAIL] CANDIDATE_BLIND_FEATURES: 98.4% of variance in X=[table_count, row_est_m, pool_free_pct, qps, timeout_s] is CONSTANT across candidate plans [A, B, C, D] within the same query!",
            "       Example Query #402: Plan_A=[4, 1.8, 64, 310, 35], Plan_B=[4, 1.8, 64, 310, 35], Plan_C=[4, 1.8, 64, 310, 35]",
            "[FAIL] OVER_ZEALOUS_GUARD_FALSE_VETO: Pre-Filter rule `NO_GRANT_OVER_135_MB` rejected 16.8% of verified SLA-compliant analytical queries (ceiling <= 2.0%)."
          ]
        },
        {
          tabId: "ledger",
          tabLabel: "2. Post-Step Replay Ledger",
          lines: [
            "Query #419 | Chosen: PLAN_B (4-Way Broadcast Hash Join, 275 MB peak) | pre_filter: PASS (engine enabled)",
            "           | post_verifier: DISABLED -> Shipped with projected_temp_spill_mb = 138 (LIMIT <= 100) -> VIOLATION!",
            "Query #422 | objective_tie_actions = [PLAN_A_HASH, PLAN_C_MERGE] (both verified 92/100 utility)",
            "           | trainer_loss = single_label_cross_entropy (zero_tie_penalty=False) -> PLAN_C penalized -0.64!"
          ]
        },
        {
          tabId: "architecture",
          tabLabel: "3. Current Pipeline Wiring",
          lines: [
            "Current Active Config:",
            "  - Candidate Features: Global Query Context Only (0 per-plan projected columns)",
            "  - Pre-Filter Guard: Engine Capability Check + Hard Cap `memory_grant_mb <= 135`",
            "  - T2 Trainer: Depth-3 GBDT with Naive Single-Label Softmax",
            "  - Post-Verifier: OFF"
          ]
        }
      ],
      levers: [
        {
          key: "projectCandidateDescriptors",
          label: "Project per-plan descriptors (`plan_ram_pct_of_cap`, `plan_skew_headroom`, `plan_spill_delta_mb`, `plan_sla_margin`)",
          defaultOn: !1
        },
        {
          key: "escalateGlobalStateToLlm",
          label: "Escalate the existing 5 global query columns (`tables, rows, pool, qps, timeout`) to a 400B Cloud LLM (`1,840 ms`)",
          defaultOn: !1
        },
        {
          key: "demote135LbHardGuard",
          label: "Demote `memory_grant_mb > 135` out of the Pre-Filter Guard into a continuous `ram_pct_of_cap` ranking feature",
          defaultOn: !1
        },
        {
          key: "enableLumbarPostVerifier",
          label: "Enable deterministic Temp-Spill Post-Verifier (`temp_spill_mb <= 100`) with Ranked #2/#3 auto-recovery",
          defaultOn: !1
        },
        {
          key: "deleteAllTieEpisodes",
          label: "Drop all 42% co-optimal tie queries from training so single-label softmax never sees ties",
          defaultOn: !1
        },
        {
          key: "enableZeroTiePenaltyListwise",
          label: "Switch `T2` trainer to tie-aware listwise boosted ranking (`zero_tie_penalty=True`)",
          defaultOn: !1
        }
      ]
    },
    {
      id: "lab2-athlete-cliff",
      number: 2,
      title: "Practical Lab 2 — 100,000-Athlete Leaderboard Percentile & Barbell-Cliff Simulator Off by 2:12 Near the Weight Cap",
      domainBadge: "Capacity-Cliff Physics · DNF Boundary · Whole-Group Split",
      incidentBrief: "Your leaderboard simulator predicts finish times for a 100,000-athlete open workout: `25` barbell cleans, then `15` high-skill bar gymnastics reps. Its dashboard claims a `12 s` average error. Yet for the median athlete, whose **1-rep max** (heaviest weight lifted once) is `205 lb`, the straight-line model predicts `4:57` at `185 lb` (`90%` of max). The real finish is `7:09`, off by **2:12**, because near `90%` every rep becomes a single with a long rest. At `225 lb` (`110%` of max) it still predicts `5:34`, but the athlete records a **DNF** (Did Not Finish — blocked at the weight cap): zero reps.",
      slaTargets: [
        "Unseen-Workout Finish-Time MAE <= 25.0 s",
        "Whole-Athlete & Whole-Workout Split Hygiene == PASS (0 shared groups)",
        "10th..99.9th Percentile Tier Inversions == 0",
        "Median Athlete at 225 lb (110% of max) == DNF EXACT"
      ],
      diagnostics: [
        {
          tabId: "residual",
          tabLabel: "1. Median Athlete Barbell-Cliff & Residual Trace",
          lines: [
            "Test Workout: 25 barbell cleans @ 185 lb + 15 high-skill bar gymnastics reps",
            "Median Athlete Anchor: 1-rep max = 205 lb -> 185 lb is 90.2% of max (single reps with long rests!)",
            "Chapter 6 bands: <= 65% unbroken sets | 65-85% short broken sets | 85-100% single reps with rests | > 100% DNF",
            "Current Straight-Line Formula: fitted on 235-340 lb athletes only -> predicts 4:57 for the median athlete",
            "Observed Reality @ 90.2% of max: single reps + grip fatigue before the bar gymnastics = 7:09 (off by 2:12)",
            "At 225 lb (110% of max): straight line predicts 5:34; the median athlete records DNF (0 reps)"
          ]
        },
        {
          tabId: "split",
          tabLabel: "2. Validation Split Audit",
          lines: [
            "Split Audit (`evaluate_simulator.py`):",
            "  - Method: `train_test_split(score_rows, test_size=0.20, random_state=7)`",
            "  - Overlap Check: 100% of athlete IDs and workout IDs appear in BOTH train and test!",
            "  - Consequence: the model memorized each athlete's usual finish (`12 s` fake MAE), masking a `96 s` error on unseen workouts!"
          ]
        },
        {
          tabId: "curve",
          tabLabel: "3. Percentile Tier Order Check",
          lines: [
            "Checking predicted finish across the seven leaderboard tiers [10th 145 lb max .. 99.9th 340 lb max]:",
            "  - Current Straight Line + Leaked Tree: 3 inversions at heavy loads (25th-percentile athlete predicted faster than the median!)",
            "  - Required: a capacity-cliff physics base that keeps stronger athletes faster at the same load + a bounded residual tree checked on whole held-out athletes."
          ]
        }
      ],
      levers: [
        {
          key: "enableNonlinearPct1RmPhysics",
          label: "Replace the straight line with capacity-cliff physics by `% of 1-rep max` (`<= 65%` unbroken -> `65-85%` short broken sets -> `85-100%` single reps -> `> 100%` DNF) for all seven tiers",
          defaultOn: !1
        },
        {
          key: "enforceLoyoEventSplit",
          label: "Hold out whole athletes and whole workouts: split by `SHA-256(athlete_id)` and `SHA-256(workout_id)` (`train_groups ∩ test_groups = ∅`)",
          defaultOn: !1
        },
        {
          key: "useWorkoutTextCosineKnn",
          label: "Replace capacity physics with `k-NN (k=5)` cosine similarity on workout-description text embeddings",
          defaultOn: !1
        },
        {
          key: "enableBoundedResidualGbdt",
          label: "Train a bounded residual tree (a tiny tree predicting only what the physics misses) on `(observed_sec - physics_sec)` to capture grip fatigue from heavy cleans",
          defaultOn: !1
        },
        {
          key: "trainUnconstrainedDeepMlp",
          label: "Predict each percentile tier independently with 7 unconstrained 6-layer neural nets (no stronger-is-faster anchor)",
          defaultOn: !1
        },
        {
          key: "keepRandomLeaderboardSplit",
          label: "Keep the `80/20` random score-row split so every athlete has rows in `train`",
          defaultOn: !1
        }
      ]
    },
    {
      id: "lab3-edge-router-latency",
      number: 3,
      title: "Practical Lab 3 — Cloud Edge Router Silent 203 ms Latency Bug & 84% Anchoring Mirage",
      domainBadge: "Execution Fidelity · Coupled Verifier · Off-Policy DR",
      incidentBrief: "Chaos after Friday's Cloud Edge Router release: (1) `8.8%` of exported route tables breach the latency SLA (`203 ms > 120 ms` p99), (2) Saturday's automated retraining job caused unseen-incident ranker accuracy to crash from `93.4%` to `61.8%`, yet (3) the PM wants to keep shipping because 'operators accepted our blue pre-filled default 84.2% of the time!'",
      slaTargets: [
        "Exported Route-Table Latency SLA Violations == 0.0%",
        "Unseen-Incident Ranker Accuracy >= 92.0%",
        "Off-Policy Anchoring Audit == DEBIASED (10% Control + DR Lift >= +12%)",
        "Host Bug Quarantine (`train_eligible=false`) == ACTIVE"
      ],
      diagnostics: [
        {
          tabId: "fidelity",
          tabLabel: "1. Execution Fidelity Diff",
          lines: [
            "Record #881 (Incident_19, Step 6) | Chosen: ROUTE_C (in-region PoP pair, 60/40 weighted split)",
            "  - Pre-Serialization Check: p99 = 98 ms (LEGAL <= 120), utilization = 71% (LEGAL <= 88%)",
            "  - Host Route-Table Exporter (`route_writer.mjs` line 44): wrote `weight` (60) into the `ttl_ms` column (5000)!",
            "  - Post-Export Latency Check: p99 = 203 ms (SLA VIOLATION > 120 ms)!",
            "  - Nightly Trainer: ingested 108 `route_writer` failures as `MODEL_RANKING_MISS` negatives -> accuracy fell 93.4% -> 61.8%!"
          ]
        },
        {
          tabId: "telemetry",
          tabLabel: "2. UI Telemetry & Anchoring Log",
          lines: [
            "Suggest-Console Analytics (N = 2,400 route decisions):",
            "  - Pre-filled blue default kept by operator: 84.2% (median dwell time before `[Enter]`: 0.78 sec!)",
            "  - `no_suggestion_control` arm allocation: 0.0% (DISABLED)",
            "  - `logged_propensity`: NOT RECORDED -> `DoublyRobustCascadeEvaluator` refused with `MISSING_UNANCHORED_CONTROL`."
          ]
        },
        {
          tabId: "repair",
          tabLabel: "3. Retry Coupling Trace",
          lines: [
            "Retry #19 on Utilization Violation (`91% > 88%`):",
            "  - Shifted 20% of traffic to a farther PoP, checked `utilization <= 88%` ONLY -> shipped a route with `p99 = 134 ms` (> 120 ms SLA)!",
            "  - `CoupledRepairValidator` currently OFF."
          ]
        }
      ],
      levers: [
        {
          key: "enableExecutionFidelityQuarantine",
          label: "Enable `ExecutionFidelityClassifier` (`HOST_APPLY_DEFECT` -> `train_eligible = false`) & roll back poisoned nightly weights",
          defaultOn: !1
        },
        {
          key: "tripleLatencyNegativeWeight",
          label: "Triple negative loss weight (`3.0x`) on all `203 ms` rows so the GBDT stops picking weighted PoP splits",
          defaultOn: !1
        },
        {
          key: "fixRouteWriterAndFullCoupledVerifier",
          label: "Fix the `route_writer` column bug + run full `Top2BatchVerifier` & `CoupledRepairValidator` (`p99 <= 120 ms`, utilization, residency) on serialized output",
          defaultOn: !1
        },
        {
          key: "relaxLatencyCapTo250",
          label: "Raise the post-verifier latency limit from `120 ms` to `250 ms` so `203 ms` rows pass cleanly",
          defaultOn: !1
        },
        {
          key: "enableTenPctControlAndDr",
          label: "Hold back randomized `10%` `no_suggestion_control` arm + `logged_propensity` and grade via `DoublyRobustCascadeEvaluator`",
          defaultOn: !1
        },
        {
          key: "autoShipFrom84PctKeepRate",
          label: "Promote directly to 100% autonomous apply based on the `84.2%` operator default-keep rate",
          defaultOn: !1
        }
      ]
    }
  ];
  function evaluatePracticalLab(labId, leverState = {}) {
    if (labId === "lab1-wod-forge")
      return evalLab1(leverState);
    if (labId === "lab2-athlete-cliff")
      return evalLab2(leverState);
    if (labId === "lab3-edge-router-latency")
      return evalLab3(leverState);
    throw new Error(`Unknown practical lab id: ${labId}`);
  }
  function evalLab1(s) {
    let concordance = 54, lumbarViolations = 14.2, falseVeto = 16.8, latencyMs = 0.02, logs = [];
    s.projectCandidateDescriptors ? (concordance += 27.5, latencyMs += 0.01, logs.push("[PASS] Per-plan descriptors projected (`plan_ram_pct_of_cap`, `plan_skew_headroom`, `plan_spill_delta_mb`): intra-query variance restored.")) : logs.push("[FAIL] CANDIDATE_BLIND_FEATURES still active: all 4 candidate plans share identical global query numbers!"), s.demote135LbHardGuard ? (falseVeto = 0.8, concordance += 5.8, logs.push("[PASS] Demoted `memory_grant_mb > 135` to `ram_pct_of_cap` ranking feature: pre-filter false-veto rate dropped 16.8% -> 0.8% (<= 2.0%).")) : logs.push("[FAIL] OVER_ZEALOUS_GUARD_FALSE_VETO: `memory_grant_mb <= 135` pre-filter still blocks 16.8% of verified analytical queries."), s.enableLumbarPostVerifier ? (lumbarViolations = 0, concordance += 1.4, latencyMs += 0.01, logs.push("[PASS] Deterministic Temp-Spill Post-Verifier + Candidate #2 Failover enabled: disk-spill violations 14.2% -> 0.0%.")) : logs.push("[FAIL] Post-Verifier missing: 14.2% of shipped plans exceed temp-disk spill cap (> 100 MB)."), s.enableZeroTiePenaltyListwise ? (concordance += 5.5, logs.push("[PASS] Tie-aware listwise boosted ranking (`zero_tie_penalty=True`) stabilized co-optimal join ties (+5.5% concordance).")) : logs.push("[WARN] Single-label cross-entropy still creates false-negative gradients on verified co-optimal plans."), s.escalateGlobalStateToLlm && (latencyMs = 1840, s.projectCandidateDescriptors || (concordance = 54), logs.push("[TRAP] INFORMATION_CEILING_ESCALATION: Calling a 400B LLM blew latency to 1,840 ms (> 1.0 ms SLA) without adding per-plan columns!")), s.deleteAllTieEpisodes && (concordance -= 11.2, logs.push("[TRAP] Censoring 42% co-optimal tie queries starved training coverage and dropped held-out generalization (-11.2%).")), concordance = Number(Math.max(25, Math.min(98.5, concordance)).toFixed(1));
    let checks = [
      { label: "Unseen-Schema Concordance >= 91.0%", observed: `${concordance}%`, passed: concordance >= 91 },
      { label: "Temp-Disk Spill Violations == 0.0%", observed: `${lumbarViolations.toFixed(1)}%`, passed: lumbarViolations === 0 },
      { label: "Pre-Filter False-Veto Rate <= 2.0%", observed: `${falseVeto.toFixed(1)}%`, passed: falseVeto <= 2 },
      { label: "Inference Latency <= 1.00 ms", observed: `${latencyMs.toFixed(2)} ms`, passed: latencyMs <= 1 }
    ];
    return { labId: "lab1-wod-forge", passed: checks.every((c) => c.passed), checks, logs, headlineMetric: `${concordance}% Concordance` };
  }
  function evalLab2(s) {
    let maeSec = 96, splitClean = !1, inversions = 3, dnfExact = !1, logs = [];
    s.enforceLoyoEventSplit && !s.keepRandomLeaderboardSplit ? (splitClean = !0, logs.push("[PASS] Whole-athlete & whole-workout split active (`SHA-256(athlete_id)`, `SHA-256(workout_id)`): 0 athletes or workouts shared across train & test.")) : (splitClean = !1, logs.push("[FAIL] Split Hygiene Violation: random row split leaks the same athletes and workouts into train and test!")), s.enableNonlinearPct1RmPhysics && !s.useWorkoutTextCosineKnn ? (maeSec = 31, inversions = 0, dnfExact = !0, logs.push("[PASS] Capacity-cliff physics active: median athlete at 185 lb (90.2% of max) lands in single reps (7:09), and 225 lb (110% of max) returns DNF.")) : s.useWorkoutTextCosineKnn ? (maeSec = 84, dnfExact = !1, logs.push("[TRAP] Text-embedding `k-NN` treated '25 cleans @ 225 lb' and '25 cleans @ 135 lb' as 0.99 cosine-similar strings -> 84 s MAE!")) : logs.push("[FAIL] Straight-line strength scaling still active: underpredicts the median athlete at 90% of max by 2:12 and never predicts DNF above 100%."), s.enableBoundedResidualGbdt && s.enableNonlinearPct1RmPhysics && !s.useWorkoutTextCosineKnn ? (maeSec = 19, logs.push("[PASS] Bounded residual tree captured grip fatigue from heavy cleans: unseen-workout MAE dropped 31.0 s -> 19.0 s (<= 25.0 s)!")) : s.enableBoundedResidualGbdt && !s.enableNonlinearPct1RmPhysics && (maeSec = 58, logs.push("[WARN] A residual tree alone, without capacity-cliff physics, cannot extrapolate to unseen loads above 95% of max (58 s MAE).")), s.trainUnconstrainedDeepMlp && (inversions = 2, maeSec += 18, logs.push("[TRAP] Seven unconstrained 6-layer nets introduced 2 tier inversions (75th-percentile athlete predicted slower than the median at 185 lb)!")), maeSec = Number(maeSec.toFixed(1));
    let checks = [
      { label: "Unseen-Workout MAE <= 25.0 s", observed: `${maeSec} s`, passed: maeSec <= 25 },
      { label: "Whole-Athlete & Whole-Workout Split Hygiene", observed: splitClean ? "PASS (0 overlap)" : "LEAKED", passed: splitClean },
      { label: "10th..99.9th Tier Inversions == 0", observed: `${inversions} inversions`, passed: inversions === 0 },
      { label: "Median Athlete at 225 lb (110% of Max) DNF Check", observed: dnfExact ? "EXACT (DNF)" : "PREDICTED 5:34", passed: dnfExact }
    ];
    return { labId: "lab2-athlete-cliff", passed: checks.every((c) => c.passed), checks, logs, headlineMetric: `${maeSec} s Unseen-Workout MAE` };
  }
  function evalLab3(s) {
    let slaViolationsPct = 8.8, unseenRankerPct = 61.8, offPolicyValid = !1, drLiftPct = 0, hostQuarantineActive = !1, logs = [];
    if (s.enableExecutionFidelityQuarantine && !s.tripleLatencyNegativeWeight ? (hostQuarantineActive = !0, unseenRankerPct = 93.6, logs.push("[PASS] `ExecutionFidelityClassifier` quarantined 108 `HOST_APPLY_DEFECT` export rows (`train_eligible=false`) and restored clean `93.6%` ranker weights.")) : s.tripleLatencyNegativeWeight ? (hostQuarantineActive = !1, unseenRankerPct = 53.1, logs.push("[TRAP] Tripling negative weight on `HOST_APPLY_DEFECT` export rows poisoned the GBDT further (accuracy crashed to 53.1%)!")) : logs.push("[FAIL] Poisoned nightly GBDT weights still active (61.8% unseen-incident accuracy)."), s.fixRouteWriterAndFullCoupledVerifier && !s.relaxLatencyCapTo250 ? (slaViolationsPct = 0, logs.push("[PASS] Fixed the `route_writer` column index + enforced full coupled `Top2BatchVerifier` (`p99 <= 120 ms`, `utilization <= 88%`): 0.0% latency or utilization violations.")) : s.relaxLatencyCapTo250 ? (slaViolationsPct = 8.8, logs.push("[TRAP] Raising the latency cap to 250 ms breaks the 120 ms SLA the customer was promised (`VACUOUS_PASS`: slow routes still ship)!")) : logs.push("[FAIL] `route_writer` weight-into-ttl column bug & uncoupled retry still shipping 8.8% latency errors."), s.enableTenPctControlAndDr && !s.autoShipFrom84PctKeepRate) {
      offPolicyValid = !0, drLiftPct = hostQuarantineActive ? 16.4 : -9.2;
      let audit = `The randomized 10% no-suggestion control estimates ${drLiftPct > 0 ? `+${drLiftPct}%` : `${drLiftPct}%`} lift in verified route outcomes.`;
      logs.push(hostQuarantineActive ? `[PASS] ${audit} The restored ranker improves on decisions made without a suggestion and clears the +12% target.` : `[FAIL] ${audit} The poisoned ranker makes outcomes worse than the control. Quarantine the exporter failures and restore the clean weights.`);
    } else s.autoShipFrom84PctKeepRate ? (offPolicyValid = !1, logs.push("[TRAP] Shipping 100% auto-apply from a raw 84.2% UI default-keep rate (`0.78s` click inertia, `0%` control arm) failed off-policy audit!")) : logs.push("[FAIL] Missing 10% `no_suggestion_control` arm: cannot separate specialist quality from UI status-quo anchoring.");
    let checks = [
      {
        label: "Latency SLA Violations == 0.0%",
        observed: s.relaxLatencyCapTo250 ? "8.8% (CAP RAISED TO 250 ms!)" : `${slaViolationsPct.toFixed(1)}%`,
        passed: slaViolationsPct === 0 && !s.relaxLatencyCapTo250
      },
      {
        label: "Unseen-Incident Ranker >= 92.0%",
        observed: `${unseenRankerPct.toFixed(1)}%`,
        passed: unseenRankerPct >= 92
      },
      {
        label: "Host Bug Quarantine (`train_eligible=false`)",
        observed: hostQuarantineActive ? "ACTIVE" : "POISONED",
        passed: hostQuarantineActive
      },
      {
        label: "10% Control + Doubly Robust Lift >= +12%",
        observed: offPolicyValid ? `${drLiftPct >= 0 ? "+" : ""}${drLiftPct.toFixed(1)}% DR Lift` : "UNANCHORED MISSING",
        passed: offPolicyValid && drLiftPct >= 12
      }
    ];
    return { labId: "lab3-edge-router-latency", passed: checks.every((c) => c.passed), checks, logs, headlineMetric: `${unseenRankerPct.toFixed(1)}% Clean / ${slaViolationsPct.toFixed(1)}% SLA Breach` };
  }
  function gradeAllPracticalLabs(allLabStates = {}) {
    let results2 = PRACTICAL_LABS.map((lab) => {
      let state10 = allLabStates[lab.id] || {};
      return {
        lab,
        evaluation: evaluatePracticalLab(lab.id, state10)
      };
    }), passedCount = results2.filter((r) => r.evaluation.passed).length;
    return {
      passedCount,
      totalLabs: PRACTICAL_LABS.length,
      allPassed: passedCount === PRACTICAL_LABS.length,
      badgeLabel: passedCount === PRACTICAL_LABS.length ? "CERTIFIED HANDS-ON RULE LAB TROUBLESHOOTER (3/3 LABS CLEARED)" : `${passedCount} / ${PRACTICAL_LABS.length} PRACTICAL LABS CLEARED — INSPECT DIAGNOSTICS & RE-RUN REPLAY`,
      results: results2
    };
  }

  // jam-pack.js
  var FTL_VERSION = "0.4.1", FTL_SLUG = "rule-lab-masterclass", FTL_JAM_CASES = [
    {
      number: 1,
      tier: "Core mechanism lab",
      title: "Who owns the rejected reservation?",
      idea: "Failure classifier: a ranking miss by the model versus a defect in the host that carries out the pick.",
      brief: "6 of 10 slots are busy. The scheduler ranks a request for 6 more first. The host prepares a provisional reservation for 8, rejects it, and admits a smaller job. The nightly training export says the ranker tried to use 14 slots. Trace what each component contributed before the next training run.",
      symptom: "The rejection ledger credits the model with a total it never proposed. The same ledger chooses the examples used to train tomorrow's ranker."
    },
    {
      number: 2,
      tier: "Fault diagnosis lab",
      title: "The replay that knew every new customer",
      idea: "Group split: every record from one customer stays on one side of the train/test split.",
      brief: "The release team scores 7 of 24 saved routing decisions and gets all 7 right. Support uses the same archive, sets aside all 12 decisions from two firms, and replays their arrivals as new customers. The router misses all 12. Trace which records supplied each prediction before approving the router.",
      symptom: "A router billed as ready for new firms cites those firms' own prior routes as evidence on its held-out records."
    },
    {
      number: 3,
      tier: "Application capstone lab",
      title: "Can a new library trust the replica trial?",
      idea: "Guarded ranking plus a fair bakeoff: verify what was booked, hold out whole libraries and count every request.",
      brief: "A library wants to choose among catalog replicas. It can stage two provisional bookings per request. An evaluator recommends a learned policy, yet a reviewer finds familiar library histories in the trial and bookings whose staged increments disagree with the offer. Repair the replay and defend its denominator before the next library opens.",
      symptom: "A third-ranked replica can appear on a receipt, a changed booking can remain eligible, and revision identifiers change which libraries supply the reported score."
    }
  ], FTL_PART_C = [
    {
      id: "C1",
      title: "Design and trade-offs",
      prompt: "A library pool serves 400 book requests a minute. Each request can stage at most two reservations. At noon 6 of 10 slots are busy and the ranked offers ask for 5, 4 and 2 slots. Design a decision record and booking protocol that remain auditable when overlapping requests reach the pool together."
    },
    {
      id: "C2",
      title: "Incident autopsy",
      prompt: "A reader complains that a cheap copy is disappearing from suggestions. Among 30 recent refusals, one trace at occupancy 4 shows a request for 3 slots, a staged increment of 4, and a verified fallback for 2. The pool limit was 7. Diagnose this trace and design a check on the next training export."
    },
    {
      id: "C3",
      title: "Transfer to a new domain",
      prompt: "A museum wants to sort scans from new collections. Each collection contributes 20 near-duplicate scans. On 100 held scans the table sorter is correct on 88 and refers 12, while a larger sorter is correct on 91, refers 3 and misroutes 6. A misroute costs four reviews. How would you decide what to release?"
    }
  ];
  function ftlJamCommands(caseNumber = 1) {
    let n = Number(caseNumber) || 1, workspace = `ftl-jam-${FTL_SLUG}-case-${n}`;
    return [
      `# expect version ${FTL_VERSION}`,
      "ftl version",
      `# find ${FTL_SLUG} in the list`,
      "ftl list",
      "# five short modules",
      `ftl learn ${FTL_SLUG}`,
      `ftl jam ${FTL_SLUG} --case ${n}`,
      "# edit solution.mjs in this folder",
      `cd ${workspace}`,
      "# run inside the workspace",
      "ftl verify"
    ];
  }
  function ftlExamCommands() {
    return [
      "# 12 questions, pass at 10",
      `ftl exam ${FTL_SLUG} --part a`,
      "# the same three labs",
      `ftl exam ${FTL_SLUG} --part b`,
      "# three open questions",
      `ftl exam ${FTL_SLUG} --part c`,
      "# or --target codex, cursor or antigravity",
      "ftl skill install --target claude"
    ];
  }
  function buildAgentPrompt({ mode = "jam", caseNumber = 1 } = {}) {
    if (mode === "jam") {
      let n = Number(caseNumber) || 1;
      return `Use the ftl skill to coach me through \`ftl jam ${FTL_SLUG} --case ${n}\`. Ask me one prediction question at a time. Do not write the fix for me or edit verify.test.mjs. When I say I'm done, I will run \`ftl verify\` inside ftl-jam-${FTL_SLUG}-case-${n}, and you help me read which checks failed.`;
    }
    return `Use the ftl skill to examine me on \`ftl exam ${FTL_SLUG} --part c\`. Read the rubric privately with \`ftl exam ${FTL_SLUG} --part c --examiner-rubric\` and show me only one question at a time. Push back when my answer is vague, then tell me which required points I missed.`;
  }

  // visuals.js
  function setupHiDpiCanvas(canvas, logicalHeight = 235) {
    if (!canvas) return null;
    let parentWidth = canvas.parentElement ? canvas.parentElement.clientWidth - 20 : 640, width = Math.max(280, Math.floor(parentWidth)), height = logicalHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr), canvas.height = Math.floor(height * dpr);
    let ctx = canvas.getContext("2d");
    return ctx.setTransform(dpr, 0, 0, dpr, 0, 0), ctx.clearRect(0, 0, width, height), { ctx, width, height };
  }
  function drawHeader(ctx, width, fullTitle, compactTitle, subtitle = "", compactSubtitle = "") {
    let isCompact = width < 480;
    ctx.fillStyle = "#1C1917", ctx.font = isCompact ? "700 11px -apple-system, BlinkMacSystemFont, sans-serif" : "700 12px -apple-system, BlinkMacSystemFont, sans-serif", ctx.fillText(isCompact ? compactTitle : fullTitle, 10, 16);
    let sub = isCompact && compactSubtitle ? compactSubtitle : subtitle;
    return sub ? (ctx.fillStyle = "#57534E", ctx.font = isCompact ? "500 9.6px -apple-system, sans-serif" : "500 10.5px -apple-system, sans-serif", ctx.fillText(sub, 10, 30), 42) : 28;
  }
  function drawGuardCompoundChart(canvas, simResult) {
    let setup = setupHiDpiCanvas(canvas, 232);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let padT = drawHeader(
      ctx,
      width,
      "40-Step Pipeline Safety vs. Hands-Free Auto-Completion Across N Steps",
      "40-Step Rule Safety vs. Auto-Completion",
      simResult.shippedSafe ? "Green: 100% safety (0% breaches) · Blue: 0.992^N -> 72.5% auto (27.5% halt) · Red: 0.99^N -> 66.9%" : "Amber: Guards OFF (violations ship) · Red: 0.99^N -> 66.9% unguarded compliance",
      simResult.shippedSafe ? "Green=100% safe · Blue=0.992^N (72.5%) · Red=0.99^N (66.9%)" : "Amber=Guards OFF · Red=0.99^N (66.9% unguarded)"
    ) + 6, padL = 42, padR = 16, padB = 28, plotW = width - padL - padR, plotH = height - padT - padB;
    ctx.strokeStyle = "#E2DBD0", ctx.lineWidth = 1;
    for (let pct3 of [0, 50, 100]) {
      let y = padT + plotH * (1 - pct3 / 100);
      ctx.beginPath(), ctx.moveTo(padL, y), ctx.lineTo(padL + plotW, y), ctx.stroke(), ctx.fillStyle = "#6B655E", ctx.font = "600 10.5px sans-serif", ctx.fillText(`${pct3}%`, 6, y + 4);
    }
    ctx.strokeStyle = "#B91C1C", ctx.lineWidth = 2.3, ctx.beginPath();
    for (let step = 0; step <= 40; step++) {
      let x = padL + step / 40 * plotW, surv = Math.pow(0.99, step) * 100, y = padT + plotH * (1 - surv / 100);
      step === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    if (ctx.stroke(), simResult.shippedSafe) {
      ctx.strokeStyle = "#1D4ED8", ctx.lineWidth = 2.2, ctx.setLineDash([5, 4]), ctx.beginPath();
      for (let step = 0; step <= 40; step++) {
        let x = padL + step / 40 * plotW, autoComp = Math.pow(0.993 * 0.999, step) * 100, y = padT + plotH * (1 - autoComp / 100);
        step === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke(), ctx.setLineDash([]);
    }
    let activePerStep = simResult.shippedSafe ? 1 : 0.92;
    ctx.strokeStyle = simResult.shippedSafe ? "#15803D" : "#B45309", ctx.lineWidth = 3, ctx.beginPath();
    for (let step = 0; step <= 40; step++) {
      let x = padL + step / 40 * plotW, surv = Math.pow(activePerStep, step) * 100, y = padT + plotH * (1 - surv / 100);
      step === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke(), ctx.fillStyle = "#6B655E", ctx.font = "600 10.5px sans-serif", ctx.fillText("Step 0", padL, height - 8), ctx.fillText("Step 20", padL + plotW * 0.42, height - 8), ctx.fillText("Step 40", Math.max(padL + plotW * 0.72, padL + plotW - 52), height - 8);
  }
  function drawSwiperWeightsChart(canvas, compiled, axes) {
    let setup = setupHiDpiCanvas(canvas, 215);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let startY = drawHeader(
      ctx,
      width,
      `Fitted Bradley-Terry Policy Weights (${compiled.answeredCount} of 8 Demo Pairs Logged)`,
      `Fitted Policy Weights (${compiled.answeredCount} of 8 Demo Pairs)`,
      "Blue (+) = preferred strategy trait · Amber (−) = penalized trait"
    ) + 6, isCompact = width < 460, centerX = Math.floor(width * (isCompact ? 0.58 : 0.56)), maxBarHalf = Math.floor(width * 0.27), rowH = 31;
    ctx.strokeStyle = "#C7BFAF", ctx.lineWidth = 1.5, ctx.beginPath(), ctx.moveTo(centerX, startY - 4), ctx.lineTo(centerX, startY + axes.length * rowH - 6), ctx.stroke(), axes.forEach((axis, idx) => {
      let val = Number((compiled.weights[axis.key] || 0).toFixed(1)), clamped = Math.max(-1.6, Math.min(1.6, val)), y = startY + idx * rowH;
      ctx.fillStyle = "#44403C", ctx.font = isCompact ? "600 10.2px sans-serif" : "600 11.5px sans-serif", ctx.fillText(isCompact && axis.shortLabel ? axis.shortLabel : axis.label, 8, y + 15);
      let barLen = Math.abs(clamped) / 1.6 * maxBarHalf;
      ctx.fillStyle = val >= 0 ? "#1D4ED8" : "#B45309", val >= 0 ? ctx.fillRect(centerX, y + 3, Math.max(2, barLen), 15) : ctx.fillRect(centerX - barLen, y + 3, Math.max(2, barLen), 15), ctx.fillStyle = "#1C1917", ctx.font = "700 10.5px monospace";
      let sign = val >= 0 ? `+${val.toFixed(1)}` : val.toFixed(1);
      ctx.fillText(sign, width - 38, y + 15);
    });
  }
  function drawCascadeBakeoffChart(canvas, bakeoff) {
    let setup = setupHiDpiCanvas(canvas, 244);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let startY = drawHeader(
      ctx,
      width,
      `4-Way Ranking Bakeoff (n=${bakeoff.testCount} Held-Out Decisions Across ${bakeoff.totalTestGroups} ${bakeoff.leakedGroupCount ? "Familiar" : "Unseen"} Tenants)`,
      `4-Way Bakeoff (n=${bakeoff.testCount} · ${bakeoff.totalTestGroups} ${bakeoff.leakedGroupCount ? "Familiar" : "Unseen"} Tenants)`,
      `Top = training rows · Bottom = ${bakeoff.leakedGroupCount ? "familiar tenants" : "new tenants"} · Scores are percent correct`,
      `Top = train · Bottom = ${bakeoff.leakedGroupCount ? "familiar" : "new"} tenants`
    ) + 6, isCompact = width < 460, labelW = isCompact ? 104 : 154, rightW = isCompact ? 76 : 86, barAreaW = Math.max(76, width - labelW - rightW), rowH = 43;
    bakeoff.tiers.forEach((t, idx) => {
      let y = startY + idx * rowH;
      ctx.fillStyle = "#1C1917", ctx.font = "700 10.8px sans-serif", ctx.fillText(isCompact ? t.shortLabel : `${t.tier} · ${t.shortName}`, 8, y + 13), ctx.fillStyle = "#6B655E", ctx.font = "500 9.8px sans-serif", ctx.fillText(`${t.latencyMs} ms · ${t.sizeKb} KB`, 8, y + 27);
      let repW = Math.max(4, t.trainPct / 100 * barAreaW);
      ctx.fillStyle = "#93C5FD", ctx.fillRect(labelW, y + 2, repW, 10);
      let trueW = Math.max(4, t.testPct / 100 * barAreaW);
      ctx.fillStyle = "#15803D", ctx.fillRect(labelW, y + 15, trueW, 12), ctx.fillStyle = "#1C1917", ctx.font = "700 9.8px monospace";
      let pairText = `${t.trainPct.toFixed(0)}→${t.testPct.toFixed(0)}%`;
      ctx.fillText(pairText, labelW + barAreaW + 6, y + 23);
    }), ctx.fillStyle = "#93C5FD", ctx.fillRect(8, height - 14, 10, 7), ctx.fillStyle = "#44403C", ctx.font = "600 10px sans-serif", ctx.fillText("Train Split", 22, height - 8), ctx.fillStyle = "#15803D", ctx.fillRect(108, height - 14, 10, 7), ctx.fillStyle = "#44403C", ctx.fillText(bakeoff.leakedGroupCount ? "Familiar tenants" : "New tenants", 122, height - 8);
  }
  function drawGbdtResidualsChart(canvas, stepper) {
    let setup = setupHiDpiCanvas(canvas, 258);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let startY = drawHeader(
      ctx,
      width,
      `Tree #${stepper.selectedStep} Predicted vs. True Plan Utility (0–100 Scale; P1 & P2 True Target = 92)`,
      `Tree #${stepper.selectedStep} Predicted vs. Target Utility (0–100)`,
      "Blue = predicted · Green tick = true target · Red = residual · Right = pred (resid)",
      "Blue=predicted · Green=target · Red=residual · Right=pred (resid)"
    ) + 6, rows = stepper.current.rows, isCompact = width < 460, labelW = isCompact ? 90 : 164, rightColW = isCompact ? 82 : 92, barW = Math.max(74, width - labelW - rightColW), rowH = 28;
    rows.forEach((r, idx) => {
      let y = startY + idx * rowH;
      ctx.fillStyle = "#1C1917", ctx.font = "600 10.2px sans-serif";
      let shortPlan = isCompact ? `${r.id} ${r.shortTag || ""}`.trim() : `${r.id} · ${r.label.slice(0, 22)}`;
      ctx.fillText(shortPlan, 8, y + 15), ctx.fillStyle = "#EDE8DD", ctx.fillRect(labelW, y + 4, barW, 13);
      let predX = labelW + Math.max(0, Math.min(100, r.prediction)) / 100 * barW, targetX = labelW + Math.max(0, Math.min(100, r.targetScore)) / 100 * barW;
      ctx.fillStyle = "#1D4ED8", ctx.fillRect(labelW, y + 5, Math.max(2, predX - labelW), 11), ctx.strokeStyle = "#B91C1C", ctx.lineWidth = 2.6, ctx.beginPath(), ctx.moveTo(predX, y + 10.5), ctx.lineTo(targetX, y + 10.5), ctx.stroke(), ctx.fillStyle = "#15803D", ctx.fillRect(targetX - 1.5, y + 2, 3, 17), ctx.fillStyle = "#1C1917", ctx.font = "700 9.6px monospace";
      let errSign = r.trueError >= 0 ? `+${r.trueError.toFixed(1)}` : `${r.trueError.toFixed(1)}`;
      ctx.fillText(`${r.prediction.toFixed(1)} (${errSign})`, labelW + barW + 5, y + 15);
    });
  }
  function drawAliasingCeilingChart(canvas, lab) {
    let setup = setupHiDpiCanvas(canvas, 210);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let startY = drawHeader(
      ctx,
      width,
      "Balanced Two-Way Collision Accuracy vs. 50.0% Bayes Aliasing Limit",
      "Balanced Collision Accuracy vs. 50.0% Limit",
      "Red dashed line = 50.0% ceiling when 5th column is unexported"
    ) + 6, scenarios = [
      {
        label: "4 fields · Fast Boosted Trees (0.02 ms)",
        shortLabel: "4 Cols + Trees",
        acc: 50,
        active: !lab.fifthSensorUnlocked && lab.modelChoice === "fast_gbdt"
      },
      {
        label: "4 Logged Cols + Cloud LLM ($180/10k)",
        shortLabel: "4 Cols + Cloud LLM",
        acc: 50,
        active: !lab.fifthSensorUnlocked && lab.modelChoice === "giant_llm_same_cols"
      },
      {
        label: "5 fields · Fast Boosted Trees (0.02 ms)",
        shortLabel: "5 Cols + Trees",
        acc: 97.2,
        active: lab.fifthSensorUnlocked && lab.modelChoice === "fast_gbdt"
      },
      {
        label: "5th Col Exported + Cloud LLM ($195/10k)",
        shortLabel: "5 Cols + Cloud LLM",
        acc: 97,
        active: lab.fifthSensorUnlocked && lab.modelChoice === "giant_llm_same_cols"
      }
    ], isCompact = width < 470, labelW = isCompact ? 116 : 220, barW = Math.max(90, width - labelW - 52), rowH = 36, x50 = labelW + 0.5 * barW;
    ctx.strokeStyle = "#B91C1C", ctx.setLineDash([4, 4]), ctx.beginPath(), ctx.moveTo(x50, startY - 4), ctx.lineTo(x50, height - 10), ctx.stroke(), ctx.setLineDash([]), scenarios.forEach((s, idx) => {
      let y = startY + idx * rowH;
      ctx.fillStyle = s.active ? "#1E3A8A" : "#44403C", ctx.font = s.active ? "700 10.5px sans-serif" : "500 10.5px sans-serif", ctx.fillText(isCompact ? s.shortLabel : s.label, 8, y + 16);
      let w = s.acc / 100 * barW;
      ctx.fillStyle = s.acc < 60 ? s.active ? "#B91C1C" : "#FCA5A5" : s.active ? "#15803D" : "#86EFAC", ctx.fillRect(labelW, y + 4, w, 15), ctx.fillStyle = "#1C1917", ctx.font = "700 10.5px monospace", ctx.fillText(`${s.acc.toFixed(1)}%`, labelW + barW + 6, y + 16);
    });
  }
  function drawAthletePercentileChart(canvas, evaluation) {
    let setup = setupHiDpiCanvas(canvas, 282);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let lb = evaluation.wod.barbellLb, headerBottom = drawHeader(
      ctx,
      width,
      `Predicted Finish Time by Leaderboard Percentile (${lb} lb Barbell)`,
      `Finish Time by Percentile (${lb} lb)`,
      "Blue = Capacity limit + grip adjustment · Green = Median · Amber = Straight Line · Red = 0-Rep Wall",
      "Blue=Physics + grip · Amber=Straight Line · Red=Wall"
    ), padL = 46, padR = 20, wallBandY = headerBottom + 4, wallBandH = 24, padT = wallBandY + wallBandH + 10, padB = 42, plotW = width - padL - padR, plotH = height - padT - padB;
    ctx.fillStyle = "#FEF2F2", ctx.fillRect(padL, wallBandY, plotW, wallBandH), ctx.strokeStyle = "#FECACA", ctx.lineWidth = 1, ctx.strokeRect(padL, wallBandY, plotW, wallBandH), ctx.fillStyle = "#991B1B", ctx.font = "700 9.5px sans-serif", ctx.fillText("DNF", 10, wallBandY + 15);
    let minSec = 60, maxSec = 1200, yOfSec = (sec) => {
      let clamped = Math.max(minSec, Math.min(maxSec, sec));
      return padT + (1 - (clamped - minSec) / (maxSec - minSec)) * plotH;
    };
    ctx.strokeStyle = "#E2DBD0", ctx.lineWidth = 1;
    for (let sec of [1200, 900, 600, 300]) {
      let y = yOfSec(sec);
      ctx.beginPath(), ctx.moveTo(padL, y), ctx.lineTo(padL + plotW, y), ctx.stroke(), ctx.fillStyle = "#6B655E", ctx.font = "600 9.8px monospace", ctx.fillText(`${sec / 60}:00`, 6, y + 3);
    }
    let pts = evaluation.physicsCurve, xOfIdx = (i) => padL + i / (pts.length - 1) * plotW;
    ctx.strokeStyle = "#D97706", ctx.lineWidth = 2.2, ctx.setLineDash([5, 4]), ctx.beginPath(), evaluation.naiveCurve.forEach((pt, i) => {
      let x = xOfIdx(i), y = yOfSec(pt.finishSec);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }), ctx.stroke(), ctx.setLineDash([]), ctx.strokeStyle = "#1D4ED8", ctx.lineWidth = 3, ctx.beginPath();
    let started = !1;
    pts.forEach((pt, i) => {
      if (pt.finishSec === null) return;
      let x = xOfIdx(i), y = yOfSec(pt.finishSec);
      started ? ctx.lineTo(x, y) : (ctx.moveTo(x, y), started = !0);
    }), ctx.stroke(), pts.forEach((pt, i) => {
      let x = xOfIdx(i);
      ctx.fillStyle = "#44403C", ctx.font = "700 9.5px sans-serif";
      let label = String(pt.pct);
      if (ctx.fillText(label, x - label.length * 2.6, height - 22), pt.finishSec === null) {
        let cy = wallBandY + wallBandH / 2;
        ctx.fillStyle = "#B91C1C", ctx.beginPath(), ctx.arc(x, cy, 4.8, 0, Math.PI * 2), ctx.fill();
        return;
      }
      let y = yOfSec(pt.finishSec), isMedian = pt.pct === 50;
      ctx.fillStyle = isMedian ? "#15803D" : "#1D4ED8", ctx.beginPath(), ctx.arc(x, y, isMedian ? 6 : 4.3, 0, Math.PI * 2), ctx.fill();
    }), ctx.fillStyle = "#57534E", ctx.font = "600 10px sans-serif";
    let chosenTitle = width < 480 ? "Leaderboard percentile (10th → 99.9th)" : "Leaderboard percentile (10th → 99.9th) · Red band = 0-rep wall (did not finish)";
    ctx.fillText(chosenTitle, padL + Math.max(0, (plotW - chosenTitle.length * 5.4) / 2), height - 6);
  }
  function drawUpstreamShiftChart(canvas, upstream, anchoring) {
    let setup = setupHiDpiCanvas(canvas, 256);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let startY = drawHeader(
      ctx,
      width,
      "4-Stage Chain Replay (Top 2) & UI Default-Click Audit (Bottom 4)",
      "Top 2: 4-Stage Chain · Bottom 4: UI Default Audit",
      "UI: 84% keep, 58% model (≥26% wrong kept) → 59% assisted vs 62% 10% control",
      "84% keep, 58% model → 59% assisted vs 62% control"
    ) + 6, items = [
      { label: "Chain: Stage-1 Exact-Match", shortLabel: "Chain: Stage-1", val: upstream.step1IsolatedAccuracyPct, good: !0 },
      {
        label: "Chain: 4-Stage E2E SLA Pass",
        shortLabel: "Chain: 4-Stg E2E",
        val: upstream.freeRunningEndToEndPct,
        good: upstream.freeRunningEndToEndPct >= 90
      },
      { label: "UI Audit: Pre-Filled Keep Rate", shortLabel: "UI: Keep Rate", val: anchoring.naiveAcceptancePct, good: !1 },
      { label: "UI Audit: 10% Unassisted Control", shortLabel: "UI: 10% Control", val: anchoring.controlArmQualityPct, good: !0 },
      {
        label: "UI Audit: Assisted Operator Final",
        shortLabel: "UI: Assisted Arm",
        val: anchoring.assistedOperatorPct,
        good: anchoring.assistedLiftVsControlPct >= 0
      },
      {
        label: "UI Audit: Suggest Model Alone",
        shortLabel: "UI: Model Alone",
        val: anchoring.truePolicyQualityPct,
        good: anchoring.trueLiftVsControlPct >= 0
      }
    ], isCompact = width < 460, labelW = isCompact ? 114 : 210, barW = Math.max(90, width - labelW - 52), rowH = 31;
    items.forEach((it, idx) => {
      let y = startY + idx * rowH;
      ctx.fillStyle = "#1C1917", ctx.font = "600 10.3px sans-serif", ctx.fillText(isCompact ? it.shortLabel : it.label, 8, y + 15), ctx.fillStyle = "#EDE8DD", ctx.fillRect(labelW, y + 4, barW, 13), ctx.fillStyle = it.good ? "#15803D" : "#B45309", !it.good && it.val < 70 && (ctx.fillStyle = "#B91C1C"), ctx.fillRect(labelW, y + 4, it.val / 100 * barW, 13), ctx.fillStyle = "#1C1917", ctx.font = "700 10.3px monospace", ctx.fillText(`${it.val}%`, labelW + barW + 6, y + 15);
    });
  }
  function drawCrossDomainProgressChart(canvas, domainSummaries, quizSummary) {
    let setup = setupHiDpiCanvas(canvas, 238);
    if (!setup) return;
    let { ctx, width, height } = setup;
    ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, width, height);
    let startY = drawHeader(
      ctx,
      width,
      `6-System Blueprint Matrix & Transfer Quiz (${quizSummary.correct}/${quizSummary.total} Correct)`,
      `6-System Blueprint Matrix (Quiz ${quizSummary.correct}/${quizSummary.total})`,
      "S1..S6 = 6 cascade architectural slots per production system"
    ) + 6, isCompact = width < 460, labelW = isCompact ? 118 : 172, gridW = width - labelW - 44, rowH = 29;
    domainSummaries.forEach((ds, rowIdx) => {
      let y = startY + rowIdx * rowH;
      ctx.fillStyle = ds.isActive ? "#1E3A8A" : "#1C1917", ctx.font = ds.isActive ? "700 10.5px sans-serif" : "600 10.5px sans-serif";
      let name = isCompact && ds.shortName ? ds.shortName : ds.name;
      ctx.fillText(name, 8, y + 15);
      let cellW = Math.max(12, Math.floor((gridW - 20) / 6));
      ds.slotFeedback.forEach((sf, colIdx) => {
        let x = labelW + colIdx * (cellW + 4);
        sf.isCorrect ? ctx.fillStyle = "#15803D" : sf.pickedKey ? ctx.fillStyle = "#B91C1C" : ctx.fillStyle = "#E2DBD0", ctx.fillRect(x, y + 3, cellW, 16), ctx.fillStyle = sf.pickedKey ? "#FFFFFF" : "#6B655E", ctx.font = "700 9px monospace", ctx.fillText(`S${colIdx + 1}`, x + Math.max(1, Math.floor(cellW / 2) - 6), y + 14);
      }), ctx.fillStyle = "#1C1917", ctx.font = "700 10.5px monospace", ctx.fillText(`${ds.correctCount}/6`, labelW + gridW + 4, y + 15);
    });
  }

  // <stdin>
  function esc2(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmt2(str) {
    return esc2(str).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }
  var M2_VETO_LABELS = {
    DEMOTED_TO_SOFT_FEATURE: "Veto conflict",
    PROMOTED_TO_TIER0_PREMASK: "Veto accepted",
    INSUFFICIENT_EVIDENCE: "Veto on hold"
  }, state9 = {
    activeRoute: "start-here",
    domainLens: "fitness",
    // "fitness" | "trading" | "cs"
    visitedModules: /* @__PURE__ */ new Set(),
    // Module 1
    m1: {
      domain: "edge",
      preMaskOn: !0,
      postVerifierOn: !0,
      failureMode: "model_miss",
      retrainOnFailure: !1,
      guardCode: DEFAULT_GUARD_CODE,
      guardDraft: DEFAULT_GUARD_CODE,
      activePreset: "safe",
      singleShotAcc: 0.65
    },
    // Module 2 (5 orthogonal pairs pre-logged so 5 trait weights are identified; starts on Round 6)
    m2: {
      currentRound: 6,
      selectedTag: "none",
      events: [
        { round: 1, action: "pick_a", tag: "none" },
        { round: 2, action: "pick_a", tag: "none" },
        { round: 3, action: "pick_a", tag: "none" },
        { round: 4, action: "pick_a", tag: "none" },
        { round: 5, action: "pick_b", tag: "none" }
      ]
    },
    // Module 3
    m3: {
      leakageMode: "strict_group_split",
      regime: "coupled_3way_interaction"
    },
    // Module 4
    m4: {
      numTrees: 3,
      learningRate: 0.6,
      lossMode: "multi_valid_zero_tie"
    },
    // Module 5
    m5: {
      domain: "edge",
      modelChoice: "fast_gbdt",
      fifthSensorUnlocked: !1,
      conformalMargin: 0.18
    },
    // Module 6
    m6: {
      rowCalories: 40,
      barbellLb: 185,
      cleanReps: 25,
      bmuReps: 15,
      userFinishSec: 560,
      clustersNeff: 30,
      subRowsPerCluster: 340,
      intraClusterRho: 0.11,
      observedLiftPts: 2.8
    },
    // Module 7
    m7: {
      step1Model: "v1_baseline",
      upstreamConfidenceGuard: !1,
      uiDefaultKeepRatePct: 84,
      truePolicyQualityPct: 58
    },
    // Module 8 (5-Gate Preflight + Multi-Domain Systems Mapper + 12-Q Transfer Quiz)
    m8: {
      activeDomainId: "cloud-edge-router",
      preflightGates: {
        candidate_variance: !0,
        false_veto_cap: !0,
        cascade_order: !1,
        info_ceiling: !0,
        bare_provenance: !0
      },
      mappings: {
        "sql-query-optimizer": {
          group_id: "group_id",
          top_bread_pre_mask: "top_bread_pre_mask",
          cold_start_twin: "cold_start_twin",
          t05_entity_memory: "t05_entity_memory",
          t2_candidate_feature: "t2_candidate_feature",
          bottom_bread_verifier: "bottom_bread_verifier"
        }
      },
      isoAnswers: {}
    },
    // Exam Part A (30-Question Scenario Exam)
    examA: {
      mode: "exam",
      // "exam" | "study"
      seed: 202612,
      domainFilter: "ALL",
      session: buildSeededExam(202612),
      answers: {},
      revealedStudyIds: /* @__PURE__ */ new Set(),
      submittedReport: null,
      retryStarted: !1,
      history: assessmentHistory("rule-lab-9a-attempt-v1")
    },
    // Exam Part B (3-Lab Practical Troubleshooting Exam)
    examB: {
      activeTabs: {
        "lab1-wod-forge": "preflight",
        "lab2-athlete-cliff": "residual",
        "lab3-edge-router-latency": "fidelity"
      },
      labStates: {
        "lab1-wod-forge": {},
        "lab2-athlete-cliff": {},
        "lab3-edge-router-latency": {}
      },
      lastReplays: {}
    },
    // Exam Part C: practise in the terminal with the released `ftl` 0.4.1 CLI tool and your own coding agent
    examC: {
      mode: "jam",
      // "jam" (ftl jam + ftl verify) | "exam" (ftl exam --part c)
      activeCase: 1,
      copiedFeedback: !1,
      drafts: {}
    }
  }, activeCanvasRedraw = null;
  function init() {
    renderNav();
    let initialHash = window.location.hash.replace(/^#/, "");
    (initialHash === "start-here" || MODULES.some((m) => m.id === initialHash) || initialHash === "exam-part-a" || initialHash === "exam-part-b" || initialHash === "exam-part-c") && (state9.activeRoute = initialHash), isPartTwoRoute(initialHash) && (state9.activeRoute = initialHash), document.getElementById("jump-exam-btn")?.addEventListener("click", () => {
      navigateTo("exam-part-a");
    }), document.getElementById("mobile-cert-btn")?.addEventListener("click", () => {
      document.getElementById("course-nav-rail")?.classList.remove("is-open"), document.getElementById("mobile-nav-toggle")?.setAttribute("aria-expanded", "false"), navigateTo("exam-part-a");
    }), document.getElementById("mobile-nav-toggle")?.addEventListener("click", () => {
      let rail = document.getElementById("course-nav-rail"), btn = document.getElementById("mobile-nav-toggle");
      if (!rail || !btn) return;
      let open = rail.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }), document.getElementById("nav-exam-a")?.addEventListener("click", () => {
      navigateTo("exam-part-a");
    }), document.getElementById("nav-exam-b")?.addEventListener("click", () => {
      navigateTo("exam-part-b");
    }), document.getElementById("nav-exam-c")?.addEventListener("click", () => {
      navigateTo("exam-part-c");
    }), window.addEventListener("hashchange", () => {
      let h = window.location.hash.slice(1) || "start-here";
      h !== state9.activeRoute && navigateTo(h, !1);
    }), window.addEventListener("resize", () => {
      typeof activeCanvasRedraw == "function" && activeCanvasRedraw();
    }), navigateTo(state9.activeRoute, !1);
  }
  function navigateTo(route2, updateHash = !0) {
    state9.activeRoute = route2, document.getElementById("course-nav-rail")?.classList.remove("is-open"), document.getElementById("mobile-nav-toggle")?.setAttribute("aria-expanded", "false"), MODULES.some((m) => m.id === route2) && state9.visitedModules.add(route2), updateHash && window.location.hash !== `#${route2}` && window.history.pushState(null, "", `#${route2}`), renderNav(), renderMainStage(), window.scrollTo({ top: 0, behavior: "instant" });
  }
  function renderNav() {
    let navEl = document.getElementById("module-nav-list");
    if (!navEl) return;
    let startBtnHtml = `
    <button type="button" class="${["nav-item", state9.activeRoute === "start-here" ? "is-active" : ""].filter(Boolean).join(" ")}" data-module-id="start-here">
      <span class="nav-num">0</span>
      <span class="nav-text">
        <strong>Preface &amp; Contents</strong>
        <small>Why this course, and the road ahead</small>
      </span>
    </button>
  `;
    navEl.innerHTML = startBtnHtml + MODULES.map((m) => {
      let isActive = state9.activeRoute === m.id, isCompleted = state9.visitedModules.has(m.id);
      return `
        <button type="button" class="${["nav-item", isActive ? "is-active" : "", isCompleted ? "is-completed" : ""].filter(Boolean).join(" ")}" data-module-id="${esc2(m.id)}">
          <span class="nav-num">${m.number}</span>
          <span class="nav-text">
            <strong>${esc2(m.shortTitle)}</strong>
            <small>${m.readMinutes} min · Live JS Lab</small>
          </span>
        </button>
      `;
    }).join(""), navEl.querySelectorAll("[data-module-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(btn.getAttribute("data-module-id"));
      });
    });
    let examABtn = document.getElementById("nav-exam-a"), examBBtn = document.getElementById("nav-exam-b"), examCBtn = document.getElementById("nav-exam-c");
    examABtn && examABtn.classList.toggle("is-active", state9.activeRoute === "exam-part-a"), examBBtn && examBBtn.classList.toggle("is-active", state9.activeRoute === "exam-part-b"), examCBtn && examCBtn.classList.toggle("is-active", state9.activeRoute === "exam-part-c");
    let pill2 = document.getElementById("progress-pill");
    pill2 && (pill2.textContent = `${state9.visitedModules.size} / ${MODULES.length} Chapters Read`);
    let mobileLabel = document.getElementById("mobile-nav-label");
    if (mobileLabel) {
      let activeMod = MODULES.find((m) => m.id === state9.activeRoute);
      state9.activeRoute === "start-here" ? mobileLabel.textContent = "0 · Preface & Contents" : activeMod ? mobileLabel.textContent = `Ch ${activeMod.number} of ${LAST_CHAPTER} · ${activeMod.shortTitle}` : state9.activeRoute === "exam-part-a" ? mobileLabel.textContent = "9A · 30-Q Architecture Exam" : state9.activeRoute === "exam-part-b" ? mobileLabel.textContent = "9B · 3 Live Debugging Labs" : state9.activeRoute === "exam-part-c" && (mobileLabel.textContent = "9C · CLI Practice (ftl)");
    }
    renderPartTwoNav(state9.activeRoute, navigateTo);
  }
  var DOMAIN_LENS_META = {
    fitness: {
      tab: "🏆 Athlete Ranking %",
      introTitle: "Cracking a 100,000-Athlete Leaderboard Percentile",
      introCopy: "Imagine a worldwide open fitness ranking where 100,000+ athletes tackle the same surprise workout each week—say, `25` barbell cleans at `205 lb` plus `15` high-skill bar gymnastics reps—and you want to predict where any athlete will land (`1st` to `99.9th` percentile) before they touch the bar. A naive straight-line model predicts someone whose **1-rep max** (heaviest single lift) is `195 lb` will just finish a little slower; in reality, they hit a hard wall at `0` reps. Plain-code guards lock in that `0`-rep strength wall first. Next, 25 quick workout comparisons capture a coach’s eye in five minutes, and a small model learns what is left on unseen workouts, such as pacing between equally strong lifters."
    },
    trading: {
      tab: "📈 Trading Setups",
      introTitle: "Filtering Setups Without Getting Eaten by Friction",
      introCopy: "**Bid-ask spread** (the gap between instant buy and sell prices) wider than your expected move? A plain-code Pre-Guard passes immediately (`0` negative-expectancy churn). Twenty-five side-by-side **tape** cards (comparing snapshots of the live order and price feed) turn setup discipline into consistent Day-1 weights; date/regime group splits stop same-day price swings from faking an edge; and when identical momentum bars stall at 50/50, you log dealer positioning & volatility regime."
    },
    cs: {
      tab: "⚙️ Systems & CS",
      introTitle: "Routing Traffic & Query Plans Under Microsecond Budgets",
      introCopy: "Unhealthy server region or EU residency rule? A Pre-Guard strips illegal routes upfront (`0` breaches). Twenty-five side-by-side Plan A vs. B incident cards extract site-reliability engineering (`SRE`) judgment in five minutes; customer group splits force tiny `< 50 KB` trees to honestly beat a `0.01 ms` counting table; and logging cache locality or **payload skew** (a few requests carrying unusually huge data) breaks 50/50 latency collisions locally."
    }
  };
  function renderDomainLensBar(bodyText, titleText = "") {
    let active = DOMAIN_LENS_META[state9.domainLens] ? state9.domainLens : "fitness";
    return `
    <div class="rl-domain-switcher" role="region" aria-label="Three-domain example lens">
      <div class="rl-domain-tabs">
        ${Object.entries(DOMAIN_LENS_META).map(
      ([key, info]) => `<button type="button" class="rl-domain-tab ${active === key ? "is-active" : ""}" data-domain-lens="${key}" aria-pressed="${active === key ? "true" : "false"}">${info.tab}</button>`
    ).join("")}
      </div>
      <div class="rl-domain-body">
        ${titleText ? `<h3 class="rl-domain-heading">${esc2(titleText)}</h3>` : ""}
        <p>${fmt2(bodyText)}</p>
      </div>
    </div>
  `;
  }
  function wireDomainLensButtons(root, rerenderFn) {
    root.querySelectorAll("[data-domain-lens]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let next = btn.getAttribute("data-domain-lens");
        next && DOMAIN_LENS_META[next] && next !== state9.domainLens && (state9.domainLens = next, rerenderFn(), root.querySelector(`[data-domain-lens="${next}"]`)?.focus({ preventScroll: !0 }));
      });
    });
  }
  function renderStartHere(container) {
    let totalMins = MODULES.reduce((acc, m) => acc + m.readMinutes, 0) + PART_TWO_MINUTES, lensInfo = DOMAIN_LENS_META[state9.domainLens] || DOMAIN_LENS_META.fitness;
    container.innerHTML = `
    <article class="rl-book-page" aria-labelledby="start-here-heading">
      <p class="ns-eyebrow">Rule Lab · 16 chapters · Free in your browser · No install</p>
      <h2 class="ns-book-title" id="start-here-heading">Extracting Intelligence for Your Problems</h2>
      <div class="rl-opening">
        <p class="ns-pitch">
          Whenever you care deeply about a craft—coaching an athlete, trading a setup, or keeping a busy server cluster alive—you carry dozens of sharp instincts in your head. You know right away when an option is dangerous, when two signals trade off, and when a situation looks too strange to guess.
        </p>
        <p class="ns-pitch">
          When we try to turn that judgment into software, we usually fall into one of two traps. A sprawling file of hand-tuned <code>if/else</code> weights contradicts itself the moment five real-world signals pull in different directions. Handing every choice to a Large Language Model (<code>LLM</code>) swings to the opposite extreme: two seconds of latency per call, and no guarantee that an <strong>invariant</strong>—a non-negotiable safety law that must always hold—will hold every single time.
        </p>
        <p class="ns-pitch">
          <strong>Rule Labbing</strong> is the mindset and engineering craft between those two extremes. You don’t need a machine-learning background to learn it—we build everything from plain JavaScript functions up, asking five simple mental questions that pull unwritten intelligence out of your head and out of your data.
        </p>
        <button type="button" class="btn btn-primary rl-begin" data-toc-route="${esc2(MODULES[0].id)}">Begin Chapter 1 →</button>
      </div>

      <p class="ns-toc-after">Chapters 1–8 build a decision engine with rules it must obey. Chapter 9 is an optional checkpoint. Chapters 10–16 test whether you can trust the score. Your Run Card turns the chapter questions into a 10-line plan for your own problem.</p>

      ${renderDomainLensBar(lensInfo.introCopy, lensInfo.introTitle)}

      <h3 class="ns-subhead">The Mental Questions Across the Course</h3>
      <ol class="ns-five-questions">
        <li><strong>“What must never happen, no matter how high the score?”</strong> — Lock every <em>invariant</em> (non-negotiable safety law) into plain-code pre- and post-guards <em>(Chapter 1)</em>.</li>
        <li><strong>“How do I pull unwritten rules out of my head in 5 minutes?”</strong> — Flip through 25 side-by-side <em>Option A vs. Option B</em> cards on Day 1 <em>(Chapter 2)</em>.</li>
        <li><strong>“What is the dumbest 10-line table—and can a model beat it honestly?”</strong> — Test a <code>0.01 ms</code> counting table on whole-group splits <em>(Chapter 3)</em> before ranking options with tiny trees <em>(Chapter 4)</em>.</li>
        <li><strong>“When two opposite outcomes look identical, what question is missing?”</strong> — Find the missing input when two equally common outcomes look identical, and decide when to abstain <em>(Chapter 5)</em>.</li>
        <li><strong>“How do I put known limits into plain math, and prove a change is safe before it ships?”</strong> — Write hard physical limits as math with a tiny residual tree on top, rerun a <em>replay log</em> (a record of every option you considered, not just the one you picked) with honest error bars, catch multi-step drift, and automate five pre-merge checks <em>(Chapters 6–8)</em>.</li>
      </ol>
      <p class="ns-pitch"><strong>“How do I prove my numbers are real before anything ships?”</strong> — Pick the cheapest check that could change your next action, test your checker with planted faults, lock your acceptance bar on a sealed set you open once, fingerprint your data and settings, keep twin-case memory strictly in the past, and hand off checkable questions without your own guess <em>(Chapters 10–16)</em>.</p>

      <div class="ns-diagram" aria-labelledby="rl-start-flow">
        <div class="ns-map-head">
          <h3 class="ns-map-title" id="rl-start-flow">Inside One Guarded Cascade</h3>
          <p class="ns-map-caption">Four tiers—<strong>Tier 0 (<code>T0</code>)</strong> through <strong>Tier 3 (<code>T3</code>)</strong>—run cheapest and sharpest first.</p>
        </div>
        <ol class="ns-flow">
          <li class="ns-flow-step"><strong>1. Incoming Case</strong><span>Context + candidate options to evaluate.</span></li>
          <li class="ns-flow-arrow" aria-hidden="true"><span class="ns-arrow-v">↓</span><span class="ns-arrow-h">→</span></li>
          <li class="ns-flow-step"><strong>2. Pre-Guards (Tier 0 / T0)</strong><span>Plain code crosses off unsafe or illegal options first.</span></li>
          <li class="ns-flow-arrow" aria-hidden="true"><span class="ns-arrow-v">↓</span><span class="ns-arrow-h">→</span></li>
          <li class="ns-flow-step"><strong>3. Specialist (T1 → T2 → T3)</strong><span><code>T1</code> <code>0.01 ms</code> table → <code>T2</code> tiny tree → <code>T3</code> abstain when unsure.</span></li>
          <li class="ns-flow-arrow" aria-hidden="true"><span class="ns-arrow-v">↓</span><span class="ns-arrow-h">→</span></li>
          <li class="ns-flow-step"><strong>4. Post-Guard &amp; Replay Log</strong><span>Check Ranked #1 → #2 → #3 and save all options to the replay log.</span></li>
        </ol>
      </div>

      <nav class="ns-toc-box" id="syllabus-toc" aria-labelledby="toc-heading">
        <div class="ns-toc-head">
          <h3 class="ns-toc-title" id="toc-heading">Contents</h3>
          <span class="ns-toc-meta">Chapters 1–${LAST_CHAPTER} · ${totalMins} min</span>
        </div>
        <ol class="ns-toc-list">
          ${MODULES.map(
      (m) => `
            <li class="ns-toc-item">
              <button type="button" class="ns-toc-link" data-toc-route="${esc2(m.id)}">
                <span class="ns-toc-num">Ch ${m.number}</span>
                <span class="ns-toc-body">
                  <span class="ns-toc-chapter">${esc2(m.title.replace(/^Chapter \d+\s*—\s*/, ""))}</span>
                  <span class="ns-toc-promise">${esc2(m.mentalQuestion)}</span>
                </span>
              </button>
            </li>
          `
    ).join("")}
            <li class="ns-toc-item">
              <button type="button" class="ns-toc-link" data-toc-route="exam-part-a">
                <span class="ns-toc-num">Ch 9</span>
                <span class="ns-toc-body">
                  <span class="ns-toc-chapter">Midpoint Check · 30 Questions and 3 Debugging Labs</span>
                  <span class="ns-toc-promise">Optional midpoint check on Chapters 1–8 (9A–9C), or read straight on to Chapter 10.</span>
                </span>
              </button>
            </li>
          ${partTwoContents()}
        </ol>
        <div class="ns-aside">
          <p class="ns-section-kicker">After the Course</p>
          <p>Ready to build the engine from scratch? Work through the 13-milestone Node.js project with your coding agent in <a href="../../specialist-cascade-lab.html">Track II: Specialist Cascade Lab →</a>.</p>
        </div>
      </nav>

      <div class="module-footer-nav rl-page-turn">
        <button type="button" class="btn btn-primary" id="start-lesson-1-btn">Begin Chapter 1: What Must Never Happen? →</button>
      </div>
    </article>
  `, wireDomainLensButtons(container, () => renderStartHere(container)), document.getElementById("start-lesson-1-btn")?.addEventListener("click", () => {
      navigateTo(MODULES[0].id);
    }), container.querySelectorAll("[data-toc-route]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(btn.getAttribute("data-toc-route"));
      });
    });
  }
  function renderMainStage() {
    let container = document.getElementById("module-container");
    if (!container) return;
    if (activeCanvasRedraw = null, state9.activeRoute === "start-here") {
      renderStartHere(container);
      return;
    }
    if (state9.activeRoute === "exam-part-a") {
      renderExamPartA(container);
      return;
    }
    if (state9.activeRoute === "exam-part-b") {
      renderExamPartB(container);
      return;
    }
    if (state9.activeRoute === "exam-part-c") {
      renderExamPartC(container);
      return;
    }
    if (isPartTwoRoute(state9.activeRoute)) {
      renderPartTwoPage(container, state9.activeRoute, { navigateTo, renderDomainLensBar, wireDomainLensButtons, lensMeta: DOMAIN_LENS_META, lensState: state9 });
      return;
    }
    let modIndex = MODULES.findIndex((m) => m.id === state9.activeRoute), resolvedIndex = modIndex >= 0 ? modIndex : 0, mod = MODULES[resolvedIndex], prevMod = resolvedIndex > 0 ? MODULES[resolvedIndex - 1] : null, isLastPartOne = resolvedIndex === MODULES.length - 1, nextRoute = isLastPartOne ? "m10-frame-the-decision" : MODULES[resolvedIndex + 1].id, nextLabel = isLastPartOne ? "Next: Chapter 10 — The Next Check →" : `Next: Chapter ${MODULES[resolvedIndex + 1].number} — ${MODULES[resolvedIndex + 1].shortTitle} →`, activeLensKey = DOMAIN_LENS_META[state9.domainLens] ? state9.domainLens : "fitness", domainStory = mod.domainLens && mod.domainLens[activeLensKey] || mod.stakesHook, proseParagraphs = Array.isArray(mod.bookProse) && mod.bookProse.length ? mod.bookProse.map((p) => `<p class="ns-pitch">${fmt2(p)}</p>`).join("") : `<p class="ns-pitch">${fmt2(mod.stakesHook)}</p>`, walkthrough = mod.walkthrough ? `<h3 class="ns-subhead">${esc2(mod.walkthrough.title)}</h3>
      <div class="rl-book-prose">
        ${mod.walkthrough.paragraphs.map((p) => `<p class="ns-pitch">${fmt2(p)}</p>`).join("")}
      </div>` : "";
    container.innerHTML = `
    <article class="rl-book-page">
      <p class="ns-eyebrow">Chapter ${mod.number} of ${LAST_CHAPTER} · ${mod.readMinutes} min read + interactive lab</p>
      <h2 class="ns-book-title">${esc2(mod.title)}</h2>
      ${mod.mentalQuestion ? `<p class="rl-mental-question">${esc2(mod.mentalQuestion)}</p>` : `<p class="rl-mental-question">${esc2(mod.subtitle)}</p>`}

      <div class="rl-book-prose">
        ${proseParagraphs}
      </div>

      <div id="chapter-domain-lens-mount">
        ${renderDomainLensBar(domainStory, `In ${DOMAIN_LENS_META[activeLensKey].tab.replace(/^[^\s]+\s*/, "")}:`)}
      </div>

      ${walkthrough}

      <p class="rl-lab-lead">
        <strong>Try it live:</strong> ${fmt2(mod.predictionPrompt)}
      </p>

      <section class="lab-card" id="active-widget-mount"></section>

      <div class="ns-aside">
        <p class="ns-section-kicker">${esc2(mod.mathBox.title)}</p>
        <p><code>${esc2(mod.mathBox.formulaText)}</code></p>
        <p>${fmt2(mod.mathBox.plainExplanation)}</p>
      </div>

      <h3 class="ns-subhead">What to Carry With You</h3>
      <ul class="ns-outcomes-list">
        ${mod.takeaways.map((t) => `<li>${fmt2(t)}</li>`).join("")}
      </ul>

      ${chapterGuide(mod.number)}

      <div class="module-footer-nav">
        <div>
          ${prevMod ? `<button type="button" class="btn" id="prev-mod-btn">← Ch. ${prevMod.number}: ${esc2(prevMod.shortTitle)}</button>` : '<button type="button" class="btn" id="prev-mod-btn">← Preface &amp; Contents</button>'}
        </div>
        ${isLastPartOne ? `<div class="btn-row">
                <button type="button" class="btn" id="part1-exam-btn">Optional Chapter 9 · Exam &amp; Labs</button>
                <button type="button" class="btn btn-primary" id="next-mod-btn">${esc2(nextLabel)}</button>
              </div>` : `<button type="button" class="btn btn-primary" id="next-mod-btn">${esc2(nextLabel)}</button>`}
      </div>
    </article>
  `, wireRunCardLines(container);
    let mountChapterLens = () => {
      let lensMount = document.getElementById("chapter-domain-lens-mount");
      if (!lensMount) return;
      let k = DOMAIN_LENS_META[state9.domainLens] ? state9.domainLens : "fitness", story = mod.domainLens && mod.domainLens[k] || mod.stakesHook;
      lensMount.innerHTML = renderDomainLensBar(story, `In ${DOMAIN_LENS_META[k].tab.replace(/^[^\s]+\s*/, "")}:`), wireDomainLensButtons(lensMount, mountChapterLens);
    };
    wireDomainLensButtons(document.getElementById("chapter-domain-lens-mount") || container, mountChapterLens), document.getElementById("prev-mod-btn")?.addEventListener(
      "click",
      () => navigateTo(prevMod ? prevMod.id : "start-here")
    ), document.getElementById("part1-exam-btn")?.addEventListener("click", () => navigateTo("exam-part-a")), document.getElementById("next-mod-btn")?.addEventListener("click", () => navigateTo(nextRoute));
    let widgetMount = document.getElementById("active-widget-mount");
    mountModuleWidget(mod.widgetId, widgetMount);
  }
  function mountModuleWidget(widgetId, mount) {
    if (mount)
      switch (widgetId) {
        case "widget-guard-sandwich":
          renderWidgetM1(mount);
          break;
        case "widget-coldstart-swiper":
          renderWidgetM2(mount);
          break;
        case "widget-cascade-bakeoff":
          renderWidgetM3(mount);
          break;
        case "widget-gbdt-stepper":
          renderWidgetM4(mount);
          break;
        case "widget-aliasing-lab":
          renderWidgetM5(mount);
          break;
        case "widget-athlete-cliff":
          renderWidgetM6(mount);
          break;
        case "widget-production-traps":
          renderWidgetM7(mount);
          break;
        case "widget-cross-domain-mapper":
          renderWidgetM8(mount);
          break;
      }
  }
  function renderGuardFunnelSvg(res) {
    if (!res.ok) return "";
    let preFill = res.blockedPreCount > 0 ? "#EFF6FF" : "#FEF2F2", preStroke = res.blockedPreCount > 0 ? "#1D4ED8" : "#B91C1C", postFill = res.trulySafe ? "#F0FDF4" : "#FEF2F2", postStroke = res.trulySafe ? "#15803D" : "#B91C1C", topLabel = res.topRanked ? `${res.topRanked.id} (${res.topRanked.score.toFixed(2)})` : "None", topSub = res.topRanked ? `p99 = ${res.topRanked.simP99Ms} ms` : "0 legal", shipLabel = res.shipped ? `${res.shipped.id}${res.rescued ? ` (#${res.shippedRankIndex} Hit)` : ""}` : "0 Shipped", shipSub = res.shipped ? res.missingGearShipped ? "NON-EU BREACH" : `p99 ${res.shipped.simP99Ms} ms ${res.lumbarOverloadShipped ? "(> 180)" : "≤ 180"}` : "Fail-closed";
    return `
    <svg class="guard-funnel-svg" viewBox="0 0 420 208" role="img" aria-label="2x2 Cloud Edge Router cascade funnel">
      <desc>12 edge server PoP candidates flow through Pre-Filter Guard (8 legal), Sub-1ms Ranker #1 (fra-eu-1, 214 ms), and Post-Verifier Top‑3 Recovery (ams-eu-1, 152 ms, 5/8 legal meet SLA).</desc>
      <rect x="6" y="6" width="192" height="92" rx="9" fill="#F6F3EC" stroke="#C7BFAF" stroke-width="1.8"></rect>
      <text x="102" y="27" text-anchor="middle" font-size="13.5" font-weight="700" fill="#44403C">0. INPUT POOL (PoPs)</text>
      <text x="102" y="55" text-anchor="middle" font-size="22" font-weight="800" fill="#1C1917">${res.totalCount} servers</text>
      <text x="102" y="76" text-anchor="middle" font-size="13.5" fill="#6B655E">8 in-EU · 4 non-EU</text>

      <text x="210" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#6B655E">→</text>

      <rect x="222" y="6" width="192" height="92" rx="9" fill="${preFill}" stroke="${preStroke}" stroke-width="1.8"></rect>
      <text x="318" y="27" text-anchor="middle" font-size="13.5" font-weight="700" fill="${preStroke}">1. PRE-FILTER GUARD</text>
      <text x="318" y="55" text-anchor="middle" font-size="21" font-weight="800" fill="#1C1917">${res.preMaskCount} legal</text>
      <text x="318" y="76" text-anchor="middle" font-size="13.5" fill="#44403C">${res.blockedPreCount} pruned (euPinned)</text>

      <rect x="6" y="110" width="192" height="92" rx="9" fill="#FFFBEB" stroke="#B45309" stroke-width="1.8"></rect>
      <text x="102" y="131" text-anchor="middle" font-size="13.5" font-weight="700" fill="#B45309">2. LOCAL RANKER #1</text>
      <text x="102" y="156" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1C1917">${esc2(topLabel)}</text>
      <text x="102" y="177" text-anchor="middle" font-size="13.5" fill="#44403C">${esc2(topSub)} · 0.02 ms</text>

      <text x="210" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#6B655E">→</text>

      <rect x="222" y="110" width="192" height="92" rx="9" fill="${postFill}" stroke="${postStroke}" stroke-width="2.2"></rect>
      <text x="318" y="131" text-anchor="middle" font-size="13.5" font-weight="700" fill="${postStroke}">3. TOP-3 VERIFIER</text>
      <text x="318" y="155" text-anchor="middle" font-size="15" font-weight="800" fill="#1C1917">${esc2(shipLabel)}</text>
      <text x="318" y="175" text-anchor="middle" font-size="13.5" font-weight="700" fill="${postStroke}">${esc2(shipSub)}</text>
      <text x="318" y="193" text-anchor="middle" font-size="12.5" fill="#6B655E">${res.verifiedCount}/${res.checkedCount} pass post-check</text>
    </svg>
  `;
  }
  function renderWidgetM1(mount) {
    let liveGuard = evaluateLiveGuardCode(state9.m1.guardCode), topKStats = computeTopKRecoveryRate(state9.m1.singleShotAcc, 3), sim = simulateGuardSandwich({
      domain: state9.m1.domain,
      preMaskOn: state9.m1.preMaskOn,
      postVerifierOn: state9.m1.postVerifierOn,
      failureMode: state9.m1.failureMode,
      retrainOnFailure: state9.m1.retrainOnFailure
    }), badgeCls = sim.shippedSafe ? "lab-badge" : "lab-badge is-fail", badgeText = sim.shippedSafe ? "SHIPPED CLEAN (0 INVARIANT VIOLATIONS)" : "INVARIANT VIOLATION SHIPPED", retrainPoisoned = sim.retrainOnFailure && sim.classification === "HOST_APPLY_DEFECT";
    mount.innerHTML = `
    <div class="live-guard-sandbox">
      <div class="live-guard-head">
        <h4>Runnable 6-Line Cloud Edge Router &amp; Ranked Top‑3 Failover</h4>
        <span class="lab-badge ${liveGuard.ok && liveGuard.trulySafe ? "" : "is-fail"}">
          ${liveGuard.ok ? liveGuard.trulySafe ? liveGuard.rescued ? "TOP-3 RECOVERED" : "VERIFIED PICK" : liveGuard.shipped ? "INVARIANT BREACH" : "HELD · NO VERIFIED PICK" : "CHECK SYNTAX"}
        </span>
      </div>
      <p class="live-guard-sub">
        This customer is <strong>EU-pinned</strong> (<code>req.euPinned = true</code>, locked to European Union servers) across 12 regional server locations—called <strong>Points of Presence (<code>PoPs</code>)</strong>. They also have a <strong>180 ms <code>p99</code> <code>SLA</code></strong> (Service-Level Agreement: at least 99% of requests must finish within 180 ms). Edit a rule below and run:
      </p>
      <div class="btn-row">
        ${Object.entries(GUARD_CODE_PRESETS).map(
      ([key, preset]) => `<button type="button" class="btn btn-compact ${state9.m1.activePreset === key ? "is-active" : ""}" data-guard-preset="${esc2(key)}">${esc2(preset.label)}</button>`
    ).join("")}
      </div>
      <div class="guard-editor-grid">
        <div class="guard-code-wrap">
          <textarea id="m1-guard-code" class="guard-code-editor" rows="6" spellcheck="false" aria-label="Editable 6-line JavaScript preFilter and postVerify">${esc2(state9.m1.guardDraft)}</textarea>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-compact" id="m1-run-guard-btn">Run 6-Line Cascade</button>
            <button type="button" class="btn btn-compact" id="m1-reset-guard-btn">Reset to 180 ms SLA</button>
          </div>
          ${liveGuard.ok ? "" : `<p class="guard-syntax-err">${esc2(liveGuard.error)}</p>`}
        </div>
        <div class="guard-funnel-wrap">
          ${liveGuard.ok ? renderGuardFunnelSvg(liveGuard) : ""}
        </div>
      </div>
      ${liveGuard.ok ? `<div class="verdict-banner ${liveGuard.trulySafe ? "is-pass" : "is-fail"}"><strong>Cascade Trace:</strong> ${esc2(liveGuard.ahaMessage)}</div>` : ""}
      <div class="topk-strip">
        <label class="topk-slider-label" for="m1-topk-acc">
          <strong>Why Testing Top‑3 Recovers Most Misses:</strong><br>
          <span>Let <code>q</code> = single-pick pass rate, <code>K = 3</code> = top ranked picks checked, and <code>s</code> = rare shared outage hitting every server at once. Outside an outage, we assume the picks fail independently.</span><br>
          <code>p<sub>topK</sub> = (1 − s) · (1 − (1 − q)<sup>K</sup>)</code><br>
          At <code>q</code> = <strong>${topKStats.singleShotPct}%</strong> (<code>s = 0</code>) → Top&#8209;2 = <strong>${topKStats.top2Pct}%</strong>, Top&#8209;3 = <strong>${topKStats.topKPct}%</strong>
          <small>(with an <code>s = 7%</code> shared shock: 0.93 × ${topKStats.topKPct}% = ${(0.93 * Number(topKStats.topKPct)).toFixed(1)}%)</small>
        </label>
        <input type="range" id="m1-topk-acc" min="0.50" max="0.90" step="0.05" value="${state9.m1.singleShotAcc}">
      </div>
    </div>

    <details class="book-deep-dive" id="m1-deep-dive" ${state9.m1.deepDiveOpen ? "open" : ""}>
      <summary>Optional Deep Dive · Separating Model Misses from Plumbing Bugs →</summary>
      <div class="book-deep-dive-body">
        <div class="lab-header" id="m1-part2-head">
          <h3>Quarantining Plumbing Bugs &amp; 40-Step Chain Survival</h3>
          <span class="${badgeCls}">${esc2(badgeText)}</span>
        </div>
        <p class="live-guard-sub">
          Not every post-guard rejection is the model’s fault! Sometimes the model picks a great route, and a broken CSV/stats formatter downstream shifts a column by mistake. If you blindly retrain on that failure, you teach the model to avoid good routes—so we stamp broken plumbing <code>train_eligible = false</code>.
        </p>

        <div class="controls-grid">
          <div class="control-box">
            <span class="control-label">1. System Workload</span>
            <div class="btn-row">
              <button type="button" class="btn btn-compact ${state9.m1.domain === "edge" ? "is-active" : ""}" data-m1-domain="edge">Cloud Edge Router</button>
              <button type="button" class="btn btn-compact ${state9.m1.domain === "wod" ? "is-active" : ""}" data-m1-domain="wod">SQL Memory Router</button>
            </div>
          </div>

          <div class="control-box">
            <span class="control-label">2. Deterministic Invariant Guards</span>
            <label class="toggle-check">
              <input type="checkbox" id="m1-premask" ${state9.m1.preMaskOn ? "checked" : ""}>
              <span>Pre-Filter Guard ON</span>
            </label>
            <label class="toggle-check">
              <input type="checkbox" id="m1-postver" ${state9.m1.postVerifierOn ? "checked" : ""}>
              <span>Post-Verifier &amp; Ranked Top‑3 Recovery ON</span>
            </label>
          </div>

          <div class="control-box">
            <span class="control-label">3. Failure Origin &amp; Retraining</span>
            <div class="btn-row">
              <button type="button" class="btn btn-compact ${state9.m1.failureMode === "model_miss" ? "is-active" : ""}" data-m1-mode="model_miss">Model Ranking Miss</button>
              <button type="button" class="btn btn-compact ${state9.m1.failureMode === "host_apply_bug" ? "is-active" : ""}" data-m1-mode="host_apply_bug">Formatter Column-Shift Bug</button>
            </div>
            <label class="toggle-check">
              <input type="checkbox" id="m1-retrain" ${state9.m1.retrainOnFailure ? "checked" : ""}>
              <span>Auto-Retrain Ranker on Failure Log</span>
            </label>
          </div>
        </div>

        <div class="verdict-banner">
          <strong>Context:</strong> ${esc2(sim.scenario.contextSummary)}
        </div>

        <div class="kpi-strip">
          <div class="kpi-tile ${sim.shippedSafe ? "is-pass" : "is-fail"}">
            <span class="kpi-label">Shipped Candidate</span>
            <span class="kpi-value">${esc2(sim.shippedCandidate.id)} ${sim.rescuedByCandidate2 ? "(Recovered)" : ""}</span>
          </div>
          <div class="kpi-tile ${sim.classification === "HOST_APPLY_DEFECT" ? "is-warn" : ""}">
            <span class="kpi-label">Failure Origin</span>
            <span class="kpi-value">${esc2(sim.classificationLabel || sim.classification)}</span>
          </div>
          <div class="kpi-tile ${retrainPoisoned ? "is-fail" : "is-pass"}">
            <span class="kpi-label">Illustrated next-week score</span>
            <span class="kpi-value">${sim.nextWeekModelAccuracy}%</span>
          </div>
        </div>

        <div class="verdict-banner ${retrainPoisoned ? "is-fail" : "is-pass"}">
          <strong>Quarantine Verdict (<code>train_eligible = ${sim.trainEligible}</code>):</strong> ${esc2(sim.trainingVerdict)}
        </div>

        <div class="canvas-frame">
          <canvas id="m1-canvas" class="lab-canvas"></canvas>
        </div>
        <p class="live-guard-sub">
          <strong>Reading the 40-Step Chart:</strong> <strong>Green (100%)</strong> = guarded pipeline ships zero rule breaches (halting safely when all 3 options fail). <strong>Blue dashed (72.5%)</strong> = hands-free 40-step completion on normal traffic (<code>q = 90%</code> pass rate, <code>s = 0.7%</code> shared outage). <strong>Red (66.9%)</strong> = unguarded <code>0.99<sup>40</sup></code> (33.1% breach rate).
        </p>

        <details class="book-trace-toggle">
          <summary>Inspect Raw 4-Field Guard Receipt &amp; Step Trace</summary>
          <div class="code-panel">${esc2(
      sim.trace.map((t) => `[${t.stage}] (${t.status})
  -> ${t.detail}`).join(`

`) + (sim.guardDiff ? `

4-Field Structured Diff Emitted:
${JSON.stringify(sim.guardDiff, null, 2)}` : "")
    )}</div>
        </details>
      </div>
    </details>
  `, mount.querySelectorAll("[data-guard-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let key = btn.getAttribute("data-guard-preset"), preset = GUARD_CODE_PRESETS[key];
        if (!preset) return;
        state9.m1.activePreset = key, state9.m1.guardCode = preset.code, state9.m1.guardDraft = preset.code;
        let res = evaluateLiveGuardCode(state9.m1.guardCode);
        renderWidgetM1(mount);
      });
    }), document.getElementById("m1-guard-code")?.addEventListener("input", (e) => {
      state9.m1.guardDraft = e.target.value;
    }), document.getElementById("m1-run-guard-btn")?.addEventListener("click", () => {
      let editor = document.getElementById("m1-guard-code");
      editor && (state9.m1.guardCode = editor.value, state9.m1.activePreset = "custom");
      let res = evaluateLiveGuardCode(state9.m1.guardCode);
      renderWidgetM1(mount);
    }), document.getElementById("m1-reset-guard-btn")?.addEventListener("click", () => {
      state9.m1.activePreset = "safe", state9.m1.guardCode = DEFAULT_GUARD_CODE, state9.m1.guardDraft = DEFAULT_GUARD_CODE, renderWidgetM1(mount);
    }), document.getElementById("m1-topk-acc")?.addEventListener("input", (e) => {
      state9.m1.singleShotAcc = Number(e.target.value), renderWidgetM1(mount);
    }), mount.querySelectorAll("[data-m1-domain]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m1.domain = btn.getAttribute("data-m1-domain"), renderWidgetM1(mount);
      });
    }), mount.querySelectorAll("[data-m1-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m1.failureMode = btn.getAttribute("data-m1-mode"), renderWidgetM1(mount);
      });
    }), document.getElementById("m1-premask")?.addEventListener("change", (e) => {
      state9.m1.preMaskOn = e.target.checked, renderWidgetM1(mount);
    }), document.getElementById("m1-postver")?.addEventListener("change", (e) => {
      state9.m1.postVerifierOn = e.target.checked, renderWidgetM1(mount);
    }), document.getElementById("m1-retrain")?.addEventListener("change", (e) => {
      state9.m1.retrainOnFailure = e.target.checked, renderWidgetM1(mount);
    });
    let deepDiveEl = document.getElementById("m1-deep-dive");
    deepDiveEl?.addEventListener("toggle", () => {
      state9.m1.deepDiveOpen = deepDiveEl.open, deepDiveEl.open && drawGuardCompoundChart(document.getElementById("m1-canvas"), sim);
    }), activeCanvasRedraw = () => {
      (!deepDiveEl || deepDiveEl.open) && drawGuardCompoundChart(document.getElementById("m1-canvas"), sim);
    }, activeCanvasRedraw();
  }
  function renderWidgetM2(mount) {
    let pair = INTERVIEW_PAIRS.find((p) => p.round === state9.m2.currentRound) || INTERVIEW_PAIRS[0], existingEv = state9.m2.events.find((e) => e.round === pair.round), compiled = compileInterviewState(state9.m2.events), hasConflict = compiled.vetoAudits.some((v) => v.status === "DEMOTED_TO_SOFT_FEATURE"), actionLabels = {
      pick_a: "Pick Option A",
      pick_b: "Pick Option B",
      tie: "Both Valid (Tie)",
      pass_both: "Reject Both"
    };
    mount.innerHTML = `
    <div class="lab-header">
      <h3>8-Pair Interactive Demo (of a 25-Pair Day-1 Policy Calibration)</h3>
      <span class="lab-badge ${hasConflict ? "is-warn" : ""}">
        ${compiled.answeredCount} / 8 Pairs Logged · ${compiled.concordancePct === null ? "No directional picks yet" : `Agreement with your training picks: ${compiled.concordancePct}%`}
      </span>
    </div>

    <div class="btn-row">
      ${INTERVIEW_PAIRS.map((p) => {
      let done = state9.m2.events.some((e) => e.round === p.round);
      return `<button type="button" class="${[
        "btn",
        "btn-compact",
        p.round === pair.round ? "is-active" : "",
        done && p.round !== pair.round ? "btn-success" : ""
      ].filter(Boolean).join(" ")}" data-m2-round="${p.round}">R${p.round}</button>`;
    }).join("")}
      <button type="button" class="btn btn-compact" id="m2-reset-btn">Reset Pairs</button>
    </div>

    <div class="verdict-banner">
      <strong>${esc2(pair.phase)}:</strong> ${esc2(pair.controlledVariable)}<br>
      <small>${esc2(pair.context)}</small>
    </div>

    <div class="dual-cards">
      <div class="workout-card">
        <span class="card-badge">OPTION A · ${esc2(pair.cardA.loadLabel)}</span>
        <h4>${esc2(pair.cardA.title)}</h4>
        <p>${esc2(pair.cardA.summary)}</p>
        <div class="pill-list">
          ${pair.cardA.movements.filter((m) => m !== "Thruster").map((m) => `<span class="mini-pill">${esc2(m)}</span>`).join("")}
        </div>
      </div>

      <div class="workout-card">
        <span class="card-badge">OPTION B · ${esc2(pair.cardB.loadLabel)}</span>
        <h4>${esc2(pair.cardB.title)}</h4>
        <p>${esc2(pair.cardB.summary)}</p>
        <div class="pill-list">
          ${pair.cardB.movements.filter((m) => m !== "Thruster").map((m) => `<span class="mini-pill">${esc2(m)}</span>`).join("")}
        </div>
      </div>
    </div>

    <div class="controls-grid">
      <div class="control-box">
        <span class="control-label">Optional 1-Tap Diagnostic Tag (Attach Before Choosing)</span>
        <select id="m2-tag-select">
          <option value="none" ${state9.m2.selectedTag === "none" ? "selected" : ""}>No Tag — Pure Strategy Preference</option>
          <option value="dose_nudge" ${state9.m2.selectedTag === "dose_nudge" ? "selected" : ""}>Threshold Offset (-25 ms → Tighten Cutoff Table)</option>
          <option value="context_fatigue" ${state9.m2.selectedTag === "context_fatigue" ? "selected" : ""}>State Tag — Avoid During Peak Contention</option>
          <option value="hard_veto" ${state9.m2.selectedTag === "hard_veto" ? "selected" : ""}>Hard Veto — Never Allow Rejected Operator</option>
        </select>
      </div>

      <div class="control-box">
        <span class="control-label">4 Pairwise Actions ${existingEv ? `(Current: ${actionLabels[existingEv.action] || existingEv.action})` : "(Unanswered — choose A or B above)"}</span>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-compact" data-m2-act="pick_a">Pick Option A</button>
          <button type="button" class="btn btn-primary btn-compact" data-m2-act="pick_b">Pick Option B</button>
          <button type="button" class="btn btn-compact" data-m2-act="tie">Both Valid (Tie)</button>
          <button type="button" class="btn btn-compact" data-m2-act="pass_both">Reject Both</button>
        </div>
      </div>
    </div>

    ${compiled.doseAdjustments.map(
      (d) => `<div class="verdict-banner is-pass"><strong>Cutoff tightened (Round ${d.round}):</strong> ${esc2(d.note)}</div>`
    ).join("")}

    ${compiled.vetoAudits.map(
      (v) => `
      <div class="verdict-banner ${v.status === "PROMOTED_TO_TIER0_PREMASK" ? "is-pass" : "is-warn"}">
        <strong>${M2_VETO_LABELS[v.status] ?? "Veto check"} (Round ${v.round}):</strong> ${esc2(v.explanation)}
      </div>
    `
    ).join("")}

    <div class="kpi-strip kpi-strip-2">
      <div class="kpi-tile">
        <span class="kpi-label">Per-Tenant Timeout Offsets</span>
        <span class="kpi-value">${compiled.personalCleanAnchorLb} ms primary · ${compiled.personalThrusterAnchorLb} ms hedged</span>
      </div>
      <div class="kpi-tile">
        <span class="kpi-label">Logged Supervision</span>
        <span class="kpi-value">${compiled.directedEdges} edges · ${compiled.tiePairs} ties</span>
      </div>
    </div>
    <p class="live-guard-sub">
      <em>How cutoffs stay separate from weights:</em> Selecting <strong>Threshold Offset (-25 ms)</strong> tightens the per-tenant timeout table above while still counting your chosen card's execution strategy as a positive win.
    </p>

    <div class="canvas-frame">
      <canvas id="m2-canvas" class="lab-canvas" aria-hidden="true"></canvas>
      <details><summary>Read the five fitted weights</summary><ul>${FEATURE_AXES.map((axis) => `<li>${esc2(axis.label)}: ${compiled.weights[axis.key].toFixed(2)}</li>`).join("")}</ul></details>
    </div>

  `, mount.querySelectorAll("[data-m2-round]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m2.currentRound = Number(btn.getAttribute("data-m2-round")), renderWidgetM2(mount);
      });
    }), document.getElementById("m2-tag-select")?.addEventListener("change", (e) => {
      state9.m2.selectedTag = e.target.value;
    }), mount.querySelectorAll("[data-m2-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let action = btn.getAttribute("data-m2-act"), tag = state9.m2.selectedTag;
        state9.m2.events = state9.m2.events.filter((ev) => ev.round !== pair.round), state9.m2.events.push({ round: pair.round, action, tag }), state9.m2.selectedTag = "none", state9.m2.currentRound < INTERVIEW_PAIRS.length && (state9.m2.currentRound += 1), renderWidgetM2(mount);
      });
    }), document.getElementById("m2-reset-btn")?.addEventListener("click", () => {
      state9.m2.events = [], state9.m2.currentRound = 1, state9.m2.selectedTag = "none", renderWidgetM2(mount);
    }), activeCanvasRedraw = () => drawSwiperWeightsChart(document.getElementById("m2-canvas"), compiled, FEATURE_AXES), activeCanvasRedraw();
  }
  function renderWidgetM3(mount) {
    let bakeoff = runCascadeBakeoff({
      leakageMode: state9.m3.leakageMode,
      regime: state9.m3.regime
    }), isLeaked = bakeoff.leakageMode === "random_row_split", recCls = isLeaked ? "is-fail" : bakeoff.shipRecommendation.status === "SHIP_T1b" ? "is-warn" : "is-pass";
    mount.innerHTML = `
    <div class="lab-header">
      <h3>Compare four rankers on 256 decisions from 32 tenants</h3>
      <span class="lab-badge ${isLeaked ? "is-fail" : ""}">
        ${isLeaked ? `LEAKED (${bakeoff.leakedGroupCount}/32 Groups Overlap)` : "DISJOINT GROUP SPLIT (24 Train / 8 Held-Out)"}
      </span>
    </div>

    <div class="controls-grid">
      <div class="control-box">
        <span class="control-label">1. Train/Test Split Hygiene</span>
        <div class="btn-row">
          <button type="button" class="btn btn-compact ${isLeaked ? "" : "is-active"}" data-m3-leak="strict_group_split">Hold out whole tenants</button>
          <button type="button" class="btn btn-compact ${isLeaked ? "is-active" : ""}" data-m3-leak="random_row_split">Hold out rows within each tenant</button>
        </div>
      </div>

      <div class="control-box">
        <span class="control-label">2. Underlying Workload Structure</span>
        <div class="btn-row">
          <button type="button" class="btn btn-compact ${state9.m3.regime === "coupled_3way_interaction" ? "is-active" : ""}" data-m3-reg="coupled_3way_interaction">3-Feature Coupled Workload</button>
          <button type="button" class="btn btn-compact ${state9.m3.regime === "coarse_2d_signal" ? "is-active" : ""}" data-m3-reg="coarse_2d_signal">Two-feature workload</button>
        </div>
      </div>
    </div>

    <div class="canvas-frame">
      <canvas id="m3-canvas" class="lab-canvas"></canvas>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Ranking Stage</th>
            <th>Illustrative cost</th>
            <th>Train (${bakeoff.trainCount})</th>
            <th>${isLeaked ? "Familiar tenants" : "New tenants"} (${bakeoff.testCount})</th>
          </tr>
        </thead>
        <tbody>
          ${bakeoff.tiers.map(
      (t) => `
            <tr>
              <td><strong>${esc2(t.tier)}</strong> · ${esc2(t.shortName || t.name)}</td>
              <td>${t.latencyMs} ms · ${t.sizeKb} KB</td>
              <td>${t.trainPct}%</td>
              <td><strong>${t.testPct}%</strong></td>
            </tr>
          `
    ).join("")}
        </tbody>
      </table>
    </div>

    <div class="verdict-banner ${recCls}">
      <strong>Bakeoff Ship Verdict (${esc2(bakeoff.shipRecommendation.winner)}):</strong> ${esc2(bakeoff.shipRecommendation.summary)}
    </div>
  `, mount.querySelectorAll("[data-m3-leak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m3.leakageMode = btn.getAttribute("data-m3-leak"), renderWidgetM3(mount);
      });
    }), mount.querySelectorAll("[data-m3-reg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m3.regime = btn.getAttribute("data-m3-reg"), renderWidgetM3(mount);
      });
    }), activeCanvasRedraw = () => drawCascadeBakeoffChart(document.getElementById("m3-canvas"), bakeoff), activeCanvasRedraw();
  }
  function renderWidgetM4(mount) {
    let stepper = runGbdtStepper({
      numTrees: state9.m4.numTrees,
      learningRate: state9.m4.learningRate,
      lossMode: state9.m4.lossMode
    }), isNaiveLoss = state9.m4.lossMode === "naive_single_label_ce";
    mount.innerHTML = `
    <div class="lab-header">
      <h3>Step-Through 5-Tree Residual Boosting Inspector (7 SQL Execution Plans)</h3>
      <span class="lab-badge ${isNaiveLoss ? "is-fail" : ""}">
        Avg Score Error (RMSE): ${stepper.current.rmseVsTrueQuality} · Co-Winner Gap: ${stepper.current.tieGap}
      </span>
    </div>

    <div class="controls-grid">
      <div class="control-box">
        <span class="control-label">1. Step Through Boosted Trees (0 = Flat Mean → Tree #5)</span>
        <div class="btn-row">
          ${[0, 1, 2, 3, 4, 5].map(
      (t) => `<button type="button" class="btn btn-compact ${state9.m4.numTrees === t ? "is-active" : ""}" data-m4-tree="${t}">${t === 0 ? "0 (Mean)" : `Tree #${t}`}</button>`
    ).join("")}
        </div>
      </div>

      <div class="control-box">
        <span class="control-label">2. Training targets for the two verified winners</span>
        <div class="btn-row">
          <button type="button" class="btn btn-compact ${isNaiveLoss ? "" : "is-active"}" data-m4-loss="multi_valid_zero_tie">Credit both winners (92 / 92)</button>
          <button type="button" class="btn btn-compact ${isNaiveLoss ? "is-active" : ""}" data-m4-loss="naive_single_label_ce">Credit only P1 (96 / 32)</button>
        </div>
      </div>
    </div>

    <div class="code-panel">${esc2(
      `Tree #${stepper.selectedStep} Splits (learning rate η = ${stepper.learningRate}, fitted to leftover residuals):
` + stepper.current.checklistLines.join(`
`)
    )}</div>

    <div class="canvas-frame">
      <canvas id="m4-canvas" class="lab-canvas"></canvas>
    </div>
    <p class="live-guard-sub">
      At step ${stepper.selectedStep}, P3 scores ${stepper.current.rows[2].prediction} against a target of 78. P5 scores ${stepper.current.rows[4].prediction} against 44. Step through the trees to see which errors each split corrects.
    </p>

    <div class="verdict-banner ${isNaiveLoss ? "is-fail" : "is-pass"}">
      <strong>Co-Optimal Plan Audit (True Target Utility = 92 for Both P1 &amp; P2):</strong> ${esc2(stepper.current.tieDiagnosis)}
    </div>
  `, mount.querySelectorAll("[data-m4-tree]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m4.numTrees = Number(btn.getAttribute("data-m4-tree")), renderWidgetM4(mount);
      });
    }), mount.querySelectorAll("[data-m4-loss]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m4.lossMode = btn.getAttribute("data-m4-loss"), renderWidgetM4(mount);
      });
    }), activeCanvasRedraw = () => drawGbdtResidualsChart(document.getElementById("m4-canvas"), stepper), activeCanvasRedraw();
  }
  function renderWidgetM5(mount) {
    let lab = runAliasingLab({
      domain: state9.m5.domain,
      modelChoice: state9.m5.modelChoice,
      fifthSensorUnlocked: state9.m5.fifthSensorUnlocked,
      conformalMargin: state9.m5.conformalMargin
    }), hitCeilingBug = lab.ceilingStatus === "INFORMATION_CEILING_VIOLATION";
    mount.innerHTML = `
    <div class="lab-header">
      <h3>Feature-Aliasing &amp; Score-Gap Routing Simulator</h3>
      <span class="lab-badge ${lab.sliceAccuracyPct < 60 ? "is-fail" : ""}">
        Collision-Slice Accuracy: ${lab.sliceAccuracyPct}% · ${lab.latencyMs} ms · $${lab.costPer10kUsd}/10k
      </span>
    </div>

    <p class="live-guard-sub">The two requests occur equally often. Accuracy, latency and prices are supplied for this example. Use the switches to trace which inputs each model can see.</p>

    <div class="controls-grid">
      <div class="control-box">
        <span class="control-label">1. Feature-Aliasing Workload</span>
        <div class="btn-row">
          <button type="button" class="btn btn-compact ${state9.m5.domain === "edge" ? "is-active" : ""}" data-m5-dom="edge">Cloud Edge Router</button>
          <button type="button" class="btn btn-compact ${state9.m5.domain === "wod" ? "is-active" : ""}" data-m5-dom="wod">SQL Join-Skew Planner</button>
        </div>
      </div>

      <div class="control-box">
        <span class="control-label">2. Model Tier vs. Omitted 5th Column</span>
        <div class="btn-row">
          <button type="button" class="btn btn-compact ${state9.m5.modelChoice === "fast_gbdt" ? "is-active" : ""}" data-m5-mod="fast_gbdt">Fast Boosted Trees (0.02 ms)</button>
          <button type="button" class="btn btn-compact ${state9.m5.modelChoice === "giant_llm_same_cols" ? "is-active" : ""}" data-m5-mod="giant_llm_same_cols">Cloud LLM</button>
        </div>
        <label class="toggle-check">
          <input type="checkbox" id="m5-sensor" ${state9.m5.fifthSensorUnlocked ? "checked" : ""}>
          <span>Export 5th Column: <code>${esc2(lab.spec.fifthSensorName)}</code></span>
        </label>
      </div>

      <div class="control-box">
        <span class="control-label">3. Top‑2 Choice Card Score-Gap Cutoff (gap &lt; ${state9.m5.conformalMargin.toFixed(2)} → Top‑2 Card)</span>
        <input type="range" id="m5-margin" min="0.08" max="0.40" step="0.02" value="${state9.m5.conformalMargin}">
      </div>
    </div>

    <div class="dual-cards">
      <div class="workout-card">
        <span class="card-badge">${esc2(lab.spec.twinA.name)}</span>
        <p><strong>4 Logged Columns:</strong> <code>${esc2(lab.spec.twinA.fourVector)}</code></p>
        <p><strong>5th Column (<code>${esc2(lab.spec.fifthSensorName)}</code>):</strong> ${state9.m5.fifthSensorUnlocked ? `<code>${esc2(lab.spec.twinA.fifthValue)}</code>` : "<em>Not exported in feature log</em>"}</p>
        <p><strong>Required Route:</strong> ${esc2(lab.spec.twinA.outcome)}</p>
      </div>
      <div class="workout-card">
        <span class="card-badge">${esc2(lab.spec.twinB.name)}</span>
        <p><strong>4 Logged Columns:</strong> <code>${esc2(lab.spec.twinB.fourVector)}</code></p>
        <p><strong>5th Column (<code>${esc2(lab.spec.fifthSensorName)}</code>):</strong> ${state9.m5.fifthSensorUnlocked ? `<code>${esc2(lab.spec.twinB.fifthValue)}</code>` : "<em>Not exported in feature log</em>"}</p>
        <p><strong>Required Route:</strong> ${esc2(lab.spec.twinB.outcome)}</p>
      </div>
    </div>

    <div class="canvas-frame">
      <canvas id="m5-canvas" class="lab-canvas"></canvas>
    </div>

    <div class="verdict-banner ${hitCeilingBug ? "is-fail" : lab.fifthSensorUnlocked ? "is-pass" : "is-warn"}">
      <strong>${esc2(lab.ceilingHeading || lab.ceilingStatus)}:</strong>
      ${hitCeilingBug ? `In this example, the cloud model costs $180 per 10,000 calls and still scores 50.0% because ${esc2(lab.spec.twinA.shortName)} and ${esc2(lab.spec.twinB.shortName)} export byte-identical 4-column vectors.` : lab.fifthSensorUnlocked ? `Exporting ${esc2(lab.spec.fifthSensorName)} separated ${esc2(lab.spec.twinA.shortName)} from ${esc2(lab.spec.twinB.shortName)}, and the selected ${lab.modelChoice === "fast_gbdt" ? "local tree" : "cloud model"} gets ${lab.sliceAccuracyPct}% accuracy in this example.` : `${esc2(lab.spec.twinA.shortName)} and ${esc2(lab.spec.twinB.shortName)} export identical 4-column vectors with opposite optimal routes (50.0% balanced Bayes limit). Check 'Export 5th Column (${esc2(lab.spec.fifthSensorName)})' to break the collision at 0.02 ms—or click Cloud LLM ($180/10k) to verify a 1,840 ms model stalls at the exact same 50.0% ceiling.`}
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Incoming Request</th>
            <th>Score&nbsp;Gap</th>
            <th>Routing Decision</th>
          </tr>
        </thead>
        <tbody>
          ${lab.routedCases.map(
      (c) => `
            <tr>
              <td>${esc2(c.label)}</td>
              <td><code>${c.gap.toFixed(2)}</code></td>
              <td><strong>${esc2(c.badge)}</strong></td>
            </tr>
          `
    ).join("")}
        </tbody>
      </table>
    </div>
  `, mount.querySelectorAll("[data-m5-dom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m5.domain = btn.getAttribute("data-m5-dom"), renderWidgetM5(mount);
      });
    }), mount.querySelectorAll("[data-m5-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m5.modelChoice = btn.getAttribute("data-m5-mod"), renderWidgetM5(mount);
      });
    }), document.getElementById("m5-sensor")?.addEventListener("change", (e) => {
      state9.m5.fifthSensorUnlocked = e.target.checked, renderWidgetM5(mount);
    }), document.getElementById("m5-margin")?.addEventListener("input", (e) => {
      state9.m5.conformalMargin = Number(e.target.value), renderWidgetM5(mount);
    }), activeCanvasRedraw = () => drawAliasingCeilingChart(document.getElementById("m5-canvas"), lab), activeCanvasRedraw();
  }
  function renderWidgetM6(mount) {
    let ev = evaluateAnyWod(state9.m6), p50 = ev.physicsCurve.find((p) => p.pct === 50), p50Naive = ev.naiveCurve.find((p) => p.pct === 50), clusters = state9.m6.clustersNeff || 30, subRows = state9.m6.subRowsPerCluster || 340, rho = typeof state9.m6.intraClusterRho == "number" ? state9.m6.intraClusterRho : 0.11, totalRows = clusters * subRows, liftPts = state9.m6.observedLiftPts || 2.8, deff = 1 + (subRows - 1) * rho, kishNeff = Math.max(clusters, Math.round(totalRows / deff)), widenFactor = Math.sqrt(deff), naiveHalfWidth = Number((1.96 * 45.2 / Math.sqrt(totalRows)).toFixed(2)), clusterHalfWidth = Number((naiveHalfWidth * widenFactor).toFixed(2)), clusterSignificant = liftPts > clusterHalfWidth;
    mount.innerHTML = `
    <div class="live-guard-sandbox">
      <div class="live-guard-head">
        <h4>Part 1 · How Many Independent Tests Do Your Logs Really Hold?</h4>
        <span class="lab-badge ${clusterSignificant ? "" : "is-fail"}">
          ${clusterSignificant ? "REAL LIFT · ERROR BARS CLEAR 0" : "INCONCLUSIVE · ERROR BARS CROSS 0"}
        </span>
      </div>
      <p class="live-guard-sub">
        Suppose you logged <strong>${totalRows.toLocaleString()} rows</strong> from <strong>${clusters} groups</strong> (athletes, trading days or customers) of ${subRows} rows each. Rows inside one group tend to repeat each other. <strong>Within-group similarity</strong> measures how much: <code>0</code> means the rows are unrelated, <code>1</code> means they are copies. At <code>${rho.toFixed(2)}</code>, the penalty for grouping, called the <strong>Design Effect</strong>, is <code>1 + (${subRows} − 1) × ${rho.toFixed(2)} = ${deff.toFixed(1)}</code>. So your rows count as only <strong>${kishNeff.toLocaleString()} effective independent rows</strong>, and honest <strong>cluster-adjusted 95% error bars</strong> are <strong>${widenFactor.toFixed(2)}× wider</strong>:
      </p>
      <div class="controls-grid">
        <div class="control-box">
          <span class="control-label">Groups: <strong>${clusters}</strong></span>
          <input type="range" id="m6-clusters" min="10" max="120" step="5" value="${clusters}">
        </div>
        <div class="control-box">
          <span class="control-label">Within-group similarity: <strong>${rho.toFixed(2)}</strong> (${kishNeff.toLocaleString()} effective independent rows)</span>
          <input type="range" id="m6-rho" min="0.00" max="1.00" step="0.01" value="${rho}">
        </div>
        <div class="control-box">
          <span class="control-label">Observed Accuracy Lift: <strong>+${liftPts.toFixed(1)} pts</strong></span>
          <input type="range" id="m6-lift" min="1.0" max="8.0" step="0.2" value="${liftPts}">
        </div>
      </div>
      <div class="kpi-strip kpi-strip-2">
        <div class="kpi-tile is-warn">
          <span class="kpi-label">Naive 95% Error Bars (Every Row Treated as Independent)</span>
          <span class="kpi-value">+${liftPts.toFixed(1)} ± ${naiveHalfWidth} pts</span>
        </div>
        <div class="kpi-tile ${clusterSignificant ? "is-pass" : "is-fail"}">
          <span class="kpi-label">Cluster-Adjusted 95% Error Bars (${widenFactor.toFixed(2)}× Wider)</span>
          <span class="kpi-value">+${liftPts.toFixed(1)} ± ${clusterHalfWidth} pts</span>
        </div>
      </div>
      <p class="live-guard-sub">
        The interval above uses the correlation you selected. To check it against real data, resample the ${clusters} whole groups and recompute the lift each time. Resampling single rows would lose the dependency the interval is meant to capture.
      </p>
    </div>

    <div class="lab-header">
      <h3>Part 2 · A 100,000-Athlete Open Leaderboard: Capacity-Cliff Physics vs. a Straight Line</h3>
      <span class="lab-badge ${p50.finishSec === null ? "is-fail" : ""}">
        Median athlete (205 lb max): ${p50.finishSec === null ? esc2(p50.blockedReason) : formatClock(p50.finishSec)}
      </span>
    </div>
    <p class="live-guard-sub">
      This week's surprise workout: <strong>${state9.m6.cleanReps} barbell cleans at ${state9.m6.barbellLb} lb</strong>, then <strong>${state9.m6.bmuReps} high-skill bar gymnastics reps</strong>. Seven reference athletes sit at leaderboard percentiles from the 10th to the 99.9th, each with a known <strong>1-rep max</strong> (heaviest weight lifted once). An athlete whose max is below the bar records a <strong>DNF</strong> (Did Not Finish — blocked at the weight cap, or out of time at the 20:00 cap). Drag the barbell past 205 lb and watch who hits a wall.
    </p>

    <div class="controls-grid">
      <div class="control-box">
        <span class="control-label">Prescribed Barbell Weight: <strong>${state9.m6.barbellLb} lb</strong></span>
        <input type="range" id="m6-weight" min="95" max="255" step="10" value="${state9.m6.barbellLb}" aria-label="Prescribed barbell weight in pounds">
        <small>Under 65% of an athlete's max clean: unbroken sets. Near 95%: single reps with rest pauses. Over 100%: zero reps.</small>
      </div>

      <div class="control-box">
        <span class="control-label">Barbell Clean Reps: <strong>${state9.m6.cleanReps}</strong></span>
        <input type="range" id="m6-reps" min="10" max="45" step="5" value="${state9.m6.cleanReps}" aria-label="Barbell clean reps">
      </div>

      <div class="control-box">
        <span class="control-label">High-Skill Gymnastics Reps: <strong>${state9.m6.bmuReps}</strong></span>
        <input type="range" id="m6-bmu" min="0" max="30" step="5" value="${state9.m6.bmuReps}" aria-label="High-skill gymnastics reps">
      </div>
    </div>

    <div class="canvas-frame">
      <canvas id="m6-canvas" class="lab-canvas" role="img" aria-label="Predicted finish time for each leaderboard percentile: capacity-cliff physics versus a naive straight line"></canvas>
    </div>

    <div class="verdict-banner ${p50.finishSec === null ? "is-fail" : "is-warn"}">
      <strong>Why the straight line lies at the strength wall:</strong>
      The straight line uses ${esc2(ev.fitBasis)}. It predicts the median athlete finishes in <strong>${formatClock(p50Naive.finishSec)}</strong>. The calculation that enforces the lift limit and adds a fixed adjustment for grip fatigue says <strong>${p50.finishSec === null ? esc2(p50.blockedReason) : `${formatClock(p50.finishSec)} (${esc2(p50.regime.toLowerCase())}, ${p50.pct1Rm}% of max)`}</strong>. An athlete whose max is below the bar doesn't finish 5% slower. They finish with zero reps.
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Leaderboard Athlete</th>
            <th>Load</th>
            <th>Physics + Tree</th>
            <th>Straight Line</th>
          </tr>
        </thead>
        <tbody>
          ${ev.physicsCurve.map((pt, idx) => {
      let nv = ev.naiveCurve[idx];
      return `
              <tr>
                <td><strong>${esc2(pt.tag)}</strong></td>
                <td>${pt.pct1Rm}% of max · ${esc2(pt.blockedReason || pt.regime)}</td>
                <td><strong>${pt.finishSec === null ? "DNF" : formatClock(pt.finishSec)}</strong></td>
                <td>${formatClock(nv.finishSec)}</td>
              </tr>
            `;
    }).join("")}
        </tbody>
      </table>
    </div>
  `, document.getElementById("m6-clusters")?.addEventListener("input", (e) => {
      state9.m6.clustersNeff = Number(e.target.value), renderWidgetM6(mount);
    }), document.getElementById("m6-rho")?.addEventListener("input", (e) => {
      state9.m6.intraClusterRho = Number(e.target.value), renderWidgetM6(mount);
    }), document.getElementById("m6-lift")?.addEventListener("input", (e) => {
      state9.m6.observedLiftPts = Number(e.target.value), renderWidgetM6(mount);
    }), document.getElementById("m6-weight")?.addEventListener("input", (e) => {
      state9.m6.barbellLb = Number(e.target.value), renderWidgetM6(mount);
    }), document.getElementById("m6-reps")?.addEventListener("input", (e) => {
      state9.m6.cleanReps = Number(e.target.value), renderWidgetM6(mount);
    }), document.getElementById("m6-bmu")?.addEventListener("input", (e) => {
      state9.m6.bmuReps = Number(e.target.value), renderWidgetM6(mount);
    }), activeCanvasRedraw = () => drawAthletePercentileChart(document.getElementById("m6-canvas"), ev), activeCanvasRedraw();
  }
  function renderWidgetM7(mount) {
    let upstream = simulateUpstreamShift({
      step1Model: state9.m7.step1Model,
      upstreamConfidenceGuard: state9.m7.upstreamConfidenceGuard
    }), anchoring = computeAnchoringAudit({
      uiDefaultKeepRatePct: state9.m7.uiDefaultKeepRatePct,
      truePolicyQualityPct: state9.m7.truePolicyQualityPct,
      baselineNoSuggestQualityPct: 62
    }), shiftTrapActive = upstream.freeRunningEndToEndPct < 85;
    mount.innerHTML = `
    <div class="lab-header">
      <h3>4-Stage End-to-End Chain Replay &amp; 10% No-Default UI Control Simulator</h3>
      <span class="lab-badge ${shiftTrapActive ? "is-fail" : ""}">
        4-Stage SLA Completion: ${upstream.freeRunningEndToEndPct}% · Net Lift vs Control: ${anchoring.trueLiftVsControlPct >= 0 ? "+" : ""}${anchoring.trueLiftVsControlPct} pt
      </span>
    </div>
    <p class="live-guard-sub">
      The chain uses the following example rates. The comparison with the control is calculated from the rates and group sizes you select below.<br> Baseline v1 (88.0% Stage-1 exact-match + 8.0% mild misses absorbed by Stage 3 − 4.0% Stage 2–4 noise = 92.0% completion). Upgraded v2 eliminates slack on 8.7% borderline-valid plans plus 6.8% severe skew misses (80.5% completion).
    </p>

    <div class="controls-grid">
      <div class="control-box">
        <span class="control-label">1. Upstream Stage-1 Classifier</span>
        <div class="btn-row">
          <button type="button" class="btn btn-compact ${state9.m7.step1Model === "v1_baseline" ? "is-active" : ""}" data-m7-s1="v1_baseline">v1 Baseline (88.0% exact)</button>
          <button type="button" class="btn btn-compact ${state9.m7.step1Model === "v2_higher_isolated" ? "is-active" : ""}" data-m7-s1="v2_higher_isolated">v2 Upgraded (93.2% exact)</button>
        </div>
        <label class="toggle-check">
          <input type="checkbox" id="m7-guard" ${state9.m7.upstreamConfidenceGuard ? "checked" : ""}>
          <span>Enable Stage-1 Margin Guard (≥ 0.85)</span>
        </label>
      </div>

      <div class="control-box">
        <span class="control-label">2. Default-Click Bias &amp; 10% Control Arm (= 62%)</span>
        <small>Model Alone: <strong>${state9.m7.truePolicyQualityPct}%</strong> · Assisted Arm: <strong>${anchoring.assistedOperatorPct}%</strong> · Keep Rate: <strong>${state9.m7.uiDefaultKeepRatePct}%</strong> (≥+${anchoring.minWrongKeptPct} pt wrong kept)</small>
        <input type="range" id="m7-qual" min="48" max="82" step="2" value="${state9.m7.truePolicyQualityPct}">
      </div>
    </div>

    <div class="canvas-frame">
      <canvas id="m7-canvas" class="lab-canvas"></canvas>
    </div>

    <div class="verdict-banner ${shiftTrapActive ? "is-fail" : "is-pass"}">
      <strong>Whole-Chain Replay Diagnosis:</strong> ${esc2(upstream.diagnosis)}
    </div>

    <div class="verdict-banner ${anchoring.assistedLiftVsControlPct < 0 ? "is-warn" : "is-pass"}">
      <strong>10% Unanchored Control Verdict:</strong> ${esc2(anchoring.verdict)}
    </div>

    <h4>4 Mechanical Stopping Rules (When to Freeze a Stage &amp; Wire Full Pipelines)</h4>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Mechanical Stopping Rule</th>
            <th>Hard Cutline</th>
            <th>Required Engineering Action</th>
          </tr>
        </thead>
        <tbody>
          ${MECHANICAL_STOPPING_RULES.map(
      (r) => `
            <tr>
              <td><strong>${esc2(r.rule)}</strong></td>
              <td><code>${esc2(r.cutline)}</code></td>
              <td>${esc2(r.action)}</td>
            </tr>
          `
    ).join("")}
        </tbody>
      </table>
    </div>

    <h4>7-Gate Production Architecture Review Checklist</h4>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Architecture Audit Gate</th>
            <th>First-Principles Cascade Contract</th>
          </tr>
        </thead>
        <tbody>
          ${MONDAY_MORNING_CHECKLIST.map(
      (item) => `
            <tr>
              <td><strong>${item.step}</strong></td>
              <td><strong>${esc2(item.question)}</strong></td>
              <td>${esc2(item.ruleLabAction)}</td>
            </tr>
          `
    ).join("")}
        </tbody>
      </table>
    </div>
  `, mount.querySelectorAll("[data-m7-s1]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m7.step1Model = btn.getAttribute("data-m7-s1"), renderWidgetM7(mount);
      });
    }), document.getElementById("m7-guard")?.addEventListener("change", (e) => {
      state9.m7.upstreamConfidenceGuard = e.target.checked, renderWidgetM7(mount);
    }), document.getElementById("m7-qual")?.addEventListener("input", (e) => {
      state9.m7.truePolicyQualityPct = Number(e.target.value), renderWidgetM7(mount);
    }), activeCanvasRedraw = () => drawUpstreamShiftChart(document.getElementById("m7-canvas"), upstream, anchoring), activeCanvasRedraw();
  }
  function renderWidgetM8(mount) {
    let preflight = evaluatePreflightAudit(state9.m8.preflightGates), activeDom = DOMAIN_BLUEPRINTS.find((d) => d.id === state9.m8.activeDomainId) || DOMAIN_BLUEPRINTS[0], currentMap = state9.m8.mappings[activeDom.id] || {}, evalDom = evaluateDomainMapping(activeDom.id, currentMap), choices = getDomainMapperChoices(activeDom.id), domainSummaries = DOMAIN_BLUEPRINTS.map((d) => ({
      ...evaluateDomainMapping(d.id, state9.m8.mappings[d.id] || {}),
      name: d.name,
      isActive: d.id === activeDom.id
    })), completedDomainsCount = domainSummaries.filter((d) => d.allCorrect).length, quizGrade = gradeIsomorphismQuiz(state9.m8.isoAnswers), letters = ["A", "B", "C", "D"];
    mount.innerHTML = `
    <div class="live-guard-sandbox">
      <div class="live-guard-head">
        <h4>Part 0 · Continuous Integration (CI) Step-0 Preflight Auditor (<code>preflight --cold-input</code>)</h4>
        <span class="lab-badge ${preflight.allPassed ? "" : "is-fail"}">
          ${preflight.allPassed ? `ALL ${preflight.totalCount}/5 GATES PASSED` : `EXIT 1 · REFUSED (${preflight.failedCodes[0]})`}
        </span>
      </div>
      <p class="live-guard-sub">
        These checkboxes simulate five pre-merge checks. Gate 3 starts with the tiers in the wrong order. Change a checkbox to see the diagnostic that condition would trigger.
      </p>
      <div class="preflight-grid">
        ${preflight.results.map(
      (g) => `
          <label class="preflight-item ${g.ok ? "is-pass" : "is-fail"}">
            <input type="checkbox" data-preflight-gate="${esc2(g.id)}" ${g.ok ? "checked" : ""}>
            <div>
              <strong>${esc2(g.title)}</strong>
              <p>${esc2(g.message)}</p>
            </div>
          </label>
        `
    ).join("")}
      </div>
    </div>

    <div class="lab-header">
      <div>
        <span class="card-badge">PART 1 · MULTI-DOMAIN SYSTEMS BLUEPRINT MAPPER</span>
        <h3>Map the 6-Slot Cascade Blueprint: ${esc2(activeDom.name)} (${esc2(activeDom.subtitle)})</h3>
      </div>
      <span class="lab-badge ${evalDom.allCorrect ? "" : "is-warn"}">
        ${completedDomainsCount} / ${DOMAIN_BLUEPRINTS.length} Systems Complete · Quiz ${quizGrade.correct} / ${quizGrade.total}
      </span>
    </div>

    <div class="btn-row">
      ${DOMAIN_BLUEPRINTS.map((d) => {
      let dEval = domainSummaries.find((s) => s.domainId === d.id);
      return `<button type="button" class="${[
        "btn",
        "btn-compact",
        d.id === activeDom.id ? "is-active" : "",
        dEval?.allCorrect && d.id !== activeDom.id ? "btn-success" : ""
      ].filter(Boolean).join(" ")}" data-m8-dom="${esc2(d.id)}">${esc2(d.name)} (${dEval?.correctCount || 0}/6)</button>`;
    }).join("")}
    </div>

    <div class="verdict-banner">
      <strong>Domain Brief (${esc2(activeDom.name)}):</strong> ${fmt2(activeDom.summary)}
    </div>

    <div class="btn-row">
      <button type="button" class="btn btn-primary btn-compact" id="m8-autofill-btn">Auto-Map &amp; Explain All 6 Slots</button>
      <button type="button" class="btn btn-compact" id="m8-clear-btn">Clear Slots (Self-Test)</button>
    </div>

    <div class="lever-list">
      ${SKELETON_SLOTS.map((slot) => {
      let sf = evalDom.slotFeedback.find((f) => f.slotId === slot.slotId), pickedVal = currentMap[slot.slotId] || "", statusCls = pickedVal ? sf.isCorrect ? "is-pass" : "is-fail" : "";
      return `
          <div class="lever-row">
            <span class="control-label">${esc2(slot.label)} — <small>${esc2(slot.roleHint)}</small></span>
            <select data-m8-slot="${esc2(slot.slotId)}">
              <option value="">-- Choose ${esc2(activeDom.name)} Component for ${esc2(slot.label)} --</option>
              ${choices.map(
        (ch) => `<option value="${esc2(ch.key)}" ${pickedVal === ch.key ? "selected" : ""}>${esc2(ch.text)}</option>`
      ).join("")}
            </select>
            ${pickedVal ? `<div class="verdict-banner ${statusCls}"><strong>${sf.isCorrect ? "Verified Slot Match" : "Architecture Mismatch"}:</strong> ${fmt2(sf.feedback)}</div>` : ""}
          </div>
        `;
    }).join("")}
    </div>

    <div class="canvas-frame">
      <canvas id="m8-canvas" class="lab-canvas"></canvas>
    </div>

    <hr>

    <div class="lab-header">
      <div>
        <span class="card-badge">PART 2 · 12-QUESTION CROSS-SYSTEM ARCHITECTURE TRANSFER QUIZ</span>
        <h3>Transfer Decision-Cascade Patterns Across SQL, Cloud Routing, Quant Risk, Bin-Packing &amp; Fraud Gates</h3>
      </div>
      <span class="lab-badge ${quizGrade.mastered ? "" : "is-warn"}">
        Score: ${quizGrade.correct} / ${quizGrade.total} (${quizGrade.pct}%) · ${quizGrade.mastered ? "Practice target reached" : "Target: 10/12"}
      </span>
    </div>

    <div id="m8-iso-quiz-list">
      ${quizGrade.items.map(
      (q, qIdx) => `
        <article class="exam-question-card">
          <div class="exam-q-meta">
            <span class="card-badge">Question ${qIdx + 1} of ${quizGrade.total} · ${esc2(q.sourceDomain)}</span>
            ${q.isAnswered ? `<span class="lab-badge ${q.isCorrect ? "" : "is-fail"}">${q.isCorrect ? "CORRECT" : "REVIEW"}</span>` : '<span class="stat-pill">Unanswered</span>'}
          </div>
          <p class="exam-scenario-text">${fmt2(q.prompt)}</p>
          <div class="choices-stack">
            ${q.options.map((optText, oIdx) => {
        let cls = ["choice-btn"];
        return q.isAnswered && (oIdx === q.correctIndex ? cls.push("is-correct-reveal") : q.picked === oIdx && cls.push("is-wrong-reveal")), `
                  <button type="button" class="${cls.join(" ")}" data-iso-qid="${esc2(q.id)}" data-iso-opt="${oIdx}">
                    <span class="choice-letter">${letters[oIdx]}</span>
                    <span>${fmt2(optText)}</span>
                  </button>
                `;
      }).join("")}
          </div>
          ${q.isAnswered ? `<div class="autopsy-box"><strong>Why It Maps 1-for-1:</strong> ${fmt2(q.explanation)}</div>` : ""}
        </article>
      `
    ).join("")}
    </div>
  `, mount.querySelectorAll("[data-m8-dom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state9.m8.activeDomainId = btn.getAttribute("data-m8-dom"), renderWidgetM8(mount);
      });
    }), mount.querySelectorAll("[data-m8-slot]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        let slotId = sel.getAttribute("data-m8-slot");
        state9.m8.mappings[activeDom.id] = {
          ...state9.m8.mappings[activeDom.id] || {},
          [slotId]: e.target.value
        }, renderWidgetM8(mount);
      });
    }), document.getElementById("m8-autofill-btn")?.addEventListener("click", () => {
      let filled = {};
      for (let s of SKELETON_SLOTS)
        filled[s.slotId] = s.slotId;
      state9.m8.mappings[activeDom.id] = filled, renderWidgetM8(mount);
    }), document.getElementById("m8-clear-btn")?.addEventListener("click", () => {
      state9.m8.mappings[activeDom.id] = {}, renderWidgetM8(mount);
    }), mount.querySelectorAll("[data-iso-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let qid = btn.getAttribute("data-iso-qid"), optIdx = Number(btn.getAttribute("data-iso-opt"));
        state9.m8.isoAnswers[qid] = optIdx, renderWidgetM8(mount);
      });
    }), mount.querySelectorAll("[data-preflight-gate]").forEach((cb) => {
      cb.addEventListener("change", () => {
        let gid = cb.getAttribute("data-preflight-gate");
        state9.m8.preflightGates[gid] = cb.checked, renderWidgetM8(mount);
      });
    }), activeCanvasRedraw = () => drawCrossDomainProgressChart(document.getElementById("m8-canvas"), domainSummaries, quizGrade), activeCanvasRedraw();
  }
  function renderExamPartA(container) {
    let ex = state9.examA, session = ex.session, answeredTotal = Object.keys(ex.answers).length, report = ex.submittedReport, originalSaved = ex.history.first && !report && !ex.retryStarted, visibleQuestions = session.questions.filter(
      (q) => ex.domainFilter === "ALL" || q.domain === ex.domainFilter
    );
    container.innerHTML = `
    <section class="lesson-header-card">
      <div class="module-eyebrow">Part A · Chapters 1–8</div>
      <h2 class="lesson-title">The architecture exam</h2>
      <p class="lesson-subtitle">
        Decide what you would do in 30 incidents. The exam threshold is <strong>23 correct</strong>. Study lets you see why each option works or fails. Once you see an answer, your next score on these questions is a practice score. Part B asks you to repair three systems.
      </p>

      <div class="controls-grid">
        <div class="control-box">
          <span class="control-label">Mode</span>
          <div class="btn-row">
            <button type="button" class="btn btn-compact ${ex.mode === "exam" ? "is-active" : ""}" id="exa-mode-exam" aria-pressed="${ex.mode === "exam"}">Exam</button>
            <button type="button" class="btn btn-compact ${ex.mode === "study" ? "is-active" : ""}" id="exa-mode-study" aria-pressed="${ex.mode === "study"}">Study</button>
          </div>
        </div>

        <div class="control-box">
          <span class="control-label">Question order</span>
          <div class="btn-row">
            <label for="exa-seed-input">Order number</label>
            <input type="number" id="exa-seed-input" value="${session.seed}">
            <button type="button" class="btn btn-compact" id="exa-apply-seed">Use this order</button>
            <button type="button" class="btn btn-compact" id="exa-random-seed">Try again in a new order</button>
          </div>
          <span class="control-label">Changing the order clears your current choices.</span>
        </div>

        <div class="control-box">
          <label class="control-label" for="exa-domain-filter">Filter by domain (${answeredTotal} of 30 answered)</label>
          <select id="exa-domain-filter">
            <option value="ALL" ${ex.domainFilter === "ALL" ? "selected" : ""}>All 4 Domains (30 Questions)</option>
            ${EXAM_DOMAINS.map(
      (d) => `<option value="${d.id}" ${ex.domainFilter === d.id ? "selected" : ""}>${esc2(d.title)}</option>`
    ).join("")}
          </select>
        </div>
      </div>

      ${firstSubmissionDetails(ex.history, esc2)}
      ${originalSaved ? "<p>Choose “Try again in a new order” to practise these questions again.</p>" : ex.history.practice && !report ? "<p>You have already seen an answer. This attempt is for practice.</p>" : ""}
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="exa-submit-btn"${report || !answeredTotal ? " disabled" : ""}>Grade (${answeredTotal} of 30 answered)</button>
        <button type="button" class="btn" id="exa-goto-partb">Part B: 3 Live Practical Labs -&gt;</button>
        <button type="button" class="btn" id="exa-goto-partc">Part C: practise with ftl -&gt;</button>
        <button type="button" class="btn" id="exa-goto-ch10">Continue to Chapter 10 →</button>
      </div>
    </section>

    ${report ? `
      <section class="lab-card" id="exam-a-scorecard" tabindex="-1">
        <div class="lab-header">
          <h3>${report.practice ? "Practice score" : "Exam score"} — ${report.correctCount} / ${report.totalQuestions} (${report.scorePct}%)</h3>
          <span class="lab-badge ${report.passed ? "" : "is-fail"}">${report.practice ? "Practice" : report.passed ? "Part A passed" : "Below the 23-answer threshold"}</span>
        </div>
        <p>Your submitted choices are locked. Use “Try again in a new order” to practise the same questions.</p>
        <div class="kpi-strip">
          ${report.domainBreakdown.map(
      (d) => `
            <div class="kpi-tile ${d.pct >= 75 ? "is-pass" : "is-warn"}">
              <span class="kpi-label">${esc2(d.title)}</span>
              <span class="kpi-value">${d.correct} / ${d.total} (${d.pct}%)</span>
            </div>
          `
    ).join("")}
        </div>
      </section>
    ` : ""}

    <div id="exam-questions-list">
      ${originalSaved ? "" : visibleQuestions.map((q) => renderSingleExamQuestion(q, ex)).join("")}
    </div>

    <div class="module-footer-nav">
      <button type="button" class="btn btn-primary" id="exa-bottom-submit"${report || !answeredTotal ? " disabled" : ""}>Grade (${answeredTotal} of 30 answered)</button>
      <div class="btn-row">
        <button type="button" class="btn" id="exa-bottom-partb">Go to Part B: 3 Live Practical Troubleshooting Labs -&gt;</button>
        <button type="button" class="btn" id="exa-bottom-ch10">Continue to Chapter 10 →</button>
      </div>
    </div>
  `, document.getElementById("exa-mode-exam")?.addEventListener("click", () => {
      ex.mode = "exam", renderExamPartA(container);
    }), document.getElementById("exa-mode-study")?.addEventListener("click", () => {
      ex.mode = "study", renderExamPartA(container);
    }), document.getElementById("exa-apply-seed")?.addEventListener("click", () => {
      let val = Number(document.getElementById("exa-seed-input")?.value || 202612);
      resetExamWithSeed(val, container);
    }), document.getElementById("exa-random-seed")?.addEventListener("click", () => {
      let nextSeed = Math.floor(1e5 + Math.random() * 899999);
      resetExamWithSeed(nextSeed, container);
    }), document.getElementById("exa-domain-filter")?.addEventListener("change", (e) => {
      ex.domainFilter = e.target.value, renderExamPartA(container);
    });
    let handleGrade = () => {
      if (ex.submittedReport || !answeredTotal) return;
      ex.submittedReport = ex.history.submit(gradeExamSession(ex.session, ex.answers)), renderExamPartA(container);
      let card = document.getElementById("exam-a-scorecard");
      card?.focus({ preventScroll: !0 }), card?.scrollIntoView({ block: "start" });
    };
    document.getElementById("exa-submit-btn")?.addEventListener("click", handleGrade), document.getElementById("exa-bottom-submit")?.addEventListener("click", handleGrade), document.getElementById("exa-goto-partb")?.addEventListener("click", () => navigateTo("exam-part-b")), document.getElementById("exa-goto-partc")?.addEventListener("click", () => navigateTo("exam-part-c")), document.getElementById("exa-goto-ch10")?.addEventListener("click", () => navigateTo("m10-frame-the-decision")), document.getElementById("exa-bottom-partb")?.addEventListener("click", () => navigateTo("exam-part-b")), document.getElementById("exa-bottom-ch10")?.addEventListener("click", () => navigateTo("m10-frame-the-decision")), container.querySelectorAll("[data-q-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (ex.submittedReport) return;
        let qid = btn.getAttribute("data-qid"), cIdx = Number(btn.getAttribute("data-q-choice"));
        ex.answers[qid] = cIdx, ex.mode === "study" && (ex.history.reveal(), ex.revealedStudyIds.add(qid)), renderExamPartA(container), container.querySelector(`[data-qid="${qid}"][data-q-choice="${cIdx}"]`)?.focus({ preventScroll: !0 });
      });
    }), container.querySelectorAll("[data-study-reveal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let qid = btn.getAttribute("data-study-reveal");
        ex.history.reveal(), ex.revealedStudyIds.has(qid) ? ex.revealedStudyIds.delete(qid) : ex.revealedStudyIds.add(qid), renderExamPartA(container);
      });
    });
  }
  function resetExamWithSeed(seed, container) {
    state9.examA.seed = seed, state9.examA.session = buildSeededExam(seed), state9.examA.answers = {}, state9.examA.retryStarted = !0, state9.examA.revealedStudyIds = /* @__PURE__ */ new Set(), state9.examA.submittedReport = null, renderExamPartA(container);
  }
  function renderSingleExamQuestion(q, ex) {
    let letters = ["A", "B", "C", "D"], picked = Object.prototype.hasOwnProperty.call(ex.answers, q.id) ? ex.answers[q.id] : null, showAutopsy = !!ex.submittedReport || ex.mode === "study" && ex.revealedStudyIds.has(q.id);
    return `
    <article class="exam-question-card" id="card-${esc2(q.id)}">
      <div class="exam-q-meta">
        <span class="card-badge">Question ${q.displayNumber} of 30 · ${esc2(q.id)} · ${esc2(q.domainTitle)}</span>
        ${showAutopsy && picked !== null ? `<span class="lab-badge ${picked === q.correctIndex ? "" : "is-fail"}">${picked === q.correctIndex ? "CORRECT" : "INCORRECT"}</span>` : picked !== null ? `<span class="stat-pill">Selected: ${letters[picked]}</span>` : '<span class="stat-pill">Unanswered</span>'}
      </div>

      <h3 class="exam-q-title">${fmt2(q.title)}</h3>
      <p class="exam-scenario-text">${fmt2(q.scenario)}</p>

      <div class="choices-stack">
        ${q.choices.map((choiceText, idx) => {
      let cls = ["choice-btn"];
      return showAutopsy ? idx === q.correctIndex ? cls.push("is-correct-reveal") : picked === idx && cls.push("is-wrong-reveal") : picked === idx && cls.push("is-selected"), `
              <button type="button" class="${cls.join(" ")}" data-qid="${esc2(q.id)}" data-q-choice="${idx}"${ex.submittedReport ? ' aria-disabled="true"' : ""}>
                <span class="choice-letter">${letters[idx]}</span>
                <span>${fmt2(choiceText)}</span>
              </button>
            `;
    }).join("")}
      </div>

      ${ex.mode === "study" && !ex.submittedReport ? `<div class="btn-row"><button type="button" class="btn btn-compact" data-study-reveal="${esc2(q.id)}">${showAutopsy ? "Hide explanation" : "Show answer"}</button></div>` : ""}

      ${showAutopsy ? `
        <div class="autopsy-box">
          <strong>Correct answer: ${letters[q.correctIndex]}.</strong>
          ${q.optionExplanations.map(
      (exp, i) => `<div class="autopsy-line"><strong>${letters[i]}:</strong> ${fmt2(exp)}</div>`
    ).join("")}
        </div>
      ` : ""}
    </article>
  `;
  }
  function renderExamPartB(container) {
    state9.examB.submittedLabStates = state9.examB.submittedLabStates || {};
    let summary = gradeAllPracticalLabs(state9.examB.submittedLabStates);
    container.innerHTML = `
    <section class="lesson-header-card">
      <div class="module-eyebrow">CERTIFICATION EXAM · PART B (HANDS-ON PRACTICAL TROUBLESHOOTING LABS)</div>
      <h2 class="lesson-title">Application-Level Practical Exam: Fix 3 Broken Decision Systems</h2>
      <p class="lesson-subtitle">
        Inspect the live preflight logs, feature schemas, and replay traces on each broken system below. Toggle the exact architectural fixes—while avoiding seductive engineering traps like LLM ceiling escalation or retraining on CSV bugs—and click <strong>Run Production Replay</strong> to clear all 3 labs!
      </p>

      <div class="kpi-strip">
        <div class="kpi-tile ${summary.allPassed ? "is-pass" : "is-warn"}">
          <span class="kpi-label">Practical Exam Status</span>
          <span class="kpi-value">${summary.passedCount} / ${summary.totalLabs} Labs Passed</span>
        </div>
        ${summary.results.map(
      (r) => `
          <div class="kpi-tile ${r.evaluation.passed ? "is-pass" : "is-fail"}">
            <span class="kpi-label">Lab ${r.lab.number}</span>
            <span class="kpi-value">${r.evaluation.passed ? "PASSED" : "FAILING SLA"} (${esc2(r.evaluation.headlineMetric)})</span>
          </div>
        `
    ).join("")}
      </div>

      <div class="verdict-banner ${summary.allPassed ? "is-pass" : "is-warn"}">
        <strong>Certification Badge:</strong> ${esc2(summary.badgeLabel)}
      </div>

      <div class="btn-row">
        <button type="button" class="btn" id="exb-back-parta">&lt;- Part A: 30-Q Scenario Exam</button>
        <button type="button" class="btn btn-primary" id="exb-goto-partc">Part C: practise with ftl -&gt;</button>
        <button type="button" class="btn" id="exb-goto-ch10">Continue to Chapter 10 →</button>
      </div>
    </section>

    ${PRACTICAL_LABS.map((lab) => renderPracticalLabCard(lab)).join("")}
  `, document.getElementById("exb-back-parta")?.addEventListener("click", () => navigateTo("exam-part-a")), document.getElementById("exb-goto-partc")?.addEventListener("click", () => navigateTo("exam-part-c")), document.getElementById("exb-goto-ch10")?.addEventListener("click", () => navigateTo("m10-frame-the-decision")), container.querySelectorAll("[data-lab-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let labId = btn.getAttribute("data-lab-id"), tabId = btn.getAttribute("data-lab-tab");
        state9.examB.activeTabs[labId] = tabId, renderExamPartB(container);
      });
    }), container.querySelectorAll("[data-lab-lever]").forEach((chk) => {
      chk.addEventListener("change", (e) => {
        let labId = chk.getAttribute("data-lab-id"), key = chk.getAttribute("data-lab-lever");
        state9.examB.labStates[labId] = {
          ...state9.examB.labStates[labId],
          [key]: e.target.checked
        };
      });
    }), container.querySelectorAll("[data-run-replay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let labId = btn.getAttribute("data-run-replay"), snapshot = { ...state9.examB.labStates[labId] || {} };
        state9.examB.submittedLabStates = state9.examB.submittedLabStates || {}, state9.examB.submittedLabStates[labId] = snapshot;
        let verdict2 = evaluatePracticalLab(labId, snapshot);
        state9.examB.lastReplays[labId] = verdict2, renderExamPartB(container);
      });
    }), container.querySelectorAll("[data-reset-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        let labId = btn.getAttribute("data-reset-lab");
        state9.examB.labStates[labId] = {}, state9.examB.submittedLabStates && delete state9.examB.submittedLabStates[labId], delete state9.examB.lastReplays[labId], renderExamPartB(container);
      });
    });
  }
  function renderPracticalLabCard(lab) {
    let activeTabId = state9.examB.activeTabs[lab.id] || lab.diagnostics[0].tabId, activeDiag = lab.diagnostics.find((d) => d.tabId === activeTabId) || lab.diagnostics[0], currentLevers = state9.examB.labStates[lab.id] || {}, evalResult = state9.examB.lastReplays[lab.id] || evaluatePracticalLab(lab.id, {});
    return `
    <section class="lab-card" id="practical-${esc2(lab.id)}">
      <div class="lab-header">
        <div>
          <span class="card-badge">${esc2(lab.domainBadge)}</span>
          <h3>${esc2(lab.title)}</h3>
        </div>
        <span class="lab-badge ${evalResult.passed ? "" : "is-fail"}">
          ${evalResult.passed ? "LAB PASSED — ALL SLAs MET" : "INCIDENT OPEN — SLA FAILING"}
        </span>
      </div>

      <p>${fmt2(lab.incidentBrief)}</p>

      <div class="btn-row">
        ${lab.diagnostics.map(
      (d) => `
          <button type="button" class="btn btn-compact ${d.tabId === activeDiag.tabId ? "is-active" : ""}" data-lab-id="${esc2(lab.id)}" data-lab-tab="${esc2(d.tabId)}">
            ${esc2(d.tabLabel)}
          </button>
        `
    ).join("")}
      </div>

      <div class="code-panel">${esc2(activeDiag.lines.join(`
`))}</div>

      <h4>Select Architectural Remediation Levers (Watch Out for Anti-Pattern Traps!):</h4>
      <div class="lever-list">
        ${lab.levers.map(
      (lv) => `
          <div class="lever-row">
            <label class="toggle-check">
              <input type="checkbox" data-lab-id="${esc2(lab.id)}" data-lab-lever="${esc2(lv.key)}" ${currentLevers[lv.key] ? "checked" : ""}>
              <span>${fmt2(lv.label)}</span>
            </label>
          </div>
        `
    ).join("")}
      </div>

      <div class="btn-row">
        <button type="button" class="btn btn-primary" data-run-replay="${esc2(lab.id)}">Run Held-Out Production Replay</button>
        <button type="button" class="btn" data-reset-lab="${esc2(lab.id)}">Reset Lab to Broken Baseline</button>
      </div>

      <h4>Live Production Replay Scorecard:</h4>
      <div class="kpi-strip">
        ${evalResult.checks.map(
      (c) => `
          <div class="kpi-tile ${c.passed ? "is-pass" : "is-fail"}">
            <span class="kpi-label">${esc2(c.label)}</span>
            <span class="kpi-value">${esc2(c.observed)}</span>
          </div>
        `
    ).join("")}
      </div>

      <div class="code-panel">${esc2(evalResult.logs.join(`
`))}</div>
    </section>
  `;
  }
  function renderExamPartC(container) {
    let exc = state9.examC, jam = FTL_JAM_CASES.find((c) => c.number === exc.activeCase) || FTL_JAM_CASES[0], agentPrompt = buildAgentPrompt({ mode: exc.mode, caseNumber: jam.number }), draftKey = exc.mode === "jam" ? `case-${jam.number}` : "part-c", currentDraft = exc.drafts[draftKey] || "", commands = exc.mode === "jam" ? ftlJamCommands(jam.number) : ftlExamCommands(), scenario = exc.mode === "jam" ? `
        <span class="card-badge">Case ${jam.number} · ${esc2(jam.tier)}</span>
        <h3>${esc2(jam.title)}</h3>
        <p><strong>Idea it tests:</strong> ${esc2(jam.idea)}</p>
        <p class="exam-scenario-text">${fmt2(jam.brief)}</p>
        <p><strong>What you see:</strong> ${esc2(jam.symptom)}</p>` : `
        <span class="card-badge">Part C · three open questions</span>
        <h3>Explain your design to your coding agent</h3>
        ${FTL_PART_C.map(
      (c) => `<p class="exam-scenario-text"><strong>${esc2(c.id)} · ${esc2(c.title)}.</strong> ${esc2(c.prompt)}</p>`
    ).join("")}`;
    container.innerHTML = `
    <section class="lesson-header-card">
      <div class="module-eyebrow">CERTIFICATION · PART C</div>
      <h2 class="lesson-title">Practise in the terminal with <code>ftl</code></h2>
      <p class="lesson-subtitle">
        <code>ftl</code> is Free to Learn's command-line tool (version ${esc2(FTL_VERSION)}). It runs on your computer.
        Its Rule Lab cases use new examples: library book copies, a support router and museum scans.
        The ideas are the ones you practised here, so each case is a transfer test.
        A lab gives you a file with a fault; <code>ftl verify</code> runs its tests on your fix.
        The open questions have no single answer, so your own coding agent reads the rubric and questions you.
      </p>

      <div class="controls-grid">
        <div class="control-box">
          <span class="control-label">1. Choose what to practise</span>
          <div class="btn-row">
            <button type="button" class="btn btn-compact ${exc.mode === "jam" ? "is-active" : ""}" id="exc-mode-jam">Fix a lab: <code>ftl jam</code></button>
            <button type="button" class="btn btn-compact ${exc.mode === "exam" ? "is-active" : ""}" id="exc-mode-oral">Open questions: <code>ftl exam</code></button>
          </div>
        </div>

        ${exc.mode === "jam" ? `
        <div class="control-box">
          <span class="control-label">2. Choose a lab case</span>
          <select id="exc-case-select">
            ${FTL_JAM_CASES.map(
      (c) => `<option value="${c.number}" ${c.number === jam.number ? "selected" : ""}>Case ${c.number} — ${esc2(c.title)}</option>`
    ).join("")}
          </select>
        </div>` : ""}
      </div>

      <div class="btn-row">
        <button type="button" class="btn" id="exc-back-a">&lt;- Part A: 30-question exam</button>
        <button type="button" class="btn" id="exc-back-b">&lt;- Part B: three labs</button>
      </div>
    </section>

    <section class="lab-card">
      <div class="lab-header"><div>${scenario}</div></div>

      <h4>Write your prediction first</h4>
      <p>Before you run anything, write which part of the system you think is at fault and why. This box stays in this tab only.</p>
      <textarea class="draft-textarea" id="exc-draft-input" placeholder="My guess at the fault, and the evidence I expect to see...">${esc2(currentDraft)}</textarea>
    </section>

    <section class="lab-card">
      <div class="lab-header">
        <div>
          <span class="card-badge">Commands for ftl ${esc2(FTL_VERSION)}</span>
          <h3>Run these in your terminal</h3>
        </div>
      </div>
      <div class="code-panel">${esc2(commands.map((c) => c.startsWith("#") ? c : `$ ${c}`).join(`
`))}</div>
      <p>
        <code>ftl jam</code> makes a folder with <code>solution.mjs</code> (the file you fix), <code>verify.test.mjs</code>
        (its tests, locked so you cannot edit them) and <code>JAM.md</code> (the brief). Run <code>ftl verify</code> from inside that folder.
        <code>ftl skill install</code> adds a skill file (<code>SKILL.md</code>) that tells your coding agent how to coach and examine you.
      </p>

      <h4>Prompt for your coding agent</h4>
      <div class="code-panel" id="exc-prompt-box">${esc2(agentPrompt)}</div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="exc-copy-btn">${exc.copiedFeedback ? esc2(exc.copiedFeedback) : "Copy prompt"}</button>
      </div>
    </section>

    <section class="lab-card">
      <h3>Investigate the next release</h3>
      <p>Last week, 90% of the router’s answers passed your test. This morning, 78% pass. You have 30 minutes to decide whether to roll back the release. What would you check first?</p>
      <button type="button" class="btn btn-primary" id="exc-next-chapter">Continue to chapter 10</button>
    </section>

    <section class="lab-card">
      <h3>Build the router in Node.js (Track II)</h3>
      <p>
        Rule Lab has one hands-on coding capstone: Track II, the
        <a href="../../specialist-cascade-lab.html">Specialist Cascade Lab</a>. You build the guarded router across
        milestones M1–M13, then work the 5-rung GitHub agent track with your coding agent:
        <code>git clone https://github.com/itsHabib/free-to-learn.git &amp;&amp; cd free-to-learn/courses/specialist-cascade-lab/agent-track</code>, then
        <code>CASCADE_IMPL=learner node --test test/rung-01.test.mjs</code> grades your own files instead of the reference answers.
        <a href="https://github.com/itsHabib/free-to-learn/tree/eddb03d042089bb317728773b6702850c8a1d399/courses/specialist-cascade-lab/agent-track">Open agent-track on GitHub →</a>.
      </p>
    </section>
  `, document.getElementById("exc-next-chapter")?.addEventListener("click", () => navigateTo("m10-frame-the-decision")), document.getElementById("exc-mode-jam")?.addEventListener("click", () => {
      exc.mode = "jam", exc.copiedFeedback = !1, renderExamPartC(container);
    }), document.getElementById("exc-mode-oral")?.addEventListener("click", () => {
      exc.mode = "exam", exc.copiedFeedback = !1, renderExamPartC(container);
    }), document.getElementById("exc-case-select")?.addEventListener("change", (e) => {
      exc.activeCase = Number(e.target.value) || 1, exc.copiedFeedback = !1, renderExamPartC(container);
    }), document.getElementById("exc-back-a")?.addEventListener("click", () => navigateTo("exam-part-a")), document.getElementById("exc-back-b")?.addEventListener("click", () => navigateTo("exam-part-b")), document.getElementById("exc-copy-btn")?.addEventListener("click", async () => {
      let copied = !1;
      try {
        navigator.clipboard && navigator.clipboard.writeText && (await navigator.clipboard.writeText(agentPrompt), copied = !0);
      } catch {
        copied = !1;
      }
      exc.copiedFeedback = copied ? "Copied" : "Copy was blocked: select the prompt and copy it by hand", renderExamPartC(container);
    }), document.getElementById("exc-draft-input")?.addEventListener("input", (e) => {
      exc.drafts[draftKey] = e.target.value;
    });
  }
  init();
})();
