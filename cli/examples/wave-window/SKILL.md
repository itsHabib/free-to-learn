---
name: wave-window
description: Keep a selection on the same observation when charts use different time ranges. Use for linked charts, an overview and detail view, or a timeline editor.
---

# Link the time across two views

Copying a position between charts gives the wrong time when their starting times or spans differ. Open `index.html` and choose **2 s**. **Copy position** puts the lower mark at 1.5 seconds. **Share time** puts it at 2.

1. In `rule.js`, use `timeAt` to turn a pointer’s fraction across the plot into a time. Store that time. Use `fractionAt` in each view to subtract the start and divide by the span.
2. The call `markers(2, [0, 8], [1, 3], true)` returns `{ fullX: 0.25, zoomX: 0.5, zoomTime: 2 }`. Multiply each fraction by that chart’s plot width and add its left margin. See `x` and `mark` in `app.js`.
3. Use one time unit across views. Let the label move inward at either edge while the line stays on its sample. Test both ends on a phone and offer keyboard choices for the hits. A visible band links the part being expanded to its close-up.

In `app.js`, change `const duration = 8` to `const duration = 16`. Save and reload. At **2 s**, the upper mark should be 12.5% across. The lower mark should read 1.25 s with **Copy position** and 2 s with **Share time**. Restore 8. The optional `node check.mjs` command uses Node.js 20 or later in this folder and tests `rule.js` with separate inputs. Verify the edited picture in the browser.

This rule uses increasing linear ranges with positive spans. A fraction outside 0 to 1 means the time is offscreen. Pan the window or show an offscreen indicator before drawing.
