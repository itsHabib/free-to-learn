Return only the JavaScript function tabStart(move, time) for job.js. No explanation, Markdown, extra functions or changes to the page. A second tap changes the active concert tab mid-slide. The new underline must begin where the first one was at the tap. Return just its numeric left edge in pixels. The read-only move has numeric from and to in pixels, start and positive duration in milliseconds. time uses that same clock. Motion is linear in either direction. Stay at from before the start and at to after the end. For 10 to 110 starting at 0 over 1000 ms, expect 50 at 400 and 80 at 700. For 210 to 10 starting at 300 over 800 ms, expect 160 at 500. The position and redirect functions in the reference are already loaded. Do not redefine them.

Reference from Free to Learn · radio-dial
# Reverse a slide without a jump

The last position of one move must equal the first position of its replacement. A tap 100 ms into this slide catches it at 40 px. Restarting from its old goal of 100 px would add a 60 px jump.

`redirect` in `rule.js` (lines 2–10)

```js
function position(move, time) {
  const progress = Math.max(0, Math.min(1, (time - move.start) / move.duration))
  return move.from + (move.to - move.from) * progress
}

function redirect(move, time, target, useLive) {
  const from = useLive ? position(move, time) : move.to
  return { from, to: target, start: time, duration: move.duration }
}

const opening = { from: 20, to: 100, start: 0, duration: 400 }
const closing = redirect(opening, 100, 20, true)
console.log(position(opening, 100), closing.from, position(closing, 300)) // 40 40 30
```

For a collapsible search field, store the active width transition. On each toggle, sample its width with the same clock you use to draw, then replace the transition. If you need a constant speed, recompute the duration from the remaining distance.
