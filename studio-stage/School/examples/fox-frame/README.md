# Keep the fox in frame

An illustrator gives you a wide forest scene for a book cover. The printer keeps only what fits inside the white frame. Can you get the fox’s eye onto a portrait cover without stretching the drawing?

Open **index.html** offline. Look at the ring, then predict whether **Square** will keep the eye. Compare the proof to **Portrait**. Now choose **Follow the point** and watch the frame move. Try **Sun** with **Banner**. Which two edges can the frame trim this time?

## Trace the crop

The art is 1,200 pixels wide and 750 high. A square that uses all 750 pixels of height leaves 450 pixels to discard. A centered crop takes 225 from each side. The right edge lands at 975, so the eye at 919 stays 56 pixels inside.

In `rule.js`, `coverCrop` finds the rectangle and measures the point’s distance from its nearest edge. A negative distance puts the point outside. In `app.js`, the same rectangle drives the frame and the proof. The proof rounds numbers to whole pixels for display. Keeping a point can still cut off an ear.

## Try another cover

Change the Portrait input value in `index.html` from `0.75` to `0.9`. Reload. The centered proof should read **675 × 750 px**, with the eye **19 px inside**. The center crop can work here because the wider frame reaches farther right.

Run `node check.mjs` in this folder to check the crop arithmetic with the original ratios.
