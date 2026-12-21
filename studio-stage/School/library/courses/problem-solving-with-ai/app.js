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
    let writable = enabled && typeof locks?.request == "function", reason = enabled ? writable ? "" : "unsupported" : "unreadable", pending = 0, tail = Promise.resolve(), emit = () => onState({ status: writable ? pending ? "pending" : "saved" : "readonly", reason, pending }), stop = (why) => (writable = !1, reason = why, emit(), !1), check2 = () => {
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
      let result = tail.then(() => writable ? locks.request(key, { mode: "exclusive" }, () => check2() ? (storage2.setItem(key, raw), previous = raw, !0) : !1) : !1).catch(() => stop("failed")).finally(() => {
        pending--, emit();
      });
      return tail = result, result;
    };
    return target?.addEventListener("storage", (event) => {
      (event.key === key || event.key === null) && event.storageArea === storage2 && check2();
    }), target?.addEventListener("beforeunload", (event) => {
      pending && (event.preventDefault(), event.returnValue = "");
    }), emit(), {
      save: save2,
      check: check2,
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

  // cases.mjs
  var gradingContract = {
    introduction: 'Implement grade(run). Return exactly "pass", "fail", or "unknown". Decide whether the supplied evidence supports the claimed bound everywhere on the interval.',
    rules: [
      'If samples is empty, return "unknown": the observed maximum is only a placeholder without any observations.',
      'With at least one sample, return "fail" if maxObservedError > claimedBound. An observed violation refutes the claim even when lipschitz is null.',
      'If no observed violation was found and lipschitz is null, return "unknown": the samples don’t establish what happens between them.',
      "Treat lipschitz as a supplied assumption: error can change by at most L times distance anywhere in the domain. The exercise doesn’t verify that assumption.",
      "Sort sample positions numerically. The coverage radius is the largest distance from any point in the domain to its nearest sample: max(first sample - a, b - last sample, half of every consecutive sample gap). A single sample has only the two endpoint distances.",
      'The conservative bound is maxObservedError + lipschitz * coverage radius. Return "pass" exactly when this bound <= claimedBound. Otherwise, return "fail".',
      'A "fail" can mean an observed violation or an insufficient conservative bound. Failure from the conservative bound alone doesn’t establish an actual violation. A "pass" is conditional on the supplied assumptions and sample evidence.',
      "nominalSpacing describes the planned spacing. It doesn’t establish actual coverage and must not decide the verdict."
    ],
    guarantees: "Test cases contain finite numbers, domain [a, b] with a < b, sample positions inside that domain, and nonnegative maxObservedError, claimedBound, nominalSpacing, and lipschitz when present. Samples can be unsorted or duplicated. maxObservedError is the largest observed nonnegative error at those samples; when samples is empty its placeholder value supplies no evidence. Authored values and all bound calculations are exactly representable in binary floating point. Use <= with no epsilon; equality passes. Input validation and floating-point rounding on arbitrary external data are outside this exercise."
  }, baselineCode = `function grade(run) {
  if (run.samples.length === 0) return 'unknown';
  if (run.maxObservedError > run.claimedBound) return 'fail';
  if (run.lipschitz === null) return 'unknown';
  // First attempt: assume the actual samples follow the planned spacing.
  const bound = run.maxObservedError + run.lipschitz * run.nominalSpacing / 2;
  return bound <= run.claimedBound ? 'pass' : 'fail';
}`, starterCode = baselineCode, practiceCases = [
    {
      id: "practice-even-grid",
      title: "Evenly spaced samples at the limit",
      run: { domain: [0, 1], samples: [0, 0.25, 0.5, 0.75, 1], maxObservedError: 0.0625, lipschitz: 0.5, claimedBound: 0.125, nominalSpacing: 0.25 },
      expected: "pass",
      feedback: "The largest gap is 0.25, so the coverage radius is 0.125. The bound is 0.0625 + 0.5 × 0.125 = 0.125. It equals the claim, so the evidence supports it under the supplied assumption."
    },
    {
      id: "practice-clustered-ends",
      title: "Samples clustered near each endpoint",
      run: { domain: [0, 1], samples: [0, 0.0625, 0.125, 0.875, 0.9375, 1], maxObservedError: 0, lipschitz: 1, claimedBound: 0.125, nominalSpacing: 0.125 },
      expected: "fail",
      feedback: "The gap from 0.125 to 0.875 is 0.75 wide, putting its midpoint 0.375 from either sample. This gives a bound of 0.375, above the claimed 0.125, so the planned spacing and sample count don’t certify the claim. The calculation doesn’t establish that an actual error exceeds it."
    },
    {
      id: "practice-uncovered-ends",
      title: "Unmeasured endpoints",
      run: { domain: [0, 1], samples: [0.25, 0.5, 0.75], maxObservedError: 0, lipschitz: 1, claimedBound: 0.125, nominalSpacing: 0.25 },
      expected: "fail",
      feedback: "Interior half-gaps are 0.125, but each endpoint is 0.25 from a sample. The coverage radius and bound are 0.25, above the claim of 0.125. The guarantee is unsupported; no violating error was measured."
    },
    {
      id: "practice-observed-error",
      title: "Start from the error already observed",
      run: { domain: [0, 2], samples: [0, 1, 2], maxObservedError: 0.25, lipschitz: 0.5, claimedBound: 0.375, nominalSpacing: 1 },
      expected: "fail",
      feedback: "With a coverage radius of 0.5, adding the observed maximum gives 0.25 + 0.5 × 0.5 = 0.5, above the claimed 0.375. Although the observed errors are below the claim, the conservative extension can’t certify it."
    },
    {
      id: "practice-constant-error",
      title: "A supplied zero rate of change",
      run: { domain: [-2, 2], samples: [0.5], maxObservedError: 0.25, lipschitz: 0, claimedBound: 0.25, nominalSpacing: 0.0625 },
      expected: "pass",
      feedback: "The coverage radius is 2.5, but the supplied L = 0 makes the extension term zero, so the bound stays 0.25 and equality passes. Zero supplies a constant-error assumption. Its validity is assumed here, while null means the required assumption is missing."
    },
    {
      id: "practice-missing-rate",
      title: "Samples without a between-sample assumption",
      run: { domain: [0, 1], samples: [0, 0.5, 1], maxObservedError: 0, lipschitz: null, claimedBound: 0.125, nominalSpacing: 0.25 },
      expected: "unknown",
      feedback: "The coverage radius can be calculated, but no Lipschitz assumption was supplied. Samples alone don’t give the exercise its required between-sample bound. Return unknown."
    }
  ], transferCases = [
    {
      id: "transfer-clustered-ends",
      title: "A larger interval with a central hole",
      run: { domain: [4, 8], samples: [4, 4.25, 4.5, 7.5, 7.75, 8], maxObservedError: 0.125, lipschitz: 0.5, claimedBound: 0.5, nominalSpacing: 0.5 },
      expected: "fail",
      feedback: "The central gap is 3, giving radius 1.5. The bound is 0.125 + 0.5 × 1.5 = 0.875, above 0.5. The claim is unsupported despite six samples and a nominal spacing of 0.5; no actual violation is established."
    },
    {
      id: "transfer-right-end",
      title: "One distant endpoint dominates",
      run: { domain: [-4, 4], samples: [-3, -2, 0, 1], maxObservedError: 0.0625, lipschitz: 0.25, claimedBound: 0.5, nominalSpacing: 2 },
      expected: "fail",
      feedback: "The right endpoint is 3 from the nearest sample. This exceeds the left distance of 1 and every interior half-gap. The bound is 0.0625 + 0.25 × 3 = 0.8125. It can’t certify 0.5; this isn’t a measured counterexample."
    },
    {
      id: "transfer-scaled-grid",
      title: "Use the actual interval and positions",
      run: { domain: [10, 18], samples: [10, 12, 14, 16, 18], maxObservedError: 0.125, lipschitz: 0.25, claimedBound: 0.375, nominalSpacing: 4 },
      expected: "pass",
      feedback: "Actual gaps are 2, giving radius 1 on [10, 18]. The bound is 0.125 + 0.25 × 1 = 0.375, exactly the claim. The larger nominal spacing doesn’t override the observed coverage."
    },
    {
      id: "transfer-unsorted-duplicates",
      title: "Order and repetition don’t change coverage",
      run: { domain: [2, 12], samples: [12, 2, 7, 7, 12], maxObservedError: 0.0625, lipschitz: 0.125, claimedBound: 0.375, nominalSpacing: 5 },
      expected: "pass",
      feedback: "Sort numerically to obtain [2, 7, 7, 12, 12]. Repeated positions add zero gaps. The radius is 2.5 and the bound is 0.0625 + 0.125 × 2.5 = 0.375. Equality passes."
    },
    {
      id: "transfer-observed-maximum",
      title: "Dense enough for the extension alone",
      run: { domain: [0, 4], samples: [0, 1, 2, 3, 4], maxObservedError: 0.5, lipschitz: 0.5, claimedBound: 0.625, nominalSpacing: 1 },
      expected: "fail",
      feedback: "The radius is 0.5 and the extension term is 0.25. Adding the observed maximum gives 0.75, above 0.625. Ignoring the existing error would incorrectly approve the guarantee. The observed maximum itself doesn’t violate the claim."
    },
    {
      id: "transfer-zero-rate",
      title: "One sample with a constant-error assumption",
      run: { domain: [-8, -2], samples: [-7], maxObservedError: 0.375, lipschitz: 0, claimedBound: 0.5, nominalSpacing: 100 },
      expected: "pass",
      feedback: "The radius is 5, but the supplied L = 0 keeps the bound at the observed maximum of 0.375. That is below 0.5. At least one sample exists, and zero isn’t a missing assumption."
    },
    {
      id: "transfer-missing-rate",
      title: "An observed error already breaks the claim",
      run: { domain: [2, 6], samples: [2, 4, 6], maxObservedError: 0.5, lipschitz: null, claimedBound: 0.125, nominalSpacing: 2 },
      expected: "fail",
      feedback: "The observed maximum is 0.5, above the claimed limit of 0.125. At least one sample therefore violates the claim. No between-sample assumption is needed to reject it: return fail even though lipschitz is null. This is an observed violation, not merely an insufficient conservative bound."
    },
    {
      id: "transfer-no-samples",
      title: "A rate bound without any observations",
      run: { domain: [-1, 3], samples: [], maxObservedError: 0, lipschitz: 0, claimedBound: 0.25, nominalSpacing: 0.5 },
      expected: "unknown",
      feedback: "No sample anchors the error level. Even L = 0 only says error is constant, not what that constant is. The placeholder observed maximum supplies no evidence, so return unknown."
    },
    // I8 (assessment-02), added 2026-10-08: one report that needs several rules at once. It comes last, so a
    // submission recorded on the first eight reports keeps its roster (state.mjs, review.mjs).
    {
      id: "transfer-combined",
      title: "Unsorted, repeated and decided at an endpoint",
      run: { domain: [0, 10], samples: [9, 2, 2, 5], maxObservedError: 0.25, lipschitz: 0.125, claimedBound: 0.5, nominalSpacing: 20 },
      expected: "pass",
      feedback: "Sort to [2, 2, 5, 9]. The left end is 2 from the nearest sample, and half the gap from 5 to 9 is also 2, so the radius is 2. The bound is 0.25 + 0.125 × 2 = 0.5, equal to the claim, so it passes. The nominal spacing of 20 describes a plan, not these samples."
    }
  ];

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
        let results = cases.map((item, index) => {
          let row = data.results[index], actual = ["pass", "fail", "unknown"].includes(row?.actual) ? row.actual : null;
          return { id: item.id, actual, expected: item.expected, ...actual ? {} : { error: String(row?.error ?? "Invalid return value").slice(0, 300) } };
        });
        finish({ results, passed: results.every((row) => row.actual === row.expected && !row.error) });
      }, worker.postMessage({ code, freshPerCase, runs: cases.map((item) => structuredClone(item.run)) });
    });
  }

  // version.mjs
  var build = "3c152fe4eb1ebeee99b655d7077258ddffa0a2155d8fb1ca4f5dd9c43a4f0db5";

  // content.mjs
  var sections = [
    { title: "Choosing the next experiment", intro: "A settings service returns an old value after a write. Choose a check that distinguishes stale cached data from a failed write, then use the result to decide what to inspect next. No coding is needed; the JavaScript lab is optional.", paragraphs: [
      "Start with a problem you may have seen yourself. You change a saved setting, such as turning notifications off, and the app says it worked. You refresh the page and the old value comes back. Three words describe what might have gone wrong. A write is saving a new value. Storage is the permanent record where saved values live. A cache is a fast temporary copy of a value, kept so most reads don’t have to reach storage. A cached copy is stale when it is out of date. Invalidation and expiry are the two ways that copy goes away: it is cleared on purpose, or it times out. The overview introduced a checker, a test you trust to say pass or fail. Here you choose the check that tells two explanations apart.",
      "A useful investigation identifies an uncertainty that matters, runs a check that can distinguish competing explanations, and uses the result to choose the next action. Sometimes that means asking a helper, such as an AI coding agent, for a second look. When the next step is already supported, continuing the work is enough.",
      "Suppose a settings service returns an old value after a write. For this exercise, the only two candidate explanations are a stale cache and a write that never reached storage. Restarting the service and retrying the write could make the symptom disappear under either explanation, so it wouldn’t tell you which explanation is right.",
      "A useful experiment separates those explanations. You can write one value, read storage directly, and compare it with the cached response for the same request. If storage has the new value while the cache has the old one, you’ve narrowed the repair to the cache path. If both are old, changing cache expiry probably won’t help.",
      "Write down the decision before choosing the check. “Improve reliability” leaves almost any activity looking useful. “Decide whether to inspect cache invalidation or the write path” tells you which observation matters."
    ] },
    { title: "Checking what the evidence covers", intro: "A report claims that a few zero-error measurements guarantee a small error everywhere. Predict whether the sample locations support that claim, then reveal the bound and compare it with your prediction.", paragraphs: [
      "A numerical routine has zero measured error at several inputs. The report claims its error stays at or below 0.2 everywhere between 0 and 1. For this exercise, assume the error can change by at most one unit for each unit of distance. That assumption limits how much can happen between measurements.",
      "The points below are the inputs that were checked. Predict whether those observations support the claim, then reveal the largest error still allowed between them. Moving the samples gives you a different experiment with the same number of checks."
    ] },
    { title: "Using help and comparing changes", intro: "Write instructions for a helper to check the sampling report, then choose which proposed check to verify. You will also compare results from a proposed instruction change and decide what they establish.", paragraphs: [
      "Suppose you send a helper the sampling report from the previous section. “Find why the sampling library is broken” nudges it toward a diagnosis before it has seen the evidence. A more useful packet includes the required bound, the actual sample locations and the observed errors, then asks what those inputs establish.",
      "Ask for something you can check, such as a small counterexample or a calculation of the largest unobserved gap. A second opinion becomes useful when you can connect it to the decision you’re making. Starting the helper without your earlier discussion removes one way your view can steer it. It can still make your mistake, for example by trusting the same report."
    ] },
    { title: "Building a coverage probe", intro: "Optional code lab: write a small JavaScript function that checks whether a report supports its claimed error bound. Try this if you want to implement the reasoning from the coverage exercise. You can use the investigation method without completing this lab.", paragraphs: [
      "The starter assumes the samples are evenly spaced. Run it first and inspect which reports it accepts incorrectly. Your replacement should use the locations in each report, so changing a label like “dense sampling” can’t change its verdict.",
      "The checks compare your output with the course contract. They include valid reports as well as unsupported claims, because a probe that rejects everything would prevent good work too. Cases with missing evidence check whether your probe can recognize when it lacks the inputs needed to decide."
    ] },
    { title: "Trying unfamiliar reports", intro: "Optional code lab: submit your current probe before looking at the fresh cases. This preserves a first attempt that can be compared with later repairs.", paragraphs: [
      "Write what your rule establishes and which assumptions it needs. You can use a coding agent, an AI helper that writes or edits code, but record that help so someone reading the result can understand how you got there.",
      "Once a fresh case has helped you repair the code, it becomes practice material. A repaired pass shows that the repair handles that case. A later claim about transfer needs another unfamiliar case."
    ] },
    { title: "Deciding what to do next", intro: "Try the method on a scheduling decision, then plan a small investigation for your own work. You don’t need to write code or use any named workflow to use what you’ve learned.", paragraphs: [
      "Start with a decision you need to make. Name the uncertainty that could change it, the explanations still in play, and the observation that would distinguish them. Choose the smallest check that can produce that observation.",
      "Before running the check, write what you expect under each explanation and what you’ll do with each result. An inconclusive result can call for a different experiment. A decisive failure can be enough to hold a proposed change, even while its cause remains unknown.",
      "Set a limit on the investigation: time, calls, cases or another resource you can count. At that limit, say what you know and choose whether the next check is worth its cost. Stopping an unsupported rollout and stopping all investigation are different decisions."
    ] }
  ], activities = {
    decision: { prompt: "You have time for one check before choosing which path to inspect. What would you run?", options: [["paired", "Write one value, then read it from storage and from the cache"], ["restart", "Restart the service, repeat the write and read the value back"], ["repeat", "Repeat the cached read a hundred times and count the old values"]], correct: "paired", feedback: {
      restart: "The restart changes several things at once. A fresh response afterward could fit either explanation, so it gives little direction for the repair.",
      paired: "Storage returns the new value while the cache returns the old one. If you assume, as the service promises, that a save finishes before it reports success, this rules out a lost write for this request and points you toward the cache path. Other failures still need their own checks.",
      repeat: "All hundred cached reads are old. Repeating a measurement can show consistency, but these reads still don’t tell you whether storage has the new value."
    } },
    helper: { prompt: "A helper returns these proposals. Which gives you something useful to verify first?", options: [["count", "Add samples until the planned spacing between samples is small enough for the claimed bound"], ["vote", "Give the report to two more helpers and compare their separate verdicts"], ["gap", "Compute the actual gaps and build an error curve that fits every observation"]], correct: "gap", feedback: {
      count: "Additional samples could help, but their placement matters. Adding them beside existing points can leave the same unobserved gap.",
      gap: "The proposed construction can be checked against every observation and the rate-of-change limit. If it exceeds the claimed bound, the report’s guarantee is unsupported. Verify both conditions before accepting the helper’s conclusion.",
      vote: "Agreement doesn’t establish the bound. The helpers could all be relying on the planned spacing instead of where the samples actually are."
    } },
    comparison: { prompt: "What can this comparison support?", options: [["better", "The new guidance helps: with it, the agents solved 10 of 10 tasks where they had solved 8"], ["tie", "No gain is shown at equal effort, and the larger run lacks a control given the same effort"], ["useless", "The new guidance has no effect, so it can be left out for other kinds of task as well"]], correct: "tie", feedback: {
      better: "The equal-effort conditions tie. The extra-helper run used more resources, so it doesn’t isolate the effect of the new guidance.",
      tie: "The observed outcomes support a tie at equal effort. To investigate the larger run, give ordinary work comparable total resources and use fresh tasks. A small selected sample still limits the conclusion.",
      useless: "A tie on these tasks doesn’t settle usefulness elsewhere. It gives you a reason to keep the current guidance while looking for a task where the proposed change could make a difference."
    } },
    transfer: { prompt: "A candidate scheduler finishes a benchmark of ten short jobs sooner than the current scheduler. Under the supported load, the service also promises that every ready job will start within five seconds. Which next step could change the rollout decision?", options: [["mixed", "Hold the rollout and run both schedulers on one stream of long jobs and arriving short jobs"], ["swap", "Replace the current scheduler, since the candidate finished the ten-job benchmark sooner"], ["repeat", "Repeat the short-job benchmark a hundred times to confirm that the candidate’s lead is stable"]], correct: "mixed", feedback: {
      swap: "Faster short jobs do not establish the wait-time promise for long jobs. The benchmark leaves out a condition that could reverse the rollout decision.",
      mixed: "Use an identical arrival stream within the supported load and record when each ready job starts. A clean bounded run would only support the tested workload; it would not prove that no job can ever wait too long.",
      repeat: "Repeating the short-job benchmark can tell you whether its timing is stable. It still leaves the long-job wait untested. Change the workload to inspect the missing obligation before spending more effort on the same question."
    } },
    // I4: applies the coverage radius to a new layout. Numbers follow from the stated samples (cases.test.mjs).
    coverageApply: { prompt: "A second report checks the same kind of routine on the interval from 0 to 1. It measured zero error at 0, 0.5 and 1, and the same rate limit applies: error changes by at most one unit per unit of distance. It claims the error stays at or below 0.2 everywhere. Does the evidence support that claim?", options: [["eighth", "Yes: between three zero-error samples, the largest error that still fits is 0.125"], ["quarter", "No: the gap midpoints are 0.25 from a sample, so an error of 0.25 still fits"], ["half", "No: each gap is 0.5 wide, so an error of 0.5 still fits between the samples"]], correct: "quarter", feedback: {
      eighth: "A quarter of each gap is 0.125, but the hardest point is the midpoint, half a gap from the nearest sample. That distance is 0.25, so an error of 0.25 still fits and the claim is unsupported.",
      quarter: "The midpoints 0.25 and 0.75 are each 0.25 from the nearest sample, and both ends were measured. With zero measured error and a rate limit of one, an error of 0.25 still fits, which is above 0.2.",
      half: "The conclusion holds, but the distance is too large. Every point is within half a gap of a sample, so the largest distance is 0.25, not 0.5. An error of 0.25 still fits, which is above 0.2."
    } },
    holdDecision: { prompt: "Test result on the same supported arrival stream. The candidate’s log lists five long jobs as ready time → start time, in seconds: L1 0 → 1.5, L2 4 → 7.5, L3 9 → 12, L4 15 → 21.5, L5 22 → 25. Short jobs waited 1 second on average with the candidate and 2 with the current scheduler. Which decision does this log support?", options: [["meanHold", "Hold the rollout, because the long jobs wait more than five seconds on average"], ["meanPass", "Approve the rollout, because the long jobs wait less than five seconds on average"], ["hold", "Hold the rollout, because one long job waited more than five seconds to start"]], correct: "hold", feedback: {
      meanHold: "The five waits are 1.5, 3.5, 3, 6.5 and 3 seconds, so the mean is 3.5, inside the limit. Holding is right for a different reason: the promise covers every ready job, and L4 waited 6.5 seconds.",
      meanPass: "The promise covers every ready job, not the average. L4 was ready at 15 seconds and started at 21.5, a 6.5-second wait. A low mean cannot cancel one broken promise.",
      hold: "L4 was ready at 15 seconds and started at 21.5, a 6.5-second wait, so this run is enough to hold the candidate under the stated promise. It does not explain the cause or show how often it happens. A further investigation should answer a new decision, such as whether a repair removes this wait without losing the shorter waits."
    } }
  }, retiredActivities = {
    stopping: { retired: "Replaced on 2026-10-08 by holdDecision: the earlier stem compared one stated number with the limit.", prompt: "Authored test result: on the same supported arrival stream, a long job is ready at time 0. The current scheduler starts it at 2 seconds; the candidate has not started it at 6 seconds. Short jobs average 1 second of wait with the candidate and 2 with the current scheduler. What should you do now?", options: [["hold", "Hold the candidate rollout: the long-job wait already violates the five-second promise"], ["average", "Keep tuning for shorter average waits before deciding whether the candidate is acceptable"], ["helpers", "Ask more helpers to vote on whether the speedup outweighs the wait"]], correct: "hold", feedback: {
      hold: "The ready job has waited more than five seconds, so this observation is enough to hold the candidate under the stated contract. It does not prove the job would wait forever or explain the cause. A further investigation should answer a new decision, such as whether a repair fixes this failure without losing the required behavior.",
      average: "A lower average can hide an individual job that violates the promise. More short-job wins cannot remove the observed failure. Hold this rollout first, then choose a bounded check if you need to investigate a repair.",
      helpers: "The observed wait already settles whether this candidate meets the stated promise. Agreement cannot change that evidence. A helper could inspect the cause or test a repair, but another opinion is not needed to hold the rollout."
    } }
  };

  // state.mjs
  var notebookKey = "ivy:boost-lab:notebook", journalKeys = ["decision", "hypotheses", "helperPacket", "helperDisposition", "comparisonReason", "amendment", "applicability", "falsifier", "conclusion", "recall", "stoppingReason", "ownDecision", "ownExperiment", "ownPredictions", "ownStopRule"], choiceKeys = ["decision", "helper", "comparison", "transfer", "stopping"], addedJournalKeys = ["holdReason", "coverageReason"], addedChoiceKeys = ["holdDecision", "coverageApply"], text = (value, max) => typeof value == "string" && value.length <= max;
  function shape(value, required, optional = []) {
    return !value || typeof value != "object" || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype ? !1 : required.every((key) => Object.hasOwn(value, key)) && Object.keys(value).every((key) => required.includes(key) || optional.includes(key));
  }
  function help(value) {
    return shape(value, ["hints", "ai"]) && Number.isSafeInteger(value.hints) && value.hints >= 0 && value.hints <= 1e4 && typeof value.ai == "boolean";
  }
  var earlierTransferRosterLength = 8, rostersFor = (cases) => cases === transferCases ? [cases, cases.slice(0, earlierTransferRosterLength)] : [cases];
  function attempt(value, cases) {
    return rostersFor(cases).some((roster) => attemptOn(value, roster));
  }
  function attemptOn(value, cases) {
    return value === null ? !0 : !shape(value, ["code", "codeHash", "explanation", "assistance", "results", "passed"], ["error"]) || !text(value.code, 2e4) || typeof value.codeHash != "string" || !/^[a-f0-9]{64}$/.test(value.codeHash) || !text(value.explanation, 4e3) || !help(value.assistance) || !Array.isArray(value.results) || typeof value.passed != "boolean" ? !1 : Object.hasOwn(value, "error") ? text(value.error, 1e3) && value.error.trim().length > 0 && value.results.length === 0 && !value.passed : value.results.length !== cases.length ? !1 : value.results.every((row, index) => !shape(row, ["id", "actual", "expected"], ["error"]) || row.id !== cases[index].id || row.expected !== cases[index].expected ? !1 : Object.hasOwn(row, "error") ? row.actual === null && text(row.error, 300) && row.error.trim().length > 0 : ["pass", "fail", "unknown"].includes(row.actual)) && value.passed === value.results.every((row) => row.actual === row.expected && !Object.hasOwn(row, "error"));
  }
  function choice(value) {
    return value === null ? !0 : shape(value, ["choice", "reason"]) && text(value.choice, 80) && value.choice.trim().length > 0 && text(value.reason, 4e3);
  }
  function history(value, validate) {
    return shape(value, ["first", "latest"]) && validate(value.first) && validate(value.latest);
  }
  function warmup(value) {
    if (value === null) return !0;
    if (!shape(value, ["visual", "layout", "prediction", "checked", "radius", "bound", "completed"]) || value.visual !== "boost-coverage-gap" || !["clustered", "uniform"].includes(value.layout) || ![null, "supported", "unsupported"].includes(value.prediction) || typeof value.checked != "boolean") return !1;
    let radius = value.layout === "clustered" ? 0.499 : 1 / 6;
    if (value.radius !== radius || value.bound !== radius || value.checked && value.prediction === null) return !1;
    let correct = value.prediction === (radius <= 0.2 ? "supported" : "unsupported");
    return value.completed === (value.checked && correct);
  }
  function validateLearningEvidence(value) {
    if (!shape(value.journal, journalKeys, addedJournalKeys) || !Object.values(value.journal).every((entry) => text(entry, 4e3))) throw new Error("journal must contain the named text fields, each at most 4000 characters");
    if (!shape(value.choices, choiceKeys, addedChoiceKeys) || !Object.values(value.choices).every((entry) => history(entry, choice))) throw new Error("choices must contain the activity histories with bounded choice and reason text");
    if (!history(value.warmup, warmup) || value.warmup.first !== null && !value.warmup.first.checked) throw new Error("warmup must contain valid first and latest coverage predictions; a first prediction must be checked");
  }
  function validRecord(value, build2) {
    if (!shape(value, ["version", "course", "curriculum", "build", "code", "explanation", "assistance", "practice", "challenge", "stage", "warmup", "journal", "choices"], ["carriedFrom", "history"]) || value.version !== 1 || value.course !== "boost-lab" || value.curriculum !== "boost-lab-v1" || value.build !== build2 || Object.hasOwn(value, "carriedFrom") && !(text(value.carriedFrom, 128) && value.carriedFrom.trim().length > 0) || !text(value.code, 2e4) || !text(value.explanation, 4e3) || !help(value.assistance) || !Number.isInteger(value.stage) || value.stage < 0 || value.stage > 5 || value.history !== void 0 && !validFoundationHistory(value.history) || !shape(value.challenge, ["first", "latest"])) return !1;
    try {
      validateLearningEvidence(value);
    } catch {
      return !1;
    }
    return attempt(value.practice, practiceCases) && attempt(value.challenge.first, transferCases) && attempt(value.challenge.latest, transferCases);
  }
  var committed = (record2) => [...Object.values(record2.choices), record2.warmup, record2.challenge].filter((history2) => history2.first).length, written = (record2) => [...Object.values(record2.journal), record2.explanation].filter((value) => value.trim()).length, recordedWork = (record2) => committed(record2) + written(record2) + (record2.practice ? 1 : 0) + (record2.code === starterCode ? 0 : 1), notebooks = carriedNotebooks({ prefix: "ivy:boost-lab:", valid: validRecord, work: recordedWork }), savedRecord = notebooks.saved, legacyRecord = notebooks.earlier, untouchedRecord = (record2) => recordedWork(record2) === 0 && !record2.warmup.latest && Object.values(record2.choices).every((history2) => !history2.latest) && !record2.challenge.latest && !record2.assistance.hints && !record2.assistance.ai;
  function importRecord(current, raw, build2) {
    if (!validRecord(current, current?.build)) throw Error("The current notebook is invalid.");
    if (!untouchedRecord(current)) throw Error("This browser already holds work. Import into an empty notebook.");
    try {
      let packet = JSON.parse(raw);
      if (!/^[a-f0-9]{64}$/.test(packet.codeHash)) throw Error("Missing code digest.");
      let { codeHash: codeHash2, ...saved } = packet;
      if (Object.hasOwn(saved, "stage")) throw Error("Unexpected navigation state.");
      return savedRecord(JSON.stringify({ ...saved, stage: 0 }), build2).record;
    } catch {
      throw Error("That file is not work exported from this practice page. Nothing was changed.");
    }
  }
  var MAX_HISTORY = 100;
  function validFoundationHistory(history2) {
    return !Array.isArray(history2) || history2.length > MAX_HISTORY || JSON.stringify(history2).length > 8e5 ? !1 : history2.every((entry) => !entry || typeof entry != "object" || !text(entry.at, 40) || !text(entry.build, 128) ? !1 : entry.type === "choice" || entry.type === "warmup" ? shape(entry, ["type", "id", "at", "build", "question", "answer", "assistance"]) && text(entry.id, 80) && help(entry.assistance) && (entry.type === "choice" ? choice(entry.answer) : warmup(entry.answer)) && entry.question && JSON.stringify(entry.question).length < 2e4 : entry.type === "code-start" ? shape(entry, ["type", "id", "kind", "at", "build", "code", "codeHash", "explanation", "assistance", "question", "exposure"]) && text(entry.id, 80) && ["practice", "challenge"].includes(entry.kind) && text(entry.code, 2e4) && /^[a-f0-9]{64}$/.test(entry.codeHash) && text(entry.explanation, 4e3) && help(entry.assistance) && ["practice", "initial", "revealed-case-rerun"].includes(entry.exposure) && entry.question && JSON.stringify(entry.question).length < 5e4 : entry.type === "code-result" ? shape(entry, ["type", "id", "at", "build", "result"], ["discarded"]) && text(entry.id, 80) && (entry.discarded === void 0 || typeof entry.discarded == "boolean") && history2.some((start) => start.type === "code-start" && start.id === entry.id && attempt({ code: start.code, codeHash: start.codeHash, explanation: start.explanation, assistance: start.assistance, ...entry.result }, start.kind === "practice" ? practiceCases : transferCases)) : !1);
  }
  function appendFoundationHistory(record2, entry) {
    if (entry.type === "code-start" && (record2.history?.length ?? 0) >= MAX_HISTORY - 1) throw Error("Export this notebook before another run; space is reserved for its result.");
    let history2 = [...record2.history ?? [], structuredClone(entry)];
    if (history2.length > MAX_HISTORY || JSON.stringify(history2).length > 8e5) throw Error("This notebook has reached its history limit. Export it before starting another notebook. Nothing earlier was removed.");
    record2.history = history2;
  }

  // <stdin>
  function observeAnalyticsCheck(activity2, token, verdict2) {
    verdict2?.error || verdict2?.passed !== !0 && verdict2?.passed;
  }
  var main = document.getElementById("main"), storage = document.getElementById("storage"), record = { version: 1, course: "boost-lab", curriculum: "boost-lab-v1", build, code: starterCode, explanation: "", assistance: { hints: 0, ai: !1 }, practice: null, challenge: { first: null, latest: null }, warmup: { first: null, latest: null }, stage: 0, journal: Object.fromEntries([...journalKeys, ...addedJournalKeys].map((k) => [k, ""])), choices: Object.fromEntries([...choiceKeys, ...addedChoiceKeys].map((k) => [k, { first: null, latest: null }])) }, lastSaved = null, saving = !0, stale = !1, arrival = "", currentPractice = null, currentBaseline = null, currentChallenge = null, revision = 0, busy = !1, dispose = () => {
  };
  function withAddedKeys(value) {
    for (let key of addedJournalKeys) value.journal[key] ??= "";
    for (let key of addedChoiceKeys) value.choices[key] ??= { first: null, latest: null };
    return value;
  }
  var el = (tag, text2, parent = main, className = "") => {
    let node = document.createElement(tag);
    return text2 !== void 0 && (node.textContent = text2), node.className = className, className === "status" && node.setAttribute("role", "status"), parent.append(node), node;
  };
  function button(text2, action, parent = main, className = "") {
    let node = el("button", text2, parent, className);
    return node.addEventListener("click", action), node;
  }
  function load() {
    try {
      lastSaved = localStorage.getItem(notebookKey);
      let found = lastSaved === null ? legacyRecord(Object.entries(localStorage), build) : savedRecord(lastSaved, build);
      if (!found) return;
      record = withAddedKeys(found.record), found.carried && (arrival = "Your work from an earlier version of this course was carried over."), storage.textContent = "Previous work restored. Run checks again to verify current behavior.";
    } catch {
      saving = !1, storage.textContent = "Existing browser data could not be read. It is preserved. Export this session before leaving.";
    }
  }
  function staleNotice() {
    let note = el("div", void 0, main, "notice");
    note.id = "stale", note.setAttribute("role", "alert"), el("p", "This tab is out of date. Nothing new is saved or recorded. Reload to continue from the saved notebook.", note), button("Reload this tab", () => location.reload(), note), main.prepend(note);
  }
  function canRecord(status) {
    let ready = writer.check();
    return !ready && status && (status.textContent = "Not recorded. Saving is unavailable. Export your work before reloading."), ready;
  }
  var writer, transactions;
  function initializeWriter() {
    writer = notebookWriter({ key: notebookKey, previous: lastSaved, enabled: saving, onState: (state) => {
      saving = state.status !== "readonly", storage.dataset.state = state.status, state.reason !== "unreadable" && (storage.textContent = storageMessage(state)), stale = state.reason === "conflict", stale && !document.getElementById("stale") && staleNotice();
    } }), transactions = notebookTransactions({ writer, read: () => record, replace: (next2) => {
      record = next2;
    } });
  }
  function save() {
    return transactions.save();
  }
  function importNotebook() {
    if (!untouchedRecord(record)) return;
    let input = el("input");
    input.type = "file", input.accept = ".json,application/json", input.id = "import-file", input.hidden = !0, button("Import notebook", () => input.click());
    let status = el("p", "", main, "status");
    input.addEventListener("change", async () => {
      let file = input.files[0];
      if (file) {
        if (file.size > 1e6) {
          status.textContent = "That file is too large. Nothing was changed.";
          return;
        }
        try {
          let raw = await file.text();
          input.value = "";
          let imported = importRecord(record, raw, build);
          if (await codeHash(imported.code) !== JSON.parse(raw).codeHash) throw Error("The file’s code does not match its digest. Nothing was changed.");
          if (!canRecord(status)) return;
          if (!await transactions.commit((current) => withAddedKeys(importRecord(current, raw, build)))) {
            status.textContent = "Import remains in memory only. Export it before closing.";
            return;
          }
          currentPractice = null, currentBaseline = null, currentChallenge = null, arrival = "Your notebook was read from the file you chose. Saved checks are history; rerun them for this session.", navigate(0);
        } catch (error) {
          status.textContent = error.message;
        }
      }
    });
  }
  function invalidate() {
    revision++, currentPractice = null, currentBaseline = null, currentChallenge = null, save();
  }
  async function commitEvidence(history2, attempt2, id, question = activities[id]) {
    if (transactions.active || !canRecord()) return !1;
    let changed = Object.entries(attempt2).some(([name, value]) => history2.latest?.[name] !== value);
    try {
      let saved = await transactions.commit((next2) => {
        appendFoundationHistory(next2, { type: id === "coverage-v1" ? "warmup" : "choice", id, at: (/* @__PURE__ */ new Date()).toISOString(), build, question: structuredClone(question), answer: attempt2, assistance: structuredClone(next2.assistance) });
        let target = id === "coverage-v1" ? next2.warmup : next2.choices[id];
        return target.first ??= structuredClone(attempt2), target.latest = structuredClone(attempt2), next2;
      });
      return saved && changed && (revision++, currentChallenge = null), saved;
    } catch (error) {
      return storage.textContent = error.message, !1;
    }
  }
  function heading(index) {
    let section = sections[index], core = [0, 1, 2, 5].indexOf(index);
    el("p", core < 0 ? `Evidence / optional code lab ${index - 2} of 2` : `Evidence / ${core + 1} of 4`, main, "eyebrow"), el("h1", section.title), el("p", section.intro, main, "lede");
  }
  function prose(index, start = 0, end) {
    sections[index].paragraphs.slice(start, end).forEach((text2) => el("p", text2));
  }
  function navigate(stage) {
    if (!busy) {
      if (dispose(), dispose = () => {
      }, main.replaceChildren(), record.stage = stage, stale && staleNotice(), arrival) {
        let note = el("p", arrival, main, "notice");
        note.id = "arrival", note.setAttribute("role", "status");
      }
      document.querySelectorAll("[data-stage]").forEach((node) => {
        node.removeAttribute("aria-current"), Number(node.dataset.stage) === stage && node.setAttribute("aria-current", "step");
      }), [decision, inspect, helpers, writeGrader, challenge, debrief][stage](), save(), main.focus({ preventScroll: !0 }), window.scrollTo(0, 0);
    }
  }
  function next(label, stage) {
    button(label, () => navigate(stage), main, "primary");
  }
  function journalField(key, label, parent = main) {
    el("label", label, parent).htmlFor = key;
    let input = el("textarea", void 0, parent, "reason");
    return input.id = key, input.maxLength = 4e3, input.value = record.journal[key], input.addEventListener("input", () => {
      record.journal[key] = input.value, revision++, currentChallenge = null, save();
      let status = document.getElementById("evidence-status");
      status && (status.textContent = "Notes changed. Saved results remain history; rerun the same revealed cases to bind a result to this version.");
    }), input;
  }
  function verdict(item, choice2) {
    if (!item.feedback[choice2]) return "Saved for review.";
    if (choice2 === item.correct) return `✓ Supported. ${item.feedback[choice2]}`;
    let supported = item.options.find(([value]) => value === item.correct)[1];
    return `✗ Not supported. ${item.feedback[choice2]} The supported choice: ${supported}.`;
  }
  function activity(id, reasonKey, onCommit) {
    let item = activities[id], panel = el("section", void 0, main, "activity");
    el("p", item.prompt, panel, "stem");
    let group = el("fieldset", void 0, panel);
    el("legend", "Choose one experiment or conclusion", group);
    for (let [value, title] of item.options) {
      let label = el("label", void 0, group, "check-label"), radio = el("input", void 0, label);
      radio.type = "radio", radio.name = id, radio.value = value, radio.checked = record.choices[id].latest?.choice === value, el("span", title, label);
    }
    let reasonLabel = { holdDecision: "Which observation supports your decision, and what does it leave unknown?", coverageApply: "Which distance did you compare with 0.2, and how did you find it?" }[id] ?? "What do you expect to learn, and how would that change your next action?";
    journalField(reasonKey, reasonLabel + " (optional)", panel);
    let feedback = el("p", "", panel, "status");
    return button("Commit my choice and inspect the result", async () => {
      let choice2 = group.querySelector("input:checked")?.value;
      if (!choice2) {
        feedback.textContent = "Choose an option.";
        return;
      }
      !canRecord(feedback) || !await commitEvidence(record.choices[id], { choice: choice2, reason: record.journal[reasonKey] }, id) || (feedback.textContent = verdict(item, choice2), onCommit?.());
    }, panel, "primary"), record.choices[id].latest && (feedback.textContent = `Previous attempt: ${verdict(item, record.choices[id].latest.choice)}`), panel;
  }
  function decision() {
    heading(0), importNotebook();
    let studio = el("p", void 0, main, "note"), link = el("a", "Open the build-planner project", studio);
    link.href = "studio.html", prose(0, 0, 3), el("p", "Additional practice beside the main course; this page is optional. Four short investigations, with no coding or AI account required, end with a plan for a problem of your own. An optional JavaScript lab lets you build the numerical probe afterward.", main, "note"), el("p", "The service promises that a save finishes before it reports success, so a direct read from storage right afterward shows the new value. The cache holds a copy of the value. A cached read can be stale if invalidation, the step that clears an outdated copy, fails."), journalField("hypotheses", "What result would you expect under each explanation?");
    let panel = activity("decision", "decision", () => workedExplanation(panel));
    record.choices.decision.latest && workedExplanation(panel), next("Continue to the sampling report", 1);
  }
  function workedExplanation(panel) {
    if (document.getElementById("worked-explanation")) return;
    let discussion = el("details");
    discussion.id = "worked-explanation", el("summary", "Read the worked explanation", discussion), sections[0].paragraphs.slice(3).forEach((text2) => el("p", text2, discussion)), panel.after(discussion);
  }
  function inspect() {
    heading(1), prose(1);
    let frame = el("iframe");
    frame.src = "coverage.html", frame.title = "Predict whether sample locations support an error guarantee";
    let lifetime = new AbortController(), observer;
    frame.addEventListener("load", () => {
      let resize = () => {
        frame.style.height = `${Math.ceil(frame.contentDocument.body.getBoundingClientRect().height) + 2}px`;
      };
      observer = new ResizeObserver(resize), observer.observe(frame.contentDocument.body), resize(), frame.contentWindow.ivySavePrediction = async (state) => {
        if (lifetime.signal.aborted || !canRecord(status)) return !1;
        let saved = await commitEvidence(record.warmup, state, "coverage-v1", frame.contentWindow.ivyQuestion());
        return status.textContent = saved ? "Prediction recorded. Compare the gap in the plot with your prediction, then try the other sample arrangement." : "Prediction could not be saved. The bound remains withheld; export your work.", saved;
      };
    }, { signal: lifetime.signal });
    let status = el("p", "Your prediction is separate from the code assessment.", main, "status");
    dispose = () => {
      lifetime.abort(), observer?.disconnect();
    };
    let explanation = el("details");
    el("summary", "How the bound follows from the picture", explanation), el("p", "Start at a measured point. If error can grow at most one unit per unit of distance, a point 0.1 away can have at most 0.1 additional error. Between two samples, the hardest point to constrain is their midpoint, because that’s where the nearer sample is farthest away. At an unchecked end of the domain, use the whole distance to the nearest sample.", explanation), el("p", "That largest distance is the coverage radius. If the maximum observed error is M and the rate limit is L, the conservative bound is M + L × radius. “Lipschitz constant” is the mathematical name for this rate limit. Without an established value for L, observations alone don’t supply a guarantee between the samples.", explanation), el("p", "A bound above the requested limit means this rule can’t support the guarantee. It doesn’t establish that the real routine violates the limit. A compatible error curve is a counterexample to the inference, not a measurement of the routine.", explanation), activity("coverageApply", "coverageReason"), el("h2", "Checking the checker"), el("p", "An evaluator that accepts every confident report will produce false passes: it passes reports whose claim is wrong. One that rejects every report will discard valid work. Check both directions with a known valid example and a planted defect. Include missing evidence so the checker has a reason to return unknown."), next("Continue to helper work", 2);
  }
  function helpers() {
    heading(2), prose(2), journalField("helperPacket", "Write the packet you would give a fresh helper. Include the outcome, raw inputs, allowed work and a checkable return."), activity("helper", "helperDisposition"), el("h2", "Comparing a proposed instruction"), el("p", "Imagine you add “look for gaps in the observations” to a helper instruction. These are example results, written for this exercise, from the same ten development tasks. The first two conditions use the same model, tools and feedback allowance. Effort includes helper calls, selection and repair.");
    let table = el("table"), head = el("tr", void 0, el("thead", void 0, table));
    ["Condition", "Correct tasks", "Effort units"].forEach((text2) => {
      el("th", text2, head).scope = "col";
    });
    let body = el("tbody", void 0, table);
    for (let row of [["Existing guidance", "8 / 10", "12"], ["Proposed guidance", "8 / 10", "12"], ["Proposed + extra helpers", "10 / 10", "36"]]) {
      let tr = el("tr", void 0, body);
      row.forEach((text2, i) => {
        let cell = el(i ? "td" : "th", text2, tr);
        i || (cell.scope = "row");
      });
    }
    activity("comparison", "comparisonReason"), el("p", "More successful work can justify using a larger budget when the outcome is worth it. To attribute the gain to the wording, however, ordinary effort needs a comparable allowance. Trying many instructions on these ten tasks would also turn them into selection data, so a later evaluation needs unfamiliar tasks.");
    let research = el("details");
    el("summary", "How this relates to program-search research", research), el("p", "FunSearch uses generated programs, automated evaluation and a diverse program pool to guide later proposals. AlphaEvolve extends the approach to evolving larger programs. AlphaDev uses trained reinforcement learning to build assembly algorithms. They make different choices about the search space and evaluator. Keeping a checked baseline and testing executable candidates is a useful adaptation to try, but a short investigation doesn’t reproduce these systems or inherit their results.", research), next("Apply the method to a new problem", 5), button("Optional: build the coverage probe", () => navigate(3), main, "quiet-button");
  }
  function contract() {
    let panel = el("section", void 0, main, "contract");
    el("h2", "The probe you’re writing", panel), el("p", gradingContract.introduction, panel);
    let list = el("ol", void 0, panel);
    gradingContract.rules.forEach((rule, index) => {
      el("li", rule, list).id = "contract-rule-" + (index + 1);
    });
    let details = el("details", void 0, panel);
    el("summary", "Input shape and assumptions", details), el("pre", JSON.stringify(practiceCases[0].run, null, 2), details), el("p", gradingContract.guarantees, details, "note");
  }
  function editor() {
    el("label", "Your probe, in JavaScript", main).htmlFor = "code";
    let input = el("textarea", void 0, main, "editor");
    input.id = "code", input.spellcheck = !1, input.maxLength = 2e4, input.value = record.code, input.addEventListener("input", () => {
      record.code = input.value, invalidate(), document.getElementById("run-status").textContent = "Probe changed. Check it again to get results for this version.", document.getElementById("results").replaceChildren();
    });
  }
  var probeHints = [
    "Sort a copy of the sample locations. Why this helps: the nominal spacing field cannot tell you where the samples are.",
    "Check both domain edges as well as half of each internal gap. Why this helps: an unmeasured edge has only one nearby sample, so its whole distance counts.",
    'Sibling step: a report includes samples and an observed error above its claim, but no rate limit. Return "fail" at the observed-error check; a missing rate limit cannot erase an observed violation. Why this helps: it shows the order in which the contract’s rules apply.'
  ];
  function writeGrader() {
    heading(3), prose(3), contract(), editor();
    let actions = el("div", void 0, main, "actions"), run = button("Compare both rules on 6 practice reports", async () => {
      await check("practice", run), updateHintGate();
    }, actions, "primary");
    button("Show a hint", async () => {
      busy || transactions.active || await transactions.commit((next2) => (next2.assistance.hints = Math.min(next2.assistance.hints + 1, 1e4), next2)) && (revision++, currentChallenge = null, document.getElementById("hint").textContent = probeHints[Math.min(record.assistance.hints - 1, probeHints.length - 1)], updateHintGate());
    }, actions, "quiet-button");
    let hintButton = actions.lastChild, lastHintNote = el("p", "The last hint, which outlines the order of the rules, opens after you run the practice checks once.", main, "note");
    function updateHintGate() {
      hintButton.hidden = record.assistance.hints === probeHints.length - 1 && !record.practice, lastHintNote.hidden = !hintButton.hidden;
    }
    updateHintGate(), el("p", "", main, "feedback").id = "hint", el("p", currentPractice?.passed ? "This probe passed practice in the current session." : "The checks run locally. No model call is made.", main, "status").id = "run-status";
    let results = el("div");
    results.id = "results", currentPractice && renderResults(currentPractice, practiceCases, results), next(record.challenge.first ? "Return to the revealed reports" : "Try the initially unshown reports", 4);
  }
  function challenge() {
    heading(4), record.challenge.first && (document.querySelector("h1").textContent = "Repairing the revealed reports", document.querySelector(".lede").textContent = "Run your revised probe on the same fixed report set. This is repair practice; a fresh assessment needs different reports."), prose(4), currentPractice?.passed || (el("p", "Run and pass practice with your current probe first; this is recommended, not required. Saved results remain history until you rerun the checks.", main, "note"), button("Return to practice", () => navigate(3), main, "quiet-button")), el("p", record.challenge.first ? "These are the same revealed cases. Further runs are repair practice, not a fresh assessment." : "These cases are initially unshown, but available in this download. This is a learning exercise, not a protected exam.", main, "note"), el("label", "What does your probe establish, and when should someone avoid relying on it?").htmlFor = "reason";
    let reason = el("textarea", void 0, main, "reason");
    reason.id = "reason", reason.maxLength = 4e3, reason.value = record.explanation, reason.addEventListener("input", () => {
      record.explanation = reason.value, revision++, currentChallenge = null, save();
    });
    let label = el("label", void 0, main, "check-label"), ai = el("input", void 0, label);
    ai.type = "checkbox", ai.checked = record.assistance.ai, el("span", "I used a coding agent or other outside help. That’s allowed and will be recorded.", label), ai.addEventListener("change", () => {
      record.assistance.ai = ai.checked, revision++, currentChallenge = null, save();
    });
    let run = button(record.challenge.first ? `Check my revision on the ${transferCases.length} cases` : "Commit my first submission", () => check("challenge", run), main, "primary");
    el("p", "Your first probe and explanation stay separate from later repairs, including when execution fails.", main, "status").id = "run-status";
    let results = el("div");
    results.id = "results", currentChallenge && renderResults(currentChallenge, transferCases, results);
    let actions = el("div", void 0, main, "actions");
    button("Revise the probe", () => navigate(3), actions, "quiet-button"), button("Return to my investigation", () => navigate(5), actions, "quiet-button");
  }
  async function check(kind, run) {
    if (location.protocol === "file:") {
      document.querySelector(".file-note").focus();
      return;
    }
    if (busy || transactions.active) return;
    let status = document.getElementById("run-status");
    if (!canRecord(status)) return;
    if (kind === "challenge" && record.explanation.trim().length < 30) {
      status.textContent = "Write a short explanation (at least 30 characters) before submitting. It is preserved for review, not automatically judged.";
      return;
    }
    let code = record.code, atRevision = revision, explanation = record.explanation, assistance = structuredClone(record.assistance);
    busy = !0, run.disabled = !0, status.textContent = "Saving your submission before running the checks…", currentPractice = kind === "practice" ? null : currentPractice, currentChallenge = kind === "challenge" ? null : currentChallenge;
    let cases = kind === "practice" ? practiceCases : transferCases, id = crypto.randomUUID(), base, firstSubmission = !1, started = !1;
    try {
      let digest = await codeHash(code);
      if (!canRecord(status)) return;
      base = { code, codeHash: digest, explanation, assistance };
      let exposure = kind === "practice" ? "practice" : record.challenge.first ? "revealed-case-rerun" : "initial";
      if (firstSubmission = kind === "challenge" && !record.challenge.first, !await transactions.commit((next2) => {
        appendFoundationHistory(next2, {
          type: "code-start",
          id,
          kind,
          at: (/* @__PURE__ */ new Date()).toISOString(),
          build,
          ...base,
          question: { version: "coverage-probe-v1", prompt: kind === "practice" ? "Classify the practice reports under the coverage contract" : "Classify the initially unshown reports under the coverage contract", contract: structuredClone(gradingContract), cases: structuredClone(cases) },
          exposure
        });
        let pending = { ...base, results: [], passed: !1, error: "Submission committed, but checks did not finish. No result was graded." };
        return kind === "practice" ? next2.practice = pending : (firstSubmission && (next2.challenge.first = structuredClone(pending)), next2.challenge.latest = pending), next2;
      })) {
        status.textContent = "Submission could not be saved. The checker was not run. Export your work.";
        return;
      }
      started = !0, status.textContent = "Running your probe against the cases…";
      let result = await runGrader(code, cases), baseline = kind === "practice" ? await runGrader(baselineCode, cases) : null, observed = structuredClone(result), discarded = revision !== atRevision;
      discarded && (result = { results: [], passed: !1, error: "Work changed during the run. Its result is kept in history but does not assess the current draft; run the current work again." });
      let attempt2 = { ...base, results: [], passed: !1, ...result };
      if (!await transactions.commit((next2) => (appendFoundationHistory(next2, { type: "code-result", id, at: (/* @__PURE__ */ new Date()).toISOString(), build, result: { ...observed, results: observed.results ?? [], passed: observed.passed ?? !1 }, discarded }), kind === "practice" ? next2.practice = discarded ? null : attempt2 : (firstSubmission && (next2.challenge.first = structuredClone(attempt2)), next2.challenge.latest = discarded ? null : attempt2), next2))) {
        status.textContent = "The result remains in memory only. Feedback is withheld. Export your work before reloading.";
        return;
      }
      if (kind === "practice" ? (currentPractice = discarded ? null : attempt2, currentBaseline = discarded ? null : baseline) : (currentChallenge = discarded ? null : attempt2, run.textContent = `Check my revision on the ${transferCases.length} cases`), discarded || observeAnalyticsCheck("foundations", id, attempt2), renderResults(attempt2, cases, document.getElementById("results")), baseline?.results) {
        let count = baseline.results.filter((r) => r.actual === r.expected).length;
        el("p", `The original nominal-spacing probe classified ${count}/${cases.length} of the same reports correctly. This comparison tests the numerical rules, not a change to agent guidance.`, document.getElementById("results"), "note");
      }
      status.textContent = discarded ? result.error : result.error ? plainRunError(result.error) : result.passed ? "Your probe matches this set. Your explanation still needs a person’s review." : "Some reports were classified differently from the contract. Open a case to inspect the evidence.";
    } catch (error) {
      if (status.textContent = "Could not run the checks. No pass was awarded. " + error.message, started && base) {
        let result = { results: [], passed: !1, error: status.textContent.slice(0, 1e3) };
        try {
          await transactions.commit((next2) => (appendFoundationHistory(next2, { type: "code-result", id, at: (/* @__PURE__ */ new Date()).toISOString(), build, result }), next2));
        } catch {
        }
      }
    } finally {
      busy = !1, run.disabled = !1;
    }
  }
  function plainRunError(message) {
    let text2 = String(message ?? "");
    if (/exceeded .* seconds/.test(text2)) return "Your code ran past the time limit, so nothing was graded. Look for a loop that never ends.";
    if (/Return exactly pass, fail, or unknown|Invalid return value/i.test(text2)) return 'Your function returned something other than "pass", "fail" or "unknown".';
    if (/grade is not (defined|a function)/.test(text2)) return "Define a function named grade(run); the checks call it by that name.";
    let missing = /(\S+) is not defined/.exec(text2);
    return missing ? "Your code uses the name " + missing[1] + " without defining it." : /SyntaxError|Unexpected (token|end|identifier)/.test(text2) ? "Your code has a syntax error, so it could not run." : /under 20,000 characters/.test(text2) ? "Your code is longer than 20,000 characters." : "Your code stopped with an error, so this was not graded.";
  }
  function decidingRule(run) {
    return run.samples.length ? run.maxObservedError > run.claimedBound ? 1 : run.lipschitz === null ? 2 : 5 : 0;
  }
  function contractTrace(run) {
    let steps = [], decided = null, radius, step = (label, evaluate) => {
      if (decided) {
        steps.push({ text: label + ": not computed.", state: "not run" });
        return;
      }
      let [detail, verdict2] = evaluate();
      steps.push({ text: label + detail, state: verdict2 ? "decides " + verdict2 : "continues" }), verdict2 && (decided = verdict2);
    };
    return step("Samples supplied", () => [": " + run.samples.length + ".", run.samples.length ? null : "unknown"]), step("Observed maximum", () => [" " + run.maxObservedError + " against the claim " + run.claimedBound + ".", run.maxObservedError > run.claimedBound ? "fail" : null]), step("Rate limit supplied", () => [": " + (run.lipschitz === null ? "none" : run.lipschitz) + ".", run.lipschitz === null ? "unknown" : null]), step("Coverage radius from the sorted samples", () => {
      let sorted = [...run.samples].sort((a, b) => a - b);
      return radius = Math.max(sorted[0] - run.domain[0], run.domain[1] - sorted.at(-1), ...sorted.slice(1).map((x, i) => (x - sorted[i]) / 2)), [": " + radius + ".", null];
    }), step("Conservative bound", () => {
      let bound = run.maxObservedError + run.lipschitz * radius;
      return [" " + run.maxObservedError + " + " + run.lipschitz + " × " + radius + " = " + bound + " against the claim " + run.claimedBound + ".", bound <= run.claimedBound ? "pass" : "fail"];
    }), steps;
  }
  function traceList(run, actual, parent) {
    let steps = contractTrace(run), deciding = steps.findIndex((item) => item.state.startsWith("decides"));
    el("p", "Your probe returned " + (actual ?? "no verdict") + ". The contract decides at step " + (deciding + 1) + ":", parent, "note");
    let list = el("ol", void 0, parent, "trace");
    steps.forEach((item) => {
      let row = el("li", item.text + " · " + item.state, list);
      row.dataset.state = item.state.split(" ")[0].replace("not", "skipped");
    });
  }
  function runError(text2, parent) {
    el("p", plainRunError(text2), parent, "feedback");
    let raw = el("details", void 0, parent);
    el("summary", "The runner’s message", raw), el("pre", text2, raw);
  }
  function rulePointer(rule, parent) {
    let line = el("p", "The contract rule that decides this report: ", parent, "pointer"), anchor = el("a", "rule " + (rule + 1), line), id = "contract-rule-" + (rule + 1);
    anchor.href = "#" + id, anchor.addEventListener("click", (event) => {
      if (event.preventDefault(), busy) return;
      navigate(3);
      let target = document.getElementById(id);
      target.tabIndex = -1, target.focus(), target.scrollIntoView({ block: "center" });
    });
  }
  function renderResults(attempt2, cases, parent) {
    if (parent.replaceChildren(), attempt2.error) {
      el("p", "Not graded. Your probe and reasoning were preserved. Repair the runner failure and submit again.", parent, "note"), runError(attempt2.error, parent);
      return;
    }
    let count = attempt2.results.filter((row) => row.actual === row.expected && !row.error).length, score = el("div", void 0, parent, "score");
    el("span", `${count} / ${attempt2.results.length}`, score, "big"), el("span", "reports classified correctly", score, "note");
    for (let result of attempt2.results) {
      let item = cases.find((entry) => entry.id === result.id);
      if (!item) continue;
      let correct = result.actual === result.expected && !result.error, details = el("details", void 0, parent, "case"), summary = el("summary", void 0, details);
      el("span", item.title, summary), el("span", correct ? "✓ correct" : "✗ revisit", summary, `badge ${correct ? "good" : "bad"}`), el("p", `Your probe: ${result.actual ?? "error"} · contract: ${result.expected}`, details, "mono feedback"), result.error ? runError(result.error, details) : el("p", item.feedback, details, "feedback"), correct || traceList(item.run, result.actual, details), correct || rulePointer(decidingRule(item.run), details), el("pre", JSON.stringify(item.run, null, 2), details);
    }
  }
  function debrief() {
    heading(5), prose(5), activity("transfer", "recall", () => {
      result.hidden = !1;
    });
    let result = el("details");
    el("summary", "After your attempt: inspect the mixed-workload result", result), result.hidden = !record.choices.transfer.latest, el("p", "Compare this observation, written for this exercise, with your prediction. Decide what it settles about the rollout and what you would still need to investigate.", result);
    let anchor = el("div", void 0, result), stopPanel = activity("holdDecision", "holdReason");
    anchor.append(stopPanel), retiredAnswer("stopping", result), el("h2", "Use this on your own work"), el("p", "Choose an actual uncertainty. Write a small investigation you could run next. This is a plan, not evidence that you have run it. Leave out secrets before downloading or sharing."), journalField("ownDecision", "What decision is blocked? What are the competing explanations?"), journalField("ownExperiment", "What is the smallest safe check that would distinguish them? Include inputs, controls, and a time or effort limit."), journalField("ownPredictions", "What would you observe under each explanation? What will you do for each result, including an ambiguous one?"), journalField("ownStopRule", "When will you stop, continue ordinary work, or change the investigation? What would this check still leave unknown?"), assistanceField();
    let rubric = el("details");
    el("summary", "Review your plan before using it", rubric);
    let list = el("ul", void 0, rubric);
    for (let point of ["The decision names an action you can take.", "The competing explanations predict different observations.", "The check controls what matters and fits the stated budget.", "You distinguish an observed failure from a missing guarantee.", "You have a next action for a positive, negative, and ambiguous result.", "You stop when the decision has enough evidence; you name what remains unknown."]) el("li", point, list);
    el("p", "Ask a peer to challenge one inference. Selecting a supplied option or filling this worksheet does not demonstrate transfer; applying and defending the method on unfamiliar work is the next test.", rubric, "note");
    let actions = el("div", void 0, main, "actions");
    button("Download my investigation plan", exportInvestigation, actions, "primary"), button("Export my attempts for review", exportWork, actions, "quiet-button"), el("p", "Your download stays on this device. It includes draft reasoning and help reported, with first and revised choices in the JSON export. Nothing is sent to a tutor automatically.", main, "note"), el("h2", "Try it again without the prompts"), el("p", "In two days, take a different problem and write the decision, competing explanations, check, and stopping rule from memory. Compare with this plan afterward. Download each attempt separately; no reminders or automatic assessment are scheduled.", main, "note"), button("Optional: build the coverage probe", () => navigate(3), main, "quiet-button"), codeLabSummary(), earlierNotes();
  }
  function retiredAnswer(id, parent) {
    let history2 = record.choices[id], item = retiredActivities[id];
    if (!history2?.first) return;
    let box = el("details", void 0, parent);
    el("summary", "Your answer to an earlier version of this question", box), el("p", "This question was rewritten. Your answers to the earlier version are kept as you wrote them and are not regraded.", box, "note"), el("p", item.prompt, box);
    let label = (choice2) => item.options.find(([value]) => value === choice2)?.[1] ?? choice2, response = (choice2) => "Course response at the time: " + (choice2 === item.correct ? "Supported choice" : "Not the supported choice");
    el("p", `First answer: ${label(history2.first.choice)}`, box), el("p", response(history2.first.choice), box, "note"), history2.latest && JSON.stringify(history2.latest) !== JSON.stringify(history2.first) && (el("p", `Latest answer: ${label(history2.latest.choice)}`, box), el("p", response(history2.latest.choice), box, "note"));
  }
  function assistanceField() {
    let label = el("label", void 0, main, "check-label"), input = el("input", void 0, label);
    input.type = "checkbox", input.checked = record.assistance.ai, el("span", "I used an AI assistant or other outside help. That is allowed and recorded.", label), input.addEventListener("change", () => {
      record.assistance.ai = input.checked, revision++, currentChallenge = null, save();
    });
  }
  var retiredNotes = [["conclusion", "What you would keep, change or defer"], ["amendment", "Proposed workflow amendment or companion probe"], ["applicability", "Where it would help or mislead"], ["falsifier", "What result would make you reject it"]];
  function codeLabSummary() {
    if (!record.challenge.first) return;
    let box = el("section", void 0, main, "contract");
    el("h2", "Your optional code lab", box), el("p", currentChallenge?.passed ? "Your current probe passed this fixed report set in this session; a rerun is repair practice." : "No current report-set result is established. Saved results are history; changes and reloads need another run on the same revealed cases.", box, "status").id = "evidence-status", button("Download my probe", () => download("coverage-probe.js", record.code, "text/javascript"), box, "quiet-button");
  }
  function earlierNotes() {
    let written2 = retiredNotes.filter(([key]) => record.journal[key].trim());
    if (!written2.length) return;
    let box = el("details");
    el("summary", "Notes you wrote on an earlier version of this page", box), el("p", "This page no longer asks for these notes. They are kept as you wrote them and are included in Export my attempts for review.", box, "note");
    for (let [key, title] of written2)
      el("h3", title, box), el("p", record.journal[key], box);
  }
  function exportInvestigation() {
    let lines = ["# My investigation plan", "", "Learner-authored draft. Not a completed experiment or a certification of understanding.", "", `Course build: ${build}`, `Outside help: ${record.assistance.ai ? "reported" : "not reported"}`, ""];
    for (let [key, title] of [["ownDecision", "Decision and competing explanations"], ["ownExperiment", "Bounded check"], ["ownPredictions", "Predictions and next actions"], ["ownStopRule", "Stopping rule and limits"]]) lines.push(`## ${title}`, record.journal[key] || "(Not yet written)", "");
    lines.push("## After running the check", "Record the actual observation, what changed your decision, what remains unknown, and whether you stayed within your budget.", "", "## Peer review", "Can the check separate the explanations? Does the conclusion follow? What would reverse it?", "", "Keep ivy-boost-work.json for first and revised course choices. This plan does not include the complete attempt history.", ""), download("boost-investigation-plan.md", lines.join(`
`), "text/markdown");
  }
  function download(name, content, type = "application/json") {
    let url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement("a");
    a.href = url, a.download = name, a.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  async function exportWork() {
    let snapshot = structuredClone(transactions.capture()), digest = await codeHash(snapshot.code), { stage, ...packet } = snapshot, practice = currentPractice?.code === snapshot.code ? snapshot.practice : null, latest = currentChallenge?.code === snapshot.code ? snapshot.challenge.latest : null;
    download("ivy-boost-work.json", JSON.stringify({ ...packet, codeHash: digest, practice, challenge: { first: snapshot.challenge.first, latest } }, null, 2));
  }
  document.querySelectorAll("[data-stage]").forEach((node) => node.addEventListener("click", () => navigate(Number(node.dataset.stage))));
  document.getElementById("export").addEventListener("click", exportWork);
  document.getElementById("sources").addEventListener("click", () => document.getElementById("source-dialog").showModal());
  window.addEventListener("storage", (event) => {
    event.storageArea === localStorage && canRecord();
  });
  window.addEventListener("pagehide", () => dispose());
  load();
  initializeWriter();
  navigate(record.stage);
})();
