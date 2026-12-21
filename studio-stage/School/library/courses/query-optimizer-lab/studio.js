(() => {
  // optimizer-engine.js
  var COST = { seqPage: 1, randomPage: 4, cpuRow: 0.01, rowsPerPage: 20, hashRow: 0.02, sortRowLog: 5e-3, probeReads: 5 }, pagesOf = (rows, rowsPerPage = COST.rowsPerPage) => Math.max(1, Math.ceil(rows / rowsPerPage));
  function estimateRows(rows, preds, mode = "independent") {
    if (preds.length === 0) return rows;
    let sels = preds.map((p) => p.sel), sel = mode === "correlated" ? Math.min(...sels) : sels.reduce((a, b) => a * b, 1);
    return Math.round(rows * sel);
  }
  function seqScanCost(rows) {
    return pagesOf(rows) * COST.seqPage + rows * COST.cpuRow;
  }
  function indexScanCost(rows, selectivity, { correlation = 0 } = {}) {
    let match = Math.max(1, Math.round(rows * selectivity)), leafPages = pagesOf(match, COST.rowsPerPage * 10), heapRandom = match * (1 - correlation) * COST.randomPage, heapSeq = pagesOf(match) * correlation * COST.seqPage;
    return 3 * COST.randomPage + leafPages * COST.seqPage + heapRandom + heapSeq + match * COST.cpuRow;
  }
  function chooseScan(rows, selectivity, opts) {
    let seq = seqScanCost(rows), idx = indexScanCost(rows, selectivity, opts);
    return { seq, idx, choice: idx < seq ? "Index Scan" : "Seq Scan" };
  }
  function nestedLoopCost(outerRows, innerRows, { innerIndexed = !1 } = {}) {
    return innerIndexed ? pagesOf(outerRows) + outerRows * COST.probeReads * COST.randomPage + outerRows * COST.cpuRow : pagesOf(outerRows) + outerRows * pagesOf(innerRows) + outerRows * innerRows * COST.cpuRow;
  }
  function hashJoinCost(buildRows, probeRows, workMemPages) {
    let bp = pagesOf(buildRows), pp = pagesOf(probeRows), passes = 1;
    return bp > workMemPages && (passes = 1 + Math.ceil(Math.log(bp / workMemPages) / Math.log(Math.max(2, workMemPages - 1)))), { cost: (bp + pp) * (1 + 2 * (passes - 1)) + (buildRows + probeRows) * COST.hashRow, passes, spilled: passes > 1 };
  }
  function priceHookPlans(matches, rows = 1e6, customers = 1e6, workMemPages = 16384) {
    let loop = nestedLoopCost(matches, customers, { innerIndexed: !0 }), hash = hashJoinCost(Math.min(matches, customers), Math.max(matches, customers), workMemPages).cost, index = indexScanCost(rows, matches / rows), seq = seqScanCost(rows);
    return { loop, hash, index, seq, indexLoop: index + loop, seqHash: seq + hash };
  }

  // studio-model.js
  var format = (number) => Math.round(number).toLocaleString("en-US"), stages = ["Buyers", "Items", "Carriers", "Boxes"];
  function compareOrders(itemPercent) {
    let keep = [0.1, itemPercent / 100, 1, 1], cheapest = (first) => {
      let partial = /* @__PURE__ */ new Map([[1 << first, {
        cost: 1e6,
        rows: 1e6 * keep[first],
        order: [stages[first]]
      }]]);
      for (let subset = 1; subset < 15; subset++) {
        let plan = partial.get(subset);
        if (plan)
          for (let next = 0; next < stages.length; next++) {
            if (subset & 1 << next) continue;
            let group = subset | 1 << next, cost = plan.cost + plan.rows;
            partial.has(group) && partial.get(group).cost <= cost || partial.set(group, {
              cost,
              rows: plan.rows * keep[next],
              order: [...plan.order, stages[next]]
            });
          }
      }
      return partial.get(15);
    };
    return [cheapest(0), cheapest(1)];
  }
  var steps = [
    {
      name: "Filter Early",
      title: "Find the flagged receipts",
      intro: "A shop has a million orders and a million receipts, one per order. Support needs the receipt for each flagged order.",
      label: "Flagged orders",
      values: [10, 1e3, 1e5, 1e6],
      display: format,
      question: "Which plan sends fewer orders to be matched with receipts?",
      choices: ["Match every order first", (count) => "Pick the " + format(count) + " flagged orders first", "Both send the same number"],
      measure: "Orders sent for matching",
      labels: ["Match first", "Filter first"],
      run(count) {
        return {
          values: [1e6, count],
          answer: count === 1e6 ? 2 : 1,
          why: "Both plans return " + format(count) + " receipts. Matching first checks every order against the receipts. Filtering first sends only the flagged orders to that step."
        };
      }
    },
    {
      name: "Bookmarks vs All Pages",
      previousName: "Index vs Scan",
      title: "A shortcut across scattered pages",
      intro: "A warehouse stores 100,000 orders. Its index has a bookmark for each order’s page. A scan reads all 5,000 pages in order.",
      label: "Orders that match",
      values: [0.1, 1, 5, 25, 50],
      initial: 4,
      display: (n) => n + "%",
      question: "Which route costs less for these matches?",
      choices: ["Follow the index", "Scan every page"],
      measure: "Estimated work in page reads",
      labels: ["Index", "Scan"],
      run(percent) {
        let { idx, seq } = chooseScan(1e5, percent / 100);
        return {
          values: [idx, seq],
          answer: idx < seq ? 0 : 1,
          why: "The index follows " + format(1e3 * percent) + " bookmarks. A scan reads 5,000 pages in order. A bookmark visit costs as much as reading four pages in order. Both totals include checking the orders."
        };
      }
    },
    {
      name: "One Giant Seller",
      previousName: "Skewed Hotspots",
      title: "Make room for one seller’s orders",
      intro: "A shop has 100,000 orders from 100 sellers. Its database has room in memory for 1,500 orders from one seller.",
      label: "Orders for this seller",
      values: [1, 10, 25, 50, 75],
      initial: 3,
      display: (n) => n + "%",
      question: "Will this seller’s orders fit in the reserved space?",
      choices: ["They fit in memory", "Some must go to disk"],
      measure: "Orders for this seller",
      labels: ["Even-share estimate", "Count for this seller"],
      run(percent) {
        let actual = percent * 1e3;
        return {
          values: [1e3, actual],
          answer: actual <= 1500 ? 0 : 1,
          why: "Sharing orders evenly predicts 1,000 for any seller. This one has " + format(actual) + ". " + (actual > 1500 ? format(actual - 1500) + " orders exceed the space. Counting busy sellers separately would warn the database before it reserves memory." : "All fit in the space for 1,500. Try a seller who accounts for half the orders.")
        };
      }
    },
    {
      name: "Linked Traits",
      previousName: "Linked Filters",
      title: "The same cars pass both checks",
      intro: "Of 100 million cars, 10,000 are luxury and 10,000 are German. Find owners one car at a time, or make one list pairing cars with owners.",
      label: "Luxury cars that are German",
      values: [0.01, 1, 10, 50, 100],
      initial: 4,
      display: (n) => n + "%",
      question: "Which costs less for the German luxury cars?",
      choices: ["Look up owners one by one", "Make one owner list"],
      measure: "Cars passing both checks",
      labels: ["Guess if unrelated", "Actual overlap"],
      run(percent) {
        let estimate = estimateRows(1e8, [{ sel: 1e-4 }, { sel: 1e-4 }]), actual = Math.round(1e4 * percent / 100), { loop, hash } = priceHookPlans(actual, 1e8, 1e5);
        return {
          values: [estimate, actual],
          answer: loop < hash ? 0 : 1,
          why: "Treating the checks as unrelated predicts one car, so the database plans one owner lookup. The actual count is " + format(actual) + ". With 100,000 owner records, repeated lookups cost " + format(loop) + " units. Making and using the owner list costs " + format(hash) + "."
        };
      }
    },
    {
      name: "Best Match Order",
      previousName: "Best Join Order",
      title: "Buyers or items first?",
      intro: "A shop checks a million orders. Buyers qualify on 10% of them. The share with qualifying items is the same for every buyer.",
      label: "Orders with qualifying items",
      values: [1, 5, 10, 25, 50],
      display: (n) => n + "%",
      question: "Which first match needs fewer checks overall?",
      choices: ["Start with buyers", "Start with items", "Both need the same work"],
      measure: "Total order checks",
      labels: ["Buyers first", "Items first"],
      run(percent) {
        let [buyers, items] = compareOrders(percent), best = buyers.cost <= items.cost ? buyers : items, buyerThenItem = 11e5, itemThenBuyer = 1e6 + 1e6 * percent / 100;
        return {
          values: [buyers.cost, items.cost],
          answer: buyers.cost === items.cost ? 2 : buyers.cost < items.cost ? 0 : 1,
          why: "One cheapest route is Orders → " + best.order.join(" → ") + ". Through Buyers and Items, buyers first costs " + format(buyerThenItem) + " checks and items first costs " + format(itemThenBuyer) + ". Both leave " + format(1e5 * percent / 100) + " orders. The search keeps the cheapest route for matching Orders, Buyers and Items. It adds Carriers and Boxes to that route."
        };
      }
    }
  ];

  // studio-figures.js
  var ns = "http://www.w3.org/2000/svg";
  function shape(tag, attrs) {
    let node = document.createElementNS(ns, tag);
    for (let [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  var rect = (x, y, width, height, cls, rx = 2) => shape("rect", { x, y, width, height, rx, class: cls }), line = (x1, y1, x2, y2, cls = "pen") => shape("line", { x1, y1, x2, y2, class: cls }), label = (x, y, words, cls = "") => {
    let node = shape("text", { x, y, class: cls, "text-anchor": "middle" });
    return node.textContent = words, node;
  };
  function receipts(svg, count) {
    for (let x of [28, 207]) {
      svg.append(rect(x + 8, 20, 108, 100, "sheet-back"), rect(x + 4, 24, 108, 100, "sheet"), rect(x, 28, 108, 100, "sheet")), svg.append(label(x + 54, 51, x === 28 ? "ORDERS" : "RECEIPTS", "sheet-title"), line(x + 12, 58, x + 96, 58));
      for (let n = 0; n < 4; n++) {
        let y = 69 + n * 14;
        svg.append(rect(x + 12, y - 3, 7, 7, x === 28 && (n === 1 || count === 1e6) ? "flag" : "box"), line(x + 28, y, x + 82 - n % 2 * 16, y, "rule"));
      }
    }
    svg.append(line(151, 82, 196, 82, "route"), shape("path", { d: "M187 73l9 9-9 9", class: "arrow" }));
  }
  function pages(svg, percent) {
    svg.append(label(179, 23, "STORAGE PAGES", "sheet-title"));
    let pageHitRate = 1 - (1 - percent / 100) ** 20, marked = Math.max(1, Math.round(20 * pageHitRate));
    for (let i = 0; i < 20; i++) {
      let x = 34 + i % 10 * 29, y = 43 + Math.floor(i / 10) * 37;
      svg.append(rect(x, y, 23, 29, i * 7 % 20 < marked ? "flag" : "sheet"), line(x + 4, y + 9, x + 18, y + 9, "rule"), line(x + 4, y + 15, x + 15, y + 15, "rule"));
    }
    svg.append(label(179, 141, "A sample of the pages on disk", "caption"));
  }
  function seller(svg, percent) {
    svg.append(label(174, 21, "100,000 ORDERS", "sheet-title"));
    for (let i = 0; i < 100; i++) {
      let x = 24 + i % 20 * 15.7, y = 38 + Math.floor(i / 20) * 15;
      svg.append(rect(x, y, 11, 11, i < percent ? "flag" : "box", 1));
    }
    svg.append(label(180, 140, "Each square represents 1,000 orders", "caption"));
  }
  function cars(svg, percent) {
    let actual = Math.round(1e4 * percent / 100);
    svg.append(rect(31, 27, 286, 64, "sheet"), label(174, 52, "10,000 LUXURY CARS", "sheet-title")), svg.append(rect(45, 65, 258, 12, "box"), rect(45, 65, Math.max(0.5, 258 * percent / 100), 12, "flag")), svg.append(line(175, 92, 175, 106, "route"), label(175, 131, actual.toLocaleString("en-US") + " also German", "caption"));
  }
  function routeMap(svg, percent) {
    let cards = [["Buyers", "10%", 89, 38], ["Items", percent + "%", 269, 38], ["Carriers", "all", 89, 124], ["Boxes", "all", 269, 124]];
    for (let [, , x, y] of cards) svg.append(line(179, 82, x, y, "rule"));
    for (let [name, share, x, y] of cards)
      svg.append(rect(x - 42, y - 21, 84, 44, "sheet"), label(x, y - 3, name, "link-label"), label(x, y + 17, share));
    svg.append(rect(142, 65, 75, 33, "flag"), label(179, 87, "Orders", "link-label"));
  }
  var figures = [
    [receipts, "Each order has a receipt with the same order number. Flagged orders are marked in orange."],
    [pages, "Orange pages hold matches. Follow one bookmark per match, even to a page already visited. Each visit costs about four page reads."],
    [seller, "Orange squares belong to this seller. Extra orders go to slower disk storage when memory fills."],
    [cars, "Work units measure effort. Finding one owner costs about 20 units. Making and using the owner list costs about 7,000 to 7,700."],
    [routeMap, "Each match checks the orders left. All carriers and boxes qualify."]
  ];
  function drawFixture(index, value) {
    let svg = shape("svg", { viewBox: "0 0 350 160", "aria-hidden": "true", focusable: "false" });
    figures[index][0](svg, value);
    let figure = document.createElement("figure");
    figure.className = "fixture";
    let caption = document.createElement("figcaption");
    return caption.textContent = figures[index][1], figure.append(svg, caption), figure;
  }

  // <stdin>
  var entry = document.querySelector("#studio"), panel = document.querySelector("#experiment"), legacy = document.querySelector("#legacy"), prefix = "ftl.query-optimizer.studio.v1.", trials = /* @__PURE__ */ new Map(), states = steps.map((step) => ({ setting: step.initial ?? 0, latest: null })), create = (tag, text, cls) => {
    let node = document.createElement(tag);
    return text !== void 0 && (node.textContent = text), cls && (node.className = cls), node;
  }, hashFor = (index) => "#part-" + String(index + 1).padStart(2, "0");
  function saveTrial(record) {
    let id = prefix + Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
    localStorage.setItem(id, JSON.stringify(record)), trials.set(id, record);
  }
  function loadHistory() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);
        if (!key?.startsWith(prefix)) continue;
        let value = JSON.parse(localStorage.getItem(key));
        value?.at && typeof value.question == "string" && typeof value.prediction == "string" && trials.set(key, value);
      }
    } catch {
    }
  }
  function historyView() {
    let host = document.querySelector("#trial-history"), records = [...trials.values()].sort((a, b) => a.at.localeCompare(b.at));
    if (host.replaceChildren(), !records.length) return;
    let details = create("details");
    details.append(create("summary", "Saved predictions (" + records.length + ")"));
    let list = create("ol");
    for (let record of records) {
      let item = create("li");
      item.append(
        create("strong", record.step + " · " + record.setting),
        create("p", record.question + " Your prediction was “" + record.prediction + "”. The run showed “" + record.result + "”.")
      ), list.append(item);
    }
    let download = create("button", "Download predictions");
    download.type = "button", download.addEventListener("click", () => {
      let link = create("a"), url = URL.createObjectURL(new Blob([JSON.stringify(records, null, 2)], { type: "application/json" }));
      link.href = url, link.download = "query-optimizer-predictions.json", link.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
    }), details.append(list, download), host.append(details);
  }
  function thresholdEditor(percent, outcome) {
    let details = create("details", void 0, "rule-editor");
    details.append(create("summary", "Edit the index rule")), details.append(create("p", "Choose the largest share of matching orders for which you would follow bookmarks. Compare your rule’s choice with the costs above."));
    let label2 = create("label", "Your cutoff (%) "), input = create("input");
    input.type = "number", input.min = "0", input.max = "100", input.step = "0.1", input.value = "100", label2.append(input);
    let rule = create("p"), reply = create("p");
    reply.setAttribute("aria-live", "polite");
    let apply = () => {
      let cutoff = input.valueAsNumber;
      if (!input.validity.valid || !Number.isFinite(cutoff)) {
        rule.textContent = "", reply.textContent = "Enter a cutoff from 0 to 100 percent.";
        return;
      }
      let pick = percent <= cutoff ? 0 : 1;
      rule.textContent = "Use the index when " + cutoff + "% or less of the orders match. Above that, scan every page.", reply.textContent = "At " + percent + "%, your rule chooses the " + (pick === 0 ? "index" : "scan") + ". " + (pick === outcome.answer ? "This picks the cheaper route." : pick === 0 ? "A scan costs less. Try a lower cutoff." : "The index costs less. Try a higher cutoff.");
    };
    return input.addEventListener("input", apply), apply(), details.append(label2, rule, reply), details;
  }
  function reveal(index, record, result) {
    let step = steps[index], area = panel.querySelector(".outcome");
    area.hidden = !1;
    let summary = create("h3", record.prediction === record.result ? "Your prediction matches the run." : "The run chose a different answer."), predicted = create("p", "You picked “" + record.prediction + "”. The result was “" + record.result + "”."), metrics = create("div", void 0, "run-metrics");
    for (let [i, label2] of step.labels.entries()) {
      let metric = create("div");
      metric.append(create("span", label2), create("strong", format(result.values[i]))), metrics.append(metric);
    }
    area.replaceChildren(summary, predicted, create("h4", step.measure), metrics, create("p", result.why)), index === 1 && area.append(thresholdEditor(step.values[states[index].setting], result));
  }
  function mount(index) {
    let step = steps[index], state = states[index], part = String(index + 1).padStart(2, "0");
    panel.replaceChildren();
    let copy = create("div", void 0, "case-copy");
    copy.append(create("p", "Part " + part + " / 05", "part-number"), create("h2", step.title), create("p", step.intro));
    let data = create("div", void 0, "case-data"), sliderLabel = create("label", step.label);
    sliderLabel.htmlFor = "fixture-setting";
    let output = create("output", step.display(step.values[state.setting]));
    output.htmlFor = "fixture-setting";
    let slider = create("input");
    slider.id = "fixture-setting", slider.type = "range", slider.min = "0", slider.max = String(step.values.length - 1), slider.step = "1", slider.value = String(state.setting), slider.setAttribute("aria-valuetext", output.textContent);
    let control = create("div", void 0, "case-setting");
    control.append(sliderLabel, output, slider), data.append(drawFixture(index, step.values[state.setting]), control);
    let predict = create("fieldset", void 0, "predict-studio"), legend = create("legend", step.question);
    predict.append(legend);
    let options = create("div", void 0, "choice-list"), error = create("p", void 0, "save-error");
    error.setAttribute("role", "alert");
    let area = create("section", void 0, "outcome");
    area.setAttribute("aria-live", "polite"), area.hidden = !0;
    let updateChoices = () => {
      let count = step.values[state.setting];
      step.choices.forEach((choice, i) => {
        options.children[i].textContent = typeof choice == "function" ? choice(count) : choice;
      });
    };
    for (let i = 0; i < step.choices.length; i++) {
      let button = create("button");
      button.type = "button", button.addEventListener("click", () => {
        let setting = step.values[state.setting], result = step.run(setting), label2 = step.label + " · " + step.display(setting), attempted = [...trials.values()].some((trial) => trial.step === step.name || step.previousName && trial.step === step.previousName), record = {
          version: 1,
          at: (/* @__PURE__ */ new Date()).toISOString(),
          step: step.name,
          setting: label2,
          question: step.question,
          prediction: button.textContent,
          result: options.children[result.answer].textContent,
          values: result.values,
          assistance: attempted ? "after prior feedback on this step" : "unassisted"
        };
        try {
          saveTrial(record);
        } catch {
          error.textContent = "Your browser could not save this prediction. Allow local storage or free some space, then try again.";
          return;
        }
        state.latest = { record, result }, error.textContent = "", reveal(index, record, result), historyView();
      }), options.append(button);
    }
    updateChoices(), slider.addEventListener("input", () => {
      state.setting = Number(slider.value), updateChoices(), state.latest = null, area.hidden = !0, area.replaceChildren();
      let value = step.values[state.setting];
      data.querySelector(".fixture").replaceWith(drawFixture(index, value)), output.value = step.display(value), slider.setAttribute("aria-valuetext", output.value), error.textContent = "";
    }), predict.append(options, error), panel.append(copy, data, predict, area), state.latest && reveal(index, state.latest.record, state.latest.result), document.querySelectorAll(".step-links a[data-step]").forEach((link) => {
      link.hash === hashFor(index) ? link.setAttribute("aria-current", "step") : link.removeAttribute("aria-current");
    });
  }
  function show() {
    let index = steps.findIndex((step, i) => hashFor(i) === location.hash), oldLesson = legacy && (location.hash === "#start-here" || legacyIds.has(location.hash.slice(1)));
    entry.hidden = !!oldLesson, legacy && (legacy.hidden = !oldLesson), oldLesson || mount(index === -1 ? 0 : index);
  }
  var legacyIds = /* @__PURE__ */ new Set(["correlation", "scan-crossover", "histograms", "join-algorithms", "join-order", "selinger", "pushdown", "capstone"]);
  loadHistory();
  historyView();
  window.addEventListener("hashchange", show);
  show();
})();
