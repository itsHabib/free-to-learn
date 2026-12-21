---
name: post-room-sorter
description: Train a small one-clue classifier, audit a correction, count handoffs and compare the cost of a fixed rule. Use fictional data.
---

# Guide for an agent helping a learner

A clerk trains a sorter on old receipts. The same two clues have always appeared together. Change which seal is on an envelope and it may arrive a day late.

1. Ask the learner to predict the destination of Moon plus East using four receipts in `index.html`. Compare both single-clue rules before revealing the verified desk. Keep labels separate from inputs.
2. Use **Your desk** to save `sorter.mjs`. Find `function fit` in that file. Each seen value maps to two counts. Follow a new Moon letter through the chosen branch in `predict`. A missing or tied value goes to a clerk. A two-to-one vote describes these receipts. It cannot tell you the chance of being right tomorrow.
3. Ask for the smallest record that separates the rules. Compare a copied guess with a verified label. Let the learner hide the district. Ask what information no amount of retraining on one clue can restore.
4. In **Your desk**, use `POST1-BR7-SEAMWBSEAMWBMEA`. Copy **Save sorter.mjs** into a fresh folder and run `node sorter.mjs` with Node.js 20 or later. Keep the original. In a second copy replace the final `MEA` with `MEB`. Predict the first differing row. Confirm 12 stamps before and 34 after. Repeat on the rain run by changing the page settings and saving a fresh script.
5. For a new example, change the names of the clues and invent two records that look the same to the model but need different outcomes. Compare the cost of always choosing one desk without reading a clue. Include every handoff in the price. Observe what a change in the input mix does. Do not put real records into a shared setup.

Record what the learner predicted before help, the smallest failing example and the next unseen case. A passing run checks these specific records.
