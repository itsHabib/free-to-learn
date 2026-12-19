---
name: kiln-shelf
description: Window a long equal-height list while preserving the scrollbar, partial rows and the current item across resizes.
---

# Keep the shelf under the reader’s eye

Use this when only a few rows of a long illustrated list fit on screen. Open `index.html` and compare **All shelves** with **Nearby shelves** at shelf 120. Removing rows from the top of an ordinary list can move the reader’s place.

1. Borrow `shelves` from `rule.js`. Pass a scroll offset, viewport height and row height in CSS pixels, the number of rows and `true`. Round the first visible row down and the end up. The end is excluded. Add neighbors outside both ends and clamp the result to the collection. A half shelf at the top exposes four rows here.
2. Follow `size` and `mount` in `app.js`. Reserve the complete height. Number rows from zero in the code, so shelf 120 has index 119. Place it at 119 times the row height. Retain existing rows while they remain inside the window. Halfway down shelf 120 the scroll position is 119.5 rows. With 100 px rows and 300 px of view, `shelves(11950, 300, 100, 240, true)` sees indices 119 through 122. Its end is 123, the first index left out. Add one neighbor each way to mount indices 118 through 123. The visible labels are 120–123 and the mounted labels are 119–124. On resize multiply 119.5 by the new row height to find the same place.
3. Keep a visible number on each shelf. In `ceramics.js`, derive each illustration from its original item number. Keep shadows attached to the shelf and check that a narrower window preserves the same pot. Keep the scroll region focusable. Use list positions and total size for assistive technology.

Change `neighbors` from 1 to 2 in `rule.js`. Reload with **Nearby shelves** at **Shelf 120**. Only 120–122 are visible. Seven shelves from 118 to 124 keep 21 pots on the page. A half step leaves 24. Restore 1 and run `node check.mjs` with Node.js 20 or later.

The approach assumes equal heights and noninteractive rows. If you add controls, keep a row containing keyboard focus mounted until focus has moved. Removing a focused button can strand keyboard users. Plan for search, reading order and access to offscreen items. Shared SVG definitions stay in the page. The count measures attached pot illustrations. Profile scroll behavior on your target devices.
