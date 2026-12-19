# Catch the crown

You want the tallest splash on a poster. The tallest drawing in this illustrated second is frame 125. The editor keeps jumping past it.

Open **index.html** offline. Move through the clip with the sliders. This is called **scrubbing**. The upper slider moves in jumps of 12 frames. It starts at 120. The lower slider adds one more jump to reach 132, seven frames late.

## Reach a single drawing

Choose **One frame**. Keep the upper slider at 120. Move the lower one to +5 with a drag or the arrow keys. The middle spike should touch the dashed line. What happens if you go back to **12 frames** at that same +5 setting?

Now start at 132. Try reaching the peak from the other side. In `rule.js`, `scrub` adds the signed tick count times the step size to the starting frame. It stops the result at 0 or 240. The clip includes both endpoints. Its shapes come from drawings in `paint.js`.

## Make the large jumps smaller

In `rule.js`, change `stride` from 12 to 6. Reload. The first jump from 120 should land on 126, one frame late. Check that **One frame** still reaches 125 at +5. Restore 12 before running the original checks.

With Node.js 20 or later, run `node check.mjs` in this folder. It checks which frames the original controls can reach. Check the illustrated peak in the browser.
