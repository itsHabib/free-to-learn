---
name: branch-posters
description: Combine two independent edits to a shared original. Expose disagreement in a visual history, settings editor or collaboration view.
---

# Keep both edits

Open `index.html`. Taking the last file gives the new time and loses the balloon. Choose **Compare with A**. The cinema gets both edits.

- Keep the original, both drafts and the result separate. A preview must never replace the original.
- Use `mergeSetting` from `rule.js` on one independent setting at a time. A value that matches the original is unchanged. Equal edits agree. Two different edits need a person. Here `null` signals that choice. Compare it explicitly so a valid `false` or `0` survives.
- Draw a fixed place for each version. Label the original A. Draw lines from A to both drafts and from each draft to the result. Keep the time visible in text, even when the artwork is small. In the unresolved state, show both choices and withhold the final preview. Discard an old decision when either input changes.

Set Art to 8 PM. Choose 9 PM. The balloon stays. Set Art back to 7 PM and then to 8 PM. The question must return. The old answer belonged to the previous drafts.

In `app.js` change `const newHour = 9` to `const newHour = 8`. Reload, choose **Compare with A** and set Art to 8 PM. Both edits agree, so the question disappears. To check the unmodified rule with Node.js 20 or later, run `node check.mjs`.

This is a teaching model for fixed settings with simple values. Git compares file contents. For dependent settings such as start and end times, also check the combined result. The two writers could each make a valid edit and leave an end time before the start.
