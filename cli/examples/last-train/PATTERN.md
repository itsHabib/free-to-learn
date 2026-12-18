# Let a late frame catch up

A two-second move should be a quarter done at 500 ms. If only 15 frames arrived, counting them as 60 per second puts the picture at one eighth instead.

`progress` in `rule.js` (lines 2–8)

```js
const duration = 2000
const assumedRate = 60

function progress(frames, elapsed, byTime) {
  const milliseconds = byTime ? elapsed : frames * 1000 / assumedRate
  return Math.max(0, Math.min(1, milliseconds / duration))
}

console.log(progress(15, 500, false), progress(15, 500, true), progress(15, 2300, true)) // 0.125 0.25 1
```

For a karaoke highlight, subtract the current word’s start time from the audio position. Divide by that word’s duration and clamp to 0–1. Seek backward. Both the sound and the highlight should return to the same word.
