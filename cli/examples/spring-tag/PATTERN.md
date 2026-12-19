# Distinguish a pause from a landing

Stopping on speed alone freezes a spring at the far end of a bounce. Stopping on distance alone cuts a fast pass through the target short. Require both a small gap and low speed.

`atRest` in `rule.js` (lines 3–9)

```js
const speedLimit = 40
const tolerance = 2

function atRest(offset, velocity, checkDistance) {
  const slow = Math.abs(velocity) <= speedLimit
  return slow && (!checkDistance || Math.abs(offset) <= tolerance)
}

console.log(atRest(-8, 0, true), atRest(0, -90, true), atRest(-2, 40, true)) // false false true
```

For a photo snapping back into its frame, measure the signed gap in pixels and velocity in pixels per second. At rest, place the photo exactly on the frame and zero its velocity so a later drag starts cleanly.
