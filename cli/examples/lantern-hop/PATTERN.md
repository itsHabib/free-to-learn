# Keep an early press only while it is fresh

At a 1000 ms landing, a press at 880 is just inside the 120 ms allowance. A press at 879 is stale. Checking only the landing frame loses the first press, and a permanent queue accepts both.

`takeoff` in `rule.js` (lines 2–12)

```js
const landing = 1000
const crossing = 1300
const bufferMs = 120

// A single press can start a single jump. An early press waits for the ground.
function takeoff(tap, saveEarly, limit = bufferMs) {
  if (tap === null) return null
  if (tap >= landing) return tap
  if (saveEarly && landing - tap <= limit) return landing
  return null
}

const start = t => takeoff(t, true)
console.log(start(879), start(880), start(1010)) // null 1000 1010
```

For a skating game, let the player queue one trick as a glide ends. Timestamp the press on the glide clock. When the trick becomes available, use or discard that press and clear the slot so the next glide starts empty.
