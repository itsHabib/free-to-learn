# Which chocolate comes next?

A shopper packs chocolates with the keyboard. When a choice leaves the tray, where will the next press of **Enter** land?

Open `index.html`. Use **Tab** to reach Pistachio, press **Enter** and look at the ring. Try **Enter** again. Use **Tab** to reach **Replay with repair** and activate it. The ring moves to Cherry, with five chocolates still in the tray. **Enter** now packs Cherry.

Refill and try Mint, the last piece. If the keyboard points at Lemon, narrow the window. Does the ring stay on Lemon when the buttons change rows? Empty the tray and press **Enter** once more.

Change `neighbor = "next"` to `neighbor = "previous"` in `rule.js`. Reload, pick Pistachio and choose **Replay with repair**. Now the ring should point at Cocoa. Press **Enter** to pack it.

Run `node check.mjs` for the list changes. Open the page to check what pressing the keys actually does.
