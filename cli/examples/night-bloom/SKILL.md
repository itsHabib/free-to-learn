---
name: night-bloom
description: Keep a translated primary action usable at larger text sizes by measuring its natural width and stacking when needed.
---

# Let a translated button wrap

A short button fits next to a packet count. A longer translation or larger type can push the end of the label out of view. Open `index.html`. Try German at 200%, switch on **Allow stacking**, and save two packets. Switch to English and verify that the list still shows two.

1. Borrow `measure` in `app.js`. Clear the stacked style before measuring so the button takes its natural width. The row uses nonshrinking children, a single line for the action and a gap in CSS pixels.
2. Pass the available width, count width, gap and button width to `arrange` in `rule.js` with the last argument true. Read `stack` to decide when to switch direction.
3. Copy the `.row.stack` rules from `style.css`. Give the action a full line and let its label wrap. Keep the same elements in reading order so the quantity, focus and saved list survive the change.
4. Measure again after a language, text size, content or container change. Check a narrow screen, keyboard focus and a long label at 200%. Keep the action prominent and the count easy to tap. Let the illustration move above the controls when space runs out.

The slider enlarges the product text. It cannot reproduce every browser zoom setting or writing direction. The example assumes the counter itself fits and demonstrates horizontal rows. Test your actual translations and font loading in the destination interface.

**Edit to try.** Change the English action in `app.js` from `Add to list` to `Add to my planting list`. On a desktop with stacking enabled, check that English moves below the count at 150% and returns beside it at 100%. Run `node check.mjs` for the arithmetic.

## Try the numbers

Give `arrange(360, 135, 12, 268, true)` a row 360 pixels wide. It needs 415, so `missing` is 55. The last argument allows the second row. Set it to false to reproduce the cut-off label. Read the available width in the running design before you compare the sizes.

For the optional arithmetic checks, open a terminal in this example’s folder and run `node check.mjs` with Node.js 20 or later. It reports the cases it checked. After an edit, reload the page and make the visual check separately.
