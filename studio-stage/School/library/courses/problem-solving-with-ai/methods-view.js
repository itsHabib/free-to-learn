(() => {
  // notebook.mjs
  var buildId = (value) => typeof value == "string" && value.trim().length > 0 && value.length <= 128;
  function parse(raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  function carry(saved, build2) {
    return saved.build === build2 ? { record: saved, carried: !1 } : { record: { ...saved, build: build2, carriedFrom: saved.carriedFrom ?? saved.build }, carried: !0 };
  }
  function carriedNotebooks({ prefix, valid, work }) {
    let usable = (record3, build2) => buildId(build2) && record3?.build === build2 && valid(record3, build2);
    function earlierEntry([name, raw]) {
      if (!name.startsWith(prefix)) return null;
      let record3 = parse(raw);
      return usable(record3, name.slice(prefix.length)) ? record3 : null;
    }
    function moreWork(a, b) {
      let difference = work(b) - work(a);
      return difference || (a.build < b.build ? 1 : -1);
    }
    return {
      /** Read the page's saved notebook. Throws when it cannot be used; the caller leaves it untouched. */
      saved(raw, build2) {
        let record3 = parse(raw);
        if (!usable(record3, record3?.build)) throw Error("Saved notebook is not valid.");
        return carry(record3, build2);
      },
      /**
       * Choose a notebook saved by an earlier build, given every [key, text] pair in storage.
       * Build-keyed notebooks hold no write time, so the one with the most recorded work is taken.
       * Unreadable entries are skipped.
       */
      earlier(entries, build2) {
        let found = entries.map(earlierEntry).filter(Boolean).sort(moreWork)[0];
        return found ? carry(found, build2) : null;
      }
    };
  }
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

  // methods-lab.mjs
  var METHODS_REVISION = "candidate-search-v1";
  function freeze(value) {
    return Object.values(value).filter((item) => item && typeof item == "object").forEach(freeze), Object.freeze(value);
  }
  var copy = (value) => structuredClone(value), record = (id, value = id) => ({ id, value }), methodsContract = freeze({
    title: "Deduplicate records without changing their meaning",
    requirement: "For every string ID, retain its first complete record. Return retained records in their original encounter order.",
    isolation: "The runner supplies a copy of each input for repeatability. The verifier checks returned records and order; candidate-level nonmutation is not a tested requirement in this lab.",
    input: "An array of records with string id and value fields; IDs may repeat and may be any string.",
    objective: "Among candidates passing the chosen verifier, minimize executed key comparisons and keyed-container operations on the declared workload.",
    measurement: "Count each executed key equality/order comparison, set/map membership query, or keyed insert/update once. This narrow operation count omits array writes, allocation, hashing internals, and wall time; it is not a general performance ranking.",
    budget: "Generating one authored candidate costs one allocation unit. Running each test case costs one more unit. A candidate starts only when its entire generation and verification cost fits. Scoring, checker-control demonstrations and the final three confirmation cases are outside this search allowance. Scoring effort varies with candidates tried; real comparisons must include all effort.",
    limits: "Confirmation covers additional authored examples. Passing them is evidence about those examples, not a proof of correctness for all inputs or a prediction of LLM performance.",
    benchmark: {
      label: "One duplicate followed by seven new IDs",
      input: [record("a", "first a"), record("a", "later a"), ...["b", "c", "d", "e", "f", "g", "h"].map((id) => record(id))],
      expected: [record("a", "first a"), ...["b", "c", "d", "e", "f", "g", "h"].map((id) => record(id))]
    }
  });
  function validateInput(input) {
    if (!Array.isArray(input)) throw new TypeError("Input must be an array of records.");
    if (input.some((item) => !item || typeof item.id != "string" || typeof item.value != "string"))
      throw new TypeError("Each record needs string id and value fields.");
  }
  function scanFirst(input) {
    let output = [], keyOperations = 0;
    for (let item of input)
      output.some((prior) => (keyOperations++, prior.id === item.id)) || output.push(item);
    return { output, keyOperations };
  }
  function hashFirst(input) {
    let seen = /* @__PURE__ */ new Set(), output = [], keyOperations = 0;
    for (let item of input)
      keyOperations++, !seen.has(item.id) && (keyOperations++, seen.add(item.id), output.push(item));
    return { output, keyOperations };
  }
  function adjacentOnly(input) {
    let keyOperations = 0;
    return { output: input.filter((item, index) => index === 0 ? !0 : (keyOperations++, item.id !== input[index - 1].id)), keyOperations };
  }
  function stopOnRepeat(input) {
    let seen = /* @__PURE__ */ new Set(), output = [], keyOperations = 0;
    for (let item of input) {
      if (keyOperations++, seen.has(item.id)) break;
      keyOperations++, seen.add(item.id), output.push(item);
    }
    return { output, keyOperations };
  }
  function lastWins(input) {
    let byId = /* @__PURE__ */ new Map(), keyOperations = 0;
    for (let item of input)
      keyOperations++, byId.set(item.id, item);
    return { output: [...byId.values()], keyOperations };
  }
  function insertInOrder(result, index) {
    let cursor = index;
    for (; cursor > 0; ) {
      if (result.keyOperations++, result.output[cursor - 1].id <= result.output[cursor].id) return;
      [result.output[cursor - 1], result.output[cursor]] = [result.output[cursor], result.output[cursor - 1]], cursor--;
    }
  }
  function sortById(input) {
    let result = hashFirst(input);
    for (let index = 1; index < result.output.length; index++) insertInOrder(result, index);
    return result;
  }
  var implementations = { "scan-first": scanFirst, "scan-for": scanFirst, "scan-helper": scanFirst, "scan-filter": scanFirst, "hash-first": hashFirst, "adjacent-only": adjacentOnly, "stop-on-repeat": stopOnRepeat, "last-wins": lastWins, "sort-by-id": sortById }, scanSource = "For each input record, scan retained records for the same ID. Append only if none matches.", candidateDefinitions = freeze([
    { id: "scan-first", label: "Scan prior output", family: "scan", source: scanSource },
    { id: "scan-for", label: "Rewrite the scan loop", family: "scan", source: `${scanSource} Same algorithm and operation trace, differently phrased candidate.` },
    { id: "scan-helper", label: "Extract a scan helper", family: "scan", source: `${scanSource} Same algorithm and operation trace, helper-style candidate.` },
    { id: "scan-filter", label: "Restate the scan predicate", family: "scan", source: `${scanSource} Same algorithm and operation trace, predicate-style candidate.` },
    { id: "hash-first", label: "Remember every seen ID", family: "membership", source: "Walk records in order. Check seen.has(id); skip repeats, otherwise remember id and append the record." },
    { id: "adjacent-only", label: "Compare only the previous ID", family: "adjacent", source: "Keep the first record, then append each record whose ID differs from the immediately preceding input record." },
    { id: "stop-on-repeat", label: "Stop at the first repeat", family: "prefix", source: "Walk in order, remembering IDs. Stop the entire scan as soon as an ID repeats." },
    { id: "last-wins", label: "Replace earlier records by ID", family: "replacement", source: "Walk in order. Set the map entry for each ID to its record, overwriting any previous value. Return the map values in first-insertion order." },
    { id: "sort-by-id", label: "Sort the retained records", family: "sorting", source: "Keep the first record for each ID with a set, then insertion-sort the retained records by ID." }
  ]), searchStrategies = freeze([
    { id: "repeat", label: "Repeat one algorithm family", description: "Four differently phrased scan candidates execute the same quadratic algorithm. More attempts do not add an algorithm family.", candidateIds: ["scan-first", "scan-for", "scan-helper", "scan-filter"] },
    { id: "diverse", label: "Explore different algorithm families", description: "A fixed authored order mixes a correct algorithm with shortcuts that violate different parts of the contract. Diversity creates options, not correctness.", candidateIds: ["hash-first", "adjacent-only", "stop-on-repeat", "last-wins", "sort-by-id", "scan-first"] }
  ]), smokeCases = [
    { id: "empty", label: "Empty input", input: [], expected: [] },
    { id: "ordered-unique", label: "Already ordered, unique IDs", input: [record("a"), record("b"), record("c")], expected: [record("a"), record("b"), record("c")] }
  ], contractCases = [
    ...smokeCases,
    { id: "interleaved", label: "Encounter order, separated repeats, and first values", input: [record("b", "first b"), record("a", "first a"), record("b", "later b"), record("c"), record("a", "later a")], expected: [record("b", "first b"), record("a", "first a"), record("c")] },
    { id: "adjacent", label: "A repeat followed by a new ID", input: [record("k", "first k"), record("k", "later k"), record("q")], expected: [record("k", "first k"), record("q")] },
    { id: "string-keys", label: "IDs that resemble object properties", input: [record("__proto__", "first"), record("constructor"), record("__proto__", "later"), record("")], expected: [record("__proto__", "first"), record("constructor"), record("")] }
  ], verifierDefinitions = freeze([
    { id: "smoke", label: "Two smoke cases", description: "Two valid examples exercise neither duplicates nor unsorted encounter order.", generationUnits: 1, verificationUnits: smokeCases.length, costPerCandidate: 1 + smokeCases.length, cases: smokeCases },
    { id: "contract", label: "Five contract cases", description: "Five examples also exercise separated repeats, first-record retention, encounter order, and unrestricted string IDs.", generationUnits: 1, verificationUnits: contractCases.length, costPerCandidate: 1 + contractCases.length, cases: contractCases }
  ]), confirmationCases = freeze([
    { id: "fresh-scattered", label: "Fresh scattered repeats", input: [record("c", "first c"), record("a", "first a"), record("c", "later c"), record("b"), record("d"), record("a", "later a"), record("e")], expected: [record("c", "first c"), record("a", "first a"), record("b"), record("d"), record("e")] },
    { id: "fresh-boundary", label: "A leading repeat must not end processing", input: [record("x", "first x"), record("x", "later x"), record("y"), record("z")], expected: [record("x", "first x"), record("y"), record("z")] },
    { id: "fresh-order", label: "Original order is not sorted order", input: [record("9"), record("2"), record("5")], expected: [record("9"), record("2"), record("5")] }
  ]);
  function definition(items2, id, label) {
    let found = items2.find((item) => item.id === id);
    if (!found) throw new RangeError(`Choose a known ${label}.`);
    return found;
  }
  function runCandidate(candidateId, input) {
    definition(candidateDefinitions, candidateId, "candidate"), validateInput(input);
    let result = implementations[candidateId](copy(input));
    return { candidateId, ...result };
  }
  function sameRecords(actual, expected) {
    return actual.length !== expected.length ? !1 : actual.every((item, index) => item.id === expected[index].id && item.value === expected[index].value);
  }
  function checkCases(candidateId, cases) {
    return cases.map((fixture) => {
      let result = runCandidate(candidateId, fixture.input);
      return { ...copy(fixture), actual: result.output, passed: sameRecords(result.output, fixture.expected) };
    });
  }
  function confirmation(candidateId) {
    let checks = checkCases(candidateId, confirmationCases);
    return { passed: checks.every((check) => check.passed), checks };
  }
  function measured(candidateId) {
    let candidate = definition(candidateDefinitions, candidateId, "candidate"), result = runCandidate(candidateId, methodsContract.benchmark.input);
    return { id: candidate.id, label: candidate.label, score: result.keyOperations, output: result.output };
  }
  function checkVerifier(verifier) {
    let selectedVerifier = definition(verifierDefinitions, verifier, "verifier"), controls2 = ["scan-first", "adjacent-only", "stop-on-repeat", "last-wins", "sort-by-id"].map((candidateId) => {
      let expectedAccepted = candidateId === "scan-first", checks = checkCases(candidateId, selectedVerifier.cases), accepted = checks.every((check) => check.passed);
      return { candidateId, kind: expectedAccepted ? "positive" : "planted-failure", expectedAccepted, accepted, passed: accepted === expectedAccepted, checks };
    });
    return { verifier, controls: controls2, passed: controls2.every((control) => control.passed), limits: "Passing these controls detects these planted failure modes; it does not certify every possible checker defect." };
  }
  function runSearch({ strategy, verifier, budget }) {
    let selectedStrategy = definition(searchStrategies, strategy, "strategy"), selectedVerifier = definition(verifierDefinitions, verifier, "verifier");
    if (!Number.isSafeInteger(budget) || budget < 0) throw new RangeError("Budget must be a non-negative safe integer.");
    let baseline = { ...measured("scan-first"), confirmation: confirmation("scan-first") }, ledger = [], totalSpend = 0, selected = null;
    for (let candidateId of selectedStrategy.candidateIds) {
      if (totalSpend + selectedVerifier.costPerCandidate > budget) break;
      let candidate = definition(candidateDefinitions, candidateId, "candidate"), checks = checkCases(candidateId, selectedVerifier.cases), accepted = checks.every((check) => check.passed), measurement = measured(candidateId);
      totalSpend += selectedVerifier.costPerCandidate, ledger.push({ index: ledger.length + 1, candidateId, label: candidate.label, family: candidate.family, generationUnits: 1, verificationUnits: selectedVerifier.verificationUnits, cost: selectedVerifier.costPerCandidate, cumulativeSpend: totalSpend, accepted, score: measurement.score, checks }), accepted && (!selected || measurement.score < selected.score) && (selected = measurement);
    }
    let finalConfirmation = confirmation(selected?.id ?? baseline.id), status = selected ? "confirmation-failed" : "no-complete-attempt";
    return {
      revision: METHODS_REVISION,
      config: { strategy, verifier, budget },
      baseline,
      ledger,
      selected,
      confirmation: finalConfirmation,
      totalSpend,
      remainingBudget: budget - totalSpend,
      distinctFamilies: new Set(ledger.map((entry) => entry.family)).size,
      status: selected && finalConfirmation.passed ? "confirmation-passed" : status,
      recommendation: selected && finalConfirmation.passed && selected.score < baseline.score ? "candidate-for-further-testing" : "keep-baseline",
      improvement: selected ? { savedChecks: baseline.score - selected.score, ratio: (baseline.score - selected.score) / baseline.score, verifiedOnConfirmation: finalConfirmation.passed } : null,
      limits: methodsContract.limits
    };
  }
  function inspectNetwork(nodes, edgeText) {
    if (typeof nodes != "string" || typeof edgeText != "string" || nodes.length > 4e3 || edgeText.length > 4e3) return { status: "invalid", error: "Use text inputs of at most 4,000 characters each." };
    if (!/^\d+$/.test(nodes) || !Number.isInteger(Number(nodes)) || Number(nodes) < 3 || Number(nodes) > 8)
      return { status: "invalid", error: "Use 3–8 nodes, numbered from 0 to one less than the node count." };
    let count = Number(nodes), lines = edgeText.trim() ? edgeText.trim().split(`
`) : [], adjacency = Array.from({ length: count }, () => /* @__PURE__ */ new Set()), edges = [], seen = /* @__PURE__ */ new Set();
    for (let [index, line] of lines.entries()) {
      if (!/^\s*\d+\s+\d+\s*$/.test(line)) return { status: "invalid", error: `Line ${index + 1}: write two node numbers separated by a space.` };
      let [a, b] = line.trim().split(/\s+/).map(Number);
      if (a >= count || b >= count) return { status: "invalid", error: `Line ${index + 1}: a node is outside 0–${count - 1}.` };
      if (a === b) return { status: "invalid", error: `Line ${index + 1}: a node cannot connect to itself in a simple graph.` };
      let key = [Math.min(a, b), Math.max(a, b)].join(":");
      if (seen.has(key)) return { status: "invalid", error: `Line ${index + 1}: this undirected edge already exists; reversing it does not add a peer.` };
      seen.add(key), edges.push([a, b]), adjacency[a].add(b), adjacency[b].add(a);
    }
    let components = [], visited = /* @__PURE__ */ new Set();
    for (let root = 0; root < count; root++) {
      if (visited.has(root)) continue;
      let component = networkComponent(root, adjacency, visited);
      components.push(component);
    }
    let degrees = adjacency.map((peers) => peers.size), localPass = degrees.every((degree) => degree === 2);
    return { status: localPass && components.length > 1 ? "counterexample" : "not-counterexample", edges, degrees, components, localPass, connected: components.length === 1 };
  }
  function networkComponent(root, adjacency, visited) {
    let component = [root];
    visited.add(root);
    for (let cursor = 0; cursor < component.length; cursor++)
      for (let next of adjacency[component[cursor]])
        visited.has(next) || (visited.add(next), component.push(next));
    return component;
  }

  // methods-content.mjs
  var numberWords = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], listed = (values) => "[" + values.join(", ") + "]", tally = (values) => [...new Set(values)].sort((a, b) => a - b).map((value) => [value, values.filter((entry) => entry === value).length]), series = (parts) => parts.length < 2 ? parts.join("") : parts.slice(0, -1).join(", ") + " and " + parts.at(-1), tallyText = (values) => series(tally(values).map(([value, count]) => numberWords[count] + " " + value + (count > 1 ? "s" : ""))), sortExample = Object.freeze({ correct: [5, 2, 5], faulty: [3, 1, 2, 2] }), sortedOf = (values) => [...values].sort((a, b) => a - b), droppedOf = (values) => sortedOf([...new Set(values)]), lostText = (input, output) => series(tally(input).map(([value, count]) => [value, count - output.filter((entry) => entry === value).length]).filter(([, lost]) => lost > 0).map(([value, lost]) => numberWords[lost] + " " + value)), course = {
    title: "Problem-solving with AI",
    subtitle: "Experiments, verification, search and collaboration",
    intro: "A policy assistant gives an outdated cancellation period. Learn to investigate failures like this, test proposed repairs and decide when the evidence is enough to act.",
    // What the course assumes, what it leaves out and which pages are required (planning-03).
    entry: "Before you start, you should be able to read a short function and a failing test, and know that a language model turns a prompt into text. No statistics beyond counts, rates and averages is needed.",
    notCovered: "Not covered: training or fine-tuning models, prompt-writing techniques, formal statistics, and how to operate any particular agent product.",
    required: "The eight units are the course; take them in order. The checker and comparison workshops, additional practice and the build-planner project are optional, and each extends one or more units.",
    // The longer prepared investigation. It has its own page and its own notebook.
    project: {
      href: "studio.html",
      label: "Open the build-planner project",
      unit: "stopping",
      opening: "The build-planner project has a page and a notebook of its own. Its experiments use ideas from units 01 to 07, so starting after unit 07 is recommended; nothing is locked if you start earlier. Additional practice offers shorter exercises on experiments and evidence.",
      applies: "This unit is put to work in the build-planner project, where the allowance does not cover every experiment and you decide when to stop."
    },
    units: [
      {
        id: "framing",
        title: "Frame the decision",
        problem: "A policy assistant gives the wrong cancellation period even though the current document contains it. You need to decide whether to repair retrieval, change the prompt or leave the system alone.",
        goal: "Choose a first check whose result tells two explanations of a failure apart.",
        buildsOn: "Builds on: nothing earlier in this course.",
        paragraphs: [
          "Retrieval finds policy passages in stored documents and supplies them to the model alongside the user’s question and prompt instructions. Those passages are the model’s context. The model generates an answer from that context. An AI assistant uses a model to produce answers; an agent can also use tools and take steps toward a task. When the policy assistant gives 30 days instead of 14, you can trace that one answer through retrieval and generation, which a request to “make the agent better” does not let you do.",
          "A contract describes the required behavior, inputs and constraints. A hypothesis is a possible explanation of an observation. An experiment is a deliberate change or measurement that helps distinguish explanations. Keep these separate: “must quote the current policy” is one requirement in the contract; “the answer says 30 days instead of 14” is the observation; “the old policy was retrieved” is a hypothesis. Capturing the passages sent to the model is a check that can distinguish that hypothesis from a generation failure.",
          "A useful hypothesis predicts something you can inspect. If retrieval is responsible, the wrong policy version should appear in the supplied context. If answer generation is responsible, the correct passage may be present while the model still misinterprets it. The same incorrect answer is compatible with both explanations.",
          "Choose a discriminating check: plausible results should lead to different next actions. Inspecting the actual retrieved passages can separate those hypotheses. Asking for ten more explanations may produce more text without reducing the uncertainty that matters.",
          "Confirmation tests a stated prediction. Before running it, record what you will change or inspect, the expected observation, what must stay unchanged and what each outcome means. For the policy check, inspect the supplied document revision while keeping the query and application revision fixed. An old document points toward retrieval; a current passage with a wrong answer points toward generation. Exploration is different: a profiler (a tool that records where a program spends its time) or an unfamiliar log may reveal something you could not predict. Explore freely, then state a new prediction before calling a later run confirmation.",
          "Keep the smallest useful record: observation, question, check, result, next action. When a result surprises you, record it beside the original prediction and leave the prediction as written. If you rewrite the prediction after seeing the result, you can no longer tell whether you discovered an explanation or tested one."
        ],
        example: { title: "Worked example · a stale policy answer", paragraphs: [
          "The UI displays policy revision 7. The answer says “30 days”; revision 7 says “14 days.” You record two hypotheses: an old document reached the model, or the model misread the current document. Your check captures a trace: a record of document IDs, revisions and the exact context sent by the real application. The retrieval service can reuse a saved document from a cache rather than fetch it again.",
          "The trace contains revision 6. This supports investigating retrieval or caching before rewriting the answer prompt. It does not yet identify which component supplied revision 6. Your next check traces that document through the cache boundary. If the trace had contained revision 7, you would instead test interpretation using that same context."
        ] },
        exercise: {
          revision: 2,
          prompt: "A translation feature replies in French to some users who chose Spanish. Either their language setting is lost before the request reaches the model, or the model ignores the language it is given. Which first step tells these two explanations apart?",
          options: [
            { id: "instruct", label: "Add “answer in the user’s chosen language” to the model instruction, then watch whether complaints stop.", feedback: "If complaints stop, you still do not know which explanation held, and a lost setting could keep breaking other features. Observe what the requests carry before changing the instruction.", teaches: 3 },
            { id: "payload", label: "Log the language field in the affected users’ model requests and compare it with their own saved setting.", feedback: "This looks at the handoff between the settings and the model. A request that already says French points upstream; a request that says Spanish with a French reply points to the model, which you then test with that exact request." },
            { id: "resample", label: "Send fifty new sentences to the model with Spanish selected and count how many replies come back in French.", feedback: "Your test requests may not follow the affected users’ path, so this can test the model explanation but cannot show what those users’ requests contained.", teaches: 2 }
          ],
          supported: "payload",
          reasonPrompt: "Name one result of the step you chose that would point to a lost setting and one that would point to the model.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "A voice assistant sets some alarms for the wrong hour. Either the spoken time is transcribed wrongly before the scheduler gets it, or the scheduler misreads a correct time. Which step tells these apart?",
            options: [
              { id: "habit", label: "Log the alarm hour in the affected users’ schedules and compare it with their usual wake-up time.", feedback: "The stored alarm is the end of the chain, and a usual wake-up time is not what anyone asked for. This confirms the symptom without showing where the wrong hour entered.", teaches: 2 },
              { id: "saved", label: "For each wrong alarm, play the recording beside the time text the scheduler was handed.", feedback: "This observes the handoff. A wrong time in the scheduler’s input points to transcription; a correct time with a wrong alarm points to the scheduler." },
              { id: "switch", label: "Move to a different speech-recognition service for a week and see whether wrong alarms drop.", feedback: "Fewer wrong alarms would not say which explanation held, and switching services is costly before you know transcription is at fault.", teaches: 3 }
            ],
            supported: "saved"
          }
        },
        sources: []
      },
      {
        id: "verification",
        title: "Build a checker you can trust",
        problem: "A sorting program can return ordered values while dropping some of the input.",
        goal: "Decide what a checker’s result supports, and choose the known cases that show whether it can detect a failure.",
        buildsOn: "Builds on: unit 01, a check whose result tells explanations apart.",
        paragraphs: [
          "A verifier tests whether a proposed answer meets the requirements and returns a verdict, such as pass or fail. The checker workshop uses “checker” for the same thing. An oracle supplies the expected answer. Both can be ordinary programs. For a small scheduling problem, an oracle can enumerate every legal schedule and compare the candidate with the best one. Enumeration is too expensive for production-sized inputs, and the oracle is still useful on the small ones.",
          "An invariant is a condition that must remain true across valid operations. Sorting must preserve the count of every input value, as well as produce ordered output. Checking order alone accepts an empty array. A performance score cannot compensate for a violated correctness requirement.",
          "When exact answers are expensive, test relationships between related inputs. This is metamorphic testing. Permuting a sorting input should leave its sorted values unchanged; inserting one additional value should add exactly that value to the result. These checks expose some defects, but they do not replace a complete contract or prove correctness.",
          "Test the checker itself with controls. A control is a case whose correct verdict you already know. Give the checker a known-valid output, a known-invalid output and a candidate you have made defective on purpose. Also test ranking: if your selection metric says a known-worse result is better, generating more candidates will optimize the wrong thing.",
          "Independence is about the failure you are trying to detect. Two implementations that use the same broken parser can agree perfectly. To check parsing, bypass it and inspect the raw input independently. A second model gives another reading, but you cannot assume its errors are independent of the first model’s: both may have been given the same misleading input.",
          "A verifier can return three verdicts: pass, fail or unknown. Unknown means the evidence it received cannot decide either way, for example when a required input never loaded. Establish identity and coverage before interpreting a score: which revision ran, which inputs were consumed, how many required cases produced outputs, and what was excluded? A zero-error report with zero loaded cases is unknown or failed coverage, not evidence of success.",
          "Match the strength of the claim to the check. Finite cases support a bounded conclusion: a sort that passes 1,000 random arrays supports “no failure on these 1,000 inputs”, not “correct for every input”. A proof needs an argument covering all permitted cases. For numerical checks, use justified error bounds. If a result of 0.98 ± 0.03 is compared with an acceptance threshold of 0.97, the uncertainty crosses the threshold, so record inconclusive rather than choosing a tolerance that makes it pass."
        ],
        // I2 and finding 9 (misconceptions-08): a correct check on another input comes first, then the wrong
        // check to evaluate; the explanation opens after both example items are committed.
        example: { title: "Worked example · a sorting benchmark", paragraphs: [
          `A correct check first. A candidate sorts ${listed(sortExample.correct)} and returns ${listed(sortedOf(sortExample.correct))}. The check confirms that each adjacent pair is in order. It then counts how often each value appears in the input and in the output, which is called a multiset check: ${tallyText(sortExample.correct)} in each. Both parts pass, so this output meets the sorting contract.`,
          `Evaluate this. A teammate tests a candidate sort. For input ${listed(sortExample.faulty)} it returns ${listed(droppedOf(sortExample.faulty))}. The teammate’s verifier checks that each adjacent pair is in order, reports pass, and the teammate accepts the candidate.`,
          `Every adjacent pair is ordered, so the order-only check passes, but ${lostText(sortExample.faulty, droppedOf(sortExample.faulty))} is gone. Taking a value out of an ordered list leaves the rest in order, so no order check can see the loss. The multiset check from the first example does: the input holds ${tallyText(sortExample.faulty)}, and the output holds ${tallyText(droppedOf(sortExample.faulty))}. A candidate that always returns an empty array makes a cheap negative control: if the checker passes it, the checker is incomplete.`,
          "For short arrays, compare against a separately written reference and enumerate duplicates, negatives and empty inputs. Exercise large arrays separately for performance. If the candidate and the reference both remove duplicates before sorting, their agreement can’t establish that the original contract was kept."
        ] },
        exercise: {
          revision: 2,
          prompt: "A verifier for a unit-conversion function passes an output when it is a positive number with a unit label. A candidate converts 5 miles to “5 km”, and the verifier passes it. What should you do before trusting this verifier on the next 200 candidates?",
          options: [
            { id: "known", label: "Give it pairs with known answers, like 5 miles → 8.047 km, and check whether it rejects “5 km”.", feedback: "A known-correct pair and a known-wrong output test the verifier itself. If it still passes “5 km”, it cannot detect a wrong value, whatever its pass rate on the 200 candidates." },
            { id: "format", label: "Tighten the verifier so each output must have two decimal places and a lowercase unit label.", feedback: "“5.00 km” would still pass. A stricter format check says nothing about whether the number is the right conversion.", teaches: 3 },
            { id: "volume", label: "Run the verifier on all 200 candidates and use their pass rate as a measure of conversion quality.", feedback: "The pass rate counts outputs this verifier accepts, and it has already accepted a wrong conversion. A high rate here measures formatting, not correctness.", teaches: 3 }
          ],
          supported: "known",
          reasonPrompt: "Describe one deliberately wrong output you would give this verifier, and what it should report if it works.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "A verifier for a date parser passes any output written as YYYY-MM-DD. A candidate turns “03/04/2026”, written day first, into 2026-03-04, and the verifier passes it. What should you do before relying on this verifier?",
            options: [
              { id: "calendar", label: "Make the verifier also reject impossible dates such as 2026-02-30 or 2026-13-01.", feedback: "2026-03-04 is a real date, so the swapped month still passes. A stricter shape check cannot tell which month was meant.", teaches: 3 },
              { id: "pairs", label: "Plant the swapped output for a date you know, 2026-04-03, and see whether the verifier fails it.", feedback: "A known-wrong output with a known-correct answer beside it tests the verifier itself. If it still passes the swap, it cannot detect this defect." },
              { id: "accepts", label: "Give it pairs with known answers, like 25/12/2026 → 2026-12-25, and check whether it accepts them.", feedback: "Correct outputs pass any verifier that accepts the YYYY-MM-DD shape. Only a known-wrong output, such as the swapped 2026-03-04, shows whether it can fail anything.", teaches: 3 }
            ],
            supported: "pairs"
          }
        },
        sources: [
          { title: "Boost: evaluation and evidence · Michael Habib", url: "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/evaluation.md" }
        ]
      },
      {
        id: "search",
        title: "Search for a better answer",
        problem: "An assistant has written a function that fails a test. You could generate another candidate (a proposed implementation), revise this one using the failure, or improve how you check candidates.",
        goal: "Work out from a candidate pool and its test results whether generation or selection is holding the search back.",
        buildsOn: "Builds on: unit 02, verifiers and testing them with known verdicts.",
        paragraphs: [
          "Work a system does while answering a task, after its model has been trained, is called inference-time compute. It can include longer reasoning, tool execution and selection as well as model calls. More calls alone do not tell you which step improved the result.",
          "Sampling generates several candidates. Best-of-N keeps the candidate that a selection rule ranks highest, for example the one with the best verifier score. Self-consistency instead samples several reasoning paths, the written steps a model produces before its final answer, and keeps the most common answer: ask the same question five times for a number and keep the number that appears most often. Agreement can help on some tasks, but it cannot independently validate a shared wrong assumption.",
          "Refinement starts from a candidate and changes it using feedback. A compiler error, failing test or counterexample (an input that exposes a violated requirement) tells the next attempt something new. Repeating “check your work” without new evidence may change the wording while leaving the defect.",
          "Separate candidate coverage from selection quality. If candidates are independent and each has the same correctness probability p, the chance that at least one of N candidates is correct is 1 − (1 − p)^N. For example, p = 0.25 and N = 4 gives 1 − 0.75^4, about 68%. This describes the pool, not the selected answer. A perfect selection rule could recover that correct answer whenever it exists; a real one may miss it. Shared errors also break the independence assumption.",
          "Candidate errors may be correlated because all attempts share the same prompt, missing document or mistaken representation. A weak verifier may prefer confident but invalid candidates. Increasing N then creates more opportunities to exploit the verifier. In the search lab below, change both candidate diversity and verifier quality, and predict which bottleneck the extra effort can address."
        ],
        example: { title: "Worked example · four code candidates", paragraphs: [
          "The contract for this task says duplicate records must be kept. Four implementations all pass the visible examples. Three of them discard duplicate records and one keeps them. The selection rule scores style and prefers the shortest of the three incorrect implementations. Generating twelve more versions won’t give the selection rule the duplicate requirement it is missing.",
          "Spend the next unit of effort on a duplicate-preservation check. Then compare materially different valid candidates. If every candidate still fails, broaden generation or change the representation. If several pass but the selection rule picks a failure, repair the rule. These observations call for different interventions."
        ] },
        exercise: {
          revision: 2,
          prompt: "An assistant wrote five candidate fixes for a failing date function. An independent test suite reports: A fails 2 tests, B passes all 14, C fails 5, D passes all 14, E fails 1. The selection rule picked E. Where should the next unit of effort go?",
          options: [
            { id: "generate", label: "Generate twenty more candidates with a more varied prompt and select from the larger set.", feedback: "B and D already pass every test, so generation has done its job here. More candidates give the same selection rule more chances to pick a failure.", teaches: 3 },
            { id: "refine", label: "Give candidate E the output of its one failing test and ask the assistant for a revised version.", feedback: "A revised E might pass, but B and D already do. The rule that put E first is still in place and would choose the next candidate the same way.", teaches: 3 },
            { id: "select", label: "Check the selection rule against candidates with known results and fix it before picking again from these five.", feedback: "B and D pass all 14 tests, yet the rule picked E, which fails one. The rule ignored a passing candidate, so check and repair selection before trusting its next pick." }
          ],
          supported: "select",
          reasonPrompt: "Name one result that would show selection is the limiting factor and one that would show generation is.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "An assistant wrote four summaries of a contract. A clause checker reports: summary 1 misses one required clause, 2 has all clauses, 3 misses two, 4 has all clauses. The selection rule picked summary 3, the shortest. What should change first?",
            options: [
              { id: "audit", label: "Check the clause checker against summaries with known clauses and fix it before picking again.", feedback: "The clause checker already told complete summaries from incomplete ones. The rule picked 3 in spite of its report, so the rule is what failed.", teaches: 3 },
              { id: "more", label: "Ask for ten more summaries and let the current rule choose among all fourteen.", feedback: "Summaries 2 and 4 already have every clause. More candidates give the rule that picked 3 more chances to pick another incomplete one.", teaches: 3 },
              { id: "rule", label: "Let missing clauses rule a summary out, then confirm the new pick is 2 or 4.", feedback: "Complete summaries exist and the rule passed over them, so selection is what failed. Confirming the new pick on these four tests the repair before you rely on it." }
            ],
            supported: "rule"
          }
        },
        sources: [
          { title: "Self-Consistency · Wang et al.", url: "https://arxiv.org/abs/2203.11171" },
          // Finding 13 (ai-content-03): no paragraph cites these three any more, so each says what it is for.
          { title: "Reflexion · Shinn et al.", url: "https://arxiv.org/abs/2303.11366", note: "Further study: keeping written feedback across refinement attempts. No paragraph above depends on it." },
          { title: "Tree of Thoughts · Yao et al.", url: "https://arxiv.org/abs/2305.10601", note: "Further study: search over intermediate steps, which this unit does not teach." },
          { title: "Scaling LLM Test-Time Compute · Snell et al.", url: "https://arxiv.org/abs/2408.03314", note: "Further study: how the best use of inference-time compute depends on the problem. No paragraph above depends on it." }
        ]
      },
      {
        id: "algorithms",
        title: "Search over programs and representations",
        problem: "A packing service assigns items to containers of fixed capacity. To use fewer containers, you could tune its current rule or try a different packing algorithm.",
        goal: "Decide whether a candidate may replace the current implementation: check that it meets every requirement before comparing its score, and keep the best checked version.",
        buildsOn: "Builds on: unit 02 (verifiers) and unit 03 (candidates and selection rules).",
        paragraphs: [
          "A search space is the set of alternatives your system can express. Changing a number inside one heuristic (a practical rule for choosing a solution) explores a narrow space. Changing the data structure, decomposition or algorithm explores a different space. A representation is the form a candidate takes, such as a number to tune, a function body or a sequence of machine instructions. It determines which changes are easy to propose and which remain invisible.",
          "Start with a working baseline, the implementation used for comparison, and a contract that the caller owns, so that no candidate can change the requirements. Measure where time is spent before assuming the packing algorithm is the bottleneck. Converting data for storage or accessing the database may take longer than choosing containers. Measure the operation the user waits for.",
          "Separate feasibility from the objective. Feasibility means every item is assigned exactly once and no container exceeds capacity. The objective might be fewer containers. Never let an infeasible candidate win a comparison or replace the incumbent; otherwise omitting the largest item can look like an improvement. A labeled infeasible intermediate may guide the next proposal when a repair or justified progress measure connects it to a valid candidate.",
          "Keep the best checked implementation as the incumbent. Generate candidates in isolated copies, evaluate them and retain source plus results. A search round can fail without losing the incumbent. A candidate pool can preserve several useful approaches rather than repeatedly modifying a single favorite. The systems listed under Sources use different mechanisms: some retain evaluated programs, while the assembly-search system trains an agent to construct instructions. They do not show that a small search will reproduce their results.",
          "Pick candidates that differ in algorithm. Compare a greedy rule (one that places each item in the first container that fits and never revisits the choice), exhaustive search (an exact method that tries every assignment, practical here only on small inputs) and a different heuristic when their tradeoffs matter. Varying adjectives in the same prompt is not evidence of different algorithms. Before you replace the incumbent, keep the cases where the candidate did worse and retest the integration."
        ],
        example: { title: "Worked example · packing capacity-10 containers", paragraphs: [
          "Items arrive as 6, 6, 4, 4. A next-fit rule that never revisits an earlier container uses three: [6], [6, 4], [4]. A first-fit rule revisits available capacity and uses two: [6, 4], [6, 4]. The total size is 20, so two is also a lower bound for this particular input.",
          "This demonstrates a policy difference on one input: both rules represent a solution as containers of items, but choose containers differently. A different representation would encode an assignment vector, with one container ID per item; the checker would still need to reconstruct loads and enforce capacity. It doesn’t show that first-fit is always better. Have the checker track each item by identity, then try other arrival orders and larger workloads. Keep the simpler incumbent if the alternative fails the full acceptance rule."
        ] },
        exercise: {
          revision: 2,
          prompt: "A generated route planner shortens the average delivery route by 12% on last month’s 400 orders. On 3 of them it skips a stop that has a delivery time window. The contract requires every stop to be visited inside its window. What should happen to this candidate?",
          options: [
            { id: "penalize", label: "Accept it with a cost added for each skipped stop, as long as its total cost still comes out lower.", feedback: "A cost for skipped stops lets a large enough saving pay for breaking a hard requirement. The contract has no price for a missed stop.", teaches: 2 },
            { id: "split", label: "Use it for orders without time windows and keep the current planner for orders that have them.", feedback: "That is a new contract the caller has not agreed to, and three failures do not show the planner is correct elsewhere. A narrower use needs its own agreement and evaluation.", teaches: 1 },
            { id: "keep", label: "Keep the current planner and save the 3 failing orders as cases any later candidate has to pass.", feedback: "An infeasible candidate does not compete on route length. The 3 orders join the cases every later candidate must pass, so its savings count only once it visits every stop inside its window." }
          ],
          supported: "keep",
          reasonPrompt: "Name one materially different candidate worth exploring and the first thing you would check about it.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "A generated image compressor makes files 30% smaller on a test set but drops the color profile from 5 of 200 images. The format contract requires the color profile to be kept. What should happen to the candidate?",
            options: [
              { id: "current", label: "Reject it for now; any later compressor has to keep the profile on those 5 images first.", feedback: "The candidate is infeasible, so its saving does not count yet. The 5 images join the cases every later candidate must pass before its size is compared." },
              { id: "mixed", label: "Keep the current compressor and use the candidate for the 195 images that kept their profile.", feedback: "You cannot tell in advance which images will lose their profile, and a narrower use is a new contract the caller has not agreed to.", teaches: 1 },
              { id: "weight", label: "Score size at 90% and profile loss at 10%, then adopt whichever version scores higher.", feedback: "A weighted score lets enough size saving buy a broken requirement. The contract does not allow trading the color profile for size.", teaches: 2 }
            ],
            supported: "current"
          }
        },
        sources: [
          { title: "Boost: algorithm improvement · Michael Habib", url: "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/algorithm-improvement.md" },
          { title: "FunSearch · authors’ explanation", url: "https://deepmind.google/blog/funsearch-making-new-discoveries-in-mathematical-sciences-using-large-language-models/", note: "Uses evaluated programs and a retained program population to guide later proposals." },
          { title: "AlphaEvolve · authors’ explanation", url: "https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/", note: "Uses evaluators and a program database to guide program evolution." },
          { title: "AlphaDev · authors’ explanation", url: "https://deepmind.google/blog/alphadev-discovers-faster-sorting-algorithms/", note: "Trains an agent to build assembly programs one instruction at a time, using correctness and latency rewards with neural-network-guided tree search; this is not the retained-program-population mechanism above." },
          { title: "Boost: discovery practice · revision 4b9531f6", url: "https://github.com/itsHabib/skills/blob/4b9531f6370b7aa906d977d8affa4b0556ac256b/skills/boost/references/discovery.md", note: "The optional network practice adapts claim scope, representation changes, counterexamples and evidence labels from this newer reference." }
        ]
      },
      {
        id: "delegation",
        title: "Delegate a checkable question",
        problem: "A queue worker sometimes runs the same job twice. You could ask a helper to find a sequence of retries, allowed by the rules, that reproduces the failure.",
        goal: "Decide what to give a helper so its diagnosis is independent of yours and its answer can be checked.",
        buildsOn: "Builds on: unit 01 (separating explanations) and unit 02 (checking evidence before trusting it).",
        paragraphs: [
          "Delegation is useful when a helper can resolve a specific uncertainty or do a separable task. Define that contribution before choosing a role such as “senior reviewer.”",
          "Give the helper the question, so it knows what answer ends the task; the relevant source and raw observations, so it can check them itself; exact input versions, so its result applies to the build you run; the files it owns, so two people do not edit the same file; a resource limit, so the work stops; and the artifact you expect back, so you can check it. Tell the helper what may change and what must remain frozen. A concrete return might be an executable counterexample plus the command that reproduces it.",
          "A fresh diagnosis needs a context that doesn’t contain your explanation. Give the helper the contract and the raw evidence, including every fact needed to solve the problem, and leave out the cause you favor. If you send your explanation and ask for criticism, you are asking for a proposal review, which is useful but is a different experiment.",
          "Parallelize complementary work. One helper can derive an invariant while another constructs a counterexample. Two helpers editing the same state machine can create integration conflicts and invalidate each other’s tests. Keep ownership explicit and do useful independent work while they run.",
          "A handback is what the helper returns. Treat it as evidence to inspect, not an authority to obey. Reproduce the result through the actual caller, verify the revision and check whether the helper changed the verifier. A convincing report from a different build can be irrelevant to the current decision.",
          "Integrate each substantive finding as accepted, rejected or deferred, with the evidence and consequence. You delegated the work, so you stay responsible for the combined result. If a helper is interrupted, preserve partial artifacts and the unresolved question rather than silently repeating the whole assignment."
        ],
        example: { title: "Worked example · a duplicate job execution", paragraphs: [
          "A queue worker occasionally executes a job twice. Workers claim a job by taking a lease, a claim that expires after a set time. Give a fresh helper the lease rules and event trace, asking for the shortest permitted schedule that duplicates the effect. Separately, inspect whether the storage layer offers an atomic conditional update. Neither assignment needs the other’s conclusion to begin.",
          "The helper returns a schedule in which the first worker finishes the job after its lease has expired. Replay that schedule against the exact implementation. If it reproduces, accept the counterexample, and test any repair against the same delayed-completion schedule. Adding retries would not pass that test, because the first worker still acts as the owner after its lease has ended."
        ] },
        exercise: {
          revision: 2,
          prompt: "You suspect two payment retries raced and caused a double charge. You want a helper to diagnose it without being steered by your suspicion. Which brief should you send?",
          options: [
            { id: "facts", label: "The payment code, the charge log, the retry settings and a request for a replayable double charge.", feedback: "This gives every fact the task needs without your explanation, and asks for something you can check. Replay the returned sequence against the real code before accepting it." },
            { id: "theory", label: "The payment code, the charge log, the retry settings and your note that the two retries raced.", feedback: "Your note points the helper at your explanation. That is a useful review of your idea, but the helper is no longer diagnosing from the evidence alone.", teaches: 2 },
            { id: "short", label: "A one-line description of the double charge and permission to look at whatever the helper thinks matters.", feedback: "Leaving out the code and log does not make the diagnosis independent; it makes it guesswork. Withhold your explanation, not the facts the task needs.", teaches: 2 }
          ],
          supported: "facts",
          reasonPrompt: "Write the artifact you want back and one boundary the helper must not change.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "A nightly report sometimes shows yesterday’s totals. You think a timezone bug is to blame, and you want an independent second look. What do you send the helper?",
            options: [
              { id: "timezone", label: "The report code, the run log, the schedule settings and your note that a timezone is to blame.", feedback: "Your note points the helper at your explanation. That is a useful review of your idea, but the helper starts from your theory rather than from the evidence.", teaches: 2 },
              { id: "symptom", label: "The sentence “the report is sometimes stale” and read access to the production database.", feedback: "Without the code and the bad runs, the helper has to guess. Withholding your theory does not mean withholding the facts.", teaches: 2 },
              { id: "runs", label: "Timestamps of three stale and three good runs plus the report code; ask what separates them.", feedback: "This gives the facts without your theory, so the diagnosis starts from the evidence. Replay whatever the helper says separates the runs before accepting it." }
            ],
            supported: "runs"
          }
        },
        sources: [
          { title: "Boost: helper missions and handback · Michael Habib", url: "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/helpers.md" }
        ]
      },
      {
        id: "comparison",
        title: "Measure whether the method helped",
        problem: "A three-agent review finds more defects than one review pass. The extra calls or time could explain the gain.",
        goal: "Separate a useful result from evidence that your workflow caused an improvement.",
        buildsOn: "Builds on: unit 02 (controls and coverage) and unit 03 (choosing among candidates).",
        paragraphs: [
          "To test whether the workflow itself helped, compare it with ordinary work given comparable resources. A stronger model or additional tools can also change the result.",
          "Define ordinary effort as a serious baseline: the same model and tools, comparable total resources, and reasonable retries or feedback. Compare on the same tasks. Count the effort on both sides: intake, generation, failed attempts, helpers, selection, verification and integration. Parallel execution may reduce elapsed time while increasing total compute.",
          "When you compare several candidates, reuse one validated scorer, a program that applies the same scoring rules to every candidate. Keep its required roster, the fixed list of cases every candidate must answer, and its reference answers independent of the candidate. Name the quantity and units: an invoice total in whole cents is different from a parcel weight in whole grams. Replay a retained earlier result, or use controls with known answers; then plant a nonzero error and check that it changes the score. Reordering outputs should not change which answer belongs to which ID. Agreement with an earlier score checks the replay, not whether the reference itself is correct.",
          "A paired comparison evaluates both approaches on each task, so you can inspect the difference task by task as well as the overall score. Before the run, declare the acceptance rule: what one scored case is, which cases are required, which are excluded, how case scores combine into the overall score, and what result counts as an improvement. You fix it in advance because an overall improvement can hide a severe regression on one required workload, and a rule written after the results can be bent to excuse it.",
          "The denominator of an accuracy figure is the number of cases it divides by; derive it from the required roster, not from the outputs that came back. Mark an absent output MISSING and keep its ID in the report; reject duplicate or unexpected IDs before scoring. Report both the overall result and each relevant group, such as digital and scanned invoices, with their counts. Group labels do not make cases statistically independent. Compare costly failures by identity: fixing one old failure while introducing another can leave the count unchanged. Apply the rule fixed before the run, including any allowed tradeoffs.",
          "Development cases are the cases whose results you look at while choosing prompts, repairs and candidates. A holdout is a separate set whose results are withheld until the final evaluation, so they cannot influence those choices. Once a holdout failure influences a repair, it becomes development evidence. Preserve the original failure and use fresh cases for the next confirmatory claim. Freezing another candidate version does not make previously revealed cases fresh again.",
          "Selection bias appears when you report the best of many noisy measurements as if it were an ordinary result. Cawley and Talbot analyze how optimizing a finite-sample selection criterion can overfit that criterion. Here the practical risk is choosing among many prompts or workflows using the same small score sheet, then reporting that sheet as independent evidence.",
          "Match conditions that could change the result: input versions, effective calls, model configuration, tool access and measurement environment. Repeat when variability could reverse the decision. Record missing evidence and uncertainty. Two runs with the same score don’t tell you how much the score can vary.",
          "Make a decision the evidence supports. You may adopt a useful repair while leaving method superiority unproven. You may also keep ordinary effort when a complicated workflow ties it. A negative result can save ongoing cost if you preserve enough detail to explain where the added work failed to help."
        ],
        example: { title: "Worked example · comparing review workflows", paragraphs: [
          "A three-agent review finds 9 of 10 seeded defects. A single pass finds 6. But the team consumed four times the total model effort, including consolidation. That result establishes performance under different budgets; it does not isolate the value of delegation.",
          "Give ordinary review a comparable total budget with additional attempts and the same tools. Use paired, previously unseen changes with defects hidden from both workflows. Report detected defects, false alarms and all effort. If the richer baseline also finds 9, the claim that the team structure caused the gain is unsupported."
        ] },
        exercise: {
          revision: 4,
          prompt: "A team tried 25 prompt wordings for a support-ticket classifier on the same 40 tickets and kept the best. It classified 37 of 40 correctly (92.5%); the old prompt classified 34 of 40 correctly (85%) in one run. What does this result support?",
          options: [
            { id: "observed-gain", label: "The new wording is 7.5 percentage points better, and that gap can be reported as the expected improvement.", feedback: "The 92.5% is the best of 25 tries on the same 40 tickets, so part of the gap can come from picking the luckiest wording. It is not an unbiased estimate of the gain.", teaches: 6 },
            { id: "fresh-confirm", label: "The new wording is promising; freeze it and test both prompts on tickets neither has seen.", feedback: "Choosing among 25 wordings used these 40 tickets as development data. Freeze the winner and test both prompts on fresh tickets, with the same model and effort, before claiming a gain." },
            { id: "stop-noise", label: "The gap is noise, since 40 tickets are too few, so keep the old prompt and stop testing.", feedback: "Selection makes the gain uncertain, not zero. A fresh comparison can still show a real improvement; stopping now discards a promising candidate without evidence.", teaches: 5 }
          ],
          supported: "fresh-confirm",
          reasonPrompt: "Name one condition the evaluation you chose must hold equal to be fair, and one kind of failure an average score could hide.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "A team ran 12 versions of a workflow that drafts refund replies on the same 60 customer emails, kept the version that scored highest, and reports its 88% as the workflow’s accuracy. What does the 88% support?",
            options: [
              { id: "repeat-development", label: "The winning version is promising; freeze it and rerun it on the 60 emails to confirm the 88%.", feedback: "Rerunning on the emails that picked the winner checks repeatability, not accuracy. Those 60 emails are now development data.", teaches: 5 },
              { id: "fresh-mail", label: "The 88% helped choose the winner, so it may overstate accuracy; test it on new emails.", feedback: "Choosing among 12 versions used the 60 emails as development data. New emails give an estimate the choice did not influence." },
              { id: "more-variants", label: "Twelve versions are too few; trying more versions on these emails would make the 88% reliable.", feedback: "Trying more versions on the same emails makes the selection bias larger, not smaller.", teaches: 6 }
            ],
            supported: "fresh-mail"
          }
        },
        sources: [
          { title: "Boost: evaluation and evidence · Michael Habib", url: "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/evaluation.md" },
          { title: "Boost: reuse one scorer · Michael Habib", url: "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/algorithm-improvement.md#reuse-one-scorer-when-the-comparison-recurs" },
          { title: "Boost: candidate search and selection · Michael Habib", url: "https://github.com/itsHabib/skills/blob/9de51d893eb3681aab912c31424de9371775eaa3/skills/boost/references/recipes.md#8-candidate-search-and-selection-trust-the-evaluator-first" },
          { title: "Selection bias in performance evaluation · Cawley and Talbot", url: "https://www.jmlr.org/papers/v11/cawley10a.html" }
        ]
      },
      {
        id: "stopping",
        title: "Choose the next check and when to stop",
        problem: "You have limited time to decide whether to replace a working implementation.",
        goal: "Choose the check whose result could change the decision in the time you have, and keep useful work when time runs out.",
        buildsOn: "Builds on: unit 01 (checks that change a decision) and unit 04 (keeping the checked incumbent).",
        paragraphs: [
          "Choose checks whose results could change that decision, and reserve enough time to verify any replacement. Count the resources that constrain the task: elapsed time, total compute, money, memory, storage and access to shared machines. Use observable units and record unmeasured quantities as unknown.",
          "Value of information is how much better you expect your decision to be with a piece of evidence than without it. You estimate it before paying for the evidence. It is not the amount of interesting information a test produces. A check that cannot change any available action has little decision value, even if its output is detailed.",
          "In a simplified decision model, a check is worthwhile when its expected avoided loss exceeds its cost. That comparison depends on uncertain estimates: the chance of a decision-changing result, the consequences of acting incorrectly and the reliability of the check. Do not manufacture precise probabilities because an equation has a blank to fill.",
          "Choose among concrete next checks. A ten-minute trace may distinguish two likely causes while a two-hour benchmark measures an irrelevant optimization. If you cannot estimate probabilities, compare plausible outcomes qualitatively: which test could eliminate a costly wrong action, and which alternatives remain afterward?",
          "Define stopping conditions before an expensive round: verified acceptance, exhausted budget, a settled decision, or a specific blocker. Include a rule for repeated attempts that add no discriminating evidence. Stop the unproductive branch; ordinary implementation or a narrower deliverable may still be possible.",
          "Keep the incumbent and the partial evidence available whenever work stops or changes hands. Record the unresolved question, the attempts you invalidated and the next useful check. In the 20-minute example below, a report that says “time ran out” without the data-loss result leaves the next person to rerun the check. If the check was interrupted, record the data-loss question as untested, not as passed or failed.",
          "Authority and evidence are separate. An experiment can support a deployment decision without authorizing deployment. Decide what the system may do automatically, what requires a human and what it must never change to improve its score. Resource pressure does not make those boundaries disappear."
        ],
        example: { title: "Worked example · a last diagnostic check", paragraphs: [
          "You have 20 minutes left before deciding whether to replace a working implementation with a candidate. One check costs 5 minutes and can reveal a suspected data-loss defect in the candidate. Another costs 15 minutes and may refine the estimate of the candidate’s small timing advantage. The data-loss result could rule the candidate out entirely, so that check has priority for this decision.",
          "Run the defect check, preserve its result and use the remaining time to integrate or retain the incumbent. If the result is inconclusive, report that uncertainty. Do not spend the last minutes generating another candidate that you cannot verify."
        ] },
        exercise: {
          revision: 2,
          prompt: "In 30 minutes you must decide whether tonight’s batch job switches to a new database driver. One check takes 10 minutes and shows whether the driver loses rows when the network drops briefly. Another takes 25 minutes and measures whether it is 3% or 5% faster. Which do you run?",
          options: [
            { id: "measure", label: "The 25-minute speed measurement, since faster batch runs are the reason for switching.", feedback: "Measuring the speed gain leaves the suspected data-loss failure unchecked and only five minutes to act. Check whether the driver loses rows before spending most of the remaining time refining its timing.", teaches: 1 },
            { id: "ship", label: "Neither: switch tonight and watch the first batch run, since both checks cost time you need.", feedback: "Watching production turns a 10-minute check into a live data-loss risk. A cheap check that can rule the driver out is worth its time before the switch.", teaches: 3 },
            { id: "blip", label: "The 10-minute network-drop test, keeping the rest of the half hour to act on what it shows.", feedback: "Lost rows would rule the driver out, so this result can change the decision, and it leaves time to act. If no rows are lost, consider replacement against the remaining release requirements and authority, with untested risks recorded; the speed figure can wait." }
          ],
          supported: "blip",
          reasonPrompt: "Name the result of the check you chose that would change your decision, and what you would do then.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "An automated search for a faster sorting function is at hour 9 of a 10-hour limit. The last two rounds found nothing faster than the best function so far, which passes the correctness checks. Checking a new function takes 30 minutes. What should you do with the last hour?",
            options: [
              { id: "round", label: "One more 45-minute search round, keeping the last 15 minutes to check what it finds.", feedback: "Two flat rounds give no sign another one will help, and 15 minutes is not enough to check a new function.", teaches: 4 },
              { id: "newest", label: "Hand back the function from the final round, since it is the most recent result of the search.", feedback: "A newer function is not a better one. The best function so far is faster and has passed the correctness checks.", teaches: 5 },
              { id: "stop", label: "Stop and hand back the best checked function, its timings and the idea worth trying next.", feedback: "Two flat rounds give no sign the last hour will help. Handing back the checked best keeps useful work and makes the next step concrete." }
            ],
            supported: "stop"
          }
        },
        sources: []
      },
      {
        id: "workflow",
        title: "Design your own workflow",
        problem: "Choose a real problem and write a workflow specification that another person could run.",
        goal: "Choose the strongest starting specification for a workflow, then write your own and check that each part names the evidence it depends on.",
        buildsOn: "Builds on: units 01 to 07; this unit combines them into one specification.",
        paragraphs: [
          "Define what runs next, what evidence permits that step and when the system returns a result. You will write the design in the eight project fields below; completing them does not execute or validate it.",
          "Begin with the outcome, so you know what a finished run delivers; the input contract, so a candidate cannot change what it is given; and the tradeoffs the workflow may not make, so a better score cannot buy a broken requirement. Then name an uncertainty that blocks a decision. Define the baseline, so a result has something to beat, and a verifier with known-valid, known-invalid and ranking controls, so you know it can pass, fail and order candidates. Choose the smallest search policy that could address the uncertainty, because a larger search costs more and gives the verifier more to check.",
          "Describe state explicitly: task and input identity, incumbent revision, candidate revisions, verifier version, results, remaining budget and current decision. Store evidence outside the candidate’s edit scope. A candidate must not be able to redefine success or overwrite a failed result.",
          "Specify transitions. Intake can proceed to a baseline check only when required inputs are present. Search can generate or refine a candidate within the allowed edit scope and effort limit. Evaluation returns pass, fail or unknown. Selection can replace the incumbent only under the fixed rule. Unknown must have a path to another check, a narrower claim or a handback. For each claim in the handback, name its support: checked on listed cases, exhaustive for a stated bounded domain, measured, or argued but unproved. State the scope and limits of that support.",
          "Choose delegation only where a distinct mission helps. Name each helper’s input, owned output and verification step. If no helper is needed, leave it out. Choose how feedback is retained: raw failure plus a tested lesson is more useful than an accumulating transcript of confident guesses.",
          "Separate a successful run from a method evaluation. First demonstrate that the workflow can produce and verify a useful artifact. Then, if you want to claim an advantage, compare it against serious ordinary effort under matched conditions on fresh work.",
          "Write the workflow in your own words. Include one expected failure, a control that would expose it, your stopping rule and a reproduction command or concrete execution procedure. Completing the form records your design; actual execution and an independent review are still needed to establish that it works."
        ],
        example: { title: "Worked example · a small extraction workflow", paragraphs: [
          "Outcome: extract product IDs and quantities from a set of documents you own, with one output or explicit error per document. Baseline: current extractor at a pinned revision. Controls: a known invoice, an invoice with duplicate IDs and a deliberately skipped document. Development feedback includes all missing and mismatched fields.",
          "Search: at most three isolated parsing candidates, preserving the current extractor. Selection: satisfy required coverage first, then compare field accuracy and measured runtime. A helper may construct ambiguous examples but cannot edit the verifier. Save all attempts; stop at acceptance or the fixed effort limit. Freeze the chosen candidate before evaluating unfamiliar documents."
        ] },
        exercise: {
          revision: 2,
          prompt: "You are writing a workflow to make an agent’s fixes to broken SQL queries more reliable. Which specification is the strongest starting point?",
          options: [
            { id: "spec", label: "Twenty broken queries with known correct results, the current fix rate, a pass rule and a round limit.", feedback: "Known results give a pass rule, the current rate is a baseline, and the round limit is a stop rule. You still need exact procedures and real runs, but this can be built and challenged." },
            { id: "agents", label: "A writer agent, a reviewer agent and a judge agent who pass each fix along until the judge approves.", feedback: "This names roles but no inputs, pass rule or stopping point. A judge approving a fix is not a check that the query returns the right rows.", teaches: 1 },
            { id: "guide", label: "A long instruction on SQL best practice, asking the agent to explain each change and rate its confidence.", feedback: "Explanations and confidence ratings do not show whether a fix is correct. Nothing here says how a wrong query would be detected.", teaches: 1 }
          ],
          supported: "spec",
          reasonPrompt: "Choose one specification you did not pick. Name the first element you would add to it and how you would check that the addition works.",
          // A fresh case on the same idea, offered after a miss.
          retry: {
            prompt: "Which plan for an agent that drafts release notes is the strongest starting point?",
            options: [
              { id: "facts", label: "Check each draft for the facts in ten approved past notes, compare today’s drafts, allow two tries.", feedback: "Approved notes give a pass rule, today’s drafts give a baseline and the two tries are a stop rule. This can be built and tested." },
              { id: "signoff", label: "Ten past releases with their notes, a friendly tone guide, a reviewer sign-off and a two-draft limit.", feedback: "This has cases and a stop rule but no pass rule. A sign-off says someone approved the notes, not that the required facts are in them.", teaches: 1 },
              { id: "vote", label: "Three agents who each draft the notes and then vote on which draft to publish.", feedback: "A vote picks a favorite but does not test whether the notes are complete or correct.", teaches: 1 }
            ],
            supported: "facts"
          }
        },
        sources: []
      }
    ]
  }, retiredExercises = {
    framing: {
      1: {
        prompt: "A search assistant produces empty answers for 6 of 20 queries. You suspect the prompt, but have not inspected retrieval. Which next action best separates a retrieval failure from an answer-generation failure?",
        options: [
          { id: "rewrite", label: "Rewrite the prompt, rerun the six failed queries and compare the new answers with the old ones.", feedback: "A changed answer could result from several differences, and an empty retrieval result may still be hidden. First establish what the failing calls actually received." },
          { id: "trace", label: "Record what retrieval returned and what the model produced for each of the six failed queries.", feedback: "This observes where retrieval hands passages to generation. Match each trace to the same query, check retrieval errors and document counts, then choose a repair from what the trace establishes." },
          { id: "vote", label: "Give three agents the six failed queries and ask each whether retrieval or generation is at fault.", feedback: "Agreement about a diagnosis doesn’t reveal the missing runtime evidence. All three agents may inherit your framing and make the same unsupported inference." }
        ],
        supported: "trace",
        reasonPrompt: "Name one result of the action you chose that would point to retrieval and one that would point to generation."
      }
    },
    verification: {
      1: {
        prompt: "An invoice extraction evaluator reports 100% accuracy on the 82 invoices with outputs. The required set contains 100 invoices; 18 timed out. What can you conclude?",
        options: [
          { id: "perfect", label: "The extractor meets the accuracy requirement; the 18 timeouts are a reliability issue to track separately.", feedback: "This silently changes the required denominator. Missing required outputs are part of the behavior being evaluated, even when the returned outputs are correct." },
          { id: "retry", label: "The result stands once the 18 timed-out invoices are removed from the set and the remaining cases are rerun.", feedback: "Deleting cases because they failed makes the evaluation easier after you have seen the failures. Keep the original cases and the original verdict, and record any retry as additional work." },
          { id: "coverage", label: "The evaluator reports 82 matching outputs; the result for the required 100 invoices is incomplete.", feedback: "Report accuracy on the returned outputs and coverage of the required set as two separate numbers. Whether the result passes depends on the acceptance rule fixed before the run." }
        ],
        supported: "coverage",
        reasonPrompt: "Describe a deliberate defect you would plant to check this evaluator, and what it should report if it works."
      }
    },
    search: {
      1: {
        prompt: "A run produced 16 candidates, including three correct ones. The selector chose an incorrect one because it rewards short outputs and never checks required fields. Where should the next effort go?",
        options: [
          { id: "checker", label: "Repair the selector after testing it on outputs with known verdicts, then select again from these 16.", feedback: "The observed bottleneck is selection: a correct answer already exists but the evaluator cannot recognize the contract violation. Repair and test that boundary before adding candidates." },
          { id: "more", label: "Raise the run to 64 candidates and let the current selector choose from the larger pool.", feedback: "This increases search volume while preserving the defect that selected the wrong answer. More opportunities do not fix an invalid preference." },
          { id: "longer", label: "Ask each candidate for a longer explanation, so that the selector has more to judge than brevity.", feedback: "Longer explanations might change the selector’s preference without establishing required fields. Use a check tied directly to the missing requirement." }
        ],
        supported: "checker",
        reasonPrompt: "Name one result that would show selection is the limiting factor and one that would show generation is."
      }
    },
    algorithms: {
      1: {
        prompt: "A generated packing algorithm improves the average container count by dropping items larger than 8. The contract permits sizes up to 10. Which selection policy is appropriate?",
        options: [
          { id: "penalty", label: "Subtract a penalty for each dropped item and accept the candidate if its score still leads.", feedback: "A soft penalty allows enough score improvement to compensate for violating a hard requirement. The contract requires every legal item to be packed." },
          { id: "restricted", label: "Limit accepted item sizes to 8 and below, so that the candidate has nothing to drop.", feedback: "The candidate does not own the caller’s requirements. A narrower product might be useful, but it needs an explicit new contract and a separate evaluation." },
          { id: "retain", label: "Adopt it: on the measured workload its average container count is lower than the incumbent’s.", feedback: "The average is calculated over behavior that fails the task. It cannot justify replacing a valid incumbent." },
          { id: "reject", label: "Reject the candidate and keep the incumbent: it leaves some permitted items unpacked.", feedback: "Keep the failing input as development evidence. Future candidates must satisfy coverage and capacity before their container counts compete." }
        ],
        supported: "reject",
        reasonPrompt: "Name one materially different candidate worth exploring and the first thing you would check about it."
      }
    },
    delegation: {
      1: {
        prompt: "You believe a cache caused a stale answer and want a fresh diagnosis. Which instructions best support that goal?",
        options: [
          { id: "conclusion", label: "Send the contract, the failing trace, the cache settings and your notes on why the cache is the likely cause.", feedback: "That can support review of your proposal, but it anchors the helper on your explanation. It is not a fresh diagnosis." },
          { id: "raw", label: "Send the contract, the revisions, the failing trace and a request for one check that separates causes.", feedback: "This gives the necessary evidence without supplying the conclusion. Ask for a reproducer and remaining uncertainty, then verify the handback yourself." },
          { id: "vague", label: "Send a one-line summary of the symptom and let the helper gather the evidence without your framing.", feedback: "Removing essential evidence creates guesswork. Freshness means withholding your favored explanation, not withholding the task’s facts and constraints." }
        ],
        supported: "raw",
        reasonPrompt: "Write the artifact you want back and one boundary the helper must not change."
      }
    },
    comparison: {
      3: {
        revision: 3,
        prompt: "A team tried 25 prompt wordings for a support-ticket classifier on the same 40 tickets and kept the best, which scored 92% against 85% for the old prompt. The old prompt was run once. What does this result support?",
        options: [
          { id: "gain", label: "The new wording is 7 points better, and that gap can be reported as the expected improvement.", feedback: "The 92% is the best of 25 tries on the same 40 tickets, so part of the gap can come from picking the luckiest wording. It is not an unbiased estimate of the gain.", teaches: 6 },
          { id: "confirm", label: "The new wording is promising; freeze it and test both prompts on tickets neither has seen.", feedback: "Choosing among 25 wordings used these 40 tickets as development data. Freeze the winner and test both prompts on fresh tickets, with the same model and effort, before claiming a gain." },
          { id: "dismiss", label: "The gap is noise, since 40 tickets are too few, so keep the old prompt and stop testing.", feedback: "Selection makes the gain uncertain, not zero. A fresh comparison can still show a real improvement; stopping now discards a promising candidate without evidence.", teaches: 5 }
        ],
        supported: "confirm",
        reasonPrompt: "Name one condition the evaluation you chose must hold equal to be fair, and one kind of failure an average score could hide.",
        // A fresh case on the same idea, offered after a miss.
        retry: {
          prompt: "A team ran 12 versions of a workflow that drafts refund replies on the same 60 customer emails, kept the version that scored highest, and reports its 88% as the workflow’s accuracy. What does the 88% support?",
          options: [
            { id: "rerun", label: "The winning version is promising; freeze it and rerun it on the 60 emails to confirm the 88%.", feedback: "Rerunning on the emails that picked the winner checks repeatability, not accuracy. Those 60 emails are now development data.", teaches: 5 },
            { id: "chosen", label: "The 88% helped choose the winner, so it may overstate accuracy; test it on new emails.", feedback: "Choosing among 12 versions used the 60 emails as development data. New emails give an estimate the choice did not influence." },
            { id: "size", label: "Twelve versions are too few; trying more versions on these emails would make the 88% reliable.", feedback: "Trying more versions on the same emails makes the selection bias larger, not smaller.", teaches: 6 }
          ],
          supported: "chosen"
        }
      },
      2: {
        revision: 2,
        prompt: "A team tried 25 prompt wordings for a support-ticket classifier on the same 40 tickets and kept the best, which scored 92% against 85% for the old prompt. The old prompt was run once. What does this result support?",
        options: [
          {
            id: "gain",
            label: "The new wording is 7 points better, and that gap can be reported as the expected improvement.",
            feedback: "The 92% is the best of 25 tries on the same 40 tickets, so part of the gap can come from picking the luckiest wording. It is not an unbiased estimate of the gain.",
            teaches: 6
          },
          {
            id: "confirm",
            label: "The new wording is promising; freeze it and test both prompts on tickets neither has seen.",
            feedback: "Choosing among 25 wordings used these 40 tickets as development data. Freeze the winner and test both prompts on fresh tickets, with the same model and effort, before claiming a gain."
          },
          {
            id: "dismiss",
            label: "The gap is noise, since 40 tickets are too few, so keep the old prompt and stop testing.",
            feedback: "Selection makes the gain uncertain, not zero. A fresh comparison can still show a real improvement; stopping now discards a promising candidate without evidence.",
            teaches: 5
          }
        ],
        supported: "confirm",
        reasonPrompt: "Name one condition the evaluation you chose must hold equal to be fair, and one kind of failure an average score could hide.",
        retry: {
          prompt: "A team ran 12 versions of a workflow that drafts refund replies on the same 60 customer emails, kept the version that scored highest, and reports its 88% as the workflow’s accuracy. What does the 88% support?",
          options: [
            {
              id: "rerun",
              label: "The winning version is promising; freeze it and rerun it on the 60 emails to confirm the 88%.",
              feedback: "Rerunning on the emails that picked the winner checks repeatability, not accuracy. Those 60 emails are now development data.",
              teaches: 5
            },
            {
              id: "chosen",
              label: "The 88% helped choose the winner, so it overstates accuracy; test it on new emails.",
              feedback: "Choosing among 12 versions used the 60 emails as development data. New emails give an estimate the choice did not influence."
            },
            {
              id: "size",
              label: "Twelve versions are too few; trying more versions on these emails would make the 88% reliable.",
              feedback: "Trying more versions on the same emails makes the selection bias larger, not smaller.",
              teaches: 6
            }
          ],
          supported: "chosen"
        }
      },
      1: {
        prompt: "You tried 30 workflow variants on one 12-task set and selected the highest score. What is the strongest next evaluation?",
        options: [
          { id: "fresh", label: "Freeze the winning workflow and compare it with an equal-effort baseline on tasks neither has seen.", feedback: "This separates selection from confirmation and controls the resource advantage. Keep the original 12-task results as development evidence and define the new rule before seeing outcomes." },
          { id: "reuse", label: "Rerun the winning workflow on the 12 tasks three times and report the mean as its test result.", feedback: "They already influenced selection. Repetition can study variability, but renaming familiar cases does not make them held out." },
          { id: "best", label: "Report the winning score as the result, noting that all 30 variants ran with equal budgets.", feedback: "Equal budgets across candidates do not remove the bias created by choosing the best score on the same finite sample." }
        ],
        supported: "fresh",
        reasonPrompt: "Name one condition the evaluation you chose must hold equal to be fair, and one kind of failure an average score could hide."
      }
    },
    stopping: {
      1: {
        prompt: "Three attempts repeat the same failure. Five minutes remain, the baseline still works, and a new candidate would take ten minutes to verify. What is the strongest handback?",
        options: [
          { id: "last", label: "Hand back a fourth candidate in place of the baseline, noting that its check did not finish.", feedback: "This discards the best checked result at the moment you lose the ability to inspect the replacement. Preserve the baseline and label the new idea untested." },
          { id: "success", label: "Report the task as done: three full attempts were made and the baseline still works.", feedback: "Three completed attempts show that work was done. They don’t show that the result was accepted. State the observed result and the remaining defect." },
          { id: "preserve", label: "Hand back the checked baseline with the failing case and the check you would run next.", feedback: "This preserves useful work and makes continuation concrete. The experiment can end with an unresolved question without turning it into a fabricated success." }
        ],
        supported: "preserve",
        reasonPrompt: "Name one observation that would justify more work on this problem after the handback."
      }
    },
    workflow: {
      1: {
        prompt: "You are designing a workflow to improve an agent’s code-review accuracy. Which specification is ready to implement?",
        options: [
          { id: "roles", label: "A planner, two reviewers and a critic, with a shared checklist, who repeat review rounds until all four agree on the findings.", feedback: "This names participants but leaves inputs, acceptance, evidence, ownership and stopping undefined. Agreement alone is not a review-accuracy check." },
          { id: "protocol", label: "A fixed set of review cases with known defects, a measured baseline, scoring of misses and false alarms, and a rule for when to stop.", feedback: "These pieces connect actions to evidence and define a bounded result. You still need exact operational details and real runs, but the structure can now be implemented and challenged." },
          { id: "prompt", label: "One detailed instruction to reason step by step, compare each change with best practice, rate confidence and report the defects found.", feedback: "Those aspirations do not define an observable mechanism. Specify how defects are known, how misses are detected and what happens after feedback." }
        ],
        supported: "protocol",
        reasonPrompt: "Choose one specification you did not pick. Name the first element you would add to it and how you would check that the addition works."
      }
    }
  }, reasoningGuidance = {
    framing: {
      criteria: ["Name an observable result under each explanation.", "Connect each result to a different next action; a French reply alone does not locate the failure."],
      sound: "If the logged request already says French, trace where the setting is dropped before the model. If it says Spanish and the reply is French, test the model with that exact request.",
      weak: "The model is ignoring the setting, since the reply is in French.",
      gap: "The symptom fits both explanations. The explanation needs evidence at the settings-to-model boundary.",
      application: "Before asking an AI assistant to fix a bug, give it the captured input and output at the boundary your hypothesis predicts will fail."
    },
    verification: {
      criteria: ["Plant a wrong output whose expected verdict is known before running the verifier.", "Include a known-correct output too, so a verifier that rejects everything is caught as well."],
      sound: "Give it 5 miles → 5 km, which it should fail, and 5 miles → 8.047 km, which it should pass. A verifier that checks format alone passes both; one that rejects everything fails both.",
      weak: "Ask another model whether the verifier looks reasonable.",
      gap: "A second opinion does not show that this verifier can reject a known wrong conversion.",
      application: "When an assistant writes a verifier, make it demonstrate both a planted failure and a valid control before trusting its score."
    },
    search: {
      criteria: ["For a selection limit, identify a candidate that passed the declared checks but was not selected.", "For a generation limit, show that the tested pool contains no valid candidate; do not infer this just from the selected failure."],
      sound: "B and D pass every test but the rule picked E, so selection limits this run. If the tests had failed all five candidates, generation or the representation would be the next thing to investigate.",
      weak: "E was picked and it fails, so we need more candidates.",
      gap: "A wrong final pick does not tell you whether a good candidate was absent or overlooked.",
      application: "Keep candidate outputs from your AI workflow so you can test generation and selection separately before paying for more model calls."
    },
    algorithms: {
      criteria: ["Name a candidate that changes the algorithm or representation, not only its wording.", "Check that every stop is visited inside its window before comparing route length."],
      sound: "Try an exact search over stop orders on small routes as an alternative to the greedy rule. First check that every stop appears once and inside its window; then compare route length and search cost.",
      weak: "Accept the candidate if it reports shorter routes.",
      gap: "A shorter route can be manufactured by skipping a stop or relaxing a window.",
      application: "Give a coding assistant a narrow function to optimize and run the contract checks from a separate, fixed caller."
    },
    delegation: {
      criteria: ["Ask for a replayable artifact with exact input and revision.", "State a concrete boundary, such as no edits to the checks that decide success or no writes to production data."],
      sound: "Return a reproduction command and the raw trace that distinguishes causes at revision X. Work in an isolated copy and do not change the contract or production data.",
      weak: "Return a confident explanation and make whatever changes seem useful.",
      gap: "Confidence is not replayable evidence, and the open permission can change the system being diagnosed.",
      application: "Use this as the handback contract for a fresh AI helper, then replay its decisive check before integrating a repair."
    },
    comparison: {
      criteria: ["Hold a concrete resource or capability equal: total calls, model, tools, or time.", "Name a failure the overall score could hide, such as one ticket category that gets worse."],
      sound: "Run both prompts with the same model and the same number of calls on fresh tickets. Report accuracy per ticket category, since a higher overall score can hide a category the new prompt now gets wrong.",
      weak: "Both prompts ran on the same 40 tickets, so the comparison is fair.",
      gap: "The same tickets do not make it fair when one prompt was chosen on them, and the overall score can hide a category that got worse.",
      application: "Before adding a multi-agent workflow, compare it with a serious single-agent baseline that gets comparable total resources."
    },
    stopping: {
      criteria: ["Name a result of the chosen check that changes the decision, not merely more detail.", "Connect that result to an action you can still take inside the time limit."],
      sound: "If the driver loses rows after a network drop, keep the current driver tonight and report the failing case. If no rows are lost, consider replacement against the remaining release requirements and authority, with untested risks recorded; the speed figure can wait.",
      weak: "Measure the speed, since faster is better.",
      gap: "A precise speed figure cannot change the decision if the driver loses data.",
      application: "At an AI run limit, save the checked revision, failing case and next discriminating check so a later session can resume without inventing success."
    },
    workflow: {
      criteria: ["Name the specific missing element in a specification you did not choose.", "Describe an observable control that could reject your addition rather than just confirming that the team agreed."],
      sound: "For the three-agent plan, add twenty broken queries with known results. Check that a fix returning wrong rows fails even when the judge approves it.",
      weak: "Add one more reviewer so each fix gets more review.",
      gap: "A new role leaves correctness undefined unless the workflow can detect a wrong result.",
      application: "Write one transition in your own AI workflow as evidence → permitted next action, and give it a failing control before expanding the workflow."
    }
  }, objectives = [
    { id: "O1", unit: "framing", kind: "concept", relies: [] },
    { id: "O2", unit: "verification", kind: "concept", relies: ["O1"] },
    { id: "O3", unit: "search", kind: "concept", relies: ["O2"] },
    { id: "O4", unit: "algorithms", kind: "concept", relies: ["O2", "O3"] },
    { id: "O5", unit: "delegation", kind: "principle", relies: ["O1", "O2"] },
    { id: "O6", unit: "comparison", kind: "principle", relies: ["O2", "O3"] },
    { id: "O7", unit: "stopping", kind: "principle", relies: ["O1", "O4"] },
    { id: "O8", unit: "workflow", kind: "procedure", relies: ["O1", "O2", "O3", "O4", "O5", "O6", "O7"] }
  ], guidedSearch = Object.freeze({ strategy: "diverse", verifier: "smoke", budget: 12 }), guided = runSearch(guidedSearch), candidateLabel = (id) => candidateDefinitions.find((candidate) => candidate.id === id).label, percent = (value) => String(Math.round(value * 1e3) / 10), exact = (value) => Number(value.toFixed(6)), coverage = { p: 0.4, n: 3 }, miss = exact(1 - coverage.p), allMiss = exact(miss ** coverage.n), atLeastOne = exact(100 * (1 - miss ** coverage.n)), invoices = { required: 50, returned: 46, correct: 44 }, numberForms = "Enter a percentage, such as 25 or 25%, or a proportion, such as 0.25. Answers within 0.5 percentage points are accepted.", unitPlans = {
    framing: {
      exampleOpen: !0,
      sections: [
        { id: "parts", heading: "Name the parts of a failure", paragraphs: [0, 1], check: "framing.parts" },
        { id: "discriminate", heading: "Choose a check that tells explanations apart", paragraphs: [2, 3], check: "framing.capture" },
        { id: "record", heading: "Write the prediction before the result", paragraphs: [4, 5], check: "framing.record" }
      ],
      unitCheck: ["framing.check"]
    },
    verification: {
      exampleOpen: !0,
      prequestion: "verification.pre",
      exampleEvaluate: { items: ["verification.evaluate", "verification.evaluate-why"], revealFrom: 2 },
      sections: [
        { id: "what", heading: "What a verifier checks", paragraphs: [0, 1, 2], check: "verification.invariant" },
        { id: "controls", heading: "Test the verifier with controls", paragraphs: [3, 4], resolves: "verification.pre", check: "verification.control" },
        { id: "reach", heading: "Unknown results and how far a pass reaches", paragraphs: [5, 6], check: "verification.coverage" }
      ],
      unitCheck: ["verification.check.v3", "verification.recall"]
    },
    search: {
      exampleOpen: !0,
      sections: [
        { id: "generate", heading: "Generate several candidates or refine one", paragraphs: [0, 1, 2], check: "search.refine" },
        { id: "pool", heading: "Candidate coverage and selection", paragraphs: [3], check: "search.coverage" },
        { id: "shared", heading: "Shared errors and weak selection rules", paragraphs: [4], check: "search.weak" }
      ],
      lab: { pick: "search.lab-pick", confirm: "search.lab-confirm" },
      unitCheck: ["search.check", "search.recall"]
    },
    algorithms: {
      sections: [
        { id: "space", heading: "Search space and representation", paragraphs: [0], check: "algorithms.space" },
        { id: "feasible", heading: "Feasibility before the objective", paragraphs: [1, 2], check: "algorithms.feasible" },
        { id: "incumbent", heading: "Keep the incumbent and vary the algorithm", paragraphs: [3, 4], check: "algorithms.incumbent" }
      ],
      unitCheck: ["algorithms.check", "algorithms.recall"]
    },
    delegation: {
      sections: [
        { id: "cases", heading: "Two briefs and what came back", cases: [
          { title: "The duplicate queue jobs", text: "You think the lease expires before a slow job ends. You send a helper the worker code, the event trace and the note “I think the lease expires too early; please confirm.” The helper reports that the lease explains the duplicates." },
          { title: "The missing last line", text: "A reviewer is told, “The parser is probably dropping the last line; can you check?” They read the parser, find a plausible off-by-one error and report it. A later trace shows the last line never reached the parser." }
        ], check: "delegation.share" },
        { id: "brief", heading: "Brief a helper for an independent answer", paragraphs: [0, 1, 2], check: "delegation.brief" },
        { id: "handback", heading: "Check what comes back", paragraphs: [3, 4, 5], check: "delegation.handback" }
      ],
      unitCheck: ["delegation.check", "delegation.recall"]
    },
    comparison: {
      prequestion: "comparison.pre.v2",
      sections: [
        { id: "cases", heading: "Two comparisons that look like wins", cases: [
          { title: "A three-agent review", text: "A three-agent review finds 9 of 10 planted defects, and a single review pass finds 6. The three agents together used four times the model calls of the single pass." },
          { title: "A prompt with retries", text: "A new prompt with five retries per question answers 46 of 50 support questions correctly. The old prompt, run once per question, answers 39." }
        ], check: "comparison.share" },
        { id: "effort", heading: "Give the baseline comparable effort", paragraphs: [0, 1, 2, 3], figure: "effort", check: "comparison.effort" },
        { id: "denominator", heading: "Count every required case", paragraphs: [4], check: "comparison.denominator" },
        { id: "fresh", heading: "Development cases and fresh cases", paragraphs: [5, 6, 7, 8], resolves: "comparison.pre.v2", check: "comparison.fresh" }
      ],
      unitCheck: ["comparison.check", "comparison.recall"]
    },
    stopping: {
      sections: [
        { id: "cases", heading: "Two checks that compete for time", cases: [
          { title: "The last 20 minutes", text: "With 20 minutes left before deciding whether to replace a working implementation, you can run a 5-minute check for data loss or spend 15 minutes refining its small speed advantage. The candidate meets all other release requirements, and either timing result meets the speed target." },
          { title: "Two delivery vendors", text: "Before choosing between two delivery vendors, you can spend 2 minutes checking whether each ships to your country or 2 hours comparing prices to the cent. Both prices fit your budget, and their exact difference would not change your choice." }
        ], check: "stopping.share.v3" },
        { id: "value", heading: "Run the check that could change the decision", paragraphs: [0, 1, 2, 3], figure: "decision", check: "stopping.value" },
        { id: "stop", heading: "Stop rules and the handback", paragraphs: [4, 5, 6], check: "stopping.stop.v2" }
      ],
      unitCheck: ["stopping.check", "stopping.recall.v2"]
    },
    workflow: {
      // Finding 4 (sequencing-01, sequencing-02): O8 is a procedure, so the worked example opens before the completion
      // step that blanks two of its transitions: explanation, then example, then completion.
      exampleOpen: !0,
      exampleBefore: "transitions",
      sections: [
        { id: "outcome", heading: "Start from a testable outcome", paragraphs: [0, 1], check: "workflow.start" },
        { id: "transitions", heading: "State, transitions and a stop rule", paragraphs: [2, 3], completion: {
          intro: "Here is the extraction workflow from the worked example with two steps left blank. Fill in each blank.",
          steps: ["Intake: proceed when each document in the batch has an ID.", "Search: build at most three parsing candidates, each in its own copy, and keep the current extractor.", "Evaluate: run each candidate on the control invoices; the verifier returns pass, fail or unknown.", "[Blank A]", "Select: replace the incumbent if a candidate passes the controls and beats it on field accuracy.", "[Blank B]"]
        }, check: ["workflow.transition", "workflow.stop"] },
        { id: "claim", heading: "Separate a working run from a better method", paragraphs: [4, 5, 6], check: "workflow.claim.v2" }
      ],
      unitCheck: ["workflow.recall"],
      afterProject: ["workflow.transfer"]
    }
  }, choice = (id, label, feedback2, teaches) => teaches === void 0 ? { id, label, feedback: feedback2 } : { id, label, feedback: feedback2, teaches }, earlier = (unit, paragraph) => ({ unit, paragraph }), items = {
    // Unit 1 ---------------------------------------------------------------------------------
    "framing.parts": {
      unit: "framing",
      objective: "O1",
      kind: "practice",
      prompt: "A support bot tells a customer the refund window is 60 days. The refund policy page says 30 days. Which of these statements is a hypothesis?",
      options: [
        choice("requirement", "The bot has to state the refund window that the current policy page gives.", "This is a requirement the bot must meet, so it belongs to the contract. A hypothesis proposes why the bot did not meet it.", 1),
        choice("cause", "The bot was given an older copy of the policy page with a longer window.", "This proposes a cause you can check: if it holds, the text the bot received should say 60 days. That makes it a hypothesis."),
        choice("symptom", "The bot’s reply to this customer said 60 days where the page says 30.", "This records what happened, so it is the observation. A hypothesis goes beyond it and proposes a cause you can check.", 1)
      ],
      supported: "cause"
    },
    "framing.capture": {
      unit: "framing",
      objective: "O1",
      kind: "practice",
      type: "pipeline",
      prompt: "A receipt app reports the wrong total for some receipts. Either text recognition misreads the printed total, or the model picks the wrong number from correctly read text. Choose the stage where one capture tells these two explanations apart.",
      caption: "The receipt app, from photo to reply. Each arrow hands one stage’s output to the next stage.",
      stagesLabel: "Stages of the receipt app; choose one",
      options: [
        choice("photo", "Receipt photo", "The photo is the same under both explanations, so capturing it cannot tell them apart. Capture the handoff between the two suspect steps.", 3),
        choice("recognition", "Text recognition", "This is one of the two suspect steps. Watching it run does not show the text it produced; capture what it hands to the model.", 2),
        choice("handoff", "Text handed to the model", "If the handed-over text already has the wrong total, recognition misread it; if it has the right total, the model picked the wrong number. One capture separates the two."),
        choice("reply", "Model reply", "You already know the reply is wrong, and a wrong reply fits both explanations. Capture what the model received instead.", 2)
      ],
      supported: "handoff"
    },
    "framing.record": {
      unit: "framing",
      objective: "O1",
      kind: "practice",
      prompt: "Before tracing a request, you wrote: “If the cache is at fault, the trace will show revision 6.” The trace shows revision 7, the current one. What do you write in your record?",
      options: [
        choice("edit", "Change the prediction to say revision 7 was also possible, so the record stays consistent.", "Editing the prediction after the result erases what you expected, so nobody can tell a tested idea from one fitted afterward. Keep it and add the result beside it.", 5),
        choice("drop", "Remove the prediction and the trace, since the cache idea turned out to be wrong.", "A wrong prediction is still a result: it rules the cache out for this request. Deleting it loses that and makes the next person repeat the trace.", 5),
        choice("keep", "Keep the prediction unchanged, add “trace shows revision 7” and test the model next.", "The prediction stays as evidence of what you expected. Revision 7 in the trace points away from the cache, so the next check tests how the model read the current document.")
      ],
      supported: "keep"
    },
    "framing.check": {
      unit: "framing",
      objective: "O1",
      kind: "check",
      prompt: "A scheduling assistant books some meetings an hour late for users who recently changed time zone. Either the user’s new zone is not saved, or the assistant converts a saved zone wrongly. Which first step tells these apart?",
      options: [
        choice("library", "Switch the conversion code to a newer time-zone library and see whether late bookings stop.", "Fewer late bookings would not say which explanation held, and a lost setting could still break other features. Look at what the scheduler received first.", 3),
        choice("saved", "Read the saved time-zone setting for the affected users and compare it with the zone each chose.", "This checks the handoff from settings to scheduling. A saved old zone points to saving; a saved new zone with a late meeting points to conversion, which you then test with that zone."),
        choice("reenter", "Ask the affected users to enter their new time zone again, then check next week’s bookings for them.", "Entering the zone again changes the input you wanted to inspect, so a fix afterward fits both explanations. Inspect the stored setting before anyone changes it.", 2)
      ],
      supported: "saved",
      retry: {
        prompt: "A photo app tags some pictures with the wrong city. Either the phone’s location is missing from the photo file, or the app maps a correct location to the wrong city. Which step tells these apart?",
        options: [
          choice("stored", "For each wrong city, open the photo file and look at the location written in it.", "This observes the handoff from phone to app. A missing or wrong stored location points to the phone; a correct one with a wrong city points to the mapping."),
          choice("provider", "Switch the app to a different map provider for a week and count wrong cities.", "A drop in wrong cities would not say which explanation held, and the switch is costly before you know the mapping is at fault.", 3),
          choice("setting", "Read the saved location setting on the affected phones and compare it with the city shown.", "A phone setting is not what the photo file holds, and it may have changed since the picture was taken. The file itself shows what the app received.", 2)
        ],
        supported: "stored"
      }
    },
    // Unit 2 ---------------------------------------------------------------------------------
    "verification.pre": {
      unit: "verification",
      objective: "O2",
      kind: "prediction",
      prompt: "Before you read: a spell checker reports “no errors” on a long document. Which observation would make you trust that report most?",
      options: [
        choice("fast", "It finished checking the whole document in under a second.", "Speed says nothing about whether it can find an error."),
        choice("planted", "It flagged a word you misspelled on purpose in a test sentence.", "A planted error that it flags shows it can report an error at all."),
        choice("others", "It also reported “no errors” on five other documents.", "A run of clean reports fits a checker that never flags anything.")
      ],
      supported: "planted",
      resolution: "Neither speed nor a run of clean reports shows that a checker can flag anything. A misspelling you planted, and that it flags, is a control: it shows the checker can report an error, so its silence on the document means more."
    },
    "verification.invariant": {
      unit: "verification",
      objective: "O2",
      kind: "practice",
      prompt: "A function must return each distinct email address from a list once, in the order it first appears. Which check would catch an output that leaves out one of the addresses?",
      options: [
        choice("repeats", "Check that no address appears twice in the output.", "An output with a missing address still has no repeats, so this check passes it. It tests one requirement and leaves out the other.", 1),
        choice("shorter", "Check that the output is shorter than the input when the input has repeats.", "Dropping a distinct address also makes the output shorter, so this check passes the defect. Length cannot show which addresses survived.", 1),
        choice("members", "Check that each address in the input also appears in the output.", "Comparing the input’s addresses with the output’s catches any address that went missing. Add the no-repeat and order checks to cover the rest of the contract.")
      ],
      supported: "members"
    },
    "verification.control": {
      unit: "verification",
      objective: "O2",
      kind: "practice",
      prompt: "A verifier for a tax calculator has passed all 300 outputs it was given this week. Before you rely on it, which run tells you most about the verifier itself?",
      options: [
        choice("planted", "Give it a tax figure you changed by a cent, and one you know is right.", "A planted wrong figure that it should fail, beside a known right one that it should pass, tests whether it can tell them apart. Three hundred passes cannot show that."),
        choice("rerun", "Run it again on this week’s 300 outputs and confirm the results do not change.", "Repeating the run checks consistency, not whether it can fail anything. A verifier that passes everything is also consistent.", 3),
        choice("review", "Have a second model read the verifier’s code and say whether it looks correct.", "A reading gives an opinion, not a test. An output whose correct verdict you already know shows whether the verifier reaches it.", 3)
      ],
      supported: "planted"
    },
    "verification.coverage": {
      unit: "verification",
      objective: "O2",
      kind: "practice",
      prompt: "A nightly check of a data export reports “0 errors”. Its log shows it loaded 950 of the 1,200 rows it was meant to check; the other 250 were in a file it could not open. What should the report say?",
      options: [
        choice("pass", "Pass: no checked row failed, so the export met its checks tonight.", "No checked row failed, but 250 required rows were never checked. A pass for the export needs evidence about all of them.", 5),
        choice("partial", "Clean on 950 rows, with 250 unchecked: the export as a whole is untested.", "The check covered 950 of 1,200 required rows. Report that coverage beside the clean result; the export is unknown until the other 250 are checked."),
        choice("fail", "Fail: 250 rows are missing, so the export has lost part of its data tonight.", "The rows are missing from the checker’s input because it could not open a file; that says nothing about the export. Fail claims a defect the evidence does not show.", 5)
      ],
      supported: "partial"
    },
    "verification.evaluate": {
      unit: "verification",
      objective: "O2",
      kind: "practice",
      prompt: "Evaluate the teammate’s check: which step is faulty?",
      options: [
        choice("pairs", "Checking adjacent pairs is the wrong way to test that an output is in order.", "Checking each adjacent pair does establish order. The fault is what the check never looks at: which values came out.", 1),
        choice("values", "It does not compare the values that came out with the values that went in.", "The teammate checked order and never compared the values out with the values in, so a lost value can pass. The next question asks why order cannot catch it."),
        choice("longer", "It accepted the candidate before trying it on a second, longer input.", "A longer input would not repair the check: it would still never compare the values that came out with those that went in. That missing comparison is the fault.", 6)
      ],
      supported: "values"
    },
    // Finding 9 (misconceptions-08, practice-16): after the faulty step, the reason behind it.
    "verification.evaluate-why": {
      unit: "verification",
      objective: "O2",
      kind: "practice",
      prompt: `Why does the teammate’s order-only check pass the output ${listed(droppedOf(sortExample.faulty))}?`,
      options: [
        choice("equal", "Adjacent equal values such as the two 2s confuse a comparison of each pair’s order.", "A pair check that allows equal neighbors handles repeated values, and the output has no equal pair to compare. Order passes for another reason: taking a value out leaves the rest in order.", 1),
        choice("short", "The input has four values, too few for an order check to find anything wrong.", "Length is not the problem: an order-only check passes an empty output for an input of any length. Taking a value out leaves the rest in order, so order cannot show the loss.", 1),
        choice("kept", "Taking a value out of a sorted list leaves the rest in order, so order shows no loss.", `The output ${listed(droppedOf(sortExample.faulty))} is still in order after losing ${lostText(sortExample.faulty, droppedOf(sortExample.faulty)).replace(/^one /, "a ")}, and it would be after losing any value. Only a comparison of the values in and out, such as the multiset check, sees what is gone.`)
      ],
      supported: "kept"
    },
    "verification.recall": {
      unit: "verification",
      objective: "O1",
      kind: "check",
      prompt: "A billing job sometimes charges a customer twice. Either the payment service receives two requests, or it receives one and records it twice. Which first check tells these apart?",
      options: [
        choice("filter", "Add a duplicate-charge filter to the billing job and watch whether refunds fall.", "Fewer refunds would not say where the second charge came from, and the filter hides the evidence you need. Look at what the payment service received first.", earlier("framing", 3)),
        choice("provider", "Ask the payment provider whether its system has had other duplicate-charge reports.", "Other reports, or none, say nothing about these charges. The log of what your job sent answers the question directly.", earlier("framing", 2)),
        choice("log", "Count the requests in the payment service’s access log for each doubled charge.", "Two logged requests point to the caller sending twice; one request with two records points inside the payment service. The log sits at the handoff between them.")
      ],
      supported: "log",
      retry: {
        prompt: "A web form sometimes creates two support tickets for one submission. Either the browser sends the form twice, or the server stores one submission twice. Which check tells these apart?",
        options: [
          choice("posts", "Match each pair of tickets against the form posts recorded in the server log.", "Two posts for a pair point to the browser; one post with two tickets points to the server. The server log sits at the handoff."),
          choice("dedupe", "Add a rule that deletes a second ticket whose text matches one made a minute earlier.", "Deleting the second ticket hides the symptom without saying where it came from. Look at what reached the server first.", earlier("framing", 3)),
          choice("console", "Count the requests in the browser’s console log for each doubled ticket.", "Users rarely keep a console open, and a console the user did not record cannot be read afterward. The server log records what arrived.", earlier("framing", 2))
        ],
        supported: "posts"
      }
    },
    // Unit 3 ---------------------------------------------------------------------------------
    "search.refine": {
      unit: "search",
      objective: "O3",
      kind: "practice",
      prompt: "An assistant’s function fails to compile, and the compiler error names a missing import. Which next request gives the assistant new evidence?",
      options: [
        choice("five", "Ask for five new versions of the function and keep the first one that compiles.", "Sampling may find a version that compiles, but none of the five draws on the error you already have. Refinement uses that evidence directly.", 1),
        choice("careful", "Ask it to check its work carefully and send the function again.", "Without the compiler message, the assistant has nothing new to go on, so it may change the wording and keep the defect.", 2),
        choice("error", "Send the compiler error with the function and ask for a revised version.", "The error names what is wrong, so a revision can address it. This is refinement: a new attempt shaped by feedback the last one produced.")
      ],
      supported: "error"
    },
    "search.coverage": {
      unit: "search",
      objective: "O3",
      kind: "practice",
      type: "number",
      prompt: `Three independent candidates are each correct with probability ${coverage.p}. What is the chance, as a percentage, that at least one of the three is correct?`,
      answer: atLeastOne,
      tolerance: 0.5,
      units: "%",
      forms: numberForms,
      feedback: `Each candidate misses with chance 1 − ${coverage.p} = ${miss}, and the pool misses only when all three miss: ${miss} × ${miss} × ${miss} = ${allMiss}. So at least one is correct with chance 1 − ${allMiss} = ${exact(atLeastOne / 100)}, or ${percent(atLeastOne / 100)}%. This is the chance for the pool, not for the candidate a selection rule will pick.`,
      errors: [
        { value: exact(coverage.p * 100), text: "That is the chance for one candidate. With three, the pool misses only when all three miss.", teaches: 3 },
        { value: exact(100 * allMiss), text: "That is the chance that all three are wrong. Subtract it from certainty to get the chance that at least one is right.", teaches: 3 },
        { value: exact(coverage.p * coverage.n * 100), text: "Adding the three chances gives more than certainty, which no probability can be. Work from the chance that all three miss.", teaches: 3 },
        { value: exact(100 * (1 - coverage.p ** coverage.n)), text: `That subtracts ${coverage.p} × ${coverage.p} × ${coverage.p}, the chance that all three are right. The pool misses only when all three are wrong, and each is wrong with chance ${miss}.`, teaches: 3 }
      ],
      other: "Work from the chance that all three candidates miss, then subtract it from certainty.",
      otherTeaches: 3
    },
    "search.weak": {
      unit: "search",
      objective: "O3",
      kind: "practice",
      prompt: "A selection rule scores candidate summaries by how confident they sound. You raise the number of candidates from 4 to 40. What is the likely effect on the summary it picks?",
      options: [
        choice("better", "More correct summaries in the pool, so the picked one is more likely to be correct.", "The pool may hold more correct summaries, but the rule does not look for correctness. Forty draws give it more chances to find a confident wrong one.", 4),
        choice("worse", "More chances for a confident but wrong summary to score highest and be picked.", "The rule rewards confidence, not correctness, so a larger pool gives a confident wrong summary more chances to top the score. Repair the rule before adding candidates."),
        choice("none", "No effect, since the selection rule scores each summary on its own.", "Scoring each summary on its own does not stop the pool’s size from mattering: the more summaries, the more likely a wrong one scores highest.", 3)
      ],
      supported: "worse"
    },
    "search.lab-pick": {
      unit: "search",
      objective: "O3",
      kind: "prediction",
      type: "lab",
      prompt: `Guided search: ${guidedSearch.budget} allocation units, the candidate families tried in order, and the two smoke cases as the verifier. Which candidate will the search select?`,
      options: guided.ledger.map((row) => choice(row.candidateId, candidateLabel(row.candidateId), "")),
      supported: guided.selected.id
    },
    "search.lab-confirm": {
      unit: "search",
      objective: "O3",
      kind: "prediction",
      type: "lab",
      prompt: "Will the selected candidate pass the three confirmation cases?",
      options: [choice("passes", "Yes, it passes them", ""), choice("fails", "No, it fails at least one", "")],
      supported: guided.confirmation.passed ? "passes" : "fails"
    },
    "search.recall": {
      unit: "search",
      objective: "O2",
      kind: "check",
      prompt: "A verifier for an address parser has passed all 500 parsed addresses in a test set. None of the 500 has an apartment number. Before you use it on real addresses, what should you add?",
      options: [
        choice("known", "An apartment address whose correct parse you know, and a parse you broke on purpose.", "The known parse checks it can pass a right answer on the case it has not seen; the broken one checks it can fail. Five hundred apartment-free passes show neither."),
        choice("more", "Another 500 addresses from the test set, to confirm that the pass rate holds steady.", "More of the addresses it already handles cannot show how the verifier treats apartment numbers, or whether it can fail at all.", earlier("verification", 3)),
        choice("shape", "A rule that a parsed address must include a street, a city and a postal code.", "A shape rule says nothing about whether the apartment number lands in the right field. A known answer on that case tests it.", earlier("verification", 1))
      ],
      supported: "known",
      retry: {
        prompt: "A verifier for a currency converter has passed 1,000 conversions, all between dollars and euros. You are about to use it for yen, which has no decimal places. What should you give it first?",
        options: [
          choice("batch", "A dollar-to-euro conversion whose correct result you know, and one you broke on purpose.", "A known right and a known wrong conversion test the verifier, but on dollars and euros, which it already handles. The yen case is the one it has not seen.", earlier("verification", 3)),
          choice("positive", "A rule that each converted amount must be a positive number with two decimals.", "A positive yen amount can still be wrong by a factor of a hundred. A known right and a known wrong yen conversion test the verifier on the new case.", earlier("verification", 1)),
          choice("yen", "One yen conversion you know is right and one you deliberately rounded wrong.", "The right one checks it can pass a yen result; the wrong one checks it can fail one. Together they test the verifier on the case it has not seen.")
        ],
        supported: "yen"
      }
    },
    // Unit 4 ---------------------------------------------------------------------------------
    "algorithms.space": {
      unit: "algorithms",
      objective: "O4",
      kind: "practice",
      prompt: "A route planner visits stops in the order a greedy rule picks them. Which change searches a different space of solutions rather than tuning the current one?",
      options: [
        choice("weight", "Raise the weight the greedy rule gives to the nearest stop from 0.6 to 0.8.", "This adjusts a number inside one heuristic, so the planner still builds routes that rule’s way. It explores a narrow space.", 0),
        choice("reorder", "Represent a route as a list of stops to reorder, and try swapping pairs of stops.", "Reordering a whole route is a different representation, so the search can reach routes the greedy rule would not build."),
        choice("reword", "Ask the assistant to reword its prompt for the greedy rule so the code reads more clearly.", "Rewording the prompt may give differently phrased code for the greedy rule. That is not a different algorithm.", 4)
      ],
      supported: "reorder"
    },
    "algorithms.feasible": {
      unit: "algorithms",
      objective: "O4",
      kind: "practice",
      prompt: "Two packing candidates handle the next 50 orders. Candidate A uses 31 boxes and packs all items. Candidate B uses 27 boxes but leaves one item of order 12 unpacked. The contract requires every item packed. Which comparison is valid?",
      options: [
        choice("reject", "Reject B for order 12, then compare A’s 31 boxes with the current packer.", "B is infeasible, so its 27 boxes do not compete. Feasible candidates are compared on box count, here A against the current packer."),
        choice("prefer", "Prefer B, since 27 boxes is 4 fewer and order 12 is one order of 50.", "Leaving an item out makes B infeasible, and an infeasible candidate does not compete on the objective, however small the gap.", 2),
        choice("price", "Count B’s unpacked item as one extra box, then compare the two counts.", "This prices a broken requirement, which the contract does not allow. Reject B first, then compare feasible candidates.", 2)
      ],
      supported: "reject"
    },
    "algorithms.incumbent": {
      unit: "algorithms",
      objective: "O4",
      kind: "practice",
      prompt: "An automated search edits a working scheduler in place. After round 3 the scheduler fails its tests, and rounds 1 and 2 were not saved. What should the search have done?",
      options: [
        choice("fewer", "Run fewer rounds, so there is less chance that one of them breaks the scheduler.", "Fewer rounds lower the risk but still lose the working version when one fails. Keeping the best checked version is what protects it.", 3),
        choice("copies", "Edit copies, keep the best checked version as the incumbent, and save results.", "Candidates built in isolated copies cannot damage the incumbent, and saved results let you return to the best one that passed its checks."),
        choice("review", "Ask the assistant to review each edit carefully before it is applied.", "A review may catch some faults, but any edit that slips through still overwrites the working version. Keep the incumbent apart from the candidates.", 3)
      ],
      supported: "copies"
    },
    "algorithms.recall": {
      unit: "algorithms",
      objective: "O3",
      kind: "check",
      prompt: "A search produced six candidate SQL queries. A test with known result rows shows queries 2 and 5 return the right rows. The selection rule picked query 4, the fastest, which returns wrong rows. What should change first?",
      options: [
        choice("twenty", "Generate twenty more queries and let the selection rule pick the fastest again.", "The pool already holds two right queries. More candidates give the rule that ignored correctness more chances to pick another wrong one.", earlier("search", 3)),
        choice("revise", "Ask the assistant to revise query 4 using the rows it got wrong.", "A revised query 4 might be right, but 2 and 5 already are, and the rule that picked 4 would choose the same way next time.", earlier("search", 3)),
        choice("rule", "Make the rule reject wrong rows before it compares speed, then pick again.", "Correct queries exist and the rule passed over them, so selection failed. Rule out wrong results first, then compare speed among 2 and 5.")
      ],
      supported: "rule",
      retry: {
        prompt: "Five generated translations of a product page were checked by a bilingual reviewer: 1 and 3 are accurate. The selection rule picked translation 5, the shortest, which drops a safety warning. What should change first?",
        options: [
          choice("fifteen", "Ask for ten more translations and let the rule choose the shortest of fifteen.", "Accurate translations already exist. More candidates give the rule that prefers short text more chances to pick another inaccurate one.", earlier("search", 3)),
          choice("length", "Make the selection rule reject long translations before it compares accuracy, then pick again.", "Putting length first keeps the fault: the rule would still prefer a short translation that drops the warning. Accuracy has to come before length.", earlier("search", 4)),
          choice("accurate", "Choose between 1 and 3, the accurate two, and fix the rule that skipped them.", "The pool held accurate translations and the rule passed over them, so selection failed. Pick from the accurate ones and repair the rule before the next run.")
        ],
        supported: "accurate"
      }
    },
    // Unit 5 ---------------------------------------------------------------------------------
    "delegation.share": {
      unit: "delegation",
      objective: "O5",
      kind: "practice",
      prompt: "What do these two cases have in common that makes each helper’s finding weak evidence?",
      options: [
        choice("steered", "Each helper began from the sender’s explanation, so its finding is not independent.", "In both briefs the sender named a cause, and the helper looked for support for it. A finding reached that way repeats the sender’s view rather than testing it."),
        choice("code", "Each helper worked from the code alone, with no record of what actually ran.", "That fits the parser review, but the first helper had the event trace and still only confirmed the lease idea. What both briefs share is the sender’s explanation, handed over before the helper looked.", 2),
        choice("single", "Each helper came back with a single cause rather than a list of possible causes.", "Both did report one cause, and one well-tested cause can be the right answer. The findings are weak because of where each helper started: with the sender’s explanation.", 2)
      ],
      supported: "steered"
    },
    "delegation.brief": {
      unit: "delegation",
      objective: "O5",
      kind: "practice",
      prompt: "You want a helper to find why a nightly backup sometimes skips files, without steering it. Which item should you leave out of the brief?",
      options: [
        choice("theory", "Your note that you think a file lock held by the antivirus scanner is to blame.", "This is your explanation. Leaving it out lets the helper diagnose from the evidence; you can ask for a review of your idea as a separate task."),
        choice("logs", "The backup logs from three nights that skipped files and two that did not.", "These are the raw observations the helper needs. Leaving them out makes the diagnosis guesswork.", 2),
        choice("script", "The backup script and the exact version of it running on the backup server tonight.", "The helper needs the code and its exact version so its finding applies to what actually runs. Leave out your theory, not the facts.", 1)
      ],
      supported: "theory"
    },
    "delegation.handback": {
      unit: "delegation",
      objective: "O5",
      kind: "practice",
      prompt: "A helper returns: “Fixed. The race condition is in the cache layer; I patched it and the test suite passes.” What do you do before merging the patch?",
      options: [
        choice("merge", "Merge it: the helper reports that the test suite passes after the patch.", "The report is a claim about a run you have not seen, possibly on another build. Replay it before you rely on it.", 4),
        choice("second", "Ask a second helper to read the report and to say whether the claim is convincing.", "A second reading is another opinion about the report. Replaying the result yourself is what tests it.", 4),
        choice("replay", "Rerun the tests on your build and check the patch left the tests unchanged.", "The report is evidence to inspect. Rerunning on your build checks the result applies here, and checking the tests catches a helper that changed the verifier to pass.")
      ],
      supported: "replay"
    },
    "delegation.recall": {
      unit: "delegation",
      objective: "O4",
      kind: "check",
      prompt: "A generated tax-rounding function is 3 times faster than the current one. On 4 of 10,000 test invoices it rounds a total down where the law requires rounding up. What happens to the candidate?",
      options: [
        choice("out", "It is out; the 4 invoices join the cases any later candidate must pass first.", "Rounding against the law makes it infeasible, so its speed does not count. The 4 invoices become cases each later candidate is checked on."),
        choice("manual", "It ships, with a note listing the 4 invoices for a person to correct by hand.", "Shipping a known breach of a hard requirement and correcting it by hand changes the contract. An infeasible candidate does not replace the incumbent.", earlier("algorithms", 2)),
        choice("penalty", "It ships if, after a penalty for the 4 invoices, it still comes out ahead on speed.", "A penalty lets enough speed pay for breaking the law, which the contract does not allow.", earlier("algorithms", 2))
      ],
      supported: "out",
      retry: {
        prompt: "A new spam filter catches 15% more spam on last month’s mail. On 6 of 20,000 test messages it deletes mail from a hospital that, by contract, must reach the inbox. What happens to the filter?",
        options: [
          choice("drop", "It is out; the 6 messages are dropped from the test set as unusual cases.", "Dropping the failures hides the breach instead of keeping it as a case to pass. The 6 messages belong in the required set.", earlier("algorithms", 2)),
          choice("current", "Keep the current filter, and add the 6 messages to the required test cases.", "Deleting mail the contract protects makes the filter infeasible, so its catch rate does not count. The 6 messages become cases a later filter must pass."),
          choice("weekly", "Adopt it, and send the hospital a weekly list of the messages it filtered out.", "A weekly list is a new contract the hospital has not agreed to, and the mail would still be deleted. An infeasible candidate does not replace the incumbent.", earlier("algorithms", 2))
        ],
        supported: "current"
      }
    },
    // Unit 6 ---------------------------------------------------------------------------------
    "comparison.pre.v2": {
      unit: "comparison",
      objective: "O6",
      kind: "prediction",
      prompt: "Before you read: your family’s ratings vary from week to week, even for the same cake. You try 20 recipes and keep the one rated highest this Sunday. How should you interpret its winning score before next Sunday?",
      options: [
        choice("higher", "Winning guarantees that the cake will score at least as highly next Sunday.", "A winning score does not guarantee the next score when ratings vary."),
        choice("lower", "It may include a favorable fluctuation, so next Sunday’s rating may be lower.", "The best score may include a favorable fluctuation that is not repeated."),
        choice("worse", "Winning among 20 means the recipe is worse than average.", "Being chosen does not make it worse than average.")
      ],
      supported: "lower",
      resolution: "If ratings vary from week to week, the highest of 20 scores may combine a good recipe with a favorable fluctuation. A later rating may be lower. The same selection effect can make the best of 25 prompt scores optimistic on one set of tickets."
    },
    "comparison.share": {
      unit: "comparison",
      objective: "O6",
      kind: "practice",
      prompt: "What do these two comparisons have in common that keeps either from crediting the new method?",
      options: [
        choice("parallel", "The new method split the work among several agents running side by side.", "That fits the three-agent review, but the prompt with retries is a single prompt. What both share is more effort: four times the calls in one, five retries per question in the other.", 1),
        choice("effort", "The new method also used more effort, so effort alone could explain the gain.", "Four times the calls in one case and five retries in the other: each new method had more effort, so the comparison cannot credit the method itself."),
        choice("known", "Each new method was scored against answers that were known before the run.", "Both were, and known answers make a score checkable, which is a strength of these comparisons. What keeps either from crediting the method is the extra calls or retries.", 1)
      ],
      supported: "effort"
    },
    "comparison.effort": {
      unit: "comparison",
      objective: "O6",
      kind: "practice",
      prompt: "A code-review agent with web search finds more bugs than the same agent without it, but the search version ran for 30 minutes per change against 5. What comparison would show whether search helped?",
      options: [
        choice("again", "Run the search version again on these changes and confirm its bug count holds.", "Repeating it checks the result is stable, not what caused it. The extra 25 minutes could explain the gain on their own.", 1),
        choice("larger", "Compare the two versions on a larger set of changes at their current time limits.", "More changes make each figure more precise, but the 6-to-1 time difference remains, so the gain could still come from time rather than search.", 1),
        choice("match", "Give the version without search 30 minutes too, then compare on new changes.", "Matching the effort leaves search as the main difference, and new changes keep the comparison clear of the cases you already looked at.")
      ],
      supported: "match"
    },
    "comparison.denominator": {
      unit: "comparison",
      objective: "O6",
      kind: "practice",
      type: "number",
      prompt: `An extractor was asked for ${invoices.required} required invoices. It returned outputs for ${invoices.returned}, and ${invoices.correct} of those were correct. What is its accuracy on the required set, as a percentage?`,
      answer: 100 * invoices.correct / invoices.required,
      tolerance: 0.5,
      units: "%",
      forms: numberForms,
      feedback: `The required roster has ${invoices.required} invoices, so the denominator is ${invoices.required}: ${invoices.correct} / ${invoices.required} = ${percent(invoices.correct / invoices.required)}%. The ${invoices.required - invoices.returned} missing outputs stay in the denominator as failures.`,
      errors: [
        { value: 100 * invoices.correct / invoices.returned, text: `That divides by the ${invoices.returned} outputs that came back. The ${invoices.required - invoices.returned} missing invoices are still required, so they stay in the denominator.`, teaches: 4 },
        { value: 100 * invoices.returned / invoices.required, text: "That is coverage, outputs returned over required invoices. Accuracy counts correct outputs over required invoices.", teaches: 4 }
      ],
      other: "Divide the correct outputs by the required invoices, not by the outputs that came back.",
      otherTeaches: 4
    },
    "comparison.fresh": {
      unit: "comparison",
      objective: "O6",
      kind: "practice",
      prompt: "You tuned a grading prompt on 60 essays until it agreed with teachers on 57. A colleague asks how well it will do on next term’s essays. Which estimate should you give?",
      options: [
        choice("measured", "57 of 60, or 95%, since that is its measured match with the teachers.", "The 60 essays shaped the prompt, so they are development data and the 95% is likely to overstate it. Essays it was not tuned on give an estimate.", 5),
        choice("adjust", "A little below 95%, to allow for next term’s essays being somewhat harder.", "Guessing an adjustment does not undo the tuning on these essays. Measure the frozen prompt on new essays instead.", 6),
        choice("new", "No figure yet: run the frozen prompt on new essays the teachers graded.", "Tuning on the 60 essays used them up as evidence. Freeze the prompt and measure it on essays it has not seen to get an estimate the tuning did not influence.")
      ],
      supported: "new"
    },
    "comparison.recall": {
      unit: "comparison",
      objective: "O5",
      kind: "check",
      prompt: "You suspect a memory leak in an image service and want a second engineer’s independent diagnosis. What do you send?",
      options: [
        choice("raw", "The memory graphs, the service code and its version, and a request for the cause.", "This gives every fact the diagnosis needs without your theory, so the engineer starts from the evidence. Check whatever they find against the graphs yourself."),
        choice("theory", "Your leak theory and a request to look for anything that would prove it wrong.", "That is a review of your idea, which is useful, but the engineer now starts from your theory rather than from the evidence.", earlier("delegation", 2)),
        choice("vague", "A one-line note that the service is slow, leaving the engineer free to look anywhere.", "Without the graphs and the code, the engineer has to guess. Leave out the theory, not the facts.", earlier("delegation", 2))
      ],
      supported: "raw",
      retry: {
        prompt: "A mobile app crashes on some phones after an update. You think low memory is the cause and want an independent second look. What do you send the helper?",
        options: [
          choice("groups", "Crash reports from affected and unaffected phones, and ask what separates them.", "This gives the facts without your theory, so the diagnosis starts from the evidence. Check what the helper says separates the groups before accepting it."),
          choice("note", "The crash reports, the app code and its version, and your note on low memory.", "Your note points the helper at your explanation. That is a review of your idea, not a diagnosis from the evidence.", earlier("delegation", 2)),
          choice("reviews", "A sentence saying that the app crashes, and access to its store reviews.", "Store reviews are not crash data, and a single sentence leaves the helper guessing. Leave out the theory, not the facts.", earlier("delegation", 2))
        ],
        supported: "groups"
      }
    },
    // Unit 7 ---------------------------------------------------------------------------------
    "stopping.share.v3": {
      unit: "stopping",
      objective: "O7",
      kind: "practice",
      prompt: "Given these requirements, what do the two cases have in common that makes the quick check more useful?",
      options: [
        choice("detail", "The longer check gives more detail, so it is the more careful choice.", "More detail helps when it can change what you do. In both cases the short check can rule an option out; the long one refines a number that cannot.", 1),
        choice("matters", "In each, the long check measures something the choice depends on.", "Speed and price can affect other decisions. In these cases, both timing results meet the target and either quoted price is acceptable. Refining those numbers would not change the choice.", 1),
        choice("rule", "The quick check can rule an option out; the long one refines a number.", "Data loss would rule the candidate out, and no delivery to your country would rule a vendor out. With the stated requirements, refining speed or price would not change the choice.")
      ],
      supported: "rule"
    },
    "stopping.value": {
      unit: "stopping",
      objective: "O7",
      kind: "practice",
      prompt: "You must choose tonight between two cloud regions for a new service. Region A is cheaper. A 10-minute check shows whether Region A offers the GPU type you need; a 3-hour study estimates its price saving more precisely. Which do you run?",
      options: [
        choice("gpu", "The 10-minute GPU check: no suitable GPU rules Region A out at any price.", "This result can change the decision, and it is cheap. A sharper price estimate matters only once the region can run the service."),
        choice("price", "The 3-hour price study, since lower cost is the reason to prefer Region A.", "A sharper price figure cannot help if Region A lacks the GPU, and it uses up the evening. Run the check that could rule the region out.", 1),
        choice("later", "Neither: choose Region A now and check the GPU after the service is running.", "Finding out after launch turns a 10-minute check into a failed launch. A cheap check that can change the decision is worth running first.", 3)
      ],
      supported: "gpu"
    },
    "stopping.stop.v2": {
      unit: "stopping",
      objective: "O7",
      kind: "practice",
      prompt: "An automated repair has tried four different patches. The same required test still fails after every attempt, and nobody set a stop rule. What should happen now?",
      options: [
        choice("more", "Run four more attempts: each patch was different, so one more of them may still pass.", "Different patches do not by themselves justify four more attempts. Preserve what the failures ruled out and use it to choose the next check, rather than committing another block of attempts without a stop rule.", 4),
        choice("handback", "Stop this branch and hand back the failing test and the four ruled-out patches.", "These four patches have not repaired the failing test. Handing back the test and failed patches preserves what they established, so the next attempt can use that evidence. Pausing this branch does not rule out further repair."),
        choice("done", "Report the repair as done, since four full attempts were completed in the time.", "Completed attempts are effort, not a result. The test still fails, so the handback has to say so.", 5)
      ],
      supported: "handback"
    },
    "stopping.recall.v2": {
      unit: "stopping",
      objective: "O6",
      kind: "check",
      prompt: "A team picked the best of 15 alert thresholds on last month’s 200 incidents and reports that it catches 96% of incidents. What does the 96% support?",
      options: [
        choice("expected", "It is the threshold’s expected catch rate on next month’s incidents.", "The 200 incidents chose the threshold, so its score on them is likely to overstate how it will do on new incidents.", earlier("comparison", 6)),
        choice("chosen", "It helped pick the threshold, so test the frozen one on new incidents.", "Choosing among 15 thresholds used the 200 incidents as development data. New incidents give an estimate the choice did not influence."),
        choice("nothing", "Nothing, since 200 incidents are too few to say anything about alerts.", "Selection can make this figure optimistic; it does not make it meaningless. A fresh test can estimate the threshold’s performance.", earlier("comparison", 5))
      ],
      supported: "chosen",
      retry: {
        prompt: "A clinic tuned a no-show prediction model by trying 10 settings on 300 past appointments and kept the one with the best score, 81%. What does the 81% support?",
        options: [
          choice("rerun", "It helped pick the setting, so rerun the chosen model on those 300 appointments.", "Rerunning on the appointments that picked the setting checks repeatability, not accuracy. Those 300 appointments are development data now.", earlier("comparison", 5)),
          choice("overstates", "It is a score used to choose the setting; measure it on appointments it has not seen.", "Choosing among 10 settings used the 300 appointments as development data. Appointments outside them give an estimate the choice did not influence."),
          choice("accuracy", "It is the model’s accuracy; ten settings are too few for the choice to matter.", "Even a few tries on one set can make the best score optimistic. Measure the chosen setting on new appointments.", earlier("comparison", 6))
        ],
        supported: "overstates"
      }
    },
    // Unit 8 ---------------------------------------------------------------------------------
    "workflow.start": {
      unit: "workflow",
      objective: "O8",
      kind: "practice",
      prompt: "You want an agent to keep a team’s API documentation in step with the code. Which first line of a workflow specification gives you the most to build on?",
      options: [
        choice("match", "Each public function’s documented parameters must match its code signature.", "This outcome can be checked by comparing the two, so it gives the workflow a pass rule to build the verifier around."),
        choice("wish", "Documentation should be accurate, complete and pleasant to read for developers.", "This states a wish with no way to check it. A specification needs an outcome you can test, such as each public function documented with its parameters.", 1),
        choice("roles", "Use two agents, one to write documentation and one to review it before merging.", "Roles come later, if a distinct task needs them. Without a testable outcome, neither agent knows what passing means.", 1)
      ],
      supported: "match"
    },
    "workflow.transition": {
      unit: "workflow",
      objective: "O8",
      kind: "practice",
      blank: "A",
      prompt: "Blank A: the second page of invoice 17 failed to load, so the verifier returned unknown for it. What does the workflow do with invoice 17?",
      options: [
        choice("pass", "Count invoice 17 as a pass, since the fields on its first page all matched.", "The first page says nothing about the fields on page 2. A pass needs evidence the verifier never received, so this lets an unread field through.", 3),
        choice("drop", "Leave invoice 17 out and score each candidate on the invoices that loaded.", "Leaving it out shrinks the required set after the result is known, which flatters every candidate. Invoice 17 needs its own path out of unknown.", 3),
        choice("narrow", "Check invoice 17 again once its second page loads, or hand it back naming the missing page.", "Unknown means the verifier had too little evidence to decide. Invoice 17 needs a path: another check once the page loads, a claim limited to page 1, or a handback that names the gap.")
      ],
      supported: "narrow"
    },
    "workflow.stop": {
      unit: "workflow",
      objective: "O8",
      kind: "practice",
      blank: "B",
      prompt: "Blank B: which stop rule fits this workflow?",
      options: [
        choice("confident", "Stop when the agent reports that it is confident the new parser handles the documents.", "Confidence is not an observation the workflow can check. A stop rule names a verified result or a spent limit.", 3),
        choice("beats", "Keep generating candidates until one beats the incumbent on field accuracy.", "If no candidate ever does, this never stops. A stop rule needs a limit as well as a success condition.", 3),
        choice("limit", "Stop at a candidate that passes and beats the incumbent, or after the third candidate.", "This names a verified success and a spent limit. If no candidate passes and beats the incumbent by the third, the incumbent stays, as the Select step says.")
      ],
      supported: "limit"
    },
    "workflow.claim.v2": {
      unit: "workflow",
      objective: "O8",
      kind: "practice",
      prompt: "Your workflow fixed 18 of 20 broken queries in its first real run. A manager asks whether it is better than an engineer working alone. What can you say?",
      options: [
        choice("yes", "Yes: 18 of 20 is a strong result for a workflow that runs without an engineer.", "This run fixed 18 of the 20 queries. Whether it beats an engineer needs the engineer measured too.", 5),
        choice("compare", "It fixed 18 of these 20; whether it beats an engineer needs a matched comparison.", "A successful run and a better method are separate claims. The second needs a matched comparison on fresh work."),
        choice("no", "No: two failures show the workflow is not ready to replace an engineer.", "Two failures do not show the engineer would do better. Without measuring the engineer, neither answer is supported.", 5)
      ],
      supported: "compare"
    },
    "workflow.recall": {
      unit: "workflow",
      objective: "O7",
      kind: "check",
      prompt: "A data migration must finish by 6 a.m., and the old system keeps working if you wait. At 5 a.m. you can run a 15-minute check that some rows lose their time zone, or a 50-minute check of how fast the import runs. Which do you run?",
      options: [
        choice("zone", "The 15-minute zone check; if rows lose their zone, keep the old system tonight.", "Lost time zones would rule the migration out, so this result can change the decision, and it leaves time to act on it."),
        choice("speed", "The 50-minute speed check, since a slow import is what would miss the deadline.", "A speed figure cannot help if the migration corrupts rows, and it uses most of the hour. Run the check that could rule it out.", earlier("stopping", 1)),
        choice("start", "Neither; start the migration now and watch for problems as it runs.", "Watching a live migration turns a 15-minute check into possible data loss. A cheap check that can change the decision comes first.", earlier("stopping", 3))
      ],
      supported: "zone",
      retry: {
        prompt: "A new search ranking is due to go live on Friday. You can spend an hour checking whether it hides results from paying customers, or a day measuring how much it raises click-through. Which comes first?",
        options: [
          choice("clicks", "The day-long click check; if clicks do not rise, keep the old ranking for now.", "A click figure cannot help if the ranking hides paying customers’ results, which would rule it out at any click rate.", earlier("stopping", 1)),
          choice("hour", "An hour on the paying-customer check, which could rule the ranking out.", "Hiding paying customers’ results would stop the launch whatever the clicks show, so this check can change the decision and costs less."),
          choice("launch", "Launch on Friday and compare paying-customer complaints the week after.", "Complaints arrive after the harm. A one-hour check before launch can rule the ranking out first.", earlier("stopping", 3))
        ],
        supported: "hour"
      }
    },
    "workflow.transfer": {
      unit: "workflow",
      objective: "O8",
      kind: "check",
      prompt: "A colleague’s workflow for triaging bug reports says: “An agent reads each report and assigns a priority, and a second agent reviews the priority. Repeat until both agree.” Which addition makes it a workflow you can test?",
      options: [
        choice("tiebreak", "A third agent that breaks the tie whenever the first two disagree on a report’s priority.", "A tiebreaker settles disagreements but still never checks a priority against anything known. The workflow needs cases with known priorities and a pass rule.", 1),
        choice("steps", "A longer instruction telling each agent to think step by step before choosing.", "A longer instruction may change the priorities, but nothing would show whether they are right. Add cases with known answers.", 1),
        choice("cases", "Fifty past reports with settled priorities, the current hit rate and a two-round stop.", "Known priorities give a pass rule, the current hit rate is a baseline, and two rounds are a stop rule. Now the workflow can be built and tested.")
      ],
      supported: "cases",
      retry: {
        prompt: "A plan for an agent that answers customer emails says: “Draft a reply, then ask a second agent whether it sounds helpful; send it when the second agent says yes.” Which addition makes it testable?",
        options: [
          choice("tone", "Fifty past emails with approved replies, a friendlier tone guide, and a two-draft limit.", "This has cases and a stop rule but no pass rule: approval of tone does not check that a reply is right.", 1),
          choice("cite", "Check on 50 past emails that each reply cites the order number and refund amount.", "This gives a pass rule the workflow can check, and 50 past emails to check it on. Tone can come after correctness."),
          choice("reviewer", "A second reviewing agent, so two opinions are needed before a reply is sent.", "More opinions about helpfulness still never check the reply against the facts in the email.", 1)
        ],
        supported: "cite"
      }
    }
  }, linkScan = { scanned: 3100, total: 4e3 }, thousands = (value) => value.toLocaleString("en-US"), dedupeExample = [7, 3, 7, 9], dedupeOutput = dedupeExample.filter((value) => dedupeExample.indexOf(value) === dedupeExample.lastIndexOf(value)), dedupeLost = dedupeExample.filter((value) => !dedupeOutput.includes(value))[0], extraRows = { returned: 12, expected: 10 }, timetable = { feasible: 22, clashing: 19 }, fraud = { flagged: 48, known: 50 }, fourCalls = { workflow: 5, single: 1 }, reports = { required: 40, returned: 35, correct: 30 }, poolFresh = { p: 0.2, n: 4, count: "four" }, poolMiss = exact(1 - poolFresh.p), poolAllMiss = exact(poolMiss ** poolFresh.n), poolKey = exact(100 * (1 - poolAllMiss)), sectionRetries = {
    "framing.parts": {
      prompt: "A delivery app tells a customer their parcel arrives Monday. The courier’s tracking page says Wednesday. Which of these statements is a hypothesis?",
      options: [
        choice("symptom", "The app’s message to this customer said Monday where the tracking page says Wednesday.", "This records what happened, so it is the observation. A hypothesis goes beyond it and proposes a cause you could check.", 1),
        choice("stale", "The app shows a delivery date it saved before the courier updated the route.", "This proposes a cause you can check: if it holds, the app’s stored date should be older than the courier’s latest update. That makes it a hypothesis."),
        choice("rule", "The app has to show the delivery date that the courier’s tracking page gives.", "This is a requirement the app must meet, so it belongs to the contract. A hypothesis proposes why the app did not meet it.", 1)
      ],
      supported: "stale"
    },
    "framing.capture": {
      type: "pipeline",
      prompt: "A voice-note app saves some reminders with the wrong date. Either speech recognition mishears the spoken date, or the model picks the wrong date from a correct transcript. Choose the stage where one capture tells these two explanations apart.",
      caption: "The voice-note app, from recording to saved reminder. Each arrow hands one stage’s output to the next; the model reads the transcript and writes the reminder.",
      stagesLabel: "Stages of the voice-note app; choose one",
      options: [
        choice("audio", "Voice recording", "The recording is the same under both explanations, so capturing it cannot tell them apart. Capture the handoff between the two suspect steps.", 3),
        choice("speech", "Speech recognition", "This is one of the two suspect steps. Watching it run does not show the text it produced; capture what it hands to the model.", 2),
        choice("transcript", "Transcript", "If the transcript already has the wrong date, recognition misheard it; if it has the right date, the model picked the wrong one. One capture separates the two."),
        choice("reminder", "Saved reminder", "You already know the reminder is wrong, and a wrong reminder fits both explanations. Capture what the model received instead.", 2)
      ],
      supported: "transcript"
    },
    "framing.record": {
      prompt: "Before rerunning a failing import, you wrote: “If the file encoding is the cause, the import will fail on line 212 again.” It fails on line 48 instead. What goes in your record?",
      options: [
        choice("rewrite", "Rewrite the prediction to name line 48, so the record matches what happened.", "Rewriting the prediction erases what you expected, so nobody can tell a tested idea from one fitted afterward. Keep it and record line 48 beside it.", 5),
        choice("discard", "Delete the encoding prediction, since a failure on a different line shows it was off.", "A missed prediction is still a result: it counts against the encoding idea as stated. Deleting it loses that and invites the same check again.", 5),
        choice("both", "Leave the line 212 prediction as written and note the failure at line 48 beside it.", "The prediction stays as evidence of what you expected. A failure at a different line is a surprise worth recording, and it points the next check at line 48.")
      ],
      supported: "both"
    },
    "verification.invariant": {
      prompt: "A function must return the order numbers from two lists combined, sorted and without repeats. Which check would catch an output that leaves out an order number from the second list?",
      options: [
        choice("sorted", "Check that each order number in the output is larger than the one before it.", "An output missing an order number can still be sorted with no repeats, so this check passes it. It tests order and leaves out membership.", 1),
        choice("size", "Check that the output is no longer than the two lists together.", "Dropping a number makes the output shorter, so this check passes the defect. Size cannot show which numbers survived.", 1),
        choice("covered", "Confirm that each number from both input lists can be found in the output.", "Looking up each input number in the output catches any number that went missing. Add the order and no-repeat checks to cover the rest of the contract.")
      ],
      supported: "covered"
    },
    "verification.control": {
      prompt: "A verifier for a shipping-cost calculator has passed each quote it saw last month. Before you rely on it, which run tells you most about the verifier itself?",
      options: [
        choice("known", "Feed it one quote you know is correct and one you altered by a dollar.", "A planted wrong quote that it should fail, beside a known right one that it should pass, tests whether it can tell them apart. A month of passes cannot show that."),
        choice("again", "Run it a second time on last month’s quotes and see whether its verdicts change.", "Running it again checks that it is consistent, not that it can fail anything. A verifier that passes everything is consistent too.", 3),
        choice("opinion", "Ask a second model to read its code and give a view on whether it is right.", "A reading gives an opinion, not a test. A quote whose correct verdict you already know shows whether the verifier reaches it.", 3)
      ],
      supported: "known"
    },
    "verification.coverage": {
      prompt: `A link checker scans a website and reports “no broken links”. Its log shows it reached ${thousands(linkScan.scanned)} of the site’s ${thousands(linkScan.total)} pages; the rest timed out. What should the report say?`,
      options: [
        choice("pass", "Pass: none of the links it followed was broken, so the links on the site work.", `None of the followed links failed, but ${thousands(linkScan.total - linkScan.scanned)} pages were never scanned. A claim about the whole site needs evidence about them.`, 5),
        choice("partial", `No broken links on ${thousands(linkScan.scanned)} pages; ${thousands(linkScan.total - linkScan.scanned)} not reached, so the whole site is unknown.`, `The check covered ${thousands(linkScan.scanned)} of ${thousands(linkScan.total)} pages. Report that coverage beside the clean result; the site is unknown until the other ${thousands(linkScan.total - linkScan.scanned)} are scanned.`),
        choice("fail", `Fail: ${thousands(linkScan.total - linkScan.scanned)} pages did not load in time, so the whole site has a fault to fix.`, "The pages timed out for the checker, which may be the checker’s own limit rather than the site’s. Fail claims a defect the evidence does not show.", 5)
      ],
      supported: "partial"
    },
    "verification.evaluate": {
      prompt: `Evaluate this. A teammate checks a function that should remove duplicate user IDs, keeping one of each. For ${listed(dedupeExample)} it returns ${listed(dedupeOutput)}. The teammate’s check confirms that no ID appears twice in the output, reports pass, and accepts the function. Which step is faulty?`,
      options: [
        choice("twice", "Checking that no ID appears twice is the wrong test for duplicates in the output.", "Checking that no ID repeats does test one requirement. The fault is what the check leaves out: whether each input ID is still there.", 1),
        choice("larger", "It does not try the function on a second, larger list of IDs.", "A larger list would not repair the check: it would still never look for the input IDs in the output. That missing comparison is the fault.", 1),
        choice("kept", "It does not ask whether each input ID still shows up in the output.", `The output has no repeats, but ${dedupeLost} is gone altogether. A check that looks up each input ID in the output sees that; a no-repeat check cannot.`)
      ],
      supported: "kept"
    },
    "verification.evaluate-why": {
      prompt: `A check for a function that removes duplicate IDs confirms that no ID appears twice in the output. Why does it pass the output ${listed(dedupeOutput)} for the input ${listed(dedupeExample)}?`,
      options: [
        choice("gone", `Dropping both copies of ${dedupeLost} leaves no repeat, so a no-repeat check finds nothing.`, `A no-repeat check asks about repeats, and removing each copy of a repeated ID removes the repeat too. A lookup of each input ID in the output sees that ${dedupeLost} is gone.`),
        choice("short", "The list is too short; a list of thousands of IDs would show the loss.", `Length is not the problem: the check passes this defect on a list of any length. Removing both copies of ${dedupeLost} leaves no repeat for it to find.`, 1),
        choice("order", "The output is in sorted order, and that hides the missing ID from a check of repeats.", `Order plays no part in a no-repeat check, which would pass ${listed([...dedupeOutput].reverse())} too. It passes because removing both copies of ${dedupeLost} leaves no repeat to find.`, 1)
      ],
      supported: "gone"
    },
    "search.refine": {
      prompt: `An assistant’s SQL query runs but returns ${extraRows.returned} rows where the test expects ${extraRows.expected}, and the test output lists the ${numberWords[extraRows.returned - extraRows.expected]} extra rows. Which next request gives the assistant new evidence?`,
      options: [
        choice("rows", `Paste the ${numberWords[extraRows.returned - extraRows.expected]} extra rows from the test output and ask for a corrected query.`, "The extra rows show what the query lets through, so a revision can address it. This is refinement: a new attempt shaped by feedback the last one produced."),
        choice("ten", `Ask for ten new versions of the query and keep the first one that returns ${extraRows.expected} rows.`, `Sampling may find a query with ${extraRows.expected} rows, but none of the ten draws on the extra rows you already have, and ${extraRows.expected} rows can still be the wrong ones.`, 1),
        choice("again", "Ask it to look over its query carefully once more and then send it back to you.", "Without the test output, the assistant has nothing new to go on, so it may reword the query and keep the defect.", 2)
      ],
      supported: "rows"
    },
    "search.coverage": {
      type: "number",
      prompt: `An assistant writes ${poolFresh.count} independent candidate fixes, each correct with probability ${poolFresh.p}. What is the chance, as a percentage, that at least one of them is correct?`,
      answer: poolKey,
      tolerance: 0.5,
      units: "%",
      forms: numberForms,
      feedback: `Each fix misses with chance 1 − ${poolFresh.p} = ${poolMiss}, and the pool misses only when all ${poolFresh.count} miss: ${Array(poolFresh.n).fill(poolMiss).join(" × ")} = ${poolAllMiss}. So at least one is correct with chance 1 − ${poolAllMiss} = ${exact(poolKey / 100)}, or ${percent(poolKey / 100)}%.`,
      errors: [
        { value: exact(poolFresh.p * 100), text: `That is the chance for one fix. With ${poolFresh.count}, the pool misses only when all of them miss.`, teaches: 3 },
        { value: exact(100 * poolAllMiss), text: `That is the chance that all ${poolFresh.count} are wrong. Subtract it from certainty to get the chance that at least one is right.`, teaches: 3 },
        { value: exact(poolFresh.p * poolFresh.n * 100), text: `Adding the ${poolFresh.count} chances double-counts the cases where more than one fix is right. Work from the chance that all of them miss.`, teaches: 3 },
        { value: exact(100 * (1 - poolFresh.p ** poolFresh.n)), text: `That subtracts the chance that all ${poolFresh.count} are right. The pool misses only when all are wrong, and each is wrong with chance ${poolMiss}.`, teaches: 3 }
      ],
      other: `Work from the chance that all ${poolFresh.count} fixes miss, then subtract it from certainty.`,
      otherTeaches: 3
    },
    "search.weak": {
      prompt: "A selection rule picks the candidate function with the fewest lines and runs no tests. You raise the number of candidates from 5 to 50. What is the likely effect on the function it picks?",
      options: [
        choice("shorter", "A short function that skips part of the task gets more chances to win.", "The rule rewards brevity, not correctness, so a larger pool gives a short wrong function more chances to come first. Add a correctness check before adding candidates."),
        choice("safer", "More correct functions mean more chances for the picked one to be correct.", "The pool may hold more correct functions, but the rule never looks at correctness. Fifty draws give it more chances to find a short wrong one.", 4),
        choice("none", "No real change, since the rule scores each function by itself.", "Scoring each function by itself does not stop the pool’s size from mattering: the more functions, the more likely a short wrong one comes first.", 3)
      ],
      supported: "shorter"
    },
    "algorithms.space": {
      prompt: "A class scheduler fills rooms one class at a time using a fixed priority rule. Which change searches a different space of timetables rather than tuning the current rule?",
      options: [
        choice("priority", "Raise the priority the rule gives to large classes from 2 to 3.", "This adjusts a number inside one heuristic, so the scheduler still builds timetables that rule’s way. It explores a narrow space.", 0),
        choice("comments", "Ask the assistant to add comments to the priority rule so the code reads more clearly.", "Comments may make the rule easier to read. The scheduler still searches the space that one rule builds, class by class.", 0),
        choice("grid", "Treat the timetable as a grid of class-room-hour slots and search over whole grids.", "A whole grid is a different representation, so the search can reach timetables the priority rule would never build one class at a time.")
      ],
      supported: "grid"
    },
    "algorithms.feasible": {
      prompt: `Two timetable candidates cover next term’s 80 classes. Candidate C uses ${timetable.feasible} rooms and places each class. Candidate D uses ${timetable.clashing} rooms but double-books one room on Tuesday at 10. The contract forbids double-booking. Which comparison is valid?`,
      options: [
        choice("fewer", `Prefer D, since ${timetable.clashing} rooms is ${timetable.feasible - timetable.clashing} fewer and a single clash is easy to fix by hand.`, "The clash makes D infeasible, and an infeasible candidate does not compete on room count, however small the fix looks.", 2),
        choice("cost", `Count D’s clash as one extra room, then compare its ${timetable.clashing + 1} rooms with C’s ${timetable.feasible}.`, "This prices a broken requirement, which the contract does not allow. Rule D out first, then compare feasible candidates.", 2),
        choice("feasible", `Rule D out for the clash, then set C’s ${timetable.feasible} rooms against the current timetable.`, `D is infeasible, so its ${timetable.clashing} rooms do not compete. Feasible candidates are compared on room count, here C against the timetable in use now.`)
      ],
      supported: "feasible"
    },
    "algorithms.incumbent": {
      prompt: "An automated search rewrites a working pricing function in place each round. Round 4 broke two tests, and the function from round 2, the last one that passed, was overwritten. What should the search have done?",
      options: [
        choice("slower", "Run its rounds more slowly, so each change could be reviewed before the next.", "Slower rounds do not keep the version that passed. Once a round overwrites it, it is gone however carefully the round was reviewed.", 3),
        choice("separate", "Build each round in its own copy and hold on to the best version that passed.", "Candidates built in their own copies cannot overwrite the incumbent, and holding on to the best checked version lets you return to round 2’s function."),
        choice("tests", "Add more tests, so the checked version is less likely to break in the first place.", "More tests may catch faults sooner, but the search still overwrites the one version that passed. Keeping the incumbent apart from the candidates protects it.", 3)
      ],
      supported: "separate"
    },
    "delegation.share": {
      prompt: "Case 1: you ask a colleague, “Can you confirm the slow page is caused by the new image library?” They read the library’s code, find a slow loop and report it as the cause; the page turns out to be slow because of a database query. Case 2: you ask a helper, “Please check whether the flaky test is a timing race.” It runs the test with timing logs and returns a patch that adds a delay; a week later the test fails again for another reason. What do these two cases have in common that makes each finding weak evidence?",
      options: [
        choice("framed", "In each, the request named a suspect, and the helper went looking for it.", "Each request named a suspect, so each helper looked for support for it and found some. A finding reached that way repeats the asker’s view rather than testing it."),
        choice("code", "In each, the helper read code but had no measurement of the real failure.", "That fits the first case, but the second helper ran the test with timing logs and still confirmed the race idea. What both requests share is a named suspect.", 2),
        choice("patch", "In each, the helper was asked for a fix before anyone had found the cause.", "That fits the second case, but the first colleague was asked to confirm a cause, not to fix anything. What both requests share is a named suspect.", 2)
      ],
      supported: "framed"
    },
    "delegation.brief": {
      prompt: "You want a helper to find out why some invoice emails are not delivered, without steering it. Which item should you leave out of the brief?",
      options: [
        choice("hunch", "Your hunch that a spam filter at the customers’ end is eating the invoice emails.", "This is your explanation. Leaving it out lets the helper diagnose from the evidence; ask for a review of your idea as a separate task."),
        choice("logs", "Your mail server’s logs for twenty undelivered invoices and for twenty that arrived.", "These are the raw observations the helper needs to compare. Leaving them out turns the diagnosis into guesswork.", 1),
        choice("config", "The sending code and the exact version that your server runs today.", "The helper needs the code and its exact version so its finding applies to what actually runs. Leave out your hunch, not the facts.", 1)
      ],
      supported: "hunch"
    },
    "delegation.handback": {
      prompt: "A helper reports: “Root cause found. The memory leak is in the image cache; my patch fixes it, and memory stays flat in my load test.” What do you do before merging?",
      options: [
        choice("trust", "Merge it, since the helper ran a load test and saw that memory stayed flat.", "The report describes a run you have not seen, possibly on another build or a different load. Replay it before you rely on it.", 4),
        choice("second", "Ask another helper to check the patch and say whether it looks right on their build.", "A second reading is another opinion about the patch, on another build. Running the load test on your own build is what tests it.", 4),
        choice("replay", "Run the load test yourself on your build and confirm memory stays flat there.", "The report is evidence to inspect. Running the test on your build checks the result applies here; also check that the helper did not change the load test.")
      ],
      supported: "replay"
    },
    "comparison.share": {
      prompt: "Case 1: a prompt chain answers 81% of quiz questions with 3 attempts each; the plain prompt, given one attempt, answers 70%. Case 2: a route planner with a 10-minute limit finds shorter routes than the old planner, which had 1 minute. What do these two comparisons have in common that keeps either from crediting the new method?",
      options: [
        choice("budget", "Each new method had more tries or more time than the method it beat.", "Three attempts against one, and ten minutes against one: each new method had more effort, so the comparison cannot credit the method itself."),
        choice("chain", "The new method chains several steps where the old method used a single one.", "That fits the prompt chain, but the route planner is not described as a chain. What both share is more effort: more attempts in one, more time in the other.", 1),
        choice("scored", "Each new method was scored on the cases the old method was scored on.", "Both were, and comparing on the cases both methods faced is a strength. What keeps either from crediting the method is the extra attempts or time.", 1)
      ],
      supported: "budget"
    },
    "comparison.effort": {
      prompt: `A translation workflow that drafts, critiques and revises scores higher than a single draft, but it makes ${fourCalls.workflow} model calls per document against ${numberWords[fourCalls.single]}. What comparison would show whether the critique step helped?`,
      options: [
        choice("match", `Let the single draft make ${numberWords[fourCalls.workflow]} calls too, and compare both on new documents.`, "Matching the calls leaves the critique step as the main difference, and new documents keep the comparison clear of the ones you already looked at."),
        choice("again", "Run the workflow once more on these documents and confirm that its score holds up.", `Running it again checks the result is stable, not what caused it. The ${numberWords[fourCalls.workflow - fourCalls.single]} extra calls could explain the gain on their own.`, 1),
        choice("larger", "Compare the two on a larger set of documents at the call counts they have now.", `More documents make each score more precise, but the ${fourCalls.workflow}-to-${fourCalls.single} call difference remains, so the gain could still come from calls rather than critique.`, 1)
      ],
      supported: "match"
    },
    "comparison.denominator": {
      type: "number",
      prompt: `A summarizer was asked for ${reports.required} required reports. It returned summaries for ${reports.returned}, and ${reports.correct} of those were correct. What is its accuracy on the required set, as a percentage?`,
      answer: 100 * reports.correct / reports.required,
      tolerance: 0.5,
      units: "%",
      forms: numberForms,
      feedback: `The required roster has ${reports.required} reports, so the denominator is ${reports.required}: ${reports.correct} / ${reports.required} = ${percent(reports.correct / reports.required)}%. The ${reports.required - reports.returned} missing summaries stay in the denominator as failures.`,
      errors: [
        { value: 100 * reports.correct / reports.returned, text: `That divides by the ${reports.returned} summaries that came back. The ${reports.required - reports.returned} missing reports are still required, so they stay in the denominator.`, teaches: 4 },
        { value: 100 * reports.returned / reports.required, text: "That is coverage, summaries returned over required reports. Accuracy counts correct summaries over required reports.", teaches: 4 }
      ],
      other: "Divide the correct summaries by the required reports, not by the summaries that came back.",
      otherTeaches: 4
    },
    "comparison.fresh": {
      prompt: `You adjusted a fraud rule on last quarter’s 500 transactions until it flagged ${fraud.flagged} of the ${fraud.known} known frauds. A manager asks how many frauds it will catch next quarter. What do you tell them?`,
      options: [
        choice("measured", `${fraud.flagged} of ${fraud.known}, or ${percent(fraud.flagged / fraud.known)}%, since that is the catch rate the rule has been measured at.`, `Those 500 transactions shaped the rule, so they are development data and the ${percent(fraud.flagged / fraud.known)}% is likely to overstate it. Transactions it was not adjusted on give an estimate.`, 5),
        choice("discount", `A bit under ${percent(fraud.flagged / fraud.known)}%, to allow for next quarter’s frauds being harder to spot.`, "Guessing an adjustment does not undo the tuning on these transactions. Measure the frozen rule on new ones instead.", 6),
        choice("pending", "Not yet: the rule needs a run on transactions it was not adjusted on first.", "Adjusting the rule on the 500 transactions used them up as evidence. Freeze the rule and measure it on transactions it has not seen to get an estimate the adjusting did not influence.")
      ],
      supported: "pending"
    },
    "stopping.share.v3": {
      prompt: "Case 1: an office meets your budget and other requirements, but you need a lease under a year. You can spend 10 minutes checking the lease rule or a day refining the acceptable rent estimate. Case 2: a cloud database meets your speed target and other requirements except its permitted region is unconfirmed. You can spend 15 minutes checking the region or a week refining the speed estimate. What makes the short check more useful in each case?",
      options: [
        choice("settle", "In each, the short check can settle the choice; the long one adds detail.", "A lease you cannot shorten or a database outside your region rules the option out. Rent and speed already meet the requirements in these cases; refining their values would not change the choice."),
        choice("thorough", "In each, the long check is the more thorough one, so it should be run first.", "Thoroughness helps when the result can change what you do. Here the short checks can rule an option out, and the long ones cannot.", 1),
        choice("price", "In each, the long check compares a cost on which the choice depends.", "Both long checks refine quantities already acceptable in these cases. The short checks can expose a requirement that rules an option out.", 1)
      ],
      supported: "settle"
    },
    "stopping.value": {
      prompt: "You must pick a payment provider by Friday. Provider B has lower fees. A 20-minute call shows whether B supports refunds in your currency, which you need; a two-day study estimates B’s fee savings more precisely. Which do you run?",
      options: [
        choice("study", "The two-day fee study, since lower fees are the whole reason to consider B.", "A sharper fee figure cannot help if B cannot refund in your currency, and it uses most of the week. Make the call that could rule B out.", 1),
        choice("later", "Neither: pick B now, and ask about refunds once the first payments are live.", "Finding out after launch turns a 20-minute call into a failed refund for a real customer. A cheap check that can change the decision comes first.", 3),
        choice("call", "The 20-minute call: without refunds in your currency, B is out at any fee.", "This result can change the decision, and it is cheap. A sharper fee estimate matters once B can serve your customers at all.")
      ],
      supported: "call"
    },
    "stopping.stop.v2": {
      prompt: "A search for a faster parser has run six rounds. The last three found nothing faster than the best checked version, and the stop rule set before the search says to stop after three rounds without progress. What should happen now?",
      options: [
        choice("stop", "End the search and return the best checked parser with the three rounds’ results.", "Three rounds without progress are the case the stop rule covers. Returning the best checked parser and what the rounds tried lets the next attempt start from what is known."),
        choice("continue", "Run more rounds while time remains, since a faster parser may still turn up later.", "Three rounds with no progress are what the stop rule covers. More rounds of the kind that found nothing are unlikely to change the result.", 4),
        choice("success", "Report that the search found the fastest parser possible after six rounds.", "Rounds without progress do not show that no faster parser exists. The handback states the best checked result and what was tried.", 5)
      ],
      supported: "stop"
    },
    "workflow.start": {
      prompt: "You want an agent to keep a product catalog’s prices in step with the price list from finance. Which first line of a workflow specification gives you the most to build on?",
      options: [
        choice("nice", "Prices on the site should be accurate, current and easy for shoppers to read.", "This states a wish with no way to check it. A specification needs an outcome you can test, such as each catalog price equal to the finance list.", 1),
        choice("agents", "Use one agent to update prices and another to review its changes before they go live.", "Roles come later, if a distinct task needs them. Without a testable outcome, neither agent knows what passing means.", 1),
        choice("equal", "The catalog price for a product ID equals the finance list price for that ID.", "This outcome can be checked by comparing the two lists, so it gives the workflow a pass rule to build the verifier around.")
      ],
      supported: "equal"
    },
    "workflow.transition": {
      prompt: "In the extraction workflow above, invoice 31 arrives as a photo the parser cannot read, and the verifier returns unknown for it. What does the workflow do with invoice 31?",
      options: [
        choice("fail", "Mark invoice 31 as failed, so each candidate is charged for missing it.", "A fail needs evidence that the candidate read it wrongly; here nothing could read it. Unknown needs its own path, not a verdict.", 3),
        choice("route", "Send invoice 31 for a text-extraction step first, or return it as unreadable.", "Unknown means the verifier had too little evidence to decide. Invoice 31 needs a path: another check after extraction, or a handback that names the gap."),
        choice("skip", "Skip invoice 31 and compare the candidates on the invoices that they could read.", "Skipping it shrinks the required set after the result is known, which flatters every candidate. Invoice 31 needs its own path out of unknown.", 3)
      ],
      supported: "route"
    },
    "workflow.stop": {
      prompt: "A workflow tunes a spam filter. Each round builds one new candidate filter, and the team can afford five rounds. Which stop rule fits it?",
      options: [
        choice("quiet", "Stop when a full week goes by without a single user complaint about spam in the inbox.", "Complaints are a slow, partial signal, and a quiet week can happen by chance. A stop rule names a verified result or a spent limit.", 3),
        choice("bounded", "End when a filter passes the test mail and beats the current one, or at round five.", "This names a verified success and a spent limit, and the current filter stays if no candidate passes and beats it by round five."),
        choice("better", "Stop when a filter beats the current one on test mail, and keep going until then.", "If no filter ever beats the current one, this never stops. A stop rule needs a limit as well as a success condition.", 3)
      ],
      supported: "bounded"
    },
    "workflow.claim.v2": {
      prompt: "Your release-notes workflow produced notes that reviewers approved for 9 of 10 releases. A director asks whether it writes better notes than the team does by hand. What can you say?",
      options: [
        choice("yes", "Yes: 9 of 10 approved is a strong record for notes written with no person involved.", "The workflow’s notes were approved for 9 of the 10 releases. Whether it beats the team needs the team’s notes judged in the way the workflow’s were.", 5),
        choice("no", "No: one rejected release shows it cannot yet match the team, so no comparison is needed.", "One rejection does not show the team would do better. Without judging the team’s notes, neither answer is supported.", 5),
        choice("separate", "Reviewers accepted nine of ten; compare against manual notes under equal conditions.", "A successful run and a better method are separate claims. The second needs the workflow and the team judged under matched conditions on fresh releases.")
      ],
      supported: "separate"
    }
  };
  for (let [id, retry] of Object.entries(sectionRetries)) items[id].retry = retry;
  var dateRange = { cases: 2e3, from: 1990, to: 2030 }, extractor = { overall: [90, 94], scanned: [88, 70], invoices: 400, scannedCount: 60 }, ranking = { overall: [31, 34], japan: [29, 22] }, ownChecks = {
    // assessment-02/05: distinguish the finite sample from its containing range or group.
    "verification.check.v3": {
      unit: "verification",
      objective: "O2",
      kind: "check",
      prompt: `Before release, a date formatter matches an independent oracle on ${thousands(dateRange.cases)} randomly generated dates between ${dateRange.from} and ${dateRange.to}. Which scope can the release note attach to this result?`,
      options: [
        choice("date-range", `Dates in the ${dateRange.from}–${dateRange.to} range; years outside that range remain unmeasured.`, `The ${thousands(dateRange.cases)} dates are a sample inside ${dateRange.from}–${dateRange.to}, not the whole range. A date omitted by the sample could still fail, even in a sampled year. Report the dates that ran.`, 6),
        choice("sampled-dates", `The ${thousands(dateRange.cases)} sampled dates; untested dates in that range remain unmeasured.`, `The formatter agreed with the oracle on the ${thousands(dateRange.cases)} dates that ran. That result leaves untested dates inside ${dateRange.from}–${dateRange.to} open, as well as dates outside the range.`),
        choice("valid-dates", "Valid calendar dates; malformed inputs and unsupported calendars remain unmeasured.", "All generated dates were valid, but the test did not cover all valid dates. Excluding malformed input does not fill gaps among valid dates in the sample’s range.", 6)
      ],
      supported: "sampled-dates",
      retry: {
        prompt: "A tax calculator matches independently calculated totals for 500 randomly selected returns from single filers with one income. Which claim belongs in the test report?",
        options: [
          choice("tested-returns", "These 500 return totals matched; other single-filer returns remain unmeasured.", "The comparison establishes agreement for the supplied returns. Another single filer with one income could have a deduction or amount that none of those 500 returns exercised."),
          choice("single-filers", "Single-filer returns with one income match; other filing groups remain unmeasured.", "The 500 returns form a sample of single filers with one income, not that entire group. A return outside the sample is untested even when its filing status and income count match.", 6),
          choice("supported-groups", "Supported filing groups match; unfamiliar deductions and tax rules remain unmeasured.", "The run contains one filing group and 500 particular returns. It cannot establish agreement for other supported groups, or for unseen returns in the group that ran.", 6)
        ],
        supported: "tested-returns"
      }
    },
    "search.check": {
      unit: "search",
      objective: "O3",
      kind: "check",
      prompt: "A search produced eight candidate parsers. An independent test suite fails all eight, each on a case with quotes inside quotes, and the selection rule picked the one with the fewest failures. Where should the next unit of effort go?",
      options: [
        choice("rule", "Repair the selection rule so it picks among the eight more carefully.", "No candidate passes, so a better rule has nothing valid to pick. Selection is not what limits this search.", 3),
        choice("more", "Generate sixteen more candidates with the current prompt and pick from all twenty-four.", "Eight attempts sharing one failure suggest a shared error, such as the prompt or the representation. More draws from that source tend to repeat it.", 4),
        choice("generate", "Change how candidates are generated, such as a parser that handles nesting, as none passes.", "Every candidate fails the nested-quote case, so the pool holds no valid parser to select. Broaden generation or change the representation before touching the rule.")
      ],
      supported: "generate",
      retry: {
        prompt: "An assistant wrote six candidate summaries of a court ruling. A clause checker finds that all six leave out the dissenting opinion, and the selection rule picked the shortest. What should change first?",
        options: [
          choice("dissent", "Give the generator what it is missing, such as the dissent itself, since no summary has it.", "All six miss the dissent, so the pool holds no complete summary. Generation, or what it is given, limits this search."),
          choice("pick", "Fix the rule so that it prefers summaries with more clauses, then pick again.", "No summary includes the dissent, so a better rule has nothing complete to pick. Selection is not the limit here.", 3),
          choice("six", "Ask for six more summaries, such as from a longer prompt, and pick from all twelve.", "Six summaries that share one omission point to a shared cause, such as a missing document. More draws from that source tend to repeat it.", 4)
        ],
        supported: "dissent"
      }
    },
    "algorithms.check": {
      unit: "algorithms",
      objective: "O4",
      kind: "check",
      prompt: "Three candidate image resizers were tested. A is fastest but crops some images by one pixel; B is second fastest and passes all the checks; C passes all the checks and is slowest. The contract forbids cropping, and the current resizer is slower than B. Which should replace the current resizer?",
      options: [
        choice("a", "A, after a follow-up fix for the one-pixel crops, since it is fastest.", "A is infeasible as it stands; a planned fix is a new candidate that has to pass its own checks. Speed counts among feasible candidates.", 2),
        choice("b", "B: it passes the checks and beats both C and the current resizer on speed.", "A is ruled out by the crops, so the comparison is among feasible candidates. B passes and is faster than the current resizer, so it may replace it; keep the current one saved."),
        choice("c", "C, since passing the checks matters more than speed and C is the safest.", "B and C both pass, so feasibility does not separate them. Among feasible candidates the objective decides, and B is faster.", 2)
      ],
      supported: "b",
      retry: {
        prompt: "Three candidate spell checkers were tested. P flags the most errors but rejects some words from the required medical word list; Q meets the requirements and flags more errors than R; R meets the requirements. The current checker flags fewer errors than Q. Which should replace the current checker?",
        options: [
          choice("p", "P, once someone adds the medical words to it, since it flags the most errors.", "P is infeasible as it stands; adding the words makes a new candidate that has to pass its own checks before it competes.", 2),
          choice("r", "R, since passing the checks matters more than how many errors get flagged.", "Q and R both meet the requirements, so feasibility does not separate them. Among feasible candidates the objective decides, and Q flags more.", 2),
          choice("q", "Q, which meets the requirements and flags more errors than R or the current checker.", "P is ruled out by the rejected medical words, so the comparison is among feasible candidates. Q meets the requirements and does best on the objective.")
        ],
        supported: "q"
      }
    },
    "delegation.check": {
      unit: "delegation",
      objective: "O5",
      kind: "check",
      prompt: "You ask a helper to find a sequence of events that makes an order ship twice. Which return should you ask for, so you can check its answer?",
      options: [
        choice("replay", "The event sequence as a script that reproduces the double shipment, with the code version used.", "A script you can run against the code version it names lets you confirm the double shipment yourself before you trust the diagnosis."),
        choice("story", "A written explanation of why double shipping happens, with a confidence level for it.", "An explanation and a confidence level are claims to weigh, not something you can run. Ask for an artifact you can replay against the real code.", 1),
        choice("fix", "A patch that stops double shipping, tested by the helper on its own copy of the code.", "A patch answers a different question, and its test ran where you cannot see it. Ask for the failing sequence first, then test any fix against it.", 4)
      ],
      supported: "replay",
      retry: {
        prompt: "You ask a helper to find why a nightly sync sometimes deletes a customer’s notes. Which return lets you check its answer?",
        options: [
          choice("theory", "A short account of the likely cause, ranked against two other possible causes.", "A ranked account is a set of claims to weigh, not something you can run. Ask for an artifact you can replay on your build.", 1),
          choice("guard", "A change that blocks deletes during the sync, tested on the helper’s machine.", "A change answers a different question, and it was tested where you cannot see it. Ask for the failing case first, then test any fix against it.", 4),
          choice("repro", "A data set and command that make the sync delete notes on the current build.", "A data set and command you can run on the current build let you see the deletion yourself before you trust the diagnosis.")
        ],
        supported: "repro"
      }
    },
    "comparison.check": {
      unit: "comparison",
      objective: "O6",
      kind: "check",
      prompt: `A new invoice extractor scores ${extractor.overall[1]}% overall against ${extractor.overall[0]}% for the current one, on the same ${extractor.invoices} invoices with the same model and calls. Before the run you fixed this rule: adopt only if no required group gets worse. Scanned invoices, a required group of ${extractor.scannedCount}, drop from ${extractor.scanned[0]}% to ${extractor.scanned[1]}%. What do you decide?`,
      options: [
        choice("adopt", `Adopt it: ${numberWords[extractor.overall[1] - extractor.overall[0]]} points better overall on a matched comparison is a real gain.`, "The overall gain is real on these invoices, but the rule fixed before the run says a worse required group blocks adoption. Bending it now would excuse the regression.", 3),
        choice("keep", "Keep the current extractor; the scanned group got worse, which the fixed rule does not allow.", "The rule was fixed before the results so it could not be bent to fit them. Keep the current extractor, and treat the scanned invoices as the case the next candidate must fix."),
        choice("drop", "Adopt it for digital invoices and leave the scanned ones out of the comparison.", "Removing the group that got worse changes the required set after the results are known. A narrower use needs its own rule fixed in advance.", 4)
      ],
      supported: "keep",
      retry: {
        prompt: `A new search ranking raises click-through from ${ranking.overall[0]}% to ${ranking.overall[1]}% on one set of queries with matched compute. The rule set before the test says no required market may drop. In the Japanese market, which is required, click-through falls from ${ranking.japan[0]}% to ${ranking.japan[1]}%. What do you decide?`,
        options: [
          choice("ship", `Ship it everywhere: ${numberWords[ranking.overall[1] - ranking.overall[0]]} points of overall gain on a matched test is a real result.`, "The overall gain is real, but the rule set before the test says a required market that drops blocks the launch. Bending it now would excuse the drop.", 3),
          choice("split", "Ship it outside Japan, keep the current ranking there, and drop Japan from the result.", "Removing the market that got worse changes the required set after the results are known. A narrower launch needs its own rule set in advance.", 4),
          choice("hold", "Hold the current ranking: a required market dropped, and the rule set before the test forbids that.", "The rule was set before the results so it could not be bent to fit them. Hold the current ranking and treat the Japanese market as the case the next version must fix.")
        ],
        supported: "hold"
      }
    },
    "stopping.check": {
      unit: "stopping",
      objective: "O7",
      kind: "check",
      prompt: "Your time runs out while a security scan of a candidate login library is still running. The current library works and passed its last scan. What should your handback say?",
      options: [
        choice("passed", "The candidate passed so far: the scan found no problem before time ran out.", "An interrupted scan has no verdict. Reporting “no problem so far” as a pass invites someone to switch on evidence that never finished.", 5),
        choice("failed", "The candidate failed: it did not finish its security scan in the time allowed.", "Running out of time is not a defect in the library. Recording a fail claims evidence the scan never produced.", 5),
        choice("open", "Keep the current library; record the security scan as unfinished, with the command to rerun it.", "The working library stays, and the open question is recorded as open, with the check the next person can run. Nothing is claimed that the evidence did not establish.")
      ],
      supported: "open",
      retry: {
        prompt: "A two-hour accessibility audit of a redesigned checkout page is half done when the release window closes. The current checkout passed its last audit. What should your handback say?",
        options: [
          choice("half", "Ship nothing new yet: the redesign’s audit is half done, and its remaining steps are listed.", "The working checkout stays, the unfinished audit is reported as unfinished, and the next person knows what is left to check."),
          choice("pass", "The redesign passed: the half of the audit that ran found no problems.", "Half an audit has no verdict. The steps that did not run may hold the problems, so a pass claims more than the evidence shows.", 5),
          choice("fail", "Keep the current checkout, and mark the redesign as failed for not finishing the audit.", "Keeping the current checkout is right, but an unfinished audit is not a failure of the redesign. Record it as unfinished, not failed.", 5)
        ],
        supported: "half"
      }
    }
  };
  Object.assign(items, ownChecks);
  var retiredItems = {
    "verification.check.v2": {
      unit: "verification",
      objective: "O2",
      kind: "check",
      prompt: `A new date-formatting function passes ${thousands(dateRange.cases)} randomly generated dates between ${dateRange.from} and ${dateRange.to}. A colleague wants the release notes to say it formats dates correctly. What does the test support?`,
      options: [
        choice("general", `That it formats dates in general, since ${thousands(dateRange.cases)} random cases is a large sample.`, `A finite set of cases supports a claim about those cases. Dates outside ${dateRange.from} to ${dateRange.to}, such as a leap day in 2100, were never tested.`, 6),
        choice("bounded", `No failure on ${thousands(dateRange.cases)} dates from ${dateRange.from} to ${dateRange.to}; other dates are not covered.`, "Finite cases support a bounded claim. The release notes can say what ran; a claim about all dates needs an argument or tests that reach the other ranges."),
        choice("nothing", "Nothing at all: random tests cannot show anything about a date function.", "Random cases do support a claim, about the cases that ran. The problem is stretching that claim past them, not the cases themselves.", 6)
      ],
      supported: "bounded",
      retired: !0,
      retry: {
        prompt: "A tax calculator passes 500 test returns, all for single filers with one income. The team wants to say it computes tax correctly. What does the test support?",
        options: [
          choice("filers", "Agreement with the expected totals for the supplied examples; accuracy elsewhere remains unmeasured.", "These 500 cases support a claim about those returns. Other returns, including ones with two incomes or joint filers, were not tested."),
          choice("broad", "Correct results for returns in general, since 500 passing returns is a large test set.", "Five hundred returns of one kind say nothing about kinds that never ran. The claim has to stay inside the cases tested.", 6),
          choice("none", "Nothing at all, since tests on a fixed set of returns cannot support any claim.", "A fixed set of returns supports a claim about those returns. The mistake is stretching it past them, not making it.", 6)
        ],
        supported: "filers"
      }
    },
    "stopping.share.v2": {
      unit: "stopping",
      objective: "O7",
      kind: "practice",
      prompt: "In the replacement example, the candidate meets all other release requirements and either timing result meets the speed target. What do these two comparisons have in common that makes the quick check more useful?",
      options: [
        {
          id: "detail",
          label: "The longer check gives more detail, so it is the more careful choice.",
          feedback: "More detail helps when it can change what you do. In both cases the short check can rule an option out; the long one refines a number that cannot.",
          teaches: 1
        },
        {
          id: "matters",
          label: "In each, the long check measures something the choice depends on.",
          feedback: "It does: speed and price both bear on the choice. Which check runs first turns on something else: the quick check can rule an option out, and the long one sharpens a number.",
          teaches: 1
        },
        {
          id: "rule",
          label: "The quick check can rule an option out; the long one refines a number.",
          feedback: "Data loss would rule the candidate out, and no delivery to your country would rule a vendor out. Neither speed nor price to the cent can do that."
        }
      ],
      supported: "rule",
      retry: {
        prompt: "Case 1: before renting an office, you can spend 10 minutes checking whether it allows a lease of under a year, which you need, or a day comparing its rent with nearby offices. Case 2: before picking a cloud database, you can spend 15 minutes checking whether it runs in the region you are required to use, or a week measuring its speed. What do these two choices have in common that decides which check to run first?",
        options: [
          {
            id: "settle",
            label: "In each, the short check can settle the choice; the long one adds detail.",
            feedback: "A lease you cannot shorten or a database outside your region rules the option out whatever the rent or speed. The long checks sharpen a number that cannot do that."
          },
          {
            id: "thorough",
            label: "In each, the long check is the more thorough one, so it should be run first.",
            feedback: "Thoroughness helps when the result can change what you do. Here the short checks can rule an option out, and the long ones cannot.",
            teaches: 1
          },
          {
            id: "price",
            label: "In each, the long check compares a cost on which the choice depends.",
            feedback: "That fits the office rent, but a speed measurement is not a cost. What both share is that the short check can rule the option out.",
            teaches: 1
          }
        ],
        supported: "settle"
      },
      retired: !0
    },
    "stopping.stop": {
      unit: "stopping",
      objective: "O7",
      kind: "practice",
      prompt: "An automated repair has failed one test in each of its last four attempts, with a different patch each time. Nobody set a stop rule. What should happen now?",
      options: [
        {
          id: "more",
          label: "Run four more attempts: each patch was different, so one more of them may still pass.",
          feedback: "Different patches do not by themselves justify four more attempts. Preserve what the failures ruled out and use it to choose the next check, rather than committing another block of attempts without a stop rule.",
          teaches: 4
        },
        {
          id: "handback",
          label: "Stop this branch and hand back the failing test and the four ruled-out patches.",
          feedback: "These four patches have not repaired the failing test. Handing back the test and failed patches preserves what they established, so the next attempt can use that evidence. Pausing this branch does not rule out further repair."
        },
        {
          id: "done",
          label: "Report the repair as done, since four full attempts were completed in the time.",
          feedback: "Completed attempts are effort, not a result. The test still fails, so the handback has to say so.",
          teaches: 5
        }
      ],
      supported: "handback",
      retry: {
        prompt: "A search for a faster parser has run six rounds. The last three found nothing faster than the best checked version, and the stop rule set before the search says to stop after three rounds without progress. What should happen now?",
        options: [
          {
            id: "stop",
            label: "End the search and return the best checked parser with the three rounds’ results.",
            feedback: "Three rounds without progress are the case the stop rule covers. Returning the best checked parser and what the rounds tried lets the next attempt start from what is known."
          },
          {
            id: "continue",
            label: "Run more rounds while time remains, since a faster parser may still turn up later.",
            feedback: "Three rounds with no progress are what the stop rule covers. More rounds of the kind that found nothing are unlikely to change the result.",
            teaches: 4
          },
          {
            id: "success",
            label: "Report that the search found the fastest parser possible after six rounds.",
            feedback: "Rounds without progress do not show that no faster parser exists. The handback states the best checked result and what was tried.",
            teaches: 5
          }
        ],
        supported: "stop"
      },
      retired: !0
    },
    "stopping.share": {
      unit: "stopping",
      objective: "O7",
      kind: "practice",
      prompt: "What do these two choices have in common that decides which check to run first?",
      options: [
        {
          id: "detail",
          label: "The longer check gives more detail, so it is the more careful choice.",
          feedback: "More detail helps when it can change what you do. In both cases the short check can rule an option out; the long one refines a number that cannot.",
          teaches: 1
        },
        {
          id: "matters",
          label: "In each, the long check measures something the choice depends on.",
          feedback: "It does: speed and price both bear on the choice. Which check runs first turns on something else: the quick check can rule an option out, and the long one sharpens a number.",
          teaches: 1
        },
        {
          id: "rule",
          label: "The quick check can rule an option out; the long one refines a number.",
          feedback: "Data loss would rule the candidate out, and no delivery to your country would rule a vendor out. Neither speed nor price to the cent can do that."
        }
      ],
      supported: "rule",
      retry: {
        prompt: "Case 1: before renting an office, you can spend 10 minutes checking whether it allows a lease of under a year, which you need, or a day comparing its rent with nearby offices. Case 2: before picking a cloud database, you can spend 15 minutes checking whether it runs in the region you are required to use, or a week measuring its speed. What do these two choices have in common that decides which check to run first?",
        options: [
          {
            id: "settle",
            label: "In each, the short check can settle the choice; the long one adds detail.",
            feedback: "A lease you cannot shorten or a database outside your region rules the option out whatever the rent or speed. The long checks sharpen a number that cannot do that."
          },
          {
            id: "thorough",
            label: "In each, the long check is the more thorough one, so it should be run first.",
            feedback: "Thoroughness helps when the result can change what you do. Here the short checks can rule an option out, and the long ones cannot.",
            teaches: 1
          },
          {
            id: "price",
            label: "In each, the long check compares a cost on which the choice depends.",
            feedback: "That fits the office rent, but a speed measurement is not a cost. What both share is that the short check can rule the option out.",
            teaches: 1
          }
        ],
        supported: "settle"
      },
      retired: !0
    },
    "stopping.recall": {
      unit: "stopping",
      objective: "O6",
      kind: "check",
      prompt: "A team picked the best of 15 alert thresholds on last month’s 200 incidents and reports that it catches 96% of incidents. What does the 96% support?",
      options: [
        {
          id: "expected",
          label: "It is the threshold’s expected catch rate on next month’s incidents.",
          feedback: "The 200 incidents chose the threshold, so its score on them is likely to overstate how it will do on new incidents.",
          teaches: {
            unit: "comparison",
            paragraph: 6
          }
        },
        {
          id: "chosen",
          label: "It helped pick the threshold, so test the frozen one on new incidents.",
          feedback: "Choosing among 15 thresholds used the 200 incidents as development data. New incidents give an estimate the choice did not influence."
        },
        {
          id: "nothing",
          label: "Nothing, since 200 incidents are too few to say anything about alerts.",
          feedback: "Selection makes the figure optimistic, not meaningless. A fresh test can still show the threshold is good.",
          teaches: {
            unit: "comparison",
            paragraph: 5
          }
        }
      ],
      supported: "chosen",
      retry: {
        prompt: "A clinic tuned a no-show prediction model by trying 10 settings on 300 past appointments and kept the one with the best score, 81%. What does the 81% support?",
        options: [
          {
            id: "rerun",
            label: "It helped pick the setting, so rerun the chosen model on those 300 appointments.",
            feedback: "Rerunning on the appointments that picked the setting checks repeatability, not accuracy. Those 300 appointments are development data now.",
            teaches: {
              unit: "comparison",
              paragraph: 5
            }
          },
          {
            id: "overstates",
            label: "It overstates the model; measure that setting on appointments it has not seen.",
            feedback: "Choosing among 10 settings used the 300 appointments as development data. Appointments outside them give an estimate the choice did not influence."
          },
          {
            id: "accuracy",
            label: "It is the model’s accuracy; ten settings are too few for the choice to matter.",
            feedback: "Even a few tries on one set make the best score optimistic. Measure the chosen setting on new appointments.",
            teaches: {
              unit: "comparison",
              paragraph: 6
            }
          }
        ],
        supported: "overstates"
      },
      retired: !0
    },
    "comparison.pre": {
      unit: "comparison",
      objective: "O6",
      kind: "prediction",
      prompt: "Before you read: you try 20 new cake recipes on your family and keep the one they rated highest this Sunday. If you bake it again next Sunday, how will its rating compare?",
      options: [
        {
          id: "higher",
          label: "As high or higher: it won the comparison, so it is the best recipe.",
          feedback: "Winning includes luck."
        },
        {
          id: "lower",
          label: "Somewhat lower: part of its winning score was a lucky Sunday.",
          feedback: "The luck that helped it win does not come back."
        },
        {
          id: "worse",
          label: "Much lower: a recipe chosen from 20 is usually worse than average.",
          feedback: "Being chosen does not make it worse than average."
        }
      ],
      supported: "lower",
      resolution: "The best guess for next Sunday is somewhat lower. The highest of 20 ratings belongs to a recipe that was good and also had a lucky Sunday, and the luck does not come back. The same happens when you keep the best of 25 prompts on one set of tickets and report its score.",
      retired: !0
    },
    "workflow.claim": {
      unit: "workflow",
      objective: "O8",
      kind: "practice",
      prompt: "Your workflow fixed 18 of 20 broken queries in its first real run. A manager asks whether it is better than an engineer working alone. What can you say?",
      options: [
        {
          id: "yes",
          label: "Yes: 18 of 20 is a strong result for a workflow that runs without an engineer.",
          feedback: "A strong run shows the workflow works on these queries. Whether it beats an engineer needs the engineer measured too.",
          teaches: 5
        },
        {
          id: "compare",
          label: "It works on these 20; whether it beats an engineer needs a matched comparison.",
          feedback: "A successful run and a better method are separate claims. The second needs a matched comparison on fresh work."
        },
        {
          id: "no",
          label: "No: two failures show the workflow is not ready to replace an engineer.",
          feedback: "Two failures do not show the engineer would do better. Without measuring the engineer, neither answer is supported.",
          teaches: 5
        }
      ],
      supported: "compare",
      retry: {
        prompt: "Your release-notes workflow produced notes that reviewers approved for 9 of 10 releases. A director asks whether it writes better notes than the team does by hand. What can you say?",
        options: [
          {
            id: "yes",
            label: "Yes: 9 of 10 approved is a strong record for notes written with no person involved.",
            feedback: "A strong run shows the workflow works on these releases. Whether it beats the team needs the team’s notes judged in the way the workflow’s were.",
            teaches: 5
          },
          {
            id: "no",
            label: "No: one rejected release shows it cannot yet match the team, so no comparison is needed.",
            feedback: "One rejection does not show the team would do better. Without judging the team’s notes, neither answer is supported.",
            teaches: 5
          },
          {
            id: "separate",
            label: "It produced approved notes here; beating the team needs both judged on new releases.",
            feedback: "A successful run and a better method are separate claims. The second needs the workflow and the team judged under matched conditions on fresh releases."
          }
        ],
        supported: "separate"
      },
      retired: !0
    },
    "verification.check": {
      unit: "verification",
      objective: "O2",
      kind: "check",
      prompt: "A new date-formatting function passes 2,000 randomly generated dates between 1990 and 2030. A colleague wants the release notes to say it formats dates correctly. What does the test support?",
      options: [
        {
          id: "general",
          label: "That it formats dates in general, since 2,000 random cases is a large sample.",
          feedback: "A finite set of cases supports a claim about those cases. Dates outside 1990 to 2030, such as a leap day in 2100, were never tested.",
          teaches: 6
        },
        {
          id: "bounded",
          label: "No failure on 2,000 dates from 1990 to 2030; other dates are not covered.",
          feedback: "Finite cases support a bounded claim. The release notes can say what ran; a claim about all dates needs an argument or tests that reach the other ranges."
        },
        {
          id: "nothing",
          label: "Nothing at all: random tests cannot show anything about a date function.",
          feedback: "Random cases do support a claim, about the cases that ran. The problem is stretching that claim past them, not the cases themselves.",
          teaches: 6
        }
      ],
      supported: "bounded",
      retry: {
        prompt: "A tax calculator passes 500 test returns, all for single filers with one income. The team wants to say it computes tax correctly. What does the test support?",
        options: [
          {
            id: "filers",
            label: "Correct results for single filers with one income; no claim yet for the rest.",
            feedback: "Finite cases support a bounded claim. Returns with two incomes or joint filers were never tested, so nothing is known about them yet."
          },
          {
            id: "broad",
            label: "Correct results for returns in general, since 500 passing returns is a large test set.",
            feedback: "Five hundred returns of one kind say nothing about kinds that never ran. The claim has to stay inside the cases tested.",
            teaches: 6
          },
          {
            id: "none",
            label: "Nothing at all, since tests on a fixed set of returns cannot support any claim.",
            feedback: "A fixed set of returns supports a claim about those returns. The mistake is stretching it past them, not making it.",
            teaches: 6
          }
        ],
        supported: "filers"
      },
      retired: !0
    }
  };
  function itemFor(id) {
    if (typeof id != "string") return null;
    if (Object.hasOwn(items, id)) return items[id];
    if (Object.hasOwn(retiredItems, id)) return retiredItems[id];
    let base = id.endsWith(".fresh") ? id.slice(0, -6) : null, item = base ? itemFor(base) : null;
    return item?.retry ? { ...item.retry, unit: item.unit, objective: item.objective, kind: item.kind, fresh: !0, base, ...item.retired ? { retired: !0 } : {} } : null;
  }
  var discoveryTasks = { 1: {
    revision: 1,
    claim: "Every finite simple undirected graph with at least three nodes and degree two at every node is connected.",
    scopePrompt: "Suppose an exhaustive check of all graphs with 3–8 nodes finds no counterexample to a repaired claim. What does that establish?",
    scopeOptions: [
      ["finite", "No counterexample in that finite domain; larger graphs still need an argument."],
      ["proof", "The repaired claim is proved for every finite graph."]
    ],
    noveltyOptions: [
      ["known", "Known elementary graph fact, used here as a teaching exercise."],
      ["new", "A novel result because I constructed the witness myself."]
    ]
  } }, discoveryTask = discoveryTasks[1], discoveryTaskFor = (revision) => discoveryTasks[revision] ?? null;

  // methods-state.mjs
  var projectFields = [
    ["decision", "Decision and contract", "Name a real task, an action you could take, and the behavior that must remain correct."],
    ["baseline", "Ordinary-work baseline", "Describe what you would do without this workflow, with comparable tools and total effort."],
    ["search", "Candidate generation and representation", "What can change? Choose sampling, refinement, a different representation, or no search; explain why."],
    ["verifier", "Verifier: pass, fail, unknown and controls", "Define pass, fail and unknown. Include a known-valid case, a planted fault, and an independent evidence path."],
    ["delegation", "Delegation and context", "Assign one bounded question, exact inputs, permissions and a checkable return, or explain why no helper is needed."],
    ["budget", "Resource allocation and stopping", "Count generation, verification, selection and repair. State what observation makes you stop or switch approach."],
    ["evaluation", "Comparison and confirmation", "Freeze the task roster and acceptance rule. Separate development from confirmation, and preserve failures and incomplete runs."],
    ["handoff", "Evidence and next action", "Specify what a reviewer must be able to replay, which claim it supports, and what remains unresolved."]
  ], baselineWork = /\b(baseline|ordinary|current|existing|by hand|manual(ly)?|single[- ]agent|without (this|the) workflow)\b/i, matchedEffort = /\b(effort|comparable|equal|matched|same (tools|model|budget|time|calls)|budget|calls|hours?|minutes?|tokens?|cost)\b/i, limitWithUnit = /(\$\s?\d|\b\d+(\.\d+)?\s*(%|percent|rounds?|attempts?|tries|candidates?|minutes?|mins?|hours?|hrs?|seconds?|days?|calls?|tokens?|dollars?|queries|iterations?|runs?|steps?|helpers?|samples?|cases?)\b)/i, projectCriteria = [
    { field: "decision", unit: "framing", requirement: "Names the behavior that must remain correct.", test: (text2) => /\b(must|requires?|required|correct|contract)\b/i.test(text2) },
    // Finding 12 (assessment-09): the baseline must name the work it compares against and an effort it matches; a
    // number needs a unit, so a cross-reference such as “see unit 2” is not a limit.
    { field: "baseline", unit: "comparison", requirement: "Describes ordinary work with comparable effort.", test: (text2) => baselineWork.test(text2) && matchedEffort.test(text2) },
    { field: "search", unit: "search", requirement: "Chooses sampling, refinement, a representation change or no search.", test: (text2) => /\b(sampl\w*|refin\w*|representation|no search|candidates?)\b/i.test(text2) },
    { field: "verifier", unit: "verification", requirement: "Defines pass, fail and unknown.", test: (text2) => ["pass", "fail", "unknown"].every((word) => new RegExp("\\b" + word, "i").test(text2)) },
    { field: "verifier", unit: "verification", requirement: "Includes a control: a known-valid case or a planted fault.", test: (text2) => /\b(control|planted|known[- ](valid|good|bad|wrong)|seeded)\b/i.test(text2) },
    { field: "delegation", unit: "delegation", requirement: "Names a checkable return, or says why no helper is needed.", test: (text2) => /\b(returns?|hand ?back|reproduc\w*|no helper|not needed)\b/i.test(text2) },
    { field: "budget", unit: "stopping", requirement: "States a limit as a number.", test: (text2) => limitWithUnit.test(text2) },
    { field: "budget", unit: "stopping", requirement: "States what makes you stop or switch approach.", test: (text2) => /\b(stop\w*|until|switch\w*|give up|hand ?back)\b/i.test(text2) },
    { field: "evaluation", unit: "comparison", requirement: "Separates development cases from fresh confirmation cases.", test: (text2) => /\b(fresh|new cases|held[- ]?out|unseen|confirmation)\b/i.test(text2) },
    { field: "handoff", unit: "workflow", requirement: "Says what a reviewer must be able to replay.", test: (text2) => /\b(replay\w*|reproduc\w*|rerun\w*|command)\b/i.test(text2) }
  ];
  function checkProject(project2) {
    return projectCriteria.map((criterion) => ({ field: criterion.field, unit: criterion.unit, requirement: criterion.requirement, found: criterion.test(project2[criterion.field] ?? "") }));
  }
  var notebookKey = "ivy:ai-problem-solving:notebook", recordKeys = ["version", "course", "build", "unit", "assistance", "drafts", "attempts", "labDraft", "lab", "controls", "project"], plain = (value) => value !== null && typeof value == "object" && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype, keys = (value, required, optional = []) => plain(value) && required.every((key) => Object.hasOwn(value, key)) && Object.keys(value).every((key) => required.includes(key) || optional.includes(key)), buildId2 = (value) => typeof value == "string" && value.length > 0 && value.length <= 128, note = (value) => typeof value == "string" && value.length <= 4e3, text = (value) => note(value) && value.trim().length >= 20, config = (value) => keys(value, ["strategy", "verifier", "budget", "prediction"]) && ["repeat", "diverse"].includes(value.strategy) && ["smoke", "contract"].includes(value.verifier) && Number.isInteger(value.budget) && value.budget >= 1 && value.budget <= 30 && note(value.prediction), controls = (value) => Array.isArray(value) && value.length <= 2 && new Set(value).size === value.length && value.every((id) => ["smoke", "contract"].includes(id)), sameSearch = (a, b) => a.strategy === b.strategy && a.verifier === b.verifier && a.budget === b.budget;
  function writtenWhen(lab, index, guidedSeen2 = !1) {
    let earlier2 = [...guidedSeen2 ? [{ config: guidedSearch }] : [], ...lab.slice(0, index)];
    return earlier2.length ? earlier2.some((entry) => sameSearch(entry.config, lab[index].config)) ? "after-this-result" : "after-earlier-results" : "before-any-result";
  }
  var guidedSeen = (record3) => !!(record3.checks?.[unitPlans.search.lab.pick] && record3.checks?.[unitPlans.search.lab.confirm]);
  function runValid(entry, index, lab, seen) {
    return !keys(entry, ["config", "assistance", "controls"], ["written"]) || !config(entry.config) || !text(entry.config.prediction) || typeof entry.assistance != "boolean" || !controls(entry.controls) ? !1 : !Object.hasOwn(entry, "written") || entry.written === writtenWhen(lab, index) || seen && entry.written === writtenWhen(lab, index, !0);
  }
  function freshMethods(build2) {
    return {
      version: 1,
      course: "ai-problem-solving",
      build: build2,
      unit: 0,
      assistance: !1,
      drafts: Object.fromEntries(course.units.map((unit) => [unit.id, { choice: "", reason: "" }])),
      attempts: Object.fromEntries(course.units.map((unit) => [unit.id, []])),
      labDraft: { strategy: "diverse", verifier: "smoke", budget: 12, prediction: "" },
      lab: [],
      controls: [],
      project: Object.fromEntries(projectFields.map(([id]) => [id, ""]))
    };
  }
  var revisionOf = (attempt) => attempt.revision ?? 1;
  function exerciseFor(unit, attempt) {
    let revision = revisionOf(attempt);
    return revision === unit.exercise.revision ? unit.exercise : retiredExercises[unit.id]?.[revision] ?? null;
  }
  var currentAttempts = (record3, unit) => record3.attempts[unit.id].filter((attempt) => revisionOf(attempt) === unit.exercise.revision), earlierAttempts = (record3, unit) => record3.attempts[unit.id].filter((attempt) => revisionOf(attempt) !== unit.exercise.revision), offers = (exercise2, id) => !!exercise2?.options.some((option) => option.id === id);
  function attemptValid(unit, entry) {
    return !keys(entry, ["choice", "reason", "assistance"], ["revision"]) || Object.hasOwn(entry, "revision") && !(Number.isInteger(entry.revision) && entry.revision > 1) ? !1 : offers(exerciseFor(unit, entry), entry.choice) && note(entry.reason) && typeof entry.assistance == "boolean";
  }
  var draftChoice = (unit, id) => id === "" || offers(unit.exercise, id) || Object.values(retiredExercises[unit.id] ?? {}).some((exercise2) => offers(exercise2, id));
  function unitValid(record3, unit) {
    let draft = record3.drafts[unit.id], history2 = record3.attempts[unit.id];
    return !keys(draft, ["choice", "reason"]) || !draftChoice(unit, draft.choice) || !note(draft.reason) || !Array.isArray(history2) || history2.length > 40 || !history2.every((entry) => attemptValid(unit, entry)) ? !1 : currentAttempts(record3, unit).length <= 20;
  }
  function retriesValid(value) {
    return value === void 0 ? !0 : !plain(value) || !Object.keys(value).every((id) => course.units.some((unit) => unit.id === id)) ? !1 : Object.entries(value).every(([id, history2]) => {
      let unit = course.units.find((item) => item.id === id);
      return Array.isArray(history2) && history2.length <= 40 && history2.every((entry) => keys(entry, ["choice", "assistance", "revision"]) && offers(exerciseFor(unit, entry)?.retry, entry.choice) && typeof entry.assistance == "boolean");
    });
  }
  var numberAnswer = (value) => typeof value == "string" && value.length > 0 && value.length <= 16 && /^-?\d+(\.\d+)?%?$/.test(value);
  function numberValue(answer) {
    let percentSign = answer.endsWith("%"), value = Number(percentSign ? answer.slice(0, -1) : answer);
    return !percentSign && Math.abs(value) <= 1 ? value * 100 : value;
  }
  var answerValid = (item, answer) => item.type === "number" ? numberAnswer(answer) : item.options.some((option) => option.id === answer);
  function answerSupported(item, answer) {
    return item.type === "number" ? Math.abs(numberValue(answer) - item.answer) <= item.tolerance : answer === item.supported;
  }
  function checksValid(value) {
    return value === void 0 ? !0 : !plain(value) || Object.keys(value).length > 200 ? !1 : Object.entries(value).every(([id, entry]) => {
      let item = itemFor(id);
      if (!item || !keys(entry, ["answer", "assistance"]) || typeof entry.assistance != "boolean" || !answerValid(item, entry.answer)) return !1;
      if (!item.fresh) return !0;
      let first = value[item.base];
      return !!first && !answerSupported(itemFor(item.base), first.answer);
    });
  }
  function validMethods(record3, build2) {
    if (!buildId2(build2) || !keys(record3, recordKeys, ["carriedFrom", "retries", "checks", "discovery"]) || !retriesValid(record3.retries) || !checksValid(record3.checks) || !discoveryValid(record3.discovery) || record3.version !== 1 || record3.course !== "ai-problem-solving" || record3.build !== build2 || Object.hasOwn(record3, "carriedFrom") && !buildId2(record3.carriedFrom) || !Number.isInteger(record3.unit) || record3.unit < 0 || record3.unit >= course.units.length || typeof record3.assistance != "boolean") return !1;
    let ids = course.units.map((unit) => unit.id);
    return !keys(record3.drafts, ids) || !keys(record3.attempts, ids) || !course.units.every((unit) => unitValid(record3, unit)) || !config(record3.labDraft) || !controls(record3.controls) || !Array.isArray(record3.lab) || record3.lab.length > 20 || !record3.lab.every((entry, index, lab) => runValid(entry, index, lab, guidedSeen(record3))) ? !1 : keys(record3.project, projectFields.map(([id]) => id)) && Object.values(record3.project).every(note);
  }
  function requireRecord(record3) {
    if (!validMethods(record3, record3?.build)) throw Error("Invalid notebook. Preserve it before starting over.");
  }
  var retryAttempts = (record3, unit) => (record3.retries?.[unit.id] ?? []).filter((attempt) => attempt.revision === unit.exercise.revision), recordedWork = (record3) => Object.values(record3.attempts).reduce((sum, history2) => sum + history2.length, 0) + Object.values(record3.retries ?? {}).reduce((sum, history2) => sum + history2.length, 0) + Object.keys(record3.checks ?? {}).length + (record3.discovery?.attempts.length ?? 0) + (record3.discovery?.handoffs.length ?? 0) + record3.lab.length + Object.values(record3.project).filter((value) => value.trim()).length, notebooks = carriedNotebooks({ prefix: "ivy:ai-problem-solving:", valid: validMethods, work: recordedWork }), savedMethods = notebooks.saved, legacyMethods = notebooks.earlier, untouched = (record3) => recordedWork(record3) === 0 && !record3.discovery && !record3.labDraft.prediction.trim() && Object.values(record3.drafts).every((draft) => !draft.choice && !draft.reason.trim());
  function importMethods(current, raw, build2) {
    if (requireRecord(current), !untouched(current)) throw Error("This browser already holds work, so the file was not read. A notebook file can be imported only where nothing has been written yet.");
    try {
      return savedMethods(raw, build2).record;
    } catch {
      throw Error("That file is not a notebook exported from this course. Nothing was changed.");
    }
  }
  function commitExercise(record3, id) {
    requireRecord(record3);
    let unit = course.units.find((unit2) => unit2.id === id);
    if (!unit) throw Error("Choose a course unit.");
    let draft = record3.drafts[id];
    if (!offers(unit.exercise, draft.choice)) throw Error("Choose an answer before committing.");
    if (record3.attempts[id].length >= 40) throw Error("Question history is full. Export this notebook before starting another.");
    if (currentAttempts(record3, unit).length >= 20) throw Error("Twenty attempts recorded. Export this notebook before starting another.");
    let next = structuredClone(record3);
    return next.attempts[id].push({ ...draft, assistance: record3.assistance, revision: unit.exercise.revision }), next;
  }
  function commitRetry(record3, id, choice2) {
    requireRecord(record3);
    let unit = course.units.find((unit2) => unit2.id === id);
    if (!unit) throw Error("Choose a course unit.");
    if (!offers(unit.exercise.retry, choice2)) throw Error("Choose an answer to the fresh case.");
    if ((record3.retries?.[id]?.length ?? 0) >= 40) throw Error("Fresh-case history is full. Export this notebook before starting another.");
    if (retryAttempts(record3, unit).length >= 20) throw Error("Twenty attempts recorded. Export this notebook before starting another.");
    let next = structuredClone(record3);
    return next.retries ??= {}, next.retries[id] = [...record3.retries?.[id] ?? [], { choice: choice2, assistance: record3.assistance, revision: unit.exercise.revision }], next;
  }
  function commitCheck(record3, id, answer, assistance2 = record3.assistance) {
    requireRecord(record3);
    let item = itemFor(id);
    if (!item || item.retired) throw Error("Choose a current course question. Earlier answers remain in your notebook.");
    let value = typeof answer == "string" ? answer.trim() : answer;
    if (!answerValid(item, value)) throw Error(item.type === "number" ? "Enter a number, such as 40, 40% or 0.4." : "Choose an answer before committing.");
    if (record3.checks?.[id]) throw Error("This question already has your answer. It stays as you first committed it.");
    if (item.fresh && (!record3.checks?.[item.base] || answerSupported(items[item.base], record3.checks[item.base].answer))) throw Error("The fresh case opens after a missed first answer.");
    let next = structuredClone(record3);
    if (next.checks ??= {}, typeof assistance2 != "boolean") throw Error("Say whether you used outside help.");
    return next.checks[id] = { answer: value, assistance: assistance2 }, next;
  }
  var statusLabels = { supported: "Supported on the first try", fresh: "Supported on a fresh case", assisted: "Supported with outside help", reconsider: "Reconsider", unanswered: "Not answered yet", partial: "Partly answered" };
  function itemStatus(first, fresh, isSupported) {
    return first ? isSupported(first) ? first.assistance ? "assisted" : "supported" : !fresh || !isSupported(fresh, !0) ? "reconsider" : fresh.assistance ? "assisted" : "fresh" : "unanswered";
  }
  function unitCheckItems(unit) {
    let plan = unitPlans[unit.id];
    return [{ id: unit.id, kind: "exercise" }, ...[...plan.unitCheck, ...plan.afterProject ?? []].map((id) => ({ id, kind: "item" }))];
  }
  var unitObjective = (unit) => objectives.find((objective) => objective.unit === unit.id).id, entryObjective = (unit, entry) => entry.kind === "exercise" ? unitObjective(unit) : items[entry.id].objective;
  function entryState(record3, unit, entry) {
    if (entry.kind === "exercise") {
      let first = currentAttempts(record3, unit)[0], fresh2 = retryAttempts(record3, unit)[0];
      return itemStatus(first, fresh2, (answer, isFresh) => answer.choice === (isFresh ? unit.exercise.retry.supported : unit.exercise.supported));
    }
    let item = items[entry.id], fresh = itemFor(entry.id + ".fresh");
    return itemStatus(record3.checks?.[entry.id], record3.checks?.[entry.id + ".fresh"], (answer, isFresh) => answerSupported(isFresh ? fresh : item, answer.answer));
  }
  function combined(states) {
    let has = (state) => states.includes(state);
    return has("reconsider") ? "reconsider" : states.every((state) => state === "unanswered") ? "unanswered" : has("unanswered") ? "partial" : has("assisted") ? "assisted" : has("fresh") ? "fresh" : "supported";
  }
  function objectiveStatus(record3, objectiveId) {
    let answered = course.units.map((unit) => unitCheckItems(unit).filter((entry) => entryObjective(unit, entry) === objectiveId).map((entry) => entryState(record3, unit, entry))).filter((states) => states.length).map(combined).filter((state) => state !== "unanswered");
    if (!answered.length) return "unanswered";
    let latest = answered.at(-1);
    return latest === "supported" && answered.slice(0, -1).includes("reconsider") ? "fresh" : latest;
  }
  function unitStatus(record3, unit) {
    let states = unitCheckItems(unit).map((entry) => ({ ...entry, objective: entryObjective(unit, entry), state: entryState(record3, unit, entry) })), own = combined(states.filter((entry) => entry.objective === unitObjective(unit)).map((entry) => entry.state));
    return { state: objectiveStatus(record3, unitObjective(unit)), own, open: states.some((entry) => entry.state === "unanswered"), items: states };
  }
  function commitSearch(record3) {
    if (requireRecord(record3), !text(record3.labDraft.prediction)) throw Error("Predict the outcome before running: at least 20 characters.");
    if (record3.lab.length >= 20) throw Error("Twenty runs recorded. Export before starting another notebook.");
    let next = structuredClone(record3), run = { config: { ...record3.labDraft }, assistance: record3.assistance, controls: [...record3.controls] };
    return next.lab.push({ ...run, written: writtenWhen([...record3.lab, run], record3.lab.length, guidedSeen(record3)) }), next.labDraft.prediction = "", next;
  }
  var answersHeading = "Answers and reasoning recorded in the course units";
  function attemptLines(exercise2, attempt, index) {
    let response = attempt.choice === exercise2.supported ? "Supported choice" : "Reconsider this choice";
    return [
      "### " + (index === 0 ? "First answer" : "Revision " + index),
      "",
      "Option chosen: " + exercise2.options.find((option) => option.id === attempt.choice).label,
      "Course response to this option: " + response,
      "Outside help: " + (attempt.assistance ? "reported" : "not reported"),
      "",
      "Reasoning:",
      "",
      attempt.reason.trim() ? attempt.reason : "(No explanation written)",
      ""
    ];
  }
  function questionLines(exercise2, history2) {
    return ["Question: " + exercise2.prompt, "", "Written prompt: " + exercise2.reasonPrompt, "", ...history2.flatMap((attempt, i) => attemptLines(exercise2, attempt, i))];
  }
  function earlierLines(record3, unit) {
    let earlier2 = earlierAttempts(record3, unit);
    return earlier2.length ? [...new Set(earlier2.map(revisionOf))].flatMap((revision) => [
      "### Answers to an earlier version of this question",
      "",
      "This question has since been rewritten. These answers are kept as written, with the course’s response at the time; they are not regraded.",
      "",
      ...questionLines(retiredExercises[unit.id][revision], earlier2.filter((attempt) => revisionOf(attempt) === revision)).map((line) => line.startsWith("### ") ? "#" + line : line)
    ]) : [];
  }
  function retryLines(record3, unit) {
    let history2 = record3.retries?.[unit.id] ?? [];
    return [...new Set(history2.map(revisionOf))].flatMap((revision) => {
      let retry = exerciseFor(unit, { revision }).retry, earlier2 = revision !== unit.exercise.revision;
      return [earlier2 ? "### Fresh-case answers to an earlier question version" : "### Fresh case after a miss", "", ...earlier2 ? ["This fresh case has since been rewritten. These answers retain their original wording and do not count toward the current question.", ""] : [], "Question: " + retry.prompt, "", ...history2.filter((attempt) => revisionOf(attempt) === revision).flatMap((attempt, i) => [
        (i === 0 ? "First answer: " : "Revision " + i + ": ") + retry.options.find((option) => option.id === attempt.choice).label,
        "Course response to this option: " + (attempt.choice === retry.supported ? "Supported choice" : "Reconsider this choice"),
        "Outside help: " + (attempt.assistance ? "reported" : "not reported"),
        ""
      ])];
    });
  }
  function answerLabel(item, answer) {
    return item.type === "number" ? answer : item.options.find((option) => option.id === answer).label;
  }
  function checkLines(record3, unit) {
    let answered = Object.entries(record3.checks ?? {}).filter(([id]) => itemFor(id).unit === unit.id);
    return answered.length ? ["### Other questions in this unit", "", ...answered.flatMap(([id, entry]) => {
      let item = itemFor(id), response = item.kind === "prediction" ? "Prediction, recorded and not scored" : answerSupported(item, entry.answer) ? "Supported choice" : "Reconsider this choice";
      return [...item.retired ? ["Earlier version: this question has been rewritten. Your answer is preserved and does not count toward the current check."] : [], "Question: " + item.prompt, "Answer: " + answerLabel(item, entry.answer), "Course response to this answer: " + response, "Outside help: " + (entry.assistance ? "reported" : "not reported"), ""];
    })] : [];
  }
  function unitLines(record3, unit, index) {
    let heading = ["## Unit " + String(index + 1).padStart(2, "0") + " · " + unit.title, ""], history2 = currentAttempts(record3, unit), current = history2.length ? questionLines(unit.exercise, history2) : ["(No answer committed)", ""];
    return [...heading, ...current, ...retryLines(record3, unit), ...earlierLines(record3, unit), ...checkLines(record3, unit)];
  }
  function carriedLines(record3) {
    return record3.carriedFrom ? ["This notebook was carried over from course build " + record3.carriedFrom + ". An answer recorded under an earlier build may respond to earlier wording. Answers to a question that has since been rewritten are listed under that earlier question’s own wording.", ""] : [];
  }
  function workflowMarkdown(record3) {
    return requireRecord(record3), [
      "# My problem-solving workflow",
      "",
      "Learner-authored design. Not a validated system or completed experiment.",
      "Course build: " + record3.build,
      "",
      ...projectFields.flatMap(([id, title]) => ["## " + title, "", record3.project[id].trim() ? record3.project[id] : "(Not written)", ""]),
      "---",
      "",
      "# " + answersHeading,
      "",
      "Copied from the notebook as committed. These entries are separate from the eight workflow sections above. The course responded to the option chosen. Nobody has reviewed the reasoning.",
      "",
      ...carriedLines(record3),
      ...course.units.flatMap((unit, index) => unitLines(record3, unit, index)),
      ...discoveryLines(record3)
    ].join(`
`);
  }
  function freshDiscovery() {
    return {
      draft: { nodes: "6", edges: "", degrees: "", connected: "", claimStatus: "unresolved", next: "" },
      attempts: [],
      handoffDraft: { repair: "", scope: "", novelty: "" },
      handoffs: []
    };
  }
  var networkCheckers = { 1: inspectNetwork }, networkDraft = (value) => keys(value, ["nodes", "edges", "degrees", "connected", "claimStatus", "next"]) && [value.nodes, value.edges, value.degrees, value.next].every(note) && ["", "yes", "no"].includes(value.connected) && ["unresolved", "proved", "refuted"].includes(value.claimStatus), handoffDraft = (value) => keys(value, ["repair", "scope", "novelty"]) && note(value.repair) && ["", "finite", "proof"].includes(value.scope) && ["", "known", "new"].includes(value.novelty);
  function discoveryValid(value) {
    return value === void 0 ? !0 : !keys(value, ["draft", "attempts", "handoffDraft", "handoffs"]) || !networkDraft(value.draft) || !handoffDraft(value.handoffDraft) || !Array.isArray(value.attempts) || value.attempts.length > 20 || !Array.isArray(value.handoffs) || value.handoffs.length > 20 ? !1 : value.attempts.every((entry) => keys(entry, ["claim", "revision", "input", "assistance", "afterFeedback", "result"]) && Number.isInteger(entry.revision) && !!discoveryTaskFor(entry.revision) && entry.claim === discoveryTaskFor(entry.revision).claim && networkDraft(entry.input) && typeof entry.assistance == "boolean" && typeof entry.afterFeedback == "boolean" && JSON.stringify(entry.result) === JSON.stringify(networkCheckers[entry.revision]?.(entry.input.nodes, entry.input.edges))) && value.handoffs.every((entry) => keys(entry, ["claim", "revision", "input", "assistance", "afterExplanation", "witness"]) && Number.isInteger(entry.revision) && !!discoveryTaskFor(entry.revision) && entry.claim === discoveryTaskFor(entry.revision).claim && handoffDraft(entry.input) && typeof entry.assistance == "boolean" && typeof entry.afterExplanation == "boolean" && Number.isInteger(entry.witness) && value.attempts[entry.witness]?.result.status === "counterexample");
  }
  function commitNetwork(record3) {
    requireRecord(record3);
    let discovery = record3.discovery ?? freshDiscovery(), input = discovery.draft;
    if (!input.nodes.trim() || !input.degrees.trim() || !input.connected) throw Error("Enter your node count, predicted degrees and reachability before running the check.");
    if (discovery.attempts.length >= 20) throw Error("Twenty network attempts recorded. Export your work before starting another.");
    let next = structuredClone(record3);
    return next.discovery ??= freshDiscovery(), next.discovery.attempts.push({ claim: discoveryTask.claim, revision: discoveryTask.revision, input: structuredClone(input), assistance: record3.assistance, afterFeedback: discovery.attempts.length > 0, result: inspectNetwork(input.nodes, input.edges) }), next;
  }
  function commitDiscoveryHandoff(record3) {
    requireRecord(record3);
    let discovery = record3.discovery, witness = discovery?.attempts.findLastIndex((entry) => entry.result.status === "counterexample") ?? -1;
    if (witness < 0) throw Error("First submit a graph that passes the degree check but fails connectivity.");
    if (!discovery.handoffDraft.scope || !discovery.handoffDraft.novelty) throw Error("Choose the search limit and prior-art status before recording.");
    if (discovery.handoffs.length >= 20) throw Error("Twenty handbacks recorded. Export your work before starting another.");
    let next = structuredClone(record3);
    return next.discovery.handoffs.push({ claim: discoveryTask.claim, revision: discoveryTask.revision, input: structuredClone(discovery.handoffDraft), assistance: record3.assistance, afterExplanation: discovery.handoffs.length > 0, witness }), next;
  }
  function discoveryLines(record3) {
    return record3.discovery ? [
      "## Optional discovery practice",
      "",
      "Exact original claim: " + discoveryTask.claim,
      "",
      "Learner attempts and handbacks, in order. Results check only the submitted finite objects; written repairs are not graded.",
      "",
      "```json",
      JSON.stringify(record3.discovery, null, 2),
      "```",
      ""
    ] : [];
  }

  // methods-project.mjs
  var searchSource = `// Original deterministic teaching model: the roster is authored, not sampled
// from an LLM. Allocation units are disclosed teaching costs. keyOperations count
// executed key comparisons and keyed-container operations, not elapsed time, memory, or total work.
export const METHODS_REVISION = 'candidate-search-v1';

function freeze(value) {
  Object.values(value).filter(item => item && typeof item === 'object').forEach(freeze);
  return Object.freeze(value);
}
const copy = value => structuredClone(value);
const record = (id, value = id) => ({ id, value });

export const methodsContract = freeze({
  title: 'Deduplicate records without changing their meaning',
  requirement: 'For every string ID, retain its first complete record. Return retained records in their original encounter order.',
  isolation: 'The runner supplies a copy of each input for repeatability. The verifier checks returned records and order; candidate-level nonmutation is not a tested requirement in this lab.',
  input: 'An array of records with string id and value fields; IDs may repeat and may be any string.',
  objective: 'Among candidates passing the chosen verifier, minimize executed key comparisons and keyed-container operations on the declared workload.',
  measurement: 'Count each executed key equality/order comparison, set/map membership query, or keyed insert/update once. This narrow operation count omits array writes, allocation, hashing internals, and wall time; it is not a general performance ranking.',
  budget: 'Generating one authored candidate costs one allocation unit. Running each test case costs one more unit. A candidate starts only when its entire generation and verification cost fits. Scoring, checker-control demonstrations and the final three confirmation cases are outside this search allowance. Scoring effort varies with candidates tried; real comparisons must include all effort.',
  limits: 'Confirmation covers additional authored examples. Passing them is evidence about those examples, not a proof of correctness for all inputs or a prediction of LLM performance.',
  benchmark: {
    label: 'One duplicate followed by seven new IDs',
    input: [record('a', 'first a'), record('a', 'later a'), ...['b', 'c', 'd', 'e', 'f', 'g', 'h'].map(id => record(id))],
    expected: [record('a', 'first a'), ...['b', 'c', 'd', 'e', 'f', 'g', 'h'].map(id => record(id))],
  },
});

function validateInput(input) {
  if (!Array.isArray(input)) throw new TypeError('Input must be an array of records.');
  if (input.some(item => !item || typeof item.id !== 'string' || typeof item.value !== 'string')) {
    throw new TypeError('Each record needs string id and value fields.');
  }
}

function scanFirst(input) {
  const output = [];
  let keyOperations = 0;
  for (const item of input) {
    const alreadySeen = output.some(prior => { keyOperations++; return prior.id === item.id; });
    if (!alreadySeen) output.push(item);
  }
  return { output, keyOperations };
}

function hashFirst(input) {
  const seen = new Set();
  const output = [];
  let keyOperations = 0;
  for (const item of input) {
    keyOperations++;
    if (seen.has(item.id)) continue;
    keyOperations++;
    seen.add(item.id);
    output.push(item);
  }
  return { output, keyOperations };
}

function adjacentOnly(input) {
  let keyOperations = 0;
  const output = input.filter((item, index) => {
    if (index === 0) return true;
    keyOperations++;
    return item.id !== input[index - 1].id;
  });
  return { output, keyOperations };
}

function stopOnRepeat(input) {
  const seen = new Set();
  const output = [];
  let keyOperations = 0;
  for (const item of input) {
    keyOperations++;
    if (seen.has(item.id)) break;
    keyOperations++;
    seen.add(item.id);
    output.push(item);
  }
  return { output, keyOperations };
}

function lastWins(input) {
  const byId = new Map();
  let keyOperations = 0;
  for (const item of input) {
    keyOperations++;
    byId.set(item.id, item);
  }
  return { output: [...byId.values()], keyOperations };
}

function insertInOrder(result, index) {
  let cursor = index;
  while (cursor > 0) {
    result.keyOperations++;
    if (result.output[cursor - 1].id <= result.output[cursor].id) return;
    [result.output[cursor - 1], result.output[cursor]] = [result.output[cursor], result.output[cursor - 1]];
    cursor--;
  }
}

function sortById(input) {
  const result = hashFirst(input);
  // Insertion sort makes comparison counts independent of a JS engine's sort.
  for (let index = 1; index < result.output.length; index++) insertInOrder(result, index);
  return result;
}

const implementations = { 'scan-first': scanFirst, 'scan-for': scanFirst, 'scan-helper': scanFirst, 'scan-filter': scanFirst, 'hash-first': hashFirst, 'adjacent-only': adjacentOnly, 'stop-on-repeat': stopOnRepeat, 'last-wins': lastWins, 'sort-by-id': sortById };
const scanSource = 'For each input record, scan retained records for the same ID. Append only if none matches.';
export const candidateDefinitions = freeze([
  { id: 'scan-first', label: 'Scan prior output', family: 'scan', source: scanSource },
  { id: 'scan-for', label: 'Rewrite the scan loop', family: 'scan', source: \`\${scanSource} Same algorithm and operation trace, differently phrased candidate.\` },
  { id: 'scan-helper', label: 'Extract a scan helper', family: 'scan', source: \`\${scanSource} Same algorithm and operation trace, helper-style candidate.\` },
  { id: 'scan-filter', label: 'Restate the scan predicate', family: 'scan', source: \`\${scanSource} Same algorithm and operation trace, predicate-style candidate.\` },
  { id: 'hash-first', label: 'Remember every seen ID', family: 'membership', source: 'Walk records in order. Check seen.has(id); skip repeats, otherwise remember id and append the record.' },
  { id: 'adjacent-only', label: 'Compare only the previous ID', family: 'adjacent', source: 'Keep the first record, then append each record whose ID differs from the immediately preceding input record.' },
  { id: 'stop-on-repeat', label: 'Stop at the first repeat', family: 'prefix', source: 'Walk in order, remembering IDs. Stop the entire scan as soon as an ID repeats.' },
  { id: 'last-wins', label: 'Replace earlier records by ID', family: 'replacement', source: 'Walk in order. Set the map entry for each ID to its record, overwriting any previous value. Return the map values in first-insertion order.' },
  { id: 'sort-by-id', label: 'Sort the retained records', family: 'sorting', source: 'Keep the first record for each ID with a set, then insertion-sort the retained records by ID.' },
]);
export const searchStrategies = freeze([
  { id: 'repeat', label: 'Repeat one algorithm family', description: 'Four differently phrased scan candidates execute the same quadratic algorithm. More attempts do not add an algorithm family.', candidateIds: ['scan-first', 'scan-for', 'scan-helper', 'scan-filter'] },
  { id: 'diverse', label: 'Explore different algorithm families', description: 'A fixed authored order mixes a correct algorithm with shortcuts that violate different parts of the contract. Diversity creates options, not correctness.', candidateIds: ['hash-first', 'adjacent-only', 'stop-on-repeat', 'last-wins', 'sort-by-id', 'scan-first'] },
]);

const smokeCases = [
  { id: 'empty', label: 'Empty input', input: [], expected: [] },
  { id: 'ordered-unique', label: 'Already ordered, unique IDs', input: [record('a'), record('b'), record('c')], expected: [record('a'), record('b'), record('c')] },
];
const contractCases = [
  ...smokeCases,
  { id: 'interleaved', label: 'Encounter order, separated repeats, and first values', input: [record('b', 'first b'), record('a', 'first a'), record('b', 'later b'), record('c'), record('a', 'later a')], expected: [record('b', 'first b'), record('a', 'first a'), record('c')] },
  { id: 'adjacent', label: 'A repeat followed by a new ID', input: [record('k', 'first k'), record('k', 'later k'), record('q')], expected: [record('k', 'first k'), record('q')] },
  { id: 'string-keys', label: 'IDs that resemble object properties', input: [record('__proto__', 'first'), record('constructor'), record('__proto__', 'later'), record('')], expected: [record('__proto__', 'first'), record('constructor'), record('')] },
];
export const verifierDefinitions = freeze([
  { id: 'smoke', label: 'Two smoke cases', description: 'Two valid examples exercise neither duplicates nor unsorted encounter order.', generationUnits: 1, verificationUnits: smokeCases.length, costPerCandidate: 1 + smokeCases.length, cases: smokeCases },
  { id: 'contract', label: 'Five contract cases', description: 'Five examples also exercise separated repeats, first-record retention, encounter order, and unrestricted string IDs.', generationUnits: 1, verificationUnits: contractCases.length, costPerCandidate: 1 + contractCases.length, cases: contractCases },
]);

// Expected outputs are handwritten fixtures, not generated by a candidate or
// its helper. These are withheld by the UI until a search is committed. This
// source remains inspectable: they are practice confirmation, not a secure exam.
const confirmationCases = freeze([
  { id: 'fresh-scattered', label: 'Fresh scattered repeats', input: [record('c', 'first c'), record('a', 'first a'), record('c', 'later c'), record('b'), record('d'), record('a', 'later a'), record('e')], expected: [record('c', 'first c'), record('a', 'first a'), record('b'), record('d'), record('e')] },
  { id: 'fresh-boundary', label: 'A leading repeat must not end processing', input: [record('x', 'first x'), record('x', 'later x'), record('y'), record('z')], expected: [record('x', 'first x'), record('y'), record('z')] },
  { id: 'fresh-order', label: 'Original order is not sorted order', input: [record('9'), record('2'), record('5')], expected: [record('9'), record('2'), record('5')] },
]);

function definition(items, id, label) {
  const found = items.find(item => item.id === id);
  if (!found) throw new RangeError(\`Choose a known \${label}.\`);
  return found;
}

export function runCandidate(candidateId, input) {
  definition(candidateDefinitions, candidateId, 'candidate');
  validateInput(input);
  const result = implementations[candidateId](copy(input));
  return { candidateId, ...result };
}

function sameRecords(actual, expected) {
  if (actual.length !== expected.length) return false;
  return actual.every((item, index) => item.id === expected[index].id && item.value === expected[index].value);
}
function checkCases(candidateId, cases) {
  return cases.map(fixture => {
    const result = runCandidate(candidateId, fixture.input);
    return { ...copy(fixture), actual: result.output, passed: sameRecords(result.output, fixture.expected) };
  });
}
function confirmation(candidateId) {
  const checks = checkCases(candidateId, confirmationCases);
  return { passed: checks.every(check => check.passed), checks };
}
function measured(candidateId) {
  const candidate = definition(candidateDefinitions, candidateId, 'candidate');
  const result = runCandidate(candidateId, methodsContract.benchmark.input);
  return { id: candidate.id, label: candidate.label, score: result.keyOperations, output: result.output };
}

// Test the checker itself with a known-good implementation and deliberately
// defective implementations. A smoke checker accepts all planted faults.
export function checkVerifier(verifier) {
  const selectedVerifier = definition(verifierDefinitions, verifier, 'verifier');
  const controls = ['scan-first', 'adjacent-only', 'stop-on-repeat', 'last-wins', 'sort-by-id'].map(candidateId => {
    const expectedAccepted = candidateId === 'scan-first';
    const checks = checkCases(candidateId, selectedVerifier.cases);
    const accepted = checks.every(check => check.passed);
    return { candidateId, kind: expectedAccepted ? 'positive' : 'planted-failure', expectedAccepted, accepted, passed: accepted === expectedAccepted, checks };
  });
  return { verifier, controls, passed: controls.every(control => control.passed), limits: 'Passing these controls detects these planted failure modes; it does not certify every possible checker defect.' };
}

/**
 * Pure replayable search. Lower score wins only after verifier acceptance; ties
 * retain the earlier accepted candidate. Incomplete attempts spend nothing.
 * Confirmation never feeds selection and never silently repairs bad output.
 * A null selected value means no candidate was fully evaluated; keep baseline.
 */
export function runSearch({ strategy, verifier, budget }) {
  const selectedStrategy = definition(searchStrategies, strategy, 'strategy');
  const selectedVerifier = definition(verifierDefinitions, verifier, 'verifier');
  if (!Number.isSafeInteger(budget) || budget < 0) throw new RangeError('Budget must be a non-negative safe integer.');
  const baseline = { ...measured('scan-first'), confirmation: confirmation('scan-first') };
  const ledger = [];
  let totalSpend = 0;
  let selected = null;
  for (const candidateId of selectedStrategy.candidateIds) {
    if (totalSpend + selectedVerifier.costPerCandidate > budget) break;
    const candidate = definition(candidateDefinitions, candidateId, 'candidate');
    const checks = checkCases(candidateId, selectedVerifier.cases);
    const accepted = checks.every(check => check.passed);
    const measurement = measured(candidateId);
    totalSpend += selectedVerifier.costPerCandidate;
    ledger.push({ index: ledger.length + 1, candidateId, label: candidate.label, family: candidate.family, generationUnits: 1, verificationUnits: selectedVerifier.verificationUnits, cost: selectedVerifier.costPerCandidate, cumulativeSpend: totalSpend, accepted, score: measurement.score, checks });
    if (accepted && (!selected || measurement.score < selected.score)) selected = measurement;
  }
  const finalConfirmation = confirmation(selected?.id ?? baseline.id);
  const status = !selected ? 'no-complete-attempt' : 'confirmation-failed';
  return {
    revision: METHODS_REVISION, config: { strategy, verifier, budget }, baseline, ledger, selected,
    confirmation: finalConfirmation, totalSpend, remainingBudget: budget - totalSpend,
    distinctFamilies: new Set(ledger.map(entry => entry.family)).size,
    status: selected && finalConfirmation.passed ? 'confirmation-passed' : status,
    recommendation: selected && finalConfirmation.passed && selected.score < baseline.score ? 'candidate-for-further-testing' : 'keep-baseline',
    improvement: selected ? { savedChecks: baseline.score - selected.score, ratio: (baseline.score - selected.score) / baseline.score, verifiedOnConfirmation: finalConfirmation.passed } : null,
    limits: methodsContract.limits,
  };
}

/** Exact finite check of a learner-authored simple undirected graph, never a search or proof. */
export function inspectNetwork(nodes, edgeText) {
  if (typeof nodes !== 'string' || typeof edgeText !== 'string' || nodes.length > 4000 || edgeText.length > 4000) return { status: 'invalid', error: 'Use text inputs of at most 4,000 characters each.' };
  if (!/^\\d+$/.test(nodes) || !Number.isInteger(Number(nodes)) || Number(nodes) < 3 || Number(nodes) > 8) {
    return { status: 'invalid', error: 'Use 3–8 nodes, numbered from 0 to one less than the node count.' };
  }
  const count = Number(nodes);
  const lines = edgeText.trim() ? edgeText.trim().split('\\n') : [];
  const adjacency = Array.from({ length: count }, () => new Set());
  const edges = []; const seen = new Set();
  for (const [index, line] of lines.entries()) {
    if (!/^\\s*\\d+\\s+\\d+\\s*$/.test(line)) return { status: 'invalid', error: \`Line \${index + 1}: write two node numbers separated by a space.\` };
    const [a, b] = line.trim().split(/\\s+/).map(Number);
    if (a >= count || b >= count) return { status: 'invalid', error: \`Line \${index + 1}: a node is outside 0–\${count - 1}.\` };
    if (a === b) return { status: 'invalid', error: \`Line \${index + 1}: a node cannot connect to itself in a simple graph.\` };
    const key = [Math.min(a, b), Math.max(a, b)].join(':');
    if (seen.has(key)) return { status: 'invalid', error: \`Line \${index + 1}: this undirected edge already exists; reversing it does not add a peer.\` };
    seen.add(key); edges.push([a, b]); adjacency[a].add(b); adjacency[b].add(a);
  }
  const components = []; const visited = new Set();
  for (let root = 0; root < count; root++) {
    if (visited.has(root)) continue;
    const component = networkComponent(root, adjacency, visited);
    components.push(component);
  }
  const degrees = adjacency.map(peers => peers.size);
  const localPass = degrees.every(degree => degree === 2);
  return { status: localPass && components.length > 1 ? 'counterexample' : 'not-counterexample', edges, degrees, components, localPass, connected: components.length === 1 };
}

function networkComponent(root, adjacency, visited) {
  const component = [root]; visited.add(root);
  for (let cursor = 0; cursor < component.length; cursor++) {
    for (const next of adjacency[component[cursor]]) {
      if (visited.has(next)) continue;
      visited.add(next); component.push(next);
    }
  }
  return component;
}
`;

  // visuals/packing/figure.mjs
  var scenes = [
    {
      id: "next-fit",
      title: "Next-fit · 3 containers",
      rule: "Only try the current container.",
      alt: "Three capacity-10 cutaway bins. Bin 1 holds A, size 6, with 4 free. Bin 2 holds B, size 6, and C, size 4, and is full. Bin 3 holds D, size 4, with 6 free.",
      labels: [["item-a", "A · 6"], ["item-b", "B · 6"], ["item-c", "C · 4"], ["item-d", "D · 4"], ["free-1", "4 free"], ["free-3", "6 free"], ["bin-1", "1"], ["bin-2", "2"], ["bin-3", "3"], ["cap-1", "10"], ["cap-2", "10"], ["cap-3", "10"]],
      caption: "C fills container 2. D then needs container 3: next-fit does not return to the 4 units left in container 1."
    },
    {
      id: "first-fit",
      title: "First-fit · 2 containers",
      rule: "Try each open container from the beginning.",
      alt: "Two full capacity-10 cutaway bins. Bin 1 holds A, size 6, and C, size 4. Bin 2 holds B, size 6, and D, size 4. The same four items are kept.",
      labels: [["item-a", "A · 6"], ["item-b", "B · 6"], ["item-c", "C · 4"], ["item-d", "D · 4"], ["bin-1", "1"], ["bin-2", "2"], ["cap-1", "10"], ["cap-2", "10"]],
      caption: "C returns to the 4 units left in container 1. D fills container 2. Every item appears once, and neither load exceeds 10."
    }
  ];
  function packingMarkup(prefix = "visuals/packing/") {
    return `<div class="packing-comparison">
    <p class="packing-input">Arrival order: <span>A · 6 → B · 6 → C · 4 → D · 4</span></p>
    <p class="packing-key">Letters identify items; numbers give their sizes. Each container holds 10 units.</p>
    <div class="packing-panels">${scenes.map((scene) => `<figure class="packing-panel packing-${scene.id}">
    <figcaption><p class="packing-policy">${scene.title}</p><p class="packing-rule">${scene.rule}</p></figcaption>
    <div class="packing-stage" role="img" aria-label="${scene.alt}"><img src="${prefix}${scene.id}.webp" width="1400" height="780" alt="" loading="lazy">
      <div class="packing-labels" aria-hidden="true">${scene.labels.map(([name, label]) => `<span class="packing-label ${name}">${label}</span>`).join("")}</div>
    </div><p class="packing-explanation">${scene.caption}</p>
  </figure>`).join("")}</div>
    <p class="packing-bound">Total size: 20 units. At capacity 10, at least 2 containers are needed. First-fit reaches that bound on this input; this is not a claim that it always wins.</p>
    <details class="packing-table"><summary>Read the packing as a table</summary>
      <table><caption>Same items, same capacity, different placements</caption><thead><tr><th scope="col">Rule</th><th scope="col">Container</th><th scope="col">Items</th><th scope="col">Load / 10</th></tr></thead><tbody>
      <tr><th scope="row">Next-fit</th><td>1</td><td>A</td><td>6 / 10</td></tr><tr><th scope="row">Next-fit</th><td>2</td><td>B + C</td><td>10 / 10</td></tr><tr><th scope="row">Next-fit</th><td>3</td><td>D</td><td>4 / 10</td></tr>
      <tr><th scope="row">First-fit</th><td>1</td><td>A + C</td><td>10 / 10</td></tr><tr><th scope="row">First-fit</th><td>2</td><td>B + D</td><td>10 / 10</td></tr>
      </tbody></table>
    </details>
    <p class="packing-scope">Schematic cutaways: height represents abstract size units. Width and depth are illustrative; this is one-dimensional capacity packing.</p>
  </div>`;
  }

  // <stdin>
  var main = document.querySelector("main"), storage = document.querySelector("#storage"), messages = {
    saved: "Saved in this browser.",
    carried: "Your work from an earlier version of this course was carried over.",
    imported: "Your notebook was read from the file you chose.",
    oversized: "That file is too large to be a notebook. Nothing was changed.",
    unreadable: "Saved work from an earlier visit could not be read. It was left untouched, and saving is off for this session. Export your work before you close the page.",
    failed: "Saving stopped because browser storage failed. Export your work before you close the page.",
    stopped: "Saving stopped. This tab is out of date.",
    stale: "This tab is out of date. The saved notebook changed after this tab opened it, so nothing you do here is saved or recorded. Reload this tab to continue from the saved notebook.",
    refused: "Not recorded. This tab is out of date, so nothing was saved. Reload this tab and try again."
  }, noteLabels = {
    "before-any-result": "Your prediction, written before any result was shown",
    "after-earlier-results": "Your note, written before this search ran and after earlier results were shown",
    "after-this-result": "Your note, written after this result was shown"
  }, noteHints = {
    "before-any-result": "",
    "after-earlier-results": "Earlier results have been shown. This note will be recorded as written after them and before this search runs.",
    "after-this-result": "You have already seen the result of this configuration. This note will be recorded as written after that result."
  }, record2 = freshMethods(build), previous = null, saving = !0, arrival = "", stale = !1;
  function el(tag, text2, parent = main, cls = "") {
    let node = document.createElement(tag);
    return text2 !== void 0 && (node.textContent = text2), node.className = cls, parent.append(node), node;
  }
  function button(label, action, parent = main, primary = !1) {
    let node = el("button", label, parent, primary ? "primary" : "");
    return node.addEventListener("click", action), node;
  }
  function link(label, href, parent = main) {
    let node = el("a", label, parent);
    return node.href = href, node;
  }
  function warn(message) {
    saving = !1, storage.textContent = message, storage.className = "error";
  }
  function load() {
    try {
      previous = localStorage.getItem(notebookKey);
      let found = previous === null ? legacyMethods(Object.entries(localStorage), build) : savedMethods(previous, build);
      if (!found) return;
      record2 = found.record, found.carried && (arrival = messages.carried);
    } catch {
      warn(messages.unreadable);
    }
  }
  function notice(id, message, role) {
    let node = document.createElement("div");
    return node.id = id, node.className = "notice", node.setAttribute("role", role), el("p", message, node), node;
  }
  function staleNotice() {
    let node = notice("stale", messages.stale, "alert");
    return button("Reload this tab", () => location.reload(), node), node;
  }
  function changedElsewhere() {
    return !writer.check() && writer.reason === "conflict";
  }
  function outdated() {
    stale = !0, warn(messages.stopped), document.getElementById("stale") || main.prepend(staleNotice());
  }
  var writer, transactions;
  function initializeWriter() {
    writer = notebookWriter({ key: notebookKey, previous, enabled: saving, onState: (state) => {
      saving = state.status !== "readonly", storage.dataset.state = state.status, state.reason !== "unreadable" && (storage.textContent = storageMessage(state)), stale = state.reason === "conflict", stale && !document.getElementById("stale") && main.prepend(staleNotice());
    } }), transactions = notebookTransactions({ writer, read: () => record2, replace: (next) => {
      record2 = next;
    } });
  }
  function save() {
    return transactions.save();
  }
  function download(name, text2, type = "text/plain") {
    let anchor2 = document.createElement("a"), url = URL.createObjectURL(new Blob([text2], { type }));
    anchor2.href = url, anchor2.download = name, anchor2.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function importNotebook(parent) {
    let input = el("input", void 0, parent);
    input.type = "file", input.id = "import-file", input.accept = "application/json,.json", input.hidden = !0, button("Import notebook", () => input.click(), parent);
    let status = el("p", "", parent, "status");
    status.setAttribute("role", "status"), input.addEventListener("change", async () => {
      let file = input.files[0];
      if (!file) return;
      if (file.size > 1e6) {
        status.textContent = messages.oversized;
        return;
      }
      let raw = await file.text();
      input.value = "", transact(() => {
        let imported = importMethods(record2, raw, build);
        return arrival = messages.imported, imported;
      }, status, "arrival");
    });
  }
  function exportNotebook() {
    download("problem-solving-notebook.json", JSON.stringify(transactions.capture(), null, 2) + `
`, "application/json");
  }
  var labLabel = (list, id) => list.find((item) => item.id === id).label;
  function details(label, paragraphs, parent = main) {
    let node = el("details", void 0, parent, "paper");
    return el("summary", label, node), paragraphs.forEach((text2) => el("p", text2, node)), node;
  }
  function field(id, label, value, change, parent = main, hint = "") {
    let wrap = el("div", void 0, parent, "field"), title = el("label", label, wrap);
    title.htmlFor = id;
    let input = el("textarea", void 0, wrap);
    input.id = id, input.value = value, input.maxLength = 4e3, hint && el("p", hint, wrap, "note");
    let count = el("p", value.length + " / 4000 characters", wrap, "note");
    return count.id = id + "-count", input.setAttribute("aria-describedby", count.id), input.addEventListener("input", () => {
      change(input.value), count.textContent = input.value.length + " / 4000 characters", save();
    }), input;
  }
  function select(id, label, options, value, change, parent = main) {
    let wrap = el("div", void 0, parent, "field"), title = el("label", label, wrap);
    title.htmlFor = id;
    let node = el("select", void 0, wrap);
    return node.id = id, options.forEach(([id2, label2]) => {
      let option = el("option", label2, node);
      option.value = id2;
    }), node.value = value, node.addEventListener("change", () => {
      change(node.value), save();
    }), node;
  }
  var icons = { check: "M4 10.5 8 14.5 16 5.5", turn: "M16 10a6 6 0 1 1-2.2-4.6M16 3.5v3.4h-3.4", pointer: "M4 10h11M10.5 5.5 15 10l-4.5 4.5" };
  function icon(name, parent) {
    let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 20 20"), svg.setAttribute("aria-hidden", "true"), svg.setAttribute("class", "icon");
    let path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", icons[name]), svg.append(path), parent.append(svg);
  }
  function tagged(name, label, parent) {
    let tag = el("span", void 0, parent, "tag");
    return icon(name, tag), el("span", label, tag), tag;
  }
  function choices(unit, draft, recorded, parent, changed) {
    let group = el("fieldset", void 0, parent, "choices");
    group.id = "answer", el("legend", "Your decision", group);
    let rows = unit.exercise.options.map((option) => {
      let row = el("label", void 0, group, "choice"), input = el("input", void 0, row);
      input.type = "radio", input.name = "answer", input.value = option.id, input.checked = draft.choice === option.id, el("span", option.label, row);
      let tag = el("span", "", row, "tag");
      return input.addEventListener("change", () => {
        draft.choice = option.id, save(), changed();
      }), { id: option.id, row, tag };
    }), state = (id) => id === recorded ? ["recorded", "Recorded answer"] : id === draft.choice ? ["draft", "Draft, not recorded"] : ["", ""];
    return () => rows.forEach(({ id, row, tag }) => {
      [row.dataset.state, tag.textContent] = state(id);
    });
  }
  function assistance(parent, wording = "I used AI or other outside help for this answer. Assistance is welcome and recorded; the box clears after each answer.") {
    let label = el("label", void 0, parent, "check"), input = el("input", void 0, label);
    input.type = "checkbox", input.className = "assistance-global", input.checked = record2.assistance, el("span", wording, label), input.addEventListener("change", () => {
      record2.assistance = input.checked, document.querySelectorAll(".assistance-global").forEach((node) => {
        node.checked = record2.assistance;
      }), save();
    });
  }
  function reveal(id) {
    let node = document.getElementById(id);
    if (!node) return;
    let target = node.querySelector("h3") ?? node;
    target.tabIndex = -1, node.scrollIntoView({ block: "start" }), target.focus({ preventScroll: !0 });
  }
  var committing = !1;
  async function transact(action, status, target) {
    if (!committing) {
      if (saving && changedElsewhere() && outdated(), stale) {
        status.textContent = messages.refused, status.classList.add("error");
        return;
      }
      if (!saving) {
        status.textContent = "Not recorded. Browser saving is unavailable. Export your draft before closing.";
        return;
      }
      committing = !0;
      try {
        let candidate = action();
        if (target !== "arrival" && (candidate.assistance = !1), !await transactions.commit(() => candidate)) {
          status.textContent = "Not recorded. Browser saving failed. Your draft is still available to export.";
          return;
        }
        render(), reveal(target);
      } catch (error) {
        status.textContent = error.message;
      } finally {
        committing = !1;
      }
    }
  }
  var supported = (unit, attempt) => attempt.choice === exerciseFor(unit, attempt).supported, chosen = (unit, attempt) => exerciseFor(unit, attempt).options.find((option) => option.id === attempt.choice), draftChoice2 = (unit, draft) => unit.exercise.options.some((option) => option.id === draft.choice) ? draft.choice : "";
  function verdict(unit, attempt, parent) {
    return supported(unit, attempt) ? tagged("check", "Supported choice", parent) : tagged("turn", "Reconsider this choice", parent);
  }
  function reasoningReview(unit, attempt, parent) {
    let guidance = reasoningGuidance[unit.id], panel = el("section", void 0, parent, "reasoning-review");
    el("h4", "Review your reasoning", panel), el("p", "The course does not grade your explanation. Compare it with these criteria yourself.", panel, "note"), el("blockquote", attempt.reason.trim() ? attempt.reason : "(No explanation written)", panel);
    let list = el("ul", void 0, panel);
    guidance.criteria.forEach((text2) => el("li", text2, list));
    let examples = details("Compare two explanations", [], panel);
    el("h4", "An explanation that meets these criteria", examples), el("p", guidance.sound, examples), el("h4", "An explanation missing evidence", examples), el("p", guidance.weak, examples), el("p", guidance.gap, examples), el("p", guidance.application, panel), el("p", "If your explanation misses a criterion, revise it above and record a revision. Your first answer stays in the history.", panel, "note");
  }
  function feedback(unit, history2, parent) {
    let latest = history2.at(-1), panel = el("section", void 0, parent, "method-feedback");
    panel.id = "exercise-feedback", panel.dataset.verdict = supported(unit, latest) ? "supported" : "reconsider", verdict(unit, latest, el("h3", void 0, panel)).classList.add("verdict"), el("p", history2.length === 1 ? "Your recorded first answer" : "Your recorded answer · revision " + (history2.length - 1), panel, "eyebrow"), el("p", chosen(unit, latest).label, panel, "recorded"), el("p", chosen(unit, latest).feedback, panel), supported(unit, latest) || remedy(unit, latest, panel);
    let pending = el("p", "The option marked “Draft, not recorded” has no feedback yet. This feedback is for your recorded answer.", panel, "note");
    return pending.id = "draft-note", el("p", "This feedback responds to the option you chose. Editing the draft above doesn’t change it until you record a revision.", panel, "note"), reasoningReview(unit, latest, panel), pending;
  }
  var opening = (text2) => text2.split(/\s+/).slice(0, 8).join(" ");
  function remedy(unit, attempt, parent) {
    let answer = unit.exercise.options.find((option) => option.id === unit.exercise.supported);
    el("p", "Supported option: " + answer.label, parent, "supported-answer"), pointer(unit, chosen(unit, attempt).teaches, parent) && el("p", "Then try the fresh case below, which asks about the same idea in a new situation.", parent, "note");
  }
  function pointer(unit, index, parent) {
    if (index === void 0) return !1;
    let line = el("p", "The paragraph this choice overlooks: ", parent, "pointer");
    return link("paragraph " + (index + 1) + ", “" + opening(unit.paragraphs[index]) + "…”", "#" + unit.id + "-p" + (index + 1), line), !0;
  }
  function freshCase(unit, parent) {
    let retry = unit.exercise.retry, history2 = retryAttempts(record2, unit), panel = el("section", void 0, parent, "fresh-case");
    panel.id = "fresh-case", el("h3", "Try a fresh case on the same idea", panel), el("p", retry.prompt, panel);
    let group = el("fieldset", void 0, panel, "choices");
    el("legend", "Your answer to the fresh case", group), retry.options.forEach((option2) => {
      let row = el("label", void 0, group, "choice"), input = el("input", void 0, row);
      input.type = "radio", input.name = "fresh", input.value = option2.id, el("span", option2.label, row);
    });
    let status = el("p", "", panel, "status");
    if (status.setAttribute("role", "status"), button(history2.length ? "Record another answer to the fresh case" : "Commit my answer to the fresh case", () => {
      let choice2 = group.querySelector("input:checked")?.value;
      if (!choice2) {
        status.textContent = "Choose an answer to the fresh case first.";
        return;
      }
      transact(() => commitRetry(record2, unit.id, choice2), status, "fresh-feedback");
    }, panel, !0), !history2.length) return;
    let latest = history2.at(-1), option = retry.options.find((item) => item.id === latest.choice), right = latest.choice === retry.supported, result = el("section", void 0, panel, "method-feedback");
    result.id = "fresh-feedback", result.dataset.verdict = right ? "supported" : "reconsider", tagged(right ? "check" : "turn", right ? "Supported choice" : "Reconsider this choice", el("h3", void 0, result)).classList.add("verdict"), el("p", option.label, result, "recorded"), el("p", option.feedback, result), right || (el("p", "Supported option: " + retry.options.find((item) => item.id === retry.supported).label, result, "supported-answer"), pointer(unit, option.teaches, result));
    let first = retry.options.find((item) => item.id === history2[0].choice).label;
    el("p", history2.length === 1 ? "Your first answer to the fresh case is recorded." : history2.length + " answers recorded. Your first answer stays in the notebook: " + first, result, "note");
  }
  function attemptHistory(unit, history2, parent) {
    let attempts = details("First answer and revisions · " + history2.length, [], parent);
    history2.forEach((attempt, i) => {
      let current = i === history2.length - 1 ? " · current recorded answer" : "";
      el("h3", (i === 0 ? "First answer" : "Revision " + i) + current, attempts), verdict(unit, attempt, el("p", void 0, attempts)), el("p", chosen(unit, attempt).label, attempts), attempt.reason.trim() && el("p", attempt.reason, attempts), el("p", "Outside help: " + (attempt.assistance ? "reported" : "not reported"), attempts, "note");
    });
  }
  function exercise(unit, parent = main) {
    let box = el("section", void 0, parent, "paper");
    el("h3", "Apply the method", box), el("p", unit.exercise.prompt, box);
    let draft = record2.drafts[unit.id], history2 = currentAttempts(record2, unit), recorded = history2.at(-1)?.choice, mark = choices(unit, draft, recorded, box, () => update());
    field("reason", unit.exercise.reasonPrompt + " (optional)", draft.reason, (value) => {
      draft.reason = value;
    }, box), assistance(box);
    let status = el("p", "", box, "status");
    status.setAttribute("role", "status");
    let submit = button(history2.length ? "Record a revision" : "Commit my first answer", () => transact(() => commitExercise(record2, unit.id), status, "exercise-feedback"), box, !0), pending = history2.length ? feedback(unit, history2, box) : el("p", "Choose an option before committing. Writing your reason first is optional but recommended: after you commit you will see feedback on the choice and examples for reviewing that reasoning. The course does not grade it.", box, "note"), update = () => {
      let choice2 = draftChoice2(unit, draft);
      mark(), submit.disabled = !choice2, history2.length && (pending.hidden = !choice2 || choice2 === recorded);
    };
    update(), (history2.some((attempt) => !supported(unit, attempt)) || retryAttempts(record2, unit).length) && freshCase(unit, box), history2.length && attemptHistory(unit, history2, box), earlierAnswers(unit, box);
  }
  function earlierAnswers(unit, parent) {
    let earlier2 = earlierAttempts(record2, unit);
    if (!earlier2.length) return;
    let box = details("Your answers to an earlier version of this question · " + earlier2.length, [], parent);
    el("p", "This question has been rewritten. Your earlier answers are kept as you wrote them. They are not regraded and do not count as answers to the question above.", box, "note"), el("p", "Earlier question: " + exerciseFor(unit, earlier2[0]).prompt, box), earlier2.forEach((attempt, i) => {
      el("h3", i === 0 ? "First answer" : "Revision " + i, box), el("p", "Course response at the time: " + (supported(unit, attempt) ? "Supported choice" : "Reconsider this choice"), box, "note"), el("p", chosen(unit, attempt).label, box), el("p", attempt.reason, box), el("p", "Outside help: " + (attempt.assistance ? "reported" : "not reported"), box, "note");
    });
  }
  var anchor = (id) => "item-" + id.replace(/\./g, "-"), unitById = (id) => course.units.find((unit) => unit.id === id);
  function pointsAhead(id, paragraph) {
    let sections = unitPlans[items[id].unit].sections, own = sections.findIndex((section) => [].concat(section.check ?? []).includes(id));
    return own >= 0 && sections.findIndex((section) => (section.paragraphs ?? []).includes(paragraph)) > own;
  }
  function teachingLink(item, teaches, parent, id) {
    if (teaches === void 0) return !1;
    let target = typeof teaches == "number" ? { unit: item.unit, paragraph: teaches } : teaches, unit = unitById(target.unit), index = course.units.indexOf(unit), base = item.base ?? id, here = target.unit !== item.unit ? "This idea was taught in unit " + String(index + 1).padStart(2, "0") + ": " : pointsAhead(base, target.paragraph) ? "Read next: " : "The paragraph this answer overlooks: ", line = el("p", here, parent, "pointer"), label = "paragraph " + (target.paragraph + 1) + ", “" + opening(unit.paragraphs[target.paragraph]) + "…”", onPage = unit === course.units[record2.unit];
    return link(label, (onPage ? "" : "?unit=" + unit.id) + "#" + unit.id + "-p" + (target.paragraph + 1), line), !0;
  }
  var kindLabels = { practice: "Check this section", prediction: "Predict before you read", check: "Unit check" };
  function numberResult(item, answer) {
    if (answerSupported(item, answer)) return { text: item.feedback, teaches: void 0 };
    let value = numberValue(answer), error = item.errors.find((entry) => Math.abs(entry.value - value) <= 0.5);
    return { text: (error ? error.text : item.other) + " " + item.feedback, teaches: error ? error.teaches : item.otherTeaches };
  }
  function shownAnswer(item, answer) {
    return item.type === "number" ? answer + (/%$/.test(answer) || numberValue(answer) !== Number(answer) ? "" : item.units) : item.options.find((option) => option.id === answer).label;
  }
  function answerInput(item, id, panel) {
    if (item.type === "number") {
      let wrap = el("div", void 0, panel, "field"), label = el("label", "Your answer (" + item.units + ")", wrap);
      label.htmlFor = anchor(id) + "-value";
      let input = el("input", void 0, wrap);
      input.id = anchor(id) + "-value", input.inputMode = "decimal", input.maxLength = 16, input.autocomplete = "off";
      let forms = el("p", item.forms, wrap, "note");
      return forms.id = input.id + "-forms", input.setAttribute("aria-describedby", forms.id), () => input.value.trim();
    }
    if (item.type === "pipeline") {
      let figure = el("figure", void 0, panel, "pipeline"), group2 = el("div", void 0, figure, "pipeline-steps");
      group2.setAttribute("role", "group"), group2.setAttribute("aria-label", item.stagesLabel);
      let chosen2 = "", buttons = item.options.map((option, index) => {
        index && el("span", "→", group2, "pipeline-arrow").setAttribute("aria-hidden", "true");
        let node = button(option.label, () => {
          chosen2 = option.id, buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === node)));
        }, group2);
        return node.type = "button", node.className = "pipeline-step", node.setAttribute("aria-pressed", "false"), node;
      });
      return el("figcaption", item.caption, figure), () => chosen2;
    }
    let group = el("fieldset", void 0, panel, "choices");
    return el("legend", "Your answer", group), item.options.forEach((option) => {
      let row = el("label", void 0, group, "choice"), input = el("input", void 0, row);
      input.type = "radio", input.name = anchor(id), input.value = option.id, el("span", option.label, row);
    }), () => group.querySelector("input:checked")?.value ?? "";
  }
  function itemResult(item, id, entry, panel) {
    let result = el("section", void 0, panel, "method-feedback");
    if (result.id = anchor(id) + "-result", item.kind === "prediction") {
      result.dataset.verdict = "recorded", tagged("pointer", "Prediction recorded", el("h3", void 0, result)).classList.add("verdict"), el("p", shownAnswer(item, entry.answer), result, "recorded"), el("p", item.type === "lab" ? "Predictions are not scored. The guided result below shows your prediction beside the outcome." : "Predictions are not scored. The section that answers this one shows your answer beside the explanation.", result, "note");
      return;
    }
    let right = answerSupported(item, entry.answer);
    if (result.dataset.verdict = right ? "supported" : "reconsider", tagged(right ? "check" : "turn", right ? "Supported choice" : "Reconsider this choice", el("h3", void 0, result)).classList.add("verdict"), el("p", "Your answer: " + shownAnswer(item, entry.answer), result, "recorded"), item.type === "number") {
      let { text: text2, teaches } = numberResult(item, entry.answer);
      right || el("p", "Supported answer: " + Math.round(item.answer * 10) / 10 + item.units, result, "supported-answer"), el("p", text2, result), right || teachingLink(item, teaches, result, id);
    } else {
      let option = item.options.find((choice2) => choice2.id === entry.answer);
      right || el("p", "Supported answer: " + item.options.find((choice2) => choice2.id === item.supported).label, result, "supported-answer"), el("p", option.feedback, result), right || teachingLink(item, option.teaches, result, id);
    }
    el("p", "Outside help: " + (entry.assistance ? "reported" : "not reported"), result, "note"), !(right || item.kind !== "practice") && el("p", item.fresh ? "Both answers stay as you committed them. The linked paragraph is where this idea is taught." : "This answer stays as you committed it. Try the fresh case below, which asks about the same idea in a new situation.", result, "note");
  }
  function checkItem(id, parent) {
    let item = itemFor(id), entry = record2.checks?.[id], panel = el("section", void 0, parent, "check-item");
    if (panel.id = anchor(id), el("p", item.fresh ? "Fresh case on the same idea" : kindLabels[item.kind], panel, "eyebrow"), el("p", item.prompt, panel, "stem"), entry) itemResult(item, id, entry, panel);
    else {
      let read = answerInput(item, id, panel), help = el("label", void 0, panel, "check"), box = el("input", void 0, help);
      box.type = "checkbox", el("span", "I used AI or other outside help for this answer.", help);
      let status = el("p", "", panel, "status");
      status.setAttribute("role", "status"), button(item.kind === "prediction" ? "Record my prediction" : "Commit my answer", () => {
        let answer = read();
        if (!answer) {
          status.textContent = item.type === "number" ? "Enter a number first." : "Choose an answer first.";
          return;
        }
        transact(() => commitCheck(record2, id, answer, box.checked), status, anchor(id) + "-result");
      }, panel, !0);
    }
    return entry && item.retry && !item.fresh && item.kind !== "prediction" && !answerSupported(item, entry.answer) && checkItem(id + ".fresh", panel), panel;
  }
  function resolution(id, parent) {
    let item = items[id], entry = record2.checks?.[id], box = el("div", void 0, parent, "resolution");
    if (entry) {
      let chosen2 = item.options.find((option) => option.id === entry.answer);
      el("p", "Your prediction at the start of this unit: " + chosen2.label, box, "recorded"), el("p", (entry.answer === item.supported ? "That is the answer best supported. " : "That is not the answer best supported. ") + chosen2.feedback, box);
    } else
      el("p", "This section answers the question at the start of this unit: " + item.prompt.replace(/^Before you read: /, ""), box);
    el("p", item.resolution, box), el("p", "The answer best supported: " + item.options.find((option) => option.id === item.supported).label, box, "supported-answer");
  }
  function completion(section, parent) {
    let box = el("div", void 0, parent, "completion");
    el("p", section.completion.intro, box);
    let list = el("ol", void 0, box), blanks = Object.fromEntries([].concat(section.check).map((id) => [items[id].blank, id]));
    section.completion.steps.forEach((step) => {
      let blank = /^\[Blank ([A-Z])\]$/.exec(step)?.[1];
      if (!blank) {
        el("li", step, list);
        return;
      }
      let id = blanks[blank], item = items[id], entry = record2.checks?.[id], supported2 = item.options.find((option) => option.id === item.supported).label;
      el("li", entry ? "Blank " + blank + ": " + supported2 : "Blank " + blank + ": fill it in below.", list, entry ? "filled" : "blank");
    });
  }
  var svgNode = (tag, attributes, parent, text2) => {
    let node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    return Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value)), text2 !== void 0 && (node.textContent = text2), parent.append(node), node;
  };
  function svgWords(parent, text2, x, y, width, className = "lab-box-title") {
    let limit = Math.max(12, Math.floor(width / 7.8)), lines = [""];
    text2.split(" ").forEach((word) => {
      let index = lines.length - 1;
      if ((lines[index] + " " + word).trim().length > limit) {
        lines.push(word);
        return;
      }
      lines[index] = (lines[index] + " " + word).trim();
    });
    let node = svgNode("text", { x, y, class: className }, parent);
    return lines.forEach((line, index) => svgNode("tspan", { x, dy: index ? 19 : 0 }, node, line + (index < lines.length - 1 ? " " : ""))), lines.length;
  }
  var figureDrawers = /* @__PURE__ */ new Map(), figureObserver = new ResizeObserver((entries) => entries.forEach(({ target, contentRect }) => {
    let draw = figureDrawers.get(target);
    draw && target.isConnected && draw(contentRect.width);
  }));
  function labFigure(parent, name, width, height, label, draw) {
    let figure = el("figure", void 0, parent, "lab-figure"), scroller = el("div", void 0, figure, "lab-scroll");
    scroller.tabIndex = 0, scroller.setAttribute("role", "region"), scroller.setAttribute("aria-label", name + (draw ? ", adapts to screen width" : ", scrolls sideways on a narrow screen"));
    let svg = svgNode("svg", { viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": label }, scroller);
    if (svg.style.minWidth = draw ? "0" : width + "px", svg.style.maxWidth = Math.round(width * 1.25) + "px", draw) {
      figure.classList.add("responsive-figure");
      let redraw = (available) => {
        let size = Math.min(available, width);
        svg.replaceChildren(), draw(svg, size);
      };
      figureDrawers.set(scroller, redraw), figureObserver.observe(scroller), redraw(scroller.getBoundingClientRect().width);
    }
    return { figure, svg };
  }
  var sectionFigures = {
    effort(parent) {
      let rows = [["Three-agent review", 9, "4× the calls"], ["Single review pass", 6, "1× the calls"], ["Single pass given 4× the calls", null, "not run"]], { figure } = labFigure(parent, "Defects found and calls used", 720, 350, "Defects found out of 10: three-agent review 9 with four times the calls; single review pass 6 with one times the calls; a single pass given four times the calls was not run, so the comparison that would credit the method is missing.", (svg, width) => {
        let span = width - 32, y = 49;
        svgNode("text", { x: 16, y: 18, class: "lab-box-note" }, svg, "Defects found · 10 known defects"), rows.forEach(([label, found, effort]) => {
          let lines = svgWords(svg, label, 16, y, span);
          svgNode("text", { x: 16, y: y + lines * 19, class: "lab-box-note" }, svg, found === null ? "4× the calls · NOT RUN" : `${found} of 10 found · ${effort}`);
          let barY = y + lines * 19 + 14;
          if (y = barY + 52, found === null) {
            svgNode("rect", { x: 16, y: barY, width: span, height: 18, class: "lab-missing" }, svg);
            return;
          }
          for (let i = 0; i < 10; i++) svgNode("rect", { x: 16 + i * span / 10, y: barY, width: span / 10 - 3, height: 18, class: i < found ? "effort-bar" : "effort-unfound" }, svg);
        }), svg.setAttribute("viewBox", `0 0 ${width} ${y - 18}`);
      });
      el("figcaption", "The three-agent review found more defects and also used four times the calls; without the “not run” row, the gain cannot be credited to the method.", figure);
    },
    decision(parent) {
      el("p", "In this simplified example, the candidate has met the other release requirements, and either timing result meets the speed target. The remaining check looks for a suspected data-loss defect.", parent);
      let { figure } = labFigure(parent, "Two checks and their outcomes", 720, 370, "In this example, the other release requirements and the speed target are met. Observed data loss rules out replacement. No observed data loss permits considering replacement with untested risks recorded. Either timing result meets the speed target.", (svg, width) => {
        let wide = width >= 660, compact = width < 420, block = wide ? 104 : compact ? 250 : 184;
        svg.setAttribute("viewBox", `0 0 ${width} ${block * 2}`);
        let branch = (start, check, outcomes) => {
          if (wide) {
            svgNode("rect", { x: 16, y: start + 24, width: 230, height: 54, rx: 4, class: "lab-box" }, svg), svgNode("text", { x: 28, y: start + 56, class: "lab-box-title" }, svg, check), outcomes.forEach(([outcome, action], index) => {
              let y = start + 30 + index * 48;
              svgNode("line", { x1: 246, y1: start + 51, x2: 280, y2: y - 4, class: "lab-edge" }, svg), svgWords(svg, outcome + " → " + action, 292, y, width - 308, "lab-box-note");
            });
            return;
          }
          svgNode("text", { x: 16, y: start + 24, class: "lab-box-title" }, svg, check);
          let step = compact ? 96 : 62;
          svgNode("line", { x1: 26, y1: start + 40, x2: 26, y2: start + 68 + step, class: "lab-edge" }, svg), outcomes.forEach(([outcome, action], index) => {
            let y = start + 48 + index * step;
            svgNode("line", { x1: 26, x2: 47, y1: y + 20, y2: y + 20, class: "lab-edge" }, svg), svgNode("rect", { x: 48, y, width: width - 64, height: step - 12, rx: 4, class: "lab-box" }, svg), svgWords(svg, outcome + " → " + action, 60, y + 22, width - 90, "lab-box-note");
          });
        };
        branch(0, "5-minute data-loss check", [["data lost", "keep the working version"], ["no data loss observed", "consider replacement"]]), branch(block, "15-minute timing check", [["2% faster", "same decision either way"], ["4% faster", "same decision either way"]]);
      });
      el("figcaption", "In this example, observed data loss rules out replacement, while either timing result meets the target. If no data loss is observed, consider replacement with the untested risks recorded.", figure);
    }
  };
  function renderSection(unit, section) {
    let box = el("section", void 0, main, "unit-section");
    box.id = unit.id + "-" + section.id, el("h2", section.heading, box), section.resolves && resolution(section.resolves, box), (section.cases ?? []).forEach((item) => {
      let card = el("div", void 0, box, "case-card");
      el("h3", item.title, card), el("p", item.text, card);
    }), (section.paragraphs ?? []).forEach((index) => {
      el("p", unit.paragraphs[index], box).id = unit.id + "-p" + (index + 1);
    }), section.figure && sectionFigures[section.figure](box), section.completion && completion(section, box), [].concat(section.check).forEach((id) => checkItem(id, box));
  }
  function skipRoute(unit) {
    let line = el("p", "Already know this material? ", main, "note skip-route");
    link("Answer the unit check first", "#unit-check", line), line.append(". If every question on this unit’s idea is supported on your first, unaided answer, the check recommends going straight to the practice items and the project. Every section stays open.");
  }
  function workedExample(unit) {
    let plan = unitPlans[unit.id], evaluate = plan.exampleEvaluate, answered = (id) => !!record2.checks?.[id], done = !evaluate || evaluate.items.every(answered), example = details(unit.example.title, done ? unit.example.paragraphs : unit.example.paragraphs.slice(0, evaluate.revealFrom));
    if (example.classList.add("worked-example"), example.open = !!plan.exampleOpen, unit.id === "algorithms") {
      let figure = el("div", void 0, example);
      figure.innerHTML = packingMarkup(), link("Open the packing figure on its own", "visuals/packing/index.html", example);
    }
    if (!evaluate) return;
    let next = evaluate.items.findIndex((id) => !answered(id));
    (next === -1 ? evaluate.items : evaluate.items.slice(0, next + 1)).forEach((id) => checkItem(id, example)), done || el("p", "The rest of this example opens after you answer " + (evaluate.items.length > 1 ? "its " + evaluate.items.length + " questions, one at a time." : "its question."), example, "note");
  }
  function statusText(unit) {
    return statusLabels[unitStatus(record2, unit).state];
  }
  function recommendation(unit, parent) {
    if (unitStatus(record2, unit).own !== "supported") return;
    let last = course.units.indexOf(unit) === course.units.length - 1, line = el("p", "Each question on this unit’s idea was supported on your first, unaided answer. Recommended next: the practice items in this unit’s sections, reading a section where an item sends you to it, then " + (last ? "your workflow project. " : "the next unit. "), parent, "recommendation");
    line.id = "unit-recommendation", line.setAttribute("role", "status"), link(course.project.label, course.project.href, line), line.append(" puts these ideas to work.");
  }
  function unitCheck(unit) {
    let box = el("section", void 0, main, "unit-check");
    box.id = "unit-check", el("h2", "Unit check", box), el("p", "These questions use cases the unit has not shown. Each is scored on your first answer, or after a miss on the fresh case that follows it. Revisions and answers given with outside help are recorded, and do not count as unaided. A question on an earlier unit’s idea counts toward that unit. Nothing is locked.", box, "note");
    let line = el("p", "This unit’s idea: " + statusText(unit), box, "unit-status");
    line.id = "unit-status", recommendation(unit, box), exercise(unit, box), unitPlans[unit.id].unitCheck.forEach((id) => checkItem(id, box));
  }
  function progressText() {
    let marked = (test) => course.units.map((unit, index) => [unitStatus(record2, unit), index]).filter(([status]) => test(status)).map(([, index]) => String(index + 1).padStart(2, "0")), reconsider = marked((status) => status.state === "reconsider"), open = marked((status) => status.open);
    return "Reconsider: " + (reconsider.length ? (reconsider.length === 1 ? "unit " : "units ") + reconsider.join(", ") : "none") + " · Not yet answered: " + (open.length ? open.join(", ") : "none") + " · understanding beyond these checks is not scored";
  }
  function checkOverview(parent) {
    let box = el("div", void 0, parent, "check-overview");
    el("h2", "Your unit checks", box);
    let list = el("ul", void 0, box);
    course.units.forEach((unit, index) => {
      let item = el("li", void 0, list);
      link(String(index + 1).padStart(2, "0") + " " + unit.title, "?unit=" + unit.id + "#unit-check", item), item.append(": " + statusText(unit));
    });
  }
  function executionModel(parent) {
    let { figure } = labFigure(parent, "How the lab searches", 720, 200, "Each candidate from the pool goes to the verifier, which accepts or rejects it. The selection rule picks the accepted candidate with the fewest key operations; if none is accepted, the incumbent baseline stays. The ledger records every candidate with its verdict, cost and key operations.", (svg, width) => {
      let compact = width < 600, cardWidth = compact ? width - 32 : (width - 80) / 4, boxes = [["Candidate pool", "in strategy order"], ["Verifier", "accept or reject"], ["Selection rule", "fewest key ops"], ["Selected result", "else the baseline"]];
      boxes.forEach(([title, note2], index) => {
        let x = compact ? 16 : 16 + index * (cardWidth + 16), y = compact ? 12 + index * 92 : 12;
        if (svgNode("rect", { x, y, width: cardWidth, height: 68, rx: 4, class: "lab-box" + (index === 1 ? " verifier" : "") }, svg), svgNode("text", { x: x + 12, y: y + 27, class: "lab-box-title" }, svg, title), svgNode("text", { x: x + 12, y: y + 49, class: "lab-box-note" }, svg, note2), index === boxes.length - 1) return;
        let ax = compact ? width / 2 : x + cardWidth + 8, ay = compact ? y + 84 : y + 40;
        svgNode("text", { x: ax, y: ay, "text-anchor": "middle", class: "lab-arrow-label" }, svg, compact ? "↓" : "→");
      });
      let ly = compact ? 388 : 112, lx = compact ? width / 2 : 32 + cardWidth * 1.5, route = compact ? `M${width - 16},138 H${width - 6} V376 H${lx} V${ly - 6}` : `M${lx},80 V${ly - 6}`;
      svgNode("path", { d: route, fill: "none", class: "lab-edge dashed" }, svg), svgNode("path", { d: `M${lx - 4},${ly - 6} L${lx},${ly - 1} L${lx + 4},${ly - 6}`, fill: "none", class: "lab-edge" }, svg);
      let ledger = svgNode("rect", { x: 16, y: ly, width: width - 32, rx: 4, class: "lab-box ledger" }, svg), ledgerHeight = 44 + (svgWords(svg, "Ledger: every candidate, verdict, cost and key operations", 28, ly + 26, width - 56, "lab-box-note") - 1) * 19;
      ledger.setAttribute("height", ledgerHeight), svg.setAttribute("viewBox", `0 0 ${width} ${ly + ledgerHeight + 16}`);
    });
    el("figcaption", "How the lab searches: the verifier filters the pool, the selection rule picks among what it accepted, and the ledger keeps every row, including rejected ones.", figure);
  }
  function operationsPlot(result, parent) {
    let rows = result.ledger, most = Math.max(...rows.map((row) => row.score), 1), summary = rows.map((row) => row.index + " " + row.label + ", " + (row.accepted ? "accepted" : "rejected") + ", " + row.score + " key operations" + (row.candidateId === result.selected?.id ? ", selected" : "")).join("; "), { figure } = labFigure(parent, "Key operations per candidate", 720, 400, "Key operations per candidate in ledger order: " + summary + ".", (svg, width) => {
      let right = width - 52, step = width < 420 ? 132 : 112, height = 74 + Math.max(rows.length, 1) * step;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`), svgNode("text", { x: 16, y: 19, class: "lab-box-title" }, svg, "Key operations"), svgNode("text", { x: 16, y: 39, class: "lab-box-note" }, svg, "Lower is less work"), [0, Math.ceil(most / 2), most].forEach((value) => {
        let x = 16 + value / most * (right - 16);
        svgNode("line", { x1: x, x2: x, y1: 58, y2: height - 10, class: "lab-guide" }, svg), svgNode("text", { x, y: 59, "text-anchor": value ? "middle" : "start", class: "lab-box-note" }, svg, String(value));
      }), rows.forEach((row, index) => {
        let y = 83 + index * step, selected = row.candidateId === result.selected?.id, cx = 16 + row.score / most * (right - 16), cy = y + step - 55, lines = svgWords(svg, row.index + " · " + row.label, 16, y, width - 16 - 8);
        svgNode("text", { x: 16, y: y + lines * 19, class: "lab-status" + (selected ? " selected" : "") }, svg, selected ? "SELECTED · accepted" : row.accepted ? "Verifier accepted" : "REJECTED"), svgNode("line", { x1: 16, x2: cx, y1: cy, y2: cy, class: "lab-operation " + (row.accepted ? "accepted" : "rejected") }, svg), selected && svgNode("circle", { cx, cy, r: 12, class: "lab-ring" }, svg), svgNode("circle", { cx, cy, r: 6, class: row.accepted ? "lab-point accepted" : "lab-point rejected" }, svg), svgNode("text", { x: cx + 18, y: cy + 5, class: "lab-score" }, svg, String(row.score)), selected && svgNode("text", { x: 16, y: cy + 22, class: "lab-confirmation" + (result.confirmation.passed ? "" : " failed") }, svg, result.confirmation.passed ? "✓ Passes confirmation" : "× Fails confirmation");
      }), rows.length || svgWords(svg, "No candidate tested within this allowance.", 16, 92, width - 32);
    });
    el("figcaption", result.selected ? "The ringed point is the selected candidate: the accepted one with the fewest key operations. " + (result.confirmation.passed ? "It passed confirmation." : "It failed confirmation, so a low count here came from wrong output.") : "No candidate was accepted within the allowance, so the baseline stays.", figure);
  }
  function guidedTask(box) {
    let plan = unitPlans.search.lab, panel = el("section", void 0, box, "guided-search");
    panel.id = "guided-search", el("h3", "Guided search: predict, then run", panel), el("p", "Settings: " + labLabel(searchStrategies, guidedSearch.strategy) + " · " + labLabel(verifierDefinitions, guidedSearch.verifier) + " · allowance " + guidedSearch.budget + ". Predict both parts before the result appears.", panel), checkItem(plan.pick, panel), checkItem(plan.confirm, panel);
    let pick = record2.checks?.[plan.pick], confirm = record2.checks?.[plan.confirm];
    if (!pick || !confirm) return !1;
    let result = runSearch(guidedSearch), outcome = el("section", void 0, panel, "method-feedback");
    outcome.id = "guided-result", outcome.dataset.verdict = "recorded", el("h4", "The guided result beside your predictions", outcome);
    let selectedLabel = labLabel(candidateDefinitions, result.selected.id);
    return el("p", "You predicted " + labLabel(candidateDefinitions, pick.answer) + ". The search selected " + selectedLabel + ", the accepted candidate with the fewest key operations (" + result.selected.score + ")." + (pick.answer === result.selected.id ? "" : " Your pick was " + (result.ledger.find((row) => row.candidateId === pick.answer).accepted ? "accepted too, but needs more key operations." : "rejected by the smoke cases.")), outcome), el("p", "You predicted that it " + (confirm.answer === "passes" ? "passes" : "fails") + " confirmation. It " + (result.confirmation.passed ? "passes." : "fails: the two smoke cases contain no repeated ID, so a shortcut that mishandles repeats passes them and then fails the confirmation cases that have repeats."), outcome), operationsPlot(result, outcome), !0;
  }
  function costReadout(result, parent) {
    let metrics = el("div", void 0, parent, "lab-metrics");
    [[result.totalSpend + " / " + result.config.budget, "allocation units spent from the search allowance"], [String(result.distinctFamilies), "candidate families tried"], [String(result.selected?.score ?? result.baseline.score), "key operations on the declared workload"]].forEach(([quantity, label]) => {
      let box = el("div", label, metrics);
      el("strong", quantity, box);
    });
  }
  function recordStrip(title, rows, expected, parent) {
    el("h4", title + " · " + rows.length + " records", parent);
    let list = el("ol", void 0, parent, "record-strip");
    rows.forEach((row, index) => {
      let item = el("li", void 0, list), matches = !expected || JSON.stringify(row) === JSON.stringify(expected[index]);
      item.dataset.match = String(matches), el("strong", row.id, item), el("span", row.value, item), matches || el("small", "Different from required record at this position", item);
    }), rows.length || el("p", "Empty output", parent, "note");
  }
  function labNote(index, parent) {
    let entry = record2.lab[index];
    el("p", noteLabels[entry.written ?? writtenWhen(record2.lab, index)], parent, "eyebrow"), el("p", entry.config.prediction, parent);
  }
  function labResult(index, parent) {
    let entry = record2.lab[index], result = runSearch(entry.config), panel = el("section", void 0, parent, "paper");
    panel.id = "search-result", el("h3", "Recorded search · " + labLabel(searchStrategies, entry.config.strategy) + " · " + labLabel(verifierDefinitions, entry.config.verifier) + " · allowance " + entry.config.budget, panel), labNote(index, panel), el("p", "Verifier controls you ran before this search: " + (entry.controls.join(", ") || "none") + ". Controls you run from now on belong to your next search.", panel, "note"), costReadout(result, panel), operationsPlot(result, panel), el("h4", "Compare the result with your recorded note", panel), el("p", "Did the search produce a valid candidate, did the verifier select it, and did confirmation agree? Name which part of your note the ledger supports or contradicts. If the selected candidate fails confirmation, more candidates alone do not repair that selection rule.", panel);
    let ledger = el("ol", void 0, panel, "lab-ledger");
    result.ledger.forEach((row) => {
      let item = el("li", void 0, ledger);
      item.dataset.result = row.accepted ? "accepted" : "rejected", el("strong", row.index + ". " + row.label, item), row.candidateId === result.selected?.id && (item.dataset.result = "selected", tagged("pointer", "Selected by the search", item)), el("p", (row.accepted ? "Verifier accepted" : "Verifier rejected") + " · " + row.cost + " allocation units · " + row.score + " workload key operations", item);
      let raw = details("Inspect actual checks and outputs", [], item);
      el("pre", JSON.stringify(row.checks, null, 2), raw);
    }), el("h3", result.selected ? "Selected: " + result.selected.label : "No candidate fits within this allowance; keep the baseline", panel);
    let success = result.selected ? "The selected result passes these confirmation cases. This finite test is not a proof for every input." : "No new candidate was tested. These results belong to the existing baseline; they are not evidence of a search improvement.";
    el("p", result.confirmation.passed ? success : "Confirmation rejected the selected result. Its lower operation count cannot compensate for wrong output.", panel, "callout");
    let specimen = result.confirmation.checks.find((check) => !check.passed) ?? result.confirmation.checks[0];
    el("h3", "Inspect the result: " + specimen.label, panel), recordStrip("Input", specimen.input, null, panel), recordStrip("Required output", specimen.expected, null, panel), recordStrip("Actual output", specimen.actual, specimen.expected, panel), specimen.actual.length !== specimen.expected.length && el("p", "Length mismatch: " + specimen.actual.length + " returned; " + specimen.expected.length + " required.", panel, "callout");
    let confirmation2 = details("Inspect confirmation cases", [], panel);
    el("pre", JSON.stringify(result.confirmation.checks, null, 2), confirmation2), el("p", "Generation and verification costs are authored allocation units. Workload scores count the key comparisons, membership queries and keyed inserts or updates that a candidate executes. They don’t measure elapsed time or model intelligence. This is a fixed candidate pool, not an LLM experiment.", panel, "note"), el("p", "After this reveal, these cases can guide your repairs, so they are development evidence. Repeating them can check a repair, but a claim about unfamiliar inputs needs fresh cases.", panel, "note");
  }
  function searchLab() {
    let box = el("section", void 0, main, "paper");
    box.id = "search-lab", el("h2", "Search lab: candidate search and verifier quality", box), el("p", "Every candidate in this lab attempts the same task, stable deduplication: keep the complete first record for each string ID, in the order in which the IDs first occur. A faster function that changes the result is unacceptable. You don’t write code here. You choose how the search runs and predict what it will select.", box), el("p", "Choose the candidate strategy, verifier and allowance, then predict what the search will select. Candidate families use different algorithms. Smoke cases make a few basic checks; contract cases check more of the requirements. The lab runs authored functions and shows their outputs; no model is called.", box), el("p", "Selection keeps the accepted candidate with the fewest counted key operations on the declared workload; a tie keeps the earlier candidate. If no complete candidate fits the allowance, keep the baseline, the existing implementation used for comparison. Final confirmation tests the selected output on three extra cases and never changes which candidate was selected.", box);
    let order = el("ul", void 0, box);
    searchStrategies.forEach((strategy) => el("li", strategy.label + ": " + strategy.candidateIds.map((id) => candidateDefinitions.find((candidate) => candidate.id === id).label).join(" → "), order));
    let contract = details("Inspect the task, cost model and candidate representations", [], box);
    if (el("pre", JSON.stringify(methodsContract, null, 2), contract), el("pre", JSON.stringify(candidateDefinitions, null, 2), contract), executionModel(box), !guidedTask(box) && !record2.lab.length) {
      el("p", "Free search, where you choose the settings, opens after the two guided predictions.", box, "note");
      return;
    }
    el("h3", "Free search: choose the settings", box);
    let form = el("div", void 0, box, "form-grid"), draft = record2.labDraft;
    select("strategy", "Candidate strategy", searchStrategies.map((item) => [item.id, item.label]), draft.strategy, (value) => {
      draft.strategy = value;
    }, form), select("verifier", "Verifier", verifierDefinitions.map((item) => [item.id, item.label]), draft.verifier, (value) => {
      draft.verifier = value;
    }, form);
    let wrap = el("div", void 0, form, "field"), label = el("label", "Candidate-search allowance", wrap);
    label.htmlFor = "budget";
    let input = el("input", void 0, wrap);
    input.id = "budget", input.type = "number", input.min = "1", input.max = "30", input.step = "1", input.value = draft.budget, input.addEventListener("change", () => {
      if (!input.checkValidity() || !input.value) {
        input.reportValidity(), input.value = draft.budget;
        return;
      }
      draft.budget = Number(input.value), save();
    }), el("p", "Each candidate costs 1 allocation unit to generate plus 1 allocation unit per verification case. Scoring, checker-control demonstrations and the final three confirmation cases are outside this search allowance. Scoring effort varies with the candidates tried. Include all of that overhead when comparing total effort in a real workflow.", box, "note");
    let planted = checkVerifier(record2.labDraft.verifier).controls.filter((control) => !control.expectedAccepted).length, guess = select("control-prediction", "Before running the controls: will this verifier reject the " + planted + " planted faults?", [["", "Choose a prediction"], ["rejects", "Yes, it rejects all " + planted], ["misses", "No, it accepts at least one"]], "", () => {
      controlButton.disabled = !guess.value;
    }, box), controlButton = button("Test this verifier with controls", async () => {
      if (!guess.value || transactions.active || !await transactions.commit((next) => (next.controls.includes(next.labDraft.verifier) || next.controls.push(next.labDraft.verifier), next))) return;
      let result = checkVerifier(record2.labDraft.verifier);
      controls2.replaceChildren();
      let expected = result.passed ? "rejects" : "misses";
      el("p", "Your prediction: " + (guess.value === "rejects" ? "it rejects all " + planted + " planted faults" : "it accepts at least one") + ". " + (guess.value === expected ? "The result agrees." : "The result differs."), controls2, "recorded"), el("p", result.passed ? "This verifier accepts the known-valid implementation and rejects these planted faults." : "This verifier accepts a planted fault. More search can promote that fault.", controls2, "callout"), result.controls.forEach((control) => el("p", candidateDefinitions.find((candidate) => candidate.id === control.candidateId).label + ": " + (control.accepted ? "accepted" : "rejected") + " · " + (control.expectedAccepted ? "should accept" : "should reject"), controls2));
      let raw = details("Inspect control evidence", [], controls2);
      el("pre", JSON.stringify(result, null, 2), raw);
    }, box);
    controlButton.disabled = !0;
    let controls2 = el("div", void 0, box);
    field("prediction", "Predict the selected result, its correctness and the effect of a larger search allowance.", draft.prediction, (value) => {
      draft.prediction = value;
    }, box);
    let hint = el("p", "", box, "note");
    hint.id = "prediction-hint";
    let pending = () => {
      hint.textContent = noteHints[writtenWhen([...record2.lab, { config: draft }], record2.lab.length, guidedSeen(record2))];
    };
    form.addEventListener("change", pending), pending(), assistance(box);
    let status = el("p", "", box, "status");
    if (status.setAttribute("role", "status"), button("Commit prediction and run search", () => transact(() => commitSearch(record2), status, "search-result"), box, !0), record2.lab.length && labResult(record2.lab.length - 1, box), record2.lab.length > 1) {
      let history2 = details("Earlier searches · first attempt preserved", [], box);
      record2.lab.slice(0, -1).forEach((entry, i) => {
        el("h3", "Run " + (i + 1) + " · " + labLabel(searchStrategies, entry.config.strategy) + " · " + labLabel(verifierDefinitions, entry.config.verifier) + " · allowance " + entry.config.budget, history2), labNote(i, history2);
      });
    }
  }
  function project() {
    let box = el("section", void 0, main, "paper");
    box.id = "workflow-project", el("h2", "Your workflow project", box), el("p", "Write a runnable procedure for your chosen problem in these eight fields. Specify inputs, checks and the action each result permits. The fields start empty; worked examples do not fill them. Download your design and use the review prompts below to test it with a reviewer. This page saves your design but does not assess or execute it.", box), projectFields.forEach(([id, title, hint], i) => field("project-" + id, i + 1 + ". " + title, record2.project[id], (value) => {
      record2.project[id] = value;
    }, box, hint));
    let checkBox = el("div", void 0, box, "project-check"), checkStatus = el("div", void 0, checkBox);
    checkStatus.id = "project-check", checkStatus.setAttribute("role", "status"), button("Check which parts my fields name", () => {
      checkStatus.replaceChildren();
      let results = checkProject(record2.project), found = results.filter((result) => result.found).length;
      el("p", found + " of " + results.length + " named parts found. This checks only that each field names the part its prompt asks for; it cannot tell whether your design would work.", checkStatus, "recorded");
      let list = el("ul", void 0, checkStatus, "project-results");
      results.forEach((result) => {
        let title = projectFields.find(([id]) => id === result.field)[1], item = el("li", (result.found ? "✓ Found · " : "○ Not found yet · ") + title + ": " + result.requirement + " ", list);
        if (item.dataset.found = String(result.found), !result.found) {
          let unit = course.units.findIndex((entry) => entry.id === result.unit);
          link("Unit " + String(unit + 1).padStart(2, "0") + " teaches this", "?unit=" + result.unit, item);
        }
      });
    }, checkBox);
    let actions = el("div", void 0, box, "actions");
    button("Download my workflow", () => download("my-problem-solving-workflow.md", workflowMarkdown(record2)), actions, !0), button("Download executable search model", () => download("candidate-search.mjs", searchSource), actions), el("p", "Your workflow file holds your own design in these eight sections. Below them, under a heading of its own, it lists the answers and reasoning you committed in the units.", box, "note"), el("p", "The search model is a standalone ES module. Import runSearch to reproduce a configuration, inspect the candidate functions, and replace this task with your own contract. The search model is a worked implementation to study and is not your completed project. To run it you need Node.js. Save candidate-search.mjs, open a terminal in the same folder and enter:", box, "note"), el("pre", `node --input-type=module -e "import {runSearch} from './candidate-search.mjs'; console.log(JSON.stringify(runSearch({strategy:'diverse',verifier:'contract',budget:12}),null,2))"`, box), details("Review and test your design", [
      "Have a reviewer name one observation that would change your next action. If none can, refine the question before adding agents.",
      "Plant a fault your verifier should reject. Include a known-valid implementation and a missing-evidence case. Explain which faults the controls still cannot detect.",
      "Run the ordinary-work baseline and your proposed method under comparable total effort on a frozen roster. Keep failed and interrupted attempts. Decide how the result would change your design before seeing it.",
      "Explain what changes if no candidate passes, helpers disagree, or the budget runs out. Preserve the best checked artifact and state the unresolved claim. A persuasive instruction file is a design, not proof that it improves outcomes."
    ], box);
  }
  function networkResult(entry, parent) {
    let result = entry.result;
    if (el("p", "Original claim: " + entry.claim, parent, "recorded"), el("p", "Before checking: " + entry.input.claimStatus + ". Next check: " + (entry.input.next || "(not supplied)"), parent), el("p", "Your predicted degrees: " + entry.input.degrees + ". All reachable from node 0: " + entry.input.connected + ".", parent), el("pre", "Nodes: " + entry.input.nodes + `
Edges as submitted:
` + entry.input.edges, parent), el("p", "Outside help: " + (entry.assistance ? "reported" : "not reported") + ". " + (entry.afterFeedback ? "Written after course feedback was shown." : "First attempt, before course feedback."), parent, "note"), entry.input.claimStatus === "proved" && el("p", "Your precheck “proved” label requires an argument covering all sizes. This finite checker can test an instance or refute the claim; it cannot prove the universal claim.", parent), result.status === "invalid") {
      el("p", "Invalid input — " + result.error + " This is not a counterexample. Repair the input and submit a new attempt; this one stays recorded.", parent, "callout");
      return;
    }
    let views = el("div", void 0, parent, "network-views"), local = el("div", void 0, views);
    el("h4", "Local view: distinct peers", local);
    let table = el("table", void 0, local);
    el("caption", "Degree of each node in your submitted graph", table);
    let head = el("tr", void 0, el("thead", void 0, table));
    el("th", "Node", head).scope = "col", el("th", "Degree", head).scope = "col";
    let body = el("tbody", void 0, table);
    result.degrees.forEach((degree, node) => {
      let row = el("tr", void 0, body);
      el("th", String(node), row).scope = "row", el("td", String(degree), row);
    }), el("p", "Every degree is two: " + (result.localPass ? "yes" : "no") + ".", local);
    let global = el("div", void 0, views);
    el("h4", "Global view: reachable groups", global), el("p", "Start at the lowest unvisited node and follow every available edge. Repeat from the next unvisited node.", global);
    let groups = el("ol", void 0, global);
    result.components.forEach((group) => el("li", "{ " + group.join(", ") + " }", groups)), el("p", "All reachable from node 0: " + (result.connected ? "yes" : "no") + ".", global);
    let predicted = entry.input.degrees.trim().split(/[\s,]+/).map(Number), match = JSON.stringify(predicted) === JSON.stringify(result.degrees) && entry.input.connected === (result.connected ? "yes" : "no");
    el("p", match ? "Your degree and reachability predictions match this check." : "Compare your prediction above with the degree table and groups. Count distinct neighbors, then follow paths; the two operations answer different questions.", parent);
    let response = result.status === "counterexample" ? "Exact counterexample: every node has degree two, but there is more than one connected group. This one finite graph refutes the universal claim. The degree table discards which groups those peers belong to; reachability retains that information." : result.localPass ? "Checked on this input: this graph satisfies the premise and is connected. It neither refutes nor proves the claim for every graph. Try keeping every degree at two while creating more than one group; reordering one cycle does not change connectedness." : "Not a counterexample: at least one node lacks exactly two distinct peers, so the premise is false. A refutation must satisfy every premise and fail the conclusion. Repair the degrees and try again.";
    el("p", response, parent, "callout");
  }
  function discoveryPractice() {
    let box = el("section", void 0, main, "paper");
    box.id = "discovery-practice", el("h2", "Optional discovery practice: does the monitor prove a ring?", box), el("p", "A service monitor reports a healthy communication ring whenever every node has exactly two peers. Construct a small network that tests whether that local check establishes global connectivity. Plan for 5–7 minutes; actual time will vary. This practice does not count toward the unit check.", box), el("p", "A graph is a set of nodes and edges. Here it is simple (no self-links or duplicate edges) and undirected (0 1 and 1 0 are the same link). Degree counts distinct neighbors. Connected means every node can reach every other by following edges.", box), el("p", "Original claim: " + discoveryTask.claim, box, "callout");
    let worked = details("Worked procedure: the same graph in two representations", [], box);
    worked.open = !0, el("p", "With nodes 0–3 and edges 0 1, 1 2, 2 3, 3 0, node 0 has neighbors 1 and 3. Each other node also has two, so the degree list is 2, 2, 2, 2. To check connectivity, start at 0, visit its peers, then their unvisited peers: the reached set becomes {0, 1, 2, 3}. The graph is connected. A triangle and a five-node cycle pass too. These inspected examples do not prove a statement about every graph.", worked), el("h3", "Construct and predict before checking", box), el("p", "Use 3–8 nodes numbered from 0. Enter one edge per line as two numbers separated by a space. Every numbered node exists, including any with no edge. Try to satisfy the degree premise while failing connectivity. You can revise after feedback; the first and every later attempt stay separate.", box);
    let d = record2.discovery ?? freshDiscovery(), draft = d.draft, change = (field2, value) => {
      draft[field2] = value, record2.discovery = d;
    }, form = el("div", void 0, box, "form-grid");
    select("network-claim-status", "Before this check, the original claim is…", [["unresolved", "Unresolved"], ["proved", "Proved"], ["refuted", "Refuted"]], draft.claimStatus, (value) => change("claimStatus", value), form), field("network-next", "What next check could change that status? (optional)", draft.next, (value) => change("next", value), box), field("network-nodes", "Node count (3–8)", draft.nodes, (value) => change("nodes", value), form).classList.add("short-field"), field("network-edges", "Your edges, one pair per line (empty means no edges)", draft.edges, (value) => change("edges", value), box), field("network-degrees", "Predicted degrees in node order, for example 1, 2, 1", draft.degrees, (value) => change("degrees", value), box).classList.add("short-field"), select("network-connected", "Prediction: can node 0 reach every node?", [["", "Choose a prediction"], ["yes", "Yes"], ["no", "No"]], draft.connected, (value) => change("connected", value), box), assistance(box, "Shared help setting for the next submission: I used AI or other outside help. All help boxes on this page stay in sync and clear after recording.");
    let status = el("p", "", box, "status");
    if (status.setAttribute("role", "status"), button(d.attempts.length ? "Commit revision and check network" : "Commit first network and check", () => transact(() => commitNetwork(record2), status, "network-result"), box, !0), !d.attempts.length) return;
    let latest = el("section", void 0, box, "method-feedback");
    if (latest.id = "network-result", el("h3", "Recorded network attempt " + d.attempts.length, latest), networkResult(d.attempts.at(-1), latest), d.attempts.length > 1) {
      let history2 = details("Earlier network attempts (" + (d.attempts.length - 1) + ")", [], box);
      d.attempts.slice(0, -1).forEach((entry, index) => {
        el("h4", "Attempt " + (index + 1), history2), networkResult(entry, history2);
      });
    }
    if (!d.attempts.some((entry) => entry.result.status === "counterexample")) return;
    el("h3", "Hand back the useful negative result", box), el("p", "You can now reject this monitor as sufficient evidence for one ring. A failed universal claim is a useful result; you do not have to invent a replacement theorem. Keep the claim and witness, and propose a narrower statement only if useful.", box);
    let witness = d.attempts.findLastIndex((entry) => entry.result.status === "counterexample");
    el("p", "This handback will cite network attempt " + (witness + 1) + ", your most recent checked counterexample. Earlier handbacks keep the attempt they originally cited.", box, "note").id = "network-handback-witness", field("network-repair", "Optional repaired claim or next action", d.handoffDraft.repair, (value) => {
      d.handoffDraft.repair = value, record2.discovery = d;
    }, box);
    let scope = el("div", void 0, box);
    if (el("p", discoveryTask.scopePrompt, scope), select("network-scope", "Limit of the finite search", [["", "Choose the evidence boundary"], ...discoveryTask.scopeOptions], d.handoffDraft.scope, (value) => {
      d.handoffDraft.scope = value, record2.discovery = d;
    }, scope), select("network-novelty", "Prior-art status of this exercise", [["", "Choose the status"], ...discoveryTask.noveltyOptions], d.handoffDraft.novelty, (value) => {
      d.handoffDraft.novelty = value, record2.discovery = d;
    }, box), assistance(box, "Shared help setting for the next submission: I used AI or other outside help. All help boxes on this page stay in sync and clear after recording."), button("Record discovery handback", () => transact(() => commitDiscoveryHandoff(record2), status, "discovery-handback"), box, !0), !d.handoffs.length) return;
    let feedback2 = el("section", void 0, box, "method-feedback");
    feedback2.id = "discovery-handback", el("h3", "Recorded handback and evidence boundary", feedback2), d.handoffs.forEach((entry, index) => {
      el("p", "Handback " + (index + 1) + " · witness attempt " + (entry.witness + 1) + " · outside help " + (entry.assistance ? "reported" : "not reported") + ". " + (entry.afterExplanation ? "Written after the author explanation." : "Written before the author explanation."), feedback2, "note"), el("p", "Your repair / next action: " + (entry.input.repair || "(none proposed)"), feedback2), el("p", "Your finite-search answer: " + discoveryTaskFor(entry.revision).scopeOptions.find(([id]) => id === entry.input.scope)[1], feedback2), el("p", "Your prior-art answer: " + discoveryTaskFor(entry.revision).noveltyOptions.find(([id]) => id === entry.input.novelty)[1], feedback2), el("p", entry.input.scope === "finite" ? "Supported: exhausting 3–8 nodes would settle only that finite domain. This activity checks your submitted graphs; it did not enumerate that domain." : "Reconsider: a finite search says nothing by itself about larger graphs. This activity checked your submitted graphs; it did not enumerate all graphs with 3–8 nodes.", feedback2), el("p", entry.input.novelty === "known" ? "Supported: this is a known elementary graph fact. Constructing it yourself is useful practice, not a claim of novelty." : "Reconsider: new to your investigation does not mean new to mathematics. This is a known elementary graph fact; a genuine novelty claim needs its own bounded prior-art search.", feedback2);
    }), el("h4", "Author explanation, separate from your repair", feedback2), el("p", "One repaired statement adds connectedness: every finite connected simple graph with degree two at every node is a cycle. Follow edges without turning back; finiteness forces a cycle. Each vertex on that cycle already uses both incident edges, leaving no edge to a node outside it. Connectedness therefore places every node on that cycle. This argument addresses all finite sizes under those assumptions; the browser’s finite check does not supply the proof. It does not automatically validate the statement you wrote.", feedback2), el("p", "Export my work includes the frozen claim, all graphs, predictions, feedback status, assistance and handbacks. These are local practice records. They do not establish learning gains or that Boost improves discovery.", feedback2, "note");
  }
  function projectLink(sentence, parent) {
    let line = el("p", sentence + " ", parent, "project-link");
    link(course.project.label, course.project.href, line);
  }
  function introduction() {
    let intro = el("section", void 0, main, "method-intro");
    if (el("h1", course.title, intro), el("p", course.subtitle, intro, "lede"), el("p", course.intro, intro), el("p", "Across eight units, explain your decisions, run a candidate-search lab and design a workflow for your own problem.", intro), el("p", course.entry + " Browser activities need no setup, AI account or paid service. Optional downloaded JavaScript experiments require Node.js.", intro, "note"), el("p", course.notCovered, intro, "note"), el("p", course.required, intro, "note"), projectLink(course.project.opening, intro), link("Open additional practice", "foundations.html", intro), el("p", "Export my work downloads a JSON notebook containing your answers, revisions, notes and reported help. Your written work stays in this browser unless you export and share it. Keep it as a backup or share it with a reviewer you choose. In another browser, use Import notebook before writing new work. The main course, additional practice and build-planner project each have their own notebook and import button. The checker and comparison workshops have separate exports but do not import notebooks.", intro, "note"), untouched(record2) || checkOverview(intro), !saving || !untouched(record2)) return;
    let returning = el("div", void 0, intro, "returning");
    el("p", "Continuing from another browser? Import the notebook file you exported there.", returning), importNotebook(returning);
  }
  function render() {
    figureObserver.disconnect(), figureDrawers.clear(), main.replaceChildren();
    let unit = course.units[record2.unit];
    if (stale && main.append(staleNotice()), arrival && main.append(notice("arrival", arrival, "status")), document.querySelectorAll("[data-unit]").forEach((node) => {
      node.removeAttribute("aria-current"), Number(node.dataset.unit) === record2.unit && node.setAttribute("aria-current", "step");
    }), record2.unit === 0 && introduction(), el("p", "Methods / " + (record2.unit + 1) + " of " + course.units.length, main, "eyebrow"), el(record2.unit === 0 ? "h2" : "h1", unit.title), el("p", unit.problem, main, "lede"), el("p", unit.goal, main, "goal"), el("p", unit.buildsOn, main, "note"), unit.id === course.project.unit && projectLink(course.project.applies, main), unit.id === "search" && link("Jump to the search lab", "#search-lab"), unit.id === "algorithms" && link("Optional: test a discovery claim", "#discovery-practice"), unit.id === "workflow" && link("Jump to your workflow project", "#workflow-project"), unit.id === "verification") {
      let workshop = el("section", void 0, main, "paper");
      el("h2", "Build the checker yourself", workshop), el("p", "In the workshop, test an incomplete sorting checker, construct a counterexample (a wrong result it accepts), repair it in JavaScript, then write a new checker for invoice extraction.", workshop), link("Open the checker workshop", "checker.html", workshop), el("p", "Basic JavaScript required. The workshop keeps its own notebook; your existing unit answers stay here. Return afterward for the invoice decision below.", workshop, "note");
    }
    if (unit.id === "comparison") {
      let workshop = el("section", void 0, main, "paper");
      el("h2", "Compare candidates with one scorer", workshop), el("p", "Test a supplied scorer, a program that applies the same scoring rules to each candidate, with your own amount error and prediction. Then compare three invoice extractors against one required list of invoices. Commit your decisions, denominator and reasoning before feedback. Apply the method to parcel weights afterward.", workshop), link("Open the candidate comparison workshop", "comparison.html", workshop), el("p", "No coding required. This activity has its own notebook and export. Its comparison mechanics are adapted from Michael Habib’s public Boost guidance, linked under Sources and further study below.", workshop, "note");
    }
    skipRoute(unit);
    let plan = unitPlans[unit.id];
    plan.prequestion && checkItem(plan.prequestion, el("section", void 0, main, "unit-section prequestion")), plan.sections.forEach((section) => {
      plan.exampleBefore === section.id && workedExample(unit), renderSection(unit, section);
    }), plan.exampleBefore || workedExample(unit), unit.id === "search" && searchLab(), unit.id === "algorithms" && discoveryPractice(), unitCheck(unit), unit.id === "workflow" && (project(), (plan.afterProject ?? []).forEach((id) => checkItem(id, el("section", void 0, main, "unit-check after-project"))));
    let sources = details(unit.sources.length ? "Sources and further study" : "About this material", []), list = el("ul", void 0, sources, "sources-list");
    unit.sources.forEach((source) => {
      let item = el("li", void 0, list), node = link(source.title, source.url, item);
      node.target = "_blank", node.rel = "noreferrer", source.note && item.append(" · " + source.note);
    }), el("p", "Exercises and scenarios are original teaching material. Published research demonstrates its own systems and experiments; it does not establish that this course or your workflow improves agent performance.", sources, "note"), record2.unit + 1 < course.units.length && button("Continue: " + course.units[record2.unit + 1].title, () => navigate(record2.unit + 1), main, !0);
    let earlier2 = course.units.reduce((sum, item) => sum + earlierAttempts(record2, item).length, 0);
    document.querySelector("#progress").textContent = progressText() + (earlier2 ? " · " + earlier2 + " answers to earlier versions kept" : "");
  }
  function navigate(index) {
    record2.unit = index;
    let url = new URL(location.href);
    url.searchParams.set("unit", course.units[index].id), history.replaceState(null, "", url), save(), render(), main.focus({ preventScroll: !0 }), window.scrollTo(0, 0);
  }
  load();
  initializeWriter();
  var requestedUnit = new URL(location.href).searchParams.get("unit"), requestedIndex = course.units.findIndex((unit) => unit.id === requestedUnit);
  requestedIndex >= 0 && (record2.unit = requestedIndex);
  var nav = document.querySelector("nav");
  course.units.forEach((unit, i) => {
    let node = button(String(i + 1).padStart(2, "0") + "  " + unit.title, () => navigate(i), nav);
    node.dataset.unit = i;
  });
  document.querySelector("#export").addEventListener("click", exportNotebook);
  render();
})();
