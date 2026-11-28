# One gray pixel

A camera in a game draws a white calibration card under a lamp. A **shader** is the program that chooses the colour of a pixel. The card looks white when it faces the lamp. As someone tilts it, a pixel that should still be white turns gray. The shader's tests all pass. Your job is to make a test catch that bad pixel, then repair the shader.

The renderer gives the shader a light reading from 0 (sideways) to 1 (facing the lamp). The specification says a reading of 0.75 or higher should give white, with all three colour channels at 255. Below that, all three should be 178. The bug report gives no reading for the bad pixel. Which reading would you try first, and what colour should it produce? Write down your first probe and reason before opening the shader.

## Run the report

Use Node 22 or newer. Work from the Tiny GPU course folder. If your unit 5 project already works, skip the setup below. Starting fresh? These commands set up the course’s software GPU in a folder called `project`. It runs entirely in Node.

```sh
node lab.mjs start project
node lab.mjs next project 1 supplied
node lab.mjs next project 2 supplied
node lab.mjs next project 3 supplied
node lab.mjs next project 4 supplied
node lab.mjs next project 5 supplied
```

Copy the report into your project, then run the tests the game shipped with. If your project has a different name, use it in place of `project` in both commands. Running the first command again preserves your edits.

```sh
node examples/pixel-report/start.mjs project
node --test project/transfer/pixel-report/card-check.mjs
```

Open `card-check.mjs` in that project folder. Each row pairs a light reading with the expected colour level. Add your probe to that table and rerun the test. Each test name shows what you typed and the value the shader receives. The GPU rounds its inputs to 32-bit numbers, so two close inputs can become the same reading. Use the value after rounding to decide which colour the rule requires. If it passes, keep the row. Which readings does the table still leave open? Keep your first guess and any help you used in your notes.

When a row fails, compare the expected and observed colours. Open `card.asm` beside your test. Its first line loads the light reading into register `r0`, a numbered slot holding one value. Read `slt r1, a, b` as “write 1 into `r1` if `a` is smaller than `b`, or 0 otherwise.” The [instruction table in `lessons/05.md`](../../lessons/05.md#the-shader-language) lists the other comparisons. Change the shader so your new case and all the old ones pass. Keep the failing test you wrote.

One last check: describe a change to the shader that the original tests would accept and your test would reject. Use the two results you already saw before the repair: the original run and the run with your added case.
