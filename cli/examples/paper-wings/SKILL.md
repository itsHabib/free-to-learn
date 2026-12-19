---
name: paper-wings
description: Fit a deliberate headline break beside artwork and limit the line length of body text independently.
---

# Fit type to the space it gets

A page-wide font rule can crowd a headline when artwork takes half a sheet. Open `index.html`. Drag **Title width** to 44% and switch between layouts. The word “plane” should move while the drawing keeps its width.

1. In `index.html`, look at the two title spans. Put the intended line breaks in the content. Keep each phrase free to wrap if the screen is too narrow.
2. Borrow `phraseWidth` in `app.js`. Measure the longest phrase on one line in a hidden sample. Match its family, weight and spacing to the visible title in `style.css`. Divide by the sample font size. This gives a width in em, where one em is the current font size.
3. Use `fitType` in `rule.js` with the sheet width, actual title column width, measured phrase width in em, the width of the digit “0” in the body font and `true`. It sets a floor to protect small type. Use the returned size for the title and maximum width for the paragraph.
4. Keep the print mark, rule and drawing aligned at wide and narrow sizes. Remeasure after resizing, changing text or loading a font. For an ordinary flowing paragraph, CSS `max-width` in ch is enough.

The two-line target and 48 ch limit belong to this handout. Wrapping wins at the size floor. Fonts with size-dependent letter shapes can change the estimate, so check the rendered line count. The sample has no remote fonts.

**Edit to try.** At a window width of 1340 CSS pixels with the slider at 52%, note the fitted size. Change `letter-spacing` from `-.05em` to `.01em` in the shared `h2, #sample` rule. Reload, choose **Fit the type** and check for two lines at a smaller size with unchanged body width. Run `node check.mjs` for the sizing cases.

## Try the numbers

The hidden `#sample` carries one line of the heading. The separate `#ruler` is `1ch` wide, the space for the digit “0” in the body font. Read its width in pixels with `getBoundingClientRect().width`. If that gives 10, try `fitType(800, 316, 5, 10, true)`. The last value enables fitting. A phrase five times the type size fits at 63 pixels. The paragraph stays within 48 times 10, or 480 pixels.

For the optional arithmetic checks, open a terminal in this example’s folder and run `node check.mjs` with Node.js 20 or later. It reports the cases it checked. After an edit, reload the page and make the visual check separately.
