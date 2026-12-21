---
name: cocoa-focus
description: Keep keyboard focus on a useful button after removing an item from a responsive grid or list.
---

# Keep Enter useful after a choice

A shopper packs one chocolate and its button disappears. Focusing the tray gives the keyboard a place to land, but Enter has no chocolate to pack there.

1. Open `index.html`. Pack Pistachio and press **Enter**. Compare **Replay with repair**. The number packed stays at one. Check that the ring surrounds Cherry and that **Enter** packs Cherry.
2. Borrow `pack` in `rule.js`. Save the chosen index before removal. The next item slides into the gap. Clamp that index to the shorter list so removing the last item still finds a button. Leave a useful action such as **Refill tray** when the list is empty.
3. Follow `applyChoice` in `app.js`. Locate the new button by a stable identifier and focus it after updating the list. The replay uses the same saved list and pick. In a real app, only move focus when the active control disappears or the user asks to move it.
4. Keep native buttons in reading order. Draw a two-tone ring in `style.css` and leave space between buttons. Resize across 450 pixels while a piece has focus. Confirm the same button takes **Enter** even after it changes rows.

## Try a different order

Set `neighbor = "previous"` in `rule.js`. Starting with a full tray, choose Pistachio and replay with repair. Check that Cocoa receives focus and that pressing **Enter** leaves four chocolates. Try both ends of the tray, then run `node check.mjs`.

## Limits

This example removes one piece at a time and each flavor has a unique name. Use stable item IDs if names can repeat. If the update is delayed, check that the shopper has stayed on the removed item before moving focus. The rule test cannot confirm a visible ring or a screen reader announcement. Check the actual page with the keyboard and the assistive tools your readers use.
