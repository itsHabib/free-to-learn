# Make two short steps agree with one long step

For a fixed target, shrink the gap by the same factor in equal time. The two stars mean “raised to a power”. After two half-times the fraction left is 0.5 × 0.5, or 0.25. Halving it once per frame would make two short frames move farther than one long frame.

`approach` in `rule.js` (lines 3–6)

```js
function approach(value, target, elapsed, halfTime) {
  const fractionLeft = 0.5 ** (elapsed / halfTime)
  return target + (value - target) * fractionLeft
}

const half = approach(0, 80, 0.1, 0.1)
console.log(approach(half, 80, 0.1, 0.1), approach(0, 80, 0.2, 0.1)) // 60 60
```

Ease a mixer’s volume needle toward each new reading. Feed the previous needle position back in and divide the gap between frame timestamps in milliseconds by 1000. A half-time of 0.1 seconds leaves a quarter of the gap after 0.2 seconds.
