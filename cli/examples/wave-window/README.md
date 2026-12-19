# Cut on the beat

You’re cutting a drum track. A waveform is a picture of sound over time. The same drum hit appears in both the whole track and a close-up. Open `index.html` and compare the time labels on the two marks. Try **Share time** to line up the edit.

**Copy position** puts both marks a quarter of the way across. On the full 8-second track, that means 2 seconds. The close-up spans seconds 1 to 3. A quarter of that span is half a second, so the lower mark lands at 1 + 0.5 = 1.5 seconds.

**Share time** stores the chosen time. To place 2 seconds in the close-up, subtract its start and divide by its length. That gives (2 − 1) ÷ 2 = 0.5, halfway across.

Choose **2.5 s**. Where will the lower mark land under each rule? Switch back and forth, then try the first and last buttons. This is a drawing of a synthetic beat. It plays no sound.

## Double the length of the track

In `app.js`, change `const duration = 8` to `const duration = 16`. Save and reload. With **2 s** selected, the upper mark now sits 12.5% across. **Copy position** puts the lower mark at 1.25 seconds. **Share time** still places it at 2 seconds. Restore 8 and reload.

Try linking a day view and a week view in a calendar. Keep the event’s time and compute its place separately in each view.

## Check the original rule

For an optional code check, use Node.js 20 or later. Open a terminal in this example’s folder and run `node check.mjs`. Look for `Waveform passed`. The script calls `rule.js` with its own time ranges. Check the change to `app.js` in the browser.
