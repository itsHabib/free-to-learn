# The skipped stars

Your rocket crosses three stars. Two of them stay on the map. Does the game check the whole flight or just the place where each move ends?

Open **index.html** offline. Move the **Move** slider back to zero, then advance one move. The window in the rocket has already passed the first star. Choose **Check path** and look for a check mark.

## Count the gaps

On route 1, set **Climb** to 240. Compare four, five and eight moves with **Dots only**. Adding one move can make the count worse because the dots land in new places.

The first star sits 80 map units to the right of the start and 30 units above it. In four moves, the rocket travels 160 units right and 60 units up per move. It crosses the star exactly halfway through the first move. Neither end lies inside the 30-unit ring.

Choose **Check path**. The gold diamond marks that halfway point. At move 1, the second star still lies ahead. It sits on the same line as the first move, but the rocket needs a second move to get there. Testing the line without limiting it to the distance flown would give you that star early.

Try route 2. Tap ahead of the start to aim or focus the sky and use the up and down keys. You can also adjust **Climb** in steps of five. With reduced motion, **Step** advances by one move.

## Move one star

In `rule.js`, find the last star on the first route. Change `y: 142` to `y: 190`. The map measures down from the top, so the star moves lower. Reload and choose **Check path**. A climb of 240 catches two stars. Try 200 for all three.

Run `node check.mjs` with Node.js on the original folder for the routes, the edge of a ring and a zero-length move.
