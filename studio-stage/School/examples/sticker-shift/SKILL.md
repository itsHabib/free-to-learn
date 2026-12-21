---
name: sticker-shift
description: Separate tap and drag on a movable button. Handle touch, pointer cancellation, keyboard activation and a drag that returns to its start.
---

# Let a tap wobble

A sticker turns on tap and moves on drag. If one pixel of movement starts a drag, a small wobble can prevent the turn. Open `index.html` offline and compare **Any motion** with **Allow wobble**.

1. Take `begin`, `move` and `decide` from `rule.js`. In `app.js` follow the pointer handlers to capture one pointer on press. Capture keeps its events on the sticker when the pointer leaves it. Measure each move and the release from the same start in CSS pixels.
2. Try `move(begin({ x: 10, y: 20 }), { x: 13, y: 24 })`. The result has `dx: 3`, `dy: 4` and `farthest: 5`. Pass that result to `decide` with `true`. It returns `'tap'`. Once the distance reaches 8, even a trip back to the start returns `'drag'`.
3. In `finish` discard previews on cancellation, lost capture and Escape. On release apply one outcome. In this demo, a pointer tap turns the sticker in `onpointerup`. The following pointer click has a positive `detail` count, so `onclick` ignores it. Enter activates the native button with `detail === 0`. The click handler turns it once. Test both paths on the devices you support. Offer arrow keys and visible arrow buttons to move. Keep page scrolling available outside the drag target.

Measure before converting to artwork units. Keep the cutout large enough to touch on a narrow screen. Use a contrasting edge and show the angle separately so small changes stay legible. This demo handles one pointer at a time. Test the threshold with your own devices and users.

**Independent edit.** In `rule.js` change `dragDistance` from 8 to 4. Reload, choose **Allow wobble** and **5 px wobble**. Check the upright orange, 0° angle and 5 px move. Restore 8 before the optional `node check.mjs` run in this folder with Node.js 20 or later. It checks the original threshold.
