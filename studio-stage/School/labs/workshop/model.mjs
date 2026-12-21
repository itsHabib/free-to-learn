import { inspect } from "./decision.mjs";

export const histories = ["ABA", "BAA", "AAB"];

export const fields = {
  history: "Edit order",
  last: "Totals + last",
  counts: "Totals only",
  first: "Keep first",
  ask: "Ask each time",
  action: "Delegate"
};

export function noteViews(stage) {
  if (!Object.hasOwn(fields, stage)) throw new Error("Unknown summary.");
  return histories.map(h => {
    const a = [...h].filter(c => c === "A").length;
    const totals = a + "A " + (h.length - a) + "B";
    const views = {
      history: h,
      last: totals + " / last " + h.at(-1),
      counts: totals,
      first: totals + " / first " + h[0],
      ask: totals + " / told " + h.at(-1),
      action: totals
    };
    const accept = [h.at(-1)];
    if (stage === "action") accept.push("notify last");
    return { view: views[stage], accept };
  });
}

export function observeNotes(stage) {
  return { ...inspect(noteViews(stage)), questions: stage === "ask" ? 1 : 0 };
}

export const letters = [
  ["Sun","East","A"], ["Moon","West","B"], ["Sun","East","A"], ["Moon","East","A"],
  ["Sun","East","A"], ["Moon","West","B"], ["Moon","West","B"], ["Sun","East","A"]
];

export const checks = [
  { name:"No check", price:0 },
  { name:"Seal", price:1 },
  { name:"District", price:2 }
];

// Costs apply to every letter. Pick the cheapest route in this batch.
export function quote(letterRows, missCost) {
  if (!Number.isFinite(missCost) || missCost < 0) throw new Error("Use a nonnegative cost.");
  return checks.map(({ name, price }, index) => {
    const cases = letterRows.map(([seal, district, desk]) => ({
      view: ["any", seal, district][index], accept:[desk]
    }));
    const result = inspect(cases);
    const checking = result.total * price;
    const mistakes = (result.total - result.solved) * missCost;
    return { name, ...result, questions: index ? 1 : 0, checking, mistakes, cost: checking + mistakes };
  });
}

export const jobs = ["AB","A","A"];
export const oldCapacity = { A: 2, B: 1 };

// There are no arrivals or completions between these three decisions.
export function replay(assignments, queue = jobs, initial = oldCapacity) {
  // Assign the specified prefix. For later jobs take the first eligible free desk.
  if (!/^[AB]+$/.test(assignments) || assignments.length > queue.length) throw new Error("Specify a desk for each choice.");
  if (![initial.A,initial.B].every(n=>Number.isInteger(n) && n>=0)) throw new Error("Each desk needs a nonnegative slot count.");
  const remaining = { ...initial };
  const steps = queue.map((eligible, i) => {
    const before = { ...remaining };
    const chosen = assignments[i] ?? [...eligible].find(d => remaining[d] > 0);
    if (chosen && !eligible.includes(chosen)) throw new Error("Ineligible desk for job " + (i+1) + ".");
    const desk = chosen && before[chosen] > 0 ? chosen : null;
    if (desk) remaining[desk]--;
    return { eligible, before, desk, after: { ...remaining } };
  });
  return { steps, total: steps.length, solved: steps.filter(s => s.desk).length, questions: 0 };
}

// Synthetic height samples in centimetres. Keep the earlier samples disjoint.
export const train = [17,16,13,8,6,3].map(before=>({ before, now:10 }));
export const fresh = [18,2,12,4].map(before=>({ before, now:10 }));

export function touches({before,now}) {
  return now+2*(now-before) <= 0;
}

export function trainForecaster(records, feature) {
  const groups = new Map();
  for (const row of records) {
    const name = feature(row);
    const votes = groups.get(name) ?? [0,0];
    votes[Number(touches(row))]++;
    groups.set(name,votes);
  }
  return sample => {
    const votes = groups.get(feature(sample));
    if (!votes || votes[0]===votes[1]) return null;
    return votes[1]>votes[0];
  };
}

const current = trainForecaster(train, r=>r.now);
const direction = trainForecaster(train, r=>r.before>r.now);

export function forecast(mode) {
  const methods = {current,direction,rule:touches};
  if (!Object.hasOwn(methods,mode)) throw new Error("Choose a forecast method.");
  const predict = methods[mode];
  const rows = fresh.map(row=>{
    const step = row.now - row.before;
    const actual = [row.now + step, row.now + 2 * step].some(h=>h<=0);
    return { ...row, actual, prediction:predict(row) };
  });
  return { rows, solved:rows.filter(r=>r.actual===r.prediction).length, total:rows.length, questions:0 };
}

// Hold all information available at the alert fixed. Change only what follows.
export function changedMotion(step) {
  if (!Number.isInteger(step) || step < -10 || step > 4) throw Error("Choose a change from −10 to 4 cm.");
  const sample = fresh[0];
  const future = [sample.now + step, sample.now + 2 * step];
  const at = future.findIndex(value=>value<=0);
  return {before:sample.before, now:sample.now, future, firstContact:at===-1?null:at+1,
    height:current(sample), falling:direction(sample), rule:touches(sample)};
}

// Deliberately reverse the meaning of each seal to expose a change in
// conditions. The desks and districts stay exactly as in the first eight.
export const swappedSeals = letters.map(([, , desk]) => desk === "A" ? "Moon" : "Sun");
const oldOffers = quote(letters, 5);
export function scoreBatch(seals) {
  if (seals.length !== letters.length) throw Error("Choose eight seals.");
  const batch = letters.map(([, district, desk], i) => {
    if (!["Sun", "Moon"].includes(seals[i])) throw Error("Choose Sun or Moon on each letter.");
    return [seals[i], district, desk];
  });
  const refit = quote(batch, 5);
  // Pick the route from yesterday, before looking at the new answers.
  function apply(offer, kind) {
    const route = Object.fromEntries(offer.groups.map(g => [g.view, g.action]));
    const destinations = batch.map(([seal, district]) => route[["any",seal,district][kind]]);
    const solved = destinations.filter((desk,i) => desk === batch[i][2]).length;
    const checking = checks[kind].price * batch.length;
    const mistakes = 5 * (batch.length - solved);
    const ties = offer.groups.filter(g => g.winners.length>1).map(g=>g.view);
    return {route, destinations, solved, checking, mistakes, cost: checking + mistakes, ties};
  }
  const [none, frozen, district] = oldOffers.map(apply);
  return {batch, none, frozen, district, refit:apply(refit[1], 1)};
}
