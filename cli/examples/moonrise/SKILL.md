---
name: moonrise
description: Polish a busy layout. Give the next decision a clear visual priority, then check the hierarchy when a different value matters.
---

# Decide what someone must see first

A photographer asks when to leave. The plan shows three plausible times. If 8:16 pm stands out, they may still be at home when the moon rises.

Open `index.html`. In **Equal weight**, notice where you look first. Switch to **One priority**. The illustration, times and walk are the same. The large 7:42 pm now answers a question. Choose **I’m at the lookout**. The next decision changes to setting up the camera at 8:06.

## Borrow the decision

1. Ask what the reader must do and when the answer changes. Name a believable wrong answer. In this example the moonrise time is real and easy to pick by mistake.
2. Use `shotOrder` in `rule.js` as a model. Compute facts once. Return the next action first. Keep the other facts available. In `app.js` the order of the elements changes with the task so that spoken and visible reading orders agree.
3. Start with plain text. Pair each value with its label. In `style.css` the first pair gets twice the space at wide widths and its own row at phone width. Give it the largest type. Use color to reinforce its position. The supporting times sit side by side at the same size.
4. Add one image if it helps identify the place or set the mood. Here the ridge is separate from the plan. The times stay legible even when the sky is bright. Keep the meaning when images fail.

## Check a real change

Try both roles with a 24-minute walk, then change it to 36 in `app.js`. Departure gets 12 minutes earlier. Setup and moonrise stay put. Make the longest label twice as long. At phone width and enlarged text, check for clipping and overlapping controls. Navigate by keyboard. Try the optional two-second view or leave the plan open. A glance at your own design can miss a problem that a new reader sees.
