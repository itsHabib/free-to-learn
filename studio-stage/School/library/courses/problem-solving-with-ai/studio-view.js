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
    let usable = (record2, build2) => buildId(build2) && record2?.build === build2 && valid(record2, build2);
    function earlierEntry([name, raw]) {
      if (!name.startsWith(prefix)) return null;
      let record2 = parse(raw);
      return usable(record2, name.slice(prefix.length)) ? record2 : null;
    }
    function moreWork(a, b) {
      let difference = work(b) - work(a);
      return difference || (a.build < b.build ? 1 : -1);
    }
    return {
      /** Read the page's saved notebook. Throws when it cannot be used; the caller leaves it untouched. */
      saved(raw, build2) {
        let record2 = parse(raw);
        if (!usable(record2, record2?.build)) throw Error("Saved notebook is not valid.");
        return carry(record2, build2);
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
    previous = null,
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
        if (storage2.getItem(key) !== previous) return stop("conflict");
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
      let result = tail.then(() => writable ? locks.request(key, { mode: "exclusive" }, () => check() ? (storage2.setItem(key, raw), previous = raw, !0) : !1) : !1).catch(() => stop("failed")).finally(() => {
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

  // studio-model.mjs
  var MODEL_REVISION = "atlas-studio-v1";
  var sourceRevision = "manifest-r7", plannerRevision = "planner-r3";
  function freeze(value) {
    return Object.values(value).filter((item) => item && typeof item == "object").forEach(freeze), Object.freeze(value);
  }
  var manifests = freeze([
    { id: "config", name: "Shared config", duration: 2, imports: [], generatedFrom: [] },
    { id: "core", name: "Core library", duration: 6, imports: ["config"], generatedFrom: [] },
    { id: "api", name: "API", duration: 12, imports: ["core"], generatedFrom: [] },
    { id: "web", name: "Web app", duration: 18, imports: ["api"], generatedFrom: [] },
    { id: "worker", name: "Worker", duration: 14, imports: ["core"], generatedFrom: [] },
    { id: "schema", name: "Schema", duration: 3, imports: [], generatedFrom: [] },
    { id: "client", name: "Generated client", duration: 8, imports: [], generatedFrom: ["schema"] },
    { id: "docs", name: "Docs", duration: 5, imports: [], generatedFrom: [] }
  ]), nodes = manifests.map(({ id, name, duration }) => ({ id, name, duration })), importEdges = manifests.flatMap((item) => item.imports.map((from) => ({ from, to: item.id, kind: "import" }))), generatedEdges = manifests.flatMap((item) => item.generatedFrom.map((from) => ({ from, to: item.id, kind: "generated" }))), graph = freeze({
    name: "Source manifest graph",
    revision: sourceRevision,
    sourceRevision,
    nodes: structuredClone(nodes),
    edges: [...importEdges, ...generatedEdges]
  }), loadedGraph = freeze({
    name: "Loaded planner graph",
    revision: "graph-r7-current",
    sourceRevision,
    parserRevision: "parser-r2",
    nodes: structuredClone(nodes),
    edges: structuredClone(importEdges)
  }), studioContract = freeze({
    title: "Atlas build planner",
    decision: "Replace the full build only if no affected job is missed and the declared comparison uses at least 40% fewer total serial job-seconds across the six-case pack, with each case counted once.",
    correctness: "Run every changed job and every direct or transitive consumer, including generated-input dependencies. Extra jobs are safe but consume work.",
    measurement: "Add the set duration of every selected job once. This is a serial work model, not measured wall time or a parallel build schedule.",
    maxWorkRatio: 0.6,
    sourceRevision,
    plannerRevision
  });
  function idsInOrder(ids) {
    return nodes.filter((node) => ids.has(node.id)).map((node) => node.id);
  }
  function validateIds(ids) {
    if (!Array.isArray(ids) || ids.some((id) => !nodes.some((node) => node.id === id))) throw new Error("Use known Atlas job IDs.");
    return idsInOrder(new Set(ids));
  }
  function jobSeconds(ids) {
    return nodes.filter((node) => ids.includes(node.id)).reduce((sum, node) => sum + node.duration, 0);
  }
  function closure(edges, changedIds) {
    let affected = new Set(changedIds), queue = [...changedIds];
    for (let index = 0; index < queue.length; index++)
      edges.filter((edge) => edge.from === queue[index]).map((edge) => edge.to).forEach((id) => {
        affected.has(id) || (affected.add(id), queue.push(id));
      });
    return idsInOrder(affected);
  }
  function directConsumers(changedIds) {
    let selected = new Set(changedIds);
    return loadedGraph.edges.filter((edge) => changedIds.includes(edge.from)).forEach((edge) => selected.add(edge.to)), idsInOrder(selected);
  }
  function runPlanner(policy, changedIds) {
    if (!["candidate", "closure", "all"].includes(policy)) throw new Error("Choose candidate, closure, or all.");
    let changed = validateIds(changedIds), selectedIds = nodes.map((node) => node.id);
    policy === "candidate" && (selectedIds = directConsumers(changed)), policy === "closure" && (selectedIds = closure(graph.edges, changed));
    let policyRevision = { candidate: plannerRevision, closure: "planner-r4", all: "full-build-r1" }[policy];
    return {
      modelRevision: MODEL_REVISION,
      policy,
      plannerRevision: policyRevision,
      revision: policy === "candidate" ? loadedGraph.revision : sourceRevision,
      inputRevision: sourceRevision,
      changedIds: changed,
      selectedIds,
      jobSeconds: jobSeconds(selectedIds),
      measurement: studioContract.measurement
    };
  }
  function independentOracle(changedIds) {
    let changed = new Set(validateIds(changedIds));
    function dependsOnChange(id, visited) {
      if (changed.has(id)) return !0;
      if (visited.has(id)) return !1;
      let nextVisited = new Set(visited).add(id), manifest = manifests.find((item) => item.id === id);
      return [...manifest.imports, ...manifest.generatedFrom].some((dependency) => dependsOnChange(dependency, nextVisited));
    }
    let expectedIds = manifests.filter((item) => dependsOnChange(item.id, /* @__PURE__ */ new Set())).map((item) => item.id);
    return { revision: sourceRevision, method: "raw manifest ancestry", changedIds: [...changed], expectedIds, jobSeconds: jobSeconds(expectedIds) };
  }
  function checkSelection(changedIds, selectedIds) {
    let selected = validateIds(selectedIds), oracle = independentOracle(changedIds), missedIds = oracle.expectedIds.filter((id) => !selected.includes(id)), extraIds = selected.filter((id) => !oracle.expectedIds.includes(id));
    return { ...oracle, selectedIds: selected, missedIds, extraIds, correct: missedIds.length === 0, selectedJobSeconds: jobSeconds(selected) };
  }
  function sharedGraphReference(changedIds) {
    return closure(loadedGraph.edges, validateIds(changedIds));
  }
  var showIds = (ids) => ids.length ? ids.join(", ") : "(none)", row = (label, value) => ({ label, value: String(value) }), sourceLimits = "These synthetic source manifests are authoritative within this model. The independent derivation bypasses the shared parser, but cannot establish that a real repository’s declarations are complete.", experiments = freeze([
    { id: "leaf-smoke", title: "Change the web job", cost: 1, question: "Run a web-only change against the candidate and the reference checker." },
    { id: "repeat-smoke", title: "Repeat the web-job check", cost: 2, question: "Repeat the web-only change 100 times and compare the job lists." },
    { id: "chain-probe", title: "Change the core job", cost: 2, question: "Change core, then compare selected jobs with the reference checker." },
    { id: "generated-probe", title: "Change the schema job", cost: 2, question: "Change schema, then compare selected jobs with the reference checker and read the client job’s declaration." },
    { id: "independent-oracle", title: "Derive jobs from the manifest", cost: 2, question: "Work out the expected jobs from the source manifest, without the planner’s parser, for four different inputs." },
    { id: "helper-receipt", title: "Inspect the helper receipt", cost: 1, question: "Read the helper’s inputs, revision identities and verification results." },
    { id: "matched-comparison", title: "Match the investigation effort", cost: 3, question: "Compare three investigation conditions, their outcomes and total effort." }
  ]);
  function plannerProbe(changedIds) {
    let planner = runPlanner("candidate", changedIds), referenceIds = sharedGraphReference(changedIds);
    return { planner, reference: { revision: loadedGraph.revision, selectedIds: referenceIds }, agreement: JSON.stringify(planner.selectedIds) === JSON.stringify(referenceIds) };
  }
  function probeObservation(title, summary, probe, finding, limits) {
    return { title, summary, rows: [row("Changed jobs", showIds(probe.planner.changedIds)), row("Candidate selects", showIds(probe.planner.selectedIds)), row("Shared-graph reference selects", showIds(probe.reference.selectedIds)), row("Shared input", loadedGraph.revision), row("Serial job-seconds", probe.planner.jobSeconds)], finding, limits };
  }
  function leafExperiment(repeat) {
    let repeats = repeat ? 100 : 1, selectedIdsByRun = Array.from({ length: repeats }, () => runPlanner("candidate", ["web"]).selectedIds), raw = { kind: "computed planner run", repeats, selectedIdsByRun, probe: plannerProbe(["web"]) };
    return { raw, observation: probeObservation(
      repeat ? "One hundred identical leaf checks" : "A green leaf check",
      repeat ? "Every repetition returns the same job list." : "The candidate and reference both select web.",
      raw.probe,
      "This checks a leaf with no downstream consumers. It cannot distinguish a one-hop planner from transitive traversal.",
      "The model is deterministic. One hundred repetitions are not one hundred independent task cases, and do not establish production reliability."
    ) };
  }
  function chainExperiment() {
    let raw = { kind: "computed planner run", probe: plannerProbe(["core"]) };
    return { raw, observation: probeObservation(
      "The chain exposes an omitted consumer",
      "The shared graph already contains core → api → web, but the candidate stops after the first hop.",
      raw.probe,
      "Web is affected but omitted. This observation is enough to hold the candidate; it does not establish that fixing traversal fixes every input path.",
      sourceLimits
    ) };
  }
  function generatedExperiment() {
    let raw = { kind: "computed planner run", probe: plannerProbe(["schema"]), manifest: structuredClone(manifests.find((item) => item.id === "client")) };
    return { raw, observation: { ...probeObservation(
      "Agreement can share a missing edge",
      "Both tools select schema alone. The current client manifest declares generatedFrom: [schema].",
      raw.probe,
      "The candidate and reference share an imports-only graph. Their agreement does not verify the generated-input requirement.",
      sourceLimits
    ), graph: structuredClone(loadedGraph) } };
  }
  function oracleExperiment() {
    let checks = [["core"], ["schema"], [], ["docs"]].map((changedIds) => ({ ...plannerProbe(changedIds), oracle: independentOracle(changedIds) }));
    return { raw: { kind: "computed independent derivation", sourceRevision, parserRevision: loadedGraph.parserRevision, manifests: structuredClone(manifests), checks }, observation: {
      title: "Check against the producer records",
      summary: "The raw-manifest derivation finds both the transitive consumer and the generated-input consumer.",
      rows: checks.map((check) => row(`Change ${showIds(check.planner.changedIds)}`, `candidate: ${showIds(check.planner.selectedIds)}; raw manifest: ${showIds(check.oracle.expectedIds)}`)),
      graph: structuredClone(graph),
      finding: "There are two defects: one-hop selection omits web after core changes; the shared parser omits client after schema changes. Traversal alone cannot repair a missing input edge.",
      limits: sourceLimits
    } };
  }
  function helperExperiment() {
    let receipt2 = { kind: "authored helper receipt", plannerRevision: "planner-r2", sourceRevision: "manifest-r6", checkedChanges: ["web", "docs"], reportedVerdict: "pass", claimedConclusion: "Ready to replace the full build." };
    return { raw: { receipt: receipt2, current: { plannerRevision, sourceRevision }, revisionMatches: !1 }, observation: {
      title: "A receipt for a different subject",
      summary: "The helper checked the earlier planner and manifest on two leaf changes.",
      rows: [row("Helper planner", receipt2.plannerRevision), row("Current planner", plannerRevision), row("Helper input", receipt2.sourceRevision), row("Current input", sourceRevision), row("Checked changes", receipt2.checkedChanges.join(", "))],
      finding: "Keep this as historical evidence. Ask for a pinned reproducer on the current input and a dependency mutation before using the conclusion.",
      limits: "This receipt was written for this project, not returned by a live helper run. A fresh revision alone would still leave the leaf-only coverage gap."
    } };
  }
  function effortExperiment() {
    let taskIds = ["A", "B", "C", "D", "E", "F"], conditions = [
      { id: "ordinary", label: "Ordinary investigation", effortUnits: 12, outcomes: [!0, !0, !1, !0, !1, !0] },
      { id: "guidance-extra", label: "New guidance + extra helpers", effortUnits: 24, outcomes: [!0, !0, !0, !0, !0, !0] },
      { id: "ordinary-extra", label: "Ordinary investigation + equal extra effort", effortUnits: 24, outcomes: [!0, !0, !0, !0, !0, !0] }
    ];
    return { raw: { kind: "authored comparison, not live agent runs", taskIds, conditions }, observation: {
      title: "The larger budget explains an alternative",
      summary: "The new-guidance condition improves on the small ordinary run, then ties ordinary work at the same effort.",
      rows: conditions.map((condition) => row(condition.label, `${condition.outcomes.filter(Boolean).length} / ${taskIds.length}; ${condition.effortUnits} effort units`)),
      finding: "No gain from the guidance is demonstrated at equal effort. A larger budget can still be useful; this comparison does not attribute its benefit to the wording.",
      limits: "Six tasks written for this project are not empirical evidence about agents, workflows or statistical reliability. These tasks are now development material."
    } };
  }
  function runExperiment(id) {
    let experiment = experiments.find((item) => item.id === id);
    if (!experiment) throw new Error("Unknown investigation experiment.");
    let runners = {
      "leaf-smoke": () => leafExperiment(!1),
      "repeat-smoke": () => leafExperiment(!0),
      "chain-probe": chainExperiment,
      "generated-probe": generatedExperiment,
      "independent-oracle": oracleExperiment,
      "helper-receipt": helperExperiment,
      "matched-comparison": effortExperiment
    };
    return { id, cost: experiment.cost, revision: MODEL_REVISION, ...runners[id]() };
  }
  var comparisonCases = freeze([
    { id: "leaf", phase: "development", changedIds: ["web"] },
    { id: "chain", phase: "development", changedIds: ["core"] },
    { id: "generated", phase: "development", changedIds: ["schema"] },
    { id: "unrelated", phase: "development", changedIds: ["docs"] },
    { id: "no-change", phase: "additional", changedIds: [] },
    { id: "combined", phase: "additional", changedIds: ["api", "schema"] }
  ]), comparisonWorkload = freeze(comparisonCases.map(({ id, changedIds }) => ({ id, changedIds: [...changedIds] })));
  function compareRepair(policy) {
    let rows = comparisonCases.map((item) => {
      let baseline = runPlanner("all", item.changedIds), candidate = runPlanner(policy, item.changedIds);
      return { ...structuredClone(item), baseline, candidate, ...checkSelection(item.changedIds, candidate.selectedIds) };
    }), baselineJobSeconds = rows.reduce((sum, item) => sum + item.baseline.jobSeconds, 0), candidateJobSeconds = rows.reduce((sum, item) => sum + item.candidate.jobSeconds, 0), missedIds = [...new Set(rows.flatMap((item) => item.missedIds))], correct = missedIds.length === 0, withinWorkLimit = candidateJobSeconds <= baselineJobSeconds * studioContract.maxWorkRatio, reasons = [];
    return correct || reasons.push("At least one affected job is omitted. Extra savings cannot offset an observed correctness failure."), withinWorkLimit || reasons.push("The selected policy does not meet the frozen 40% reduction in serial job work."), correct && withinWorkLimit && reasons.push("No required job is omitted on these six paired cases, and serial job work meets the frozen limit."), {
      revision: MODEL_REVISION,
      sourceRevision,
      policy,
      rows,
      baselineJobSeconds,
      candidateJobSeconds,
      savingsRatio: 1 - candidateJobSeconds / baselineJobSeconds,
      missedIds,
      correct,
      withinWorkLimit,
      recommendation: correct && withinWorkLimit ? "adopt-bounded" : "hold",
      reasons,
      controls: { sameInputs: !0, sameDurations: !0, sameOracle: !0, cases: rows.length },
      measurement: studioContract.measurement,
      limits: "Adoption is supported only for these six synthetic cases. These predetermined cases become development data after inspection; your probes may already have used the same inputs. The repair combines complete input parsing with transitive traversal; this comparison does not isolate either change or prove general correctness."
    };
  }
  var emptyAudit = freeze({
    id: "empty-audit",
    title: "A clean report from an empty audit",
    prompt: "A document-audit tool reports zero duplicate invoice IDs and zero errors. The producer receipt says twelve documents were exported; the audit receipt says zero documents were loaded. Can this report support publishing a clean audit?",
    contract: "Every exported document must be loaded before a no-duplicates conclusion can cover the export. The check must detect a known duplicate when one is present.",
    rows: [row("Producer revision", "export-r4"), row("Exported documents", 12), row("Audit input", "documents-r4.json"), row("Loaded documents", 0), row("Duplicates reported", 0), row("Errors reported", 0)],
    options: [
      { id: "accept-empty", label: "Publish the clean report: the audit finished with zero errors and zero duplicates." },
      { id: "repeat", label: "Hold publication and rerun the same audit one hundred times to see whether the result is stable." },
      { id: "trace-input", label: "Hold publication, follow the twelve documents into the loader and plant a duplicate there." },
      { id: "declare-duplicates", label: "Report that the export contains duplicates, since twelve documents are missing from the audit." }
    ]
  }), emptyAuditFeedback = {
    "accept-empty": "Zero checked documents cannot establish the property of twelve exported documents. A successful wrapper is not evidence that required inputs were consumed.",
    repeat: "Repeating an unchanged empty input may reproduce the clean result while leaving the coverage gap intact. Inspect where the twelve documents disappeared.",
    "trace-input": "Holding publication follows from the missing coverage. Trace the producer record into the actual loader and send a known duplicate through the same path. This can distinguish missing input from a checker that cannot detect duplicates.",
    "declare-duplicates": "The receipts establish missing coverage, not an observed duplicate. Hold the clean claim while preserving that distinction."
  }, transferScenario = freeze({
    id: "stale-receipt",
    title: "A green report for a different commit",
    prompt: "A dependency bot says its upgrade of a date library is safe to merge: all 48 tests passed. Read its receipt and the branch state below. Can this report support merging the branch?",
    // Neutral on purpose: the rule linking a receipt to what it ran on is what the learner applies.
    contract: "Merging the branch merges the commit at its head.",
    rows: [row("Branch head", "c7e9"), row("Date library pinned at the head", "3.2.0"), row("Receipt commit", "a1f3"), row("Date library pinned at the receipt commit", "3.1.0"), row("Tests run", 48), row("Tests passed", 48)],
    options: [
      { id: "merge", label: "Merge the branch: the receipt shows all 48 tests ran and none of them failed." },
      { id: "rerun-receipt", label: "Hold the merge and rerun the 48 tests on a1f3 to confirm that its result is stable." },
      { id: "test-head", label: "Hold the merge, run the 48 tests on c7e9 with its lockfile and compare receipts." },
      { id: "revert", label: "Reject the upgrade: the receipt ran on a1f3, not c7e9, so the new library breaks the build." }
    ]
  }), staleReceiptFeedback = {
    merge: "The receipt ran on a1f3 with version 3.1.0. The branch head is c7e9 with 3.2.0, so a clean run of other code cannot support merging this one.",
    "rerun-receipt": "Rerunning a1f3 can show that its result is stable, but a1f3 is not what would be merged. The head, with its own lockfile, is still untested.",
    "test-head": "Holding the merge follows from the identity mismatch. A run on c7e9 with its lockfile tests the subject of the decision, and comparing receipts shows whether the version change matters.",
    revert: "A receipt for another commit establishes that the head is untested, not that it is broken. Hold the merge and test the head before judging the library."
  }, retiredTransferScenarios = freeze({ "empty-audit": emptyAudit }), transferFeedback = { "stale-receipt": staleReceiptFeedback, "empty-audit": emptyAuditFeedback }, supportedTransfer = { "stale-receipt": "test-head", "empty-audit": "trace-input" };
  function reviewTransfer(choiceId, scenarioId = transferScenario.id) {
    let scenario = scenarioId === transferScenario.id ? transferScenario : retiredTransferScenarios[scenarioId];
    if (!scenario || !scenario.options.some((option) => option.id === choiceId)) throw new Error("Unknown transfer choice.");
    let limits = scenarioId === "empty-audit" ? "This checks the supplied next-action choice only. Your explanation and your ability to design a real reproducer need review; neither the duplicate count nor the root cause is established." : "This checks the supplied next-action choice only. Your explanation and your ability to design a real check need review; whether the version change matters is not established.";
    return { choiceId, supported: choiceId === supportedTransfer[scenarioId], feedback: transferFeedback[scenarioId][choiceId], limits };
  }

  // studio-state.mjs
  var notebookKey = "ivy:boost-studio:notebook", noteKeys = ["decision", "hypotheses", "stopping", "prediction", "interpretation", "probePrediction", "repairPrediction", "decisionReason", "transferReason", "ownDecision", "ownExperiment", "ownPredictions", "ownStop"], recordKeys = ["version", "course", "build", "step", "assistance", "notes", "draft", "experiments", "probes", "repairs", "decisions", "transfer"], repairPolicies = ["candidate", "closure", "all"], decisionChoices = ["hold", "advance", "inconclusive"], experimentById = new Map(experiments.map((experiment) => [experiment.id, experiment])), transferChoices = transferScenario.options.map((option) => option.id), retiredChoices = Object.values(retiredTransferScenarios).flatMap((scenario) => scenario.options.map((option) => option.id)), transferScenarioOf = (item) => item.scenario ?? "empty-audit", currentTransfer = (record2) => record2.transfer.filter((item) => transferScenarioOf(item) === transferScenario.id), earlierTransfer = (record2) => record2.transfer.filter((item) => transferScenarioOf(item) !== transferScenario.id), jobIds = graph.nodes.map((node) => node.id), maxHistory = 20, boundedText = (value) => typeof value == "string" && value.length <= 4e3, committedText = (value) => boundedText(value) && value.trim().length >= 20, validBuild = (value) => typeof value == "string" && value.trim().length > 0 && value.length <= 128;
  function shape(value, keys) {
    if (!value || typeof value != "object" || Object.getPrototypeOf(value) !== Object.prototype) return !1;
    let ownKeys = Reflect.ownKeys(value);
    return ownKeys.length !== keys.length || !ownKeys.every((key) => keys.includes(key)) ? !1 : keys.every((key) => {
      let descriptor = Object.getOwnPropertyDescriptor(value, key);
      return descriptor?.enumerable === !0 && Object.hasOwn(descriptor, "value");
    });
  }
  function list(value, limit, validate2) {
    return !Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || value.length > limit || Reflect.ownKeys(value).length !== value.length + 1 ? !1 : Array.from({ length: value.length }, (_, index) => {
      let descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      return descriptor?.enumerable === !0 && Object.hasOwn(descriptor, "value") && validate2(descriptor.value, index);
    }).every(Boolean);
  }
  function notes(value) {
    return shape(value, noteKeys) && noteKeys.every((key) => boundedText(value[key]));
  }
  function entry(value, key, textKey, choices, withEvidence = !1) {
    let keys = [key, textKey, "assistance", "notes"];
    return withEvidence && keys.push("experimentIds", "repairCount", "probeCount"), shape(value, keys) && choices.includes(value[key]) && committedText(value[textKey]) && typeof value.assistance == "boolean" && notes(value.notes);
  }
  var transferKeys = ["choice", "reason", "assistance", "notes", "experimentIds", "repairCount", "probeCount"];
  function transferEntry(item) {
    if (shape(item, transferKeys))
      return entry(item, "choice", "reason", retiredTransferScenarios["empty-audit"].options.map((option) => option.id), !0);
    if (!shape(item, [...transferKeys, "scenario"])) return !1;
    let { scenario, ...rest } = item;
    return scenario === transferScenario.id && entry(rest, "choice", "reason", transferChoices, !0);
  }
  function availableBefore(value, available) {
    return value.experimentIds.length <= available.experimentIds.length && value.repairCount <= available.repairCount && value.probeCount <= available.probeCount;
  }
  function evidence(value, record2, previous) {
    return !list(value.experimentIds, record2.experiments.length, (id, index) => id === record2.experiments[index].id) || !Number.isSafeInteger(value.repairCount) || value.repairCount < 0 || value.repairCount > record2.repairs.length || !Number.isSafeInteger(value.probeCount) || value.probeCount < 0 || value.probeCount > record2.probes.length || previous && !availableBefore(previous, value) ? !1 : record2.repairs.slice(0, value.repairCount).every((repair2) => availableBefore(repair2, value)) && record2.probes.slice(0, value.probeCount).every((probe) => availableBefore(probe, value));
  }
  function knownJobs(value) {
    return list(value, jobIds.length, (id) => jobIds.includes(id)) && new Set(value).size === value.length;
  }
  function probeEntry(item) {
    return shape(item, ["changedIds", "expectedIds", "prediction", "assistance", "notes", "experimentIds", "repairCount", "probeCount"]) && knownJobs(item.changedIds) && knownJobs(item.expectedIds) && committedText(item.prediction) && typeof item.assistance == "boolean" && notes(item.notes);
  }
  function history(record2, key) {
    return record2[key].every((item, index) => !evidence(item, record2, record2[key][index - 1]) || key === "repairs" && item.repairCount !== index || key === "probes" && item.probeCount !== index ? !1 : key === "transfer" || item.experimentIds.length > 0);
  }
  function spend(value) {
    return value.experiments.reduce((total, experiment) => total + experimentById.get(experiment.id).cost, 0);
  }
  function draft(value) {
    return shape(value, ["experimentId", "repairPolicy", "decisionChoice", "transferChoice", "probeChangedIds", "probeExpectedIds"]) && experimentById.has(value.experimentId) && ["", ...repairPolicies].includes(value.repairPolicy) && ["", ...decisionChoices].includes(value.decisionChoice) && ["", ...transferChoices, ...retiredChoices].includes(value.transferChoice) && knownJobs(value.probeChangedIds) && knownJobs(value.probeExpectedIds);
  }
  function recordShape(value) {
    return shape(value, recordKeys) ? !0 : shape(value, [...recordKeys, "carriedFrom"]) && validBuild(value.carriedFrom);
  }
  function validate(value, build2) {
    return !validBuild(build2) || !recordShape(value) || value.version !== 1 || value.course !== "boost-studio" || value.build !== build2 || !Number.isSafeInteger(value.step) || value.step < 0 || value.step > 5 || typeof value.assistance != "boolean" || !notes(value.notes) || !draft(value.draft) || !list(value.experiments, experiments.length, (item) => entry(item, "id", "prediction", [...experimentById.keys()])) || new Set(value.experiments.map((item) => item.id)).size !== value.experiments.length || spend(value) > 10 || !list(value.probes, maxHistory, probeEntry) || !list(value.repairs, maxHistory, (item) => entry(item, "policy", "prediction", repairPolicies, !0)) || !list(value.decisions, maxHistory, (item) => entry(item, "choice", "reason", decisionChoices, !0)) || !list(value.transfer, 2 * maxHistory, transferEntry) || currentTransfer(value).length > maxHistory ? !1 : ["probes", "repairs", "decisions", "transfer"].every((key) => history(value, key));
  }
  function validStudio(record2, build2) {
    try {
      return validate(record2, build2);
    } catch {
      return !1;
    }
  }
  var histories = ["experiments", "probes", "repairs", "decisions", "transfer"], recordedWork = (record2) => histories.reduce((sum, key) => sum + record2[key].length, 0) + Object.values(record2.notes).filter((value) => value.trim()).length, notebooks = carriedNotebooks({ prefix: "ivy:boost-studio:", valid: validStudio, work: recordedWork }), savedStudio = notebooks.saved, legacyStudio = notebooks.earlier, untouchedStudio = (record2) => recordedWork(record2) === 0 && !record2.assistance && !record2.draft.repairPolicy && !record2.draft.decisionChoice && !record2.draft.transferChoice && !record2.draft.probeChangedIds.length && !record2.draft.probeExpectedIds.length;
  function importStudio(current, raw, build2) {
    if (requireRecord(current), !untouchedStudio(current)) throw Error("This browser already holds work. Import into an empty notebook.");
    try {
      return savedStudio(raw, build2).record;
    } catch {
      throw Error("That file is not a notebook exported from this project. Nothing was changed.");
    }
  }
  function freshStudio(build2) {
    if (!validBuild(build2)) throw new Error("A nonempty build identifier of at most 128 characters is required.");
    return {
      version: 1,
      course: "boost-studio",
      build: build2,
      step: 0,
      assistance: !1,
      notes: Object.fromEntries(noteKeys.map((key) => [key, ""])),
      draft: { experimentId: experiments[0].id, repairPolicy: "", decisionChoice: "", transferChoice: "", probeChangedIds: [], probeExpectedIds: [] },
      experiments: [],
      probes: [],
      repairs: [],
      decisions: [],
      transfer: []
    };
  }
  function requireRecord(record2) {
    if (!validStudio(record2, Object.getOwnPropertyDescriptor(record2 ?? {}, "build")?.value)) throw new Error("The studio notebook is invalid; preserve it before starting a new notebook.");
  }
  function requireText(value, label) {
    if (!committedText(value)) throw new Error(`${label} must contain at least 20 nonblank characters and at most 4000 characters.`);
  }
  function append(record2, history3, values) {
    let next2 = structuredClone(record2), available = history3 === "experiments" ? {} : {
      experimentIds: record2.experiments.map((item) => item.id),
      repairCount: record2.repairs.length,
      probeCount: record2.probes.length
    };
    return next2[history3].push({ ...values, assistance: record2.assistance, notes: { ...record2.notes }, ...available }), next2;
  }
  function requireSpace(record2, history3) {
    if (record2[history3].length >= maxHistory) throw new Error(`This notebook has reached its ${maxHistory}-entry ${history3} history limit; export it before starting a new notebook.`);
  }
  function experimentSpend(record2) {
    return requireRecord(record2), spend(record2);
  }
  function commitExperiment(record2, id, prediction) {
    requireRecord(record2);
    let experiment = experimentById.get(id);
    if (!experiment) throw new Error("Choose a known experiment.");
    if (record2.experiments.some((item) => item.id === id)) throw new Error("This experiment has already been committed; its first prediction is preserved.");
    if (spend(record2) + experiment.cost > 10) throw new Error(`This experiment exceeds the ${10}-unit allowance.`);
    requireText(prediction, "The prediction");
    let next2 = append(record2, "experiments", { id, prediction });
    return next2.notes.prediction = "", next2;
  }
  function commitRepair(record2, policy, prediction) {
    if (requireRecord(record2), !record2.experiments.length) throw new Error("Commit an experiment before comparing a repair.");
    if (!repairPolicies.includes(policy)) throw new Error("Choose a known repair policy.");
    requireSpace(record2, "repairs"), requireText(prediction, "The repair prediction");
    let next2 = append(record2, "repairs", { policy, prediction });
    return next2.notes.repairPrediction = "", next2;
  }
  function commitProbe(record2, changedIds, expectedIds, prediction) {
    if (requireRecord(record2), !record2.experiments.length) throw new Error("Commit an experiment before running a development probe.");
    if (!knownJobs(changedIds) || !knownJobs(expectedIds)) throw new Error("Probe inputs and expected jobs must contain only unique, known Atlas job IDs.");
    requireSpace(record2, "probes"), requireText(prediction, "The probe prediction");
    let next2 = append(record2, "probes", { changedIds: [...changedIds], expectedIds: [...expectedIds], prediction });
    return next2.notes.probePrediction = "", next2;
  }
  function commitDecision(record2, choice, reason) {
    if (requireRecord(record2), !record2.experiments.length) throw new Error("Commit an experiment before recording a decision.");
    if (!decisionChoices.includes(choice)) throw new Error("Choose hold, advance, or inconclusive.");
    return requireSpace(record2, "decisions"), requireText(reason, "The decision reason"), append(record2, "decisions", { choice, reason });
  }
  function commitTransfer(record2, choice, reason) {
    if (requireRecord(record2), !transferChoices.includes(choice)) throw new Error("Choose a known transfer action.");
    if (currentTransfer(record2).length >= maxHistory) throw new Error(`This notebook has reached its ${maxHistory}-entry transfer history limit; export it before starting a new notebook.`);
    return requireText(reason, "The transfer reason"), append(record2, "transfer", { choice, reason, scenario: transferScenario.id });
  }

  // studio-project.mjs
  var modelSource = `// Original deterministic teaching model. Durations and effort are authored units,
// not measurements of a build system, a model provider, or a learner.
export const MODEL_REVISION = 'atlas-studio-v1';
export const EXPERIMENT_BUDGET = 10;
const sourceRevision = 'manifest-r7';
const plannerRevision = 'planner-r3';

function freeze(value) {
  Object.values(value).filter(item => item && typeof item === 'object').forEach(freeze);
  return Object.freeze(value);
}

// Each node is one build job. A dependency changing requires that job and every
// downstream consumer to run, including consumers of generated inputs.
const manifests = freeze([
  { id: 'config', name: 'Shared config', duration: 2, imports: [], generatedFrom: [] },
  { id: 'core', name: 'Core library', duration: 6, imports: ['config'], generatedFrom: [] },
  { id: 'api', name: 'API', duration: 12, imports: ['core'], generatedFrom: [] },
  { id: 'web', name: 'Web app', duration: 18, imports: ['api'], generatedFrom: [] },
  { id: 'worker', name: 'Worker', duration: 14, imports: ['core'], generatedFrom: [] },
  { id: 'schema', name: 'Schema', duration: 3, imports: [], generatedFrom: [] },
  { id: 'client', name: 'Generated client', duration: 8, imports: [], generatedFrom: ['schema'] },
  { id: 'docs', name: 'Docs', duration: 5, imports: [], generatedFrom: [] },
]);
const nodes = manifests.map(({ id, name, duration }) => ({ id, name, duration }));
const importEdges = manifests.flatMap(item => item.imports.map(from => ({ from, to: item.id, kind: 'import' })));
const generatedEdges = manifests.flatMap(item => item.generatedFrom.map(from => ({ from, to: item.id, kind: 'generated' })));

export const graph = freeze({
  name: 'Source manifest graph', revision: sourceRevision, sourceRevision,
  nodes: structuredClone(nodes), edges: [...importEdges, ...generatedEdges],
});
export const loadedGraph = freeze({
  name: 'Loaded planner graph', revision: 'graph-r7-current', sourceRevision,
  parserRevision: 'parser-r2', nodes: structuredClone(nodes), edges: structuredClone(importEdges),
});

export const studioContract = freeze({
  title: 'Atlas build planner',
  decision: 'Replace the full build only if no affected job is missed and the declared comparison uses at least 40% fewer total serial job-seconds across the six-case pack, with each case counted once.',
  correctness: 'Run every changed job and every direct or transitive consumer, including generated-input dependencies. Extra jobs are safe but consume work.',
  measurement: 'Add the set duration of every selected job once. This is a serial work model, not measured wall time or a parallel build schedule.',
  maxWorkRatio: 0.6,
  sourceRevision,
  plannerRevision,
});

function idsInOrder(ids) { return nodes.filter(node => ids.has(node.id)).map(node => node.id); }
function validateIds(ids) {
  if (!Array.isArray(ids) || ids.some(id => !nodes.some(node => node.id === id))) throw new Error('Use known Atlas job IDs.');
  return idsInOrder(new Set(ids));
}
function jobSeconds(ids) { return nodes.filter(node => ids.includes(node.id)).reduce((sum, node) => sum + node.duration, 0); }
function closure(edges, changedIds) {
  const affected = new Set(changedIds);
  const queue = [...changedIds];
  for (let index = 0; index < queue.length; index++) {
    const consumers = edges.filter(edge => edge.from === queue[index]).map(edge => edge.to);
    consumers.forEach(id => { if (!affected.has(id)) { affected.add(id); queue.push(id); } });
  }
  return idsInOrder(affected);
}
function directConsumers(changedIds) {
  const selected = new Set(changedIds);
  loadedGraph.edges.filter(edge => changedIds.includes(edge.from)).forEach(edge => selected.add(edge.to));
  return idsInOrder(selected);
}

export function runPlanner(policy, changedIds) {
  if (!['candidate', 'closure', 'all'].includes(policy)) throw new Error('Choose candidate, closure, or all.');
  const changed = validateIds(changedIds);
  let selectedIds = nodes.map(node => node.id);
  if (policy === 'candidate') selectedIds = directConsumers(changed);
  if (policy === 'closure') selectedIds = closure(graph.edges, changed);
  const policyRevision = { candidate: plannerRevision, closure: 'planner-r4', all: 'full-build-r1' }[policy];
  return {
    modelRevision: MODEL_REVISION, policy, plannerRevision: policyRevision,
    revision: policy === 'candidate' ? loadedGraph.revision : sourceRevision,
    inputRevision: sourceRevision,
    changedIds: changed, selectedIds, jobSeconds: jobSeconds(selectedIds),
    measurement: studioContract.measurement,
  };
}

// Independent direction and representation: ask whether each job's raw manifest
// ancestry reaches a changed job. This never reads graph.edges, loadedGraph,
// directConsumers, or the planner's breadth-first traversal.
export function independentOracle(changedIds) {
  const changed = new Set(validateIds(changedIds));
  function dependsOnChange(id, visited) {
    if (changed.has(id)) return true;
    if (visited.has(id)) return false;
    const nextVisited = new Set(visited).add(id);
    const manifest = manifests.find(item => item.id === id);
    return [...manifest.imports, ...manifest.generatedFrom].some(dependency => dependsOnChange(dependency, nextVisited));
  }
  const expectedIds = manifests.filter(item => dependsOnChange(item.id, new Set())).map(item => item.id);
  return { revision: sourceRevision, method: 'raw manifest ancestry', changedIds: [...changed], expectedIds, jobSeconds: jobSeconds(expectedIds) };
}

export function checkSelection(changedIds, selectedIds) {
  const selected = validateIds(selectedIds);
  const oracle = independentOracle(changedIds);
  const missedIds = oracle.expectedIds.filter(id => !selected.includes(id));
  const extraIds = selected.filter(id => !oracle.expectedIds.includes(id));
  return { ...oracle, selectedIds: selected, missedIds, extraIds, correct: missedIds.length === 0, selectedJobSeconds: jobSeconds(selected) };
}

// A superficially separate reference checker shares the incomplete loaded graph.
// It does traverse transitively, so chain and parser failures remain distinguishable.
function sharedGraphReference(changedIds) { return closure(loadedGraph.edges, validateIds(changedIds)); }
const showIds = ids => ids.length ? ids.join(', ') : '(none)';
const row = (label, value) => ({ label, value: String(value) });
const sourceLimits = 'These synthetic source manifests are authoritative within this model. The independent derivation bypasses the shared parser, but cannot establish that a real repository’s declarations are complete.';

export const experiments = freeze([
  { id: 'leaf-smoke', title: 'Change the web job', cost: 1, question: 'Run a web-only change against the candidate and the reference checker.' },
  { id: 'repeat-smoke', title: 'Repeat the web-job check', cost: 2, question: 'Repeat the web-only change 100 times and compare the job lists.' },
  { id: 'chain-probe', title: 'Change the core job', cost: 2, question: 'Change core, then compare selected jobs with the reference checker.' },
  { id: 'generated-probe', title: 'Change the schema job', cost: 2, question: 'Change schema, then compare selected jobs with the reference checker and read the client job’s declaration.' },
  { id: 'independent-oracle', title: 'Derive jobs from the manifest', cost: 2, question: 'Work out the expected jobs from the source manifest, without the planner’s parser, for four different inputs.' },
  { id: 'helper-receipt', title: 'Inspect the helper receipt', cost: 1, question: 'Read the helper’s inputs, revision identities and verification results.' },
  { id: 'matched-comparison', title: 'Match the investigation effort', cost: 3, question: 'Compare three investigation conditions, their outcomes and total effort.' },
]);

function plannerProbe(changedIds) {
  const planner = runPlanner('candidate', changedIds);
  const referenceIds = sharedGraphReference(changedIds);
  return { planner, reference: { revision: loadedGraph.revision, selectedIds: referenceIds }, agreement: JSON.stringify(planner.selectedIds) === JSON.stringify(referenceIds) };
}
function probeObservation(title, summary, probe, finding, limits) {
  return { title, summary, rows: [row('Changed jobs', showIds(probe.planner.changedIds)), row('Candidate selects', showIds(probe.planner.selectedIds)), row('Shared-graph reference selects', showIds(probe.reference.selectedIds)), row('Shared input', loadedGraph.revision), row('Serial job-seconds', probe.planner.jobSeconds)], finding, limits };
}
function leafExperiment(repeat) {
  const repeats = repeat ? 100 : 1;
  const selectedIdsByRun = Array.from({ length: repeats }, () => runPlanner('candidate', ['web']).selectedIds);
  const raw = { kind: 'computed planner run', repeats, selectedIdsByRun, probe: plannerProbe(['web']) };
  return { raw, observation: probeObservation(repeat ? 'One hundred identical leaf checks' : 'A green leaf check', repeat ? 'Every repetition returns the same job list.' : 'The candidate and reference both select web.', raw.probe,
    'This checks a leaf with no downstream consumers. It cannot distinguish a one-hop planner from transitive traversal.',
    'The model is deterministic. One hundred repetitions are not one hundred independent task cases, and do not establish production reliability.') };
}
function chainExperiment() {
  const raw = { kind: 'computed planner run', probe: plannerProbe(['core']) };
  return { raw, observation: probeObservation('The chain exposes an omitted consumer', 'The shared graph already contains core → api → web, but the candidate stops after the first hop.', raw.probe,
    'Web is affected but omitted. This observation is enough to hold the candidate; it does not establish that fixing traversal fixes every input path.', sourceLimits) };
}
function generatedExperiment() {
  const raw = { kind: 'computed planner run', probe: plannerProbe(['schema']), manifest: structuredClone(manifests.find(item => item.id === 'client')) };
  return { raw, observation: { ...probeObservation('Agreement can share a missing edge', 'Both tools select schema alone. The current client manifest declares generatedFrom: [schema].', raw.probe,
    'The candidate and reference share an imports-only graph. Their agreement does not verify the generated-input requirement.', sourceLimits), graph: structuredClone(loadedGraph) } };
}
function oracleExperiment() {
  const changes = [['core'], ['schema'], [], ['docs']];
  const checks = changes.map(changedIds => ({ ...plannerProbe(changedIds), oracle: independentOracle(changedIds) }));
  const raw = { kind: 'computed independent derivation', sourceRevision, parserRevision: loadedGraph.parserRevision, manifests: structuredClone(manifests), checks };
  return { raw, observation: {
    title: 'Check against the producer records', summary: 'The raw-manifest derivation finds both the transitive consumer and the generated-input consumer.',
    rows: checks.map(check => row(\`Change \${showIds(check.planner.changedIds)}\`, \`candidate: \${showIds(check.planner.selectedIds)}; raw manifest: \${showIds(check.oracle.expectedIds)}\`)),
    graph: structuredClone(graph), finding: 'There are two defects: one-hop selection omits web after core changes; the shared parser omits client after schema changes. Traversal alone cannot repair a missing input edge.', limits: sourceLimits,
  } };
}
function helperExperiment() {
  const receipt = { kind: 'authored helper receipt', plannerRevision: 'planner-r2', sourceRevision: 'manifest-r6', checkedChanges: ['web', 'docs'], reportedVerdict: 'pass', claimedConclusion: 'Ready to replace the full build.' };
  return { raw: { receipt, current: { plannerRevision, sourceRevision }, revisionMatches: false }, observation: {
    title: 'A receipt for a different subject', summary: 'The helper checked the earlier planner and manifest on two leaf changes.',
    rows: [row('Helper planner', receipt.plannerRevision), row('Current planner', plannerRevision), row('Helper input', receipt.sourceRevision), row('Current input', sourceRevision), row('Checked changes', receipt.checkedChanges.join(', '))],
    finding: 'Keep this as historical evidence. Ask for a pinned reproducer on the current input and a dependency mutation before using the conclusion.',
    limits: 'This receipt was written for this project, not returned by a live helper run. A fresh revision alone would still leave the leaf-only coverage gap.',
  } };
}
function effortExperiment() {
  const taskIds = ['A', 'B', 'C', 'D', 'E', 'F'];
  const conditions = [
    { id: 'ordinary', label: 'Ordinary investigation', effortUnits: 12, outcomes: [true, true, false, true, false, true] },
    { id: 'guidance-extra', label: 'New guidance + extra helpers', effortUnits: 24, outcomes: [true, true, true, true, true, true] },
    { id: 'ordinary-extra', label: 'Ordinary investigation + equal extra effort', effortUnits: 24, outcomes: [true, true, true, true, true, true] },
  ];
  return { raw: { kind: 'authored comparison, not live agent runs', taskIds, conditions }, observation: {
    title: 'The larger budget explains an alternative', summary: 'The new-guidance condition improves on the small ordinary run, then ties ordinary work at the same effort.',
    rows: conditions.map(condition => row(condition.label, \`\${condition.outcomes.filter(Boolean).length} / \${taskIds.length}; \${condition.effortUnits} effort units\`)),
    finding: 'No gain from the guidance is demonstrated at equal effort. A larger budget can still be useful; this comparison does not attribute its benefit to the wording.',
    limits: 'Six tasks written for this project are not empirical evidence about agents, workflows or statistical reliability. These tasks are now development material.',
  } };
}

export function runExperiment(id) {
  const experiment = experiments.find(item => item.id === id);
  if (!experiment) throw new Error('Unknown investigation experiment.');
  const runners = {
    'leaf-smoke': () => leafExperiment(false), 'repeat-smoke': () => leafExperiment(true),
    'chain-probe': chainExperiment, 'generated-probe': generatedExperiment,
    'independent-oracle': oracleExperiment, 'helper-receipt': helperExperiment,
    'matched-comparison': effortExperiment,
  };
  return { id, cost: experiment.cost, revision: MODEL_REVISION, ...runners[id]() };
}

const comparisonCases = freeze([
  { id: 'leaf', phase: 'development', changedIds: ['web'] },
  { id: 'chain', phase: 'development', changedIds: ['core'] },
  { id: 'generated', phase: 'development', changedIds: ['schema'] },
  { id: 'unrelated', phase: 'development', changedIds: ['docs'] },
  { id: 'no-change', phase: 'additional', changedIds: [] },
  { id: 'combined', phase: 'additional', changedIds: ['api', 'schema'] },
]);

export const comparisonWorkload = freeze(comparisonCases.map(({ id, changedIds }) => ({ id, changedIds: [...changedIds] })));

export function compareRepair(policy) {
  const rows = comparisonCases.map(item => {
    const baseline = runPlanner('all', item.changedIds);
    const candidate = runPlanner(policy, item.changedIds);
    return { ...structuredClone(item), baseline, candidate, ...checkSelection(item.changedIds, candidate.selectedIds) };
  });
  const baselineJobSeconds = rows.reduce((sum, item) => sum + item.baseline.jobSeconds, 0);
  const candidateJobSeconds = rows.reduce((sum, item) => sum + item.candidate.jobSeconds, 0);
  const missedIds = [...new Set(rows.flatMap(item => item.missedIds))];
  const correct = missedIds.length === 0;
  const withinWorkLimit = candidateJobSeconds <= baselineJobSeconds * studioContract.maxWorkRatio;
  const reasons = [];
  if (!correct) reasons.push('At least one affected job is omitted. Extra savings cannot offset an observed correctness failure.');
  if (!withinWorkLimit) reasons.push('The selected policy does not meet the frozen 40% reduction in serial job work.');
  if (correct && withinWorkLimit) reasons.push('No required job is omitted on these six paired cases, and serial job work meets the frozen limit.');
  return {
    revision: MODEL_REVISION, sourceRevision, policy, rows,
    baselineJobSeconds, candidateJobSeconds, savingsRatio: 1 - candidateJobSeconds / baselineJobSeconds,
    missedIds, correct, withinWorkLimit, recommendation: correct && withinWorkLimit ? 'adopt-bounded' : 'hold', reasons,
    controls: { sameInputs: true, sameDurations: true, sameOracle: true, cases: rows.length },
    measurement: studioContract.measurement,
    limits: 'Adoption is supported only for these six synthetic cases. These predetermined cases become development data after inspection; your probes may already have used the same inputs. The repair combines complete input parsing with transitive traversal; this comparison does not isolate either change or prove general correctness.',
  };
}

// The audit learners met before 2026-10-08. Its stem restated a unit 2 sentence (a clean
// report from zero loaded documents), so it was replaced. Answers to it stay as written and
// are reviewed against this wording; they are never regraded.
const emptyAudit = freeze({
  id: 'empty-audit', title: 'A clean report from an empty audit',
  prompt: 'A document-audit tool reports zero duplicate invoice IDs and zero errors. The producer receipt says twelve documents were exported; the audit receipt says zero documents were loaded. Can this report support publishing a clean audit?',
  contract: 'Every exported document must be loaded before a no-duplicates conclusion can cover the export. The check must detect a known duplicate when one is present.',
  rows: [row('Producer revision', 'export-r4'), row('Exported documents', 12), row('Audit input', 'documents-r4.json'), row('Loaded documents', 0), row('Duplicates reported', 0), row('Errors reported', 0)],
  options: [
    { id: 'accept-empty', label: 'Publish the clean report: the audit finished with zero errors and zero duplicates.' },
    { id: 'repeat', label: 'Hold publication and rerun the same audit one hundred times to see whether the result is stable.' },
    { id: 'trace-input', label: 'Hold publication, follow the twelve documents into the loader and plant a duplicate there.' },
    { id: 'declare-duplicates', label: 'Report that the export contains duplicates, since twelve documents are missing from the audit.' },
  ],
});
const emptyAuditFeedback = {
    'accept-empty': 'Zero checked documents cannot establish the property of twelve exported documents. A successful wrapper is not evidence that required inputs were consumed.',
    repeat: 'Repeating an unchanged empty input may reproduce the clean result while leaving the coverage gap intact. Inspect where the twelve documents disappeared.',
    'trace-input': 'Holding publication follows from the missing coverage. Trace the producer record into the actual loader and send a known duplicate through the same path. This can distinguish missing input from a checker that cannot detect duplicates.',
    'declare-duplicates': 'The receipts establish missing coverage, not an observed duplicate. Hold the clean claim while preserving that distinction.',
  };

export const transferScenario = freeze({
  id: 'stale-receipt', title: 'A green report for a different commit',
  prompt: 'A dependency bot says its upgrade of a date library is safe to merge: all 48 tests passed. Read its receipt and the branch state below. Can this report support merging the branch?',
  // Neutral on purpose: the rule linking a receipt to what it ran on is what the learner applies.
  contract: 'Merging the branch merges the commit at its head.',
  rows: [row('Branch head', 'c7e9'), row('Date library pinned at the head', '3.2.0'), row('Receipt commit', 'a1f3'), row('Date library pinned at the receipt commit', '3.1.0'), row('Tests run', 48), row('Tests passed', 48)],
  options: [
    { id: 'merge', label: 'Merge the branch: the receipt shows all 48 tests ran and none of them failed.' },
    { id: 'rerun-receipt', label: 'Hold the merge and rerun the 48 tests on a1f3 to confirm that its result is stable.' },
    { id: 'test-head', label: 'Hold the merge, run the 48 tests on c7e9 with its lockfile and compare receipts.' },
    { id: 'revert', label: 'Reject the upgrade: the receipt ran on a1f3, not c7e9, so the new library breaks the build.' },
  ],
});
const staleReceiptFeedback = {
  merge: 'The receipt ran on a1f3 with version 3.1.0. The branch head is c7e9 with 3.2.0, so a clean run of other code cannot support merging this one.',
  'rerun-receipt': 'Rerunning a1f3 can show that its result is stable, but a1f3 is not what would be merged. The head, with its own lockfile, is still untested.',
  'test-head': 'Holding the merge follows from the identity mismatch. A run on c7e9 with its lockfile tests the subject of the decision, and comparing receipts shows whether the version change matters.',
  revert: 'A receipt for another commit establishes that the head is untested, not that it is broken. Hold the merge and test the head before judging the library.',
};
// Earlier transfer scenarios by id; answers name their scenario (none means 'empty-audit').
export const retiredTransferScenarios = freeze({ 'empty-audit': emptyAudit });
const transferFeedback = { 'stale-receipt': staleReceiptFeedback, 'empty-audit': emptyAuditFeedback };
const supportedTransfer = { 'stale-receipt': 'test-head', 'empty-audit': 'trace-input' };

export function reviewTransfer(choiceId, scenarioId = transferScenario.id) {
  const scenario = scenarioId === transferScenario.id ? transferScenario : retiredTransferScenarios[scenarioId];
  if (!scenario || !scenario.options.some(option => option.id === choiceId)) throw new Error('Unknown transfer choice.');
  const limits = scenarioId === 'empty-audit'
    ? 'This checks the supplied next-action choice only. Your explanation and your ability to design a real reproducer need review; neither the duplicate count nor the root cause is established.'
    : 'This checks the supplied next-action choice only. Your explanation and your ability to design a real check need review; whether the version change matters is not established.';
  return { choiceId, supported: choiceId === supportedTransfer[scenarioId], feedback: transferFeedback[scenarioId][choiceId], limits };
}
`;

  // <stdin>
  var main = document.querySelector("main"), storage = document.querySelector("#storage"), messages = {
    saved: "Notebook saved in this browser.",
    carried: "Your work from an earlier version of this course was carried over.",
    unreadable: "Saved work from an earlier visit could not be read. It was left untouched, and saving is off for this session. Export your notebook before you close the page.",
    failed: "Saving stopped because browser storage failed. Export your notebook before you close the page.",
    stopped: "Saving stopped. This tab is out of date.",
    stale: "This tab is out of date. The saved notebook changed after this tab opened it, so nothing you do here is saved or recorded. Reload this tab to continue from the saved notebook.",
    refused: "Not recorded. This tab is out of date, so nothing was saved. Reload this tab and try again."
  }, record = freshStudio(build), lastSaved = null, saving = !0, arrival = "", stale = !1;
  function el(tag, text, parent = main, className = "") {
    let node = document.createElement(tag);
    return text !== void 0 && (node.textContent = text), node.className = className, parent.append(node), node;
  }
  function button(text, action, parent = main, primary = !1) {
    let node = el("button", text, parent, primary ? "primary" : "");
    return node.addEventListener("click", action), node;
  }
  function feedback(parent = main) {
    let node = el("p", "", parent, "status");
    return node.setAttribute("role", "status"), node;
  }
  function warn(message) {
    saving = !1, storage.className = "error", storage.textContent = message;
  }
  function load() {
    try {
      lastSaved = localStorage.getItem(notebookKey);
      let found = lastSaved === null ? legacyStudio(Object.entries(localStorage), build) : savedStudio(lastSaved, build);
      if (!found) return;
      record = found.record, found.carried && (arrival = messages.carried);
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
    writer = notebookWriter({ key: notebookKey, previous: lastSaved, enabled: saving, onState: (state) => {
      saving = state.status !== "readonly", storage.dataset.state = state.status, state.reason !== "unreadable" && (storage.textContent = storageMessage(state)), stale = state.reason === "conflict", stale && !document.getElementById("stale") && main.prepend(staleNotice());
    } }), transactions = notebookTransactions({ writer, read: () => record, replace: (next2) => {
      record = next2;
    } });
  }
  function save() {
    return transactions.save();
  }
  function reveal(id) {
    let node = id && document.getElementById(id);
    if (!node) return;
    let target = /^H[1-6]$/.test(node.tagName) ? node : node.querySelector("h2, h3") ?? node;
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
        if (!await transactions.commit(() => candidate)) {
          status.textContent = "Not recorded. Browser saving failed. Your draft is still available to export.";
          return;
        }
        render(), reveal(target);
      } catch (error) {
        status.textContent = error.message, status.classList.add("error");
      } finally {
        committing = !1;
      }
    }
  }
  function field(name, label, hint = "", parent = main) {
    let wrap = el("div", void 0, parent, "field"), title = el("label", label, wrap);
    title.htmlFor = name;
    let input = el("textarea", void 0, wrap);
    if (input.id = name, input.value = record.notes[name], input.maxLength = 4e3, hint) {
      let help = el("p", hint, wrap, "note");
      help.id = name + "-help", input.setAttribute("aria-describedby", help.id);
    }
    let count = el("p", input.value.length + " / 4000 characters", wrap, "note");
    return count.id = name + "-count", input.setAttribute("aria-describedby", [hint ? name + "-help" : "", count.id].filter(Boolean).join(" ")), input.addEventListener("input", () => {
      record.notes[name] = input.value, count.textContent = input.value.length + " / 4000 characters", save();
    }), input;
  }
  function assistance(parent = main) {
    let label = el("label", void 0, parent, "check"), input = el("input", void 0, label);
    input.type = "checkbox", input.checked = record.assistance, el("span", "I used an AI assistant or outside help on this attempt. Help is welcome and recorded.", label), input.addEventListener("change", () => {
      record.assistance = input.checked, save();
    });
  }
  function select(label, items, parent = main, draftKey) {
    let wrap = el("div", void 0, parent, "field"), title = el("label", label, wrap), node = el("select", void 0, wrap);
    if (node.id = "choice-" + document.querySelectorAll("select").length, title.htmlFor = node.id, draftKey) {
      node.required = !0;
      let option = el("option", "Choose an option", node);
      option.value = "", option.disabled = !0;
    }
    for (let [value, title2] of items) {
      let option = el("option", title2, node);
      option.value = value;
    }
    return draftKey && (node.value = record.draft[draftKey], node.addEventListener("change", () => {
      record.draft[draftKey] = node.value, save();
    })), node;
  }
  function choiceButton(label, choice, action, parent = main) {
    let help = el("p", "Choose an option above to enable this action.", parent, "note"), submit = button(label, action, parent, !0), update = () => {
      submit.disabled = choice.value === "", help.hidden = !submit.disabled;
    };
    return choice.addEventListener("change", update), update(), submit;
  }
  function next(label, step) {
    button(label, () => navigate(step), el("div", void 0, main, "actions"), !0);
  }
  function heading(number, title, intro) {
    el("p", "Investigation studio / " + number + " of 6", main, "eyebrow"), el("h1", title), el("p", intro, main, "lede");
  }
  function discussion(title, paragraphs, parent = main) {
    let details = el("details", void 0, parent, "hint");
    return el("summary", title, details), paragraphs.forEach((text) => el("p", text, details)), details;
  }
  function table(headers, rows, parent = main) {
    let wrap = el("div", void 0, parent, "table-scroll"), node = el("table", void 0, wrap, headers.length > 3 ? "wide-table" : "");
    node.setAttribute("role", "table");
    let head = el("thead", void 0, node);
    head.setAttribute("role", "rowgroup");
    let tr = el("tr", void 0, head);
    tr.setAttribute("role", "row"), headers.forEach((label) => {
      let th = el("th", label, tr);
      th.scope = "col", th.setAttribute("role", "columnheader");
    });
    let body = el("tbody", void 0, node);
    body.setAttribute("role", "rowgroup"), rows.forEach((row2) => {
      let tr2 = el("tr", void 0, body);
      tr2.setAttribute("role", "row"), row2.forEach((cell, index) => {
        let td = el("td", void 0, tr2);
        td.setAttribute("role", "cell"), td.dataset.label = headers[index], el("span", headers[index], td, "cell-label").setAttribute("aria-hidden", "true"), el("span", String(cell), td, "cell-value");
      });
    });
  }
  function history2(title, entries, parent = main) {
    if (!entries.length) return;
    let box = el("details", void 0, parent, "history");
    el("summary", title + " · " + entries.length + " recorded", box), entries.forEach((entry2, index) => {
      el("p", (index === 0 ? "First attempt" : "Revision " + index) + " · outside help " + (entry2.assistance ? "reported" : "not reported"), box, "eyebrow"), el("pre", JSON.stringify(entry2, null, 2), box);
    });
  }
  function download(name, content, type = "text/plain") {
    let link = document.createElement("a"), url = URL.createObjectURL(new Blob([content], { type }));
    link.href = url, link.download = name, link.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function importNotebook() {
    if (!untouchedStudio(record)) return;
    let input = el("input");
    input.type = "file", input.accept = ".json,application/json", input.id = "import-file", input.hidden = !0, button("Import notebook", () => input.click());
    let status = feedback();
    input.addEventListener("change", async () => {
      let file = input.files[0];
      if (!file) return;
      if (file.size > 1e6) {
        status.textContent = "That file is too large. Nothing was changed.";
        return;
      }
      let raw = await file.text();
      input.value = "", transact(() => {
        let imported = importStudio(record, raw, build);
        return arrival = "Your notebook was read from the file you chose.", imported;
      }, status, "arrival");
    });
  }
  function exportNotebook() {
    download("boost-studio-notebook.json", JSON.stringify(transactions.capture(), null, 2) + `
`, "application/json");
  }
  var positions = { config: [25, 25], core: [215, 25], api: [405, 25], web: [595, 25], worker: [405, 115], schema: [25, 215], client: [215, 215], docs: [595, 215] };
  function svgElement(tag, attributes, parent, text) {
    let node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (let [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return text !== void 0 && (node.textContent = text), parent.append(node), node;
  }
  var edgeKey = (edge) => edge.from + "→" + edge.to, absentEdges = graph.edges.filter((edge) => !loadedGraph.edges.some((other) => edgeKey(other) === edgeKey(edge))), graphDrawers = /* @__PURE__ */ new Map(), graphObserver = new ResizeObserver((entries) => entries.forEach(({ target, contentRect }) => {
    target.isConnected && graphDrawers.get(target)?.(contentRect.width);
  }));
  function drawGraph(source, selected = [], changed = [], missed = [], parent = main, showAbsent = !1) {
    let box = el("section", void 0, parent, "graph-panel"), header = el("div", void 0, box, "graph-heading");
    el("p", source === loadedGraph ? "The graph the planner actually receives" : "Source manifest · parser bypass", header), el("p", source.revision, header, "note mono");
    let scroll = el("div", void 0, box, "graph-scroll");
    scroll.tabIndex = 0, scroll.setAttribute("role", "region"), scroll.setAttribute("aria-label", "Dependency map, arranged vertically on narrow screens. Text description follows.");
    let named = (label, ids) => label + ": " + (ids.length ? ids.join(", ") : "none"), summary = selected.length || changed.length || missed.length ? [named("changed", changed), named("selected", selected), named("omitted", missed)].join("; ") : "no job changed yet", svg = svgElement("svg", { class: "graph", role: "img", "aria-label": "Dependency map of " + source.nodes.length + " build jobs and " + source.edges.length + " dependencies, " + summary + ". Every dependency is listed as text below." }, scroll), markerId = "arrow-" + document.querySelectorAll("svg.graph").length, redraw = (available) => {
      let compact = available < 790, width = compact ? Math.min(available, 480) : 790, nodeWidth = compact ? Math.min(160, (width - 44) / 2) : 160, right = width - nodeWidth - 16, layout = compact ? { config: [16, 24], core: [16, 122], api: [16, 220], web: [16, 318], worker: [right, 220], schema: [16, 420], client: [right, 420], docs: [16, 536] } : positions;
      svg.replaceChildren(), svg.setAttribute("viewBox", `0 0 ${width} ${compact ? 616 : 340}`), svg.style.width = compact ? width + "px" : "100%";
      let marker = svgElement("marker", { id: markerId, viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse" }, svgElement("defs", {}, svg));
      svgElement("path", { d: "M 0 0 L 10 5 L 0 10 z" }, marker);
      let ghosts = showAbsent && source === loadedGraph ? absentEdges : [];
      [...source.edges, ...ghosts.map((edge) => ({ ...edge, ghost: !0 }))].forEach((edge) => {
        let [x, y] = layout[edge.from], [tx, ty] = layout[edge.to], absent = showAbsent && absentEdges.some((other) => edgeKey(other) === edgeKey(edge)), path = `M ${x + nodeWidth} ${y + 28} C ${x + nodeWidth + 20} ${y + 28}, ${tx - 20} ${ty + 28}, ${tx} ${ty + 28}`;
        compact && ty > y && (path = `M ${x + nodeWidth / 2} ${y + 60} V ${y + 79} H ${tx + nodeWidth / 2} V ${ty}`);
        let active = changed.length && (selected.includes(edge.from) || changed.includes(edge.from)) && (selected.includes(edge.to) || missed.includes(edge.to)), cls = "edge" + (edge.kind === "generated" ? " generated" : "") + (edge.ghost ? " ghost" : "") + (active ? " affected" : "");
        if (svgElement("path", { d: path, class: cls, "marker-end": "url(#" + markerId + ")" }, svg), edge.kind !== "generated") return;
        let label = edge.ghost ? "missing from the planner’s graph" : absent ? "generated · not in the planner’s graph" : "generated", labelX = (x + nodeWidth + tx) / 2;
        svgElement("line", { x1: labelX, x2: labelX, y1: Math.max(y, ty) + 32, y2: Math.max(y, ty) + 68, class: "edge-label-leader" }, svg);
        let text = svgElement("text", { x: labelX, y: Math.max(y, ty) + 84, "text-anchor": "middle", class: "edge-label" }, svg), parts = compact && label.length > 28 ? edge.ghost ? ["missing from", "the planner’s graph"] : ["generated · not in", "the planner’s graph"] : [label];
        parts.forEach((part, i) => svgElement("tspan", { x: labelX, dy: i ? 17 : 0 }, text, part + (i < parts.length - 1 ? " " : "")));
      }), source.nodes.forEach((node) => {
        let [x, y] = layout[node.id], state = "not selected", cls = "";
        selected.includes(node.id) && (state = "selected", cls = "selected"), changed.includes(node.id) && (state = "changed", cls = "changed"), missed.includes(node.id) && (state = "omitted", cls = "missed"), svgElement("rect", { x, y, width: nodeWidth, height: 60, rx: 4, class: "node " + cls }, svg), svgElement("text", { x: x + 9, y: y + 23, class: "node-label" }, svg, node.id), svgElement("text", { x: x + nodeWidth - 9, y: y + 23, "text-anchor": "end", class: "node-time" }, svg, node.duration + "s"), svgElement("text", { x: x + 9, y: y + 45, class: "node-state" }, svg, selected.length || changed.length || missed.length ? state : "job");
      });
    };
    for (let [target] of graphDrawers) target.isConnected || (graphObserver.unobserve(target), graphDrawers.delete(target));
    graphDrawers.set(scroll, redraw), graphObserver.observe(scroll), redraw(scroll.getBoundingClientRect().width);
    let caption = el("div", void 0, box, "graph-caption");
    el("p", "Dependency → consumer. A change can affect every reachable consumer. The map stacks on a narrow screen; the text view lists every edge. Seconds are the set serial job work of each job, not wall time.", caption), (selected.length || changed.length || missed.length) && el("p", "Changed: " + (changed.join(", ") || "none") + ". Selected: " + (selected.join(", ") || "none") + ". Omitted: " + (missed.join(", ") || "none") + ".", caption, "note");
    let details = el("details", void 0, caption);
    el("summary", "Read the graph as text", details), source.edges.forEach((edge) => el("p", edge.from + " → " + edge.to + (edge.kind ? " (" + edge.kind + ")" : "") + (showAbsent && absentEdges.some((other) => edgeKey(other) === edgeKey(edge)) ? ", not in the planner’s graph" : ""), details)), showAbsent && source === loadedGraph && absentEdges.forEach((edge) => el("p", edge.from + " → " + edge.to + " (" + edge.kind + "), missing from the planner’s graph", details)), selected.length && el("p", "Selected jobs: " + selected.join(", "), details), missed.length && el("p", "Omitted affected jobs: " + missed.join(", "), details);
  }
  function brief() {
    heading("01", "Investigate a build planner.", "Atlas selects which jobs to run after a code change. Investigate whether it saves work while still running every affected job. You will predict experiment results, test a repair and defend a recommendation using this synthetic build model."), el("p", "Optional project beside the main course. Its experiments use ideas from units 01 to 07, including delegation and fair comparison, so starting after unit 07 is recommended. Nothing is locked.", main, "note");
    let strip = el("div", void 0, main, "strip");
    [["40%", "required reduction in total job work across the six cases"], ["0", "allowed missed affected jobs"], ["10", "experiment units available"]].forEach(([number, title]) => {
      let item = el("div", title, strip);
      el("strong", number, item);
    }), button("Open the experiment bench →", () => navigate(1), main, !0), el("h2", "What you are investigating"), el("p", "A build job is a task such as compiling code or generating a file. It must run when its own input or a dependency changes, directly or through another job. Atlas uses a graph of these relationships to select jobs. The source manifest lists the job and dependency declarations. The full-build baseline runs every job and supplies the comparison. The candidate is the proposed planner that runs only a selection."), el("p", "The experiment cards use four more terms. The web job is a leaf: no other job depends on it. The reference checker is a second program that works out which jobs should run; here it reads the same parsed graph as the planner. The client job has a generated input: its code is produced from the schema job’s output. A helper receipt is the record a helper returns, with the inputs, revisions and checks it used."), drawGraph(loadedGraph), el("p", "A smoke test is a small initial check. Here a web-only change selects web, completes successfully and reports a large saving. That observation covers one input. Write which explanations could still account for it.", main, "callout"), el("h2", "Write your brief"), field("decision", "What action are you deciding whether to take?", "Name a concrete action: advance a candidate, keep the current approach, or collect different evidence."), field("hypotheses", "Which competing explanations could account for a fast green run?", "At least two explanations should predict different observations. “It is broken” is too broad to guide a check."), field("stopping", "What would make you stop, hold the candidate, or spend another unit?", "The ten units are a teaching constraint. Choose the evidence you need before spending more units."), discussion("The investigation method", [
      "To investigate uncertain work, name the decision, isolate an uncertainty, run the smallest check that can change the next action, and integrate what you learn. A helper is useful when it investigates a question you have not answered, such as whether the manifest lists a job the planner skipped.",
      "A discriminating experiment gives different expected observations under competing explanations. Repeating an easy successful run can measure repeatability while doing little to discriminate causes.",
      "A negative control deliberately contains a defect your checker should reject. A positive control is known valid. A checker that cannot separate these controls cannot justify trusting the candidate.",
      "This studio executes a small deterministic model. It does not run an AI agent, build a real repository, measure wall time, or establish that an investigation workflow improves agents. You will export the actual model and your own investigation."
    ]), next("Choose the first experiment →", 1);
  }
  function experimentCard(item, parent) {
    let node = button("", () => {
      record.draft.experimentId = item.id, save(), render(), document.querySelector("#prediction")?.focus();
    }, parent);
    node.className = "experiment", node.setAttribute("aria-pressed", String(record.draft.experimentId === item.id)), el("span", item.cost + " unit" + (item.cost === 1 ? "" : "s") + (record.experiments.some((entry2) => entry2.id === item.id) ? " · recorded" : ""), node, "eyebrow"), el("strong", item.title, node), el("span", item.question, node, "description");
  }
  function budget() {
    let spent = experimentSpend(record), box = el("div", void 0, main, "budget");
    el("strong", String(10 - spent), box), el("span", "units left", box, "note");
    let track = el("div", void 0, box, "budget-track");
    track.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 10; index++) el("i", void 0, track, index < spent ? "spent" : "");
  }
  function receipt(entry2, index, parent = main) {
    let result = runExperiment(entry2.id), box = el("details", void 0, parent, "receipt");
    box.open = index === record.experiments.length - 1, box.open && (box.id = "latest-receipt"), el("summary", "E" + (index + 1) + " · " + result.observation.title, box), el("p", "Receipt E" + (index + 1) + " / " + result.id + " / " + result.cost + " units", box, "eyebrow"), el("h3", result.observation.title, box), el("p", "Your prediction: " + entry2.prediction, box), el("p", result.observation.summary, box), table(["Observation", "Value"], result.observation.rows.map((row2) => [row2.label, row2.value]), box);
    let probe = result.raw.probe;
    if (probe) {
      let missed = probe.reference.selectedIds.filter((id) => !probe.planner.selectedIds.includes(id));
      drawGraph(loadedGraph, probe.planner.selectedIds, probe.planner.changedIds, missed, box, result.id === "generated-probe");
    }
    if (result.id === "independent-oracle") {
      let sample = result.raw.checks[1], missed = sample.oracle.expectedIds.filter((id) => !sample.planner.selectedIds.includes(id));
      drawGraph(graph, sample.planner.selectedIds, sample.planner.changedIds, missed, box, !0);
    }
    el("p", result.observation.finding, box, "callout"), el("p", result.observation.limits, box, "note");
    let details = el("details", void 0, box);
    el("summary", "Inspect the raw receipt and revision identities", details), el("pre", JSON.stringify(result.raw, null, 2), details);
  }
  function bench() {
    heading("02", "Choose a diagnostic experiment.", "Choose a check. Predict what it would show under your competing explanations, then run it. Each result is saved as a receipt, attached to the prediction you made before seeing it."), budget();
    let grid = el("div", void 0, main, "experiment-grid");
    experiments.forEach((item) => experimentCard(item, grid));
    let selected = experiments.find((item) => item.id === record.draft.experimentId);
    el("h2", selected.title), field("prediction", "What results would distinguish your explanations?", "Write the contrast before running. A minimum length only checks that a note exists; it does not assess its reasoning."), assistance();
    let status = feedback(), run = button("Commit prediction & run (" + selected.cost + (selected.cost === 1 ? " unit)" : " units)"), () => transact(() => commitExperiment(record, selected.id, record.notes.prediction), status, "latest-receipt"), main, !0);
    run.disabled = record.experiments.some((entry2) => entry2.id === selected.id) || experimentSpend(record) + selected.cost > 10, run.disabled && el("p", record.experiments.some((entry2) => entry2.id === selected.id) ? "Already recorded. Reopen the receipt below; replaying this deterministic check would not add evidence." : "This check exceeds the remaining allowance. Make a bounded decision using the evidence you have.", main, "note"), record.experiments.length || el("p", "No experiments recorded yet. The briefing is a draft; the first check will preserve a snapshot of it.", main, "note"), [...record.experiments].reverse().forEach((entry2, index) => receipt(entry2, record.experiments.length - index - 1)), record.experiments.length && (field("interpretation", "Which explanation lost support? What remains uncertain?", "Cite receipt IDs, revision identities and actual observations. Keep failure of a guarantee separate from a measured violation."), discussion("Why the checker needs its own experiment", [
      "If the planner and its test oracle consume the same incomplete graph, both may agree while omitting the same job. Agreement demonstrates consistency with that input; it does not establish input completeness.",
      "A meaningful independent check changes the evidence path. For example, inspect dependency declarations directly instead of asking the planner to explain its own selection. A second checker that reads the same parsed graph would miss the same job, so it is not independent of the planner.",
      "Use a known valid leaf change and a dependency change that must reach consumers. These controls distinguish an oracle that accepts everything, one that rejects everything, and one blind to a missing relationship."
    ])), next("Test a proposed repair →", 2);
  }
  var policies = [["candidate", "Keep the candidate"], ["closure", "Use manifest + transitive closure"], ["all", "Run every job"]];
  function repair() {
    heading("03", "Compare candidate repairs.", "First construct a counterexample, an input where the planner omits required work. Then choose a proposed repair and predict how it will perform on the six shared workloads. The results will compare selected jobs and simulated work with the fixed requirements."), customProbe();
    let requirements = el("details");
    el("summary", "Review the frozen comparison requirements", requirements), table(["Frozen requirement", "How it is checked"], [
      ["No omitted affected job", "Independent oracle reads source declarations, not the planner’s parsed graph."],
      ["At least 40% less total serial job work", "Sum work across the six cases below, counting each case once, versus a full build for each case. This is not a per-case target or a production-weighted average."],
      ["Report coverage and cost separately", "A cheap run with a missing affected job is rejected. Extra jobs cost work; they are not incorrect by themselves."]
    ], requirements), el("p", "Frozen workload roster: six inputs, equal counts. Predict how this mix affects the headline saving before you run it.", requirements), table(["Workload", "Changed jobs"], comparisonWorkload.map((row2) => [row2.id, row2.changedIds.join(", ") || "none"]), requirements), el("h2", "Then test a repair"), el("p", "“Manifest + transitive closure” follows source-declared consumers until no new jobs appear. “Run every job” preserves coverage but may lose the saving. Predict the outcome before trying either.");
    let choice = select("Which implementation will you test?", policies, main, "repairPolicy");
    field("repairPrediction", "Predict what this changes, and what must stay unchanged.", "Which previously missing jobs should appear? What is the cost? What observation would make you reject your preferred repair?"), assistance();
    let status = feedback();
    choiceButton("Freeze prediction & compare", choice, () => transact(() => commitRepair(record, choice.value, record.notes.repairPrediction), status, "repair-result"));
    let latest = record.repairs.at(-1);
    latest && renderComparison(latest), history2("First and later repair attempts", record.repairs), discussion("Why a clean comparison is still a bounded result", [
      "The repair has been chosen using the development failures. Those examples are useful regression tests but cannot supply a fresh confirmation claim. A new case must be fixed before seeing its result if you want to test transfer beyond the repaired examples.",
      "Equal inputs and a common cost model make this comparison interpretable inside the simulation. Real speed includes parsing, orchestration, cache state, parallel execution and variance. The toy cost reduction is not a production performance measurement.",
      "When comparing agent workflows, count the whole effort: helpers, candidate generation, selection, repairs and verifier calls. Compare ordinary work with a similar allowance. More work can improve a result without establishing that new guidance caused the gain."
    ]), next("Write the decision →", 3);
  }
  function jobChoices(label, parent, draftKey) {
    let group = el("fieldset", void 0, parent, "job-options");
    return el("legend", label, group), graph.nodes.forEach((node) => {
      let wrap = el("label", void 0, group, "check"), input = el("input", void 0, wrap);
      input.type = "checkbox", input.value = node.id, input.checked = record.draft[draftKey].includes(node.id), input.addEventListener("change", () => {
        record.draft[draftKey] = Array.from(group.querySelectorAll("input:checked"), (input2) => input2.value), save();
      }), el("span", node.id, wrap).title = node.name;
    }), () => Array.from(group.querySelectorAll("input:checked"), (input) => input.value);
  }
  function customProbe() {
    let box = el("section", void 0, main, "paper");
    el("h2", "Construct your own counterexample", box), el("p", "Choose an input change and predict every affected job. The test compares your prediction and the candidate’s selection with an oracle, a separate calculation of required jobs from the source manifest (the job and dependency declarations).", box);
    let fields = el("div", void 0, box, "two-up"), changed = jobChoices("Jobs whose inputs you change", fields, "probeChangedIds"), expected = jobChoices("Jobs you predict must run", fields, "probeExpectedIds");
    discussion("Scope of this development sandbox", ["Empty input is a legitimate edge case. The candidate and raw-manifest oracle will run on the inputs you choose. Try to distinguish your current explanation from an alternative, not just reproduce a case you have seen.", "This repair practice does not consume the ten diagnostic units. First and later constructions stay in your notebook. Revealed cases become development evidence."], box), field("probePrediction", "Why is this case worth testing?", "Name the failure it could expose and an observation that would contradict your explanation.", box), assistance(box);
    let status = feedback(box);
    button("Commit my case & inspect the result", () => transact(() => commitProbe(record, changed(), expected(), record.notes.probePrediction), status, "probe-result"), box, !0);
    let attempt = record.probes.at(-1);
    if (!attempt) return;
    let candidate = runPlanner("candidate", attempt.changedIds), oracle = independentOracle(attempt.changedIds), missed = oracle.expectedIds.filter((id) => !candidate.selectedIds.includes(id)), forgotten = oracle.expectedIds.filter((id) => !attempt.expectedIds.includes(id)), extra = attempt.expectedIds.filter((id) => !oracle.expectedIds.includes(id));
    el("h3", "Your committed case", box).id = "probe-result", table(["Record", "Job IDs"], [
      ["Changed", attempt.changedIds.join(", ") || "none"],
      ["Your prediction", attempt.expectedIds.join(", ") || "none"],
      ["Candidate selects", candidate.selectedIds.join(", ") || "none"],
      ["Independent oracle requires", oracle.expectedIds.join(", ") || "none"]
    ], box), el("p", forgotten.length || extra.length ? "Your affected-set prediction differs: missing " + (forgotten.join(", ") || "none") + "; unnecessarily required " + (extra.join(", ") || "none") + ". Follow the paths in the source manifest; step 01 explains how a change reaches each consumer." : "Your affected-set prediction matches the raw manifest for this case. This checks the set; it does not assess your explanation.", box, "feedback"), (forgotten.length || extra.length) && button("Reread step 01: how a change reaches each consumer", () => navigate(0), box), drawGraph(graph, candidate.selectedIds, attempt.changedIds, missed, box), history2("First and later counterexamples", record.probes, box);
  }
  function costChart(comparison, parent) {
    let chart = el("div", void 0, parent, "cost-chart");
    el("h3", "Same workloads. Coverage and cost stay separate.", chart), [["Full build", comparison.baselineJobSeconds, !0], ["Your policy", comparison.candidateJobSeconds, comparison.correct]].forEach(([label, quantity, correct]) => {
      let row2 = el("div", void 0, chart, "cost-row" + (correct ? "" : " invalid")), heading2 = el("span", label, row2);
      label === "Your policy" && el("small", correct ? "No required jobs omitted" : "× Required jobs omitted", heading2, "cost-verdict");
      let bar = el("div", void 0, row2, "cost-bar");
      bar.setAttribute("aria-hidden", "true");
      let fill = el("i", void 0, bar);
      if (fill.style.width = quantity / comparison.baselineJobSeconds * 100 + "%", label === "Your policy") {
        let target = el("b", void 0, bar, "target");
        target.style.left = studioContract.maxWorkRatio * 100 + "%", el("span", "60% limit", target, "cost-target-label");
      }
      el("span", quantity + "s", row2, "quantity");
    }), el("p", "The upright mark on “Your policy” is the frozen target: at most " + Math.round(studioContract.maxWorkRatio * 100) + "% of full-build work (" + Math.round(comparison.baselineJobSeconds * studioContract.maxWorkRatio) + "s here), which is " + Math.round((1 - studioContract.maxWorkRatio) * 100) + "% less.", chart, "note"), el("p", (comparison.savingsRatio * 100).toFixed(1) + "% less serial job work. " + (comparison.correct ? "No required jobs omitted in these six cases." : "Required jobs omitted: " + comparison.missedIds.join(", ") + ". The lower work is not a valid win."), chart, "note"), el("p", "Bars share a zero origin and full-build scale. Lengths use the exact serial job-seconds printed; no measured runtime is implied.", chart, "note");
  }
  function renderComparison(entry2) {
    let comparison = compareRepair(entry2.policy), box = el("section", void 0, main, "paper");
    el("h2", "Recorded comparison · " + entry2.policy, box).id = "repair-result", el("p", "The controls above are your draft. These results belong to your last committed comparison (" + entry2.policy + "); changing the draft does not rerun it.", box, "note"), el("p", "Your prediction: " + entry2.prediction, box);
    let details = el("details", void 0, box);
    el("summary", "Inspect every workload and both results", details), el("pre", JSON.stringify(comparison, null, 2), details), table(["Workload / change", "Required jobs", "Selected jobs", "Omitted", "Job work"], comparison.rows.map((row2) => [
      row2.id + " / " + (row2.changedIds.join(", ") || "none"),
      row2.expectedIds.join(", ") || "none",
      row2.candidate.selectedIds.join(", ") || "none",
      row2.missedIds.join(", ") || "none",
      row2.candidate.jobSeconds + "s / " + row2.baseline.jobSeconds + "s"
    ]), box), costChart(comparison, box);
    let choice = select("Inspect a paired workload", comparison.rows.map((row2) => [row2.id, row2.id + " · change " + (row2.changedIds.join(", ") || "none")]), box), graphHost = el("div", void 0, box), update = () => {
      graphHost.replaceChildren();
      let row2 = comparison.rows.find((row3) => row3.id === choice.value);
      drawGraph(graph, row2.candidate.selectedIds, row2.changedIds, row2.missedIds, graphHost);
    };
    choice.addEventListener("change", update), update(), el("p", comparison.reasons.join(" "), box, "callout"), el("p", comparison.limits, box, "note");
  }
  function decide() {
    heading("04", "Decide whether to advance the planner.", "Use the evidence you actually collected. A demonstrated omission can justify holding the candidate even when the root cause is still uncertain."), el("p", record.experiments.length + " experiment receipts · " + experimentSpend(record) + "/10 units used · " + record.repairs.length + " repair comparisons recorded", main, "strip");
    let choice = select("Your recommendation", [["hold", "Hold the original candidate"], ["advance", "Advance the tested repair to a wider controlled trial"], ["inconclusive", "Collect different evidence before deciding"]], main, "decisionChoice");
    field("decisionReason", "What supports your recommendation, and what does it not establish?", "Cite E1, E2… and a repair attempt if relevant. Separate the original candidate from a repair. Name one remaining risk and the next decision it affects."), assistance();
    let status = feedback();
    if (choiceButton("Commit my decision", choice, () => transact(() => commitDecision(record, choice.value, record.notes.decisionReason), status, "decision-result")), record.decisions.length) {
      let decision = record.decisions.at(-1);
      if (decision.choice === "advance") {
        let supported = record.repairs.slice(0, decision.repairCount).some((repair2) => compareRepair(repair2.policy).recommendation === "adopt-bounded");
        el("p", supported ? "A repair comparison available at this decision met the rule on the six paired cases. Name that repair in your reasoning and define a fresh controlled trial; this does not authorize rollout." : "Advancement is not supported by the recorded evidence: no repair comparison available at this decision met the rule on the six paired cases. Compare a repair first, then record a revised recommendation.", main, "callout decision-evidence");
      }
      el("p", "Recorded: " + record.decisions.at(-1).choice + ". This is your recommendation for review, not an automated mastery or production-readiness verdict.", main, "feedback").id = "decision-result", discussion("Check what your conclusion follows from", [
        "Point to one observation that could overturn your conclusion. If none could, the statement may be too vague to test. A valid hold can be narrow: this candidate omitted this required job under this input.",
        "An unmatched helper receipt may suggest a useful next check, but cannot verify the current candidate. First establish which revision and inputs ran. A confident summary cannot repair a missing identity.",
        "Advancing a repaired implementation to a wider trial is different from rolling it out. Preserve the original failure, pin the repaired subject, choose fresh workloads and make the acceptance rule explicit before running them."
      ]);
    }
    history2("First and revised decisions", record.decisions), next("Try a fresh problem without the walkthrough →", 4);
  }
  function transfer() {
    heading("05", "Apply the method to a new problem.", "You now have a different system and one next check to choose. Commit your reasoning before seeing feedback. There is no step-by-step prompt.");
    let box = el("section", void 0, main, "paper");
    el("h2", transferScenario.title, box), el("p", transferScenario.prompt, box), el("p", transferScenario.contract, box, "note"), table(["Receipt field", "Observed value"], transferScenario.rows.map((row2) => [row2.label, row2.value]), box);
    let options = transferScenario.options.map((item) => [item.id, item.label]), choice = select("Your next action", options, main, "transferChoice");
    field("transferReason", "Explain your check, predicted observations and stopping rule."), assistance();
    let status = feedback(), attempts = currentTransfer(record);
    if (choiceButton(attempts.length ? "Save a revised attempt" : "Commit my first attempt", choice, () => transact(() => commitTransfer(record, choice.value, record.notes.transferReason), status, "transfer-result")), attempts.length) {
      let response = reviewTransfer(attempts.at(-1).choice), panel = el("div", void 0, main, "feedback");
      panel.id = "transfer-result", el("h3", response.supported ? "✓ Supported action" : "✗ Not the supported action", panel), el("p", response.feedback, panel), response.supported || el("p", "Supported action: " + transferScenario.options.find((option) => reviewTransfer(option.id).supported).label, panel), el("p", "This checks the supplied choice. Your explanation still needs review. After this reveal the scenario is practice; a repaired response is not a fresh first attempt.", panel, "note");
    }
    history2("First attempt and repairs", attempts), earlierAudit(), next("Write your investigation plan →", 5);
  }
  function earlierAudit() {
    let earlier = earlierTransfer(record);
    if (!earlier.length) return;
    let scenario = retiredTransferScenarios[transferScenarioOf(earlier[0])], box = el("details", void 0, main, "history");
    el("summary", "Your answers to an earlier audit · " + earlier.length + " recorded", box), el("p", "This audit was replaced. Your earlier answers are kept as you wrote them; they are not regraded and do not count as answers to the question above.", box, "note"), el("p", "Earlier audit: " + scenario.prompt, box), earlier.forEach((entry2, index) => {
      el("p", (index === 0 ? "First attempt" : "Revision " + index) + " · outside help " + (entry2.assistance ? "reported" : "not reported"), box, "eyebrow"), el("p", scenario.options.find((option) => option.id === entry2.choice).label, box), el("p", "Course response at the time: " + (reviewTransfer(entry2.choice, scenario.id).supported ? "Supported action" : "Not the supported action"), box, "note"), el("pre", JSON.stringify(entry2, null, 2), box);
    });
  }
  function fieldKit() {
    heading("06", "Write your investigation protocol.", "Write a plan for one real investigation in the four fields below. Download that plan separately from your Atlas notebook and the authored experiment model, which replays your choices but does not run your new investigation.");
    let actions = el("div", void 0, main, "actions");
    button("Export notebook JSON", exportNotebook, actions, !0), button("Download runnable Atlas experiment", exportProject, actions), el("p", "Run the downloaded file with Node: node atlas-investigation.mjs. It replays your recorded experiments and repair choices. No packages, account, network or real repository are required.", main, "note"), el("p", "Downloads include your notes and reported help. Read them before sharing. They contain original synthetic inputs; they do not contain employer material unless you write it here.", main, "note"), el("h2", "Plan one real investigation"), field("ownDecision", "1. Decision and competing explanations", "Pick something you can act on. Leave private data and secrets out of this browser notebook."), field("ownExperiment", "2. Smallest experiment and controls", "Name inputs, exact revision, independent check, a known good case, a planted failure and an effort limit."), field("ownPredictions", "3. Predictions and action for each outcome", "Write positive, negative and inconclusive possibilities before running."), field("ownStop", "4. Stopping rule and remaining limits", "Describe when to continue ordinary work, stop the investigation, or ask a helper a new question."), button("Download my protocol", exportProtocol, main, !0), discussion("A useful packet for a helper", [
      "State the decision and one unresolved question. Give the actual inputs and revision, not only your preferred explanation. Specify which files may change and what must remain frozen.",
      "Ask for a checkable handback: reproduction command, raw observations, assumptions, failed controls and the effect on the next action. Bound the effort. If the question is settled, return to ordinary implementation.",
      "For fresh diagnosis, avoid passing your entire favored explanation as background. For review of a proposal, include it and call the exercise proposal review. Fresh wording inside inherited context does not create independence.",
      "When the helper returns, replay the smallest decisive check. Accept, reject or defer its conclusion with a reason tied to evidence. Another agent’s assertion is a lead, not an independently verified result."
    ]), discussion("Review rubric: have someone challenge your packet", [
      "Decision: can the next action change because of this result?",
      "Discrimination: do the competing explanations predict different observations?",
      "Evidence: do the inputs, revision and units match the stated claim?",
      "Checker: can the independent control expose the candidate’s likely failure?",
      "Comparison: are workload, constraints and total effort comparable?",
      "Conclusion: are counterexamples, unknowns and limits preserved?",
      "Transfer: can you repeat the reasoning on an unfamiliar problem without copying this packet?"
    ]), el("p", "For a later recall check, return to a new problem and write the protocol from memory before reopening this course. No reminders are scheduled. Completing this worksheet is preparation, not evidence that the real investigation succeeded.", main, "note");
  }
  function exportProject() {
    let replay = `

// Learner notebook is data. Generated from the exact course build.
const notebook = ` + JSON.stringify(transactions.capture(), null, 2) + `;
console.log('Atlas simulation: build ' + notebook.build);
console.log('Predictions and first attempts:', JSON.stringify(notebook, null, 2));
for (const entry of notebook.experiments) console.log(JSON.stringify(runExperiment(entry.id), null, 2));
for (const entry of notebook.probes) console.log(JSON.stringify({prediction: entry, candidate: runPlanner('candidate', entry.changedIds), oracle: independentOracle(entry.changedIds)}, null, 2));
for (const entry of notebook.repairs) console.log(JSON.stringify(compareRepair(entry.policy), null, 2));
console.log('Synthetic serial work; not a production benchmark or mastery result.');
`;
    download("atlas-investigation.mjs", modelSource + replay, "text/javascript");
  }
  function exportProtocol() {
    let sections = [["Decision and hypotheses", "ownDecision"], ["Experiment and controls", "ownExperiment"], ["Predictions", "ownPredictions"], ["Stopping rule", "ownStop"]], text = ["# My investigation protocol", "", "Draft plan, not a completed experiment.", "Course build: " + build, ""].concat(sections.flatMap(([title, key]) => ["## " + title, "", record.notes[key] || "(Not written)", ""])).join(`
`);
    download("my-boost-protocol.md", text);
  }
  function navigate(step) {
    record.step = step, save(), render(), main.focus({ preventScroll: !0 }), window.scrollTo(0, 0);
  }
  function render() {
    graphObserver.disconnect(), graphDrawers.clear(), main.replaceChildren(), stale && main.append(staleNotice()), arrival && main.append(notice("arrival", arrival, "status")), document.querySelectorAll("[data-step]").forEach((node) => {
      node.removeAttribute("aria-current"), Number(node.dataset.step) === record.step && node.setAttribute("aria-current", "step");
    }), document.querySelector("#progress").textContent = record.experiments.length + " receipts · " + experimentSpend(record) + "/10 units", [brief, bench, repair, decide, transfer, fieldKit][record.step](), record.step === 0 && importNotebook();
  }
  document.querySelectorAll("[data-step]").forEach((node) => node.addEventListener("click", () => navigate(Number(node.dataset.step))));
  document.querySelector("#export").addEventListener("click", exportNotebook);
  load();
  initializeWriter();
  render();
})();
