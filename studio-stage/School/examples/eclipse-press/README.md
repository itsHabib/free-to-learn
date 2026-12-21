# Eclipse press

A poster preview has a budget of 576,000 pixels. Open `index.html` and try **Fit budget** at the same **3×** screen setting. Watch the rays in the round lens. What did keeping the poster within budget cost you?

## Check one print

The preview simulates a 640 × 400 screen area. At 3×, its canvas holds 1,920 × 1,200 = 2,304,000 pixels. Each side grows by three, so the total grows by nine.

The original area is 256,000 pixels. Divide 576,000 by 256,000 to get 2.25 times that area. Its square root gives 1.5 times each side. The canvas now holds 960 × 600 pixels. The lens reads the same patch on both prints. Its grid goes from 96 × 96 to 48 × 48 pixels.

Select **Dome**. Switch to **1×**. Before you change modes, predict which edges will change. Compare the two grids and the gold railing.

## Raise the limit

In `rule.js` change `pixelLimit` from 576000 to 1024000. Reload and select **3×** and **Fit budget**. Look for a 1,280 × 800 grid and a 64 × 64 lens. Restore the original value. Run `node check.mjs` in this folder with Node.js 20 or later to check the arithmetic.

The count covers the poster. The demonstration also draws a separate magnifier. Measure frame time in your own application to see what a smaller grid saves there.
