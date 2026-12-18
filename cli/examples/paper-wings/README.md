# Make room for the headline

A paper club wants a handout with a two-line title beside a drawing. Open **index.html**. The word “plane” has dropped to a third line. How much of the drawing would you give up to bring it back?

Drag **Title width** to the right. Notice the smallest percentage that fits the title. Return to **52%** and choose **Fit the type**. The drawing keeps its share of the sheet. Read the new title size and line count.

## Trace one line

The browser measures the planned lines in the title font at 100 pixels. Suppose the longer line takes 500 pixels. That makes it five times the font size. A column 316 pixels wide leaves 315 after allowing a pixel for rounding. Dividing by five gives a font size of 63 pixels.

`app.js` measures your browser’s type. `fitType` in `rule.js` does the arithmetic. The club gives the instructions their own limit of 48 ch, where one ch is the width of a zero in the body font. On a phone the page itself can be narrower.

## Try looser letters

At desktop width, note the size after **Fit the type** at **52%**. In `style.css`, change `letter-spacing` in the shared `h2, #sample` rule from `-.05em` to `.01em`. Reload and repeat. The same two title lines should now need a smaller size. The body column should stay unchanged.

Run `node check.mjs` in this folder to check the arithmetic.
