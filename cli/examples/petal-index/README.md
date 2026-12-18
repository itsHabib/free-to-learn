# Pin the poppy

When you pin a print to the front of a gallery, it can look as if two pictures have swapped instantly. Open `index.html` to see how the choice of what to match changes that movement.

Set **Move** to 0%. The order is Iris, Daisy, Poppy. Choose **By slot**. Focus the Move slider and press the right arrow once to reach 1%. On a touch screen, move the slider a little to the right. Each slot has the same position as before. The first picture changes from Iris to Poppy, with no distance for the program to animate.

Choose **By flower** and move to 50%. Poppy started at horizontal position 660 and ends at 140 in the illustration. Halfway between them is 400. The Poppy print should be centered over the gap between the other prints. The brass pin stays near its top right corner. Pin Daisy instead. Its center starts at 400 and reaches 270 halfway to the first slot. Iris starts in the first slot, so pinning it leaves the collection still.

## Check the original rule

The browser example runs on its own. For the optional code check, install Node.js 22 or later if needed. Open a terminal in the `petal-index` folder that contains `index.html` and `check.mjs`. Type `node check.mjs` and press Enter.

Look for a line starting with `Prints passed`. The script tests the print positions and the gaps between them with fixed inputs. Check the edit below in the browser, then restore the original value before running the script again.

## Make room to pass

In `rule.js`, `matchLayouts` pairs the old and new centers by flower. Then `place` lifts the pinned print, lowers the other moving prints and slides them across. The Move slider lets you inspect each stage. In reduced motion **Step** advances five percentage points.

Each print is 212 artwork pixels high. In `rule.js`, change `lift` from 116 to 90. Save and reload. At 50% with Poppy and **By flower**, the two rows are now only 180 pixels apart. The top print overlaps both lower prints by 32 pixels. Restore 116 and reload for a 20-pixel gap.

## Try it on a row of cards

Say your site already has a horizontal row of cards. You move the Poppy card to the front. Its center used to be 660 pixels from the left edge of the window. The browser now puts it at 140. Subtract the new center from the old one to get 660 − 140 = +520. A shift of 520 pixels to the right puts Poppy back at 660 for the first frame. Reducing that shift to zero brings it home to 140.

This function takes the row and the card you want to move. It matches each card by the page element itself, so reuse the same elements when you change the order.

```js
function pinFirst(row, card) {
  function center(item) {
    const box = item.getBoundingClientRect()
    return box.left + box.width / 2
  }

  const before = new Map(Array.from(row.children, item => [item, center(item)]))
  row.prepend(card)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  for (const item of row.children) {
    const shift = before.get(item) - center(item)
    if (shift === 0) continue
    item.animate([
      { transform: 'translateX(' + shift + 'px)' },
      { transform: 'translateX(0px)' }
    ], 400)
  }
}
```

For a row with three cards inside a container with class `prints`, use `const row = document.querySelector('.prints')`. Call `pinFirst(row, row.children[2])` to put the third card first. The cards slide for 400 milliseconds. This short version assumes a single row with no other transforms and one move at a time. The cards pass through one another. Use the vertical separation in `place` when the pictures need to stay visible throughout.
