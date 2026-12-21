---
name: stitch-print
description: Give each chart series a distinct mark in the plot and the key. Check whether the series survive a grayscale copy.
---

# Keep the yarns distinct in print

A color chart can look clear on screen and turn into a single gray field on paper. This chart pairs a mark with each yarn so a knitter can tell where to change yarn.

1. Open `index.html`. Turn on **Print in gray**. Each yarn lands on gray 105 in this printer model. Keep this setting while you turn **Mark each stitch** on and off.
2. Borrow `yarns` and `printChart` from `rule.js`. Start with each series’ name, color and mark. Derive the visible styles after applying the current display settings. Count unique combinations of color and mark. A name in the key cannot identify an unmarked point.
3. In `wool.js`, `mark` draws both the key and the chart symbols. Reuse the same geometry at each size. Keep the text labels outside busy patterns. Use `stitchList` in `app.js` as a model for providing the same data in words.

## Change a symbol

In `rule.js`, change `mark: "bar"` to `mark: "cross"`. At phone width, enable both checkboxes and try **Fir tree**. A cross should appear on the Berry ball and the center stitch of the top row. Pine still uses rings. Run `node check.mjs`.

## Limits

The gray preview uses one weighted mix of red, green and blue. Other printers can differ. This preview cannot reproduce every way people perceive color. Two different values can still look alike. Print at the intended size and check that a reader can follow a row.
