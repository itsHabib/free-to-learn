---
name: petal-index
description: Animate list reordering by matching the same item before and after layout. Use stable keys to prevent a pinned card jumping into its destination.
---

# Follow a print through a reorder

When a flower moves to the front, its old and new slots differ. Matching the new first slot to the old first slot measures no movement.

1. In `index.html`, pin Poppy and compare **By slot** and **By flower** halfway through the move. The repaired version lifts Poppy above Iris and Daisy.
2. Take the keyed branch of `matchLayouts` in `rule.js`. Measure the old centers, apply the reorder, then measure again in the same coordinate system. Match each new center to its own old center using a stable, unique ID. Subtract the new center from the old one. For Poppy, 660 − 140 = +520 pixels. From its new spot at 140, shift it 520 pixels right to start at 660, then animate that shift to zero. The `pinFirst` function in `README.md` applies this to a real row of page elements.
3. Use `place` for this illustrated crossing. It separates the prints vertically before sliding them across. In `app.js`, `draw` applies the same coordinates to the pin and the print. Keep focus and reading order aligned with the real collection.

The example assumes a single row and the same three IDs throughout. Insertions and removals need separate start or end states. If a live layout changes size, measure it again. This drawing scales its coordinate system as a unit. Keep labels on the cards, make the pin distinct and allow an immediate reorder for reduced motion in production.

**Independent edit.** Lower `lift` from 116 to 90. At 50% with Poppy and **By flower**, look for 32 pixels of overlap on the two lower prints. Restore 116 to recover the 20-pixel clearance. Run `node check.mjs` for the original cases. See `README.md` for setup.
