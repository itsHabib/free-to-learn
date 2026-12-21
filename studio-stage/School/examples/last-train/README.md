# The last train

Your animation preview shows a train crossing town in two seconds. On a slower display the train falls behind the clock. Open `index.html` and compare its headlight with the dashed line. The line marks the part of the trip that should be complete by that time.

At one second, a display drawing 30 frames per second has shown 30 updates. The frame-count rule expects 60 updates each second, or 120 for the whole trip. At 30 out of 120 updates the train has travelled only 25%. Choose **Elapsed time**. One second out of two is 50%.

## Separate rate from a pause

Choose 60 and **Frame count**. At 1.00 s the train meets the marker. Check **Skip frames**. The preview misses 18 updates, leaving 42 out of 120, or 35%. Leave the box checked and switch back to **Elapsed time**. Set **Time** to 0.80 s. The train still shows frame 35 at about 0.58 s, or 29.2% of the trip. The marker has reached 40%. At 0.90 s the first new frame catches up to the marker at 45%.

Replay uses your own display to show the simulated frames. In reduced motion, **Step** advances 0.10 s. The Time slider moves in 0.01 s steps. Between simulated frames the train remains at its last drawing.

## Check the original rule

The browser example runs on its own. For the optional code check, install Node.js 22 or later if needed. Open a terminal in the `last-train` folder that contains `index.html` and `check.mjs`. Type `node check.mjs` and press Enter.

Look for a line starting with `Train passed`. The script tests three frame rates and the pause with fixed inputs. Check the edit below in the browser, then restore the original value before running the script again.

## Change the guess

In `rule.js`, set `assumedRate` to 30. Save the file, reload and clear **Skip frames**. At 1.00 s, frame counting now works at 30 and finishes the trip early at 60. Elapsed time stays at 50% with either setting.

Restore `assumedRate` to 60 and reload.
