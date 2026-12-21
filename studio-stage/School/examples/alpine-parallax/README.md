# Past the pines

Your mountain tour keeps a red tram centred as you move sideways. Open `index.html`. The camera starts 1 m right of centre. Choose **Centre**, then **Right 2 m** to stand 2 m right of centre. The pines and peak slide together like a flat photo. Try **By depth** at the same position.

## Work out one step

The picture is 1,200 pixels wide before it scales to your screen. In `rule.js`, `focal` sets how far objects move in that picture. We chose a focal length of 960 picture pixels. Double this value and the same step moves each layer twice as far.

For a 2 m step right, first work out the slide to the left. Multiply the step by the focal length, then divide by the distance to each layer.

- Pines at 6 m slide 2 × 960 ÷ 6 = 320 pixels left.
- The tram at 12 m slides 2 × 960 ÷ 12 = 160 pixels left.
- The peak at 48 m slides 2 × 960 ÷ 48 = 40 pixels left.

`shift` adds 160 pixels to the right on every layer to centre the tram. The pines end up 160 pixels left and the peak ends up 120 pixels right. This change in how objects line up is called parallax.

## Move the peak

Change `peakDepth` from 48 to 12 in `rule.js`. Reload and choose **By depth** and **Right 2 m**. The peak should stay with the tram while the pines move 160 pixels left. Restore 48.

For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs` to test both directions.

Each layer is a flat picture at one distance. A camera that turns around the tram would also show different sides of the cabin.
