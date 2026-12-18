# Brake the night trams

Your game shows the same tram on two screens. The faster screen puts it closer to the station after one second. Open `index.html` in a browser to make both runs close the same gap in the same time.

At **1.00 s**, the lower tram has 8 m left. The upper tram has 4 m left. Choose **By time** without moving the slider. Each nose should now sit four metres from the double stripe. In this angled view the nearer track looks larger. Compare the distances beside the picture.

## One frame

The animation starts 16 metres from the stripe. We want the gap to shrink by half every 0.5 seconds. After half a second the tram should have 8 m left. After a full second it should have 4 m left.

One frame is one drawing of the game. The lower screen draws 30 frames per second (fps) and the upper draws 60. **Per frame** gives each frame the same share of a second, 1/60. On the slower screen, 30 updates account for only half a second. **By time** gives those updates 1/30 second each.

Use `approach` from `rule.js` for one update. It takes the current value, target, elapsed seconds and seconds to close half the gap.

```js
let gap = 16
gap = approach(gap, 0, 1 / 30, 0.5)
```

The fraction left after one update is `0.5 ** (elapsed / halfTime)`. The operator `**` raises the first number to a power. Two steps of 1/60 second multiply the gap by the same factor as one step of 1/30 second. Each step closes a smaller distance as the gap shrinks. To finish exactly on the stripe, decide when the remaining gap is small enough to snap to zero.

## Compare another instant

Select **Per frame** and set **Time** to 0.50 s. Which tram has 8 m left? The 60 fps tram has drawn the 30 frames that this rule needs to halve the gap. Choose **By time**. The 30 fps tram now reaches 8 m in 15 frames.

The slider samples both screens together every 1/30 second. The rates are simulated. **Replay** runs at half speed, and **Pause** holds that instant. With reduced motion, **Step** advances 0.10 s. **Reset** restores the opening. Without WebGL the same controls move the trams on a track map.

## Change the braking time

In `rule.js`, change `halfSeconds = 0.5` to `halfSeconds = 1`. Save and reload. What should **By time** show at 1.00 s? The gap has now halved once, so both trams have 8 m left. Switch to **Per frame**. The lower tram has 11.31 m left. Restore 0.5 when you finish.

For an optional check with Node.js 22 or later, open a terminal in this folder and run `node check.mjs`. It checks either setting across four rates and all 61 slider positions. It also tries the menu highlight from the page. When the target changes, start the new move at the current position and measure the next interval from that change.

`halfSeconds` is the setting passed to `approach` as `halfTime`. With a one-second setting, **Per frame** counts only 30 × 1/60 = 0.5 seconds on the slower display. It takes two of these intervals to halve the gap. The fraction for one interval must give 0.5 when multiplied by itself. It is about 0.7071. Starting at 16 m, that gives 11.31 m after the first interval and 8 m after the second.

## Give an agent one job

Open [workshop.html](workshop.html). Compare **Your file** with the working version. Choose **Give one job to an agent → Try the worked answer offline**. If you use an AI chat, paste the text in `HANDOFF.md` into a new conversation. Check the reply before putting it in `job.js` in a fresh copy.

Compare replays at 30 and 60 frames per second. Pause at half a second and both fireflies sit at x = 112 px, with 32 px left to travel.

You can finish here. For a separate project, give a coding agent the original example folder and the instructions in `NEXT.md`.
