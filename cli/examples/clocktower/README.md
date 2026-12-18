# The flickering clock

In a town tour, the clock drops its fine lines at a distance. A slight wobble makes the lines flicker. Open `index.html`. Use **Back** and **Next** between stops 4 and 5. Choose **Two limits** and repeat that move. Watch the numbers around the clock face.

## Walk out and back

The camera starts at 44 m with the full drawing. It reaches 49 m, then 51 m, 49 m and 51 m. The last three moves cross a single 50 m limit three times.

With a 4 m margin, the tour hides detail at 50 + 4 = 54 m and brings it back at 50 − 4 = 46 m. Between them it remembers the previous face. That is hysteresis.

Before jumping to stops 2 and 9, predict what each clock will show. Both stops are 49 m away. On the return trip the camera has already reached 56 m. Follow the route back to see where the numbers return. Jumping to a stop replays the approach to it.

## Narrow the gap

Change `margin` from 4 to 1 in `rule.js`. Reload and choose **Two limits** at stop 5. You should see a plain face and 3 switches. **Back** shows the marks at 49 m and **Next** hides them at 51 m. Restore 4 and run `node check.mjs` in this folder with Node.js 20 or later.

The example counts changes between two drawings. It measures neither drawing time nor the best distance for another scene.
