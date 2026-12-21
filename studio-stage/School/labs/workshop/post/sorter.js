"use strict";
// A decision tree with one split. Plain functions, so learners can take the
// actual fitter and the same price calculation into their own Node experiment.
const PostRoom = (() => {
  function fit(rows, feature) {
    const votes = new Map();
    for (const row of rows) {
      const token = row[feature];
      if (!token) continue;
      if (!votes.has(token)) votes.set(token, { A: 0, B: 0 });
      votes.get(token)[row.desk]++;
    }
    function predict(row) {
      const counts = votes.get(row[feature]);
      if (!counts || counts.A === counts.B) return null;
      return counts.A > counts.B ? "A" : "B";
    }
    const hits = rows.filter((row) => predict(row) === row.desk).length;
    return { feature, votes, hits, predict };
  }
  function train(rows, available = "both") {
    const seal = fit(rows, "seal");
    const district = fit(rows, "district");
    const feature =
      available === "both"
        ? district.hits > seal.hits
          ? "district"
          : "seal"
        : available;
    if (feature !== "seal" && feature !== "district")
      throw Error("Choose a printed clue.");
    return { seal, district, chosen: feature === "seal" ? seal : district };
  }
  // Do not use a missing mark as a clue. Send tied and unseen cases to a person.
  function bill(batch, learned, action, penalty) {
    if (!Number.isInteger(penalty) || penalty < 1 || penalty > 12)
      throw Error("Use a whole number from 1 through 12.");
    const prices = { A: 0, seal: 1, district: 2, review: 0 };
    if (!Object.hasOwn(prices, action)) throw Error("Choose a route.");
    const rows = batch.map((letter) => {
      const clue = action === "seal" || action === "district";
      const decision = clue
        ? learned[action].predict(letter)
        : action === "A"
          ? "A"
          : null;
      const held = decision === null;
      const wrong = !held && decision !== letter.desk;
      const look = prices[action],
        delay = held ? 4 : 0,
        loss = wrong ? penalty : 0;
      return {
        letter,
        decision,
        held,
        wrong,
        look,
        delay,
        loss,
        total: look + delay + loss,
      };
    });
    const sum = (key) => rows.reduce((s, r) => s + Number(r[key]), 0);
    return {
      action,
      rows,
      held: sum("held"),
      wrong: sum("wrong"),
      hits: rows.length - sum("wrong") - sum("held"),
      look: sum("look"),
      delay: sum("delay"),
      loss: sum("loss"),
      total: sum("total"),
    };
  }

  function envelope(code) {
    if (!/^[SM][EWNX][AB]$/.test(code))
      throw Error("Check the three marks on this record.");
    return {
      seal: code[0] === "S" ? "Sun" : "Moon",
      district: { E: "East", W: "West", N: "North", X: "" }[code[1]],
      desk: code[2],
    };
  }
  function batch(text) {
    return text.trim().split(/ +/).map(envelope);
  }
  const starter = "SEA MWB SEA MWB";
  const mail = {
    // The first four are the old rush. These next deliveries are distinct.
    rush: "MEA SWB MEA SWB SEA MWB",
    fog: "SXA MXB MWB SEA MNA SNB",
    move: "MEA SWA MEA SWA SEA MWA",
  };
  const correction = {
    none: "",
    repeat: " SEA",
    copied: " MEB",
    fixed: " MEA",
  };
  function desk(add = "none") {
    if (!Object.hasOwn(correction, add)) throw Error("Unknown record.");
    return batch(starter + correction[add]);
  }
  const actions = ["A", "seal", "district", "review"];
  function compare(batch, learned, penalty) {
    const trials = actions.map((a) => bill(batch, learned, a, penalty));
    const low = Math.min(...trials.map((x) => x.total));
    return trials.map((t) => ({ ...t, best: t.total === low }));
  }
  function encode({ examples, feature, test, penalty }) {
    if (
      !Array.isArray(examples) ||
      examples.length < 1 ||
      examples.length > 10 ||
      !examples.every(
        (x) => typeof x === "string" && /^[SM][EW][AB]$/.test(x),
      ) ||
      !["both", "seal", "district"].includes(feature) ||
      !Object.hasOwn(mail, test) ||
      !Number.isInteger(penalty) ||
      penalty < 1 ||
      penalty > 12
    )
      throw Error(
        "Choose one to ten training letters, a clue, a shift and a price.",
      );
    return (
      "POST1-" +
      feature[0].toUpperCase() +
      test[0].toUpperCase() +
      penalty +
      "-" +
      examples.join("")
    );
  }
  function decode(code) {
    if (typeof code !== "string" || code.length > 44) return null;
    const m =
      /^POST1-([BSD])([RFM])([1-9]|1[012])-((?:[SM][EW][AB]){1,10})$/.exec(
        code.trim().toUpperCase(),
      );
    if (!m) return null;
    return {
      feature: { B: "both", S: "seal", D: "district" }[m[1]],
      test: { R: "rush", F: "fog", M: "move" }[m[2]],
      penalty: Number(m[3]),
      examples: m[4].match(/.../g),
    };
  }
  return {
    fit,
    train,
    bill,
    batch,
    desk,
    envelope,
    mail,
    compare,
    actions,
    encode,
    decode,
  };
})();
