# Remember a drag that comes back home

A release at the press point can still end a drag. Moving 6 px right and 6 down crosses the 8 px threshold diagonally, even though neither axis alone reaches it.

`decide` in `rule.js` (lines 2–18)

```js
const dragDistance = 8

function begin(point) {
  return { start: point, dx: 0, dy: 0, farthest: 0 }
}

function move(press, point) {
  const dx = point.x - press.start.x
  const dy = point.y - press.start.y
  return { start: press.start, dx, dy, farthest: Math.max(press.farthest, Math.hypot(dx, dy)) }
}

function decide(press, useDistance, cancelled = false) {
  if (cancelled) return 'cancel'
  const dragging = useDistance ? press.farthest >= dragDistance : press.farthest > 0
  return dragging ? 'drag' : 'tap'
}

const home = { x: 40, y: 30 }
const away = move(begin(home), { x: 46, y: 36 })
const back = move(away, home)
console.log(back.dx, decide(back, true), decide(back, true, true)) // 0 drag cancel
```

In a playlist, a tap plays a song and a drag reorders it. Track the pressed pointer in CSS pixels. Commit once on release, suppress playback after a drag and discard the preview on cancellation.
