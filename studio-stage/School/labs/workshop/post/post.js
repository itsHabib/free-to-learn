"use strict";
(() => {
  const M = PostRoom,
    $ = (s) => document.querySelector(s),
    main = $("#work");
  const visits = [
    ["first", "First sort", "Train the post room sorter"],
    ["repair", "Teach it", "Which receipt changes its mind?"],
    ["test", "New mail", "Does the repair travel?"],
    ["price", "One clue", "When should a person step in?"],
    ["desk", "Your desk", "Build a sorter a friend can break"],
  ];
  const names = {
    rush: "New stamp run",
    fog: "Rain and new routes",
    move: "Desk B is closed",
  };
  const actions = {
    A: "Always A",
    seal: "Read the seal",
    district: "Read the district",
    review: "Ask a clerk",
  };
  const shifts = {
    rush: "Two districts. Several letters carry different seals this time.",
    fog: "Rain hides two districts. Two letters are from North, a district absent from the original records.",
    move: "For this one shift, the office sends everything to A. Even West. The desk change is missing from the two clues.",
  };
  const fees = {
    A: "No clue · free",
    seal: "1 stamp each",
    district: "2 stamps each",
    review: "4 stamps each",
  };
  const features = {
    both: "Both allowed",
    seal: "Seal only",
    district: "District only",
  };
  const defaults = () => ({
    feature: "both",
    examples: ["SEA", "MWB", "SEA", "MWB", "MEA"],
    test: "rush",
    penalty: 7,
  });
  const opts = (choices, value) =>
    Object.entries(choices)
      .map(
        ([id, t]) =>
          `<option value="${id}"${String(value) === id ? " selected" : ""}>${t}</option>`,
      )
      .join("");
  const select = (id, label, choices, value) =>
    `<label><span>${label}</span><select id="${id}">${opts(choices, value)}</select></label>`;
  const choice = (list, v, attr) =>
    Object.entries(list)
      .map(
        ([id, t]) =>
          `<button data-${attr}="${id}" aria-pressed="${v === id}">${t}</button>`,
      )
      .join("");
  const seal = (s) =>
    `<span class="seal"><i class="${s.toLowerCase()}" aria-hidden="true">${s === "Sun" ? "☀" : "☾"}</i>${s}</span>`;
  const note = (good, title, why) =>
    `<div class="call${good ? "" : " review"}"><strong>${title}</strong>${why}</div>`;
  const correctModel = M.train(M.desk("fixed")),
    message = $("#local");
  const answers = new Set(["A", "B", "hold"]);
  const nm = "ftl.post.v1";
  let rows = [],
    draft = defaults(),
    keep = true;
  function readState() {
    try {
      const previous = localStorage.getItem(nm);
      if (!previous) return;
      const s = JSON.parse(previous);
      if (
        !Array.isArray(s.rows) ||
        s.rows.length > 80 ||
        !M.decode(s.design) ||
        !s.rows.every(
          (r) =>
            Number.isInteger(r.stage) &&
            visits[r.stage] &&
            typeof r.help === "boolean" &&
            typeof r.ok === "boolean" &&
            [r.what, r.action, r.why].every(
              (txt) => typeof txt === "string" && txt.length < 600,
            ),
        )
      )
        throw Error("invalid");
      rows = s.rows;
      draft = M.decode(s.design);
    } catch {
      keep = false;
      message.textContent =
        "Earlier post room notes could not be opened. Nothing was replaced. New decisions stay in this tab. You can still save them.";
    }
  }
  readState();
  let stage = 0,
    trainFeature = "both",
    amend = "none",
    chosenShift = "rush",
    payment = 7,
    week = "rush",
    payAction = "";
  function persist() {
    if (!keep) return;
    try {
      localStorage.setItem(
        nm,
        JSON.stringify({ rows, design: M.encode(draft) }),
      );
    } catch {
      keep = false;
      message.textContent =
        "This browser cannot save here. Decisions stay in this tab. Save notes before closing.";
    }
  }
  function nav() {
    $("#route").innerHTML = visits
      .map(
        ([id, t], i) =>
          `<a href="#${id}"${stage === i ? ' aria-current="page"' : ""}><i>0${i + 1}</i> ${t}${rows.some((e) => e.stage === i && e.ok) ? '<span aria-label="Passed">✓</span>' : ""}</a>`,
      )
      .join("");
  }
  function record(what, action, why, ok, prediction = ok, repaired = null) {
    rows.push({
      stage,
      what,
      action,
      why,
      ok,
      prediction,
      repaired,
      help: !!$("#help")?.checked,
    });
    if (rows.length > 80)
      rows.splice(
        rows.findIndex(
          (r, i) => rows.findIndex((x) => x.stage === r.stage) !== i,
        ),
        1,
      );
    persist();
    nav();
  }
  const help = `<label class="hint"><input id="help" type="checkbox"> I used a hint or help for this choice</label>`;
  const title = () =>
    `<div class="label">Post room · 0${stage + 1} / 05</div><h1>${visits[stage][2]}</h1>`;
  const forward = (text, extra = "") =>
    `<div class="follow"><a class="next" href="#${visits[stage + 1][0]}">${text} →</a>${extra}</div>`;
  function paint(pick) {
    const why =
      pick === "B"
        ? "It chose B, but the letter came back."
        : pick === "hold"
          ? "It did not wait. It sent the letter to B."
          : "A was the right desk. The sorter chose B.";
    const explain =
      "Both clues got all four old letters right. This sorter breaks that tie by reading the seal. Every Moon receipt says B. The clerk says this East letter belongs at A.";
    $("#art").innerHTML = postScene(true);
    $("#result").innerHTML = note(pick === "B", why, explain);
    $("#first-reveal").innerHTML =
      `<section class="card teaching"><div class="columns"><div><span class="label">The rule it learned</span><h2>Two perfect scores. Different deliveries.</h2>
      <p>Each receipt is a <b>training example</b>. Its desk is the <b>label</b> we want the sorter to predict. A <b>feature</b> is a clue it can read, such as the seal.</p>
      <p>A <b>specialist</b> here is a small model trained for one decision. This one asks which single clue got more training examples right. A tie between clues goes to the seal.</p></div>
      <div>${diagram(M.train(M.desk()), 4)}<p class="small">The letters in the circles are the desks on the old receipts. Follow each row to the answer the rule would give.</p></div></div>
      ${forward("Teach it with the returned letter")}</section>`;
    record(
      "Moon seal on an East letter",
      { A: "A", B: "B", hold: "Ask a person" }[pick],
      why + " " + explain,
      pick === "B",
    );
  }
  function firstView() {
    main.innerHTML = `<div class="intro">
      <section class="story">${title()}
      <p>A program sends letters to A or B. A mistake costs a day. It learned from four receipts. Today’s letter pairs a <b>Moon</b> seal with <b>East</b>.</p>
      <p>The program tries one rule per clue. It keeps the rule that gets more old receipts right. A tie goes to the <b>seal</b>.</p></section>
      <figure class="art" id="art">${postScene(false)}</figure>
      <section class="question"><h2>Which desk will it pick?</h2>
      <div class="buttons" id="first">${choice({ A: "Desk A", B: "Desk B", hold: "Ask a person" }, "", "first")}</div>${help}<div id="result" role="status"></div></section>
      <div class="results" id="first-reveal"></div>
    </div>`;
    $("#first").onclick = (e) => {
      const pick = e.target.closest("button")?.dataset.first;
      if (!answers.has(pick)) return;
      for (const btn of $("#first").children)
        btn.setAttribute("aria-pressed", String(btn.dataset.first === pick));
      paint(pick);
    };
  }

  function diagram(m, n, feature = "both") {
    function draw(f) {
      const rule = m[f],
        enabled = feature === "both" || feature === f;
      const lines = Array.from(rule.votes, ([name, v]) => {
        const result = rule.predict({ [f]: name }),
          circles = (letter) =>
            `<b class="${letter.toLowerCase()}">${letter}</b>`.repeat(
              v[letter],
            );
        return `<div class="vote"><span>${f === "seal" ? seal(name) : name}</span><div class="counts" aria-label="${v.A} for A and ${v.B} for B. Result ${result || "clerk"}">${circles("A") + circles("B")} <span class="arrow">→</span><strong>${result || "Clerk"}</strong></div></div>`;
      }).join("");
      return `<div class="rule ${m.chosen === rule ? "chosen" : ""}"><strong>${f === "seal" ? "Seal" : "District"} · ${rule.hits} / ${n}</strong>${lines}<p class="small">${!enabled ? "Hidden from the sorter" : m.chosen === rule ? "✓ Chosen clue" : "Other clue"}</p></div>`;
    }
    return `<div class="votes">${draw("seal")}${draw("district")}</div>`;
  }
  function records(records, highlight = true) {
    return `<table><thead><tr><th scope="col">No.</th><th scope="col">Seal</th><th scope="col">District</th><th scope="col">Label</th></tr></thead><tbody>${records.map((r, i) => `<tr class="${highlight && i === 4 ? "active" : ""}"><td>${i + 1}</td><td>${seal(r.seal)}</td><td>${r.district || "Hidden"}</td><td>${r.desk}</td></tr>`).join("")}</tbody></table>`;
  }
  const patches = {
    none: "Four originals",
    repeat: "Copy an old success",
    copied: "Copy the wrong guess",
    fixed: "Add the clerk’s answer",
  };
  function repair() {
    main.innerHTML = `${title()}<p class="lead">An East letter with a Moon seal went to B. The clerk checked the register and sent it to <b>A</b>. Teach a sorter to send the next one to A. You may add one receipt. A record of what the machine did can disagree with what the clerk verified.</p>
    <div class="pair sheet"><section class="card"><h2>Your training pile</h2><p>Sun letters from East went to A. Moon letters from West went to B. Choose a fifth receipt.</p>
    <div class="buttons" id="receipts">${choice(patches, amend, "amend")}</div>
    <div id="training" class="sheet"></div>
    <div class="tools">${select("allowed", "Clues the sorter may use", features, trainFeature)}</div>
    <p class="small">One rule groups the records by seal. The other groups them by district. The sorter picks one. If both score equally, the seal wins.</p>
    </section><section class="card">
    <h2>Which rule will it keep?</h2><p>Each group votes for a desk. If votes <b>inside a group</b> tie, a clerk gets that letter. Each rule scores one point per correct delivery.</p>
    <div id="votes"></div><p>Predict who gets the next <b>Moon · East</b> letter, then train.</p>
    <div class="buttons" id="forecast">${choice({ A: "A", B: "B", hold: "A clerk" }, "", "prediction")}</div>
    ${help}<div id="learning" role="status"></div></section></div>
    <details><summary>Hint · Compare one disagreement</summary>
    <p>The seal rule learns from all Moon letters together. A new Moon letter for A changes its vote to two for B and one for A. B still wins. Count the East letters next. Try hiding the district after training.</p></details>
    ${forward("Try six new letters")}`;
    const redraw = () => {
      $("#training").innerHTML = records(M.desk(amend));
      $("#learning").replaceChildren();
      $("#votes").replaceChildren();
      for (const b of $("#receipts").children)
        b.setAttribute("aria-pressed", String(b.dataset.amend === amend));
      for (const b of $("#forecast").children)
        b.setAttribute("aria-pressed", "false");
    };
    $("#receipts").onclick = (e) => {
      const v = e.target.closest("button")?.dataset.amend;
      if (v) {
        amend = v;
        redraw();
      }
    };
    $("#allowed").onchange = (e) => {
      trainFeature = e.target.value;
      redraw();
    };
    $("#forecast").onclick = (e) => {
      const pick = e.target.closest("button")?.dataset.prediction;
      if (!answers.has(pick)) return;
      const training = M.desk(amend),
        model = M.train(training, trainFeature),
        actual = model.chosen.predict(M.envelope("MEA")) || "hold";
      $("#votes").innerHTML = diagram(model, training.length, trainFeature);
      for (const b of $("#forecast").children)
        b.setAttribute("aria-pressed", String(b.dataset.prediction === pick));
      const ok =
        amend === "fixed" &&
        model.chosen.feature === "district" &&
        pick === actual;
      let why = {
        none: "Only the originals voted. The two rules agree on the old mail. They disagree on the new letter.",
        repeat:
          "A duplicate counts as another vote. Both rules still fit every receipt. More copies have taught it nothing about Moon letters from East.",
        copied:
          "That fifth label repeats the bad delivery. The seal gets a perfect score on the written answers. The desk can still be wrong. Check the clerk’s version.",
        fixed:
          "The corrected receipt costs the seal one point. It still sends a Moon letter to B by two votes to one. Every East receipt says A.",
      }[amend];
      if (trainFeature !== "both")
        why +=
          " You allowed only the " +
          trainFeature +
          " rule. The other group is shown for comparison. Try both clues.";
      if (amend !== "fixed") why += " Try the verified fifth receipt.";
      if (pick !== actual)
        why += " Follow the votes in the chosen rule and predict again.";
      const head = `${model.chosen.feature === "seal" ? "Seal" : "District"} sends it to ${actual}. ${pick === actual ? "You predicted that." : "You chose " + (pick === "hold" ? "a clerk" : pick) + "."}`;
      $("#learning").innerHTML = note(ok, head, why);
      record(
        patches[amend] + " · " + features[trainFeature],
        pick === "hold" ? "Clerk" : pick,
        head + " " + why,
        ok,
        pick === actual,
        actual === "A" && amend === "fixed",
      );
    };
    redraw();
  }

  function observation(t) {
    return `${t.hits} right · ${t.wrong} wrong · ${t.held} to a clerk`;
  }
  function ledger(t, charges = false) {
    return `<table class="trial">
      <thead><tr><th scope="col">Seal</th><th scope="col">District</th><th scope="col">Sent to</th><th scope="col">Due at</th>${charges ? "<th scope='col'>Cost</th>" : ""}</tr></thead>
      <tbody>${t.rows.map(({ letter: l, decision, held, wrong, total }) => `<tr><td>${seal(l.seal)}</td><td>${l.district || "Hidden"}</td><td class="${held ? "held" : wrong ? "bad" : ""}">${decision || "Clerk"}${wrong ? " ✕" : ""}</td><td>${l.desk}</td>${charges ? `<td>${total}</td>` : ""}</tr>`).join("")}</tbody></table>`;
  }
  function outcomeTest() {
    let bet = "";
    main.innerHTML = `${title()}<p class="lead">One corrected receipt taught a sorter to use the district. The original used the seal. Six later letters have verified destinations. Neither sorter trained on those six. Will the correction still help?</p>
    <div class="tools">${select("shift", "Change the delivery run", names, chosenShift)}</div>
    <div class="pair sheet">
    <section class="card"><h2>Six fresh envelopes</h2><p id="rules"></p><div id="covered"></div></section>
    <section class="card"><h2>Which sorter gets more right?</h2>
    <p>Compare the two rules below. A blank district or a new one goes to a clerk. A handoff counts as neither a correct nor a wrong automatic delivery.</p>
    <div class="votes"><div class="rule"><strong>Original · Seal</strong><p>Sun → A<br>Moon → B</p></div><div class="rule"><strong>Corrected · District</strong><p>East → A<br>West → B</p></div></div>
    <p>The register stays closed until you choose. You can count disagreements now. What would have to be true for your prediction to hold?</p>
    <div class="tools"><label><span>My assumption</span><select id="assumption"><option>Districts still set the desk</option><option>Seals now set the desk</option><option>Every letter goes to A</option><option>I need more evidence</option></select></label></div>
    <div class="buttons" id="judge">${choice({ seal: "Original", district: "Corrected", tie: "A tie" }, "", "test")}</div>
    ${help}<div id="result" role="status"></div></section></div>
    <div id="compare"></div><details><summary>When is a test still new?</summary><p>These are separate deliveries. Some have the same clues as old letters. They test a change in how often those clues go together. Once you have used their answers to adjust a rule, set aside different deliveries to check your next claim.</p></details>
    ${forward("Set a price on mistakes")}`;
    function reset() {
      $("#rules").textContent = shifts[chosenShift];
      $("#covered").innerHTML =
        `<table><thead><tr><th scope="col">No.</th><th scope="col">Seal</th><th scope="col">District</th></tr></thead><tbody>${M.batch(
          M.mail[chosenShift],
        )
          .map(
            (r, i) =>
              `<tr><td>${i + 1}</td><td>${seal(r.seal)}</td><td>${r.district || "Hidden"}</td></tr>`,
          )
          .join("")}</tbody></table>`;
      $("#compare").replaceChildren();
      $("#result").replaceChildren();
      for (const b of $("#judge").children)
        b.setAttribute("aria-pressed", "false");
    }
    $("#shift").onchange = (e) => {
      chosenShift = e.target.value;
      reset();
    };
    $("#assumption").onchange = reset;
    $("#judge").onclick = (e) => {
      bet = e.target.closest("button")?.dataset.test;
      if (!bet) return;
      const batch = M.batch(M.mail[chosenShift]);
      const old = M.bill(batch, M.train(M.desk()), "seal", 1),
        fixed = M.bill(batch, correctModel, "district", 1);
      const verdict =
        old.hits === fixed.hits
          ? "tie"
          : fixed.hits > old.hits
            ? "district"
            : "seal";
      const why = {
        rush: "The seals changed. The destinations still follow the district. Old successes alone did not tell you which fact mattered.",
        fog: "The original sends more automatically and also makes mistakes. The corrected rule passes four to a clerk. You need the price of the clerk before choosing a policy.",
        move: "They each deliver three correctly. Their misses differ. Neither knows B has closed. Route everything to A until B reopens. An explicit rule can replace both models.",
      }[chosenShift];
      const score = `Seal ${old.hits} of 6. District ${fixed.hits} of 6.`;
      const expected = ["rush", "seal", "move", "unsure"][
        $("#assumption").selectedIndex
      ];
      const comparison =
        expected === "unsure"
          ? "You held judgment. Which row would you ask about first?"
          : chosenShift === expected
            ? "The register supports that assumption on this run."
            : chosenShift === "fog" && expected === "rush"
              ? "The two familiar districts still fit. Four addresses need more evidence."
              : "The register challenges that assumption. Find one counterexample.";
      const claim = $("#assumption").value;
      $("#result").innerHTML = note(
        bet === verdict,
        score +
          " " +
          (bet === verdict ? "You called it." : "Check the two logs."),
        comparison + " " + why,
      );
      for (const b of $("#judge").children)
        b.setAttribute("aria-pressed", String(b.dataset.test === bet));
      $("#compare").innerHTML =
        `<div class="pair sheet">${[old, fixed].map((t, i) => `<section class="card"><h2>${i ? "Corrected" : "Original"}</h2><p>${observation(t)}</p>${ledger(t)}</section>`).join("")}</div><div class="buttons"><button id="switch">Try ${names[chosenShift === "rush" ? "fog" : chosenShift === "fog" ? "move" : "rush"]} →</button></div>`;
      $("#switch").onclick = () => {
        chosenShift =
          chosenShift === "rush"
            ? "fog"
            : chosenShift === "fog"
              ? "move"
              : "rush";
        $("#shift").value = chosenShift;
        reset();
        $("#shift").focus();
      };
      record(
        names[chosenShift] +
          " · " +
          claim +
          " · More automatic deliveries right?",
        { seal: "Seal", district: "District", tie: "Tie" }[bet],
        score + " " + comparison + " " + why,
        bet === verdict,
      );
    };
    reset();
  }
  function priceCards(v, picked) {
    return v
      .map(
        (t) =>
          `<button data-pay="${t.action}" aria-pressed="${picked === t.action}" class="${picked && t.best ? "best" : ""}"><strong>${actions[t.action]}</strong><b>${picked ? t.total : "?"}</b><small>${!picked ? fees[t.action] : t.best ? "Lowest total" : t.held ? `${t.held} to a clerk` : `${t.wrong} wrong`}</small></button>`,
      )
      .join("");
  }
  function line(t, fee) {
    return `${t.look} to read clues + ${t.held} × 4 for clerks + ${t.wrong} × ${fee} for misses = ${t.total} stamps.`;
  }
  function pricing() {
    payAction = "";
    main.innerHTML = `${title()}
    <p class="lead">Each miss costs a day. Give that delay a price in stamps. Your sorter may read <b>one clue per letter</b>. Buy the same clue for all six, send all to A for free, or let a clerk handle the lot. Can you find the cheapest plan?</p>
    <section class="card sheet"><div class="columns">
    <div><h2>Set the stakes</h2><p>A seal costs 1 stamp. Sun goes to A and Moon to B. A district costs 2. East goes to A and West to B.</p>
    <p>A clerk costs 4 and always gets it right here. If a clue is blank or new, pay for the clue <b>and</b> the clerk.</p></div>
    <div><div class="tools">${select("routeCost", "Delivery run", names, week)}${select("fee", "Stamps per mistake", prices, payment)}</div><p id="summary"></p></div>
    </div>
    <div id="question"></div>${help}<div id="priceCards" class="priceGrid"></div><div role="status" id="verdict"></div></section>
    <div id="invoice"></div><p class="small sheet">These totals compare just four plans on a known batch. In a real post room, decide before the next letters arrive. A different mix of letters or a fallible clerk changes the decision.</p>
    ${forward("Make your own batch")}`;
    function quote() {
      const letters = M.batch(M.mail[week]);
      const costs = M.compare(letters, correctModel, payment);
      const key = {
        rush: "Four envelopes have the opposite seal to the one on the old receipts.",
        fog: "Two hidden districts and two from North need a clerk if you buy the district.",
        move: "Every correct answer today is A.",
      };
      $("#summary").innerHTML = `<b>${key[week]}</b> Six letters in all.`;
      const plain = costs[0],
        s = costs[1],
        d = costs[2];
      $("#question").innerHTML =
        `<p class="call">Always A misses ${plain.wrong}. The seal misses ${s.wrong}. The district misses ${d.wrong} and hands off ${d.held}. Pick the cheapest plan, then compare the bills.</p>`;
      $("#priceCards").innerHTML = priceCards(costs, payAction);
      const t = costs.find((x) => x.action === payAction);
      $("#verdict").replaceChildren();
      $("#invoice").replaceChildren();
      if (!t) return;
      const leaders = costs
        .filter((x) => x.best)
        .map((x) => actions[x.action])
        .join(" and ");
      const low = costs.find((x) => x.best).total;
      const why = `Lowest cost · ${leaders} for ${low}. ${week === "fog" ? "A district you cannot read can cost more than a direct handoff." : week === "move" ? "The temporary rule is free and sends all six correctly." : "Every letter pays for a clue, even when it would have reached A without help."}`;
      $("#verdict").innerHTML = note(
        t.best,
        (t.best ? "A lowest price. " : "Compare the other totals. ") +
          line(t, payment),
        why,
      );
      $("#invoice").innerHTML =
        `<div class="pair sheet"><section class="card"><h2>${actions[t.action]} · ${t.total}</h2><p>${observation(t)}</p>${ledger(t, true)}</section>
      <div class="card teaching"><h2>Try to reverse your decision</h2><ol class="steps"><li>Start with the new stamp run. Compare the same six letters with each mistake priced at 1 stamp and then 7.</li><li>Now try the rainy shift with a missed delivery priced at 12. Is a clerk still too expensive?</li><li>Close desk B. Can you beat both learned rules for free?</li></ol><button id="contrast">Next price challenge →</button></div></div>`;
      $("#contrast").onclick = () => {
        [week, payment] =
          week === "rush" && payment === 1
            ? ["rush", 7]
            : week === "rush"
              ? ["fog", 12]
              : week === "fog"
                ? ["move", 12]
                : ["rush", 1];
        $("#routeCost").value = week;
        $("#fee").value = payment;
        payAction = "";
        quote();
        $("#routeCost").focus();
      };
      record(
        names[week] + " · " + payment + " per miss",
        actions[t.action],
        line(t, payment) + " " + why,
        t.best,
      );
    }
    $("#priceCards").onclick = (e) => {
      const a = e.target.closest("button")?.dataset.pay;
      if (!a) return;
      payAction = a;
      quote();
      $("#priceCards [aria-pressed=true]").focus({ preventScroll: true });
    };
    $("#fee").onchange = () => {
      payment = +$("#fee").value;
      payAction = "";
      quote();
    };
    $("#routeCost").onchange = () => {
      week = $("#routeCost").value;
      payAction = "";
      quote();
    };
    quote();
  }
  const prices = Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => [i + 1, i + 1]),
  );

  function download(filename, text, mime = "text/plain") {
    const a = document.createElement("a");
    const url = URL.createObjectURL(
      new Blob([text], { type: mime + ";charset=utf-8" }),
    );
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function materialize() {
    const args = JSON.stringify(draft, null, 2);
    return `// A friend runs a post room. Can a new seal trick this sorter?
// Change ONE training receipt below. Predict which single clue it will use.
// With Node.js 20 or newer, run node sorter.mjs in this folder.
// Letters use S/M for Sun/Moon, E/W for East/West and A/B for the verified desk.
const design = ${args};

${[M.fit, M.train, M.bill, M.envelope, M.batch].map((fn) => fn.toString()).join("\n\n")}

const receipts = design.examples.map(envelope);
const learned = train(receipts,design.feature);
const test = batch(${JSON.stringify(M.mail[draft.test])});
const result = bill(test, learned, learned.chosen.feature, design.penalty);
console.log("Using", result.action, "·", learned.chosen.hits, "of", receipts.length, "training receipts");
console.table(result.rows.map(x=>({...x.letter, sent:x.decision || "Clerk", cost:x.total})));
console.log(result.hits,"right,",result.wrong,"wrong,",result.held,"sent to a clerk.",result.total,"stamps.");
// Compare with a rule that always chooses A. A tie in a group gets a clerk.
console.log("Always A costs", bill(test,learned,"A",design.penalty).total);
// N is North. X hides the district. The simulated clerk can always read the register.
// Adjusted a rule using these results? Try a different delivery run before relying on it.
`;
  }

  function own() {
    main.innerHTML = `${title()}
    <p class="lead">You have five delivery records and a sorter that keeps one clue. Change one recorded desk. Can you make it choose the seal and still get every training label right? Predict the bill for the next six letters. Give a partner the same setup.</p>
    <div class="pair sheet">
    <section class="card"><h2>Edit the receipts</h2><p class="small">These are fictional training labels. You can deliberately make one wrong.</p>
    <div id="slips" class="sheet"></div>
    <div class="buttons"><button id="add">+ Receipt</button><button id="example">Restore five</button></div>
    <div id="fields" class="tools"></div>
    <h3 class="sheet">Choose the better plan for this price</h3>
    <p>The trained model pays 1 per seal or 2 per district. A handoff costs another 4. Always A uses no clue. Both pay for each mistake.</p>
    <div class="buttons" id="guess">${choice({ model: "Model", A: "Always A", tie: "Equal cost" }, "", "guess")}</div>
    ${help}
    </section>
    <section class="card">
      <h2 id="selected">Fit your rule</h2>
      <div id="grouping"></div><p id="preview"></p>
      <details><summary>See the six deliveries before predicting</summary>
      <p>These are separate test letters. The last column is the desk that should get each one. Compare the trained rule above with always choosing A. The sorter has no access to these answers when it chooses.</p>
      <div class="sheet" id="trial-slips"></div></details>
      <div role="status" id="receipt"></div>
      <div id="account"></div>
    </section>
    </div>
    <section class="ticket sheet">
      <p class="label">Compare two desks</p><h2>Same letters, separate calls</h2>
      <p>Take turns on a device or give a friend this code. It carries only the printed training records, allowed clues, delivery run and price. No answers or personal details. Try the decision separately. Then point to the first letter where you disagree.</p>
      <p><b id="code"></b></p>
      <div class="tools"><button id="copy">Copy setup</button><label>Partner’s setup<input id="shared" spellcheck="false" placeholder="POST1-…" maxlength="44" autocomplete="off"></label><button id="open">Try this setup</button></div>
      <p id="sharing" role="status"></p>
    </section>
    <section class="card sheet">
      <h2>Optional · Change the real rule</h2><p>Save <code>sorter.mjs</code> in a new folder. Node.js runs JavaScript outside a browser. If you have it, open a terminal there. Use <code>node --version</code> to check for version 20 or newer. Then run <code>node sorter.mjs</code>. Compare each row with your bill.</p>
      <p>Open the same file in a text editor. Find <code>function train</code>. Its test <code>district.hits &gt; seal.hits</code> asks if the district got more right. Change <code>&gt;</code> to <code>&gt;=</code>, save and run again. Compare the four original receipts and then all five. Which result is a tie-breaking choice? Use only made-up records if you share the file.</p>
      <div class="buttons"><button class="primary" id="codeFile">Save sorter.mjs</button><a href="data:application/octet-stream;base64,IyBUcmFpbiB0aGUgcG9zdCByb29tIHNvcnRlcgoKQSB3cm9uZyBkZXNrIGRlbGF5cyBhIGxldHRlciBieSBhIGRheS4gRm91ciBvbGQgcmVjZWlwdHMgc2F5IHRoYXQgYSBTdW4gc2VhbCBhbmQgRWFzdCB3ZW50IHRvIEEsIHR3aWNlLiBBIE1vb24gc2VhbCBhbmQgV2VzdCB3ZW50IHRvIEIsIHR3aWNlLiBUb2RheeKAmXMgbGV0dGVyIHBhaXJzIE1vb24gd2l0aCBFYXN0LiBIb3cgY291bGQgYSBzb3J0ZXIgZ2V0IGV2ZXJ5IHJlY2VpcHQgcmlnaHQgYW5kIHN0aWxsIGRlbGF5IHRoZSBsZXR0ZXI/CgpbT3BlbiB0aGUgcG9zdCByb29tXShpbmRleC5odG1sKSBpbiBhIGJyb3dzZXIuIFlvdSBjYW4gYWxzbyB0cnkgdGhlIGZpcnN0IGZvdXIgY2hvaWNlcyBvbiBwYXBlci4gQWxsIGxldHRlcnMgYXJlIGZpY3Rpb25hbC4KCiMjIDEgwrcgUGljayB0aGUgcnVsZQoKVGhlIHNvcnRlciBncm91cHMgcmVjZWlwdHMgYnkgc2VhbCBhbmQgbG9va3MgYXQgdGhlIG1vc3QgZnJlcXVlbnQgZGVzayBpbiBlYWNoIGdyb3VwLiBJdCBkb2VzIHRoZSBzYW1lIGZvciBkaXN0cmljdC4gQSB0aWUgd2l0aGluIGEgZ3JvdXAgc2VuZHMgdGhlIGxldHRlciB0byBhIGNsZXJrLiBBIHRpZSBiZXR3ZWVuIHRoZSB0d28gcnVsZXMgZ29lcyB0byB0aGUgc2VhbC4gV2hpY2ggZGVzayBkb2VzIHRoZSBzb3J0ZXIgcGljayBmb3IgdGhlIG5ldyBsZXR0ZXI/Cgo8ZGV0YWlscz4KPHN1bW1hcnk+Q29tcGFyZSB5b3VyIGNob2ljZTwvc3VtbWFyeT4KCkJvdGggcnVsZXMgZ290IGZvdXIgcmlnaHQuIFRoZSBzZWFsIHdpbnMgdGhlIHRpZSwgc28gTW9vbiBnb2VzIHRvIEIuIFRoZSBjbGVyayBjaGVja3MgdGhlIHJlZ2lzdGVyLiBUaGUgbGV0dGVyIHNob3VsZCBnbyB0byBBLiBUaGUgZm91ciBvbGQgcmVjZWlwdHMgbmV2ZXIgc2VwYXJhdGVkIHRoZSB0d28gY2x1ZXMuCgo8L2RldGFpbHM+CgojIyAyIMK3IENoYW5nZSB0aGUgZXZpZGVuY2UKCkluICoqVGVhY2ggaXQqKiwgYWRkIGEgY29weSBvZiB0aGUgbWFjaGluZeKAmXMgd3JvbmcgZ3Vlc3MsIHRoZW4gdHJ5IHRoZSBjbGVyaydzIGFuc3dlciBpbnN0ZWFkLiBXaXRoIGJvdGggY2x1ZXMgYXZhaWxhYmxlLCB3aGljaCBuZXcgcmVjb3JkIGNoYW5nZXMgdGhlIHJ1bGU/IFRyeSBoaWRpbmcgdGhlIGRpc3RyaWN0LgoKPGRldGFpbHM+CjxzdW1tYXJ5PkNvdW50IHRoZSB2b3Rlczwvc3VtbWFyeT4KCkNvcHlpbmcgdGhlIGd1ZXNzIGFkZHMgYSBNb29uIGZyb20gRWFzdCBtYXJrZWQgQi4gVGhhdCBnaXZlcyB0aGUgc2VhbCBydWxlIGZpdmUgb2YgZml2ZS4gVGhlIHZlcmlmaWVkIGxhYmVsIEEgZ2l2ZXMgdGhlIGRpc3RyaWN0IHJ1bGUgZml2ZSBvZiBmaXZlLiBBbW9uZyB0aGUgdGhyZWUgTW9vbiBsZXR0ZXJzLCBCIHN0aWxsIGxlYWRzIHR3byB0byBvbmUuIFdpdGggb25seSB0aGUgc2VhbCwgb25lIGNvcnJlY3Rpb24gY2Fubm90IHRlYWNoIHRoZSBtaXNzaW5nIGRpc3RpbmN0aW9uLgoKPC9kZXRhaWxzPgoKIyMgMyDCtyBSZXNlcnZlIHNvbWUgbGV0dGVycyBmb3IgYSBmYWlyIGNoZWNrCgpJbiAqKk5ldyBtYWlsKiosIHByZWRpY3QgaG93IHRoZSBydWxlcyBoYW5kbGUgKipOZXcgc3RhbXAgcnVuKiouIFRoZW4gdHJ5ICoqUmFpbiBhbmQgbmV3IHJvdXRlcyoqLiBTZXBhcmF0ZSBtaXN0YWtlcyBmcm9tIGhhbmRvZmZzLiBXaGljaCBydWxlIHNlbmRzIG1vcmUgbGV0dGVycyBpdHNlbGY/Cgo8ZGV0YWlscz4KPHN1bW1hcnk+T3BlbiB0aGUgcmVnaXN0ZXI8L3N1bW1hcnk+CgpUaGUgZmlyc3QgcnVuIHVzZXMgTW9vbiBFYXN0IEEgdHdpY2UsIFN1biBXZXN0IEIgdHdpY2UsIFN1biBFYXN0IEEgYW5kIE1vb24gV2VzdCBCLiBUaGUgc2VhbCBnZXRzIHR3byByaWdodCBhbmQgdGhlIGRpc3RyaWN0IGdldHMgc2l4LiBJbiByYWluLCB0aGUgZGlzdHJpY3QgcGFzc2VzIHR3byBoaWRkZW4gYWRkcmVzc2VzIGFuZCB0d28gZnJvbSBOb3J0aCB0byBhIGNsZXJrLiBJdCBnZXRzIHR3byByaWdodCBhdXRvbWF0aWNhbGx5LiBUaGUgc2VhbCBnZXRzIGZvdXIgcmlnaHQgYW5kIHR3byB3cm9uZy4gQSBoYW5kb2ZmIHRha2VzIHRpbWUsIHdoaWNoIG1hdHRlcnMgaW4gdGhlIG5leHQgY2hvaWNlLgoKPC9kZXRhaWxzPgoKIyMgNCDCtyBQcmljZSBhIHdyb25nIGRlbGl2ZXJ5CgpJbiAqKk9uZSBjbHVlKiosIGNoYXJnZSA3IHN0YW1wcyBmb3IgYSBtaXN0YWtlIG9uIHRoZSBuZXcgc3RhbXAgcnVuLiBTZW5kIGV2ZXJ5dGhpbmcgdG8gQSBhdCBubyBjaGFyZ2Ugb3IgcGF5IGZvciBvbmUgY2x1ZSBwZXIgbGV0dGVyLiBBIHBlcnNvbiBjYW4gaGFuZGxlIGEgbGV0dGVyIGZvciA0IHN0YW1wcyBhbmQgaXMgYWx3YXlzIGNvcnJlY3QgaW4gdGhpcyBleGFtcGxlLgoKPGRldGFpbHM+CjxzdW1tYXJ5PkNvbXBhcmUgZm91ciBiaWxsczwvc3VtbWFyeT4KCkFsd2F5cyBBIG1pc3NlcyB0aHJlZSBmb3IgMjEgc3RhbXBzLiBTaXggc2VhbCByZWFkaW5ncyBjb3N0IDYgYW5kIGZvdXIgbWlzdGFrZXMgY29zdCAyOCwgZm9yIDM0LiBEaXN0cmljdCBjb3N0cyAxMiBhbmQgbWFrZXMgbm8gbWlzdGFrZXMuIEEgY2xlcmsgY29zdHMgMjQuIERyb3AgdGhlIHBlbmFsdHkgdG8gMSBhbmQgdGhlIGZpcnN0IHBsYW4gY29zdHMgb25seSAzLiBOb3cgdHJ5IHRoZSByYWlueSBydW4gd2l0aCBhIHBlbmFsdHkgb2YgMTIuIFdoaWNoIHBsYW4gYmVhdHMgcGF5aW5nIGZvciBmb3VyIHdhc3RlZCBkaXN0cmljdCByZWFkaW5ncz8KCjwvZGV0YWlscz4KCiMjIDUgwrcgU2VuZCBhIHB1enpsZQoKSW4gKipZb3VyIGRlc2sqKiwgY2hhbmdlIHRoZSBmaWZ0aCBsYWJlbCBmcm9tIEEgdG8gQi4gUHJlZGljdCB3aG8gY29zdHMgbGVzcyBpbiB0aGUgbmV3IHN0YW1wIHJ1bi4gQ2hvb3NlICoqQ29weSBzZXR1cCoqLiBBIHBhcnRuZXIgd2l0aCB0aGUgc2FtZSBjb3Vyc2UgY2FuIGVudGVyIGl0IGluICoqUGFydG5lcuKAmXMgc2V0dXAqKiBhbmQgc2VsZWN0ICoqVHJ5IHRoaXMgc2V0dXAqKi4gVGhlIGNvZGUgY2FycmllcyB0aGUgdHJhaW5pbmcgcmVjZWlwdHMsIGF2YWlsYWJsZSBjbHVlcywgZGVsaXZlcnkgcnVuIGFuZCBwcmljZS4gU2hhcmUgeW91ciBwcmVkaWN0aW9ucyBhZnRlciBib3RoIG9mIHlvdSBoYXZlIGRlY2lkZWQuCgpUcnkgYFBPU1QxLUJSNy1TRUFNV0JTRUFNV0JNRUFgIGZvciB0aGUgdmVyaWZpZWQgZmlmdGggcmVjZWlwdC4gV2hpbGUgdGhlIGNvZGUgaXMgb3BlbiB5b3UgY2FuIGNoYW5nZSBhbnkgbGFiZWwsIGFkanVzdCB0aGUgcHJpY2UgYW5kIGtlZXAgdGhlIG5ldyBzZXR1cC4KCkZvciBhIGxvY2FsIGNvZGluZyBleGVyY2lzZSwgY2hvb3NlICoqU2F2ZSBzb3J0ZXIubWpzKiouIE9wZW4gYSB0ZXJtaW5hbCBpbiBpdHMgZm9sZGVyLiBXaXRoIE5vZGUuanMgMjAgb3IgbGF0ZXIsIHJ1biBgbm9kZSBzb3J0ZXIubWpzYC4gVGhlIGZpcnN0IG91dHB1dCBuYW1lcyB0aGUgY2hvc2VuIGNsdWUuIENoYW5nZSBvbmUgZGVzayBpbiBgZGVzaWduLmV4YW1wbGVzYC4gVGhlIHRocmVlIGxldHRlcnMgbWVhbiBzZWFsLCBkaXN0cmljdCBhbmQgZGVzdGluYXRpb24sIHNvIGBNRUFgIG1lYW5zIE1vb24sIEVhc3QsIEEuIFByZWRpY3Qgd2hpY2ggbGluZSBvZiB0aGUgYmlsbCB3aWxsIGNoYW5nZSBmaXJzdC4gU2F2ZSBhbmQgcnVuIGFnYWluLiBXaGVyZSBkb2VzIHRoZSBleGFtcGxlIHVzZSB0aGUgdmVyaWZpZWQgYW5zd2Vycz8KCjxkZXRhaWxzPgo8c3VtbWFyeT5DaGVjayB3aGVyZSB0aGUgYW5zd2VycyBnbzwvc3VtbWFyeT4KClRoZSBmdW5jdGlvbiBgZml0YCBjb3VudHMgdm90ZXMgdXNpbmcgbGFiZWxzIGluIHRoZSB0cmFpbmluZyBwaWxlLiBJdCBuZXZlciBzZWVzIHRoZSBuZXh0IHJ1biBpbiB0cmFpbmluZy4gRHVyaW5nIGEgdGVzdCwgYHByZWRpY3RgIHJlYWRzIG9ubHkgdGhlIGNob3NlbiBjbHVlLiBUaGUgZnVuY3Rpb24gYGJpbGxgIGNvbnN1bHRzIGEgdGVzdCBsZXR0ZXIncyBkZXNrIGFmdGVyIGEgZGVjaXNpb24gdG8gcHJpY2UgYSBtaXN0YWtlLiBJZiB5b3UgdXNlIGEgdGVzdCBsZXR0ZXIgdG8gaW1wcm92ZSB0aGUgbW9kZWwsIGdldCBhIGZyZXNoIHJ1biBmb3IgeW91ciBuZXh0IGNsYWltLgoKPC9kZXRhaWxzPgoKIyMgVHJ5IHRoZSBzYW1lIGlkZWEgaW4gd29yZHMKCltTb3J0IHRoZSB0aGVhdHJlIGluYm94XSguLi9kaXNwYXRjaC9pbmRleC5odG1sKS4gQXNrIHdoZXRoZXIgdGhlIG1vZGVsIGhhcyBsZWFybmVkIHdobyBjYW4gZml4IHRoZSBzdGFnZSBsaWdodCBvciBtZXJlbHkgd2hpY2ggZGF5IGEgbm90ZSB3YXMgd3JpdHRlbi4gU2F2ZSB0aGUgc2NyaXB0IG9yIG5vdGVib29rIHRoZXJlIGlmIHlvdSB3YW50IHRvIGVkaXQgYSB0ZXh0IG1vZGVsLgoKWW91ciBkaXNwYXRjaCBoaXN0b3J5IHN0YXlzIGluIHRoZSBicm93c2VyIHdoZW4gc3RvcmFnZSBpcyBhdmFpbGFibGUuICoqTXkgZGlzcGF0Y2hlcyoqIGNhbiBzYXZlIGEgdGV4dCBjb3B5LiBUaGUgZWRpdGFibGUgc2V0dXAgaG9sZHMgb25lIHRvIHRlbiBwcmludGVkIHJlY29yZHMuIEl0IGFjY2VwdHMgbm8gZnJlZS1mb3JtIG1haWwuIEEgc21hbGwgcnVsZSB0cmFpbmVkIG9uIHRoZXNlIGxldHRlcnMgc2F5cyBub3RoaW5nIGFib3V0IHJlYWwgc29ydGluZyBhY2N1cmFjeS4K" download="README.md">Worked guide</a><a href="data:application/octet-stream;base64,LS0tCm5hbWU6IHBvc3Qtcm9vbS1zb3J0ZXIKZGVzY3JpcHRpb246IFRyYWluIGEgc21hbGwgb25lLWNsdWUgY2xhc3NpZmllciwgYXVkaXQgYSBjb3JyZWN0aW9uLCBjb3VudCBoYW5kb2ZmcyBhbmQgY29tcGFyZSB0aGUgY29zdCBvZiBhIGZpeGVkIHJ1bGUuIFVzZSBmaWN0aW9uYWwgZGF0YS4KLS0tCgojIEd1aWRlIGZvciBhbiBhZ2VudCBoZWxwaW5nIGEgbGVhcm5lcgoKQSBjbGVyayB0cmFpbnMgYSBzb3J0ZXIgb24gb2xkIHJlY2VpcHRzLiBUaGUgc2FtZSB0d28gY2x1ZXMgaGF2ZSBhbHdheXMgYXBwZWFyZWQgdG9nZXRoZXIuIENoYW5nZSB3aGljaCBzZWFsIGlzIG9uIGFuIGVudmVsb3BlIGFuZCBpdCBtYXkgYXJyaXZlIGEgZGF5IGxhdGUuCgoxLiBBc2sgdGhlIGxlYXJuZXIgdG8gcHJlZGljdCB0aGUgZGVzdGluYXRpb24gb2YgTW9vbiBwbHVzIEVhc3QgdXNpbmcgZm91ciByZWNlaXB0cyBpbiBgaW5kZXguaHRtbGAuIENvbXBhcmUgYm90aCBzaW5nbGUtY2x1ZSBydWxlcyBiZWZvcmUgcmV2ZWFsaW5nIHRoZSB2ZXJpZmllZCBkZXNrLiBLZWVwIGxhYmVscyBzZXBhcmF0ZSBmcm9tIGlucHV0cy4KMi4gVXNlICoqWW91ciBkZXNrKiogdG8gc2F2ZSBgc29ydGVyLm1qc2AuIEZpbmQgYGZ1bmN0aW9uIGZpdGAgaW4gdGhhdCBmaWxlLiBFYWNoIHNlZW4gdmFsdWUgbWFwcyB0byB0d28gY291bnRzLiBGb2xsb3cgYSBuZXcgTW9vbiBsZXR0ZXIgdGhyb3VnaCB0aGUgY2hvc2VuIGJyYW5jaCBpbiBgcHJlZGljdGAuIEEgbWlzc2luZyBvciB0aWVkIHZhbHVlIGdvZXMgdG8gYSBjbGVyay4gQSB0d28tdG8tb25lIHZvdGUgZGVzY3JpYmVzIHRoZXNlIHJlY2VpcHRzLiBJdCBjYW5ub3QgdGVsbCB5b3UgdGhlIGNoYW5jZSBvZiBiZWluZyByaWdodCB0b21vcnJvdy4KMy4gQXNrIGZvciB0aGUgc21hbGxlc3QgcmVjb3JkIHRoYXQgc2VwYXJhdGVzIHRoZSBydWxlcy4gQ29tcGFyZSBhIGNvcGllZCBndWVzcyB3aXRoIGEgdmVyaWZpZWQgbGFiZWwuIExldCB0aGUgbGVhcm5lciBoaWRlIHRoZSBkaXN0cmljdC4gQXNrIHdoYXQgaW5mb3JtYXRpb24gbm8gYW1vdW50IG9mIHJldHJhaW5pbmcgb24gb25lIGNsdWUgY2FuIHJlc3RvcmUuCjQuIEluICoqWW91ciBkZXNrKiosIHVzZSBgUE9TVDEtQlI3LVNFQU1XQlNFQU1XQk1FQWAuIENvcHkgKipTYXZlIHNvcnRlci5tanMqKiBpbnRvIGEgZnJlc2ggZm9sZGVyIGFuZCBydW4gYG5vZGUgc29ydGVyLm1qc2Agd2l0aCBOb2RlLmpzIDIwIG9yIGxhdGVyLiBLZWVwIHRoZSBvcmlnaW5hbC4gSW4gYSBzZWNvbmQgY29weSByZXBsYWNlIHRoZSBmaW5hbCBgTUVBYCB3aXRoIGBNRUJgLiBQcmVkaWN0IHRoZSBmaXJzdCBkaWZmZXJpbmcgcm93LiBDb25maXJtIDEyIHN0YW1wcyBiZWZvcmUgYW5kIDM0IGFmdGVyLiBSZXBlYXQgb24gdGhlIHJhaW4gcnVuIGJ5IGNoYW5naW5nIHRoZSBwYWdlIHNldHRpbmdzIGFuZCBzYXZpbmcgYSBmcmVzaCBzY3JpcHQuCjUuIEZvciBhIG5ldyBleGFtcGxlLCBjaGFuZ2UgdGhlIG5hbWVzIG9mIHRoZSBjbHVlcyBhbmQgaW52ZW50IHR3byByZWNvcmRzIHRoYXQgbG9vayB0aGUgc2FtZSB0byB0aGUgbW9kZWwgYnV0IG5lZWQgZGlmZmVyZW50IG91dGNvbWVzLiBDb21wYXJlIHRoZSBjb3N0IG9mIGFsd2F5cyBjaG9vc2luZyBvbmUgZGVzayB3aXRob3V0IHJlYWRpbmcgYSBjbHVlLiBJbmNsdWRlIGV2ZXJ5IGhhbmRvZmYgaW4gdGhlIHByaWNlLiBPYnNlcnZlIHdoYXQgYSBjaGFuZ2UgaW4gdGhlIGlucHV0IG1peCBkb2VzLiBEbyBub3QgcHV0IHJlYWwgcmVjb3JkcyBpbnRvIGEgc2hhcmVkIHNldHVwLgoKUmVjb3JkIHdoYXQgdGhlIGxlYXJuZXIgcHJlZGljdGVkIGJlZm9yZSBoZWxwLCB0aGUgc21hbGxlc3QgZmFpbGluZyBleGFtcGxlIGFuZCB0aGUgbmV4dCB1bnNlZW4gY2FzZS4gQSBwYXNzaW5nIHJ1biBjaGVja3MgdGhlc2Ugc3BlY2lmaWMgcmVjb3Jkcy4K" download="SKILL.md">Agent guide</a></div>
    </section><div class="follow"><a class="next" href="../dispatch/index.html">Train a text specialist →</a><button id="see">Review my calls</button></div>`;
    function refresh() {
      const model = M.train(draft.examples.map(M.envelope), draft.feature);
      $("#grouping").innerHTML = diagram(
        model,
        draft.examples.length,
        draft.feature,
      );
      $("#selected").textContent = "Using the " + model.chosen.feature;
      $("#preview").textContent = shifts[draft.test];
      $("#trial-slips").innerHTML = records(M.batch(M.mail[draft.test]), false);
      $("#receipt").replaceChildren();
      $("#account").replaceChildren();
      $("#sharing").replaceChildren();
      $("#code").textContent = M.encode(draft);
      for (const b of $("#guess").children)
        b.setAttribute("aria-pressed", "false");
      persist();
    }
    function rebuild() {
      const drop = (list, i, k) =>
        `<select data-row="${i}" data-col="${k}" aria-label="Receipt ${i + 1} ${["seal", "district", "correct desk"][k]}">${opts(list, draft.examples[i][k])}</select>`;
      $("#slips").innerHTML =
        `<div class="paperline list-head" aria-hidden="true"><span>#</span><span>Seal</span><span>District</span><span>Desk</span><span>Cut</span></div>` +
        draft.examples
          .map(
            (r, i) =>
              `<div class="paperline"><span>${i + 1}</span>${drop({ S: "Sun", M: "Moon" }, i, 0)}${drop({ E: "East", W: "West" }, i, 1)}${drop({ A: "A", B: "B" }, i, 2)}<button aria-label="Remove receipt ${i + 1}" data-cut="${i}" ${draft.examples.length === 1 ? "disabled" : ""}>×</button></div>`,
          )
          .join("");
      $("#add").disabled = draft.examples.length >= 10;
      $("#fields").innerHTML =
        select("clue", "Clues", features, draft.feature) +
        select("next", "Delivery", names, draft.test) +
        select("fine", "Per miss", prices, draft.penalty);
      refresh();
    }
    $("#guess").onclick = (e) => {
      const pick = e.target.closest("button")?.dataset.guess;
      if (!pick) return;
      for (const b of $("#guess").children)
        b.setAttribute("aria-pressed", String(b.dataset.guess === pick));
      const model = M.train(draft.examples.map(M.envelope), draft.feature);
      const batch = M.batch(M.mail[draft.test]),
        result = M.bill(batch, model, model.chosen.feature, draft.penalty),
        base = M.bill(batch, model, "A", draft.penalty);
      const right =
        result.total === base.total
          ? "tie"
          : result.total < base.total
            ? "model"
            : "A";
      const score = `Model ${result.total}, always A ${base.total}.`;
      const why = `${observation(result)}. ${line(result, draft.penalty)} Always A missed ${base.wrong}.`;
      $("#receipt").innerHTML = note(
        right === pick,
        score +
          " " +
          (right === pick ? "You called it." : "Look at the receipts."),
        why,
      );
      $("#account").innerHTML = ledger(result, true);
      record(
        M.encode(draft),
        { model: "Model", A: "Always A", tie: "Equal cost" }[pick],
        score + " " + why,
        right === pick,
      );
    };
    $("#slips").onchange = (e) => {
      const { row, col } = e.target.dataset,
        x = draft.examples[row].split("");
      x[+col] = e.target.value;
      draft.examples[row] = x.join("");
      refresh();
    };
    $("#slips").onclick = (e) => {
      const b = e.target.closest("[data-cut]");
      if (!b || draft.examples.length <= 1) return;
      const cut = +b.dataset.cut;
      draft.examples.splice(cut, 1);
      rebuild();
      $(
        '[data-row="' + Math.min(cut, draft.examples.length - 1) + '"]',
      ).focus();
    };
    $("#add").onclick = () => {
      if (draft.examples.length < 10) draft.examples.push("SWB");
      rebuild();
      $('[data-row="' + (draft.examples.length - 1) + '"]').focus();
    };
    $("#example").onclick = () => {
      draft = defaults();
      rebuild();
    };
    $("#fields").onchange = () => {
      draft.feature = $("#clue").value;
      draft.penalty = +$("#fine").value;
      draft.test = $("#next").value;
      refresh();
    };
    $("#codeFile").onclick = () =>
      download("sorter.mjs", materialize(), "text/javascript");
    $("#copy").onclick = async () => {
      const c = $("#code").textContent;
      try {
        await navigator.clipboard.writeText(c);
        $("#sharing").textContent = "Copied the printed setup.";
      } catch {
        getSelection().selectAllChildren($("#code"));
        $("#sharing").textContent =
          "The printed code is selected. Use Copy to keep it.";
      }
    };
    $("#open").onclick = () => {
      const next = M.decode($("#shared").value);
      if (!next) {
        $("#sharing").textContent =
          "That setup did not open. Check the whole POST1 code. Your desk is unchanged.";
        return;
      }
      draft = next;
      rebuild();
      $("#sharing").textContent = "New setup loaded. Predict the price above.";
      $("#clue").focus();
    };
    $("#see").onclick = showNotes;
    rebuild();
  }
  function feedbackLabel(x) {
    if (x.stage === 1 && typeof x.repaired === "boolean") {
      return (
        (x.prediction ? "Correct prediction" : "Prediction missed") +
        " · " +
        (x.repaired ? "Repair worked" : "Repair still needed")
      );
    }
    return x.ok ? "Correct call" : "Try again";
  }
  function showNotes() {
    const div = $("#log");
    div.replaceChildren();
    const p = document.createElement("p");
    p.textContent =
      "A check marks a completed goal. In Teach it you need both a working repair and a correct prediction. A hint stays marked. The first choice at each stop and the latest calls stay here, up to 80 in all.";
    div.append(p);
    if (!rows.length) div.append("Your next choice will appear here.");
    for (const [i, entry] of rows.entries()) {
      const article = document.createElement("article"),
        t = document.createElement("h3"),
        desc = document.createElement("p"),
        why = document.createElement("p");
      t.textContent = `${i + 1} · ${visits[entry.stage][1]} · ${feedbackLabel(entry)}${entry.help ? " · With help" : ""}`;
      desc.textContent = entry.what + " → " + entry.action;
      why.textContent = entry.why;
      article.append(t, desc, why);
      div.append(article);
    }
    $("#logStatus").textContent = "";
    $("dialog").showModal();
    $("dialog").scrollTop = 0;
  }
  $("#notes").onclick = showNotes;
  $("#close").onclick = () => $("dialog").close();
  $("#saveNotes").onclick = () =>
    download(
      "Post-room.txt",
      [
        "Post room · My decisions",
        ...rows.map(
          (x, i) =>
            `${i + 1}. ${visits[x.stage][1]} · ${x.help ? "With help" : "Unassisted"} · ${feedbackLabel(x)}\n${x.what} → ${x.action}\n${x.why}`,
        ),
        "Current desk · " + M.encode(draft),
      ].join("\n\n") + "\n",
    );
  $("#clearNotes").onclick = () => {
    if (
      !confirm(
        "Remove this post room’s notes and custom setup on this device? Save a copy first if you need them.",
      )
    )
      return;
    try {
      if (keep) localStorage.removeItem(nm);
    } catch {
      $("#logStatus").textContent =
        "This device refused the change. The notes have been kept.";
      return;
    }
    draft = defaults();
    rows = [];
    trainFeature = "both";
    amend = "none";
    chosenShift = "rush";
    payment = 7;
    week = "rush";
    $("dialog").close();
    render();
  };
  function render() {
    const [page, recipe] = location.hash.slice(1).split("/");
    stage = Math.max(
      0,
      visits.findIndex((v) => v[0] === page),
    );
    nav();
    document.title = visits[stage][2] + " · Specialist Workshop";
    [firstView, repair, outcomeTest, pricing, own][stage]();
    if (stage === 4 && recipe) {
      $("#shared").value = recipe;
      $("#sharing").textContent = M.decode(recipe)
        ? "Choose Try this setup to open the shared example."
        : "Unrecognized code. Your desk is unchanged.";
    }
  }
  window.addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });
  render();
})();
