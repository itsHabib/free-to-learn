---
name: ferry-light
description: Measure and shade the patch behind white text on a changing picture. Use for poster captions and text over artwork.
---

# Keep the departure time readable

A dark sea can dominate a picture while a small patch of sunlight hides the time. When white text sits over an opaque picture, measure the rectangle that the text actually occupies.

1. Open `index.html`. Compare **Morning** with **Night** and toggle **Shade the sign** without moving the slider. Keep a readable copy of the time outside the experiment.
2. Borrow `measureSign` in `app.js`. Draw the clean background first. Convert both ends of the sign from browser coordinates to canvas pixels. Round outwards to include the edges. Repeat when the text or picture changes size.
3. Borrow `signShade` and `contrastWithWhite` from `rule.js`. For each trial, scale the original red, green and blue channels by the light left after shading. Find the brightest spot using the calculation below. For white text this gives the lowest contrast. Stop at the first 5% step that clears the target.
4. Use the same rounding when painting the chosen shade. Leave the ferry and the rest of the page alone. Keep the time as real text and fit it at phone width. `harbor.js` only draws the example.

## Follow one speck of sun

The [W3C contrast guide](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) gives a minimum of 4.5 to 1 for ordinary text. We use that for the small pier name too. Compare the full ratio, even when the displayed number rounds up.

One **Morning** pixel in the sign measured red 255, green 250, blue 215 at (631, 140) on the drawing’s own grid. Its position may differ on your device. Its ratio against white was just 1.05 to 1. At 50% shade it still scored only 4.14.

1. At 55% shade, keep 45% of each color. Round to whole steps. You get 115, 113 and 97.
2. The color codes on the screen are uneven steps in brightness. The `linear` table turns each one into its share of light, where zero is dark and one is full strength. Look up those three numbers to get about 0.171, 0.165 and 0.120.
3. Our eyes give green the most weight. The relative brightness is `0.2126 × red + 0.7152 × green + 0.0722 × blue`, about 0.163.
4. Add 0.05 to each brightness and divide the lighter by the darker. For white against our shaded spot that gives `1.05 / (0.163 + 0.05)`, about 4.93. Check the other pixels too. One pale spot can veto the whole shade.

## Try a stricter target

Change `minimum = 4.5` to `minimum = 7` in `rule.js`. Check **Morning** with shading on. At 65% shade the ratio should reach at least 7 to 1. Resize the page, check the edges of the sign and run `node check.mjs`.

## Limits

This checks opaque sRGB pixels in the entire sign rectangle, including gaps. The actual letters may cover a darker area. A different text color needs its own contrast comparison. For video or an image you cannot read back, use a solid backing with known contrast. A passing reading alone says little about type size or reading comfort.
