# Keep the eye under the lens

You’re building a picture viewer. A reader aims at a fish’s eye to see its pupil. Zooming about the middle pushes that eye out of the reader’s ring.

Open **index.html** offline. Compare **Picture centre** and **Hold the ring**. Take **Zoom** to 2× with the slider or its arrow keys. Where would the eye have to start for both methods to agree? Try **Centre**.

## Trace the eye

In this 960 × 600 picture the eye starts 640 pixels from the left and 180 from the top. At 1.5× its position measured from the enlarged picture’s corner becomes (960, 270). To keep the pupil at (640, 180), move the picture’s corner 320 pixels left and 90 up. A centred zoom already put the corner at (−240, −150). Moving 80 left and 60 down takes it to (−320, −90). The white ring stays put.

The point that stays still is the zoom **anchor**. In `rule.js`, `zoomAt` finds the point under that anchor and works out where to put the new corner. Distances on screen scale with the window. The readout always uses the picture’s 960 × 600 grid.

## Try a closer look

In `index.html`, change the Zoom slider’s starting `value` from `1.50` to `1.75`. Reload. At **Fish eye**, look for **150 px drift** with **Picture centre** and **0 px drift** with **Hold the ring**.

For an optional check of the original zoom calculations, run `node check.mjs` in this folder with Node.js 20 or later. Inspect your change in the browser.
