# The dropped jump

Your red panda lands on a log and runs under a lantern. You need a second jump to reach it. The game lost your tap while the panda was still in the air.

Open **index.html** offline. Choose **Save early tap**. The ring marks the same press on both runs. Use **Clock** to compare the triangle where the panda lands at 1,000 milliseconds (ms) with the lantern at 1,300 ms.

## Try your own timing

Press **New drop**. Press **Jump** or J just before the panda lands. The game plays at half speed. In two seconds on your watch the clock advances 1,000 ms. A press 160 ms before landing on your watch arrives 80 ms early on that clock. The 120 ms allowance uses the game clock. With reduced motion, move **Clock** or choose **Step**, then press **Jump**. Read the saved time and compare both rules. You can also move **Your tap** directly.

A jump buffer remembers one press for a short time. At landing, the game checks the age of that press. A press at 920 ms is 80 ms old. It fits a 120 ms buffer. Try a press at 870 ms, then 880 ms. Does a difference of ten milliseconds change the jump?

## Change the cutoff

In `rule.js`, change `bufferMs = 120` to `bufferMs = 60`. Reload and try **Save early tap** again. The 920 ms press now expires. A press at 940 ms lasts exactly until landing.

With Node.js installed, run `node check.mjs` in the original folder to check the landing boundary and the height of late jumps. This example checks the head at one crossing and allows one press per run.
