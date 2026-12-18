---
name: firefly-count
description: Preserve a short spike when grouping measurements for a compact chart. Use when the reader needs the strongest burst or slowest frame.
---

# Keep a short burst visible

In a film editor, a minute with one bright burst can lose to a minute of steady light. Open `index.html`. **Average** picks minute 4 with 7 flashes per clip. **Peak** picks minute 3 with 14.

1. In `rule.js`, borrow `summarize` for one nonempty group. The average adds the counts and divides by the number of clips. The peak keeps the largest count. For example, `summarize([2, 2, 14, 2], false)` returns 5 and `summarize([2, 2, 14, 2], true)` returns 14.
2. Use `compare` to keep every tied winner. With the five groups on this page and the burst set to 8, `compare(groups, true)` returns `{ values: [5, 8, 8, 7, 5], highest: 8, minutes: [2, 3] }`. Highlight both minutes. When measuring a game, collect the time it took to draw each picture. Group those times by second and use the largest time to find a stall.
3. See `jar` in `app.js`. Use one baseline and a fixed height per unit across both views. Put a value on each bar and mark the leading label with a filled shape. Keep a full table on narrow screens. The jar art assumes integer counts from 2 to 18.

Change `const steady = 7` to `const steady = 15` in `app.js`. Save and reload. With the third count at 14, minute 4 should lead with 15 in both views. Raise that count to 18. The peak should move to minute 3 while the average still picks minute 4. Restore 7.

The optional `node check.mjs` command uses Node.js 20 or later in this folder. It tests the original functions with its own inputs. Verify your edit in the browser. A peak tells you how large a sample was. Keep its time too if the reader needs to jump to the exact clip.
