# The brightest burst

You need the 15 seconds with the most firefly flashes for a nature film. Open `index.html` in a browser. Each jar stands for one minute. Which minute would you inspect first with **Average** selected? Choose **Peak** and see if the same minute wins.

The four clips in minute 3 have 2, 2, 14 and 2 flashes. Their average spreads 20 flashes over four clips, giving 5 per clip. Minute 4 averages 7. The peak keeps the biggest count in each minute, so minute 3 wins with 14.

Lower the third count to 6. Before you open **Check all five minutes**, predict which minute has the highest peak now. Check the winning jar against the four counts in its row.

## Change a steady light

In `app.js`, change `const steady = 7` to `const steady = 15`. Save and reload with the third count at 14. Minute 4 should win with 15 in both views because every clip has 15 flashes. Restore 7 and reload.

In another project, keep a peak alongside the average when you shorten a chart. Think of a game recording where one slow frame can interrupt a smooth second.

## Check the original rule

The film counts are invented. All clips have equal length. The picture can show which minute to inspect, while the table shows which clip to open.

For an optional code check, use Node.js 20 or later. Open a terminal in this example’s folder and run `node check.mjs`. Look for `Firefly counts passed`. The script supplies its own counts to `rule.js`. Check the change to `app.js` in the browser.
