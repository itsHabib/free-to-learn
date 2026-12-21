(() => {
  // model.mjs
  var DEFAULT_POLICY = Object.freeze({
    schema: !0,
    sequence: !0,
    movement: !0,
    clock: "arrival",
    capacityMs: 200
  }), RULES = Object.freeze({ speed: 6, maxCommandMs: 100, width: 12 }), INITIAL_STATE = Object.freeze({ x: 1, seq: 0, at: 0, creditMs: 0 });
  function snapshot(state) {
    return { x: state.x, seq: state.seq, at: state.at, creditMs: state.creditMs };
  }
  function normalizePolicy(policy = DEFAULT_POLICY) {
    let value = { ...DEFAULT_POLICY, ...policy };
    if (!["schema", "sequence", "movement"].every((key) => typeof value[key] == "boolean"))
      throw new TypeError("Policy switches must be boolean.");
    if (!["arrival", "bank", "client"].includes(value.clock))
      throw new RangeError("Clock must be arrival, bank or client.");
    if (!Number.isFinite(value.capacityMs) || value.capacityMs < 0)
      throw new RangeError("Bank capacity must be a finite nonnegative number of milliseconds.");
    return value;
  }
  function assertTrustedInputs(state, rules) {
    if (!rules || !["speed", "maxCommandMs", "width"].every((key) => Number.isFinite(rules[key]) && rules[key] > 0))
      throw new RangeError("Trusted rules must contain finite positive speed, maxCommandMs and width.");
    if (!state || !["x", "seq", "at", "creditMs"].every((key) => Number.isFinite(state[key])))
      throw new TypeError("Trusted state must contain finite numeric x, seq, at and creditMs.");
    if (state.x < 0 || state.x > rules.width || state.seq < 0 || state.at < 0 || state.creditMs < 0)
      throw new RangeError("Trusted state is outside the arena or has negative sequence, time or credit.");
  }
  function withinRoundoff(value, limit) {
    let slack = Number.EPSILON * Math.max(1, Math.abs(value), Math.abs(limit)) * 8;
    return value <= limit + slack;
  }
  function validate(state, action, policy = DEFAULT_POLICY, rules = RULES) {
    assertTrustedInputs(state, rules);
    let selected = normalizePolicy(policy), details = { availableMs: null, costMs: null, limitDx: null }, reject = (reason) => ({ accepted: !1, reason, state: snapshot(state), details: { ...details } });
    if (!action || typeof action != "object" || Array.isArray(action))
      return reject("schema: action must be a parsed object.");
    if (!["seq", "dtMs", "dx", "at"].every((key) => Number.isFinite(action[key])))
      return reject("schema: seq, dtMs, dx and trusted receipt time must be finite numbers.");
    if (action.dtMs <= 0 || action.seq < 0 || action.at < 0)
      return reject("schema: duration must be positive; sequence and receipt time cannot be negative.");
    if (action.at < state.at)
      return reject("receipt: trusted server time cannot move backward.");
    let elapsedMs = action.at - state.at;
    if (details.availableMs = elapsedMs, selected.clock === "bank" && (details.availableMs = Math.min(selected.capacityMs, state.creditMs + elapsedMs)), selected.clock === "client" && (details.availableMs = action.dtMs), details.costMs = action.dtMs, details.limitDx = rules.speed * action.dtMs / 1e3, !Number.isFinite(details.limitDx)) return reject("schema: movement arithmetic exceeds the numeric range.");
    if (selected.schema && (!Number.isSafeInteger(action.seq) || action.seq <= 0))
      return reject("schema: sequence must be a positive safe integer.");
    if (selected.schema && (action.dtMs < 1 || action.dtMs > rules.maxCommandMs))
      return reject(`schema: duration must be from 1 to ${rules.maxCommandMs} ms per command.`);
    if (selected.sequence && action.seq !== state.seq + 1)
      return reject(`sequence: expected ${state.seq + 1}, received ${action.seq}.`);
    let nextX = state.x + action.dx;
    return !Number.isFinite(nextX) || nextX < 0 || nextX > rules.width ? reject(`world: resulting position must stay between 0 and ${rules.width}.`) : selected.movement && !withinRoundoff(Math.abs(action.dx), details.limitDx) ? reject(`movement: displacement exceeds ${details.limitDx} units for this duration.`) : withinRoundoff(action.dtMs, details.availableMs) ? {
      accepted: !0,
      reason: "accepted: enabled checks and selected time budget permit this action.",
      state: {
        x: nextX,
        seq: action.seq,
        at: action.at,
        creditMs: selected.clock === "bank" ? Math.max(0, details.availableMs - action.dtMs) : 0
      },
      details: { ...details }
    } : reject(`clock: ${action.dtMs} ms claimed, ${details.availableMs} ms available.`);
  }
  function fixture(value) {
    return Object.freeze({
      ...value,
      actions: Object.freeze(value.actions.map((action) => Object.freeze(action))),
      expectedAccepted: Object.freeze(value.expectedAccepted),
      eventKinds: Object.freeze(value.eventKinds)
    });
  }
  var TRAINING_CASES = Object.freeze([
    fixture({
      id: "steady",
      title: "Steady movement",
      kind: "valid",
      description: "Three legal commands arrive 100 ms apart; reversing direction is allowed.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
        { seq: 2, dtMs: 100, dx: 0.6, at: 200 },
        { seq: 3, dtMs: 100, dx: -0.6, at: 300 }
      ],
      expectedAccepted: [!0, !0, !0],
      eventKinds: ["valid", "valid", "valid"]
    }),
    fixture({
      id: "latency",
      title: "Delayed but legal",
      kind: "valid",
      description: "Commands arrive late with uneven spacing; a late packet is not itself invalid movement.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 250 },
        { seq: 2, dtMs: 100, dx: 0.6, at: 350 },
        { seq: 3, dtMs: 100, dx: -0.6, at: 500 }
      ],
      expectedAccepted: [!0, !0, !0],
      eventKinds: ["valid", "valid", "valid"]
    }),
    fixture({
      id: "jitter",
      title: "Four packets, one delivery",
      kind: "valid",
      description: "Four legal 100 ms commands arrive together after 400 ms. A 400 ms bank can pay all four.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 400 },
        { seq: 2, dtMs: 100, dx: 0.6, at: 400 },
        { seq: 3, dtMs: 100, dx: 0.6, at: 400 },
        { seq: 4, dtMs: 100, dx: 0.6, at: 400 }
      ],
      expectedAccepted: [!0, !0, !0, !0],
      eventKinds: ["valid", "valid", "valid", "valid"]
    }),
    fixture({
      id: "reordered",
      title: "Reorder, retry and reverse",
      kind: "valid",
      description: "Sequence 3 arrives before 2. Reject that delivery, accept 2, then accept the retried 3. No player accusation follows.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
        { seq: 3, dtMs: 100, dx: -0.6, at: 200 },
        { seq: 2, dtMs: 100, dx: -0.6, at: 200 },
        { seq: 3, dtMs: 100, dx: -0.6, at: 300 }
      ],
      expectedAccepted: [!0, !1, !0, !0],
      eventKinds: ["valid", "protocol", "valid", "valid"]
    }),
    fixture({
      id: "teleport",
      title: "Impossible displacement",
      kind: "invalid",
      description: "After a legal step, a command claims 5 units in 100 ms. A legal retry uses the unchanged sequence.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
        { seq: 2, dtMs: 100, dx: 5, at: 200 },
        { seq: 2, dtMs: 100, dx: 0.6, at: 300 }
      ],
      expectedAccepted: [!0, !1, !0],
      eventKinds: ["valid", "invalid", "valid"]
    }),
    fixture({
      id: "duplicate",
      title: "Same command twice",
      kind: "invalid",
      description: "A repeated sequence has enough time credit but must not move the player twice.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
        { seq: 1, dtMs: 100, dx: 0.6, at: 200 }
      ],
      expectedAccepted: [!0, !1],
      eventKinds: ["valid", "invalid"]
    }),
    fixture({
      id: "nonfinite",
      title: "Malformed parsed values",
      kind: "invalid",
      description: "Reject a NaN displacement, a fractional sequence and a duration below 1 ms. NaN is a decoder-boundary test, not a valid JSON number.",
      actions: [
        { seq: 1, dtMs: 100, dx: Number.NaN, at: 100 },
        { seq: 1.5, dtMs: 100, dx: 0.6, at: 100 },
        { seq: 1, dtMs: 0.5, dx: 3e-3, at: 100 }
      ],
      expectedAccepted: [!1, !1, !1],
      eventKinds: ["invalid", "invalid", "invalid"]
    }),
    fixture({
      id: "inflated-dt",
      title: "Inflated command duration",
      kind: "invalid",
      description: "Claiming 150 ms in one command violates the 100 ms schema. It fits the 400 ms bank, so the schema check must catch it.",
      actions: [{ seq: 1, dtMs: 150, dx: 0.9, at: 150 }],
      expectedAccepted: [!1],
      eventKinds: ["invalid"]
    }),
    fixture({
      id: "unearned-burst",
      title: "Time that has not passed",
      kind: "invalid",
      description: "Two 100 ms commands arrive after only 100 ms. The second has no earned time budget.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 100 },
        { seq: 2, dtMs: 100, dx: 0.6, at: 100 }
      ],
      expectedAccepted: [!0, !1],
      eventKinds: ["valid", "invalid"]
    }),
    fixture({
      id: "idle-cap",
      title: "Idle time has a cap",
      kind: "invalid",
      description: "After 10 seconds idle, only 400 ms of command time is available. Four 100 ms commands exhaust it; both a further 100 ms command and its 1 ms replacement must be refused.",
      actions: [
        { seq: 1, dtMs: 100, dx: 0.6, at: 1e4 },
        { seq: 2, dtMs: 100, dx: 0.6, at: 1e4 },
        { seq: 3, dtMs: 100, dx: 0.6, at: 1e4 },
        { seq: 4, dtMs: 100, dx: 0.6, at: 1e4 },
        { seq: 5, dtMs: 100, dx: 0.6, at: 1e4 },
        { seq: 5, dtMs: 1, dx: 6e-3, at: 1e4 }
      ],
      expectedAccepted: [!0, !0, !0, !0, !1, !1],
      eventKinds: ["valid", "valid", "valid", "valid", "invalid", "invalid"]
    })
  ]);
  function runScenario(scenario, policy = DEFAULT_POLICY) {
    if (!scenario || !Array.isArray(scenario.actions)) throw new TypeError("A scenario needs an actions array.");
    let expected = scenario.expectedAccepted ?? scenario.actions.map(() => scenario.kind === "valid"), kinds = scenario.eventKinds ?? expected.map((accepted) => accepted ? "valid" : "invalid");
    if (expected.length !== scenario.actions.length || kinds.length !== scenario.actions.length || !expected.every((value) => typeof value == "boolean") || !kinds.every((kind) => ["valid", "invalid", "protocol"].includes(kind)))
      throw new TypeError("Each scenario action needs a boolean expectation and valid, invalid or protocol event kind.");
    let state = snapshot(INITIAL_STATE), confusion = { truePositives: 0, falsePositives: 0, trueNegatives: 0, falseNegatives: 0, excludedProtocol: 0 }, rows = scenario.actions.map((action, index) => {
      let result = validate(state, action, policy);
      state = result.state;
      let eventKind = kinds[index];
      return eventKind === "protocol" && (confusion.excludedProtocol += 1), eventKind === "valid" && result.accepted && (confusion.trueNegatives += 1), eventKind === "valid" && !result.accepted && (confusion.falsePositives += 1), eventKind === "invalid" && result.accepted && (confusion.falseNegatives += 1), eventKind === "invalid" && !result.accepted && (confusion.truePositives += 1), { action: { ...action }, ...result, expectedAccepted: expected[index], eventKind, matched: result.accepted === expected[index] };
    });
    return { rows, final: snapshot(state), matched: rows.every((row) => row.matched), expected: [...expected], confusion };
  }
  function sourceForPolicy(policy = DEFAULT_POLICY) {
    let selected = normalizePolicy(policy);
    return [
      "// Owned toy-arena teaching model; not production anti-cheat or network security.",
      "// Trust boundary: server owns state, policy, rules and at. Client claims seq, dtMs and dx.",
      "// Input is already parsed. No transport, authentication, real clock or ban policy is implemented.",
      "// Rejection refuses this action; it does not establish cheating intent.",
      "// Arithmetic floor stays enabled: finite numbers, positive dt, nonnegative seq/at and world bounds.",
      `export const DEFAULT_POLICY = Object.freeze(${JSON.stringify(selected, null, 2)});`,
      "export const POLICY = DEFAULT_POLICY;",
      `export const RULES = Object.freeze(${JSON.stringify(RULES)});`,
      `export const INITIAL_STATE = Object.freeze(${JSON.stringify(INITIAL_STATE)});`,
      snapshot.toString(),
      normalizePolicy.toString(),
      assertTrustedInputs.toString(),
      withinRoundoff.toString(),
      `export ${validate.toString()}`,
      ""
    ].join(`

`);
  }

  // session.mjs
  var KEY = "ivy.anti-cheat-engineering.v1", LESSON_VERSION = "movement-1";
  function freshSession() {
    return { version: 1, revision: 0, drafts: {}, attempts: [], help: [] };
  }
  function restore(raw) {
    if (raw === null) return freshSession();
    let record = JSON.parse(raw);
    if (record?.version !== 1 || !Number.isSafeInteger(record.revision) || record.revision < 0) throw new Error("Unsupported saved record.");
    if (!record.drafts || typeof record.drafts != "object" || Array.isArray(record.drafts)) throw new Error("Invalid saved drafts.");
    if (!Array.isArray(record.attempts) || !Array.isArray(record.help)) throw new Error("Invalid saved history.");
    if (record.attempts.some((a) => !a || typeof a.id != "string" || a.lessonVersion !== LESSON_VERSION || typeof a.question != "string" || !a.response || typeof a.response != "object" || !a.result || typeof a.result != "object" || Array.isArray(a.result))) throw new Error("Invalid saved attempt.");
    if (record.attempts.some((a) => a.id === "build" && (!Array.isArray(a.result.cases) || typeof a.result.source != "string"))) throw new Error("Invalid saved build result.");
    if (record.attempts.length > 300) throw new Error("Saved history exceeds this lesson’s supported size.");
    return record;
  }
  function createNotebook(storage2) {
    let baseline, state = freshSession(), blocked = "";
    try {
      baseline = storage2.getItem(KEY), state = restore(baseline);
    } catch (error) {
      blocked = `Saved work could not be read: ${error.message} Export it before changing this browser’s storage.`;
    }
    function save(next) {
      if (blocked) throw new Error(blocked);
      if (storage2.getItem(KEY) !== baseline) throw new Error("Another tab changed this notebook. Export this tab’s draft, then reload to read the saved history.");
      let candidate = { ...next, revision: state.revision + 1 }, text2 = JSON.stringify(candidate);
      try {
        storage2.setItem(KEY, text2);
      } catch {
        throw new Error("This browser could not save. Submission refused; keep this tab open and export your draft.");
      }
      return baseline = text2, state = candidate, state;
    }
    return {
      get state() {
        return state;
      },
      get error() {
        return blocked;
      },
      draft(id, response) {
        return save({ ...state, drafts: { ...state.drafts, [id]: response } });
      },
      help(label) {
        return save({ ...state, help: [...state.help, { label, at: (/* @__PURE__ */ new Date()).toISOString() }] });
      },
      submit(id, question, response, result) {
        if (state.attempts.length >= 300) throw new Error("Notebook full. Export your work; submission refused.");
        let attempt = {
          id,
          lessonVersion: LESSON_VERSION,
          question,
          response: structuredClone(response),
          result: structuredClone(result),
          at: (/* @__PURE__ */ new Date()).toISOString(),
          assistance: structuredClone(state.help)
        };
        return save({
          ...state,
          attempts: [...state.attempts, attempt],
          help: [...state.help, { label: `Feedback revealed for ${id}`, at: attempt.at }]
        });
      },
      export(drafts = {}) {
        return { ...state, currentUnsavedDrafts: drafts, unreadableSavedText: blocked ? baseline ?? null : null };
      }
    };
  }

  // <stdin>
  var $ = (selector) => document.querySelector(selector), text = (selector, value) => {
    $(selector).textContent = value;
  }, safeJSON = (value) => JSON.stringify(value, (_key, v) => typeof v == "number" && !Number.isFinite(v) ? String(v) : v, 2), storage;
  try {
    storage = window.localStorage;
  } catch {
    storage = { getItem() {
      throw new Error("Storage access is unavailable.");
    } };
  }
  var notebook = createNotebook(storage), inMemoryDrafts = {}, activeBuild, caseIndex = 0, step = 0;
  function status(message = "Saved locally · export before clearing browser data.") {
    text("#save-status", message);
  }
  function readForm(id) {
    let form = $(`#${id}-form`), data = Object.fromEntries(new FormData(form));
    return id !== "build" ? { ...data, variant: Number(form.dataset.variant ?? 0) } : { policy: {
      ...DEFAULT_POLICY,
      clock: data.clock,
      capacityMs: Number(data.capacityMs),
      schema: form.elements.schema.checked,
      sequence: form.elements.sequence.checked,
      movement: form.elements.movement.checked
    }, reason: data.reason };
  }
  function restoreForm(id, data) {
    let form = $(`#${id}-form`);
    data.variant && applyVariant(id);
    let fields = id === "build" ? { ...data.policy, reason: data.reason } : data;
    for (let [name, value] of Object.entries(fields)) {
      let field = form.elements.namedItem(name);
      if (field) {
        if (field.type === "checkbox") {
          field.checked = !!value;
          continue;
        }
        field.value = value;
      }
    }
  }
  function applyVariant(id) {
    $(`#${id}-form`).dataset.variant = "1", id === "trust" && ($("#trust-form h3").textContent = "A client sends a final position of 9 m and a requested move of +0.4 m.", $("#trust-form h3 + p").textContent = "The server last accepted position 1 m. Which update keeps the result under server rules?", $("#trust-choice").options[1].textContent = "Apply both the requested move and supplied final position", $("#trust-choice").options[2].textContent = "Validate the requested move; derive position from accepted state"), id === "time" && ($("#time-form h3").textContent = "Four commands again; now the cap is 300 ms.", $("#time-form h3 + p").textContent = "Start at time 0 with zero credit. Four ordered 100 ms commands arrive at time 400, each requesting +0.6 m. How many can spend time from this bank?"), id === "transfer" && ($("#transfer>p").textContent = "A different arena allows 5 m/s and commands up to 60 ms. Accommodate two full commands together, but no more after idle. Start at time 0 with zero credit. At time 120, sequence 1 spends 60 ms; an impossible sequence 2 is then rejected. A corrected sequence 2 requests 0.2 m at time 120.", $("label[for=transfer-dx]").textContent = "Maximum legal displacement per 60 ms command (m)", $("label[for=transfer-choice]").textContent = "What should happen to the corrected sequence 2 at time 120?");
  }
  function startFresh(id) {
    applyVariant(id);
    let form = $(`#${id}-form`);
    for (let field of form.elements)
      field.tagName !== "BUTTON" && (field.value = "");
    $(`#${id}-feedback`).hidden = !0;
    let draft = readForm(id);
    inMemoryDrafts[id] = draft;
    try {
      notebook.draft(id, draft), status("Fresh case saved.");
    } catch (error) {
      status(error.message);
    }
  }
  function feedback(id, passed, headline, explanation) {
    let box = $(`#${id}-feedback`);
    box.replaceChildren();
    let lead = document.createElement("p");
    lead.className = `verdict ${passed ? "pass" : "fail"}`, lead.textContent = headline;
    let body = document.createElement("p");
    body.textContent = explanation, box.append(lead, body), box.hidden = !1;
  }
  function commit(id, question, response, result) {
    let form = $(`#${id}-form`).cloneNode(!0);
    form.querySelectorAll(".feedback, button").forEach((node) => node.remove());
    let original = [...[...$(`#${id}-form`).closest("section").children].filter((node) => node.tagName === "P").map((node) => node.textContent), form.textContent].join(`
`).trim();
    try {
      notebook.submit(id, original, response, JSON.parse(safeJSON(result)));
    } catch (error) {
      return status(error.message), !1;
    }
    return status(), renderHistory(), !0;
  }
  function download(name, content, type) {
    let url = URL.createObjectURL(new Blob([content], { type })), anchor = document.createElement("a");
    anchor.href = url, anchor.download = name, anchor.click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function renderHistory() {
    let node = $("#history");
    if (node.replaceChildren(), !notebook.state.attempts.length) {
      node.textContent = "No committed attempts yet.";
      return;
    }
    notebook.state.attempts.forEach((attempt, index) => {
      let article = document.createElement("article"), title = document.createElement("p");
      title.textContent = `${index + 1}. ${attempt.id} · ${attempt.result.passed ? "contract met" : "review feedback"} · ${attempt.at}`;
      let detail = document.createElement("details"), summary = document.createElement("summary");
      summary.textContent = "Original question, response and result";
      let pre = document.createElement("pre");
      pre.textContent = safeJSON(attempt), detail.append(summary, pre), article.append(title, detail), node.append(article);
    });
  }
  function replayFeedback(attempt) {
    let { id, result } = attempt;
    if (id === "build") {
      activeBuild = attempt, showBuild(attempt);
      return;
    }
    result.headline && feedback(id, result.passed, result.headline, result.explanation), !result.passed && !attempt.response.variant && freshButton(id, () => startFresh(id));
  }
  for (let id of ["trust", "time", "build", "transfer"])
    notebook.state.drafts[id] && restoreForm(id, notebook.state.drafts[id]), $(`#${id}-form`).addEventListener("input", () => {
      let draft = readForm(id);
      inMemoryDrafts[id] = draft;
      try {
        notebook.draft(id, draft), status("Draft saved · submit to record a result.");
      } catch (error) {
        status(error.message), $(`#${id}-feedback`).hidden = !0;
        return;
      }
      $(`#${id}-feedback`).hidden = !0, id === "build" && activeBuild && status("Configuration changed · results below still belong to your last submitted build.");
    });
  $("#trust-form").addEventListener("submit", (event) => {
    event.preventDefault();
    let response = readForm("trust"), passed = response.choice === "derive", result = {
      passed,
      headline: passed ? "The server retains authority." : "This update crosses the boundary.",
      explanation: response.choice === "both" ? "Applying the supplied result gives a client claim authority it has not earned. Validate the move separately and derive the result only from server-owned rules." : response.choice === "ban" ? "An invalid field warrants rejecting or ignoring that claim. It does not prove intent or justify a permanent ban. Validate the move separately; derive the result on the server." : "Validate movement against server rules and derive the result from accepted state. A score changes only with a server-owned scoring event. The client can request an action; it cannot declare the result."
    };
    commit("trust", $("#trust-form h3").textContent + " " + $("#trust-form h3 + p").textContent, response, result) && (feedback("trust", passed, result.headline, result.explanation), !passed && !response.variant && freshButton("trust", () => startFresh("trust")));
  });
  function freshButton(id, action) {
    let button = document.createElement("button");
    button.type = "button", button.textContent = "Try a fresh case", button.addEventListener("click", () => {
      action(), button.remove();
    }), $(`#${id}-feedback`).append(button);
  }
  $("#worked-example").addEventListener("toggle", () => {
    if ($("#worked-example").open)
      try {
        notebook.help("Opened two-command worked example"), status();
      } catch (error) {
        status(error.message);
      }
  });
  for (let anchor of document.querySelectorAll("nav a"))
    anchor.addEventListener("click", () => {
      try {
        notebook.help(`Visited lesson section ${anchor.getAttribute("href")}`);
      } catch (error) {
        status(error.message);
      }
    });
  $("#code-panel").addEventListener("toggle", () => {
    if ($("#code-panel").open)
      try {
        notebook.help("Inspected generated validator source");
      } catch (error) {
        status(error.message);
      }
  });
  var worked = { actions: [{ seq: 1, dtMs: 100, dx: 0.6, at: 200 }, { seq: 2, dtMs: 100, dx: 0.6, at: 200 }], expectedAccepted: [!0, !0], eventKinds: ["valid", "valid"] };
  text("#worked-output", runScenario(worked, { ...DEFAULT_POLICY, clock: "bank", capacityMs: 400 }).rows.map((r, i) => `Command ${i + 1}: ${r.details.availableMs} ms available → ${r.accepted ? "accept" : "reject"} → ${r.state.creditMs} ms remain; x = ${r.state.x.toFixed(1)} m.`).join(`
`));
  $("#time-form").addEventListener("submit", (event) => {
    event.preventDefault();
    let response = readForm("time"), capacity = response.variant ? 300 : 200, resultRows = runScenario(TRAINING_CASES.find((s) => s.id === "jitter"), { ...DEFAULT_POLICY, clock: "bank", capacityMs: capacity }), expected = resultRows.rows.filter((r) => r.accepted).length, passed = Number(response.count) === expected, result = { passed, headline: `${expected} accepted; you predicted ${response.count}.`, explanation: `The cap admits ${capacity} ms, so it pays for ${expected} commands of 100 ms. Later commands cannot spend that time again. Receipt time remains 400 ms. A smaller cap can reject legal delayed traffic; see the bank rule above.`, rows: resultRows };
    commit("time", `Four 100 ms commands at time 400; zero initial credit; capacity ${capacity} ms. How many accepted?`, response, result) && (feedback("time", passed, result.headline, result.explanation), !passed && !response.variant && freshButton("time", () => startFresh("time")));
  });
  $("#build-form").addEventListener("submit", (event) => {
    event.preventDefault();
    let response = readForm("build"), cases = TRAINING_CASES.map((scenario) => ({ id: scenario.id, ...runScenario(scenario, response.policy) })), result = { passed: cases.every((c) => c.matched), cases, source: sourceForPolicy(response.policy) };
    commit("build", "Assemble a validator for up to 400 ms cumulative delayed movement, server speed 6 m/s, commands from 1 to 100 ms, ordered sequence and unchanged rejected state.", response, result) && (activeBuild = notebook.state.attempts.at(-1), caseIndex = Math.max(0, cases.findIndex((c) => !c.matched)), step = Math.max(0, cases[caseIndex].rows.findIndex((row) => !row.matched)), showBuild(activeBuild));
  });
  function showBuild(attempt) {
    let cases = attempt.result.cases, counts = cases.reduce((sum, c) => {
      for (let [key, value] of Object.entries(c.confusion)) sum[key] = (sum[key] ?? 0) + value;
      return sum;
    }, {}), bad = cases.find((c) => !c.matched), first = bad?.rows.find((r) => !r.matched), expected = first?.expectedAccepted ? "accept" : "reject", reason = bad ? `First mismatch in “${TRAINING_CASES.find((s) => s.id === bad.id).title}”: expected ${expected}, observed ${first.accepted ? "accept" : "reject"}. ${first.reason}` : "All ten scenarios match their stated contract. This is synthetic fixture coverage, not a production security claim.";
    feedback("build", attempt.result.passed, `${counts.falsePositives} legal actions rejected · ${counts.falseNegatives} invalid actions accepted`, `${reason} ${counts.excludedProtocol} out-of-order protocol delivery is excluded from those counts. Inspect its input below; review the time-bank rule or trust boundary before changing your component.`);
    let link = document.createElement("a");
    link.href = "#bank-rule", link.textContent = "Review the time-bank rule", $("#build-feedback").append(link), $("#lab").hidden = !1, $("#scenario").replaceChildren(...TRAINING_CASES.map((c, i) => {
      let option = document.createElement("option");
      return option.value = i, option.textContent = c.title, option;
    })), $("#scenario").value = caseIndex, text("#source", attempt.result.source), renderTrace();
  }
  function format(n) {
    return typeof n == "number" ? Number(n.toFixed(3)).toString() : String(n);
  }
  function renderTrace() {
    if (!activeBuild) return;
    let scenario = TRAINING_CASES[caseIndex], outcome = activeBuild.result.cases[caseIndex];
    step = Math.max(0, Math.min(step, outcome.rows.length - 1));
    let row = outcome.rows[step];
    text("#scenario-description", scenario.description), text("#step-label", `Command ${step + 1} / ${outcome.rows.length}`), $("#back").disabled = step === 0, $("#forward").disabled = step === outcome.rows.length - 1, $("#player").style.left = `${row.state.x / 12 * 100}%`, text("#position", `Accepted position ${format(row.state.x)} m`);
    let preceding = step ? outcome.rows[step - 1].state : INITIAL_STATE;
    text("#decision", `${row.accepted ? "ACCEPT" : "REJECT"} · ${row.reason}
Input: seq ${format(row.action.seq)}, duration ${format(row.action.dtMs)} ms, dx ${format(row.action.dx)} m; server at ${format(row.action.at)} ms.
Available ${format(row.details.availableMs)} ms; cost ${format(row.details.costMs)} ms; maximum |dx| ${format(row.details.limitDx)} m.
Before: x ${format(preceding.x)} m, seq ${preceding.seq}, credit ${format(preceding.creditMs)} ms. After: x ${format(row.state.x)} m, seq ${row.state.seq}, credit ${format(row.state.creditMs)} ms.
Fixture: ${row.eventKind}; expected ${row.expectedAccepted ? "accept" : "reject"}; ${row.matched ? "matches" : "mismatch"}.`), $("#decision").style.whiteSpace = "pre-line";
    let table = document.createElement("table"), head = document.createElement("thead");
    head.innerHTML = '<tr><th scope="col">seq</th><th scope="col">at ms</th><th scope="col">dt ms</th><th scope="col">dx m</th><th scope="col">available ms</th><th scope="col">decision</th><th scope="col">fixture expects</th></tr>', table.append(head);
    let body = document.createElement("tbody");
    for (let r of outcome.rows) {
      let tr = document.createElement("tr");
      for (let v of [r.action.seq, r.action.at, r.action.dtMs, r.action.dx, r.details.availableMs, r.accepted ? "accept" : "reject", r.expectedAccepted ? "accept" : "reject"]) {
        let td = document.createElement("td");
        td.textContent = format(v), tr.append(td);
      }
      body.append(tr);
    }
    table.append(body), $("#trace-table").replaceChildren(table);
  }
  $("#scenario").addEventListener("change", () => {
    caseIndex = Number($("#scenario").value), step = 0, renderTrace();
  });
  $("#back").addEventListener("click", () => {
    step--, renderTrace();
  });
  $("#forward").addEventListener("click", () => {
    step++, renderTrace();
  });
  $("#download-code").addEventListener("click", () => download("validator.mjs", activeBuild.result.source, "text/javascript"));
  $("#custom-form").addEventListener("submit", (event) => {
    event.preventDefault();
    let action = Object.fromEntries([...new FormData(event.target)].map(([k, v]) => [k, Number(v)])), result = validate(INITIAL_STATE, action, activeBuild.response.policy);
    text("#custom-result", `${result.accepted ? "ACCEPT" : "REJECT"}: ${result.reason} Accepted position ${format(result.state.x)} m; bank ${format(result.state.creditMs)} ms.`);
  });
  $("#transfer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    let response = readForm("transfer"), spec = response.variant ? { speed: 5, dt: 60, commands: 2 } : { speed: 4, dt: 80, commands: 3 }, capacity = spec.dt * spec.commands, dx = spec.speed * spec.dt / 1e3, credit = capacity - spec.dt, passed = Number(response.capacity) === capacity && Math.abs(Number(response.dx) - dx) < 1e-9 && Number(response.credit) === credit && response.decision === "accept", result = { passed, headline: passed ? "The practice contract is met." : "One or more decisions need repair.", explanation: `The smallest capacity is ${capacity} ms (${spec.commands} × ${spec.dt}); the displacement bound is ${dx} m (${spec.speed} × ${spec.dt} / 1000). After the first legal command, ${credit} ms remain. The impossible move changes neither credit nor sequence, so corrected sequence 2 can spend ${spec.dt} ms from that balance. Rejecting an action is separate from advancing accepted state. Your explanation is preserved, not automatically graded.` };
    commit("transfer", `Speed ${spec.speed} m/s; commands ${spec.dt} ms; support ${spec.commands} together, no more after idle. After one legal command and an impossible command is rejected at the same receipt time: smallest capacity, max displacement, remaining credit and decision on corrected same-sequence retry?`, response, result) && (feedback("transfer", passed, result.headline, result.explanation), !passed && !response.variant && freshButton("transfer", () => startFresh("transfer")));
  });
  $("#export").addEventListener("click", () => download("anti-cheat-notebook.json", safeJSON(notebook.export(inMemoryDrafts)), "application/json"));
  renderHistory();
  for (let id of ["trust", "time", "build", "transfer"]) {
    let last = notebook.state.attempts.findLast((a) => a.id === id);
    last && (id === "build" || safeJSON(readForm(id)) === safeJSON(last.response)) && replayFeedback(last);
  }
  status(notebook.error || "Saved locally · export before clearing browser data.");
})();
