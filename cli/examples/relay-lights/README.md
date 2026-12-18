# The long way round

In your game a searchlight has half a second to turn from tower A to tower B. It starts at 330° and B sits at 30°. Open `index.html` in a browser. Which way should the light turn to reach B in time?

Choose **Short turn** at 0.50 s. The beam swings across north and the crystal lights up. Choose **Subtract** at the same time. It misses B and points left at 270°. The bright band on the dial marks the angle already covered. The orange part shows how far the beam still has to turn.

## Find the shorter turn

Read clockwise from north, which is 0°. East is 90°. A full turn brings you to 360°, the same direction as 0°. A positive turn goes clockwise. A negative turn goes counterclockwise.

A direct subtraction gives 30° − 330° = −300°. The lamp would have to turn 300° counterclockwise. Going clockwise across north takes 30° to reach north and another 30° to reach B. The lamp can turn 120° each second, so 60° takes exactly half a second.

In `rule.js`, `heading` brings an angle into the range from 0° up to, but excluding, 360°. JavaScript’s `%` gives a remainder. For −300, the remainder after dividing by 360 is still −300. Add 360 to get 60. A second remainder brings a result of 360 back to zero.

Find the turn with `shortTurn`, then use `heading` to check where it ends.

```js
shortTurn(330, 30)  // 60 degrees clockwise
heading(330 + 60)   // 30 degrees, facing B
```

## Go back to A

Choose **Swap towers**. The direct turn is now 330° − 30° = 300°. Would you still add 360°? The clockwise turn already exceeds half a circle. Subtract 360° to get −60°. **Short turn** now travels counterclockwise. For a turn of exactly 180° both ways take the same time. This example chooses clockwise.

**Replay** runs at half speed and stops on the target. **Pause** holds the beam. With reduced motion, **Step** advances 0.05 s. Use the arrow keys on **Time** for 0.01 s steps. **Reset** returns to the opening. If your browser cannot draw the WebGL 3D scene, the same controls drive an overhead compass.

## Move B

In `rule.js`, change `right = 30` to `right = 60`. Save and reload. Choose **Short turn** at 0.50 s. The lamp still points at 30°, and B stays dark. Move **Time** to 0.75 s. The lamp has now covered all 90°, so B lights up a quarter of a second late. Restore 30 after comparing.

For an optional check with Node.js 22 or later, open a terminal in this folder and run `node check.mjs`. The script checks either setting, both directions, the exact half turn and a map needle travelling back across north.
