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
  function storageMessage({ status: status2, reason }) {
    return status2 === "pending" ? "Saving… Keep this page open until the notebook is saved." : status2 === "saved" ? "Saved in this browser." : reason === "conflict" ? "Saving stopped. Read only: another tab changed this notebook. This tab is out of date. Your work remains in memory; export it before reloading." : reason === "unsupported" ? "Memory only: this browser cannot coordinate safe notebook saves. Export your work before closing. New results cannot be committed here." : "Saving stopped. Read only: this session could not be saved. Browser saving is unavailable. Saved work was left untouched. Your current work remains in memory. Export your work before leaving.";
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

  // runner.mjs
  async function codeHash(code) {
    let bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
    return [...new Uint8Array(bytes)].map((value) => value.toString(16).padStart(2, "0")).join("");
  }
  function runGrader(code, cases, { timeoutMs = 1500, freshPerCase = !1 } = {}) {
    return typeof code != "string" || code.length > 2e4 ? Promise.resolve({ error: "Keep the grader under 20,000 characters." }) : new Promise((resolve) => {
      let worker;
      try {
        worker = new Worker(new URL("./grader-worker.js", location.href));
      } catch (error) {
        resolve({ error: `Could not start the code runner: ${error.message}` });
        return;
      }
      let finish = (result) => {
        clearTimeout(timer), worker.terminate(), resolve(result);
      }, timer = setTimeout(() => finish({ error: "The grader exceeded 1.5 seconds. Check for an infinite loop; no attempt was graded." }), timeoutMs);
      worker.onerror = (event) => {
        event.preventDefault(), finish({ error: "The code runner stopped unexpectedly. No attempt was graded." });
      }, worker.onmessage = ({ data }) => {
        if (typeof data?.error == "string") return finish({ error: data.error.slice(0, 300) });
        if (!Array.isArray(data?.results) || data.results.length !== cases.length) return finish({ error: "The runner returned an invalid result." });
        let results2 = cases.map((item, index) => {
          let row = data.results[index], actual = ["pass", "fail", "unknown"].includes(row?.actual) ? row.actual : null;
          return { id: item.id, actual, expected: item.expected, ...actual ? {} : { error: String(row?.error ?? "Invalid return value").slice(0, 300) } };
        });
        finish({ results: results2, passed: results2.every((row) => row.actual === row.expected && !row.error) });
      }, worker.postMessage({ code, freshPerCase, runs: cases.map((item) => structuredClone(item.run)) });
    });
  }

  // checker-model.mjs
  var LESSON_VERSION = "checker-3";
  function freeze(value) {
    return Object.values(value).filter((item) => item && typeof item == "object").forEach(freeze), Object.freeze(value);
  }
  var starterCode = `function grade(run) {
  const { input, output } = run;
  const ordered = output.every((value, index) => index === 0 || output[index - 1] <= value);
  const sameLength = output.length === input.length;
  return ordered && sameLength ? 'pass' : 'fail';
}`, transferStarterCode = `function grade(run) {
  // TODO: Check run.output against run.requiredIds and run.expected.
  return 'unknown';
}`;
  function ordered(output) {
    return output.every((value, i) => i === 0 || output[i - 1] <= value);
  }
  function grade({ input, output }) {
    return input.length !== output.length || output.some((n, i) => i > 0 && output[i - 1] > n) ? "fail" : "pass";
  }
  var orderOnlySource = ordered.toString(), lengthCheckSource = grade.toString(), demo = freeze({
    input: [3, 1, 2, 2],
    outputs: [
      { id: "correct", label: "Keeps every value", output: [1, 2, 2, 3] },
      { id: "drop", label: "Drops a duplicate", output: [1, 2, 3] },
      { id: "empty", label: "Returns nothing", output: [] }
    ]
  });
  function validateArray(value) {
    if (!Array.isArray(value)) throw new Error("Enter a JSON array, such as [3, 1, 2].");
    if (value.length > 24) throw new Error("Use at most 24 numbers in each array.");
    if (value.some((number) => !Number.isInteger(number) || number < -99 || number > 99))
      throw new Error("Use only whole numbers from -99 to 99.");
    return value;
  }
  function parseArray(text) {
    if (typeof text != "string") throw new Error("Enter a JSON array, such as [3, 1, 2].");
    let value;
    try {
      value = JSON.parse(text);
    } catch {
      throw new Error("Use valid JSON: square brackets and comma-separated numbers, such as [3, 1, 2].");
    }
    return validateArray(value);
  }
  function isOrdered(values) {
    return values.every((value, index) => index === 0 || values[index - 1] <= value);
  }
  function frequencies(values) {
    let counts = /* @__PURE__ */ new Map();
    for (let value of values) counts.set(value, (counts.get(value) || 0) + 1);
    return counts;
  }
  function sortReason(ordered2, changedCounts) {
    let ordering = ordered2 ? "The output is in nondecreasing order." : "The output is not in nondecreasing order.";
    if (!changedCounts.length) return `${ordering} Every input value appears exactly as many times in the output.`;
    let changes = changedCounts.map((row) => `${row.value}: ${row.before} in the input, ${row.after} in the output`).join("; ");
    return `${ordering} The counts changed (${changes}). Sorting must preserve every occurrence.`;
  }
  function inspectSort(input, output) {
    validateArray(input), validateArray(output);
    let before = frequencies(input), after = frequencies(output), counts = [.../* @__PURE__ */ new Set([...input, ...output])].sort((a, b) => a - b).map((value) => ({ value, before: before.get(value) || 0, after: after.get(value) || 0 })), changedCounts = counts.filter((row) => row.before !== row.after), ordered2 = isOrdered(output), preserved = changedCounts.length === 0;
    return { ordered: ordered2, preserved, expected: ordered2 && preserved ? "pass" : "fail", counts, reason: sortReason(ordered2, changedCounts) };
  }
  function counterexample(input, output) {
    let inspection = inspectSort(input, output), weak = grade({ input, output }), found = weak === "pass" && inspection.expected === "fail";
    return found ? { found, weak, expected: inspection.expected, reason: `Your output passes the order-and-length checker but breaks the sorting contract. ${inspection.reason}` } : weak === "fail" ? { found, weak, expected: inspection.expected, reason: "The weak checker already rejects this output. To expose its gap, keep the output sorted and the same length as the input, but change which values occur or how often they occur." } : { found, weak, expected: inspection.expected, reason: "Both checkers accept this output: it is sorted and preserves every occurrence. Find an output that the weak checker accepts even though the sorting contract is broken." };
  }
  var sortPractice = freeze([
    { id: "practice-1", label: "Repeated values, retained", run: { input: [3, 1, 2, 2], output: [1, 2, 2, 3] }, expected: "pass", reason: "The output is sorted and both occurrences of 2 remain." },
    { id: "practice-2", label: "A repeated value disappears", run: { input: [3, 1, 2, 2], output: [1, 2, 3] }, expected: "fail", reason: "The output is sorted but one occurrence of 2 is missing." },
    { id: "practice-3", label: "A nonempty input becomes empty", run: { input: [5, 2], output: [] }, expected: "fail", reason: "An empty output has no pair out of order, but it loses both input values." },
    { id: "practice-4", label: "A value is replaced", run: { input: [4, 1, 2], output: [1, 2, 8] }, expected: "fail", reason: "The length stays the same, but 4 is replaced with 8." },
    { id: "practice-5", label: "Same length and sum", run: { input: [1, 1, 3], output: [1, 2, 2] }, expected: "fail", reason: "Both arrays have length 3 and sum 5. Their value counts differ." },
    { id: "practice-6", label: "Same length, sum, and distinct values", run: { input: [1, 1, 2, 2, 2, 3, 3], output: [1, 1, 1, 2, 3, 3, 3] }, expected: "fail", reason: "The output has the same length, sum, and distinct values, but the numbers of 1s, 2s, and 3s changed." },
    { id: "practice-7", label: "Every occurrence remains, in the wrong order", run: { input: [2, 3, 1], output: [1, 3, 2] }, expected: "fail", reason: "Every value remains, but 3 comes before 2." },
    { id: "practice-8", label: "Negative values and zero", run: { input: [-2, 0, -2, 1], output: [-2, -2, 0, 1] }, expected: "pass", reason: "Negative values and duplicates are allowed. The output is sorted and all counts match." },
    { id: "practice-9", label: "One value", run: { input: [7], output: [7] }, expected: "pass", reason: "A single unchanged value satisfies both parts of the contract." },
    { id: "practice-10", label: "An empty input stays empty", run: { input: [], output: [] }, expected: "pass", reason: "No ordering or preservation rule is broken. Empty input is valid." },
    { id: "practice-11", label: "Numeric order across digit lengths", run: { input: [10, 9, 2], output: [2, 9, 10] }, expected: "pass", reason: "2 < 9 < 10 and every value remains. An oracle that compares this output with JavaScript sort() without a numeric comparator would reject it because that sort orders values as strings." },
    { id: "practice-12", label: "String order is not numeric order", run: { input: [10, 9, 2], output: [10, 2, 9] }, expected: "fail", reason: "10 comes before 2. An oracle that uses JavaScript sort() without a numeric comparator as its expected output would accept this string order, even though it violates numeric ordering." }
  ]), freshSort = freeze([
    { id: "fresh-1", label: "Empty input", run: { input: [], output: [] }, expected: "pass", reason: "Empty input needs empty output; there are no values to lose or put out of order." },
    { id: "fresh-2", label: "Only negative values", run: { input: [-4, -9, -4, -1], output: [-9, -4, -4, -1] }, expected: "pass", reason: "The values increase and every negative value keeps its original count. An oracle that compares with JavaScript sort() without a numeric comparator can reject this valid output because that sort orders values as strings." },
    { id: "fresh-3", label: "A boundary value", run: { input: [-99], output: [-99] }, expected: "pass", reason: "The unchanged single value is valid, including at the allowed boundary." },
    { id: "fresh-4", label: "All values equal", run: { input: [6, 6, 6], output: [6, 6, 6] }, expected: "pass", reason: "Nondecreasing order allows equal neighbors. All three occurrences remain." },
    { id: "fresh-5", label: "Summary statistics agree", run: { input: [0, 0, 1, 1, 1, 2, 2], output: [0, 0, 0, 1, 2, 2, 2] }, expected: "fail", reason: "Length, sum, and distinct values agree. Two occurrences of 1 were replaced by an extra 0 and an extra 2." },
    { id: "fresh-6", label: "Counts agree, order does not", run: { input: [4, -2, 4, 1], output: [-2, 4, 1, 4] }, expected: "fail", reason: "The counts match, but 4 comes before 1." },
    { id: "fresh-7", label: "A duplicate is omitted", run: { input: [9, 9, -7, 2], output: [-7, 2, 9] }, expected: "fail", reason: "The sorted output is missing one occurrence of 9." },
    { id: "fresh-8", label: "An extra zero appears", run: { input: [-8, 5], output: [-8, 0, 5] }, expected: "fail", reason: "An extra 0 leaves the sum unchanged but violates preservation." },
    { id: "fresh-9", label: "Different digit lengths, numeric order", run: { input: [21, 3, 12], output: [3, 12, 21] }, expected: "pass", reason: "3 < 12 < 21 and all counts match. An oracle using JavaScript sort() without a numeric comparator would wrongly reject it." },
    { id: "fresh-10", label: "Different digit lengths, string order", run: { input: [21, 3, 12], output: [12, 21, 3] }, expected: "fail", reason: "21 comes before 3. The output follows string order, which JavaScript sort() uses without a comparator, but breaks numeric ordering." }
  ]), invoiceContract = "run.requiredIds lists unique invoice IDs. run.expected is the authoritative list of {id, totalCents} rows, with exactly one row for each required ID. These inputs are valid. run.output contains rows in the same shape. Return pass only when the output contains every required ID exactly once, no extra IDs, and the correct totalCents for each ID. Compare IDs exactly as supplied, including capitalization and spaces. Row order does not matter. Amounts are whole cents, and zero is valid. An empty required list requires an empty output. Return fail for every other output.", invoiceExample = freeze({
    requiredIds: ["inv-17", "inv-42"],
    expected: [{ id: "inv-17", totalCents: 1250 }, { id: "inv-42", totalCents: 800 }],
    output: [{ id: "inv-42", totalCents: 800 }, { id: "inv-17", totalCents: 1250 }]
  }), invoiceChallenge = freeze([
    { id: "invoice-1", label: "Correct, reordered rows", run: { requiredIds: ["a-17", "b-42"], expected: [{ id: "a-17", totalCents: 2300 }, { id: "b-42", totalCents: 0 }], output: [{ id: "b-42", totalCents: 0 }, { id: "a-17", totalCents: 2300 }] }, expected: "pass", reason: "Each required ID appears once with the right amount. Output order and a zero amount are both allowed." },
    { id: "invoice-2", label: "No invoices required", run: { requiredIds: [], expected: [], output: [] }, expected: "pass", reason: "An empty required list is satisfied by an empty output." },
    { id: "invoice-3", label: "Wrong amount", run: { requiredIds: ["c-6"], expected: [{ id: "c-6", totalCents: 499 }], output: [{ id: "c-6", totalCents: 500 }] }, expected: "fail", reason: "The ID matches, but the amount differs by one cent." },
    { id: "invoice-4", label: "One ID repeated, another missing", run: { requiredIds: ["d-3", "e-8"], expected: [{ id: "d-3", totalCents: 700 }, { id: "e-8", totalCents: 700 }], output: [{ id: "d-3", totalCents: 700 }, { id: "d-3", totalCents: 700 }] }, expected: "fail", reason: "Row count and grand total agree, but d-3 appears twice and e-8 is missing." },
    { id: "invoice-5", label: "An unrequested row", run: { requiredIds: ["f-9"], expected: [{ id: "f-9", totalCents: 900 }], output: [{ id: "f-9", totalCents: 900 }, { id: "extra", totalCents: 0 }] }, expected: "fail", reason: "The required row is correct, but an extra ID is forbidden even when its amount is zero." },
    { id: "invoice-6", label: "A required row is missing", run: { requiredIds: ["g-5", "h-2"], expected: [{ id: "g-5", totalCents: 610 }, { id: "h-2", totalCents: 0 }], output: [{ id: "g-5", totalCents: 610 }] }, expected: "fail", reason: "h-2 is required even though its amount is zero. Matching the grand total is insufficient." },
    { id: "invoice-7", label: "Amounts assigned to the wrong IDs", run: { requiredIds: ["i-1", "j-7"], expected: [{ id: "i-1", totalCents: 100 }, { id: "j-7", totalCents: 300 }], output: [{ id: "i-1", totalCents: 300 }, { id: "j-7", totalCents: 100 }] }, expected: "fail", reason: "The IDs and grand total match, but each invoice has the other invoice’s amount." },
    { id: "invoice-8", label: "A required zero row is duplicated", run: { requiredIds: ["k-4"], expected: [{ id: "k-4", totalCents: 0 }], output: [{ id: "k-4", totalCents: 0 }, { id: "k-4", totalCents: 0 }] }, expected: "fail", reason: "Every row has a permitted ID and the right amount, but k-4 must appear exactly once." },
    { id: "invoice-9", label: "An ID changes capitalization", run: { requiredIds: ["Bill-12"], expected: [{ id: "Bill-12", totalCents: 125 }], output: [{ id: "bill-12", totalCents: 125 }] }, expected: "fail", reason: "bill-12 is not the requested ID Bill-12. Equal amounts do not make different IDs interchangeable." },
    { id: "invoice-10", label: "An ID gains spaces", run: { requiredIds: ["bill-31"], expected: [{ id: "bill-31", totalCents: 200 }], output: [{ id: " bill-31 ", totalCents: 200 }] }, expected: "fail", reason: "Leading or trailing spaces change an ID. Trimming would hide an unrequested row and a missing required row." },
    { id: "invoice-11", label: "Distinct IDs differ only by case", run: { requiredIds: ["Bill-12", "bill-12"], expected: [{ id: "Bill-12", totalCents: 125 }, { id: "bill-12", totalCents: 0 }], output: [{ id: "bill-12", totalCents: 0 }, { id: "Bill-12", totalCents: 125 }] }, expected: "pass", reason: "Both exact IDs are required and each appears once with its own amount. Combining them into one lowercase ID would reject a correct output." }
  ]);

  // checker-state.mjs
  var storageKey = "ivy:checker-workshop:" + LESSON_VERSION;
  function freshNotebook(build2) {
    return {
      schema: 1,
      lesson: LESSON_VERSION,
      build: build2,
      step: 0,
      assistance: !1,
      hints: 0,
      prediction: null,
      counterDraft: { input: "", output: "" },
      counterexamples: [],
      drafts: { sorting: starterCode, invoices: transferStarterCode },
      attempts: []
    };
  }
  function validNotebook(value) {
    return !value || value.schema !== 1 || value.lesson !== LESSON_VERSION || typeof value.build != "string" || !Number.isInteger(value.step) || value.step < 0 || value.step > 3 || typeof value.assistance != "boolean" || !Number.isInteger(value.hints) || value.hints < 0 || value.hints > 3 || !value.counterDraft || typeof value.counterDraft.input != "string" || typeof value.counterDraft.output != "string" || !value.drafts || typeof value.drafts.sorting != "string" || typeof value.drafts.invoices != "string" || value.drafts.sorting.length > 2e4 || value.drafts.invoices.length > 2e4 || !Array.isArray(value.counterexamples) || value.counterexamples.length > 100 || !value.counterexamples.every(validCounterexample) || value.prediction !== null && (!["pass", "fail"].includes(value.prediction?.choice) || typeof value.prediction.at != "string") || !Array.isArray(value.attempts) || value.attempts.length > 100 ? !1 : value.attempts.every((attempt, index) => validAttempt(attempt, index));
  }
  function validCounterexample(entry) {
    if (!entry || typeof entry.at != "string" || typeof entry.assistance != "boolean") return !1;
    try {
      let result = counterexample(entry.input, entry.output);
      return ["found", "weak", "expected", "reason"].every((key) => entry.result?.[key] === result[key]);
    } catch {
      return !1;
    }
  }
  function validAttempt(attempt, index) {
    if (!attempt || attempt.id !== index + 1) return !1;
    let roster = { practice: sortPractice, "fresh-sort": freshSort, invoices: invoiceChallenge }[attempt.kind];
    if (!roster || typeof attempt.code != "string" || attempt.code.length > 2e4 || !/^[a-f0-9]{64}$/.test(attempt.codeHash) || typeof attempt.build != "string" || attempt.lesson !== LESSON_VERSION || typeof attempt.at != "string" || typeof attempt.assistance != "boolean" || !Number.isInteger(attempt.hints) || attempt.hints < 0 || attempt.hints > 3) return !1;
    if (attempt.status === "pending") return attempt.result === null;
    if (attempt.status === "error") return typeof attempt.result?.error == "string";
    if (attempt.status !== "graded" || !Array.isArray(attempt.result?.results) || attempt.result.results.length !== roster.length) return !1;
    let rows = attempt.result.results;
    return rows.every((row, i) => validResultRow(row, roster[i])) ? attempt.result.passed === rows.every((row) => row.actual === row.expected && !row.error) : !1;
  }
  function validResultRow(row, fixture) {
    return !row || row.id !== fixture.id || row.expected !== fixture.expected ? !1 : row.actual === null ? typeof row.error == "string" && !!row.error : ["pass", "fail", "unknown"].includes(row.actual) && row.error === void 0;
  }
  function commitAttempt(record2, kind, code, codeHash2, build2) {
    if (!["practice", "fresh-sort", "invoices"].includes(kind)) throw Error("Unknown exercise.");
    if (record2.attempts.length >= 100) throw Error("This notebook holds 100 runs. Export it before starting another workshop.");
    let attempt = {
      id: record2.attempts.length + 1,
      kind,
      code,
      codeHash: codeHash2,
      build: build2,
      lesson: LESSON_VERSION,
      at: (/* @__PURE__ */ new Date()).toISOString(),
      assistance: record2.assistance,
      hints: kind === "invoices" ? 0 : record2.hints,
      status: "pending",
      result: null
    };
    return { ...record2, attempts: [...record2.attempts, attempt] };
  }
  function finishAttempt(record2, id, result) {
    let entry = record2.attempts.find((item) => item.id === id);
    if (!entry || entry.status !== "pending") throw Error("This attempt is already recorded.");
    return { ...record2, attempts: record2.attempts.map((item) => item.id !== id ? item : { ...item, status: result.error ? "error" : "graded", result }) };
  }

  // <stdin>
  function observeAnalyticsCheck(activity, token, verdict2) {
    verdict2?.error || verdict2?.passed !== !0 && verdict2?.passed;
  }
  var main = document.querySelector("main"), storage = document.querySelector("#storage"), titles = ["See the failure", "Break the checker", "Build and test", "Apply to a new task"], rosters = { practice: sortPractice, "fresh-sort": freshSort, invoices: invoiceChallenge }, record = freshNotebook(build), previous = null, saving = !0, busy = !1;
  function el(tag, text, parent = main, cls = "") {
    let node = document.createElement(tag);
    return text !== void 0 && (node.textContent = text), node.className = cls, parent.append(node), node;
  }
  function button(text, action, parent = main, primary = !1) {
    let node = el("button", text, parent, primary ? "primary" : "");
    return node.type = "button", node.addEventListener("click", action), node;
  }
  function link(text, href, parent = main) {
    let node = el("a", text, parent);
    return node.href = href, node;
  }
  function panel(title, parent = main) {
    let box = el("section", void 0, parent, "paper");
    return el("h2", title, box), box;
  }
  function details(title, parent = main) {
    let box = el("details", void 0, parent);
    return el("summary", title, box), box;
  }
  function status(parent) {
    let node = el("p", "", parent, "status");
    return node.setAttribute("role", "status"), node;
  }
  function verdict(text, passed, parent) {
    let node = el("p", text, parent, "verdict");
    return node.dataset.verdict = passed ? "pass" : "fail", node;
  }
  function load() {
    try {
      if (previous = localStorage.getItem(storageKey), !previous) return;
      let saved = JSON.parse(previous);
      if (!validNotebook(saved)) throw Error("Unrecognized notebook");
      record = saved;
    } catch {
      saving = !1, storage.textContent = "Saved work could not be read. It has been left untouched. Export this session before closing.";
    }
  }
  var writer, transactions;
  function initializeWriter() {
    writer = notebookWriter({ key: storageKey, previous, enabled: saving, onState: (state) => {
      saving = state.status !== "readonly", storage.dataset.state = state.status, state.reason !== "unreadable" && (storage.textContent = storageMessage(state));
    } }), transactions = notebookTransactions({ writer, read: () => record, replace: (next2) => {
      record = next2;
    } });
  }
  function save() {
    return transactions.save();
  }
  function download(name, content, type = "text/plain") {
    let url = URL.createObjectURL(new Blob([content], { type })), anchor = document.createElement("a");
    anchor.href = url, anchor.download = name, anchor.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function downloadEarlierNotebook(lesson, message) {
    try {
      let earlier = localStorage.getItem("ivy:checker-workshop:" + lesson);
      if (earlier === null) {
        message.textContent = "The earlier notebook is no longer in this browser. No file was downloaded.";
        return;
      }
      download("checker-notebook-" + lesson + ".json", earlier, "application/json"), message.textContent = "Downloaded the earlier notebook as it was saved when you clicked.";
    } catch {
      message.textContent = "The earlier notebook could not be read. No file was downloaded and saved work was left untouched.";
    }
  }
  function offerEarlierNotebook() {
    let lessons;
    try {
      lessons = ["checker-1", "checker-2"].filter((lesson) => localStorage.getItem("ivy:checker-workshop:" + lesson) !== null);
    } catch {
      return;
    }
    if (!lessons.length) return;
    let box = el("div", void 0, document.querySelector(".rail-note"));
    el("p", "This workshop has revised sorting and invoice cases. Earlier notebooks are kept separately; their results have not been regraded.", box, "note");
    let message = status(box);
    lessons.forEach((lesson) => button("Download earlier workshop notebook (" + lesson + ")", () => downloadEarlierNotebook(lesson, message), box));
  }
  function field(id, title, value, change, parent, multiline = !1) {
    let box = el("div", void 0, parent, "field"), label = el("label", title, box);
    label.htmlFor = id;
    let node = el(multiline ? "textarea" : "input", void 0, box);
    return node.id = id, node.value = value, multiline || (node.type = "text"), node.maxLength = multiline ? 2e4 : 200, node.spellcheck = !1, node.addEventListener("input", () => {
      change(node.value), save();
    }), node;
  }
  function assistance(parent) {
    let label = el("label", void 0, parent, "help"), input = el("input", void 0, label);
    input.type = "checkbox", input.checked = record.assistance, el("span", "I used AI or other outside help. Record it with my submissions.", label), input.addEventListener("change", () => {
      record.assistance = input.checked, save();
    });
  }
  function navigate(step) {
    busy || (record.step = step, save(), render(), main.focus({ preventScroll: !0 }), window.scrollTo(0, 0));
  }
  function next(step, label) {
    button(label, () => navigate(step), main, !0);
  }
  function workflow() {
    let flow = el("figure", void 0, main, "workflow");
    el("h2", "The checker controls what reaches selection", flow), el("p", "Keep both outputs fixed. Change only the checker.", flow, "note");
    let controls = el("div", void 0, flow, "workflow-controls");
    controls.setAttribute("role", "group"), controls.setAttribute("aria-label", "Worked example checker");
    let input = el("p", "Same input ", flow, "workflow-input");
    el("code", "[" + demo.input.join(", ") + "]", input);
    let routes = el("div", void 0, flow, "workflow-routes"), caption = el("figcaption", void 0, flow);
    caption.setAttribute("aria-live", "polite");
    let choices = [["order", "Order only"], ["contract", "Whole contract"]], buttons = choices.map(([mode, title]) => button(title, () => draw(mode), controls));
    function draw(mode) {
      buttons.forEach((node, index) => node.setAttribute("aria-pressed", String(choices[index][0] === mode))), routes.replaceChildren(), demo.outputs.slice(0, 2).forEach((candidate, index) => {
        let inspection = inspectSort(demo.input, candidate.output), accepted = mode === "order" ? inspection.ordered : inspection.expected === "pass", route = el("div", void 0, routes, "workflow-route");
        route.dataset.accepted = String(accepted);
        let proposed = el("div", void 0, route, "workflow-proposed");
        el("span", "01 / PROPOSE", proposed, "eyebrow"), el("h3", "Candidate " + String.fromCharCode(65 + index), proposed);
        let values = el("div", void 0, proposed, "workflow-values");
        values.setAttribute("aria-label", "Output [" + candidate.output.join(", ") + "]"), candidate.output.forEach((value) => el("span", String(value), values)), el("small", candidate.label, proposed), el("span", "→", route, "workflow-arrow").setAttribute("aria-hidden", "true");
        let check = el("div", void 0, route, "workflow-check");
        el("span", "02 / CHECK", check, "eyebrow"), el("strong", accepted ? "✓ Pass" : "✕ Fail", check), el("small", mode === "order" ? "Ascending order" : accepted ? "Order + every occurrence" : "One 2 is missing", check), el("span", accepted ? "→" : "⊣", route, "workflow-arrow workflow-gate").setAttribute("aria-hidden", "true");
        let selection = el("div", void 0, route, "workflow-selection");
        el("span", "03 / SELECT", selection, "eyebrow"), el("strong", accepted ? "Eligible" : "Stopped", selection), el("small", accepted ? "May be compared for speed or cost" : "Cannot enter the comparison", selection);
      }), caption.textContent = mode === "order" ? "Order only lets both outputs through, including the one that lost a value. Selection inherits that mistake." : "The whole contract stops the incomplete output before any speed or cost comparison.";
    }
    draw("order");
  }
  function strip(label, values, parent, other = null) {
    let heading = el("div", void 0, parent, "array-label");
    el("span", label, heading), el("span", values.length + " values", heading);
    let list = el("ul", void 0, parent, "tokens");
    list.setAttribute("aria-label", label), values.length || el("li", "[] (empty array)", list, "note");
    let available = other ? [...other] : null;
    if (values.forEach((value) => {
      let token = el("li", void 0, list, "token");
      if (el("b", String(value), token), !available) return;
      let index = available.indexOf(value), matched = index !== -1;
      token.dataset.kind = matched ? "matched" : "extra", el("small", matched ? "matched" : "extra", token), matched && available.splice(index, 1);
    }), !available?.length) return;
    el("p", "Not returned: " + available.length + " input occurrence" + (available.length === 1 ? "" : "s"), parent, "array-label");
    let missing = el("ul", void 0, parent, "tokens");
    missing.setAttribute("aria-label", "Missing input occurrences"), available.forEach((value) => {
      let token = el("li", void 0, missing, "token");
      token.dataset.kind = "missing", el("b", String(value), token), el("small", "missing", token);
    });
  }
  function sortVisual(input, output, parent, revealed = !0) {
    let box = el("div", void 0, parent, "visual");
    if (el("h3", "Follow every value", box), strip("Input", input, box), strip("Candidate output", output, box, revealed ? input : null), !revealed) return box;
    let inspection = inspectSort(input, output), checks = el("div", void 0, box, "checks");
    [[inspection.ordered, "Ascending order", "No value is smaller than the one before it."], [inspection.preserved, "Same values, same counts", "Every input occurrence must appear in the output."]].forEach(([passed, title, explanation]) => {
      let check = el("div", void 0, checks, "check");
      check.dataset.verdict = passed ? "pass" : "fail", el("strong", (passed ? "✓ " : "✕ ") + title, check), el("p", explanation, check, "note");
    });
    let table = el("table", void 0, box);
    el("caption", "Counts before and after", table);
    let header = el("tr", void 0, el("thead", void 0, table));
    ["Value", "Input", "Output", "Change"].forEach((text) => el("th", text, header).scope = "col");
    let body = el("tbody", void 0, table);
    return inspection.counts.forEach((row) => {
      let tr = el("tr", void 0, body);
      [row.value, row.before, row.after, row.after - row.before].forEach((value) => el("td", String(value), tr));
    }), box;
  }
  function opening() {
    el("p", "01 / worked example", main, "eyebrow"), el("h1", "Build and test a checker"), el("p", "An assistant proposes a faster sorting function. Before you let your workflow choose it, how will you tell whether its output meets the sorting contract?", main, "lede"), el("p", "A checker is a program that decides whether a proposed result meets your requirements; the main course calls it a verifier. You will write and test two here. Basic JavaScript arrays, loops and functions are enough. This workshop is optional practice for unit 02.");
    let box = panel("An output that looks convincing");
    el("p", "A correct sort puts values in ascending order and keeps every occurrence. It cannot add values. Empty input needs empty output. All inputs here are arrays of integers.", box), el("p", "The first checker only tests ascending order. Predict what this checker will say about the output below. Keep its verdict separate from whether the sort did the whole job.", box), sortVisual(demo.input, demo.outputs[1].output, box, !!record.prediction);
    let code = details("Inspect the order-only checker", box);
    if (el("pre", orderOnlySource, code), !record.prediction) {
      let choices = el("fieldset", void 0, box);
      el("legend", "What will the order-only checker return?", choices), ["pass", "fail"].forEach((choice) => {
        let label = el("label", void 0, choices, "radio"), radio = el("input", void 0, label);
        radio.type = "radio", radio.name = "prediction", radio.value = choice, el("span", choice, label);
      });
      let message = status(box);
      button("Record prediction and inspect", async () => {
        let choice = choices.querySelector(":checked")?.value;
        if (!choice) {
          message.textContent = "Choose pass or fail before revealing the checks.";
          return;
        }
        if (!transactions.active) {
          if (!await transactions.commit((next2) => ({ ...next2, prediction: { choice, at: (/* @__PURE__ */ new Date()).toISOString() } }))) {
            message.textContent = "Your prediction could not be saved. Export this session before reopening the workshop.";
            return;
          }
          render(), document.querySelector("#prediction-feedback")?.focus();
        }
      }, box, !0);
      return;
    }
    let returned = ordered(demo.outputs[1].output) ? "pass" : "fail", feedback = verdict("You predicted " + record.prediction.choice + ". The checker returns " + returned + "; the sort " + (inspectSort(demo.input, demo.outputs[1].output).expected === "pass" ? "meets" : "violates") + " the contract.", record.prediction.choice === returned, box);
    feedback.id = "prediction-feedback", feedback.tabIndex = -1, el("p", "The two copies of 2 are two pieces of data. One has disappeared. An order check cannot notice: the remaining values are still ordered. Even [] passes an order-only check because there is no adjacent pair out of order.", box), workflow();
    let explorations = details("Compare other candidate outputs", box);
    demo.outputs.forEach((item) => {
      el("h3", item.label, explorations), sortVisual(demo.input, item.output, explorations);
    }), el("p", "This is a worked example. Next, you will construct a different failure yourself.", main, "note"), next(1, "Next: construct a counterexample");
  }
  function breakChecker() {
    el("p", "02 / your counterexample", main, "eyebrow"), el("h1", "Make a wrong result pass"), el("p", "Suppose the checker now also compares lengths, so dropping a duplicate no longer passes. Construct a counterexample: a pair of arrays the new checker accepts even though the output is not a correct sort of the input. The feedback will show which sorting requirements your pair violates.", main, "lede"), el("pre", lengthCheckSource), el("p", "Enter your own arrays as JSON, for example [4, 1]. Use at most 24 integers between −99 and 99. The output must pass both checks above while breaking the sorting requirement.");
    let box = panel("Your test case");
    field("counter-input", "Input array", record.counterDraft.input, (value) => {
      record.counterDraft.input = value;
    }, box), field("counter-output", "Proposed output array", record.counterDraft.output, (value) => {
      record.counterDraft.output = value;
    }, box);
    let message = status(box);
    if (button("Test my counterexample", async () => {
      try {
        if (record.counterexamples.length >= 100) throw Error("This notebook holds 100 cases. Export it before starting another workshop.");
        let input = parseArray(record.counterDraft.input), output = parseArray(record.counterDraft.output), result = counterexample(input, output);
        if (transactions.active) return;
        if (!await transactions.commit((next2) => (next2.counterexamples.push({ input, output, result, at: (/* @__PURE__ */ new Date()).toISOString(), assistance: next2.assistance }), next2))) {
          message.textContent = "Your case could not be saved. Export this session before reopening the workshop.";
          return;
        }
        render(), document.querySelector("#counter-feedback")?.focus();
      } catch (error) {
        message.textContent = error.message;
      }
    }, box, !0), assistance(box), record.counterexamples.length) {
      let attempt = record.counterexamples.at(-1), feedback = verdict(attempt.result.found ? "Counterexample found: the checker accepts a result that violates the contract." : "This pair does not yet fool the checker.", attempt.result.found, box);
      feedback.id = "counter-feedback", feedback.tabIndex = -1, el("p", attempt.result.reason, box), sortVisual(attempt.input, attempt.output, box), el("p", "Recorded case " + record.counterexamples.length + ". Your first case is preserved in the notebook.", box, "note");
    }
    record.counterexamples.length && (el("h2", "What does the new check still leave out?"), el("p", "Equal length tells you how many values survived. It does not tell you which values survived. To protect the whole requirement, the checker needs to account for each value and its number of occurrences.")), next(2, "Next: repair the checker");
  }
  function editor(type, parent) {
    let node = field(type + "-code", "Your JavaScript checker", record.drafts[type], (value) => {
      record.drafts[type] = value;
    }, parent, !0);
    node.classList.add("code");
    let hint = el("p", 'Define function grade(run). Return "pass" or "fail". The runner also accepts "unknown", but these tasks supply enough evidence for a verdict.', parent, "note");
    return hint.id = type + "-api", node.setAttribute("aria-describedby", hint.id), assistance(parent), node;
  }
  var hintLevels = [
    ["For every distinct number in the input, compare how many times it occurs in the input and output. Your earlier length check also matters.", "Why this helps: equal length cannot show which values survived."],
    ["A Map can associate each number with its count. Walking an array and increasing that count preserves duplicates; converting directly to a Set does not.", "Why this helps: a Set keeps one copy of each value, so it hides a lost duplicate."],
    ["A worked step on a similar task: to check that a shuffled deck kept every card, count each card of the original deck in a Map, then subtract one for each card in the shuffled deck. A count left above or below zero means a card was lost or added.", "Why this helps: it is the counting step your checker needs, shown on another task, so you still write the sorting version and keep your order check."]
  ];
  function hints(parent) {
    let texts = hintLevels, box = details("Help with the sorting checker", parent);
    el("p", "Hints are recorded with subsequent submissions. There is no filled-in solution to copy.", box, "note"), texts.slice(0, record.hints).forEach(([text, reason]) => {
      el("p", text, box), el("p", reason, box, "note");
    });
    let message = status(box), ran = record.attempts.some((item) => item.kind === "practice" && item.status !== "pending");
    if (record.hints === texts.length - 1 && !ran) {
      el("p", "The last hint, a worked step on a similar task, opens after you run the practice checks once.", box, "note");
      return;
    }
    record.hints < texts.length && button("Reveal hint " + (record.hints + 1), async () => {
      if (!transactions.active) {
        if (!await transactions.commit((next2) => ({ ...next2, hints: next2.hints + 1 }))) {
          message.textContent = "Help exposure could not be saved. Export this session before reopening the workshop.";
          return;
        }
        render(), main.querySelector("details")?.setAttribute("open", "");
      }
    }, box);
  }
  async function submit(kind, message) {
    if (location.protocol === "file:") {
      document.querySelector(".file-note").focus();
      return;
    }
    if (busy || transactions.active) return;
    if (!saving) {
      message.textContent = "Saving is unavailable. Export this session, then reopen the workshop before recording another attempt.";
      return;
    }
    busy = !0;
    let buttons = [...document.querySelectorAll("button")].map((node) => ({ node, disabled: node.disabled }));
    buttons.forEach(({ node }) => {
      node.id !== "export" && (node.disabled = !0);
    }), message.textContent = "Saving your code before running the checks…";
    let code = record.drafts[kind === "invoices" ? "invoices" : "sorting"];
    try {
      let digest = await codeHash(code);
      if (!await transactions.commit((next2) => commitAttempt(next2, kind, code, digest, build))) {
        message.textContent = "The attempt could not be saved. The checker was not run; export your work.";
        return;
      }
      let id = record.attempts.at(-1).id, result = await runGrader(code, rosters[kind]);
      if (!await transactions.commit((next2) => finishAttempt(next2, id, result))) {
        message.textContent = "The checks finished, but the result could not be saved. Feedback has not been revealed. Export your code before reloading this tab.";
        return;
      }
      observeAnalyticsCheck(kind === "practice" ? "checker-practice" : kind, id, result);
    } catch (error) {
      message.textContent = "The run could not finish. " + plainRunError(error.message);
      return;
    } finally {
      busy = !1, buttons.forEach(({ node, disabled }) => {
        node.disabled = disabled;
      });
    }
    render(), document.getElementById(kind + "-feedback")?.focus();
  }
  function plainRunError(message) {
    let text = String(message ?? "");
    if (/exceeded .* seconds/.test(text)) return "Your code ran past the time limit, so nothing was graded. Look for a loop that never ends.";
    if (/Return exactly pass, fail, or unknown|Invalid return value/i.test(text)) return 'Your function returned something other than "pass", "fail" or "unknown".';
    if (/grade is not (defined|a function)/.test(text)) return "Define a function named grade(run); the checks call it by that name.";
    let missing = /(\S+) is not defined/.exec(text);
    return missing ? "Your code uses the name " + missing[1] + " without defining it." : /SyntaxError|Unexpected (token|end|identifier)/.test(text) ? "Your code has a syntax error, so it could not run." : /under 20,000 characters/.test(text) ? "Your code is longer than 20,000 characters." : "Your code stopped with an error, so this was not graded.";
  }
  function runError(text, parent) {
    verdict("No result: " + plainRunError(text), !1, parent);
    let raw = details("The runner’s message", parent);
    el("pre", text, raw);
  }
  function verdictMatrix(rows, parent) {
    let figure = el("figure", void 0, parent, "verdict-matrix"), table = el("table", void 0, figure);
    el("caption", "What your checker accepted or rejected", table);
    let head = el("tr", void 0, el("thead", void 0, table));
    ["Contract", "You pass", "You fail"].forEach((label) => el("th", label, head).scope = "col");
    let body = el("tbody", void 0, table);
    for (let expected of ["pass", "fail"]) {
      let row = el("tr", void 0, body);
      el("th", expected === "pass" ? "Valid output" : "Invalid output", row).scope = "row";
      for (let actual of ["pass", "fail"]) {
        let count = rows.filter((item) => !item.error && item.expected === expected && item.actual === actual).length, correct = expected === actual, cell = el("td", void 0, row, correct ? "matrix-agrees" : "matrix-disagrees");
        el("strong", String(count), cell), el("span", correct ? expected === "pass" ? "correct accepts" : "correct rejects" : actual === "pass" ? "false passes" : "false rejections", cell);
      }
    }
    el("figcaption", "Each case occupies one cell. Unknown verdicts and runner errors are counted separately below.", figure);
  }
  function results(kind, parent) {
    let history = record.attempts.filter((item) => item.kind === kind);
    if (!history.length) return;
    let latest = history.at(-1), box = el("section", void 0, parent);
    if (box.id = kind + "-feedback", box.tabIndex = -1, el("h3", history.length === 1 ? "Your first submission" : "Your latest repair · first submission kept", box), latest.status === "pending") {
      el("p", "This submission was saved, but no finished run was recorded. Submit again to make a new attempt.", box);
      return;
    }
    if (latest.status === "error") {
      runError(latest.result.error, box);
      return;
    }
    let passed = latest.result.results.filter((row) => row.actual === row.expected && !row.error).length;
    verdict(passed + " / " + latest.result.results.length + " case verdicts match the contract.", latest.result.passed, box), verdictMatrix(latest.result.results, box);
    let falsePasses = latest.result.results.filter((row) => !row.error && row.actual === "pass" && row.expected === "fail").length, falseRejections = latest.result.results.filter((row) => !row.error && row.actual === "fail" && row.expected === "pass").length, unknown = latest.result.results.filter((row) => !row.error && row.actual === "unknown").length, errors = latest.result.results.filter((row) => row.error).length;
    el("p", falsePasses + " false passes · " + falseRejections + " false rejections · " + unknown + " unknown · " + errors + " errors", box), el("p", "A false pass accepts incorrect output. A false rejection rejects correct output. Unknown means the checker gave no decision; errors mean it did not return a valid verdict. These cases supply enough evidence for pass or fail.", box, "note");
    let firstMiss = latest.result.results.findIndex((row) => row.actual !== row.expected || row.error);
    latest.result.results.forEach((row, index) => {
      let fixture = rosters[kind][index], correct = row.actual === row.expected && !row.error, item = details((correct ? "✓ " : "✕ ") + fixture.label + " · yours: " + (row.actual ?? "error") + " · required: " + row.expected, box);
      if (item.className = "case", index === firstMiss && (item.open = !0), row.error ? (el("p", plainRunError(row.error), item), el("pre", row.error, item)) : el("p", fixture.reason, item), !correct) {
        let line = el("p", "The requirement this case tests: ", item, "note");
        link(kind === "invoices" ? "the invoice contract" : "the two sorting invariants", kind === "invoices" ? "#invoice-contract" : "#sorting-invariants", line);
      }
      kind !== "invoices" && sortVisual(fixture.run.input, fixture.run.output, item), kind === "invoices" && el("pre", JSON.stringify(fixture.run, null, 2), item);
    }), el("p", "These cases are now visible. Another attempt is repair practice, not another unseen test. Matching these finite cases does not prove correctness for every input or certify learning.", box, "note");
    let archive = details("Inspect first submission and later runs", box);
    history.forEach((attempt, index) => {
      let entry = details((index === 0 ? "First" : "Revision " + index) + " · " + attempt.status + " · " + new Date(attempt.at).toLocaleString(), archive);
      el("p", "Outside help: " + (attempt.assistance ? "reported" : "not reported") + " · " + (attempt.kind === "invoices" ? "the invoice task has no hints" : "sorting hints opened: " + attempt.hints), entry, "note"), el("pre", attempt.code, entry);
    });
  }
  function construction() {
    el("p", "03 / your implementation", main, "eyebrow"), el("h1", "Build the missing check"), el("p", "Repair the function below so it checks the whole sorting contract. You can use counts, a separately computed expected output, or another valid approach. The workshop tests the verdicts your checker returns, not whether your code matches an answer key.", main, "lede"), el("p", "A condition that must hold for every valid result is called an invariant. Here there are two: ascending order and the same count for every value. Equal length does not establish that the same values occur the same number of times.").id = "sorting-invariants";
    let box = panel("Sorting checker"), example = sortPractice.find((item) => item.id === "practice-2");
    el("pre", "run = " + JSON.stringify(example.run).replace(/"/g, "").replace(/,/g, ", ").replace(/:/g, ": ").replace(/\{/g, "{ ").replace(/\}/g, " }") + `
// The correct verdict for this proposed output is "` + example.expected + '".', box), editor("sorting", box), hints(box);
    let message = status(box);
    button("Run practice checks", () => submit("practice", message), box, !0), results("practice", box);
    let controls = details("Why test a checker with both good and bad outputs?", main);
    el("p", "A control is an example whose correct verdict you already know. Good-output controls catch a checker that rejects everything, while bad-output controls catch missing requirements. Use both to test whether the checker accepts valid outputs and rejects invalid ones.", controls), el("p", "For this small task, a separately written numeric sort can supply an expected answer; that program is called an oracle. Count-based checks take another route. If your candidate and oracle share the same bug, agreement between them may still be wrong.", controls);
    let submitted = record.attempts.some((item) => item.kind === "fresh-sort"), revealed = record.attempts.some((item) => item.kind === "fresh-sort" && item.status === "graded"), challenge = panel(revealed ? "Review or rerun the revealed sorting cases" : "Check your repair on new sorting values");
    el("p", revealed ? "These inputs are now visible. Use the feedback to repair your checker. Your first submission stays in the notebook; later runs record your revisions." : "Commit the current code before seeing these inputs. They are new values for the same kinds of case as practice, under exactly the same contract, so they check your repair rather than a new task; step 04 is the new task. Your first submission stays in the notebook even if you later repair it.", challenge);
    let challengeStatus = status(challenge);
    button(submitted ? "Run sorting cases again" : "Commit checker to fresh sorting cases", () => submit("fresh-sort", challengeStatus), challenge, !0), record.attempts.some((item) => item.kind === "practice" && item.result?.passed) || el("p", "Recommended: get your checker through the practice controls first. You can commit now; your first submission is kept either way.", challenge, "note"), results("fresh-sort", challenge);
    let actions = el("div", void 0, main, "actions");
    button("Download my sorting checker", () => download("my-sorting-checker.mjs", record.drafts.sorting + `

export { grade };
`), actions), el("p", "The download contains the code currently in your editor, including any changes you have not tested. Import grade from this file in Node.js and pass it { input, output }.", main, "note"), next(3, "Next: build a checker for invoice extraction");
  }
  function transfer() {
    el("p", "04 / independent application", main, "eyebrow"), el("h1", "Check an invoice extractor"), el("p", "An AI extracts invoice IDs and totals. A report says “100% accurate,” but it only counted invoices that produced an output. Build a checker that decides whether the entire requested job was done correctly.", main, "lede");
    let box = panel("The new contract");
    box.id = "invoice-contract", el("p", typeof invoiceContract == "string" ? invoiceContract : JSON.stringify(invoiceContract), box), el("p", "requiredIds is the fixed list of requested invoices. expected contains independently supplied correct totals in integer cents. output is what the extractor returned. The inputs and expected data are valid; required IDs are unique. Output rows have valid fields but may be missing, repeated, unexpected, or wrong.", box), el("p", "Output order does not matter. A timeout appears as a missing output. This task has enough information for pass or fail. The expected totals come from the exercise, not from the extractor’s own claim.", box);
    let example = details("Data shape: one correctly completed job", box);
    el("pre", JSON.stringify(invoiceExample, null, 2), example), el("p", "Work from the contract. There is no step-by-step repair or code solution here. Commit before the assessment inputs and feedback appear. If you use help, record it.", main);
    let work = panel("Your invoice checker");
    editor("invoices", work);
    let message = status(work), submitted = record.attempts.some((item) => item.kind === "invoices");
    button(submitted ? "Record invoice checker revision" : "Commit invoice checker and reveal results", () => submit("invoices", message), work, !0), results("invoices", work);
    let actions = el("div", void 0, main, "actions");
    button("Download my invoice checker", () => download("my-invoice-checker.mjs", record.drafts.invoices + `

export { grade };
`), actions);
    let wrap = panel("Where this fits in an AI workflow");
    el("p", "This exercise asks you to turn requirements into a program and test its verdicts against controlled examples. The same work is needed when an AI proposes a code change, extracts a document, or produces a plan.", wrap), el("p", "Only after an output satisfies the required behavior should your workflow compare speed, cost or style. More candidate generation cannot repair a checker that rewards the wrong result.", wrap), el("p", "For a task without known answers, you will need other evidence: constraints, relationships between runs, or informed review. This workshop supplies exact answers so you can first practice making and testing the acceptance rule.", wrap), el("p", "Your results record performance on these cases. Your written reasoning, long-term retention and ability to design checks for a real unfamiliar system still need review.", wrap, "note"), el("p", "Next, use one supplied scorer to compare several extractors. The comparison workshop has its own adoption rule: complete coverage, an improved overall score, no group decline and no newly failing costly ID. Keep that rule separate from this workshop’s requirement that every invoice be correct.", wrap), link("Try the candidate comparison workshop", "comparison.html", el("p", void 0, wrap)), link("Return to unit 02 and the invoice decision", "index.html?unit=verification", wrap);
  }
  function credit() {
    let note = el("p", void 0, main, "note");
    note.append("Checker validation follows the "), link("evaluation guidance", "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/evaluation.md", note), note.append(" of Boost, Michael Habib’s public set of instructions for agent investigations (revision 9de51d8). The examples are original teaching cases. "), link("MIT source license", "BOOST-LICENSE.txt", note);
    let use = details("Use the method in your own project", main);
    el("p", "Write the required behavior before generating candidates. Build controls with known correct and deliberately incorrect outputs, including missing or repeated items when those could occur. Test the checker on those controls before trusting its verdicts.", use);
  }
  function render() {
    main.replaceChildren(), document.querySelectorAll("[data-step]").forEach((node) => {
      node.removeAttribute("aria-current"), Number(node.dataset.step) === record.step && node.setAttribute("aria-current", "step");
    }), [opening, breakChecker, construction, transfer][record.step]();
    let attempts = record.attempts.filter((item) => item.status === "graded").length;
    document.querySelector("#progress").textContent = attempts + " code runs recorded · no mastery score";
    let scope = details("Your work, execution and scope", main);
    scope.className = "download-note", el("p", "The examples are original and synthetic. Your code runs in a disposable browser worker with a time limit, using the existing course runner. This is local practice, not a secure exam or a hostile-code service. Cases and local history are inspectable in the browser.", scope, "note"), el("p", "The workshop saves a separate notebook across page updates of this lesson version. Export checker notebook includes your prediction, counterexamples, draft code, first submissions, repairs and reported help. The main course’s Export my work does not include it.", scope, "note"), credit();
  }
  load();
  initializeWriter();
  offerEarlierNotebook();
  titles.forEach((title, step) => {
    let node = button(String(step + 1).padStart(2, "0") + "  " + title, () => navigate(step), document.querySelector("nav"));
    node.dataset.step = step;
  });
  document.querySelector("#export").addEventListener("click", () => download("checker-notebook.json", JSON.stringify(transactions.capture(), null, 2) + `
`, "application/json"));
  render();
})();
