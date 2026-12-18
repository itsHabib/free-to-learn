---
name: paper-cube
description: Keep a player's pick attached to a moving SVG picture in a small offline folding puzzle.
---

Open `index.html` directly. Pick a picture, fold the cube and flip it over. The same picture should stay selected even while hidden.

- Edit print artwork in the SVG definitions in `index.html`. Keep the picture IDs shared by the paper and the buttons.
- Follow `projectPaper` in `fold.js` for the two folds and paint order. Its outside-last rule works for this convex fold from 0° to 90°.
- Follow `draw`, `stage.onpointerdown` and `choose` in `game.js`. Let the browser pick the top print and store its name. A drag should only turn the view.

For a hidden-picture puzzle, use the Moon-to-Sun row in `README.md` as the first entry in `puzzles`. Run `node check.mjs` (Node 20+), then reload, choose Sun, fold to 90° and flip. Expect a correct answer and a dashed border on Sun. Resize the window and tap another visible print to check that the pick follows it.

## Borrow the look

Draw each picture once. The SVG `use` element repeats it on the paper
and on the matching button. Keep the name beside each small picture and
the dashed border on the pick, even if the picture turns upside down.
Check a partly folded state as well as both ends of the slider.

## Compare the drawing order

Fold to 90°. Turn **Near faces on top** off, then back on. The same cube seems to change its pictures. The last shape drawn gets the tap where two shapes overlap. In `fold.js` the final line of `projectPaper` reverses the order for the broken view. Keep the near face on top when borrowing the effect.
