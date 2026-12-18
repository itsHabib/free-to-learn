# Find two histories that fool the same summary

These signals have the same totals and start alike, yet end on different lamps. Adding the first lamp to the key spends space without helping a rule that needs the last one.

`summarize` in `cue.js` (lines 9–17)

```js
function summarize(flashes, keep) {
  const stars = flashes.filter(lamp => lamp === "star").length;
  const moons = flashes.length - stars;
  const totals = `${stars} star${stars === 1 ? "" : "s"} · ${moons} moon${moons === 1 ? "" : "s"}`;
  if (keep === "totals") return totals;
  if (keep === "first") return `${totals} · first ${flashes[0]}`;
  if (keep === "last") return `${totals} · last ${flashes.at(-1)}`;
  throw new Error("Choose totals, first or last.");
}

const a = ["moon", "star", "moon", "star"]
const b = ["moon", "star", "star", "moon"]
const same = keep => summarize(a, keep) === summarize(b, keep)
console.log(same("totals"), same("first"), same("last")) // true true false
```

For a two-player scoreboard, compare tied games that ended with different scorers. Totals can draw the score but can’t place the last-goal badge. Save the scorer’s ID with each update instead of keeping the whole replay just for that badge.
