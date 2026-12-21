(() => {
  // <stdin>
  function filterBound(cacheBand = !1) {
    let observations = [
      [4200, 190, "low", 0, 8],
      [4200, 190, "high", 3, 1],
      [3100, 125, "high", 3, 9]
    ], groups = /* @__PURE__ */ new Map();
    for (let [rate, queue, band, good, bad] of observations) {
      let key = [rate, queue, cacheBand ? band : ""].join("/"), [keep, reject] = groups.get(key) ?? [0, 0];
      groups.set(key, [keep + good, reject + bad]);
    }
    let choices = [[0, 0]];
    for (let [good, bad] of groups.values()) {
      let discard = choices.map(([loss, gain]) => [loss + good, gain + bad]);
      choices = choices.concat(discard.filter(([loss]) => loss <= 3));
    }
    let removed = Math.max(...choices.map(([, gain]) => gain));
    return { removed, target: 12, verdict: removed >= 12 ? "attainable_in_sample" : "impossible" };
  }
  function preflight({ future, splitBurst, cooldown, cacheBand } = {}) {
    let faults = [], vetoes = cooldown ? 31 : 10;
    return future && faults.push("Remove post_scale_cpu_pct. It arrives after the decision."), splitBurst && faults.push("Keep each burst ID in one split. Sibling requests give the test away."), vetoes / 500 > 0.02 && faults.push("Shorten the cooldown. It vetoes more than 2% of valid changes."), { faults, vetoes, bound: filterBound(cacheBand) };
  }
  function rollout({ release, reserveFirst, quarantine } = {}) {
    let pools = { spot: 0, onDemand: 100 }, completed = 0;
    for (let batch = 0; batch < 100; batch++) {
      let pool = pools.spot === 0 && release ? "onDemand" : "spot";
      pools[pool] !== 0 && (pools[pool]--, completed++);
    }
    let reserve = "reserve_burst_headroom", trim = "scale_down_idle", order = reserveFirst ? [reserve, trim] : [trim, reserve], idle = 2, reserved = 0;
    for (let rule of order)
      rule === reserve ? reserved = idle : idle = reserved;
    let failedSteps = 46, cleanup = failedSteps * (quarantine ? 0.75 : 3);
    return { completed, order, reserved, cleanup, saved: 100 * (1 - cleanup / (failedSteps * 3)) };
  }
  function ownership({ managed, foreign, last_applied_hash, live_hash }) {
    return foreign ? "FOREIGN_LINEAGE_ABORT" : managed ? last_applied_hash !== live_hash ? "HUMAN_TAKEN_OVER_FREEZE" : "OWNED_CLEAN" : "UNMANAGED_IGNORE";
  }
  function reconcile({ cold, override, foreign, writeFailed } = {}) {
    let rollingP99 = cold ? null : 420, queue = 190, naiveScale = rollingP99 !== null && rollingP99 > 300, scale = rollingP99 === null ? queue > 150 : naiveScale, services = Array.from({ length: 64 }, (_, i) => {
      let name = ["checkout-api", "auth-api"][i] ?? "worker-" + i, last = i === 1 ? 12 : 4, live = i === 1 && override ? 20 : last, desired = i === 0 && scale ? 8 : last, state = ownership({
        managed: i < 2,
        foreign: i === 0 && foreign,
        last_applied_hash: "copies=" + last,
        live_hash: "copies=" + live
      });
      return { name, state, live, desired };
    }), abort = services.some((s) => s.state === "FOREIGN_LINEAGE_ABORT"), dirty = abort ? [] : services.filter((s) => s.state === "OWNED_CLEAN" && s.live !== s.desired);
    for (let service of dirty)
      writeFailed || (service.live = service.desired);
    let verified = !abort && dirty.every((s) => s.live === s.desired);
    return {
      waiting: Math.max(0, queue + 4200 - services[0].live * 550),
      rollingP99,
      naiveScale,
      scale,
      abort,
      verified,
      total: services.length,
      checkout: services[0],
      auth: services[1],
      dirty: dirty.map((s) => s.name)
    };
  }
  function catalog() {
    return Array.from({ length: 500 }, (_, i) => {
      let cpu = 1 + Math.floor(i / 16);
      return [cpu, cpu * 2, i + 35];
    });
  }
  function dominates(a, b) {
    return a.every((value, axis) => value >= b[axis]);
  }
  function screen(rows, loadTest) {
    let cones = rows.map((row) => ({ up: [], down: [] }));
    rows.forEach((row, i) => {
      rows.forEach((other, j) => {
        dominates(row, other) && (cones[i].down.push(j), cones[j].up.push(i));
      });
    });
    let unknown = new Set(rows.keys()), labels = Array(rows.length), probes = [];
    function probe(i) {
      let pass = loadTest(rows[i]), before = unknown.size;
      for (let j of pass ? cones[i].up : cones[i].down)
        unknown.delete(j) && (labels[j] = pass);
      probes.push({ row: rows[i], pass, resolved: before - unknown.size, left: unknown.size });
    }
    for (let side of ["up", "down"])
      cones.forEach((cone, i) => {
        cone[side].length === 1 && unknown.has(i) && probe(i);
      });
    let remaining = (ids) => ids.reduce((n, i) => n + Number(unknown.has(i)), 0);
    for (; unknown.size; ) {
      let best, high = -1;
      for (let i of unknown) {
        let up = remaining(cones[i].up), down = remaining(cones[i].down), score = 2 * Math.min(up, down) + up + down;
        score > high && (high = score, best = i);
      }
      probe(best);
    }
    return { labels, probes };
  }
  function replayCatalog(demand = 160, slowdown = !1) {
    let rows = catalog(), loadTest = ([cpu, ram, slots]) => {
      let sustained = slowdown && slots === 400 ? 120 : slots;
      return cpu >= 8 && ram >= 16 && sustained >= demand;
    }, { labels, probes } = screen(rows, loadTest), brute = rows.map(loadTest), matches = labels.filter((pass, i) => pass === brute[i]).length, winner = rows[labels.indexOf(!0)], exact = matches === rows.length, compiled = "";
    if (exact && winner) {
      let [cpu, ram, slots] = winner;
      compiled = `export const fits = ([cpu, ram, slots]) =>
  cpu >= ` + cpu + " && ram >= " + ram + " && slots >= " + slots + ";";
    }
    return { probes, total: rows.length, matches, exact, winner: exact ? winner : null, compiled };
  }
  function holdout(reads) {
    if (!Number.isInteger(reads) || reads < 1 || reads > 25) throw new RangeError("Choose read 1 to 25");
    let spent = 0.05 * reads / 25, status = reads === 25 ? "WORN_OUT_ROTATE_COHORT" : reads >= 19 ? "NEAR_BUDGET_WARNING" : "HEALTHY", dev = 4, held = reads % 5 === 0 ? 1 : 3.5, masked = Math.abs(held - dev) <= 1.5;
    return { spent, status, masked, reported: masked ? dev : held };
  }
  function element(tag, text, className) {
    let node = document.createElement(tag);
    return text !== void 0 && (node.textContent = text), className && (node.className = className), node;
  }
  function line(parent, title, explanation) {
    let p = element("p");
    p.append(element("strong", title + " "), explanation), parent.append(p);
  }
  function measure(parent, name, value, max, caption) {
    let bar = element("progress");
    bar.max = max, bar.value = value, bar.setAttribute("aria-label", name);
    let header = element("div", void 0, "sw-measure");
    header.append(name, element("strong", caption)), parent.append(header, bar);
  }
  function toggle(parent, label, checked, update) {
    let wrapper = element("label"), input = element("input");
    return input.type = "checkbox", input.checked = checked, input.addEventListener("change", update), wrapper.append(input, label), parent.append(wrapper), input;
  }
  function slider(parent, label, min, max, step, value, update) {
    let wrapper = element("label", void 0, "sw-range"), input = element("input"), output = element("span", String(value));
    return Object.assign(input, { type: "range", min, max, step, value }), input.setAttribute("aria-label", label), input.addEventListener("input", () => {
      output.textContent = input.value, update();
    }), wrapper.append(label, output, input), parent.append(wrapper), input;
  }
  function trace(parent) {
    let panel = element("div", void 0, "sw-result");
    return panel.setAttribute("aria-live", "polite"), panel.setAttribute("aria-atomic", "true"), parent.append(panel), panel;
  }
  function telemetryLab(parent) {
    let future = toggle(parent, "Use post_scale_cpu_pct from after scaling", !0, update), split = toggle(parent, "Split one burst ID across training and test", !0, update), cooldown = toggle(parent, "Enforce the long cooldown (6.2% false vetoes)", !0, update), cache = toggle(parent, "Add cache_miss_band to the filter", !1, update), result = trace(parent);
    function update() {
      let { faults, vetoes, bound } = preflight({
        future: future.checked,
        splitBurst: split.checked,
        cooldown: cooldown.checked,
        cacheBand: cache.checked
      });
      result.replaceChildren(), line(
        result,
        faults.length ? "Step 0 · Blocked" : "Step 0 · Clear",
        vetoes + "/500 good changes vetoed (" + (vetoes / 5).toFixed(1) + "%, limit 2%)."
      );
      for (let fault of faults) result.append(element("p", fault));
      let pass = bound.removed >= bound.target;
      measure(result, "Bad plans removable", bound.removed, 18, bound.removed + " of 18"), line(result, bound.verdict, "(" + bound.removed + (pass ? " >= " : " < ") + bound.target + ")"), result.append(element("p", cache.checked ? "Cache misses split the first group into 0 good / 8 bad and 3 good / 1 bad. Drop the first eight plus the other group’s nine. Test on fresh bursts before relying on this." : "Each traffic group mixes 3 good plans with 9 bad ones. Losing at most 3 good plans lets you drop one whole group. Try adding cache misses."));
    }
    update();
  }
  function claimLab(parent) {
    let release = toggle(parent, "Release an infeasible spot claim (release_on_infeasible)", !1, update), first = toggle(parent, "Reserve burst capacity before scaling down", !1, update), quarantine = toggle(parent, "Quarantine failed steps on choice cards", !1, update), result = trace(parent);
    function update() {
      let run = rollout({ release: release.checked, reserveFirst: first.checked, quarantine: quarantine.checked });
      result.replaceChildren(), measure(result, "Complete rollouts", run.completed, 100, run.completed + "/100"), line(result, "Spot has 0 slots.", release.checked ? "On-demand takes the released claims. Both services can run." : "Checkout is stuck with spot. On-demand has 100 free slots but cannot use them."), line(result, "Rule order", run.order.join(" → ")), line(result, run.reserved + "/2 spare replicas reserved.", run.reserved ? "Here scale_down_idle removes only unreserved idle replicas, so reserving first protects both (unlike an unconditional reset, where reserving would have to run last)." : "Scaling down removed both unreserved idle replicas first. Reverse the order—and always test both orders, because an unconditional reset flips which rule needs the last word."), line(result, "SRE cleanup cost ·", "46 × " + (quarantine.checked ? "0.75 per review" : "3 per deletion") + " = " + run.cleanup + " units" + (run.saved ? " (−" + run.saved + "%)." : ".")), result.append(element("p", quarantine.checked ? "Primum Non Nocere · A failed capacity check stays out of the draft. Review the suggested alternative instead of hunting down a bad instruction. These are assumed costs." : "The draft includes 46 failed steps. Try moving them to separate cards before the engineer starts."));
    }
    update();
  }
  function regionLab(parent) {
    let cold = toggle(parent, "Use t0 · Minute-0 region cold boot instead of t2 · 1h steady archive", !1, update), pin = toggle(parent, "On-call SRE pins auth-api to 20 replicas", !0, update), foreign = toggle(parent, "Give another controller ownership of checkout-api", !1, update), result = trace(parent);
    function update() {
      let run = reconcile({ cold: cold.checked, override: pin.checked, foreign: foreign.checked });
      result.replaceChildren(), line(
        result,
        cold.checked ? "t0 · Cold boot" : "t2 · Archive",
        "rolling_15m_p99 = " + (run.rollingP99 ?? "null") + (cold.checked ? "." : " ms.")
      ), line(
        result,
        run.naiveScale ? "Latency rule scales." : "Silent suppression.",
        "If the slowest 1% of requests wait over 300 ms, add replicas. " + (cold.checked ? "There is no 15-minute history yet. Fall back to queue 190 > 150." : "The hour-old region has enough history.")
      ), line(result, "auth-api · " + run.auth.state, pin.checked ? "last_applied_hash !== live_hash. A blind write would replace 20 with 12. The settings changed under our ownership tag, so keep the human edit at 20." : "The saved and live settings agree. Keep all 12 replicas."), line(result, "checkout-api · " + run.checkout.state, run.abort ? "Stop the entire batch. The other controller must resolve ownership first." : "Increase from 4 to " + run.checkout.live + " replicas. Ignore the 62 unmanaged services."), line(result, run.waiting + " requests waiting.", "After the change, " + run.checkout.live + " × 550 requests per second face 4,200 arrivals and 190 queued requests."), run.verified && (measure(result, "Pass 2 · O(K) reads", run.dirty.length, run.total, run.dirty.length + " vs " + run.total), result.append(element("p", "Pass 1 inspected all 64 services. Read back only " + run.dirty.join(", ") + " (K = " + run.dirty.length + "). Its new count matches the plan.")));
    }
    update();
  }
  function catalogLab(parent) {
    let demand = slider(parent, "Concurrent requests needed", 160, 320, 40, 160, updateCatalog), slowdown = toggle(parent, "Slow down the SKU rated for 400 concurrent requests", !1, updateCatalog), result = trace(parent), details = element("details"), summary = element("summary", "Inspect each load test and the compiled rule"), log = element("div");
    details.append(summary, log), parent.append(details);
    function updateCatalog() {
      let run = replayCatalog(demand.valueAsNumber, slowdown.checked), calls = run.probes.length, parity = (100 * run.matches / run.total).toFixed(1);
      if (result.replaceChildren(), measure(result, "Brute force", run.total, run.total, run.total + " load tests"), measure(result, "Dominance", calls, run.total, calls + " load tests"), line(result, parity + "% agreement.", run.matches + "/" + run.total + " labels match."), run.winner) {
        let [cpu, ram, slots] = run.winner;
        line(result, "Cheapest pass", cpu + " vCPU, " + ram + " GB, " + slots + " concurrency."), line(result, "Compiled JS", new Blob([run.compiled]).size + " bytes for this family only (under 15 KB).");
      } else
        line(result, "No export.", "The SKU rated for 400 sustained only 120 requests at once. A larger SKU failed after a smaller one passed. Use the full replay or split the catalog into verified families.");
      log.replaceChildren(element("p", "Each row lists vCPUs, GB and concurrency. An antichain is a set of options where none dominates another. Here the upper and lower antichains each have one member, the largest and smallest sizes. Test both ends, then split the unknowns. Each test settles a set of larger or smaller rows, called a cone."));
      let list = element("ol");
      for (let probe of run.probes)
        list.append(element("li", "(" + probe.row.join(", ") + ") " + (probe.pass ? "passes" : "fails") + " · " + probe.resolved + " settled, " + probe.left + " left"));
      log.append(list), run.compiled && log.append(element("code", run.compiled));
    }
    updateCatalog(), parent.append(
      element("h4", "When to retire the outage sample"),
      element("p", "Save some outages for a final test. This holdout measures how many more rollouts succeed with the new rule than with the old one, in percentage points. A false alarm means declaring a gain by chance. Split a 5% allowance (alpha) across 25 planned checks. Move the slider to replay one.")
    );
    let reads = slider(parent, "Outage holdout peek", 1, 25, 1, 1, updateWear), wear = trace(parent);
    function updateWear() {
      let { spent, status, masked, reported } = holdout(reads.valueAsNumber);
      wear.replaceChildren(), measure(wear, "Cumulative alpha spent", spent, 0.05, (spent * 100).toFixed(1) + "% / 5%"), line(wear, status, reads.valueAsNumber === 25 ? "Block further checks. Use fresh outages." : "Each read spends 0.2 percentage points, even when masked."), line(
        wear,
        "Thresholdout · " + (masked ? "Masked" : "Gap revealed"),
        "Reported gain " + reported + (reported === 1 ? " point. " : " points. ") + (masked ? "When the gap is within 1.5 points, show the 4-point development estimate to hide test noise. Try read 5." : "The test gain is far below the 4-point development estimate. Check for overfitting. The rule may rely on patterns unique to the development examples.")
      );
    }
    updateWear();
  }
  var labs = [
    {
      name: "Signals",
      title: "Step-0 preflight and filter bounds",
      question: "A filter can only drop whole groups of identical readings. Two groups each contain 3 good plans and 9 bad ones. If you may lose only 2 good plans, how many bad ones can you drop?",
      options: ["Drop 9 bad plans", "Drop none"],
      answer: 1,
      why: "Either group costs 3 good plans. Now allow a loss of 3. Clear the preflight faults, then try the cache reading.",
      render: telemetryLab
    },
    {
      name: "Claims",
      title: "Spot claims, rule order and drafts",
      question: "Sign-in is ready. Spot releases 100 checkout claims. On-demand has 60 slots and each rollout needs one. How many can finish at once?",
      options: ["60 rollouts", "100 rollouts"],
      answer: 0,
      why: "Release frees the claims, but 40 still lack capacity. Now give on-demand 100 slots. Try releasing the claims, then change the rule order.",
      render: claimLab
    },
    {
      name: "Overrides",
      title: "Cold boot and four ownership states",
      question: "A new region has a long queue but no recent latency history. Does a missing measurement mean the service is fast?",
      options: ["No, check the queue", "Yes, treat it as zero"],
      answer: 0,
      why: "No samples means unknown delay. Switch to minute zero, then see whose changes the controller can write.",
      render: regionLab
    },
    {
      name: "Catalog",
      title: "500 SKUs and an outage holdout",
      question: "An 8 CPU, 16 GB container passed. A second option has 12 CPUs but only 8 GB and the same concurrency. Can you skip its test?",
      options: ["Yes, it has more CPUs", "No, it has less memory"],
      answer: 1,
      why: "Neither option wins on every limit. Try a family where every larger size is at least as capable. Then inject one slowdown.",
      render: catalogLab
    }
  ];
  function buildLab(lab, index) {
    let panel = element("div", void 0, "sw-panel");
    panel.id = "sw-panel-" + index, panel.setAttribute("role", "tabpanel"), panel.setAttribute("aria-labelledby", "sw-tab-" + index);
    let choices = element("div", void 0, "sw-choices"), feedback = element("p", void 0, "sw-feedback");
    return feedback.tabIndex = -1, feedback.hidden = !0, panel.append(element("h4", lab.title), element("p", lab.question), choices, feedback), lab.options.forEach((option, i) => {
      let button = element("button", option);
      button.type = "button", button.addEventListener("click", () => {
        choices.hidden = !0, feedback.hidden = !1, feedback.append(
          element("strong", "Your prediction · " + option + ". "),
          (i === lab.answer ? "Correct. " : "Check that assumption. ") + lab.why
        ), lab.render(panel), feedback.focus({ preventScroll: !0 });
      }, { once: !0 }), choices.append(button);
    }), panel;
  }
  function mount(root) {
    let strip = element("div", void 0, "sw-tabs");
    strip.setAttribute("role", "tablist"), strip.setAttribute("aria-label", "Cloud auto-scaling labs");
    let panels = labs.map(buildLab), tabs = labs.map((lab, i) => {
      let button = element("button");
      return button.type = "button", button.id = "sw-tab-" + i, button.setAttribute("role", "tab"), button.setAttribute("aria-controls", panels[i].id), button.append(element("span", "M" + (14 + i)), lab.name), button.addEventListener("click", () => activate(i)), button.addEventListener("keydown", (event) => {
        let next = {
          ArrowLeft: (i + labs.length - 1) % labs.length,
          ArrowRight: (i + 1) % labs.length,
          Home: 0,
          End: labs.length - 1
        }[event.key];
        next !== void 0 && (event.preventDefault(), activate(next), tabs[next].focus());
      }), button;
    });
    function activate(index) {
      tabs.forEach((tab, i) => {
        tab.tabIndex = index === i ? 0 : -1, tab.setAttribute("aria-selected", String(index === i)), panels[i].hidden = index !== i;
      });
    }
    strip.append(...tabs), root.append(
      element("h3", "Cloud Auto-Scaling Studio", "ns-subhead"),
      element("p", "Keep checkout running during a flash sale. Predict once in each lab, then change the replay. Your choices last until you reload."),
      strip,
      ...panels
    ), activate(0);
  }
  if (typeof document < "u") {
    let root = document.getElementById("autoscaler-studio");
    root && mount(root);
  }
})();
