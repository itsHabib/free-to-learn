---
name: gong-show
description: Apply camera shake to the playfield while keeping the score still. Use for a jumping score, a drifting timer or a hard-to-read hit effect.
---

# Shake the stage

A player wants to read points during a hard hit. Open `index.html` and compare the two arrows in **Shake both** and **Pin score**. The top arrow gives a fixed reference.

## Borrow the layer split

Use `offsets` in `rule.js`. A 75-point hit gives a 24-unit kick. At 180 ms, half of 360 ms remains. The code multiplies that half by itself to get `fade`, or 0.25. The wave sets the direction. At 180 ms it equals −1, so the shift is 24 × 0.25 × −1, or 6 units left. At 360 ms the remaining time is zero and the kick ends.

Borrow `draw` in `app.js` to move the stage and the score separately. Moving their common parent would move the score too. For a canvas, save the transform before drawing the stage and restore it before drawing the score.

## Locate a phone tap

On a 400 px wide screen, the 800-unit stage has two units per pixel. A tap 234 px from the left and 157.5 px from the top of the picture is at (468, 315) in stage units. The first kick shifted the gong 24 units right. Subtract 24 from 468 to recover (444, 315) on the still stage. The gong starts at (400, 282), so the tap lands 44 right and 33 down.

`hitPosition` gets the same result by measuring from the visible circle’s centre. Its 352-unit width occupies 176 px here. The centre is at (212, 141) px. The tap is 22 px right and 16.5 px down. Double both distances to recover (44, 33). The circle stays round as the stage resizes.

## Test a stronger hit

Change `kick` from 32 to 40. The first hit still earns 75 points. The gong moves 30 units and the pinned score moves zero. Try 60 ms and 360 ms too. Run `node check.mjs` against the original.

Use a wide enough backdrop to cover the motion. Keep the arrow clear of the score on a phone and give the clock a manual step. This example studies horizontal movement after one strike. Repeated impacts in another game may need a combined limit.
