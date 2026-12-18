# Make a replay work in either direction

Travel from the right and the switch at 5 lights first. By 1.5 seconds, exactly two switches have lit. A single timer for all three would also light the one at 1.

`frame` in `rule.js` (lines 2–14)

```js
function frame(seconds, secondsPerSpace, fromRight, onContact) {
  const duration = 6 * secondsPerSpace
  const time = Math.max(0, Math.min(seconds, duration))
  const travelled = time / secondsPerSpace
  const position = fromRight ? 6 - travelled : travelled
  const chimes = [1, 3, 5].map(space => {
    const distance = fromRight ? 6 - space : space
    // The broken diagram sends every chime the first switch's time.
    const at = (onContact ? distance : 1) * secondsPerSpace
    return { space, at, lit: time >= at }
  })
  return { time, duration, position, chimes }
}

const lit = t => frame(t, 0.5, true, true).chimes
  .filter(c => c.lit).map(c => c.space).join(",")
console.log(lit(1.5), lit(0.5)) // 3,5 5
```

In a parade replay, give each grandstand an arrival time from its distance to the chosen start. Draw confetti at its age, current time minus arrival time. On rewind, hide any burst with a negative age.
