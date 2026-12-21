# The jumping dial

Your radio app is still tuning to one station when you choose another. If the needle jumps, a listener can mistake the old target for the station they just chose. Open `index.html` and compare the two ways to start that second move.

**Old target** starts at 106 MHz. At the default second tap the needle has travelled half of the 16 MHz from 90 to 106, so it has reached 98 MHz. The gap is 8 MHz. Choose **Live needle** at that same instant. Both marks should coincide.

Set **Second tap** to 200 ms. Before you switch back, predict whether the old rule makes a larger or smaller jump. At 200 ms the needle has travelled only 4 MHz, leaving 12 MHz to the target. Use **Show the tap** to return to the comparison after scrubbing. Replay runs at half speed. In reduced motion, **Step** advances 50 ms.

## Check the original rule

The browser example runs on its own. For the optional code check, install Node.js 22 or later if needed. Open a terminal in the `radio-dial` folder that contains `index.html` and `check.mjs`. Type `node check.mjs` and press Enter.

Look for a line starting with `Dial passed`. The script tests several taps, including a third tap on the return trip with fixed inputs. Check the edit below in the browser, then restore the original value before running the script again.

## Change the first station

In `app.js`, change `from: 90` to `from: 94` in `seek`. Save and reload. Set **Second tap** to 400 ms. The first move still takes 800 ms. The needle now covers 12 MHz in that time, so halfway through it has moved 6 MHz from 94 to 100. Check that the dashed mark sits at 100 MHz. **Old target** should jump 6 MHz and **Live needle** should jump zero.

Restore `from: 90` and reload. The script tests `position` and `redirect` in `rule.js` with its own starting stations. Only the browser reads the starting station you edited in `app.js`.

Try the same rule with a tab underline. On a steady slide from 20 to 100 pixels, a new tap halfway through should start the next slide at 60 pixels. Read that position before replacing the old move.

## Give an agent one job

Open [workshop.html](workshop.html). Compare **Your file** with the working version. Choose **Give one job to an agent → Try the worked answer offline**. If you use an AI chat, paste the text in `HANDOFF.md` into a new conversation. Check the reply before putting it in `job.js` in a fresh copy.

Interrupt at 40% of the first move. The underline stays at x = 50 px across the tap, then reaches 210 px. Replay from the start with a tap at 70% and the new slide starts at 80 px.

You can finish here. For a separate project, give a coding agent the original example folder and the instructions in `NEXT.md`.
