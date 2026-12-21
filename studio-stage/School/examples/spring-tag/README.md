# When does the tag stop?

Your shop page drops a sale tag onto a product photo. The tag pauses as the spring turns around, so checking speed alone can leave the tag covering the product. Open `index.html` and use the dashed line to judge the stop.

At drag 8, choose **Speed only** and **Go to stop**. At 0.250 s the tag is 44.1 pixels below the line and moving at about 0.1 pixels per second. Switch to **Speed + distance**. The tag is still at the same place at that instant. Focus **Time shown** and press the right arrow once. The next sample is closer to the line.

The spring updates 120 times per simulated second. At each update `release` in `rule.js` pulls toward the target and applies drag against the current velocity. It changes the velocity first, then moves the tag. A stop freezes the last sample. Replay runs at half speed. With reduced motion, **Step** advances one sample.

## Check the original rule

The browser example runs on its own. For the optional code check, install Node.js 22 or later if needed. Open a terminal in the `spring-tag` folder that contains `index.html` and `check.mjs`. Type `node check.mjs` and press Enter.

Look for a line starting with `Spring passed`. The script tests when the stop rule accepts a bounce with fixed inputs. Check the edit below in the browser, then restore the original value before running the script again.

## Make a slower stop

Change `speedLimit` from 40 to 20 in `rule.js`. Save, reload, keep drag at 8 and choose **Speed + distance**. Does demanding a slower stop guarantee a smaller gap? The decision shifts from 0.900 s to 0.950 s. The tag ends 1.6 pixels above the target, farther away than the original 0.2 pixels. Both satisfy the two-pixel limit.

Restore 40 and reload. Try drag 20 to find a case where both rules agree.

## Stop a tab underline

Your underline needs to land exactly on the tab edge. Choose a gap small enough that the final adjustment looks still. Try half a CSS pixel. At 60 frames per second, a speed of 6 pixels per second means about 0.1 pixel per frame. Once both limits pass, set the position to the exact edge and the velocity to zero. Try smaller limits if the last adjustment is visible.
