# Paper Cube

A player picks a picture, then folds six squares into a cube. What happens to that pick when another picture slides in front of it? This game shows how to keep a choice attached to a moving picture while still letting players tap the picture they can see.

Double-click [index.html](index.html) to play offline. Pick a picture on the paper or use its button. Slide **Fold** to 90° or press **Fold & check**. Drag to turn the paper, or focus it and use the arrow keys. **Flip over** shows the other side. The dashed border follows your pick.

## Follow one tap through the code

Try the second puzzle. With the paper focused, press Left twice and Up twice. Fold to 75°. The moon covers part of the sun. Tap the moon where they overlap, then flip the paper over. The Moon button stays selected. Tap the exposed sun to change the pick.

1. [index.html](index.html) draws each picture once. Both the button and the paper show the same SVG print with `<use href="#moon">`.
2. [fold.js](fold.js) moves the prints in `projectPaper`. The cat lifts the moon on its far edge. At a 45° fold, the cat has turned 45° and the moon has turned another 45° on top of that.
3. [game.js](game.js) uses `draw` to place the prints in the order the browser should paint them. This fold stays convex through 90°, meaning it has no inward dents. Imagine numbering the corners of a print clockwise from 1 to 4. When you see its back through the paper, they run the other way. The number called `area` in `fold.js` keeps that direction in its sign. A negative sign means the print has flipped. At a full fold, look straight down on the moon with Sun underneath it. Sun still faces the way it began. Moon has flipped. The drawing puts Moon last so a tap on the overlap reaches Moon. If the paper folded back into a dent, two flipped prints might overlap and this shortcut would no longer settle which one gets the tap.
4. The browser sends the tap to the top print. `stage.onpointerdown` reads its `data-print` name. On release, `choose` keeps that name if the player didn’t drag. SVG scales the picture and its tap area together when the window changes size.

## Make the player find a hidden picture

In `game.js`, replace the first row of `puzzles` with this one. Each row gives the starting picture, the opposite picture and the explanation.

```js
['moon', 'sun', 'The moon closes over the sun. Flip the cube to find the sun underneath.'],
```

Reload, choose **Sun** and fold to 90°. The game should accept Sun even though the moon now hides it. Press **Flip over**. The dashed border should still surround the sun.

Run `node check.mjs` with Node 20 or newer to check the overlap order and both folds. The tap and flip steps above check what the browser actually selects. Attempts stay in the page until reload.

## Compare the drawing order

Fold to 90°. Turn **Near faces on top** off, then back on. The same cube seems to change its pictures. The last shape drawn gets the tap where two shapes overlap. In `fold.js` the final line of `projectPaper` reverses the order for the broken view. Keep the near face on top when borrowing the effect.
