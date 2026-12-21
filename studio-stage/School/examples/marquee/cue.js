// A show is three flashes in time order. The last one calls the actor.
const casts = { star: "Fox", moon: "Owl" };
const shows = [
  [["star", "star", "moon"], ["star", "moon", "star"]],
  [["moon", "moon", "star"], ["moon", "star", "moon"]],
];

// Only this string reaches the cue box. The show name never enters the key.
function summarize(flashes, keep) {
  const stars = flashes.filter(lamp => lamp === "star").length;
  const moons = flashes.length - stars;
  const totals = `${stars} star${stars === 1 ? "" : "s"} · ${moons} moon${moons === 1 ? "" : "s"}`;
  if (keep === "totals") return totals;
  if (keep === "first") return `${totals} · first ${flashes[0]}`;
  if (keep === "last") return `${totals} · last ${flashes.at(-1)}`;
  throw new Error("Choose totals, first or last.");
}

function run(pair, keep, calls) {
  const results = pair.map(flashes => {
    const reading = summarize(flashes, keep);
    const called = calls.get(reading);
    if (!Object.values(casts).includes(called)) throw new Error("Choose an actor for every reading.");
    const needed = casts[flashes.at(-1)];
    return { reading, called, needed, right: called === needed };
  });
  const hits = results.filter(result => result.right).length;
  const cost = keep === "totals" ? 0 : 1;
  return { results, hits, cost, tickets: hits * 2 - cost };
}

// A classic script works from file://. Node imports this same file in check.mjs.
globalThis.Marquee = { shows, summarize, run };
