---
name: marble-chime
description: Explain which event triggers each change in an animated diagram. Use for ordered steps, moving signals and reversible playback.
---

# Show when each switch trips

A marble should ring one chime at each switch. Firing everything on the first contact makes three separate events look simultaneous. Open `index.html` at 2 seconds. Compare **All together** with **On contact**.

1. Take `frame` in `rule.js`. Pass elapsed seconds, seconds per space, whether the marble starts on the right and whether each switch uses its own contact time. For a steady speed, multiply the distance from the start by the seconds per space.
2. The call `frame(2, 1, false, true)` gives position 2, duration 6 and contact times 1, 3 and 5 seconds. Only A is lit. The same call with the last argument set to `false` puts all three times at 1 second.
3. See `show` in `app.js`. Rebuild state from the chosen time on each seek. Trigger optional sounds only when playback crosses a contact. A step from 0.98 to 1.02 seconds crosses the first switch at 1. Play the sound once when the switch goes from unlit to lit. Dragging the slider back changes the lights silently. Use pause and replay, plus a time slider and a reduced-motion step. Keep time labels under the chimes on narrow screens. The arrows link each switch to its effect even with sound off.

In `app.js`, change `const secondsPerSpace = 1` to `const secondsPerSpace = 0.5`. Save and reload. At 2 s with **On contact** from the left, the marble should reach space 4. A shows 0.5 s, B shows 1.5 s and C is waiting. Reverse the start. C and A should trade places in the sequence. Restore 1.

The optional `node check.mjs` command uses Node.js 20 or later in this folder and tests `rule.js` on separate inputs. Verify your edit in the browser. This model assumes a positive, constant travel time per space. When the speed varies, use the actual crossing times.
