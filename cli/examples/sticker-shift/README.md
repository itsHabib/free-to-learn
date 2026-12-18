# Tap or drag?

You’re making a suitcase editor. A tap turns the orange sticker by 90°. A drag moves it. If you treat every small movement as a drag, a shaky tap can leave the sticker at the wrong angle.

Open **index.html** offline. The sample tap moved 3 pixels right and 4 down. That’s a straight-line distance of 5 pixels. Choose **Allow wobble** and compare the angle and distance moved. Try **Out and back**. Will the orange turn if the pointer comes back to the starting spot?

## Try your own gesture

Drag the orange away. Before you release, press Escape. The sticker should return to where it began. To move without dragging, use the four arrow buttons. On a keyboard, focus the orange with Tab. Press Enter to turn it or use the arrow keys to move it. The samples start in the middle with the leaf pointing up.

In `rule.js`, `move` remembers the farthest distance from the start. With **Allow wobble**, reaching 8 pixels once is enough to start a drag. In `app.js`, `finish` discards the preview when the device cancels a gesture. Both rules respect cancellation.

## Change the distance

In `rule.js`, change `dragDistance` from 8 to 4. Reload, choose **Allow wobble** and try **5 px wobble**. Look for **Drag**, a 0° angle and 5 pixels of movement. Restore 8 for the original checks.

With Node.js 20 or later, run `node check.mjs` in this folder to check the original rule. The browser shows whether the sticker moves and turns as intended.
