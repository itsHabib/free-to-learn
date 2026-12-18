# Was it really dry?

Your garden club counts days without rain. Open `index.html`. The chart puts both Wednesday and Thursday at zero. Choose **Leave gaps** and compare the line with **Read the club’s log**.

The club recorded 0 millimetres on Wednesday. It lost Thursday’s reading. Filling that blank with zero adds a second dry day. The repaired chart keeps the point at zero, stops the line there and starts again on Friday at 7 millimetres.

Choose **Thu + Fri**. On which day should the line restart? Compare the first dot after the gap with the log. Choose **None** to see the complete sample week.

## Change the measured zero

In `app.js`, change `const wednesday = 0` to `const wednesday = 3`. Save and reload. With **Thu** missing, **Use zero** should count one dry day, Thursday. **Leave gaps** should show Wednesday at 3 mm and zero dry days. Restore 0 and reload.

Try the same rule with ticket sales. A missing report leaves the day unknown. A report of zero sales is an observation.

## Check the original rule

The week is invented. For an optional code check, use Node.js 20 or later. Open a terminal in this example’s folder and run `node check.mjs`. Look for `Rainfall passed`. The script supplies its own readings to `rule.js`. Check the change to `app.js` in the browser.
