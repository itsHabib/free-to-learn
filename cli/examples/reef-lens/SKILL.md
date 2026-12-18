---
name: reef-lens
description: Keep a chosen detail under a pointer during zoom in a picture viewer, map or canvas editor.
---

# Zoom about a chosen point

A centred zoom moves anything off centre. Open `index.html` offline. At 1.5× compare **Picture centre** with **Hold the ring**. The eye’s distance from the ring drops from 100 picture pixels to zero.

1. Borrow `zoomAt` from `rule.js`. A view has a positive scale and an (x, y) shift in the viewing window. Express the pointer in that window too. In a canvas like this one, subtract the displayed rectangle’s left and top, then multiply by 960 divided by its displayed width.
2. Undo the old shift and scale to find the picture point under the pointer. Compute the new shift by subtracting the scaled point from the pointer. For example, `zoomAt({ scale: 1, x: 0, y: 0 }, { x: 640, y: 180 }, 1.5)` returns `{ scale: 1.5, x: -320, y: -90 }`.
3. Use the returned view for both drawing and the next zoom. `project` maps a picture point back to the window. In `app.js`, `render` compares each setting against the same 1× view so switching the method is reversible.

Draw the marker after the picture. Keep a pale inner stroke and dark border so it survives stripes. On a phone place the slider below the view and test an off-centre target at both ends. This model assumes uniform scale and no rotation. If you limit how far the picture can slide to keep its edge in view, that limit can move the chosen detail.

**Independent edit.** In `index.html` change the slider’s starting `value` from `1.50` to `1.75`. Reload with **Fish eye** selected. Expect 150 px drift about the centre and 0 px with the ring held. The optional `node check.mjs` command in this folder uses Node.js 20 or later to check the original rule. Inspect the edited page in your browser.
