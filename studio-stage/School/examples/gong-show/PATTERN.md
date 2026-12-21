# Shake the scene and leave the score still

Translating the whole game makes the score jump by 32 units on a perfect hit. Checking only at the end hides the error because both layers have returned to zero.

`offsets` in `rule.js` (lines 2–3, 24–30)

```js
const kick = 32
const duration = 360

function offsets(score, time, pinned, strength = kick) {
  const age = Math.max(0, Math.min(duration, time))
  const fade = (1 - age / duration) ** 2
  const wave = Math.cos((Math.PI * age) / 60)
  const world = Math.round(((strength * score) / 100) * fade * wave) || 0
  return { world, board: pinned ? 0 : world }
}

const hit = offsets(100, 0, true)
console.log(hit.world, hit.board, offsets(100, 360, true).world) // 32 0 0
```

In a drum game, move the drum kit inside a group. Draw the timing guide as a sibling, outside that group. If the pads are tappable, use their current screen bounds so a tap follows the moving drum.
