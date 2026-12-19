---
name: switchback
description: Position a map popover or annotation near a corner, keep its pointer anchored and leave neighboring controls available.
---

# Keep a note beside its target

Centering every note above a pin can send a whole title off the map. Open `index.html` and compare stop 4 before and after **Fit the note**. Choose **Longer note** and try the lowest and highest pins.

1. Borrow `position` in `app.js`. Measure the rendered note with its final wrapping. Subtract the map origin from each pin’s center so all distances use the same coordinate system.
2. Take `placeNote` from `rule.js` with `fit` set to true. Give the note room for the pin’s radius and the triangle. Try above first, then below. Limit the left edge so both sides stay inside the map.
3. Use the returned `pointer` for the triangle’s horizontal offset. The rule subtracts the new left edge from the original pin center. See `.map #note::after` in `style.css` for drawing the pointer.
4. Keep a place for full text below the artwork. Use it for a tall note or a collision with another stop. Remeasure after a size change. Keep a keyboard path like the trail selector.

Leave enough room at the edges for the whole pin and the pointer. Use a quiet solid background under the note so the path cannot run through its text. This example assumes an unrotated, borderless map and a noninteractive note. Menus also need keyboard navigation, dismissal and focus management.

**Edit to try.** At a window width of 1340 CSS pixels, change the desktop `#note` width in `style.css` from `16.5rem` to `18.5rem`. With a 960-pixel map and the default type size, stop 4 loses 52 pixels on the right. The fitted box should keep a 10-pixel margin and point to 4. Run `node check.mjs` for the placement cases.

## Try the numbers

Try `placeNote({width:600, height:400}, {x:530, y:80, radius:23}, {width:240, height:110}, true)`. The last value requests a fit. Put the note below the pin at (350, 115). Move the triangle 180 pixels from the note’s left edge. This places it back at 530. For the desktop edit, stop 4 sits 90% across 960, or 864 pixels from the left. With 16 pixels per `rem`, 18.5rem is 296 pixels. Half of that plus 864 puts the right edge at 1,012. That loses 52 pixels.

For the optional arithmetic checks, open a terminal in this example’s folder and run `node check.mjs` with Node.js 20 or later. It reports the cases it checked. After an edit, reload the page and make the visual check separately.
