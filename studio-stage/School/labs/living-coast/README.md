# Build a Living Coast

Two players watch the same two riders cross a school of fish. One player misses one update of the riders’ positions. A fish on that player’s screen turns the wrong way. You will build an inspector that can tell both players which fish changed first, why it turned and whether a replay put the school back together. Start with **Follow 17** to mark one fish on the map.

## Open the lab

For the browser edition, extract the ZIP. In the full collection, open `labs` and then `living-coast`. If you downloaded just Living Coast, open its folder. Double-click `index.html`. If you have the Free to Learn tool and this course installed, run `ftl play living-coast`.

Only if you are running the original source files, start a **local server**. It lets your browser read the files through an address on your own computer. The browser edition already has them bundled. With Python 3, open a terminal in `courses/living-coast` and run this command.

```sh
python3 -m http.server 8097 --bind 127.0.0.1
```

On Windows with the Python launcher, use `py -3 -m http.server 8097 --bind 127.0.0.1`. Visit [http://127.0.0.1:8097/](http://127.0.0.1:8097/) and keep that terminal open. The lab needs no account or internet access.

## Start with Fish 17

Open the local course and choose **Follow 17**. A gold ring marks your fish. The riders wear orange and purple. Every step uses one pair of rider positions to update the entire school. A nearby rider pushes a fish away. To check a replay we compare every fish’s position and speed on both screens at the same step.

Fish 17 can sense other fish up to 48 units away. Fish 23 is 40 units to the right and 40 down. Before showing the circle that marks that limit, predict whether Fish 23 can affect this turn. Choose **Record prediction**, then **Inspect this step**. Each lesson also has a field guide and two new decisions under **Apply**.

You need to read a pair of coordinates and multiply small numbers. The code tasks assume you can change a short JavaScript function. The model is an overhead game view. Its rules are invented for this course.

## Take the route

1. [Follow one fish](lessons/01.md) and decide who counts as a neighbour.
2. [Explain a turn](lessons/02.md) by switching the riders' push on and off.
3. [Search fewer fish](lessons/03.md) without changing the school.
4. [Measure the cost](lessons/04.md) of updating thousands of fish.
5. [Repair a replay](lessons/05.md) after one input goes missing.
6. [Test a narrow stretch of water crowded with fish](lessons/06.md) and bring in a race of your own.

Use Tab to move between controls. Use the arrow keys on the time slider to move one step. Enter a fish number to select it without a pointer. Each measurement is available with playback paused. Lessons stay open regardless of your answers.

## Keep your work

The [starter](project/README.md) is a partly written program in the `project` folder beside `index.html`. If you are in the installed player, choose **Download this project** and extract it first. The folder contains six editable rules and a checker. To run the checker in a terminal, use Node.js version 22 or later, a program that runs JavaScript on your computer. The browser exercises work without it. No earlier race is required. **Import race** accepts the [supplied race](project/race.json), a file of rider positions from another course called Replay Booth or a file made by **Save coast**. **Export rider trace** keeps just the rider positions.

A **frame** is one picture. We want 30 pictures a second. A gap longer than one thirtieth of a second counts as late. To measure the gaps between pictures on your own computer, open **Inspect** in lesson 4 or 6. One search checks every other fish. The **grid search** divides the water into squares and visits only nearby squares. Choose **Time both searches** and wait for both results. Changing the race or its settings clears those results.

Choose a fish and pause the race. In **Edit the project**, choose **Capture this step** and save the file beside the checker. Run `node check.mjs coast-step.json` from that folder to test your rules on this fish. The last check uses the times between frames from the grid search. If the lab has no current results when you capture the step, it uses sample times. These can test your counting rule. To see how often your own machine was late, time the searches before you capture the step.

**Logbook** keeps first attempts, revisions and help in this browser. Download the log before changing devices or clearing site data. A saved coast contains the race, settings and the number of the step where you paused. It leaves your answers out. The two views in the reconnect exercise run on this device. It does not open a connection to another player.

## Check the untouched starter

After your first prediction, open a terminal in the course folder. Before editing the starter, run these commands with Node.js 22 or later.

```sh
cd project
node check.mjs
```

Expect six lines marked `FIX`, one for each deliberate mistake. The command reports failure until you fix all six. Start with `isNeighbour` in `rules.mjs`. Compare the first test with [the worked example in lesson 1](lessons/01.md). It uses the two gaps of 40 and the circle of 48. Save your edit, then run `node check.mjs 1` to check just that rule. Each run keeps a copy of your work in `.attempts`. Keep that folder private.
