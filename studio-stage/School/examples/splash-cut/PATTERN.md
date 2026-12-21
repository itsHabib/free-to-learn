# Keep the fine dial’s starting value

A dial reading of +3 is a total offset. Applying it twice to the latest result turns 96 into 102 just because the screen redrew. Both draws should show 99.

`scrub` in `rule.js` (lines 2–10)

```js
const lastFrame = 240
const stride = 12

function scrub(coarse, ticks, fine) {
  const step = fine ? 1 : stride
  const wanted = coarse + ticks * step
  const frame = Math.max(0, Math.min(lastFrame, wanted))
  return { frame, step, atLimit: wanted !== frame }
}

const read = ticks => scrub(96, ticks, true).frame
console.log(read(3), read(3), read(0), scrub(239, 3, true).frame) // 99 99 96 240
```

For a brush-size picker, keep the preset and the fine offset as separate values. Compute the preview from both and clamp to the allowed sizes. When a new preset is chosen, reset the fine dial to zero.
