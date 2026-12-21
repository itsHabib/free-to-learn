(() => {
  // notebook.mjs
  function notebookWriter({
    key,
    previous: previous2 = null,
    enabled = !0,
    storage: storage2 = globalThis.localStorage,
    locks = globalThis.navigator?.locks,
    onState = () => {
    },
    target = globalThis.window
  }) {
    let writable = enabled && typeof locks?.request == "function", reason = enabled ? writable ? "" : "unsupported" : "unreadable", pending = 0, tail = Promise.resolve(), emit = () => onState({ status: writable ? pending ? "pending" : "saved" : "readonly", reason, pending }), stop = (why) => (writable = !1, reason = why, emit(), !1), check = () => {
      if (!writable) return !1;
      try {
        if (storage2.getItem(key) !== previous2) return stop("conflict");
      } catch {
        return stop("failed");
      }
      return !0;
    }, save2 = (value) => {
      if (!writable) return Promise.resolve(!1);
      let raw;
      try {
        raw = JSON.stringify(value);
      } catch {
        return Promise.resolve(stop("failed"));
      }
      pending++, emit();
      let result = tail.then(() => writable ? locks.request(key, { mode: "exclusive" }, () => check() ? (storage2.setItem(key, raw), previous2 = raw, !0) : !1) : !1).catch(() => stop("failed")).finally(() => {
        pending--, emit();
      });
      return tail = result, result;
    };
    return target?.addEventListener("storage", (event) => {
      (event.key === key || event.key === null) && event.storageArea === storage2 && check();
    }), target?.addEventListener("beforeunload", (event) => {
      pending && (event.preventDefault(), event.returnValue = "");
    }), emit(), {
      save: save2,
      check,
      get writable() {
        return writable;
      },
      get reason() {
        return reason;
      },
      get pending() {
        return pending;
      },
      settled: () => tail
    };
  }
  function storageMessage({ status, reason }) {
    return status === "pending" ? "Saving… Keep this page open until the notebook is saved." : status === "saved" ? "Saved in this browser." : reason === "conflict" ? "Saving stopped. Read only: another tab changed this notebook. This tab is out of date. Your work remains in memory; export it before reloading." : reason === "unsupported" ? "Memory only: this browser cannot coordinate safe notebook saves. Export your work before closing. New results cannot be committed here." : "Saving stopped. Read only: this session could not be saved. Browser saving is unavailable. Saved work was left untouched. Your current work remains in memory. Export your work before leaving.";
  }
  function mergeDraftChanges(before, current, candidate) {
    if (JSON.stringify(before) === JSON.stringify(candidate)) return current;
    if (!before || !current || !candidate || typeof before != "object" || typeof current != "object" || typeof candidate != "object" || [before, current, candidate].some(Array.isArray))
      return structuredClone(JSON.stringify(before) === JSON.stringify(current) ? candidate : current);
    let merged = structuredClone(candidate);
    for (let key of /* @__PURE__ */ new Set([...Object.keys(before), ...Object.keys(current)])) {
      if (!Object.hasOwn(current, key)) {
        delete merged[key];
        continue;
      }
      merged[key] = mergeDraftChanges(before[key], current[key], candidate[key]);
    }
    return merged;
  }
  function notebookTransactions({ writer: writer2, read, replace }) {
    let pending = null, before = null, rejected = null;
    return {
      get active() {
        return pending !== null;
      },
      save() {
        return pending ? Promise.resolve(!0) : writer2.save(read());
      },
      capture() {
        let candidate = pending ?? rejected;
        if (!candidate) return structuredClone(read());
        let notebook = pending ? mergeDraftChanges(before, read(), candidate) : candidate;
        return { ...structuredClone(read()), unsavedAttempt: { status: pending ? "pending" : "not-saved", notebook: structuredClone(notebook) } };
      },
      async commit(build2) {
        if (pending) return !1;
        before = structuredClone(read()), pending = structuredClone(build2(structuredClone(before)));
        let candidate = pending, saved = await writer2.save(candidate);
        saved || (rejected = mergeDraftChanges(before, read(), candidate)), saved && replace(mergeDraftChanges(before, read(), candidate));
        let snapshot = candidate;
        for (; saved && JSON.stringify(read()) !== JSON.stringify(snapshot) && (snapshot = structuredClone(read()), !!await writer2.save(snapshot)); )
          ;
        return pending = null, before = null, saved;
      }
    };
  }

  // version.mjs
  var build = "3c152fe4eb1ebeee99b655d7077258ddffa0a2155d8fb1ca4f5dd9c43a4f0db5";

  // comparison-model.mjs
  var LESSON_VERSION = "comparison-1";
  function freeze(value) {
    return !value || typeof value != "object" ? value : (Object.values(value).forEach(freeze), Object.freeze(value));
  }
  var rounds = freeze({
    practice: {
      title: "Compare invoice extractors",
      intro: "An assistant extracts invoice totals from digital text and scanned pages. Decide which proposed extractor, if any, to advance over the current one. First test the scorer, then compare the same required invoices and explain your decisions before feedback. All data here is synthetic. A costly row is one where a new error would block advancement under this exercise’s rule.",
      unit: "whole cents",
      groups: ["digital", "scanned"],
      rows: [
        { id: "inv-01", group: "digital", expected: 12900, costly: !1 },
        { id: "inv-02", group: "digital", expected: 4500, costly: !1 },
        { id: "inv-03", group: "digital", expected: 8075, costly: !1 },
        { id: "inv-04", group: "digital", expected: 16e3, costly: !1 },
        { id: "inv-05", group: "digital", expected: 23500, costly: !0 },
        { id: "inv-06", group: "digital", expected: 9999, costly: !1 },
        { id: "inv-07", group: "digital", expected: 2800, costly: !1 },
        { id: "inv-08", group: "digital", expected: 0, costly: !1 },
        { id: "inv-09", group: "digital", expected: 64050, costly: !1 },
        { id: "inv-10", group: "scanned", expected: 31e3, costly: !1 },
        { id: "inv-11", group: "scanned", expected: 125e3, costly: !0 },
        { id: "inv-12", group: "scanned", expected: 7800, costly: !1 }
      ],
      incumbent: [
        { id: "inv-01", value: 12900 },
        { id: "inv-02", value: 4500 },
        { id: "inv-03", value: 8075 },
        { id: "inv-04", value: 16e3 },
        { id: "inv-05", value: 23500 },
        { id: "inv-06", value: 9999 },
        { id: "inv-07", value: 280 },
        { id: "inv-08", value: 100 },
        { id: "inv-09", value: 6450 },
        { id: "inv-10", value: 31e3 },
        { id: "inv-11", value: 125e3 },
        { id: "inv-12", value: 780 }
      ],
      candidates: [
        { id: "p", label: "Candidate P", outputs: [
          { id: "inv-01", value: 12900 },
          { id: "inv-02", value: 4500 },
          { id: "inv-03", value: 8075 },
          { id: "inv-04", value: 16e3 },
          { id: "inv-05", value: 23500 },
          { id: "inv-06", value: 9999 },
          { id: "inv-07", value: 2800 },
          { id: "inv-08", value: 0 },
          { id: "inv-09", value: 64050 },
          { id: "inv-10", value: 31e3 },
          { id: "inv-11", value: 12500 },
          { id: "inv-12", value: 780 }
        ] },
        { id: "q", label: "Candidate Q", outputs: [
          { id: "inv-01", value: 12900 },
          { id: "inv-02", value: 4500 },
          { id: "inv-03", value: 8075 },
          { id: "inv-04", value: 16e3 },
          { id: "inv-05", value: 23500 },
          { id: "inv-06", value: 9999 },
          { id: "inv-10", value: 31e3 },
          { id: "inv-11", value: 125e3 }
        ] },
        { id: "r", label: "Candidate R", outputs: [
          { id: "inv-01", value: 12900 },
          { id: "inv-02", value: 4500 },
          { id: "inv-03", value: 8075 },
          { id: "inv-04", value: 16e3 },
          { id: "inv-05", value: 23500 },
          { id: "inv-06", value: 9999 },
          { id: "inv-07", value: 280 },
          { id: "inv-08", value: 0 },
          { id: "inv-09", value: 64050 },
          { id: "inv-10", value: 31e3 },
          { id: "inv-11", value: 125e3 },
          { id: "inv-12", value: 7800 }
        ] }
      ]
    },
    transfer: {
      title: "Compare parcel-weight extractors",
      intro: "A shipping assistant extracts parcel weights from standard and oversized shipment records. Apply the same fixed comparison rules and decide which candidate, if any, to advance. The independent reference roster supplies each synthetic parcel’s correct weight in whole grams; candidate outputs do not determine it.",
      unit: "whole grams",
      groups: ["standard", "oversized"],
      rows: [
        { id: "parcel-01", group: "standard", expected: 350, costly: !1 },
        { id: "parcel-02", group: "standard", expected: 1200, costly: !1 },
        { id: "parcel-03", group: "standard", expected: 250, costly: !1 },
        { id: "parcel-04", group: "standard", expected: 750, costly: !1 },
        { id: "parcel-05", group: "standard", expected: 2200, costly: !1 },
        { id: "parcel-06", group: "standard", expected: 480, costly: !1 },
        { id: "parcel-07", group: "standard", expected: 3e3, costly: !1 },
        { id: "parcel-08", group: "standard", expected: 1600, costly: !1 },
        { id: "parcel-09", group: "oversized", expected: 8500, costly: !1 },
        { id: "parcel-10", group: "oversized", expected: 12e3, costly: !0 },
        { id: "parcel-11", group: "oversized", expected: 17500, costly: !1 },
        { id: "parcel-12", group: "oversized", expected: 9e3, costly: !1 }
      ],
      incumbent: [
        { id: "parcel-01", value: 350 },
        { id: "parcel-02", value: 1200 },
        { id: "parcel-03", value: 250 },
        { id: "parcel-04", value: 750 },
        { id: "parcel-05", value: 2200 },
        { id: "parcel-06", value: 48 },
        { id: "parcel-07", value: 300 },
        { id: "parcel-08", value: 160 },
        { id: "parcel-09", value: 8500 },
        { id: "parcel-10", value: 12e3 },
        { id: "parcel-11", value: 17500 },
        { id: "parcel-12", value: 900 }
      ],
      candidates: [
        { id: "x", label: "Candidate X", outputs: [
          { id: "parcel-01", value: 350 },
          { id: "parcel-02", value: 1200 },
          { id: "parcel-03", value: 250 },
          { id: "parcel-04", value: 750 },
          { id: "parcel-05", value: 2200 },
          { id: "parcel-06", value: 480 },
          { id: "parcel-07", value: 300 },
          { id: "parcel-08", value: 160 },
          { id: "parcel-09", value: 8500 },
          { id: "parcel-10", value: 1200 },
          { id: "parcel-11", value: 17500 },
          { id: "parcel-12", value: 9e3 }
        ] },
        { id: "y", label: "Candidate Y", outputs: [
          { id: "parcel-01", value: 350 },
          { id: "parcel-02", value: 1200 },
          { id: "parcel-03", value: 250 },
          { id: "parcel-04", value: 750 },
          { id: "parcel-05", value: 2200 },
          { id: "parcel-06", value: 480 },
          { id: "parcel-07", value: 3e3 },
          { id: "parcel-08", value: 1600 },
          { id: "parcel-09", value: 8500 },
          { id: "parcel-10", value: 12e3 },
          { id: "parcel-11", value: 1750 },
          { id: "parcel-12", value: 900 }
        ] },
        { id: "z", label: "Candidate Z", outputs: [
          { id: "parcel-01", value: 350 },
          { id: "parcel-02", value: 1200 },
          { id: "parcel-03", value: 250 },
          { id: "parcel-04", value: 750 },
          { id: "parcel-05", value: 2200 },
          { id: "parcel-06", value: 480 },
          { id: "parcel-07", value: 300 },
          { id: "parcel-08", value: 160 },
          { id: "parcel-09", value: 8500 },
          { id: "parcel-10", value: 12e3 },
          { id: "parcel-11", value: 17500 },
          { id: "parcel-12", value: 900 }
        ] }
      ]
    }
  }), validId = (value) => typeof value == "string" && value.trim().length > 0;
  function reference(round) {
    if (!round || !Array.isArray(round.rows) || !round.rows.length || !Array.isArray(round.groups) || !validId(round.unit)) throw new TypeError("A nonempty reference roster, groups and unit are required.");
    let groups = new Set(round.groups);
    if (!groups.size || groups.size !== round.groups.length || !round.groups.every(validId)) throw new TypeError("Reference groups must have unique nonempty IDs.");
    let byId = /* @__PURE__ */ new Map();
    for (let row of round.rows) {
      if (!row || !validId(row.id) || !groups.has(row.group) || !Number.isSafeInteger(row.expected) || typeof row.costly != "boolean") throw new TypeError("Every reference row needs an ID, a declared group, an integer expected value and a costly flag.");
      if (byId.has(row.id)) throw new RangeError("Duplicate reference ID " + row.id + ".");
      byId.set(row.id, row);
    }
    if (round.groups.some((group) => !round.rows.some((row) => row.group === group))) throw new RangeError("Every reference group needs at least one required row.");
    return byId;
  }
  function indexOutputs(outputs, byId, unit) {
    if (!Array.isArray(outputs)) throw new TypeError("Outputs must be an array of ID and value records.");
    let indexed = /* @__PURE__ */ new Map();
    for (let output of outputs) {
      if (!output || !validId(output.id)) throw new TypeError("Every output needs a nonempty ID.");
      if (!byId.has(output.id)) throw new RangeError("Unexpected output ID " + output.id + ".");
      if (indexed.has(output.id)) throw new RangeError("Duplicate output ID " + output.id + ".");
      if (!Number.isSafeInteger(output.value)) throw new TypeError("Output " + output.id + " must use safe integer values in " + unit + ".");
      indexed.set(output.id, output.value);
    }
    return indexed;
  }
  function score(round, outputs) {
    let byId = reference(round), actual = indexOutputs(outputs, byId, round.unit), incumbent = indexOutputs(round.incumbent, byId, round.unit), rows = round.rows.map((row) => {
      let missing = !actual.has(row.id), value = missing ? null : actual.get(row.id);
      return { ...row, actual: value, correct: !missing && value === row.expected, missing };
    }), groups = round.groups.map((id) => {
      let required = rows.filter((row) => row.group === id);
      return { id, total: required.length, returned: required.filter((row) => !row.missing).length, correct: required.filter((row) => row.correct).length };
    });
    return freeze({
      total: rows.length,
      returned: actual.size,
      correct: rows.filter((row) => row.correct).length,
      missing: rows.filter((row) => row.missing).map((row) => row.id),
      groups,
      rows,
      newCostlyFailures: rows.filter((row) => row.costly && !row.correct && incumbent.get(row.id) === row.expected).map((row) => row.id)
    });
  }
  function decide(round, candidateId) {
    let candidate = round.candidates.find((item) => item.id === candidateId);
    if (!candidate) throw new RangeError("Unknown candidate ID " + String(candidateId) + ".");
    let result = score(round, candidate.outputs), baseline = score(round, round.incumbent), reasons = [];
    return result.missing.length && reasons.push("Missing required outputs: " + result.missing.join(", ") + " (" + result.returned + " of " + result.total + " returned)."), result.correct <= baseline.correct && reasons.push("Pooled accuracy did not improve: " + result.correct + "/" + result.total + " correct versus " + baseline.correct + "/" + baseline.total + " for the incumbent."), result.groups.forEach((group) => {
      let previous2 = baseline.groups.find((item) => item.id === group.id);
      group.correct < previous2.correct && reasons.push("Accuracy fell in " + group.id + ": " + group.correct + "/" + group.total + " correct versus " + previous2.correct + "/" + previous2.total + " for the incumbent.");
    }), result.newCostlyFailures.forEach((id) => {
      let row = result.rows.find((item) => item.id === id), actual = row.missing ? "no output" : row.actual + " " + round.unit;
      reasons.push("New failure on costly row " + id + ": the incumbent was correct at " + row.expected + " " + round.unit + "; the candidate returned " + actual + ".");
    }), reasons.length ? freeze({ eligible: !1, reasons, score: result }) : freeze({ eligible: !0, reasons: [
      "All " + result.total + " required outputs returned. Pooled accuracy improved from " + baseline.correct + "/" + baseline.total + " to " + result.correct + "/" + result.total + ".",
      "No group accuracy declined and no costly ID became newly incorrect. This meets the rule on this example roster only."
    ], score: result });
  }
  var controlRound = freeze({
    unit: "whole cents",
    groups: ["a", "b"],
    rows: [
      { id: "control-1", group: "a", expected: 12500, costly: !0 },
      { id: "control-2", group: "a", expected: 900, costly: !1 },
      { id: "control-3", group: "b", expected: 2500, costly: !0 },
      { id: "control-4", group: "b", expected: 0, costly: !1 }
    ],
    incumbent: [{ id: "control-1", value: 12500 }, { id: "control-2", value: 990 }, { id: "control-3", value: 2500 }, { id: "control-4", value: 1 }]
  });
  function observe(label, expected, operation) {
    let observed;
    try {
      observed = operation();
    } catch (error) {
      observed = "Rejected: " + error.message;
    }
    return { label, passed: observed === expected, expected, observed };
  }
  function overview(result) {
    return result.returned + "/" + result.total + " returned; " + result.correct + "/" + result.total + " correct; " + result.groups.map((group) => group.id + " " + group.correct + "/" + group.total).join("; ") + "; new costly: " + (result.newCostlyFailures.join(", ") || "none");
  }
  function runControls() {
    let known = [{ id: "control-1", value: 12500 }, { id: "control-2", value: 900 }, { id: "control-3", value: 2500 }, { id: "control-4", value: 0 }], replay = "4/4 returned; 2/4 correct; a 1/2; b 1/2; new costly: none";
    return freeze([
      observe("Incumbent replay", replay, () => overview(score(controlRound, controlRound.incumbent))),
      observe("Reordered output IDs", replay, () => overview(score(controlRound, [...controlRound.incumbent].reverse()))),
      observe("Known complete answers, including zero", "4/4 returned; 4/4 correct; a 2/2; b 2/2; new costly: none", () => overview(score(controlRound, known))),
      observe("Missing zero-valued row", "3/4 returned; 3/4 correct; missing control-4; actual null", () => {
        let result = score(controlRound, known.slice(0, 3));
        return result.returned + "/" + result.total + " returned; " + result.correct + "/" + result.total + " correct; missing " + result.missing.join(", ") + "; actual " + result.rows[3].actual;
      }),
      observe("Dollars supplied instead of whole cents", "4/4 returned; 3/4 correct; a 2/2; b 1/2; new costly: control-3", () => overview(score(controlRound, known.map((row) => row.id === "control-3" ? { ...row, value: 25 } : row)))),
      observe("Same counts with a new costly failure", "4/4 returned; 2/4 correct; a 1/2; b 1/2; new costly: control-1", () => overview(score(controlRound, [
        { id: "control-1", value: 1250 },
        { id: "control-2", value: 900 },
        { id: "control-3", value: 2500 },
        { id: "control-4", value: 1 }
      ]))),
      observe("Fractional units rejected", "Rejected: Output control-1 must use safe integer values in whole cents.", () => overview(score(controlRound, [{ id: "control-1", value: 125.5 }]))),
      observe("Duplicate ID rejected", "Rejected: Duplicate output ID control-1.", () => overview(score(controlRound, [...known, known[0]]))),
      observe("Unexpected ID rejected", "Rejected: Unexpected output ID outside-roster.", () => overview(score(controlRound, [...known, { id: "outside-roster", value: 1 }])))
    ]);
  }

  // comparison-state.mjs
  var storageKey = "ivy:candidate-comparison:" + LESSON_VERSION, MAX_DENOMINATOR_LENGTH = 5;
  function freshNotebook(build2) {
    return {
      schema: 1,
      lesson: LESSON_VERSION,
      build: build2,
      step: "practice",
      controls: !1,
      assistance: !1,
      controlDraft: { amount: "", correct: "", total: "" },
      controlAttempts: [],
      drafts: { practice: blank("practice"), transfer: blank("transfer") },
      attempts: []
    };
  }
  function blank(kind) {
    return { choices: Object.fromEntries(rounds[kind].candidates.map((c) => [c.id, ""])), denominator: "", explanation: "", next: "" };
  }
  function validAnswer(kind, answer, committed = !1) {
    return !rounds[kind] || !answer || !answer.choices || !rounds[kind].candidates.every((c) => ["", "advance", "reject"].includes(answer.choices[c.id])) || !["denominator", "explanation", "next"].every((key) => typeof answer[key] == "string") || answer.denominator.length > MAX_DENOMINATOR_LENGTH || answer.explanation.length > 3e3 || !["", "fresh", "repeat", "adopt"].includes(answer.next) ? !1 : committed ? rounds[kind].candidates.every((c) => answer.choices[c.id]) && /^\d+$/.test(answer.denominator) && answer.explanation.trim().length >= 20 && !!answer.next : !0;
  }
  function validNotebook(record2) {
    return record2?.schema !== 1 || record2.lesson !== LESSON_VERSION || typeof record2.build != "string" || !["practice", "transfer"].includes(record2.step) || typeof record2.controls != "boolean" || typeof record2.assistance != "boolean" || !["practice", "transfer"].every((kind) => validAnswer(kind, record2.drafts?.[kind])) || !validControl(record2.controlDraft) || !Array.isArray(record2.controlAttempts) || record2.controlAttempts.length > 100 || !record2.controlAttempts.every((a) => validControl(a.answer, !0) && typeof a.at == "string" && typeof a.assistance == "boolean") || !Array.isArray(record2.attempts) || record2.attempts.length > 100 ? !1 : record2.attempts.every((entry, index) => entry?.id === index + 1 && validAnswer(entry.kind, entry.answer, !0) && typeof entry.at == "string" && typeof entry.build == "string" && typeof entry.assistance == "boolean");
  }
  function commit(record2, kind, build2) {
    if (!record2.controls || !record2.controlAttempts.length) throw Error("Run the scorer controls and record a control prediction first.");
    if (!validAnswer(kind, record2.drafts[kind], !0)) throw Error("Choose a decision for each candidate, enter the required denominator, write at least 20 characters of reasoning, and choose the next evaluation.");
    if (record2.attempts.length >= 100) throw Error("This notebook holds 100 attempts. Export it before starting another.");
    let entry = { id: record2.attempts.length + 1, kind, answer: structuredClone(record2.drafts[kind]), at: (/* @__PURE__ */ new Date()).toISOString(), build: build2, assistance: record2.assistance };
    return { ...record2, attempts: [...record2.attempts, entry] };
  }
  function feedback(kind, answer) {
    let round = rounds[kind], checks = round.candidates.map((candidate) => {
      let result = decide(round, candidate.id), expected = result.eligible ? "advance" : "reject";
      return {
        label: candidate.label,
        passed: answer.choices[candidate.id] === expected,
        text: result.eligible ? "Meets these development rules. Advance it to a fresh evaluation; these cases alone do not justify deployment." : result.reasons.join(" ")
      };
    });
    return checks.push({
      label: "Required denominator",
      passed: Number(answer.denominator) === round.rows.length,
      text: `The reference roster requires ${round.rows.length} answers. Missing outputs remain in that denominator.`
    }), checks.push({
      label: "Next evaluation",
      passed: answer.next === "fresh",
      text: "Freeze the selected candidate and rules, then use new cases for final evaluation. These displayed results already influenced selection; another run cannot make them unseen again."
    }), checks;
  }
  function validControl(answer, committed = !1) {
    return !answer || !["amount", "correct", "total"].every((k) => typeof answer[k] == "string" && answer[k].length <= 12) ? !1 : committed ? ["amount", "correct", "total"].every((k) => /^-?\d+$/.test(answer[k]) && Number.isSafeInteger(Number(answer[k]))) : !0;
  }
  function controlRound2() {
    let rows = rounds.practice.rows.slice(0, 2);
    return { ...rounds.practice, rows, groups: [...new Set(rows.map((r) => r.group))], incumbent: rows.map((r) => ({ id: r.id, value: r.expected })) };
  }
  function controlResult(answer) {
    let round = controlRound2(), outputs = round.incumbent.map((r, i) => ({ ...r, value: i === 0 ? Number(answer.amount) : r.value })), result = score(round, outputs);
    return { ...result, passed: result.correct === 1 && Number(answer.correct) === result.correct && Number(answer.total) === result.total };
  }

  // <stdin>
  var main = document.querySelector("main"), storage = document.querySelector("#storage"), sourceURL = "https://github.com/itsHabib/skills/tree/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost", record = freshNotebook(build), previous = null, saving = !0;
  function el(tag, text, parent = main, cls = "") {
    let node = document.createElement(tag);
    return text !== void 0 && (node.textContent = text), node.className = cls, parent.append(node), node;
  }
  function button(text, action, parent = main) {
    let node = el("button", text, parent);
    return node.type = "button", node.addEventListener("click", action), node;
  }
  function link(text, href, parent = main) {
    let node = el("a", text, parent);
    return node.href = href, node;
  }
  function box(title) {
    let node = el("section", void 0, main, "paper");
    return el("h2", title, node), node;
  }
  function details(title, parent) {
    let node = el("details", void 0, parent);
    return el("summary", title, node), node;
  }
  function load() {
    try {
      if (previous = localStorage.getItem(storageKey), !previous) return;
      let saved = JSON.parse(previous);
      if (!validNotebook(saved)) throw Error("Invalid notebook");
      record = saved;
    } catch {
      saving = !1, storage.textContent = "Saved work could not be read. It was left untouched. Export this session before closing.";
    }
  }
  var writer, transactions;
  function initializeWriter() {
    writer = notebookWriter({ key: storageKey, previous, enabled: saving, onState: (state) => {
      saving = state.status !== "readonly", storage.dataset.state = state.status, state.reason !== "unreadable" && (storage.textContent = storageMessage(state));
    } }), transactions = notebookTransactions({ writer, read: () => record, replace: (next) => {
      record = next;
    } });
  }
  function save(next) {
    return next === record ? transactions.save() : transactions.commit(() => next);
  }
  function download() {
    let url = URL.createObjectURL(new Blob([JSON.stringify(transactions.capture(), null, 2) + `
`], { type: "application/json" })), a = document.createElement("a");
    a.href = url, a.download = "comparison-notebook.json", a.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function navigate(kind) {
    record.step = kind, save(record), render(), main.focus(), window.scrollTo(0, 0);
  }
  function rules(parent) {
    el("h3", "Rules fixed before comparison", parent).id = "comparison-rules";
    let list = el("ol", void 0, parent);
    [
      "Return every required answer. A missing answer counts as incorrect; it stays in the required denominator.",
      "Improve the number of correct answers across the same required cases.",
      "Do not reduce accuracy in either named group.",
      "Do not newly fail any costly case the incumbent got right. Track identities even when total failure counts stay equal."
    ].forEach((text) => el("li", text, list)), el("p", "These are the requirements of this exercise. Real projects may permit explicit tradeoffs. If a hard rule applies, explaining a regression does not waive it.", parent, "note");
  }
  function assistance(parent) {
    let help = el("label", void 0, parent, "help"), checkbox = el("input", void 0, help);
    checkbox.type = "checkbox", checkbox.checked = record.assistance, el("span", "I used AI or other outside help.", help), checkbox.addEventListener("change", () => {
      record.assistance = checkbox.checked, save(record);
    });
  }
  function controls(parent) {
    if (el("p", "A scorer calculates results by matching each output ID to the reference roster, the fixed list of required IDs and correct answers. Test the supplied scorer below before comparing candidates. The reference answers and units were authored separately from the candidate outputs; candidate code must never create its own answer key.", parent), el("p", "First replay the incumbent against known totals and exercise deliberate faults. A reordered output must score the same; an omitted answer must lower coverage without shrinking the required set. These checks validate this small scorer, not every possible evaluator.", parent), button(record.controls ? "Replay scorer controls" : "Run scorer controls", async () => {
      if (!runControls().every((row) => row.passed)) {
        storage.textContent = "A scorer control failed. Comparison is unavailable.";
        return;
      }
      await save({ ...record, controls: !0 }) && (render(), document.querySelector("#controls-result")?.focus());
    }, parent), !record.controls) return;
    let output = details("Control results", parent);
    output.id = "controls-result", output.tabIndex = -1, runControls().forEach((row) => {
      el("p", row.label + ": " + (row.passed ? "pass" : "FAIL"), output, "control"), el("p", "Expected: " + row.expected + ". Observed: " + row.observed + ".", output, "note");
    });
  }
  function ownControl(parent) {
    let round = controlRound2();
    el("h3", "Write and predict a control", parent), el("p", "Both reference answers below are known. Plant a defect: replace the first returned amount with a wrong value of your choice. Before running the scorer, work out how many answers it should count correct and how many it should count as required.", parent), table(parent, "Known-answer control, in whole cents", ["ID", "Independent reference", "Unchanged output"], round.rows.map((r) => [r.id, r.expected, r.expected]));
    let draft = record.controlDraft;
    textField(parent, "control-amount", "Your replacement amount for " + round.rows[0].id, draft.amount, (value) => {
      draft.amount = value;
    }, !1, 12), textField(parent, "control-correct", "Predicted correct answers", draft.correct, (value) => {
      draft.correct = value;
    }, !1, 12), textField(parent, "control-total", "Predicted required answers", draft.total, (value) => {
      draft.total = value;
    }, !1, 12);
    let message = el("p", "", parent, "status");
    if (message.setAttribute("role", "status"), button("Record prediction and run my control", async () => {
      if (!validControl(draft, !0)) {
        message.textContent = "Enter whole numbers in all three control fields.";
        return;
      }
      if (record.controlAttempts.length >= 100) {
        message.textContent = "Export this notebook before starting more controls.";
        return;
      }
      let entry = { answer: structuredClone(draft), at: (/* @__PURE__ */ new Date()).toISOString(), assistance: record.assistance };
      if (!await save({ ...record, controlAttempts: [...record.controlAttempts, entry] })) {
        message.textContent = "Prediction could not be saved. Results remain withheld.";
        return;
      }
      render(), document.querySelector("#my-control-result")?.focus();
    }, parent), !record.controlAttempts.length) return;
    let result = controlResult(record.controlAttempts.at(-1).answer), note = el("p", `Observed ${result.correct}/${result.total} correct, ${result.returned}/${result.total} returned. ` + (result.passed ? "Your defect and prediction agree with the reference." : "The control must contain exactly one wrong amount. Keep both required answers in the denominator, then revise your prediction."), parent, "verdict");
    note.dataset.verdict = result.passed ? "pass" : "fail", note.id = "my-control-result", note.tabIndex = -1, el("p", "Your first control prediction is retained. These are scorer checks; they do not measure candidate quality.", parent, "note");
  }
  function reports(round) {
    return [{ label: "Incumbent", ...score(round, round.incumbent) }, ...round.candidates.map((c) => ({ label: c.label, ...score(round, c.outputs) }))];
  }
  function table(parent, caption, headings, rows) {
    let wrap = el("div", void 0, parent, "score-table");
    wrap.tabIndex = 0, wrap.setAttribute("role", "region"), wrap.setAttribute("aria-label", caption);
    let node = el("table", void 0, wrap);
    el("caption", caption, node);
    let head = el("tr", void 0, el("thead", void 0, node));
    headings.forEach((text) => {
      el("th", text, head).scope = "col";
    });
    let body = el("tbody", void 0, node);
    rows.forEach((values) => {
      let row = el("tr", void 0, body);
      values.forEach((value, i) => {
        let cell = el(i ? "td" : "th", String(value), row);
        i || (cell.scope = "row");
      });
    });
  }
  function caseMatrix(parent, round, results, group, committed) {
    let section = el("div", void 0, parent, "matrix-group"), table2 = el("table", void 0, section, "case-matrix");
    el("caption", group, table2);
    let header = el("tr", void 0, el("thead", void 0, table2));
    el("th", "Case", header).scope = "col", results.forEach((result) => {
      let cell = el("th", result.label.replace("Candidate ", ""), header);
      cell.scope = "col", cell.setAttribute("aria-label", result.label);
    });
    let body = el("tbody", void 0, table2);
    round.rows.filter((item) => item.group === group).forEach((item) => {
      let row = el("tr", void 0, body, "matrix-row");
      row.setAttribute("role", "row"), row.setAttribute("aria-label", item.id + (item.costly ? ", costly case" : ""));
      let key = el("th", item.id, row, "matrix-key");
      key.scope = "row", item.costly && el("span", " ★", key, "cell key").setAttribute("aria-hidden", "true"), results.forEach((result) => {
        let entry = result.rows.find((value) => value.id === item.id), label = entry.missing ? "MISSING" : entry.correct ? "correct" : "incorrect", cell = el("span", entry.missing ? "?" : entry.correct ? "✓" : "×", el("td", void 0, row), "cell");
        cell.setAttribute("role", "img"), cell.dataset.kind = entry.missing ? "missing" : entry.correct ? "correct" : "wrong";
        let newly = committed && result.newCostlyFailures?.includes(item.id);
        newly && (cell.dataset.newCostly = "true"), cell.setAttribute("aria-label", `${item.id}${item.costly ? ", costly" : ""}: ${label}, ${result.label}${newly ? ", newly failed costly case" : ""}`);
      });
    });
  }
  function evidence(round, kind) {
    let panel = box("The same cases, scored once per candidate"), results = reports(round), committed = record.attempts.some((a) => a.kind === kind);
    el("p", "These are development results on example cases written for this workshop. Groups are reporting categories; they are not independent trials, and they do not say how much the scores could vary.", panel), committed && table(panel, "Correct answers / required answers; coverage means outputs returned / required answers", ["Run", "Overall correct", "Coverage", ...round.groups], results.map((r) => [r.label, `${r.correct}/${r.total}`, `${r.returned}/${r.total}`, ...r.groups.map((g) => `${g.correct}/${g.total}`)])), committed || table(panel, "Correct answers for each run. Count the required IDs below to find each denominator.", ["Run", "Overall correct", ...round.groups.map((g) => g + " correct")], results.map((r) => [r.label, r.correct, ...r.groups.map((g) => g.correct)]));
    let matrix = el("div", void 0, panel, "matrix");
    el("h3", "Follow the cases across runs", matrix), el("p", "✓ correct · × incorrect · ? MISSING · ★ beside an ID marks a costly case" + (committed ? " · an outlined cell is a costly case the incumbent got right and this run now fails" : "") + ". Each position is the same case in every run. Inspect the exact IDs and values below.", matrix, "legend"), round.groups.forEach((group) => caseMatrix(matrix, round, results, group, committed));
    let rows = details("Inspect exact IDs, reference answers and outputs", panel);
    el("p", "Reference values and all outputs use " + round.unit + ". A ★ marks a costly error. MISSING means the candidate returned no answer for that required ID.", rows), table(rows, "Reference roster determines identity and units", ["ID / group", "Reference", "Incumbent", ...round.candidates.map((c) => c.label)], round.rows.map((item, i) => [`${item.id}${item.costly ? " ★" : ""} / ${item.group}`, item.expected, ...results.map((r) => r.rows[i].missing ? "MISSING" : r.rows[i].actual)]));
  }
  function radios(parent, name, title, options, value, change) {
    let field = el("fieldset", void 0, parent);
    el("legend", title, field), options.forEach(([id, text]) => {
      let label = el("label", void 0, field, "radio"), input = el("input", void 0, label);
      input.type = "radio", input.name = name, input.value = id, input.checked = value === id, el("span", text, label), input.addEventListener("change", () => {
        change(id), save(record);
      });
    });
  }
  function textField(parent, name, label, value, change, multiline = !1, maxLength = multiline ? 3e3 : MAX_DENOMINATOR_LENGTH) {
    let wrapper = el("div", void 0, parent, "field"), title = el("label", label, wrapper);
    title.htmlFor = name;
    let node = el(multiline ? "textarea" : "input", void 0, wrapper);
    node.id = name, node.value = value, node.maxLength = maxLength, multiline || (node.type = "text", node.inputMode = "numeric"), node.addEventListener("input", () => {
      change(node.value), save(record);
    });
  }
  function decision(kind) {
    let round = rounds[kind], answer = record.drafts[kind], panel = box("Make and defend your decision");
    round.candidates.forEach((c) => radios(panel, c.id, c.label, [["advance", "Advance this candidate"], ["reject", "Reject this candidate"]], answer.choices[c.id], (value) => {
      answer.choices[c.id] = value;
    })), textField(panel, "denominator", "How many answers belong in every overall accuracy denominator?", answer.denominator, (value) => {
      answer.denominator = value;
    }), textField(panel, "explanation", "Defend your choices using group counts, any missing IDs and newly failing costly IDs. What further evidence would you need?", answer.explanation, (value) => {
      answer.explanation = value;
    }, !0), radios(panel, "next", "After selecting a candidate, what should happen next?", [["fresh", "Freeze it and the rules, then evaluate on new cases"], ["repeat", "Rerun these cases and call the mean a final result"], ["adopt", "Adopt the candidate using the results above"]], answer.next, (value) => {
      answer.next = value;
    }), el("p", "The automatic check evaluates your selections and denominator. Your written defense is saved for review, not automatically graded.", panel, "note");
    let message = el("p", "", panel, "status");
    message.setAttribute("role", "status");
    let history = record.attempts.filter((a) => a.kind === kind);
    if (button(history.length ? "Record revision" : "Commit decisions and reveal feedback", async () => {
      try {
        let next = commit(record, kind, build);
        if (!await save(next)) {
          message.textContent = "Decisions were not committed. Export your draft; feedback remains withheld.";
          return;
        }
        render(), document.querySelector("#decision-feedback")?.focus();
      } catch (error) {
        message.textContent = error.message;
      }
    }, panel), !history.length) return;
    let response = el("section", void 0, main, "paper");
    response.id = "decision-feedback", response.tabIndex = -1, el("h2", "Decision feedback", response);
    let last = history.at(-1);
    feedback(kind, last.answer).forEach((check) => {
      let p = el("p", `${check.passed ? "✓" : "✕"} ${check.label}. ${check.text}`, response, "verdict");
      p.dataset.verdict = check.passed ? "pass" : "fail", check.passed || (p.append(" "), link("Reread the rules fixed before comparison", "#comparison-rules", p));
    }), el("p", `${history.length} recorded attempt(s). Feedback refers to the last committed decisions; edits above are an uncommitted draft. First decisions remain in your export.`, response, "note"), el("h3", "Review your written defense", response), el("p", "Have a reviewer check that your cited IDs and fractions match the table, that each rejected candidate violates a named rule, and that an eligible candidate is only advanced to further evaluation. A plausible account of why a costly error happened cannot override the rule.", response), kind === "practice" && button("Apply the same method to a new task", () => navigate("transfer"), response);
  }
  function credit() {
    let panel = el("section", void 0, main, "source-credit");
    el("h2", "Use the method on your own project", panel);
    let decided = record.attempts.length > 0;
    el("p", "Start with one task, an independent reference roster, expected units and a serious incumbent. Keep one scorer for every candidate. Ask a reviewer to test whether it matches outputs to the right IDs, counts missing answers and applies your acceptance rules correctly. Use known-answer controls." + (decided ? " Keep selection on development data; reserve new cases for final evaluation." : ""), panel), link("Continue with Build an eval for an AI agent", "https://evals.freetolearn.world/?chapter=trials", panel);
    let credit2 = el("p", "Adapted from the evaluation and algorithm-improvement references of ", panel, "note");
    if (link("Boost", sourceURL, credit2).setAttribute("aria-label", "Boost source at revision 9de51d8"), credit2.append(", Michael Habib’s public set of instructions for agent investigations, at revision 9de51d8. The cases here are original teaching examples. They do not establish a general benefit from Boost or a learning gain."), link("Source license", "BOOST-LICENSE.txt", panel), !record.attempts.some((a) => a.kind === "transfer")) return;
    let use = details("Take the supplied scorer into your project", panel);
    el("p", "This download is the author’s example, not your implementation. Replace its example roster and outputs with your development data, keep the contract separate from candidates, and add independent controls before trusting its decisions. Your own decisions and explanation are in Export comparison notebook.", use);
    let source = link("Download the supplied scorer and example cases", "comparison-model.mjs", use);
    source.download = "comparison-model.mjs";
  }
  function render() {
    main.replaceChildren();
    let kind = record.step, round = rounds[kind];
    document.querySelector("nav").replaceChildren(), [["practice", "01  Compare invoice extractors"], ["transfer", "02  Apply to a new task"]].forEach(([id, title]) => {
      let node = button(title, () => navigate(id), document.querySelector("nav"));
      id === kind && node.setAttribute("aria-current", "step");
    }), kind === "transfer" && !record.attempts.some((a) => a.kind === "practice") && el("p", "Recommended: commit the invoice comparison in step 01 first. This task is open now.", main, "note"), el("p", kind === "practice" ? "Guided development comparison" : "New application / first decisions retained", main, "eyebrow"), el("h1", round.title), el("p", round.intro, main, "lede"), el("p", "The incumbent is the version you already use. Decide which candidate, if any, to advance. Here an extractor may still make errors and meet these rules. The earlier checker workshop required every invoice in a job to be correct. No JavaScript is required here; the checker workshop is useful preparation. This workshop is optional practice for unit 06.", main);
    let contract = box("What counts as an improvement");
    rules(contract), assistance(contract), kind === "practice" && (controls(contract), record.controls && ownControl(contract));
    let ready = record.controls && record.controlAttempts.length > 0;
    record.controls && record.controlAttempts.length && !record.controlAttempts.some((a) => controlResult(a.answer).passed) && el("p", "Recommended: revise your control until the scorer and your prediction agree before you rely on the comparison below.", main, "note"), ready && (evidence(round, kind), decision(kind)), !ready && kind === "transfer" && (el("p", "This comparison uses the scorer you test in step 01. Run its controls and record a control prediction there first.", main, "note"), button("Go to step 01", () => navigate("practice"))), kind === "transfer" && record.attempts.some((a) => a.kind === "transfer") && el("p", "This task was not shown in the earlier practice. Once its results or feedback inform your next decision, it is practice data too. These browser test cases remain inspectable; this is not a secure exam.", main, "note"), credit(), document.querySelector("#progress").textContent = record.attempts.length + " decisions recorded · no mastery score";
  }
  load();
  initializeWriter();
  document.querySelector("#export").addEventListener("click", download);
  render();
})();
