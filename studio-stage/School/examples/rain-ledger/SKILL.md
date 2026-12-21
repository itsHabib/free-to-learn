---
name: rain-ledger
description: Leave gaps in a line chart when time series readings are missing. Preserve observed zeros, calendar positions and isolated points.
---

# Plot the days you measured

Open `index.html` and compare Wednesday and Thursday. **Use zero** counts a lost reading as a dry day. **Leave gaps** keeps the recorded zero and breaks the line at the missing day.

1. In `rule.js`, take `rainfall`. Supply one slot per day, using `null` for a missing reading. Compare explicitly with `null` so the number 0 survives. The repaired branch starts a new line after each gap. Count dry days only from plotted measurements.
2. Days are numbered from zero. For example, `rainfall([0, null, 7], true)` returns `dry` equal to `[0]`, `missing` equal to `[1]` and two one-point segments. Their points are day 0 at 0 mm and day 2 at 7 mm. With `false`, one line connects all three and two days count as dry.
3. Use `drawLine` and `mark` from `app.js`. Use the original day to place each point. Draw a dot even for a one-point line. Hatch the empty column and add a question mark. Put day names under the dots and check the labels on a phone.

In `app.js`, change `const wednesday = 0` to `const wednesday = 3`. Save and reload with **Thu** missing. **Use zero** should count one dry day. **Leave gaps** should show Wednesday at 3 mm and no dry days. Restore 0. The optional `node check.mjs` command uses Node.js 20 or later in this folder. It tests `rule.js` with its own inputs. Verify the edited week in the browser.

This example uses a regular daily calendar. For irregular dates, position points by elapsed time. If you estimate a missing reading, label the estimate so readers can tell how you got it.
