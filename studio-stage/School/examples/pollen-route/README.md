# Pollen route

A bee visits five flowers, but its picture stays at each stop. Open `index.html`. Try **Next hop** and count the bees. Choose **Both ends** at the same hop. Follow the dashed boxes to see which patches came from the clean garden.

## Trace one hop

A canvas holds its last picture. If you copy fresh petals only where the bee lands, the old bee stays behind. Save its old position before moving it.

The drawing fits a 180 × 140 rectangle. A 10-pixel margin along each edge makes that 200 × 160. Restoring one patch copies 32,000 background pixels. Restoring both copies 64,000 of the 1,000 × 640 garden, or 10%. Drawing the bee is a separate operation.

Go **Back** to hop zero and select **Arrival only**. Predict how many old images you will see at the last stop. Use **Next hop** four times and compare with **Both ends**. Backward steps and rule changes replay the route. The count covers the latest hop.

## Give the wings more room

In `rule.js` change `margin` from 10 to 20. Reload and choose **Both ends** on hop 1. Each box now measures 220 × 180, so two copies cover 79,200 pixels. You should still see one bee. Restore 10 and run `node check.mjs` from this folder with Node.js 20 or later.
