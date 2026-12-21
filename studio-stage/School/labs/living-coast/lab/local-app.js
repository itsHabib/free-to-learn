(()=>{var ds={"README.md":`# Build a Living Coast

Two players watch the same two riders cross a school of fish. One player misses one update of the riders\u2019 positions. A fish on that player\u2019s screen turns the wrong way. You will build an inspector that can tell both players which fish changed first, why it turned and whether a replay put the school back together. Start with **Follow 17** to mark one fish on the map.

## Open the lab

For the browser edition, extract the ZIP. In the full collection, open \`labs\` and then \`living-coast\`. If you downloaded just Living Coast, open its folder. Double-click \`index.html\`. If you have the Free to Learn tool and this course installed, run \`ftl play living-coast\`.

Only if you are running the original source files, start a **local server**. It lets your browser read the files through an address on your own computer. The browser edition already has them bundled. With Python 3, open a terminal in \`courses/living-coast\` and run this command.

\`\`\`sh
python3 -m http.server 8097 --bind 127.0.0.1
\`\`\`

On Windows with the Python launcher, use \`py -3 -m http.server 8097 --bind 127.0.0.1\`. Visit [http://127.0.0.1:8097/](http://127.0.0.1:8097/) and keep that terminal open. The lab needs no account or internet access.

## Start with Fish 17

Open the local course and choose **Follow 17**. A gold ring marks your fish. The riders wear orange and purple. Every step uses one pair of rider positions to update the entire school. A nearby rider pushes a fish away. To check a replay we compare every fish\u2019s position and speed on both screens at the same step.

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

The [starter](project/README.md) is a partly written program in the \`project\` folder beside \`index.html\`. If you are in the installed player, choose **Download this project** and extract it first. The folder contains six editable rules and a checker. To run the checker in a terminal, use Node.js version 22 or later, a program that runs JavaScript on your computer. The browser exercises work without it. No earlier race is required. **Import race** accepts the [supplied race](project/race.json), a file of rider positions from another course called Replay Booth or a file made by **Save coast**. **Export rider trace** keeps just the rider positions.

A **frame** is one picture. We want 30 pictures a second. A gap longer than one thirtieth of a second counts as late. To measure the gaps between pictures on your own computer, open **Inspect** in lesson 4 or 6. One search checks every other fish. The **grid search** divides the water into squares and visits only nearby squares. Choose **Time both searches** and wait for both results. Changing the race or its settings clears those results.

Choose a fish and pause the race. In **Edit the project**, choose **Capture this step** and save the file beside the checker. Run \`node check.mjs coast-step.json\` from that folder to test your rules on this fish. The last check uses the times between frames from the grid search. If the lab has no current results when you capture the step, it uses sample times. These can test your counting rule. To see how often your own machine was late, time the searches before you capture the step.

**Logbook** keeps first attempts, revisions and help in this browser. Download the log before changing devices or clearing site data. A saved coast contains the race, settings and the number of the step where you paused. It leaves your answers out. The two views in the reconnect exercise run on this device. It does not open a connection to another player.

## Check the untouched starter

After your first prediction, open a terminal in the course folder. Before editing the starter, run these commands with Node.js 22 or later.

\`\`\`sh
cd project
node check.mjs
\`\`\`

Expect six lines marked \`FIX\`, one for each deliberate mistake. The command reports failure until you fix all six. Start with \`isNeighbour\` in \`rules.mjs\`. Compare the first test with [the worked example in lesson 1](lessons/01.md). It uses the two gaps of 40 and the circle of 48. Save your edit, then run \`node check.mjs 1\` to check just that rule. Each run keeps a copy of your work in \`.attempts\`. Keep that folder private.
`,"lessons/01.md":`# 01 \xB7 Follow one fish

Welcome to the coast. Two people on boards are about to split a school of fish. Each **rider** pushes nearby fish away. You will decide which other fish can affect the turn of the gold fish, Fish 17.

Open **Predict** in the lab. For this step, Fish 17 can sense other fish in a circle around it. The distance from its centre to the edge, the **radius**, is 48 units. Fish 23 is 40 units to the right and 40 down. Would you include it? Record your prediction before opening the circle.

In the starter, \`isNeighbour\` takes both fish numbers, the horizontal gap \`dx\`, the vertical gap \`dy\` and the radius of the circle. Here is the call for this pair. Predict whether the result should be true or false.

\`\`\`js
isNeighbour({ self: 17, id: 23, dx: 40, dy: 40, radius: 48 })
\`\`\`

## A circle around one fish

A fish can copy a neighbour's speed or turn away from it. In this game a **neighbour** is another fish inside the circle or on its edge. This only tells us who can contribute. Two fish moving in opposite directions may cancel each other's effect.

Select **Inspect** and **Follow 17**. The camera brings the fish closer. The gaps still use the same units. The water is 960 units wide and 540 high, whether you watch on a phone or a large display.

Measure from centre to centre, using the white dots on Fish 17 and Fish 6 in the drawing. Fish 6 lies exactly 48 units to the right. Each of Fish 23\u2019s two 40-unit gaps is shorter than the 48-unit radius. The sloping line to it has to cover both gaps. The dashed square shows where each gap is at most 48 on its own. A small raised 2 means multiply the number by itself, so 48\xB2 means 48 \xD7 48.

The horizontal and vertical gaps meet in a square corner. A triangle with a corner like this is called a **right triangle**. In a right triangle, the square of the long side equals the sum of the squares of the other two. In the picture, the long side is the orange line from Fish 17 to Fish 23.

![Fish 6 on the right edge of a circle of radius 48. Fish 23 sits 40 right and 40 down, inside the dashed square but beyond the circle.](figures/circle.svg)

Fish 23 has a squared distance of 40 \xD7 40 + 40 \xD7 40 = 3,200. The edge is at 48 \xD7 48 = 2,304. The larger square belongs to the longer line. Fish 23 falls outside. Fish 6 has a squared distance of 2,304, exactly on the edge.

A **state** is one saved picture of the positions and speeds of all the fish. Pause and rewind to the starting picture, state 0. Keep it still while you change the radius to 47. Which number disappears from the list of neighbours? Set the radius back to 48 and check your answer.

## Make the rule yours

In the supplied \`project\` folder, open \`rules.mjs\`. The first function receives one fish and a possible neighbour. Each fish has a unique number called its **ID**. The observer's number is \`self\`. The function \`Math.abs\` gives the size of a gap. For a fish 30 units to the left, \`Math.abs(-30)\` gives 30. Here is the starter\u2019s return line.

\`\`\`js
return id !== self && Math.abs(dx) <= radius && Math.abs(dy) <= radius;
\`\`\`

Keep the check for different IDs. The two separate tests after it draw a square. Replace them with one test of the sum you just used. In JavaScript \`dx * dx\` squares the horizontal gap. Both \u221230 \xD7 \u221230 and 30 \xD7 30 give 900, so you can leave out \`Math.abs\` when squaring. How will you include a fish exactly on the edge?

Save the file. In a terminal in \`project\`, use Node.js 22 or later to run the first check.

\`\`\`sh
node check.mjs 1
\`\`\`

If your answer misses the edge, compare the two equal squares for Fish 6. If you count yourself, look at the first test. The last two examples in the first check use the same position. Open \`check.mjs\` and look for \`self: 3\`. Both gaps are zero. Only the example with a different ID should count as a neighbour.

## Change the observer

Pick Fish 6 by number. A fish that was on the edge of one circle now sits at the centre of another. Return to Fish 17, step forward once and check whether the same IDs remain in range.

Choose **Apply**. First decide how many neighbours fit. Then handle two fish at exactly the same point. Your first answer and each revision stay in the logbook. The next lesson will use the list to explain a change in direction.
`,"lessons/02.md":`# 02 \xB7 Explain a turn

Welcome back to the riders. Fish 17 is moving down when rider A passes below it. You will find out whether this rider changes the direction of the fish on the next step.

A nearby rider pushes fish away. Rider A is below Fish 17 and rider B is too far away to push it. Another fish is already close enough to push Fish 17 up. Could that fish have made the turn on its own?

Choose **Predict**. Down counts as positive and up as negative. Use the numbers below to predict the direction with both riders present.

The starter's \`nextSpeed\` takes one starting speed and a list of changes. The six changes below come from the table in the lab. Check the sign of their total before you add the starting speed.

\`\`\`js
nextSpeed({
  speed: 0.3125,
  changes: [-0.046875, 0, -0.203125, -0.1875, 0, 0]
})
\`\`\`

## Add the signed changes

Choose **Inspect**. Rewind to state 0 and follow Fish 17. On this map, x increases to the right and y increases down the screen. A positive vertical speed moves the fish down. A negative one moves it up. The speed here measures units per step.

Keep **Speed** on. The white arrow with gaps shows the starting speed. The gold arrow points where the fish will move next. The length of each arrow uses the same scale. The fish can keep going right even while its vertical speed changes sign.

Read the right column of the table below the map. The fish starts at +0.3125. It tries to match the average speed of its four neighbours. That takes 0.046875 away. It also makes room for Fish 9, just below it. That takes another 0.203125 away.

The pull toward the centre of the group and the local current both add zero on this axis. Without the riders the new speed would be 0.3125 \u2212 0.046875 \u2212 0.203125 = +0.0625. That is still down.

![The start and the speed without riders lie on the positive side of zero. With rider A the speed is negative.](figures/speed.svg)

Now include the riders. Rider B is out of range. Rider A adds \u22120.1875. The result is +0.0625 \u2212 0.1875 = \u22120.125. The same fish that would have moved down now moves up.

Use **Remove both pushes** and **Restore rider push** to repeat the comparison. Both changes rewind to the same state. Why would comparing different states make it harder to tell what changed?

## Follow a push to its source

At state 0 with the riders back on, find **Ignore one neighbour for this step** below the table. Choose Fish 9. The preview shows a vertical speed of +0.0625. Two rows change. With Fish 9 gone, **Make room** drops from \u22120.203125 to zero. The centre of the remaining group shifts up. **Stay together** changes from zero to \u22120.015625.

\`\`\`text
All neighbours       \u22120.125
Ignore Fish 9        \u22120.125 + 0.203125 \u2212 0.015625 = +0.0625
\`\`\`

Compare Fish 6. Ignoring this fish leaves the vertical speed at \u22120.125. Fish 6 counted as a neighbour right on the edge of the circle. Only Fish 9 was less than 18 units from Fish 17, close enough to crowd it. The preview keeps all other fish and both riders in place.

The game measures the distance from the centre of each board to each fish. When a rider is less than 112 units from a fish, the rider pushes the fish away along the line joining them. The push falls to zero at 112 units. Use the **Rider push** control to change how much both riders affect each fish.

At a push of 0.5, rider A contributes \u22120.09375 on the first step. Add that to the speed without the riders. Does the fish still go up? Check in the live table. The game rounds each change to a multiple of 1/64 before adding. The game can add these small fractions exactly, even when it visits nearby fish in a different order.

## Fix the speed calculation

Open \`project/rules.mjs\`. The function \`nextSpeed\` gets the old speed and an array of changes. Its starter line reads only the first entry.

\`\`\`js
return speed + changes[0];
\`\`\`

Use a loop to add each change once. If the array is empty, keep the old speed. After the sum, cap a result larger than 3 at 3. Cap a result below \u22123 at \u22123. The game does this on each axis. At a shore it can also reverse the direction to keep fish inside the water. The starter asks only for the speed before a shore crossing.

Save your edit and run this command from \`project\` with Node.js 22 or later.

\`\`\`sh
node check.mjs 2
\`\`\`

On a miss, mark the old speed on a line. Move once per signed change and check when your code applies the limit. Choose **Apply** to try a new step with pushes that pull in opposite directions. The order of two riders should never decide the result.
`,"lessons/03.md":`# 03 \xB7 Search fewer fish

Welcome to a larger school. Every fish still needs its neighbours before it turns. You will make the search smaller and check that the same fish still qualify.

Imagine a sheet of square cells over the water. Each cell is 24 units wide. The circle around a fish reaches 48 units. Can you check just its own cell and the ones that touch it? Make a prediction before showing the cells.

In the starter, \`reach\` counts how many cells to search beyond the fish\u2019s own cell on each side. Use this case to draw the columns you would visit to the left and right.

\`\`\`js
reach({ radius: 48, cell: 24 })
\`\`\`

## Search past the edge

A **grid** divides the map into rows and columns of cells. At the start of each step, place every fish in one cell. A fish found in a cell you visit is a **candidate**. You still have to check its distance before treating it as a neighbour.

Columns start at 0. With cells 24 units wide, column 0 covers x from 0 up to 24. The point at 24 starts column 1. A fish at x = 23 is in column 0. A fish at x = 49 is in column 2. If the two fish have the same y coordinate, the gap is 26 units. A search that looks only one column away will miss the second fish.

![Two fish 26 units apart occupy columns two cells apart. A dashed circle sits inside a five by five search square.](figures/cells.svg)

The diagram moves the pair away from the shore. In column 0 you skip both columns to the left. The water ends there. The **reach** is the number of cells to visit beyond the starting cell on each side. Two cell widths cover 48 units. At most two columns on the left and two on the right can contain a neighbour. Including the middle makes five. The same count applies to rows.

Select **Inspect**. Set **Cell width** to 24. Keep the radius at 48 and follow Fish 17. The gold square shows where the search runs. Its corners lie outside the dashed circle. The fish in those corners cost a test but cannot affect this turn.

Try a width of 48. What happens to the number of candidates? What happens to the number in range? Rewind after any change so the same state is under both searches.

With 168 fish in open water at state 0, Fish 17 checks 8 candidates in 25 small cells and 17 in nine large ones. Five widths of 24 span 120 units. Three widths of 48 span 144. The wider square includes more water. Both searches keep just Fish 6, 9, 14 and 20.

## Decide what to round

Finding a cell and finding the reach use different rules. To place a fish, divide its coordinate by the width and round down. For example, 49 divided by 24 is a little over 2. That puts it in column 2.

To cover a radius, a fraction of a cell still needs a visit. Suppose the radius is 50 and the width is 20. Two cells cover only 40. You need a third. When the radius is exactly 40, two cells suffice.

In \`project/rules.mjs\` find the return line in \`reach\`.

\`\`\`js
return Math.floor(radius / cell);
\`\`\`

The starter rounds down. Which of the last two examples would fail? In JavaScript \`Math.ceil\` rounds a fraction up to the next integer. Choose the right operation, save and run this check from \`project\` with Node.js 22 or later.

\`\`\`sh
node check.mjs 3
\`\`\`

If your search still loses a fish, draw the observer just inside a cell edge. Now draw the radius across the line. Does your reach include the last cell the circle touches?

## Keep the same step

All fish read from the same starting positions and speeds. The program writes their new positions into a separate set. Moving a fish in the old grid while another one still needs to read it would mix two times in one search.

Choose **Apply** to size a search square and reason about its edges. In lesson 4 choose **Time both searches** to compare checking the whole school with checking only fish in nearby cells. A shorter candidate list alone does not tell you how long the next frame will take.
`,"lessons/04.md":`# 04 \xB7 Measure the cost

Welcome to the race with thousands of fish. A slow search can leave a player waiting for the next picture. Each fish looks for nearby fish. You will compare a search through the whole school with a search in nearby squares and measure the time between pictures.

Imagine doubling a school from 1,024 to 2,048 fish. Each fish checks every other fish. How much work does that add? Record a prediction before timing the two searches.

The function you will fix takes the school size and returns the total number of checks for the whole-school search. Work out the two return values before comparing them.

\`\`\`js
pairTests({ count: 1024 })
pairTests({ count: 2048 })
\`\`\`

## Price a full search

Start with three fish, A, B and C. A checks B and C. B checks A and C. C checks A and B. That makes six tests, even though there are only three pairs.

We count a **directed test** once for each observer. A looking at B costs a test. B looking at A also costs one. A fish skips its own ID. If there are N fish, one observer runs N \u2212 1 tests. All N together run N \xD7 (N \u2212 1).

For a school of 168, that is 168 \xD7 167 = 28,056 tests in one step. A grid can skip whole groups that are too far away. In our starting state the same 168 fish need just 2,272 tests with 48-unit cells.

When a directed test finds a neighbour in range, we count one **directed visit**. If A and B are close enough to sense each other, they add two visits.

![The full search checks 28,056 candidates and the grid checks 2,272. Both accept 934 directed visits.](figures/prices.svg)

The bars compare numbers of tests. Both searches count 934 visits to neighbours in range. Equal totals could still hide a swapped neighbour. The lab compares every position and speed after every tested step. This timing test does not compare the lists of IDs. Two different lists could give identical motion if the extra pushes cancel.

## Test the drawing loop

Choose **Inspect**. Set the school size to 2,048. A full step now runs 2,048 \xD7 2,047 = 4,192,256 tests. Choose **Time both searches** while the tab is visible.

A **frame** is one picture of the school. The browser calls the drawing code when it has a chance to make a new picture. We measure the gap between calls in milliseconds. There are 1,000 milliseconds in a second. At 30 frames per second, a frame gets 1,000 \xF7 30, about 33.33 milliseconds. That allowance is the **budget**.

The test starts at state 0 twice, first with a full search and then with the grid. Each measured gap includes one step and a draw. One input gives the positions of both riders for one step. Both methods use the first 15 inputs of the same race, or the entire race if it is shorter. Outside the timing test, pressing **Play** lets the race take several steps between pictures to catch up.

Check **Worst ms**. Did every gap fit? Open **All frame gaps** and find the largest value. The **median** is the middle gap after sorting. With an even number of gaps, the display averages the two middle values. A short median can hide a long wait.

The browser also has other work. Imagine a display ready for a new picture every 16 milliseconds. If the grid finishes in 5 milliseconds and the full search in 10, both may still wait for the same screen update at 16. Keep the tab visible, repeat the test and report the school size with your result. The test only covers those first steps. In lesson 6, switch to **Narrow channel** to try a crowded start. Another device can give different times.

## Repair the count

Open \`project/rules.mjs\`. This starter line in \`pairTests\` includes the observer in its own search.

\`\`\`js
return count * count;
\`\`\`

Keep the number of observers. Change how many other fish each observer tests. Count every test, even when the other fish is too far away. What should a single fish cost? Save the edit and use Node.js 22 or later in \`project\`.

\`\`\`sh
node check.mjs 4
\`\`\`

If your answer is half the expected count, go back to the three named fish. Mark one arrow for each direction. Choose **Apply** to turn a fixed number of tests into a limit on school size. In the next lesson, two players can run the same search on time and still see different fish.
`,"lessons/05.md":`# 05 \xB7 Repair a replay

Welcome to the same race on two screens. One player missed a rider update. You will find the first changed fish and bring the second school back into agreement.

The school starts at state 0. One input gives the two rider positions for a step. Input 0 moves the school from state 0 to state 1. The second player misses input 17. If the lost push changes a speed, which state will show the first difference? Record your prediction.

The repair starts from a saved picture. List the inputs you would need to get from picture 15 to picture 18. The starter calls this list \`replayInputs\`.

\`\`\`js
replayInputs({ start: 15, target: 18 })
\`\`\`

## Return to a trusted state

Input 0 acts on state 0 to make state 1. Input 1 acts on state 1 to make state 2. The number on the input tells you where the step starts.

Choose **Inspect** and use the starter race. Set the missing input to 17. Choose **Drop input**. Both schools read the same positions until this one step. Then the second school goes one step without either rider's push. The following inputs arrive normally.

![States 15, 16 and 17 agree. Input 17 makes two different versions of state 18. The first changed fish is Fish 3.](figures/split.svg)

Choose **First difference**. Both schools had state 17. Input 17 made two versions of state 18. The lab checks fish in ID order. For each fish it compares x, y, horizontal speed and vertical speed. Fish 3 is the first mismatch in this order. Its x position is 648.0625 in the full run and 647.921875 in the second.

The gap can be smaller than a pixel. A **pixel** is a single dot on your display. Zooming in may help, but agreement comes from comparing the numbers. Move the slider to state 48. Gold circles show where changed fish sit in the second school. Can you tell which other fish have now felt the effects of that one step?

## Recover the missing step

The program keeps a **checkpoint** every 15 steps. It is a copy of the fish positions and speeds at that state. The game also keeps the starting settings and the list of rider positions.

State 30 comes after the loss, so its copy on the second screen can already be wrong. State 15 is early enough to trust. Choose **Reconnect** at state 48. The second player starts at state 15 and takes inputs 15 through 47 from the complete list. This makes 33 steps. Input 48 would go too far.

The lab compares all four numbers for each of 168 fish. That makes 672 values. If all match, the second player can keep using the same rules and the same rider inputs. A missing input can also leave the school unchanged. For example, both riders might be out of reach of every fish. The lab reports that case separately.

## Correct the loop

Find \`replayInputs\` in \`project/rules.mjs\`. It builds the input list for a repair. The starter uses this loop.

\`\`\`js
for (let i = start; i <= target; i++) used.push(i);
\`\`\`

Try the loop on paper with start 15 and target 18. Which extra input does it add? Change the stopping test so the target is the state you reach. If the two numbers match, the list should be empty.

Save and run this command from \`project\` with Node.js 22 or later.

\`\`\`sh
node check.mjs 5
\`\`\`

On a miss, write one state on either side of the last input. Check which side carries your target. Then choose **Apply** to pick a safe checkpoint from several saves.

The two screens are local copies of a game. This exercise supplies the correct input list when you reconnect. It does not try to deliver messages over a real network.
`,"lessons/06.md":`# 06 \xB7 Test a busy channel

Welcome to the last stretch of the race. The riders have reached a narrow channel full of fish. You will decide whether the grid keeps the school correct and on time under a different load.

The grid divides the water into square cells. Each fish looks in its own cell and nearby cells. Every other fish it finds there is a candidate for a distance check. Compare the result with a search of the entire school to see whether the same fish turn the same way.

The channel holds the same 168 fish in fewer cells. Will the grid check more candidates or fewer across the whole school? Make your prediction before you compare the layouts.

The starter calls its count of late frames \`missed\`. Keep this case at hand when you check the time limit below. Each gap and the budget use milliseconds.

\`\`\`js
missed({ gaps: [17, 25, 26, 32], budget: 25 })
\`\`\`

## Count late frames

Choose **Inspect**. Set **Route** to **Open water**, the school to 168 fish and the cell width to 48. Rewind to state 0. Read the grid count. Now change just **Route** to **Narrow channel**. The diagram shows both schools at the same scale. The white square surrounds the nine cells searched by Fish 17. At state 0 it checks 17 other fish in open water and 69 in the channel. The large totals add the checks of all 168 observers.

![The same 168 positions spread through open water and packed into a narrow channel. The grid runs 2,272 checks in open water and 9,474 in the channel.](figures/density.svg)

Each full search still takes 28,056 tests. The grid visits the same number of cells around a fish away from the edge. But in the channel each cell can hold more fish. The grid has to run more distance tests even with the same reach.

Choose **Time both searches**. First check whether every fish agreed across the two runs. Then read the frame gaps. A grid that drops a neighbour could finish early for the wrong reason.

Try a short timing example before judging your own machine. Suppose four gaps are 17, 25, 26 and 32 milliseconds. A budget of 25 lets the first two through. The last two finish late. The average is 25. That average hides two late frames.

Open \`project/rules.mjs\` and find \`missed\`. Its starter line counts an exact fit as a miss.

\`\`\`js
return gaps.filter(gap => gap >= budget).length;
\`\`\`

The filter keeps the gaps that pass its test. The length counts how many it kept. Change the comparison, save and use Node.js 22 or later from \`project\`.

\`\`\`sh
node check.mjs 6
\`\`\`

Try the four gaps again. If you count three, look at the one that equals 25. Then run \`node check.mjs\` with no number to test all six rules together.

## Bring in another race

A **rider trace** lists the two positions at each step. Choose **Import race** and open the supplied \`project/race.json\` or a trace from Replay Booth. A trace has 30 inputs per second. The first two numbers in each row place rider A. The next two place rider B.

Each pair describes a location as a share of the width and height. The point (0, 0) is the top left. A point at (0.25, 0.5) lands 240 units from the left and 270 from the top. Which corner does (1, 1) choose? Check by counting one full width and one full height.

Pick one fish and stop when a rider passes close. In **Inspect**, find **Selected fish**. Write down the state number, the fish ID, its position and its speed in each direction. The first number in each pair is horizontal, the second vertical. Use the full numbers because two dots less than a pixel apart can look identical. Choose **Save coast**. This copy keeps the settings, the state number where you stopped and the rider trace. **Export rider trace** keeps only the two paths. Step forward, then use **Import race** on your saved coast. Did the state number and fish ID return to the ones you wrote down? Compare all four numbers under **Selected fish**. One matching fish still leaves the rest of the school to check.

## Decide what you would ship

Try the channel at 2,048 fish. Choose **Time both searches** again. Read **Over 33\u2153 ms** and write down both counts. Which search had more late frames, or did the counts tie? For each search that missed a deadline, keep its **Worst ms** value as an example. Read the sentence below the timing table. Did every position and speed match in all the tested states, or did it name the first fish and step that differed? This compares the full search with the grid after each of the first 15 rider inputs, or fewer for a shorter race. How far into the race can you claim that the results agree?

Choose **Apply**. Judge two searches that each meet only part of a player's needs. If neither one fits, say which evidence you would need after changing the search. A single fast run on one computer cannot promise the same result to another player.
`,"project/check.mjs":`// No packages are needed. Edits belong in rules.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { randomUUID } from 'node:crypto';

export const checks = [
  {
    name: 'isNeighbour',
    section: '01 \xB7 A circle around one fish',
    reason: 'Keep another ID only when the squared distance is at most the squared radius.',
    samples: [
      [{ self: 17, id: 23, dx: 40, dy: 40, radius: 48 }, false],
      [{ self: 6, id: 1, dx: -30, dy: 40, radius: 50 }, true],
      [{ self: 3, id: 3, dx: 0, dy: 0, radius: 9 }, false],
      [{ self: 3, id: 4, dx: 0, dy: 0, radius: 9 }, true],
    ],
  },
  {
    name: 'nextSpeed',
    section: '02 \xB7 Add the signed changes',
    reason: 'Add every change to the old speed, then apply the limits of \u22123 and 3.',
    samples: [
      [{ speed: 0.3125, changes: [-0.046875, 0, -0.203125, -0.1875, 0, 0] }, -0.125],
      [{ speed: 2.5, changes: [1, 1, -0.75] }, 3],
      [{ speed: -2.75, changes: [-0.625] }, -3],
      [{ speed: 2, changes: [2, -2] }, 2],
      [{ speed: -1.25, changes: [] }, -1.25],
    ],
  },
  {
    name: 'reach',
    section: '03 \xB7 Search past the edge',
    reason: 'Round up a partial cell. Do not add another cell for an exact multiple.',
    samples: [
      [{ radius: 49, cell: 24 }, 3],
      [{ radius: 48, cell: 24 }, 2],
      [{ radius: 12, cell: 48 }, 1],
    ],
  },
  {
    name: 'pairTests',
    section: '04 \xB7 Price a full search',
    reason: 'A fish checks every ID except its own. Reverse visits count separately.',
    samples: [
      [{ count: 2048 }, 4192256],
      [{ count: 1 }, 0],
      [{ count: 17 }, 272],
    ],
  },
  {
    name: 'replayInputs',
    section: '05 \xB7 Return to a trusted state',
    reason: 'Input k makes state k + 1. Stop before consuming the input at the target.',
    samples: [
      [{ start: 15, target: 18 }, [15, 16, 17]],
      [{ start: 9, target: 9 }, []],
      [{ start: 0, target: 2 }, [0, 1]],
      [{ start: 12, target: 30 }, Array.from({ length: 18 }, (_, i) => i + 12)],
    ],
  },
  {
    name: 'missed',
    section: '06 \xB7 Count late frames',
    reason: 'A gap equal to the time allowed still fits. Count each larger gap once.',
    samples: [
      [{ gaps: [17, 20, 20, 31], budget: 20 }, 1],
      [{ gaps: [21, 24, 18], budget: 20 }, 2],
      [{ gaps: [34, 33, 33.5], budget: 1000 / 30 }, 2],
      [{ gaps: [], budget: 16 }, 0],
    ],
  },
];

function show(value) {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return 'a value that could not be printed';
  }
}

export function capturedCases(data) {
  if (
    data?.format !== 'ftl-coast-step-v1' ||
    !Array.isArray(data.cases) ||
    data.cases.length !== checks.length
  ) {
    throw new Error('Use Capture this step in the lab and choose the exported coast-step.json file.');
  }
  return checks.map((rule, i) => {
    const samples = data.cases[i];
    if (!Array.isArray(samples) || samples.length < 1 || samples.length > 3)
      throw new Error('Invalid captured cases.');
    for (const row of samples) {
      if (!Array.isArray(row) || row.length !== 2 || !row[0] || typeof row[0] !== 'object')
        throw new Error('Invalid step data.');
      const input = row[0];
      if (
        rule.name === 'replayInputs' &&
        (!Number.isInteger(input.start) ||
          !Number.isInteger(input.target) ||
          input.start < 0 ||
          input.start > input.target ||
          input.target > 3600)
      )
        throw new Error('Invalid step range.');
    }
    return { ...rule, samples };
  });
}

export function inspect(program, unit = 0, cases = checks) {
  const subset = unit ? [cases[unit - 1]] : cases;
  return subset.map((rule) => {
    const { name, section, reason, samples } = rule;
    for (const [input, expected] of samples) {
      let actual;
      try {
        actual = program[name](structuredClone(input));
      } catch (error) {
        return { section, name, input, expected, error: String(error), reason, pass: false };
      }
      if (!isDeepStrictEqual(actual, expected)) {
        return { section, name, input, expected, actual: show(actual), reason, pass: false };
      }
    }
    return { section, name, pass: true, passed: samples.length };
  });
}

async function main() {
  const args = process.argv.slice(2);
  const help = args.includes('--assisted');
  const units = args.filter((value) => /^[1-6]$/.test(value));
  const files = args.filter((value) => value.endsWith('.json'));
  if (
    units.length > 1 ||
    files.length > 1 ||
    args.length !== units.length + files.length + Number(help)
  ) {
    throw new Error(
      'Use node check.mjs with an optional lesson number, coast-step.json and --assisted.',
    );
  }
  const unit = Number(units[0] ?? 0);
  let cases = checks;
  if (files.length) {
    const data = JSON.parse(readFileSync(files[0], 'utf8'));
    cases = capturedCases(data);
    console.log(
      'State ' + data.step + ' \xB7 Fish ' + data.fish + ' \xB7 ' + data.count + ' fish \xB7 ' + data.timing,
    );
  }
  const file = new URL('./rules.mjs', import.meta.url);
  const source = readFileSync(file, 'utf8');
  const history = new URL('./.attempts/', import.meta.url);
  const record = {
    at: new Date().toISOString(),
    unit,
    assisted: help,
    source,
    requirements: unit ? [cases[unit - 1]] : cases,
  };
  try {
    record.results = inspect(await import(file.href), unit, cases);
  } catch (error) {
    record.error = String(error);
  }
  try {
    mkdirSync(history, { recursive: true });
    const key = Date.now() + '-' + randomUUID() + '.json';
    writeFileSync(new URL(key, history), JSON.stringify(record, null, 2), { flag: 'wx' });
  } catch (error) {
    throw new Error(
      'This run could not be saved. Move both files to a writable folder. ' + error.message,
    );
  }
  if (record.error) throw new Error('Check rules.mjs. ' + record.error);
  console.log('Saved this revision in .attempts/. Earlier runs are unchanged.');
  for (const r of record.results) {
    console.log((r.pass ? 'PASS  ' : 'FIX   ') + r.name + '   ' + r.section);
    if (r.pass) continue;
    process.exitCode = 1;
    console.log('  Input    ' + show(r.input));
    console.log('  Returned ' + (r.error ?? r.actual));
    console.log('  Expected ' + show(r.expected));
    console.log('  ' + r.reason);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
`,"project/race.json":`{"format":"ftl-riders-v1","hz":30,"frames":[[0.4218,0.57864,0.71803,0.30878],[0.42881,0.56864,0.71498,0.31808],[0.43586,0.55851,0.71185,0.32769],[0.44293,0.54828,0.70866,0.33761],[0.45002,0.53796,0.7054,0.34782],[0.45714,0.52758,0.70208,0.35829],[0.46428,0.51715,0.6987,0.36901],[0.47143,0.5067,0.69526,0.37996],[0.47859,0.49622,0.69175,0.39112],[0.48577,0.48576,0.68819,0.40247],[0.49295,0.47532,0.68458,0.41399],[0.50013,0.46492,0.68091,0.42566],[0.50731,0.45459,0.67718,0.43746],[0.51449,0.44433,0.67341,0.44938],[0.52167,0.43418,0.66958,0.46138],[0.52883,0.42414,0.66571,0.47345],[0.53598,0.41423,0.66179,0.48557],[0.54312,0.40447,0.65782,0.49771],[0.55024,0.39488,0.65382,0.50985],[0.55733,0.38547,0.64977,0.52198],[0.5644,0.37627,0.64568,0.53407],[0.57144,0.36728,0.64155,0.5461],[0.57845,0.35852,0.63739,0.55805],[0.58543,0.35002,0.6332,0.5699],[0.59237,0.34177,0.62897,0.58162],[0.59926,0.33381,0.62471,0.5932],[0.60612,0.32613,0.62043,0.60462],[0.61293,0.31876,0.61611,0.61586],[0.61968,0.31171,0.61178,0.62689],[0.62639,0.30499,0.60742,0.6377],[0.63304,0.29861,0.60303,0.64826],[0.63963,0.29258,0.59864,0.65857],[0.64616,0.28692,0.59422,0.6686],[0.65263,0.28163,0.58979,0.67833],[0.65903,0.27673,0.58534,0.68775],[0.66536,0.27221,0.58089,0.69684],[0.67161,0.2681,0.57642,0.70559],[0.6778,0.26439,0.57195,0.71397],[0.6839,0.2611,0.56747,0.72198],[0.68992,0.25822,0.56299,0.7296],[0.69586,0.25577,0.55851,0.73682],[0.70172,0.25375,0.55403,0.74362],[0.70748,0.25216,0.54955,0.74999],[0.71316,0.251,0.54508,0.75593],[0.71874,0.25028,0.54061,0.76142],[0.72422,0.25,0.53615,0.76644],[0.72961,0.25016,0.5317,0.771],[0.7349,0.25076,0.52727,0.77509],[0.74008,0.25179,0.52284,0.77869],[0.74516,0.25326,0.51844,0.78181],[0.75013,0.25516,0.51405,0.78442],[0.75499,0.2575,0.50968,0.78655],[0.75974,0.26025,0.50534,0.78816],[0.76437,0.26343,0.50102,0.78927],[0.76889,0.26702,0.49672,0.78988],[0.77329,0.27102,0.49246,0.78998],[0.77757,0.27543,0.48822,0.78956],[0.78173,0.28022,0.48401,0.78864],[0.78576,0.28541,0.47984,0.78721],[0.78967,0.29097,0.4757,0.78528],[0.79346,0.29689,0.4716,0.78285],[0.79711,0.30317,0.46754,0.77992],[0.80064,0.3098,0.46352,0.77651],[0.80403,0.31676,0.45954,0.7726],[0.80729,0.32404,0.4556,0.76822],[0.81041,0.33164,0.45171,0.76337],[0.8134,0.33952,0.44787,0.75805],[0.81625,0.34769,0.44408,0.75229],[0.81896,0.35613,0.44034,0.74608],[0.82153,0.36481,0.43665,0.73943],[0.82396,0.37374,0.43301,0.73237],[0.82625,0.38288,0.42943,0.7249],[0.8284,0.39224,0.42591,0.71704],[0.8304,0.40178,0.42245,0.70879],[0.83226,0.41149,0.41904,0.70018],[0.83397,0.42136,0.4157,0.69122],[0.83553,0.43136,0.41242,0.68192],[0.83695,0.44149,0.40921,0.67231],[0.83822,0.45172,0.40606,0.66239],[0.83934,0.46204,0.40298,0.65218],[0.84031,0.47242,0.39997,0.64171],[0.84113,0.48285,0.39703,0.63099],[0.84181,0.4933,0.39416,0.62004],[0.84233,0.50378,0.39137,0.60888],[0.8427,0.51424,0.38865,0.59753],[0.84293,0.52468,0.386,0.58601],[0.843,0.53508,0.38343,0.57434],[0.84292,0.54541,0.38093,0.56254],[0.84269,0.55567,0.37852,0.55062],[0.84231,0.56582,0.37618,0.53862],[0.84179,0.57586,0.37393,0.52655],[0.84111,0.58577,0.37176,0.51443],[0.84028,0.59553,0.36967,0.50229],[0.8393,0.60512,0.36766,0.49015],[0.83817,0.61453,0.36574,0.47802],[0.8369,0.62373,0.3639,0.46593],[0.83548,0.63272,0.36215,0.4539],[0.83391,0.64148,0.36048,0.44195],[0.83219,0.64998,0.35891,0.4301],[0.83033,0.65823,0.35742,0.41838],[0.82832,0.66619,0.35602,0.4068],[0.82617,0.67387,0.35471,0.39538],[0.82388,0.68124,0.35349,0.38414],[0.82144,0.68829,0.35236,0.37311],[0.81886,0.69501,0.35132,0.3623],[0.81615,0.70139,0.35037,0.35174],[0.81329,0.70742,0.34952,0.34143],[0.8103,0.71308,0.34875,0.3314],[0.80717,0.71837,0.34808,0.32167],[0.80391,0.72327,0.34751,0.31225],[0.80051,0.72779,0.34702,0.30316],[0.79698,0.7319,0.34663,0.29441],[0.79332,0.73561,0.34633,0.28603],[0.78953,0.7389,0.34613,0.27802],[0.78562,0.74178,0.34602,0.2704],[0.78158,0.74423,0.34601,0.26318],[0.77742,0.74625,0.34608,0.25638],[0.77313,0.74784,0.34626,0.25001],[0.76873,0.749,0.34652,0.24407],[0.7642,0.74972,0.34688,0.23858],[0.75956,0.75,0.34733,0.23356],[0.75481,0.74984,0.34788,0.229],[0.74995,0.74924,0.34852,0.22491],[0.74497,0.74821,0.34925,0.22131],[0.73989,0.74674,0.35007,0.21819],[0.7347,0.74484,0.35099,0.21558],[0.72941,0.7425,0.352,0.21345],[0.72402,0.73975,0.3531,0.21184],[0.71854,0.73657,0.35429,0.21073],[0.71295,0.73298,0.35557,0.21012],[0.70727,0.72898,0.35694,0.21002],[0.7015,0.72457,0.3584,0.21044],[0.69565,0.71978,0.35995,0.21136],[0.6897,0.71459,0.36158,0.21279],[0.68368,0.70903,0.3633,0.21472],[0.67757,0.70311,0.36511,0.21715],[0.67139,0.69683,0.36701,0.22008],[0.66513,0.6902,0.36898,0.22349],[0.65879,0.68324,0.37105,0.2274],[0.65239,0.67596,0.37319,0.23178],[0.64592,0.66836,0.37542,0.23663],[0.63939,0.66048,0.37773,0.24195],[0.6328,0.65231,0.38012,0.24771],[0.62614,0.64387,0.38258,0.25392],[0.61944,0.63519,0.38513,0.26057],[0.61268,0.62626,0.38775,0.26763],[0.60587,0.61712,0.39045,0.2751],[0.59901,0.60776,0.39322,0.28296],[0.59211,0.59822,0.39606,0.29121],[0.58517,0.58851,0.39898,0.29982],[0.5782,0.57864,0.40197,0.30878],[0.57119,0.56864,0.40502,0.31808],[0.56414,0.55851,0.40815,0.32769],[0.55707,0.54828,0.41134,0.33761],[0.54998,0.53796,0.4146,0.34782],[0.54286,0.52758,0.41792,0.35829],[0.53572,0.51715,0.4213,0.36901],[0.52857,0.5067,0.42474,0.37996],[0.52141,0.49622,0.42825,0.39112],[0.51423,0.48576,0.43181,0.40247],[0.50705,0.47532,0.43542,0.41399],[0.49987,0.46492,0.43909,0.42566],[0.49269,0.45459,0.44282,0.43746],[0.48551,0.44433,0.44659,0.44938],[0.47833,0.43418,0.45042,0.46138],[0.47117,0.42414,0.45429,0.47345],[0.46402,0.41423,0.45821,0.48557],[0.45688,0.40447,0.46218,0.49771],[0.44976,0.39488,0.46618,0.50985],[0.44267,0.38547,0.47023,0.52198],[0.4356,0.37627,0.47432,0.53407],[0.42856,0.36728,0.47845,0.5461],[0.42155,0.35852,0.48261,0.55805],[0.41457,0.35002,0.4868,0.5699],[0.40763,0.34177,0.49103,0.58162],[0.40074,0.33381,0.49529,0.5932],[0.39388,0.32613,0.49957,0.60462],[0.38707,0.31876,0.50389,0.61586],[0.38032,0.31171,0.50822,0.62689],[0.37361,0.30499,0.51258,0.6377],[0.36696,0.29861,0.51697,0.64826],[0.36037,0.29258,0.52136,0.65857],[0.35384,0.28692,0.52578,0.6686],[0.34737,0.28163,0.53021,0.67833],[0.34097,0.27673,0.53466,0.68775],[0.33464,0.27221,0.53911,0.69684],[0.32839,0.2681,0.54358,0.70559],[0.3222,0.26439,0.54805,0.71397],[0.3161,0.2611,0.55253,0.72198],[0.31008,0.25822,0.55701,0.7296],[0.30414,0.25577,0.56149,0.73682],[0.29828,0.25375,0.56597,0.74362],[0.29252,0.25216,0.57045,0.74999],[0.28684,0.251,0.57492,0.75593],[0.28126,0.25028,0.57939,0.76142],[0.27578,0.25,0.58385,0.76644],[0.27039,0.25016,0.5883,0.771],[0.2651,0.25076,0.59273,0.77509],[0.25992,0.25179,0.59716,0.77869],[0.25484,0.25326,0.60156,0.78181],[0.24987,0.25516,0.60595,0.78442],[0.24501,0.2575,0.61032,0.78655],[0.24026,0.26025,0.61466,0.78816],[0.23563,0.26343,0.61898,0.78927],[0.23111,0.26702,0.62328,0.78988],[0.22671,0.27102,0.62754,0.78998],[0.22243,0.27543,0.63178,0.78956],[0.21827,0.28022,0.63599,0.78864],[0.21424,0.28541,0.64016,0.78721],[0.21033,0.29097,0.6443,0.78528],[0.20654,0.29689,0.6484,0.78285],[0.20289,0.30317,0.65246,0.77992],[0.19936,0.3098,0.65648,0.77651],[0.19597,0.31676,0.66046,0.7726],[0.19271,0.32404,0.6644,0.76822],[0.18959,0.33164,0.66829,0.76337],[0.1866,0.33952,0.67213,0.75805],[0.18375,0.34769,0.67592,0.75229],[0.18104,0.35613,0.67966,0.74608],[0.17847,0.36481,0.68335,0.73943],[0.17604,0.37374,0.68699,0.73237],[0.17375,0.38288,0.69057,0.7249],[0.1716,0.39224,0.69409,0.71704],[0.1696,0.40178,0.69755,0.70879],[0.16774,0.41149,0.70096,0.70018],[0.16603,0.42136,0.7043,0.69122],[0.16447,0.43136,0.70758,0.68192],[0.16305,0.44149,0.71079,0.67231],[0.16178,0.45172,0.71394,0.66239],[0.16066,0.46204,0.71702,0.65218],[0.15969,0.47242,0.72003,0.64171],[0.15887,0.48285,0.72297,0.63099],[0.15819,0.4933,0.72584,0.62004],[0.15767,0.50378,0.72863,0.60888],[0.1573,0.51424,0.73135,0.59753],[0.15707,0.52468,0.734,0.58601],[0.157,0.53508,0.73657,0.57434],[0.15708,0.54541,0.73907,0.56254],[0.15731,0.55567,0.74148,0.55062],[0.15769,0.56582,0.74382,0.53862],[0.15821,0.57586,0.74607,0.52655],[0.15889,0.58577,0.74824,0.51443],[0.15972,0.59553,0.75033,0.50229],[0.1607,0.60512,0.75234,0.49015],[0.16183,0.61453,0.75426,0.47802],[0.1631,0.62373,0.7561,0.46593],[0.16452,0.63272,0.75785,0.4539],[0.16609,0.64148,0.75952,0.44195],[0.16781,0.64998,0.76109,0.4301],[0.16967,0.65823,0.76258,0.41838],[0.17168,0.66619,0.76398,0.4068],[0.17383,0.67387,0.76529,0.39538],[0.17612,0.68124,0.76651,0.38414],[0.17856,0.68829,0.76764,0.37311],[0.18114,0.69501,0.76868,0.3623],[0.18385,0.70139,0.76963,0.35174],[0.18671,0.70742,0.77048,0.34143],[0.1897,0.71308,0.77125,0.3314],[0.19283,0.71837,0.77192,0.32167],[0.19609,0.72327,0.77249,0.31225],[0.19949,0.72779,0.77298,0.30316],[0.20302,0.7319,0.77337,0.29441],[0.20668,0.73561,0.77367,0.28603],[0.21047,0.7389,0.77387,0.27802],[0.21438,0.74178,0.77398,0.2704],[0.21842,0.74423,0.77399,0.26318],[0.22258,0.74625,0.77392,0.25638],[0.22687,0.74784,0.77374,0.25001],[0.23127,0.749,0.77348,0.24407],[0.2358,0.74972,0.77312,0.23858],[0.24044,0.75,0.77267,0.23356],[0.24519,0.74984,0.77212,0.229],[0.25005,0.74924,0.77148,0.22491],[0.25503,0.74821,0.77075,0.22131],[0.26011,0.74674,0.76993,0.21819],[0.2653,0.74484,0.76901,0.21558],[0.27059,0.7425,0.768,0.21345],[0.27598,0.73975,0.7669,0.21184],[0.28146,0.73657,0.76571,0.21073],[0.28705,0.73298,0.76443,0.21012],[0.29273,0.72898,0.76306,0.21002],[0.2985,0.72457,0.7616,0.21044],[0.30435,0.71978,0.76005,0.21136],[0.3103,0.71459,0.75842,0.21279],[0.31632,0.70903,0.7567,0.21472],[0.32243,0.70311,0.75489,0.21715],[0.32861,0.69683,0.75299,0.22008],[0.33487,0.6902,0.75102,0.22349],[0.34121,0.68324,0.74895,0.2274],[0.34761,0.67596,0.74681,0.23178],[0.35408,0.66836,0.74458,0.23663],[0.36061,0.66048,0.74227,0.24195],[0.3672,0.65231,0.73988,0.24771],[0.37386,0.64387,0.73742,0.25392],[0.38056,0.63519,0.73487,0.26057],[0.38732,0.62626,0.73225,0.26763],[0.39413,0.61712,0.72955,0.2751],[0.40099,0.60776,0.72678,0.28296],[0.40789,0.59822,0.72394,0.29121],[0.41483,0.58851,0.72102,0.29982]]}
`,"project/rules.mjs":`// Edit these six deliberately incomplete rules. Save this file beside check.mjs.
// In a terminal run node check.mjs 1 for the first set of examples.
// Edit only this file so the same checker can test each revision.

export function isNeighbour({ self, id, dx, dy, radius }) {
  // 1. Exclude self and keep the edge of a circle.
  return id !== self && Math.abs(dx) <= radius && Math.abs(dy) <= radius;
}

export function nextSpeed({ speed, changes }) {
  // 2. Combine all signed changes. Each axis has a limit of 3 either way.
  return speed + changes[0];
}

export function reach({ radius, cell }) {
  // 3. How many cells must the search reach on each side?
  return Math.floor(radius / cell);
}

export function pairTests({ count }) {
  // 4. Each fish checks every other fish once.
  return count * count;
}

export function replayInputs({ start, target }) {
  // 5. Return an array of input indices in order, starting at the saved state.
  const used = [];
  for (let i = start; i <= target; i++) used.push(i);
  return used;
}

export function missed({ gaps, budget }) {
  // 6. Count the frame gaps longer than the budget, in milliseconds.
  return gaps.filter(gap => gap >= budget).length;
}
`},Y=new URL("./lab/app.mjs",document.baseURI).href,De=new Map(Object.entries(ds).map(([e,t])=>[new URL(e,document.baseURI).href,t])),ct=location.protocol==="file:"||document.documentElement.hasAttribute("data-bundled-readings");ct&&document.addEventListener("click",e=>{let t=e.target.closest?.("a[download][href]");if(!t||e.defaultPrevented||!De.has(t.href))return;e.preventDefault();let s=document.createElement("a");s.download=t.download||t.pathname.split("/").at(-1);let n=URL.createObjectURL(new Blob([De.get(t.href)],{type:"application/octet-stream"}));s.href=n,document.body.append(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e4)});async function z(e,t){if(!ct)return globalThis.fetch(e,t);let s=new URL(e,document.baseURI).href;if(t?.method&&t.method!=="GET")throw Error("Open the Studio player to connect a terminal.");return De.has(s)?new Response(De.get(s)):new Response("Missing reading",{status:404})}var oe=[{title:"Follow one fish",headline:"Can Fish 23 change this turn?",lead:"Two riders are about to split a school. Fish 17 takes cues from other fish in a circle with a radius of 48 units.",tool:"Range",section:"A circle around one fish",fn:"isNeighbour",task:"Use the circle to decide which fish can steer the fish you select.",try:"Start at state 0 with Fish 17. Set the radius to 47, then 48. Watch for Fish 6 at the right edge.",principle:"Exclude your own ID. Keep a neighbour when the two squared gaps add up to at most the radius squared.",hints:["The gaps describe the sides of a right triangle.","Square both gaps. Compare their sum with the square of the radius."]},{title:"Explain a turn",headline:"Which way will Fish 17 turn?",lead:"Fish 17 moves down at 0.3125 units per step. Its neighbours push up by 0.25 in total. Rider A adds another 0.1875 upward.",tool:"Steering",section:"Add the signed changes",fn:"nextSpeed",task:"Compare the same instant with and without the riders\u2019 push.",try:"Start at state 0 with Fish 17. Switch off both pushes, then bring them back. Below the table, try ignoring Fish 9. Which changes reverse the turn?",principle:"Positive vertical speed points down. Add all the signed changes to the starting speed, then limit the result to the range from \u22123 to 3.",hints:["Start with the old speed. A negative change points up.","Add all changes first. Apply the limit only to the final sum."]},{title:"Search fewer fish",headline:"How far must the search go?",lead:"Checking each fish against every other fish costs time. Split the water into square cells and search nearby cells instead.",tool:"Search",section:"Search past the edge",fn:"reach",task:"Keep the same neighbours while changing which fish get a distance test.",try:"Choose cells 24 units wide. Count the columns of gold cells that cover the circle with a radius of 48 units.",principle:"Divide radius by cell width and round up. Search that far on each side of the starting cell. Then test distance inside the square.",hints:["A fish may sit just inside the edge of its own cell.","A partial cell still matters. For a square search, include both sides and the middle."]},{title:"Measure the cost",headline:"Twice the fish, twice the work?",lead:"A new race draws a larger school. The full search checks every other fish once for each fish. You need to know if it will keep up.",tool:"Timing",section:"Price a full search",fn:"pairTests",task:"Measure the time between frames, then check that both searches still agree.",try:"Test both searches at 2,048 fish. Compare how many gaps ran longer than 33\u2153 milliseconds.",principle:"N fish make N \xD7 (N \u2212 1) directed tests per full step. A frame gap is the time between two drawing callbacks. Compare each gap to its own deadline.",hints:["How many other fish can a single fish check?","Multiply by the number of observers. When reading times, test each interval separately."]},{title:"Repair a replay",headline:"When do the two screens split?",lead:"Two players start with the same fish. One player misses input 17. For one step, neither rider pushes the fish on that player\u2019s screen. State 0 is the picture before input 0.",tool:"Reconnect",section:"Return to a trusted state",fn:"replayInputs",task:"Locate the first changed fish and reconstruct the correct school from a saved state.",try:"Drop one input. Jump to the first difference, then restore the last trusted state and replay both riders.",principle:"Input k moves state k to state k + 1. Start at a trusted state. Use every input up to, but excluding, the target state number.",hints:["Write down the number on the picture before the first input.","The last input is one less than the target. Count both ends of the input list."]},{title:"Test a busy channel",headline:"Will the grid save as much work?",lead:"The riders enter a narrow channel. The same 168 fish crowd into fewer cells. You must decide if the search still meets a frame deadline.",tool:"Race test",section:"Count late frames",fn:"missed",task:"Compare a crowded channel to open water, then test a race you can share.",try:"Change the layout. Test both searches and save the race. Reload the coast and check the same fish.",principle:"A valid grid search matches the full search on every fish\u2019s position and speed at each tested step. Compare horizontal and vertical speeds separately. On either axis, +1 and \u22121 point in opposite directions. A fast one must also meet the chosen deadline. A gap equal to the budget still fits.",hints:["Check correctness and time separately.","Count only gaps strictly over budget. A quick run with missing neighbours still fails the comparison."]}];function Te(e,t,s,n){return{prompt:e,options:t,answer:s,why:n,predict:!0}}function R(e,t,s,n={}){return{prompt:e,answer:t,why:s,errors:n}}function Pe(e,t){let s="If one player misses input "+e+", when do the two schools first differ?",n=["State "+e,"The schools always match","State "+(e+1)];if(t===void 0)return{prompt:s,options:n,predict:!0};let i=t?"Both players still agree at state "+e+". After this input, Fish "+t.id+" has "+t.key+" = "+t.left+" with both riders and "+t.right+" without them.":"Removing both pushes at input "+e+" changed no position or speed. Both schools get the same remaining inputs, so they still match.";return Te(s,n,t?2:1,i)}var Xe={p1:Te("Fish 23 is 40 units right and 40 down from Fish 17. Is it in range?",["Yes, both gaps fit","No, the diagonal is longer","I need to measure it"],1,"The diagonal is about 56.6 units. Its square is 40\xB2 + 40\xB2 = 3,200. The limit is 48\xB2 = 2,304. Fish 23 is outside."),a1:R("Fish 8 has a radius of 50. Other fish have gaps (30, 40), (40, 40) and (0, 12). How many count?",2,"The squared distances are 2,500, 3,200 and 144. The limit is 2,500. The first and third fish count.",{1:"The edge of the circle counts.",3:"Two gaps under 50 can still make a diagonal longer than 50."}),a1b:R("A radius is 13. Check three other fish with gaps (5, 12), (9, 12) and (13, 1). How many count?",1,"The squares total 169, 225 and 170. Only the first fits the limit of 169."),t1:R("A list contains your own ID at (0, 0), a different ID at (0, 0) and a third at (0, 11). Your radius is 10. How many neighbours remain?",1,"Reject the matching ID. The other fish at the same point still counts. The last fish is 11 units away.",{0:"A distance of zero can belong to a different fish.",2:"Reject the observer by ID before testing distance."}),t1b:R("A fish checks a list of four IDs including its own. All four positions sit inside its circle. How many can affect its turn?",3,"The observer cannot steer itself as a neighbour. The three other IDs count."),p2:Te("After both pushes, which way will it move on the next step?",["Up","Down","Stay level"],0,"Without the riders, vertical speed stays just above zero at +0.0625. Rider A adds \u22120.1875. The result is \u22120.125, upward."),a2:R("A fish moves down at +0.5. Its changes are \u22120.25, \u22120.75 and +0.125. What is its new vertical speed?",-.375,"The changes sum to \u22120.875. Add the old +0.5 to get \u22120.375, which points up.",{"-0.875":"The changes describe a difference. The fish already had a speed."}),a2b:R("A fish moves up at \u22121. Its changes are +0.75 and +0.5. What is the new vertical speed?",.25,"The two changes add to +1.25. Starting at \u22121 leaves +0.25, downward."),t2:R("A turn starts at +2.5. One rider adds +1.5 and the other adds \u22121.5. The limit is 3 either way. What speed survives?",2.5,"The changes cancel before the limit applies. The original +2.5 fits.",{1.5:"Limiting after the first rider would make the result depend on who came first."}),t2b:R("A fish starts at \u22122.75. Add \u22121 and +0.25, then apply a limit of 3 either way. What is the final speed?",-3,"The sum is \u22123.5, which goes past the lower limit. The final speed is \u22123."),p3:Te("Each cell is 24 units wide. A fish can sense 48 units away. Will checking just the next cell on each side always find every neighbour?",["Yes, the cells touch","No, a neighbour can be two cells away"],1,"A fish at x = 23 can see one at x = 49 on the same row. They are 26 apart but occupy columns 0 and 2."),a3:R("A fish can sense 49 units. Each cell is 24 units wide. How many cells beyond its own must the search reach in each direction?",3,"Two widths cover only 48 units. The last unit can enter a third cell.",{2:"Do not discard the partial cell."}),a3b:R("A fish can sense 75 units. A cell is 24 units wide. How many cells must you search on each side?",4,"Three cells cover 72 units. The remaining 3 need one more cell."),t3:R("Use a 48-unit radius and 24-unit cells. The observer is far from shore. Including its own cell, how many cells are in the search square?",25,"The reach is two on either side. That gives five columns and five rows, or 25 cells.",{9:"The radius spans two widths here.",16:"Include the middle row and column."}),t3b:R("In the top left corner of the map, the reach is two cells. Nothing wraps across the shore. How many cells remain in the clipped square?",9,"There are three columns and three rows from that corner, counting the starting cell."),p4:Te("Double the school from 1,024 fish to 2,048. About how many times as many full-search distance tests will there be?",["About twice","About four times","About eight times"],1,"Both the number of observers and the number of fish each checks nearly double. The totals are 1,047,552 and 4,192,256."),a4:R("With 42 fish, how many distance tests does one full step run? Count both directions.",1722,"Each of 42 observers checks 41 other fish. That makes 42 \xD7 41 = 1,722 tests.",{1764:"Each observer skips its own ID.",861:"The second fish also looks back at the first."}),a4b:R("There are 25 fish. Count both directions of every full-search test in one step.",600,"Each of 25 observers checks 24 others, so the step runs 600 tests."),t4:R("A renderer can afford 400 distance tests per step. What is the largest school that fits a full search?",20,"Twenty fish need 380 checks. The next size needs 21 \xD7 20 = 420 checks, over budget."),t4b:R("Two separate pools hold 10 fish each. Nobody checks the other pool. How many directed tests do both full searches make in total?",180,"Each pool runs 10 \xD7 9 = 90 tests. Two separate pools make 180 in total."),p5:Te("Assume the missing push changes a speed. Which state can show the first difference?",["State 16","State 17","State 18"],2,"Both players have state 17 before the missing push. Input 17 changes the school while making state 18."),a5:R("You trust state 12 and want state 30. How many rider inputs must you replay?",18,"Replay inputs 12 through 29. There are 30 \u2212 12 = 18 steps.",{19:"Input 30 would take you one step too far."}),a5b:R("You trust state 6. What is the last input used to reconstruct state 24?",23,"Input 23 moves state 23 to state 24. Input 24 would overshoot."),t5:R("Inputs 0 to 10 are trusted. Input 11 first changed a fish. The only saved states are 0, 10 and 15. Which latest saved state can you trust?",10,"State 12 can already be wrong. State 15 comes later. The latest earlier save is 10."),t5b:R("The first wrong state is 31. Saves are at states 0, 15 and 30. Starting at the latest sound save, how many inputs reconstruct state 45?",15,"State 30 still agrees. Apply the 15 inputs from 30 through 44."),p6:Te("At the same cell size and radius, what happens to candidate checks when this school crowds into the channel?",["Fewer checks","The same number","More checks"],2,"More fish share the cells being searched. With 168 fish the grid checks 2,272 candidates in open water and 9,474 in the channel at state 0."),a6:R("Four frame gaps measure 16, 20, 21 and 33 milliseconds. How many miss a 20 millisecond budget?",2,"Only 21 and 33 are late. The 20 millisecond gap fits exactly.",{3:"Equality fits the deadline."}),a6b:R("The frame budget is 25 milliseconds. The gaps are 25, 18, 24 and 27 milliseconds. How many are late?",1,"Only the 27 millisecond gap exceeds the limit."),t6:R("A fast grid changes one fish and never runs late. A wider grid matches all fish but misses one deadline. How many methods pass both requirements?",0,"The fast grid changes the school. The wider grid misses a deadline. Neither result passes both checks."),t6b:R("Two searches have the same final picture. One differs at state 5, the other matches every state. Both stay on time. How many pass an exact replay test?",1,"Test every state, even if the end looks alike. Only the search with an exact replay passes.")},us={t1:["Two fish can occupy one position. Read the ID before you look at the distance.","Remove yourself, then compare the remaining gaps with 10. A different fish can be zero units away."],t1b:["Check whose IDs are in the circle. Does a fish steer itself?","Every position passes the distance test. Cross out just the observer\u2019s own ID."],t2:["Look at both rider changes before you limit the speed.","What is the combined effect of two equal changes with opposite signs?"],t2b:["Add both signed changes, including the positive one.","Compare the total to the lower limit as well as the upper one."],t3:["Count the cells to the left and right of the observer. Include its own column.","The same reach applies above and below. Multiply rows by columns."],t3b:["Picture the observer in the corner. Which two directions lead out of the water?","Count the starting column and those to its right. Do the same for rows, then multiply."],t4:["Try a school close to the square root of 400. Each fish skips itself.","Compare two consecutive sizes. The larger size must exceed the budget if the smaller one is your limit."],t4b:["An observer can check only the other fish in its own pool.","Compute one pool\u2019s directed count, then add the second pool\u2019s count."],f5:["The state number on an input tells you when the step starts. Can the missed push affect a fish before that?","A rider can be too far away to change any fish. Compare that possibility with a push that changes a speed."],p5:["Picture the school just before input 17. Did the missed push act yet?","Input 0 changes state 0 into state 1. Apply that same order to input 17."],a5b:["Which input takes you from state 6 to state 7?","Write the last two states you need. The final input carries the number of the earlier state."],t5:["Which picture first contains the wrong push? Input 11 acts after state 11.","Cross out every save at or after the first wrong picture. Choose the latest one left."],t5b:["Choose the closest save strictly before the first wrong picture.","The first replayed input has the save\u2019s number. The last one is 44. Count both ends."],p6:["Keep the search square the same size. Imagine gathering the fish into fewer cells.","A candidate is a fish in a cell you search. What happens to the number of fish in each busy cell?"],t6:["Make two columns for each search. Did it keep every fish correct? Did it finish on time?","A method needs both ticks on its own row. You cannot combine the two methods\u2019 best results."],t6b:["The players can see the steps before the last picture.","Can a method that differs for one step still match every state in the recording?"]};function lt(e){return us[e]??oe[Number(e[1])-1].hints}function dt(e,t,s=Xe[e]){let n=String(t).trim(),i=n.replace(/^−/,"-");if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(i)||!Number.isFinite(Number(i)))throw new Error("Enter a number without commas.");let a=Number(i);if(s.options&&!s.options[a])throw new Error("Choose a prediction.");let h=a===s.answer,o=c=>s.options?.[c]??String(c),r=s.errors?.[a];return{key:e,prompt:s.prompt,options:s.options??null,answer:s.options?o(a):n,expected:o(s.answer),correct:h,prediction:!!s.predict,explanation:(r?r+" ":"")+s.why}}var m=e=>document.getElementById(e),W=(e,t)=>{let s=m(e);s&&s.textContent!==String(t)&&(s.textContent=t)},we=e=>String(e).padStart(2,"0");function N(e){return String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function V(e){m("notice").hidden=!e,W("notice-body",e)}function Me(e,t,s="application/json"){let n=document.createElement("a");n.href=URL.createObjectURL(new Blob([t],{type:s})),n.download=e,n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),15e3)}var J=e=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><use href="#i-'+e+'"/></svg>';function ie(e){return Number(e).toLocaleString("en-US",{maximumFractionDigits:6})}var ut="ftl.living-coast.1.",pt="The browser could not save this attempt. No result was recorded. Keep this tab open, export the log and enable site storage before retrying.";function ft(e){let t=[],s="";try{for(let r=0;r<e.length;r++){let c=e.key(r);if(c?.startsWith(ut))try{let l=JSON.parse(e.getItem(c));if(l?.version!==1||typeof l.at!="string"||!Number.isInteger(l.unit))throw new Error;t.push(l)}catch{s="One saved entry is unreadable. Other attempts remain available."}}}catch{s=pt}t.sort((r,c)=>r.at.localeCompare(c.at));function n(r){let c={...r,at:new Date().toISOString(),version:1},l=JSON.stringify(c);try{let f=ut+Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");if(e.setItem(f,l),e.getItem(f)!==l)throw new Error}catch{throw new Error(pt)}let p=JSON.parse(l);return t.push(p),p}let i=r=>t.filter(c=>c.unit===r);return{entries:t,events:i,answers:(r,c)=>i(r).filter(l=>l.type==="answer"&&l.kind===c),assistance:r=>i(r).filter(c=>c.type==="help").map(c=>c.note),append:n,warning:s,exportText:()=>JSON.stringify({format:"ftl-coast-log-v1",entries:t},null,2)}}var be=Object.freeze({count:168,seed:823,radius:48,cell:48,push:1,layout:"lagoon"}),L=(e,t,s)=>Math.min(s,Math.max(t,e)),K=e=>Math.round(e*64)/64||0;function ye(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296)}function wt(e,t){return{step:t,count:e,x:new Float64Array(e),y:new Float64Array(e),vx:new Float64Array(e),vy:new Float64Array(e)}}function ps(e,t,s,n){if(Math.hypot(s-480,n-262)<69)return!1;for(let i=0;i<t;i++)if((s-e.x[i])**2+(n-e.y[i])**2<21**2)return!1;return!0}function He({count:e,seed:t,layout:s}=be){let n=wt(e,0),i=ye(t),a=h=>{let o=i(),r=i()+i()+i()-1.5;return s==="channel"?[305+350*o,267+r*48,h%2?1:-1,.2*r]:h%5<3?[155+635*o+r*47,120+295*o+r*75+51*Math.sin(o*6.1),1.6,.5+.76*Math.cos(o*6.1)]:h%5===3?[365+o*462,52+162*o+r*44,-1.8,-.7]:[92+o*445,351+91*o+r*55,1.64,.5-.68*o]};for(let h=0;h<e;h++){let[o,r,c,l]=a(h);if(s==="lagoon"&&e<=256)for(let p=0;p<9&&!ps(n,h,o,r);p++)[o,r,c,l]=a(h);if(s==="lagoon"&&e<=256&&Math.hypot(o-480,r-262)<64){let f=i()*Math.PI*2,d=64+i()*40;o=480+d*Math.cos(f),r=262+d*Math.sin(f)}n.x[h]=K(L(o,5,955)),n.y[h]=K(L(r,5,535)),n.vx[h]=K(c*(.75+i()*.5)),n.vy[h]=K(l+(i()-.5)*.56)}if(s==="lagoon"&&e>=24&&e<=256){let h=[[17,480,262],[6,528,262],[9,472,276],[20,451,277],[14,498,229],[23,520,302]];for(let[o,r,c]of h)n.x[o-1]=r,n.y[o-1]=c,n.vx[o-1]=1.5,n.vy[o-1]=-.25;n.vy[16]=.3125}return n}function fs(e,t,s){return e*e+t*t<=s*s}function Se(e,t){return Math.ceil(e/t)}function bt(e,t,s){let n=s==="all"?961:t.cell,i=s==="all"?0:Se(t.radius,n),a=Math.floor(960/n)+1,h=Math.floor(540/n)+1,o=new Int32Array(a*h).fill(-1),r=new Int32Array(e.count);for(let c=e.count-1;c>=0;c--){let l=Math.floor(e.x[c]/n),f=Math.floor(e.y[c]/n)*a+l;r[c]=o[f],o[f]=c}return{side:n,k:i,cols:a,rows:h,head:o,link:r}}function yt(e,t,s,n,i,a=-1){let{x:h,y:o,vx:r,vy:c}=e,{side:l,k:p,cols:f,rows:d,head:g,link:y}=t,S=Math.floor(h[s]/l),A=Math.floor(o[s]/l),b=Math.max(S-p,0),v=Math.min(S+p,f-1),w=Math.max(A-p,0),T=Math.min(A+p,d-1),M=0,E=0,C=0,Z=0,ue=0,pe=0,q=0,ae=0,O=0,Ie=i?[]:null;for(let te=w;te<=T;te++)for(let fe=b;fe<=v;fe++)for(let $=g[te*f+fe];$!==-1;$=y[$]){if(s===$||$===a)continue;O++;let se=h[$]-h[s],me=o[$]-o[s];if(!fs(se,me,n))continue;ae++,M+=se,E+=me,C+=r[$]-r[s],Z+=c[$]-c[s];let Ne=se*se+me*me<324;Ne&&(ue+=se,pe+=me,q++),i&&Ie.push({id:$+1,dx:se,dy:me,crowded:Ne})}return i&&Ie.sort((te,fe)=>te.id-fe.id),{dx:M,dy:E,dvx:C,dvy:Z,nearX:ue,nearY:pe,close:q,n:ae,checks:O,neighbours:Ie}}function mt(e,t,s,n,i){let a=e-s,h=t-n,o=a*a+h*h;if(o>=12544)return[0,0];let r=.011*i*(1-o/12544);return[K(a*r),K(h*r)]}function ms(e,t,s,n,i){let a=e.x[t],h=e.y[t],o=s.n||1,r=s.close||1,c=[K(.09*s.dvx/o),K(.09*s.dvy/o)],l=[K(.003*s.dx/o),K(.003*s.dy/o)],p=[K(-.015*s.nearX/r),K(-.015*s.nearY/r)],f=n?mt(a,h,n[0]*960,n[1]*540,i):[0,0],d=n?mt(a,h,n[2]*960,n[3]*540,i):[0,0],g=[K((h-540/2)*13e-5+.005*(Math.max(48-a,0)-Math.max(48+a-960,0))),K((960/2-a)*9e-5+.005*(Math.max(48-h,0)-Math.max(48+h-540,0)))];return{match:c,gather:l,space:p,a:f,b:d,current:g}}function gt(e,t,s,n){let i=L(t+s,-3,3),a=e+i;return a<0||a>n?[L(a,0,n),-i]:[a,i]}function vt(e,t,s,n,i){let a=ms(e,t,s,n,i),{match:h,gather:o,space:r,a:c,b:l,current:p}=a,f=h[0]+o[0]+r[0]+c[0]+l[0]+p[0],d=h[1]+o[1]+r[1]+c[1]+l[1]+p[1],[g,y]=gt(e.x[t],e.vx[t],f,960),[S,A]=gt(e.y[t],e.vy[t],d,540);return{x:g,y:S,vx:y,vy:A,dx:f,dy:d,force:a}}function kt(e,t,s,n,i){let a=yt(e,bt(e,s,"grid"),n-1,s.radius,!1,i-1);return{id:i,...vt(e,n-1,a,t,s.push)}}function X(e,t,s=be,n="grid",i=0){let a=wt(e.count,e.step+1),h=bt(e,s,n),o=0,r=0,c=null;for(let l=0;l<e.count;l++){let p=i===l+1,f=yt(e,h,l,s.radius,p),{x:d,y:g,vx:y,vy:S,dx:A,dy:b,force:v}=vt(e,l,f,t,s.push);a.x[l]=d,a.y[l]=g,a.vx[l]=y,a.vy[l]=S,o+=f.checks,r+=f.n,p&&(c={id:i,neighbours:f.neighbours,checks:f.checks,force:v,old:[e.vx[l],e.vy[l]],delta:[A,b],now:[a.vx[l],a.vy[l]]})}return{next:a,checks:o,pairs:r,watch:c}}var gs=["x","y","vx","vy"];function je(e,t){if(e.step!==t.step||e.count!==t.count)throw new RangeError("Compare the same state number and school size.");for(let s=0;s<e.count;s++)for(let n of gs)if(e[n][s]!==t[n][s])return{step:e.step,id:s+1,key:n,left:e[n][s],right:t[n][s]};return null}var ws=(e,t)=>"<div><b>"+ie(e)+"</b><span>"+t+"</span></div>",_e=e=>'<div class="stats">'+e.map(t=>ws(...t)).join("")+"</div>";function et(e,t){let s=e-1;return'<div class="control"><label for="miss">Missing input (0 to '+s+')</label><input type="number" id="miss" required value="'+t+'" min="0" max="'+s+'"></div>'}function xt(e,t,s,n,i){let a=(g,y,S,A,b,v=1)=>'<div class="control"><label for="'+g+'">'+y+'</label><output id="'+g+'-value" for="'+g+'">'+b+'</output><input id="'+g+'" type="range" min="'+S+'" max="'+A+'" value="'+b+'" step="'+v+'"></div>',h=(g,y,S,A)=>'<div class="control"><label for="'+g+'">'+y+'</label><select id="'+g+'">'+S.map(b=>"<option"+(String(b)===String(A)?" selected":"")+' value="'+b+'">'+(b==="lagoon"?"Open water":b==="channel"?"Narrow channel":ie(b))+"</option>").join("")+"</select></div>",o=(g,y)=>'<button type="button" class="outline" id="'+g+'">'+y+"</button>",r=o("measure","Time both searches")+'<p id="timing-note" class="note" hidden></p>',c=h("count","School size",[...new Set([168,512,1024,2048,3072,t.count])].sort((g,y)=>g-y),t.count),l=h("cell","Cell width",[24,48,96],t.cell),p=a("radius","Radius in units",16,96,t.radius),f=(g,y)=>o("compare-race","Open lesson "+g+" \xB7 "+y)+(i?'<p class="subtle">Keeps your imported race, school and current state.</p>':'<p class="subtle">Keeps this race and goes straight to Inspect. If you still want to predict without help, use the lesson menu first.</p>'),d=n??Math.min(s-1,17);return["",p,a("push","Rider push",0,2,t.push,.25)+o("toggle-push",t.push?"Remove both pushes":"Restore rider push"),l+p,c+l+r,et(s,d)+'<div class="buttons">'+o("drop","Drop input")+o("jump","First difference")+o("restore","Reconnect")+"</div>"+f(6,"Time this race"),h("layout","Route",["lagoon","channel"],t.layout)+c+l+r+f(5,"Check reconnect")][e]}function bs({force:e,omitted:t},s,n){let i=[1,0].map(a=>{let h=Object.keys(s).filter(o=>e[o][a]!==t.force[o][a]).map(o=>n(s[o],e[o][a],t.force[o][a]));return h.length?'<div class="grid-table">'+n(a?"Down (+y)":"Right (+x)","With all","Without "+t.id)+h.join("")+"</div>":""}).join("");return i?"<h3>What changed in the preview?</h3>"+i:"<p>All the contributions are unchanged at this step.</p>"}function ys(e){let t={match:"Match speed",gather:"Stay together",space:"Make room",a:"Rider A",b:"Rider B",current:"Current & shore"},s=(h,o,r)=>"<div><span>"+h+"</span><span>"+o+"</span><span>"+r+"</span></div>",{omitted:n,neighbours:i}=e,a=n?'<div class="control"><label for="omit">Ignore one neighbour for this step</label><select id="omit">'+i.map(h=>'<option value="'+h.id+'"'+(h.id===n.id?" selected":"")+">Fish "+h.id+"</option>").join("")+'</select></div><p id="if-omitted">Ignoring Fish '+n.id+" would give Fish "+e.id+" a speed of ("+n.vx+", "+n.vy+"). The race and the table above keep all neighbours.</p>"+bs(e,t,s):"<p>No other fish are in range at this step.</p>";return'<div class="grid-table">'+s("Speed per step","Right (+x)","Down (+y)")+s("Start",...e.old)+Object.entries(e.force).map(([h,o])=>s(t[h],...o)).join("")+s("Next",...e.now)+'</div><p class="note">The dashed arrow shows the old speed. The gold arrow shows the next speed. Changing the push returns you to state 0.</p>'+a}function vs(e){if(!e)return"";let t=(h,o,r)=>"<div><span>"+h+"</span><span>"+o+"</span><span>"+r+"</span></div>",{all:s,grid:n,mismatch:i}=e,a=h=>h.gaps.map(o=>o.toFixed(2)).join(", ");return'<h3>One step and draw per frame</h3><div class="grid-table">'+t("Method","Full","Grid")+t("First checks",ie(s.checks),ie(n.checks))+t("Median ms",s.median.toFixed(2),n.median.toFixed(2))+t("Worst ms",s.worst.toFixed(2),n.worst.toFixed(2))+t("Over 33\u2153 ms",s.above+" / "+s.n,n.above+" / "+n.n)+"</div><p>"+(i?"First difference at state "+i.step+", fish "+i.id+".":"Every position and speed matched in all "+s.n+" tested states.")+"</p><p>Frame gaps can tie when both searches finish before the next screen refresh. See \u201CTest the drawing loop\u201D in the lesson 4 Field guide.</p><details><summary>All frame gaps in milliseconds</summary><p>Full search \xB7 "+a(s)+"</p><p>Grid \xB7 "+a(n)+"</p><p>Gaps include the browser\u2019s own schedule. Counts use the original values before rounding.</p></details>"}function Tt({unit:e,state:t,config:s,stats:n,mode:i,report:a,beforeLast:h,trial:o}){let{watch:r,checks:c,pairs:l}=n,{id:p,neighbours:f,old:d,now:g}=r,y=t.count,S=y*(y-1);if(i==="predict")return;let A=f.slice(0,16).map(T=>T.id).join(", ")+(f.length>16?"\u2026":""),b="",v="";if(e===1&&(b=f.length+" neighbours",v=_e([[s.radius,"Radius"],[r.checks,"Candidates"],[f.length,"In range"]])+"<p>Candidates get a distance test. Neighbours pass it. Fish "+p+" checks these neighbours at state "+t.step+" \xB7 "+(A||"none")+".</p>"),e===2&&(b=h?"Vertical speed "+d[1]+" \u2192 "+g[1]:"End of race",v=h?ys(r):"<p>Step back to inspect a push. No further rider input is recorded.</p>"),e===3){let T=Se(s.radius,s.cell);b="Reach "+T+" \xB7 up to "+(2*T+1)**2+" cells",v=_e([[r.checks,"Candidates"],[f.length,"In range"],[y-1,"Full check"]])+"<p>Gold marks the search square. The dashed circle decides which fish count. The square stops at the shore.</p>"}if((e===4||e===6)&&(b=ie(c)+" grid checks",v=_e([[S,"Full check"],[c,"Grid checks"],[l,"Accepted visits"]])+"<p>Checks are for the displayed state. Timing starts at state 0, runs the full search first, then the grid for the same inputs.</p>"+(e===6?"<h3>Selected fish</h3><p>Fish "+p+" \xB7 State "+t.step+"<br>Position ("+t.x[p-1]+", "+t.y[p-1]+")<br>Speed per step ("+t.vx[p-1]+", "+t.vy[p-1]+")<br>Candidates "+r.checks+" \xB7 In range "+f.length+"</p>":"")+vs(o),m("timing-note")&&(m("timing-note").hidden=!o,o&&W("timing-note","Frame gaps over 33\u2153 ms \xB7 Full "+o.all.above+" of "+o.all.n+" \xB7 Grid "+o.grid.above+" of "+o.grid.n+". "+(o.mismatch?"The schools differed.":"All fish matched.")))),e===5){b=a.title,v="<p>"+N(a.text)+"</p>";let T=a.active;m("jump")&&(m("jump").disabled=!T||!a.first),m("restore")&&(m("restore").disabled=!T)}W("live-title",b),W("live-state","Fish "+p+" \xB7 State "+t.step);let w=m("inspection");if(w.source!==v){let T=w.querySelector("details")?.open;w.innerHTML=v,w.source=v,T&&w.querySelector("details")&&(w.querySelector("details").open=!0)}}var Be="ftl-riders-v1",At="ftl-coast-v1",tt=6e5,ve=15;function It(){let e=[],t=s=>Number(L(s,0,1).toFixed(5));for(let s=0;s<300;s++){let n=s/300;e.push([t(.5+.343*Math.sin(n*2*Math.PI-.23)),t(.5-.25*Math.sin(n*4*Math.PI-.32)),t(.56+.214*Math.cos(n*2*Math.PI+.74)),t(.5+.29*Math.sin(n*4*Math.PI-.72))])}return{format:Be,hz:30,frames:e}}function he(e,t,s){return Number.isInteger(e)&&t<=e&&e<=s}function St(e){if(e?.format!==Be||e.hz!==30)throw new TypeError("Choose a race in ftl-riders-v1 format at 30 Hz.");let t=e.frames;if(!Array.isArray(t)||!he(t.length,1,3600))throw new TypeError("A race needs 1 to 3,600 frames.");let s=[];for(let[n,i]of t.entries()){if(!Array.isArray(i)||i.length!==4||!i.every(a=>Number.isFinite(a)&&a>=0&&a<=1))throw new TypeError("Frame "+n+" needs four numbers from 0 to 1 for the two riders.");s.push([...i])}return{format:Be,hz:30,frames:s}}function ks(e){if(!e||!he(e.seed,1,999999)||!he(e.count,24,3072)||!he(e.radius,16,96)||![24,48,96].includes(e.cell)||!Number.isFinite(e.push)||e.push<0||e.push>2||!["lagoon","channel"].includes(e.layout))throw new TypeError("The saved school settings are out of range.");return Object.fromEntries(Object.keys(be).map(t=>[t,e[t]]))}function Mt(e){if(e.length>tt)throw new RangeError("Use a race or coast file smaller than 600 KB.");let t;try{t=JSON.parse(e)}catch{throw new TypeError("This file is not valid JSON. Choose an exported race or coast.")}if(t?.format===Be)return{trace:St(t),config:{...be},tick:0,fish:17,drop:null};if(t?.format!==At)throw new TypeError("Choose an ftl-riders-v1 race or ftl-coast-v1 replay.");let s=St(t.trace),n=ks(t.config),{tick:i,fish:a,drop:h}=t;if(!he(i,0,s.frames.length)||!he(a,1,n.count)||h!==null&&!he(h,0,s.frames.length-1))throw new RangeError("Check the saved state number, fish ID and missing input.");return{trace:s,config:n,tick:i,fish:a,drop:h}}function jt({trace:e,config:t,tick:s,fish:n,drop:i}){return JSON.stringify({format:At,trace:e,config:t,tick:s,fish:n,drop:i})}var Ce=class{constructor(t,s,n=null){this.trace=t,this.config={...s},this.drop=n,this.current=He(s),this.saved=new Map([[0,this.current]])}frame(t){return t===this.drop?null:this.trace.frames[t]}nearest(t){let n=t-t%ve;for(;!this.saved.has(n);)n-=ve;return this.current.step<=t&&this.current.step>n?this.current:this.saved.get(n)}step(t,s=!0){if(t.step>=this.trace.frames.length)throw new RangeError("No more rider inputs.");let{next:n}=X(t,this.frame(t.step),this.config);return n.step%ve===0&&this.saved.set(n.step,n),s&&(this.current=n),n}*seek(t,s=!0){if(!he(t,0,this.trace.frames.length))throw new RangeError("State lies outside the race.");let n=this.nearest(t);for(;n.step<t;)n=this.step(n,!1),yield n.step;return s&&(this.current=n),n}};function Ct(e,t,s){let n=X(e,t,s).next,i=X(e,null,s).next;return je(n,i)}function*Ft(e,t,s,n){if(!he(n,e.step,t.frames.length))throw new RangeError("Choose a reachable state.");let i=e;for(;i.step<n;)i=X(i,t.frames[i.step],s).next,yield i.step;return i}function Rt(e,t=1e3/30){if(e.length===0)throw new RangeError("Measure at least one frame gap.");let s=[...e].sort((a,h)=>a-h),n=e.filter(a=>a>t).length,i=Math.floor(s.length/2);return{worst:s.at(-1),median:s.length%2?s[i]:(s[i-1]+s[i])/2,above:n,n:e.length}}function Et(e,t,s,n,i){let{step:a,count:h}=e,o=t.frames[a]??null,{watch:r}=X(e,o,s,"grid",n),{radius:c,cell:l}=s,p=[];for(let b=0;b<h;b++){let v=e.x[b]-e.x[n-1],w=e.y[b]-e.y[n-1],T={self:n,id:b+1,dx:v,dy:w,radius:c},M=r.neighbours.some(E=>E.id===b+1);p.push({gap:Math.abs(Math.hypot(v,w)-c),input:T,expected:M})}p.sort((b,v)=>b.gap-v.gap);let f=[p.find(b=>b.expected),p.find(b=>!b.expected&&b.input.id!==n),p.find(b=>b.input.id===n)].filter(Boolean).map(b=>[b.input,b.expected]),d=[0,1].map(b=>{let v=r.old[b],w=Object.values(r.force).map(T=>T[b]);return[{speed:v,changes:w},L(v+r.delta[b],-3,3)]}),g=Math.min(a+1,t.frames.length),y=a-a%ve,S=i?.grid.gaps??[17,25,30,36,41],A=1e3/30;return{format:"ftl-coast-step-v1",step:a,fish:n,count:h,timing:i?"measured grid gaps":"sample gaps",cases:[f,d,[[{radius:c,cell:l},Se(c,l)]],[[{count:h},h*(h-1)]],[[{start:y,target:g},Array.from({length:g-y},(b,v)=>y+v)]],[[{gaps:S,budget:A},S.filter(b=>b>A).length]]]}}function Fe(e,t){let s=document.createElement("canvas");return s.width=e,s.height=t,s.getContext("2d")}function G(e,t,s,n,i,a,h=0){e.beginPath(),e.ellipse(t,s,n,i,h,0,Math.PI*2),e.fillStyle=a,e.fill()}function re(e,t,s){e.fillStyle=s,e.fill(new Path2D(t))}function xs(e){let t=ye(e),s=Float32Array.from({length:16384},t),n=h=>h*h*(3-2*h),i=(h,o)=>s[(h&127)+((o&127)<<7)],a=(h,o,r)=>h+(o-h)*r;return(h,o)=>{let r=Math.floor(h),c=Math.floor(o),l=n(h-r),p=n(o-c);return a(a(i(r,c),i(r+1,c),l),a(i(r,c+1),i(r+1,c+1),l),p)}}function Ts(e){let t=ye(8031),s=xs(2999),{width:n,height:i}=e.canvas,a=e.createImageData(n,i),h=Fe(n,i),o=h.createImageData(n,i),r=Float32Array.from({length:2048},()=>.1+.8*t());function c(l,p){let f=4,d=4,g=Math.floor(l),y=Math.floor(p);for(let S=y-1;S<=y+1;S++)for(let A=g-1;A<=g+1;A++){let b=((S&31)*32+(A&31))*2,v=(A+r[b]-l)**2+(S+r[b+1]-p)**2;v<f?(d=f,f=v):v<d&&(d=v)}return Math.max(0,1-14*(Math.sqrt(d)-Math.sqrt(f)))**2}for(let l=0;l<i;l++){let p=l*540/i;for(let f=0;f<n;f++){let d=f*960/n,g=(f+l*n)*4,y=s(d/172,p/158),S=s(d/45,p/51),A=s(d/14,p/13),b=s(d/263+7,p/260+9),v=Math.max(d/920-p/660,p/557-d/682),w=p+.68*d,T=s(w/91,0)+.45*s(w/33,1)+.23*s(w/10,89),M=L(.34+.53*v+.26*(y-.5)+.25*(b-.5)+.11*(S-.5)+.04*(A-.5),0,1),E=(T-.82)*24+2.5*(t()-.5),C=Math.max(0,M-.64)*2.8;a.data[g]=5+7*M+117*C*C+E*.28,a.data[g+1]=36+179*M+19*C+E,a.data[g+2]=63+136*M+7*C+E,a.data[g+3]=255;let Z=d*.019+1.44*y+.47*S+.11*A,ue=p*.022+1.33*b-.36*S+.1*A,pe=c(Z,ue);o.data[g]=160,o.data[g+1]=252,o.data[g+2]=249,o.data[g+3]=pe*(17+60*M*M+17*S)}}return e.putImageData(a,0,0),h.putImageData(o,0,0),h.canvas}function Wt(e,t,s,n,i){let a=new Path2D;for(let o=0;o<12;o++){let r=o*Math.PI/6,c=i*(.8+.35*t());a.lineTo(s+Math.cos(r)*c,n+Math.sin(r)*c*.8)}a.closePath(),e.save(),e.translate(-i*.25,i*.35),e.fillStyle="#0536426e",e.fill(a),e.restore();let h=e.createRadialGradient(s+.3*i,n-.45*i,0,s,n,i);h.addColorStop(0,t()<.6?"#84b9a4":"#528e86"),h.addColorStop(.46,"#347873"),h.addColorStop(1,"#15464e"),e.fillStyle=h,e.fill(a)}function Ss(e,t,s,n,i,a){e.save(),e.translate(s,n),e.rotate(t()*6.283),e.scale(i/30,i/30),e.lineCap="round";let h=(o,r,c,l,p,f)=>{let d=o+l*Math.sin(c),g=r-l*Math.cos(c);for(let y of[1,0])e.strokeStyle=y?"#073b4666":a,e.lineWidth=p+y*1.1,e.beginPath(),e.moveTo(o-y*1.5,r+y*2),e.lineTo(d-y*1.5,g+y*2),e.stroke();if(f===0){G(e,d,g,1.34,1.25,"#ffe5afcc");return}h(d,g,c-.26-t()*.53,l*.77,p*.72,f-1),h(d,g,c+.18+t()*.46,l*.71,p*.67,f-1)};for(let o=0;o<3;o++)h(0,0,(o-1)*.64,9+t()*3,4.2,4);e.restore()}function As(e,t,s,n,i){e.save(),e.translate(s,n);for(let a=0;a<19;a++){e.rotate(2.4);let h=i*(.3+.7*t()),o=h*(.09+t()*.09),r=e.createLinearGradient(0,0,h,0);r.addColorStop(0,"#094c50"),r.addColorStop(.5,"#277869"),r.addColorStop(1,t()<.5?"#a8c486":"#67c298"),e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(h*.3,-o,h*.66,-o,h,-o*.45),e.quadraticCurveTo(h*.66,o,0,0),e.fillStyle=r,e.fill()}e.restore()}function Is(e){let t=ye(1129),s=[[4,520,126,82],[128,534,102,38],[928,10,136,73],[958,107,69,69],[729,-12,69,26],[866,551,144,50],[-27,103,64,111]];for(let[n,i,a,h]of s){let o=r=>{let c=t()*Math.PI*2;return[n+Math.cos(c)*a*r,i+Math.sin(c)*h*r]};for(let r=0;r<91;r++){let[c,l]=o(1.5*t());Wt(e,t,c,l,2+t()**3*7)}for(let r=0;r<32;r++){let[c,l]=o(t());Wt(e,t,c,l,9+t()*22)}for(let r=0;r<21;r++){let[c,l]=o(t());As(e,t,c,l,10+26*t())}for(let r=0;r<8;r++){let[c,l]=o(.49+.52*t());Ss(e,t,c,l,14+19*t(),t()<.65?"#ea8368":"#efb65d")}}}function Nt(){let e=Fe(1200,675),t=Ts(e);e.scale(e.canvas.width/960,e.canvas.height/540),e.globalAlpha=.83,Is(e),e.globalAlpha=1;let s=ye(6633);e.save(),e.globalCompositeOperation="screen";for(let i=0;i<32;i++){let a=340+s()*460,h=(.12+s()**2)*110,o=e.createLinearGradient(a,0,a-240,280);o.addColorStop(0,"#a7fcd016"),o.addColorStop(1,"#54e7fa00"),e.beginPath(),e.moveTo(a,0),e.lineTo(a+h,0),e.lineTo(a+h-347,400),e.lineTo(a-414,400),e.closePath(),e.fillStyle=o,e.fill()}e.restore();let n=Array.from({length:206},()=>[s()*960,s()*540,s()*.9+.22,s()*6]);for(let i=0;i<1900;i++)G(e,s()*960,s()*540,s()*1.2+.04,.44,"#a4fafe33");return function(a,h){a.drawImage(e.canvas,0,0,960,540),a.save(),a.globalCompositeOperation="screen";let o=9*Math.sin(h*.64),r=6*Math.cos(h*.52);a.drawImage(t,o-14,r-7,988,554),a.globalAlpha=.47,a.drawImage(t,-o-16,2*r-14,992,568);for(let[c,l,p,f]of n){let d=f+h*1.52;a.globalAlpha=.5+.45*Math.cos(d),G(a,c+Math.cos(d*.4)*6,l+Math.sin(d*.6)*3,p,p*.68,"#ccffff")}a.restore()}}var Lt=[["#1d6978","#7ad9dd","#f2ffff","#fed766"],["#195b83","#509ad3","#b3e8ef","#6bc7d5"],["#2e928b","#74dbc5","#edffff","#b0ebd5"],["#cf5518","#f49729","#ffea9b","#ff7836"],["#d74616","#ff8825","#ffedb3","#fec148"]];function Ms(e,t){let s=Fe(160,88),[n,i,a,h]=Lt[e],o=t*Math.PI/6,r=Math.sin(o)*3.1,c=Math.sin(o-.77)*2.3;s.translate(80,44),s.scale(4,4);let l=new Path2D;l.moveTo(-10,r),l.lineTo(-18,c-5.4),l.quadraticCurveTo(-17,c-1.1,-14,c),l.quadraticCurveTo(-17,c+1.1,-18,c+5.4),l.closePath();let p=new Path2D;p.moveTo(16,0),p.bezierCurveTo(9,-6.3,2,-6.85,-11,r-1.2),p.lineTo(-13,r+.85),p.bezierCurveTo(-1,r*.45+5.7,9,6.1,16,0),p.closePath(),s.save(),s.translate(-2.9,3.4),s.fillStyle="#002f405f",s.fill(p),s.fill(l),s.restore(),s.fillStyle=h,s.fill(l);for(let d of[-1,1])s.save(),s.scale(1,d),s.rotate(.12*d*Math.cos(o)),re(s,"M-6 1 Q-10 4.4 -9 5.1 L-3 2Z",h),re(s,"M5 2 Q2 6.5 -2 7.1 L.5 3Z",h),s.restore();let f=s.createLinearGradient(0,-5,0,5);for(let[d,g]of[[0,n],[.22,i],[.37,a],[.57,i],[.82,n],[1,"#164352"]])f.addColorStop(d,g);s.fillStyle=f,s.fill(p),s.save(),s.clip(p);for(let d=0;d<9;d++){let g=-11+d*2.1;s.strokeStyle="#0a304a4a",s.lineWidth=.45,s.beginPath(),s.moveTo(g,-5),s.quadraticCurveTo(g+2,0,g-1,5),s.stroke()}s.strokeStyle=n,s.lineWidth=1.15,s.beginPath(),s.moveTo(-13,r),s.quadraticCurveTo(2,0,14,.2),s.stroke(),s.strokeStyle="#ffffffb5",s.lineWidth=.65,s.beginPath(),s.moveTo(-12,r-1),s.quadraticCurveTo(0,-2.4,10,-2.25),s.stroke(),re(s,"M6 -5 Q4 .4 7 4 Q8 1 6 -5","#173d4b6e"),s.restore();for(let d of[-1,1])G(s,10.4,d*2.18,1.3,1.01,a),G(s,10.6,d*2.28,.91,.8,"#072638");return s.canvas}function qt(e){let t=Fe(344,260);t.translate(172,130),t.scale(4,4);let[s,n,i,a,h,o]=e;t.save();let r="M36 0 Q17 -13 -27 -8 Q-34 -7 -34 0 Q-34 7 -27 8 Q17 13 36 0Z";t.translate(-3,4),re(t,r,"#06344291"),t.restore(),re(t,r,n),t.save(),t.scale(.97,.88),re(t,r,s),t.restore(),t.save(),t.transform(1,0,-.42,1,0,0);for(let l=0;l<3;l++)t.fillStyle=l===2?a:n,t.fillRect(4+l*4,-6.6,3,13.2);t.restore(),re(t,"M-30 -5 L-13 -6 L-13 6 L-30 5Z","#12313d"),t.fillStyle="#cc8847",t.fillRect(-32,-.21,65,.42),G(t,23,0,2.4,2.4,a),t.lineCap="round",t.lineJoin="round";let c=(l,p,f)=>{t.strokeStyle=f,t.lineWidth=p,t.beginPath();for(let[d,g]of l)t.lineTo(d,g);t.stroke()};return t.save(),t.translate(-3.7,4),c([[-19,-1],[-7,4],[-3,1],[5,-5],[12,0]],5,"#07334675"),G(t,0,2,12,6,"#07334675"),t.restore(),c([[-19,0],[-11,5],[-6,2],[4,-5],[12,0]],4.1,h),c([[-13,4],[-6,.8],[2,-3]],6.2,"#202647"),c([[3,-3],[1,-11],[-9,-16],[-13,-17]],2.9,h),c([[4,3],[10,11],[16,14],[20,14]],2.9,h),c([[1,-7],[4,-3],[6,5]],5.4,i),G(t,0,.4,9.2,5.8,i,-.21),G(t,-.2,-1.55,6.4,2.8,a,-.21),G(t,7,-1.8,4.6,4.3,h),G(t,6,-2.45,4.3,4.1,o),G(t,7.1,-4.1,2.2,.95,"#ffddd86c"),t.canvas}function js(e,t,s,n,i,a){let h=ye(6738+a);e.save(),e.translate(t,s),e.rotate(n);for(let o=0;o<144;o++){let r=(h()+i*.016)%1,c=o%2===0?1:-1,l=c*(7+19*r+(h()-.5)*(4+r*19));e.globalAlpha=(1-r)*(.28+h()*.66),G(e,13-r*109,l,.8+h()*4.3,.4+h()*1.5,"#eafffc",-.27*c)}e.globalAlpha=.81;for(let o of[-1,1])e.save(),e.scale(1,o),re(e,"M30 3 Q6 7 -15 15 Q4 10 30 3","#f0fffb"),re(e,"M-8 10 Q-18 13 -39 23 Q-30 17 -8 10","#c9fffb"),e.restore();e.restore()}function st(e,t,s){let n=e[Math.min(t,e.length-1)],i=e[Math.max(0,t-1)],a=e[Math.min(t+1,e.length-1)],h=s*2;return{x:n[h]*960,y:n[h+1]*540,heading:Math.atan2((a[h+1]-i[h+1])*540,(a[h]-i[h])*960)}}function Ot(e,t,s){let n=Fe(t,s);return n.imageSmoothingQuality="high",n.drawImage(e,0,0,t,s),n.canvas}function Dt(){let e=Lt.map((o,r)=>Array.from({length:12},(c,l)=>Ms(r,l))),t=e.map(o=>o.map(r=>Ot(r,44,24))),s=t.map(o=>o.map(r=>Ot(r,16,9))),n=[qt(["#fff6d8","#f48436","#d64b2d","#ffa24d","#a95838","#352229"]),qt(["#d0f6fc","#6a58cc","#5f4be6","#b0a3ff","#bd7849","#1b1833"])];function i(o,r,c,l,p){let f=c-1,d=l?1.35:L(13/Math.sqrt(r.count),.24,.96)*(.68+f*7%13*.032),g=Math.hypot(r.vx[f],r.vy[f]),y=(f*5+Math.floor(r.step*(.81+f%7*.053)))%12,S=l?4:f%13===0?3:f%3,A=g===0?0:Math.atan2(r.vy[f],r.vx[f]);o.save(),o.translate(r.x[f],r.y[f]),o.rotate(A);let b=d*p,v=b<=.42?s:b<=1.28?t:e;o.drawImage(v[S][y],-20*d,-11*d,40*d,22*d),o.restore()}function a(o,r,c){let l=o.getTransform().a;for(let p=1;p<=r.count;p++)p!==c&&i(o,r,p,!1,l);i(o,r,c,!0,l)}function h(o,r,c){for(let l of[0,1]){let{x:p,y:f,heading:d}=st(r,c,l);js(o,p,f,d,c,l),o.save(),o.translate(p,f),o.rotate(d),o.drawImage(n[l],-43,-32.5,86,65),o.restore()}}return{paintSchool:a,paintRiders:h}}function Cs(e,t,s,n,i){let a=Math.min(e/960,t/540)*(i?2.45:1),h=i?s.x[n-1]:960/2,o=i?s.y[n-1]:540/2,r=(f,d,g)=>g*a<d?(d-g*a)/2:L(d/2-f*a,d-g*a,0),c=r(h,e,960),l=r(o,t,540);return{scale:a,left:c,top:l,project:(f,d)=>[c+f*a,l+d*a],w:e,h:t}}function ke(e,t,s,n=1){e.lineWidth=n,e.strokeStyle=s,e.beginPath();for(let[i,a]of t)e.lineTo(i,a);e.stroke()}function ce(e,t,s,n,i,a){e.strokeStyle=i,e.lineWidth=a,e.beginPath(),e.arc(t,s,n,0,Math.PI*2),e.stroke()}function Fs(e,t,s,n){let{radius:i,cell:a}=n,h=s-1,o=Se(i,a),r=Math.floor(t.x[h]/a)*a,c=Math.floor(t.y[h]/a)*a;e.save(),e.beginPath(),e.rect(0,0,960,540),e.clip();for(let l=0;l<960;l+=a)ke(e,[[l,0],[l,540]],"#c7f6fa73");for(let l=0;l<540;l+=a)ke(e,[[0,l],[960,l]],"#c7f6fa73");e.fillStyle="#f8ec7737",e.fillRect(r-o*a,c-o*a,(o*2+1)*a,(o*2+1)*a),e.fillStyle="#ffb84761",e.fillRect(r,c,a,a),e.strokeStyle="#ffdd8d",e.lineWidth=1.8,e.strokeRect(r-o*a,c-o*a,(o*2+1)*a,(o*2+1)*a),e.restore()}function Pt(e,[t,s],[n,i],a){let h=Math.atan2(i-s,n-t),o=Math.min(9,Math.hypot(i-s,n-t)*.3);if(o<.4)return;e.save(),e.translate(t,s),e.rotate(h);let r=Math.hypot(n-t,i-s);ke(e,[[0,0],[r,0]],"#04293e",4.8),ke(e,[[0,0],[r,0]],a,2.9),e.beginPath(),e.moveTo(r+1,0),e.lineTo(r-o,-o*.58),e.lineTo(r-o,o*.58),e.fillStyle=a,e.fill(),e.restore()}function Oe(e,t,s,n,i,a,h,o){if(n<-5||i<-5||n>t.w+5||i>t.h+5)return;e.font=(t.w<450?"bold 11px ":"bold 13px ")+"DM Sans, sans-serif";let r=Math.ceil(e.measureText(s).width)+18,c=24,l=[];for(let b of[1,-1]){let v=L(i+b*h-c/2,4,t.h-c-4);for(let w of[0,1,-1]){let T=L(n-r/2+w*(r*.6+9),4,t.w-r-4);l.push([T,v,r,c])}}let p=l.find(([b,v])=>!o.some(([w,T,M,E])=>b+r>w-3&&b<w+M+3&&v+c>T-3&&v<T+E+3));if(!p)return;let[f,d]=p;o.push(p),e.lineCap="round";let g=d>i?d:d+c,y=f+r/2,S=Math.atan2(g-i,y-n),A=[n+10*Math.cos(S),i+10*Math.sin(S)];ke(e,[A,[y,g]],"#043440db",3.2),ke(e,[A,[y,g]],a,1.5),e.beginPath(),e.roundRect(f,d,r,c,7),e.fillStyle="#062b3af7",e.fill(),e.strokeStyle=a,e.lineWidth=1.3,e.stroke(),e.textAlign="center",e.textBaseline="middle",e.fillStyle=a,e.fillText(s,f+r/2,d+c/2+.6)}function Rs(e,t,s,n){let{fish:i,config:a,trace:h,watch:o,follow:r,showRange:c,forces:l,other:p,showLabels:f=!0}=n,d=i-1,[g,y]=t.project(s.x[d],s.y[d]),S=a.radius*t.scale,A=Math.max(12,t.scale*27),b=t.reserved;if(b.push([g-12,y-12,24,24]),p)for(let w=0;w<p.count;w++){if(s.x[w]===p.x[w]&&s.y[w]===p.y[w])continue;let[T,M]=t.project(p.x[w],p.y[w]),[E,C]=t.project(s.x[w],s.y[w]);ke(e,[[E,C],[T,M]],"#ffe89bab",1.5),ce(e,T,M,w===d?A:4,"#ffe89b",1.45)}if(c&&o){e.setLineDash([4,3]),ce(e,g,y,S,"#073345bd",3.6),ce(e,g,y,S,"#fbfff4",1.65),e.setLineDash([]);for(let{id:w}of o.neighbours){let[T,M]=t.project(s.x[w-1],s.y[w-1]);ke(e,[[g,y],[T,M]],"#d6fff999",1),ce(e,T,M,r?6:4,"#b5ffed",2)}}if(o?.omitted&&r){let w=o.omitted.id,[T,M]=t.project(s.x[w-1],s.y[w-1]);ce(e,T,M,Math.max(7,t.scale*8),"#b5ffed",1.5),Oe(e,t,String(w),T,M,"#b5ffed",M>y?32:-32,b)}if(!o?.omitted&&c&&r&&i===17&&s.step===0&&a.count<=256&&a.layout==="lagoon")for(let w of[6,23]){let T=w-1,[M,E]=t.project(s.x[T],s.y[T]),C=o.neighbours.some(Z=>Z.id===w);ce(e,M,E,Math.max(7,t.scale*8),C?"#b5ffed":"#f7fcff",1.5),Oe(e,t,String(w),M,E,C?"#b5ffed":"#f7fcff",w===6?-28:25,b)}if(c||(ce(e,g,y,A,"#153342ad",4),ce(e,g,y,A,"#ffe7ac",1.8)),n.candidate&&n.candidate!==i){let w=n.candidate-1,[T,M]=t.project(s.x[w],s.y[w]);ce(e,T,M,Math.max(8,t.scale*16),"#f7fcff",1.5),Oe(e,t,"23",T,M,"#f7fcff",Math.max(t.scale*37,32),b)}if(l&&o){let w=Math.min(70,t.scale*50);e.setLineDash([4,3]),Pt(e,[g,y],[g+w*o.old[0],y+w*o.old[1]],"#e8faff"),e.setLineDash([]),Pt(e,[g,y],[g+w*o.now[0],y+w*o.now[1]],"#ffd075")}if(!f)return;let v=Math.max(A+21,t.w>480?53:36);Oe(e,t,"Fish "+i,g,y,"#ffe6a3",y<v+10?v:-v,b);for(let w of[0,1]){let T=st(h.frames,s.step,w),[M,E]=t.project(T.x,T.y),C=Math.max(t.scale*35+13,33);Oe(e,t,w?"B":"A",M,E,w?"#dbd3ff":"#ffceab",E+C>t.h-16?-C:C,b)}}function Ht(e){let t=e.getContext("2d",{alpha:!1}),s=Nt(),n=Dt(),i=[...e.parentElement.querySelectorAll(".camera,.expand,.map-key")],a;function h(r,c){let l=Math.max(e.clientWidth,2),p=Math.max(e.clientHeight,2),f=Math.min(2,window.devicePixelRatio||1);(e.width!==Math.round(l*f)||e.height!==Math.round(p*f))&&(e.width=Math.round(l*f),e.height=Math.round(p*f)),a=Cs(l,p,r,c.fish,c.follow),a.reserved=c.showLabels===!1?[]:i.map(d=>[d.offsetLeft,d.offsetTop,d.offsetWidth,d.offsetHeight]),t.setTransform(e.width/l,0,0,e.height/p,0,0),t.fillStyle="#064056",t.fillRect(0,0,l,p),t.save(),t.translate(a.left,a.top),t.scale(a.scale,a.scale),s(t,r.step/30),c.showGrid&&Fs(t,r,c.fish,c.config),n.paintSchool(t,r,c.fish),n.paintRiders(t,c.trace.frames,r.step),t.restore(),Rs(t,a,r,c)}function o(r,c,l){let p=0,f=27;for(let d=0;d<r.count;d++){let[g,y]=a.project(r.x[d],r.y[d]),S=Math.hypot(c-g,l-y);S<f&&(p=d+1,f=S)}return p}return{draw:h,nearest:o}}var ze=()=>new Promise(e=>requestAnimationFrame(e));async function Bt(e,t,s,n,i){let a=He(t),h=[],o=[],r=[],c=Math.min(15,s.frames.length),l=X(a,s.frames[0],t,e);n(l.next);let p=await ze();for(let f=0;f<c;f++){if(!i())return null;let d=X(a,s.frames[f],t,e);a=d.next,h.push(a),r.push(d.checks),n(a);let g=await ze();o.push(g-p),p=g}return{states:h,intervals:o,checks:r}}async function zt(e,t,s,n,i){n("Full search");let a=await Bt("all",e,t,s,i);if(!a||!i())return null;n("Grid search");let h=await Bt("grid",e,t,s,i);if(!h||!i())return null;let o=c=>({...Rt(c.intervals),gaps:c.intervals,checks:c.checks[0]}),r=null;for(let c=0;c<a.states.length&&!r;c++)r=je(a.states[c],h.states[c]);return{mismatch:r,all:o(a),grid:o(h)}}var Ut=()=>({title:"Both players agree",text:"Remove one input from the second player. Gold circles will mark its changed fish."});function Es(e){return{...be,count:e===4?2048:be.count,layout:e===6?"channel":"lagoon"}}function Ws(e){let t=2166136261;for(let s of JSON.stringify(e))t=Math.imul(t^s.charCodeAt(0),16777619);return(t>>>0).toString(16).padStart(8,"0")}function Yt({begin:e,loaded:t}){let s=m("cove"),n=Ht(s),i=m("track"),a=1,h="predict",o,r,c,l,p,f,d,g=!1,y=!1,S=!1,A=!1,b=!1,v=0,w=!1,T,M="",E="",C=17,Z,ue=1,pe=9;function q(){b=!1,v++,cancelAnimationFrame(T),m("busy").hidden=!0,m("play").innerHTML=J("play"),m("play").setAttribute("aria-label","Play"),m("play").title="Play"}function ae(u){m("busy").hidden=!u,W("busy",u)}function O(){let u=c.current,k=u.step,x=k<r.frames.length,j=X(u,r.frames[k]??null,o,"grid",d),F=j.watch;if(a===2&&h!=="predict"&&x&&F.neighbours.length){let Le=F.neighbours.find(ne=>ne.id===pe)??F.neighbours.find(ne=>ne.crowded)??F.neighbours[0];F.omitted=kt(u,r.frames[k],o,d,Le.id)}let _=l?.current.step===k?l.current:null;n.draw(u,{fish:d,config:o,trace:r,watch:F,follow:g,showRange:y,showGrid:S,forces:A&&x,other:h==="predict"?null:_,candidate:a===1&&h==="predict"&&!w?23:null}),i.value=k,i.setAttribute("aria-valuetext","State "+k+" of "+r.frames.length),W("tick",k),W("clock",(k/30).toFixed(2)+" s"),W("map-key",ie(u.count)+" fish"),m("back").disabled=k===0,m("forward").disabled=!x;let xe=h!=="predict";if(m("experiment")&&(a===1||a===2)){let Le=d===17&&k===0&&!w,ne=a===1?"Compare its neighbours at radii 47 and 48. Only fish farther than 47 and at most 48 units away change the count.":x?"Read its starting speed and check the pushes at this step. A different fish may have different neighbours.":"Step back once to see the pushes that led to this state.";W("experiment",Le?oe[a-1].try:"Following Fish "+d+" at state "+k+". "+ne+" Choose Restore starter race to return to Fish 17 at state 0.")}let $e="Fish "+d+" at ("+u.x[d-1]+", "+u.y[d-1]+"). ";W("description",$e+"Rider A wears orange. Rider B wears purple. "+(xe?F.neighbours.length+" fish in range. Starting speed ("+F.old.join(", ")+").":"Choose a prediction to inspect this step.")),W("fish-prompt",xe?"Choose another fish on the map or by number.":"Pick a fish in the water or enter its number."),m("wide").setAttribute("aria-pressed",String(!g)),m("follow").setAttribute("aria-pressed",String(g)),m("range").setAttribute("aria-pressed",String(y)),m("grid").setAttribute("aria-pressed",String(S)),m("vectors").setAttribute("aria-pressed",String(A)),m("follow").innerHTML=J("focus")+"Follow "+d,document.activeElement!==m("selected")&&(m("selected").value=d),Tt({unit:a,state:u,config:o,stats:j,mode:h,report:f,beforeLast:x,trial:p})}function Ie(){let u=m("instruments");u&&(u.innerHTML=xt(a,o,r.frames.length,C,w)),m("inspection").hidden=h==="predict",O()}function te({settings:u=Es(a),race:k=It(),selected:x=17,source:j=""}={}){q(),o=u,r=k,d=x,c=new Ce(r,o),p=null,f=Ut(),l=null,se(),w=!!j,M=j,E=w?Ws(r):"",C=Math.min(r.frames.length-1,17),pe=9,ue=o.push||1,fe()}function fe(){i.max=r.frames.length,m("selected").max=o.count;let u=Z?"This lesson uses the starter. Return to lesson 5 or 6 to resume your imported race.":"Starter race. In Replay Booth choose Coast path, then import the riders file here. You can also open a saved coast.",k=r.frames.length;W("file-note",w?M+" \xB7 "+k+(k===1?" input":" inputs")+" at 30 Hz. Files stay on this device.":u),Ie()}function $(u,k=!1){if(q(),a=u,h="predict",se(),!(k||w&&a>=5)){if(w&&(Z={trace:r,config:o,run:c,second:l,report:f,trial:p,fish:d,sourceName:M,traceId:E,missing:C}),a>=5&&Z){({trace:r,config:o,run:c,second:l,report:f,trial:p,fish:d,sourceName:M,traceId:E,missing:C}=Z),Z=null,w=!0,fe();return}te()}}function se(){let u=h!=="predict";y=u&&[1,3].includes(a),S=u&&a===3,A=u&&a===2,g=u&&[1,2,3].includes(a)}function me(u){let k=h==="predict";h=u,h==="predict"&&!k&&!w&&te(),(h==="predict"||k)&&se(),Ie()}function Ne(u,k){q(),o={...o,[u]:k},d=Math.min(d,o.count),m("selected").max=o.count,c=new Ce(r,o),l=null,p=null,f=Ut(),W(u+"-value",k),u==="push"&&W("toggle-push",k?"Remove both pushes":"Restore rider push"),O()}async function qe(u,k){let x=performance.now();for(;k===v;){let j=u.next();if(j.done)return j.value;performance.now()-x<18||(ae("Replaying state "+j.value),await ze(),x=performance.now())}return null}async function ge(u,k=l){q();let x=v,j=L(u,0,r.frames.length),F=await qe(c.seek(j,!1),x);if(!F||x!==v)return!1;let _=k?await qe(k.seek(j,!1),x):null;return x!==v?!1:(c.current=F,k&&(k.current=_),l=k,ae(""),O(),!0)}function os(){if(e(),b){q();return}q(),c.current.step===r.frames.length&&(c.current=c.saved.get(0),l&&(l.current=l.saved.get(0))),b=!0;let u=v,k=c.current.step,x=performance.now();m("play").innerHTML=J("pause"),m("play").setAttribute("aria-label","Pause"),m("play").title="Pause";function j(F){if(!b||u!==v)return;let _=Math.min(r.frames.length,k+Math.floor(Math.max(0,F-x)*30/1e3));if(c.current.step<_){let xe=Math.min(_,c.current.step+2);for(;c.current.step<xe;)c.step(c.current),l&&l.step(l.current);O()}if(c.current.step>=r.frames.length){q();return}T=requestAnimationFrame(j)}T=requestAnimationFrame(j)}async function at(u){if(q(),!Number.isInteger(u)||u<0||u>=r.frames.length)throw new Error("Choose a whole input number between 0 and "+(r.frames.length-1)+".");let k=v,x=await qe(c.seek(u,!1),k);if(!(!x||k!==v))return ae(""),{token:k,first:Ct(x,r.frames[u],o)}}async function Ve(u,k=null,x=!0){let j=await at(u).catch(ne=>V(ne.message));if(!j||j.token!==v)return;let{first:F,token:_}=j;C=u;let xe=new Ce(r,o,u),$e=u-u%ve;for(let[ne,ls]of c.saved)ne<=$e&&xe.saved.set(ne,ls);!await ge(k??Math.min(u+31,r.frames.length),xe)||_+1!==v||(F&&x&&(d=F.id),f={active:!0,first:F,title:F?"First split at state "+F.step:"No change at state "+(u+1),text:F?"First difference after missing input "+u+". Fish "+F.id+" has "+F.key+" = "+F.left+" with both riders and "+F.right+" without them. Gold circles follow changed fish on the second screen.":"No fish changed after input "+u+" was dropped. Equal states and equal later inputs stay equal. Try an input closer to the school."},O())}async function rs(){if(!l)return;q();let u=l.drop-l.drop%ve,k=Math.min(r.frames.length,Math.max(l.drop+1,c.current.step)),x=v,j=await qe(Ft(l.saved.get(u),r,o,k),x);if(!j||x!==v)return;let F=await qe(c.seek(k),x);if(!F||x!==v)return;let _=je(F,j);if(ae(""),_){V("Replay still differs at fish "+_.id+".");return}f={title:"Rejoined at state "+k,text:"Restored state "+u+", then used inputs "+u+" to "+(k-1)+". All "+ie(o.count*4)+" position and speed values agree after "+(k-u)+" steps."},l=null,O()}async function as(){q();let u=v,x=await zt(o,r,j=>n.draw(j,{config:o,trace:r,fish:d,showLabels:!1}),ae,()=>u===v);if(!x||u!==v){O();return}p=x,ae(""),O(),W("status","Timing complete. "+p.grid.above+" grid gaps exceeded the budget.")}async function is(u){if(!u)return;q();let k=v;try{if(u.size>tt)throw new Error("This file is larger than 600 KB.");let x=Mt(await u.text());if(k!==v)return;let j=x.drop!==null||a===5?5:6;V(""),Z=null,te({settings:x.config,race:x.trace,selected:x.fish,source:u.name}),x.drop!==null&&(C=x.drop),t(j,j===5&&x.drop===null?"predict":"inspect"),x.drop===null?await ge(x.tick):await Ve(x.drop,x.tick,!1)}catch(x){let j=x instanceof TypeError?"In Replay Booth, open the replay and choose Coast path. Import the riders file here, or choose a saved coast. ":"";V(j+x.message)}}function hs(u){t(u,u===5&&w&&!l?"predict":"inspect")}function it(u){if(!Number.isInteger(u)||u<1||u>o.count){m("selected").value=d,V("Pick a fish from 1 to "+o.count+".");return}u!==d&&e(),d=u,m("selected").value=d,O()}function ht(){return{unit:a,fish:d,tick:c.current.step,drop:l?.drop??null,config:o,trace:r,traceId:E,missing:C}}let U=(u,k)=>m(u).addEventListener("click",k);U("play",os),U("back",()=>{e(),ge(c.current.step-1)}),U("forward",()=>{e(),ge(c.current.step+1)}),U("reset",()=>ge(0)),i.oninput=()=>{let u=Number(i.value);e(),ge(u)},U("follow",()=>{g=!0,O()}),U("wide",()=>{g=!1,O()}),U("range",()=>{let u=!y;e(),y=u,O()}),U("vectors",()=>{let u=!A;e(),A=u,O()}),U("grid",()=>{let u=!S;e(),S=u,O()}),U("expand",()=>{let u=m("stage").classList.toggle("big");m("expand").setAttribute("aria-pressed",String(u)),m("expand").setAttribute("aria-label",u?"Shrink the scene":"Expand the scene");for(let k of[document.querySelector(".mast"),m("activity"),...document.querySelectorAll(".viewer > :not(#stage)")])k.inert=u;O()}),window.addEventListener("keydown",u=>{u.key==="Escape"&&m("stage").classList.contains("big")&&m("expand").click()}),s.addEventListener("click",u=>{let k=n.nearest(c.current,u.offsetX,u.offsetY);k&&it(k)}),m("selected").onchange=u=>it(Number(u.target.value)),m("inspection").addEventListener("change",u=>{u.target.id==="omit"&&(q(),pe=Number(u.target.value),O(),m("omit")?.focus({preventScroll:!0}))}),m("inspection").addEventListener("focusin",u=>{u.target.id==="omit"&&q()}),U("load",()=>{q(),m("import").click()}),m("import").onchange=u=>{is(u.target.files[0]),u.target.value=""},U("save",()=>{q(),Me("living-coast.json",jt(ht()))}),U("export",()=>Me("riders.json",JSON.stringify(r))),U("restart",()=>{let u=w;te(),u&&t(a,h),V("")}),m("task").addEventListener("input",u=>{if((u.target.id==="miss"||w&&u.target.name==="answer")&&q(),u.target.id==="miss"&&u.target.validity.valid&&(C=u.target.valueAsNumber),["count","layout","cell","radius","push"].includes(u.target.id)){let k=u.target.id;Ne(k,k==="layout"?u.target.value:Number(u.target.value))}}),m("task").addEventListener("click",u=>{switch(u.target.closest("button")?.id){case"toggle-push":o.push&&(ue=o.push),Ne("push",o.push?0:ue),m("push").value=o.push;break;case"measure":as();break;case"compare-race":hs(a===5?6:5);break;case"preview-input":if(!m("miss").reportValidity())return;ge(C),m("stage").scrollIntoView({block:"nearest"});break;case"drop":if(!m("miss").reportValidity())return;e(),Ve(C);break;case"jump":f.first&&ge(f.first.step);break;case"restore":rs();break}}),document.addEventListener("visibilitychange",()=>{document.hidden&&q()}),new ResizeObserver(()=>{c&&O()}).observe(s);function cs(){let u=Et(c.current,r,o,d,p);Me("coast-step.json",JSON.stringify(u,null,2))}return{setLesson:$,setMode:me,snapshot:ht,pause:q,captureStep:cs,compareInput:at,dropInput:Ve}}function Kt(e){let t=s=>N(s).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/`([^`]+)`/g,"<code>$1</code>");return e.trim().split(/\n\n+/).map(s=>{if(s.startsWith("# "))return"";if(s.startsWith("## "))return"<h2>"+t(s.slice(3))+"</h2>";if(s.startsWith("```"))return'<pre tabindex="0"><code>'+N(s.split(`
`).slice(1,-1).join(`
`))+"</code></pre>";let n=s.match(/^!\[([^\]]+)\]\(figures\/([a-z0-9-]+\.svg)\)$/);return n?'<figure><div class="diagram" tabindex="0" role="region" aria-label="Lesson diagram"><img src="./lessons/figures/'+n[2]+'" alt="'+N(n[1])+'"></div><button class="outline" data-zoom aria-expanded="false">Enlarge diagram</button></figure>':"<p>"+t(s.replaceAll(`
`," "))+"</p>"}).join("")}function Gt(e){return'<p>Write the six rules behind the inspector. The supplied rider trace is ready to play. The starter includes a deliberate mistake in each rule.</p><h3>1. Keep the two files together</h3><p>Use the <code>project</code> folder in this course, or save both files below in an empty folder. Use Node.js 22 or later. No packages are needed.</p><div class="links"><a href="./project/rules.mjs" download>rules.mjs</a><a href="./project/check.mjs" download>check.mjs</a><a href="./project/race.json" download>Starter race</a></div><h3>2. Repair <code>'+oe[e-1].fn+'</code></h3><p>Open <code>rules.mjs</code> in a text editor. Change this function and save. In a terminal open that same folder, then run the following command.</p><pre tabindex="0">node check.mjs '+e+'</pre><p>Use <code>--assisted</code> after the number if you used the guide, an answer or an assistant. Each run keeps your source, test inputs and results in the local <code>.attempts</code> folder. Keep it private.</p><h3>3. Test your repair</h3><p>On a miss, compare the input and the returned value with the rule in the named section. Fix the cause and run again. Run <code>node check.mjs</code> to test all six.</p><h3>4. Test this fish</h3><p>Save a test case from the selected fish at this step. Put it beside the two scripts. The file uses your measured grid times if the lab still has the results. Changing the race or its settings clears the results. Without them, the file uses sample gaps.</p><button class="outline cta" id="capture-step">'+J("download")+'Capture this step</button><pre tabindex="0">node check.mjs '+e+' coast-step.json</pre><p>Use <strong>Import race</strong> to bring the supplied race into this lab. The live model remains the reference while you work on your local rules.</p><button class="outline cta" data-open="guide">'+J("guide")+"Open the field guide</button>"}var Qt=/^Hint on ([pat][1-6]b?) · /;function Zt(e){return e.startsWith("p")?"the prediction":e.startsWith("a")?e.endsWith("b")?"the practice repair":"the practice case":e.endsWith("b")?"the repair for the new case":"the new case"}function Jt(e){return N(String(e).replace(Qt,(t,s)=>"Hint on "+Zt(s)+" \xB7 "))}function Vt(e){let t=e.help.map(s=>{let n=String(s).match(Qt)?.[1];return String(s).startsWith("Hint on input ")?s.split(" \xB7 ")[0]:n?n===e.key?"Hint on this question":"Earlier hint on "+Zt(n):s});return[...new Set(t)].join(" \xB7 ")}function $t(e){let t=e.entries.slice().reverse().map(s=>{let n="Lesson "+we(s.unit)+" \xB7 "+N(new Date(s.at).toLocaleString());if(s.type==="help")return"<article><h3>"+n+"</h3><p>Help \xB7 "+Jt(s.note)+"</p></article>";let i=s.help?.length?"Help in this lesson \xB7 "+s.help.map(Jt).join(" / "):"No prior help recorded in this lab.";return"<article><h3>"+n+"</h3><p>"+N(s.prompt)+"</p><p>"+N(s.kind)+" \xB7 Attempt "+N(s.try)+" \xB7 "+N(s.answer)+"</p><p>Expected answer \xB7 "+N(s.expected)+". "+N(s.explanation)+'</p><p class="note">'+i+"</p></article>"});return'<p>The first answer stays here with every revision. This browser keeps the log on this device. Race files do not include it.</p><button class="outline cta" id="save-log">'+J("download")+"Download log</button>"+(t.join("")||"<p>Make a prediction to start a record.</p>")}function Re(e,t){let s=m("drawer");m("drawer-title").textContent=e,m("drawer-body").innerHTML=t,s.open||s.showModal(),s.scrollTop=0,m("close").focus()}for(let e of document.querySelectorAll("[data-icon]"))e.insertAdjacentHTML("afterbegin",J(e.dataset.icon));var _t;try{_t=window.localStorage}catch{}var Q=ft(_t),Xt=new Set,Ge=new Map,I=1,le="predict",D="prediction",de="",nt=0,We=()=>oe[I-1],B=Yt({begin:qs,loaded:Os}),Ye=m("chapter");Ye.innerHTML=oe.map((e,t)=>'<option value="'+(t+1)+'">'+we(t+1)+" \xB7 "+e.title+"</option>").join("");function Ns(e){W("status",e)}function Je(e){let t=I+"-"+e;if(!Xt.has(t))try{Q.append({type:"help",unit:I,note:e}),Xt.add(t)}catch(s){V(s.message)}}function rt(){return I===5&&!!B.snapshot().traceId}function Qe(){if(le!=="predict"||!rt())return le+I;let{traceId:e,config:t}=B.snapshot();return"forecast-"+e+JSON.stringify(t)}function es(e){if(rt()){let{traceId:s,missing:n,config:i}=B.snapshot();Q.answers(5,"forecast").some(({scene:h})=>h.traceId===s&&h.missing===n&&JSON.stringify(h.config)===JSON.stringify(i))||Je(e+" on the imported race, input "+n);return}if(Q.answers(I,"prediction").length)return;let t=I===6&&B.snapshot().traceId?" (imported race)":"";Je(e+t)}function qs(){le==="predict"&&Ee("inspect",!1)}function ts(){Ye.value=I,m("chapter-name").innerHTML="<b>"+we(I)+" / 06</b>"+We().title,m("prev").disabled=I===1,m("next").disabled=I===oe.length,document.title=We().title+" \xB7 Build a Living Coast"}function ss(e){!Number.isInteger(e)||e<1||e>oe.length||(I=e,ts(),B.setLesson(I),Ee("predict",!1),V(Q.warning))}function Os(e,t){I=e,history.replaceState(null,"","#lesson-"+I),ts(),B.setLesson(I,!0),Ee(t,!1)}function Ee(e,t=!0){e!=="predict"&&es("Opened "+(e==="inspect"?"Inspect":"Apply")+" before predicting"),le=e,t&&B.pause();for(let n of document.querySelectorAll("[data-page]"))n.dataset.page===e?n.setAttribute("aria-current","step"):n.removeAttribute("aria-current");let s=Ge.get(Qe());if(s)de=s.key,D=s.kind,m("task").replaceChildren(...s.nodes),D==="forecast"&&m("miss").valueAsNumber!==B.snapshot().missing&&Ae("f5");else if(le==="predict"&&rt())D="forecast",Ae("f5");else if(le==="predict"){D="prediction";let n=Q.answers(I,D)[0];n?Ue(n):Ae("p"+I)}else if(le==="inspect"){let n=We();m("task").innerHTML="<h1>"+n.title+'</h1><p class="intro">'+n.task+'</p><div class="instrument"><p class="eyebrow" id="live-state"></p><h2 id="live-title"></h2><div class="instrument-controls" id="instruments"></div></div><p class="question" id="experiment">'+n.try+'</p><p class="body">'+n.principle+'</p><div class="buttons"><button class="primary" data-go="apply">Try a new case '+J("right")+'</button></div><button class="link" data-open="guide">Read the worked example</button>'}else{let n=Q.answers(I,"practice").at(-1);if(n?.correct){D="transfer";let i=Q.answers(I,D).at(-1);i?Ue(i):Ae("t"+I)}else D="practice",n?Ue(n):Ae("a"+I)}B.setMode(le),t&&Ke()}function Ke(){let e=m("task").querySelector("h1,h2");e&&(e.tabIndex=-1,e.focus({preventScroll:!0}),matchMedia("(max-width:870px)").matches&&m(le==="inspect"?"stage":"activity").scrollIntoView({block:"start"}))}function Ae(e){de=e;let t=e==="f5",{trace:s,missing:n}=B.snapshot(),i=t?Pe(n):Xe[e],a=We(),h=i.predict,o=e.endsWith("b"),r=h?a.headline:D==="transfer"?"Try a different case":o?"Try the repair":"Check the rule",c=t?'<p class="intro">Your imported race gives both riders\u2019 positions at each step. Riders push nearby fish away. Suppose one player misses both pushes for a step. State 0 comes before input 0.</p>':h?'<p class="intro">'+(I===6?"This question uses the starter school. ":"")+a.lead+"</p>":"",l=i.options?'<p class="question" id="prompt">'+i.prompt+'</p><fieldset aria-labelledby="prompt">'+i.options.map((p,f)=>'<label class="choice"><input type="radio" name="answer" value="'+f+'" required><span>'+N(p)+"</span></label>").join("")+"</fieldset>":'<label class="numeric question">'+N(i.prompt)+'<input type="text" name="answer" aria-describedby="answer-error" autocomplete="off" placeholder="Your number" required></label><p id="answer-error" class="note" role="alert" hidden></p>';m("task").innerHTML="<h1>"+r+"</h1>"+c+'<form id="answer-form">'+(t?et(s.frames.length,n)+'<button type="button" id="preview-input" class="outline">Show the school before this input</button>':"")+l+'<div class="buttons"><button class="primary" type="submit">'+(h?"Record prediction":"Check answer")+" "+J("right")+'</button><button id="hint" type="button" aria-controls="hint-text">'+J("hint")+'Hint</button></div></form><p class="hint" id="hint-text" role="status" hidden></p>'+(t?'<button type="button" class="link" id="drop">Drop input without predicting</button>':"")+(h?'<p class="subtle">This prediction is unscored. Follow only changes the view. Using Play, Range or Inspect before predicting records help.</p>':'<button class="link" data-open="guide">Review \u201C'+a.section+"\u201D</button>"),Ge.set(Qe(),{key:e,kind:D,nodes:[...m("task").children],hint:0}),t&&(m("answer-form").oninput=Ls)}function Ls(e){let t=m("miss");if(e.target!==t||!t.validity.valid)return;let s=Pe(t.valueAsNumber);W("prompt",s.prompt);for(let n of m("answer-form").querySelectorAll("[name=answer]"))n.checked=!1,n.nextElementSibling.textContent=s.options[n.value]}function Ue(e){let t=e,s=t.prediction?"Your prediction":t.correct?"Your answer fits":"Check the difference",n=(a,h)=>'<button data-action="'+a+'" class="primary">'+h+" "+J("right")+"</button>",i=()=>t.kind==="forecast"?n("inspect-forecast","Inspect this step"):t.prediction?n("inspect","Inspect this step"):t.correct?D==="practice"?n("transfer","Apply the idea"):I<6?n("next","Next lesson"):n("project","Open the project"):n("repair","Try a fresh case");m("task").innerHTML="<h1>"+s+'</h1><p class="body">'+N(t.prompt)+'</p><div class="result '+(t.correct||t.prediction?"":"repair")+'"><p class="eyebrow">Attempt '+t.try+"</p>"+(t.help.length?'<p class="note">'+N(Vt(t))+"</p>":"")+"<p>Your choice \xB7 <strong>"+N(t.answer)+"</strong></p><p>Result \xB7 <strong>"+N(t.expected)+"</strong></p><p>"+N(t.explanation)+"</p></div>"+i()+'<button class="link" data-open="guide">Review \u201C'+We().section+"\u201D</button>",de=t.key,Ns(s+". "+t.explanation)}function Ds(e,t){let s=m("answer-error");if(!s)throw t;s.hidden=!1,s.textContent=t.message;let n=e.elements.answer;n.setAttribute("aria-invalid","true"),n.oninput=()=>{n.removeAttribute("aria-invalid"),s.hidden=!0},n.focus({preventScroll:!0}),s.scrollIntoView({block:"center"})}async function Ps(e){e.preventDefault();let t=e.target;try{let s=new FormData(t).get("answer"),{tick:n,config:i,fish:a,traceId:h,trace:o,missing:r}=B.snapshot(),c={tick:n,config:i,fish:a},l;if(D==="forecast"){let y=await B.compareInput(r);if(!y||!t.isConnected)return;Object.assign(c,{traceId:h,inputs:o.frames.length,missing:r,first:y.first}),l=Pe(r,y.first)}let p;try{p=dt(de,s,l)}catch(y){return Ds(t,y)}let f=Q.answers(I,D),d=Q.assistance(I);D==="forecast"&&Q.answers(I,"prediction").length&&d.push("Saw the starter prediction result"),D==="prediction"&&Q.answers(I,"forecast").length&&d.push("Saw a result on an imported race"),f.length&&d.push("Saw feedback on an earlier case");let g=Q.append({type:"answer",unit:I,kind:D,...p,try:f.length+1,help:d,scene:c});Ge.delete(Qe()),V(""),Ue(g),Ke()}catch(s){V(s.message),e.target.elements.answer?.focus?.()}}function Hs(){let e=Ge.get(Qe()),t=lt(de),s=t[e.hint],n=D==="forecast"?"input "+B.snapshot().missing+" in an imported race":de;Je("Hint on "+n+" \xB7 "+s),m("hint-text").hidden=!1,W("hint-text",s),e.hint=(e.hint+1)%t.length,W("hint",e.hint?"Next hint":"First hint"),m("hint-text").scrollIntoView({block:"nearest"})}async function ot(e){B.pause();let t=++nt;if(e==="log"){Re("Logbook",$t(Q));return}if(e==="project"){es("Opened the project before predicting"),Re("Edit the project",Gt(I));return}Je("Opened the field guide");let s=we(I)+" \xB7 "+We().title;Re(s,"<p>Opening the local guide\u2026</p>");try{let n=await z("./lessons/"+we(I)+".md");if(!n.ok)throw new Error;let i=await n.text();if(t!==nt||!m("drawer").open)return;Re(s,Kt(i)+'<button class="primary" data-action="close">Return to the lab</button>')}catch{t===nt&&m("drawer").open&&Re(s,"<p>Open lessons/"+we(I)+".md from your local course folder.</p>")}}function Ze(e){history.pushState(null,"","#lesson-"+e),ss(e),window.scrollTo(0,0)}function ns(){let e=Number(location.hash.match(/^#lesson-([1-6])$/)?.[1]??1);ss(e)}window.addEventListener("popstate",ns);m("prev").onclick=()=>Ze(I-1);m("next").onclick=()=>Ze(I+1);Ye.onchange=()=>Ze(Number(Ye.value));m("task").addEventListener("submit",Ps);m("dismiss").onclick=()=>V("");for(let e of["guide","project","log"])m(e).onclick=()=>ot(e);m("close").onclick=()=>m("drawer").close();document.addEventListener("click",e=>{let t=e.target.closest("button");if(t){if(t.id==="hint"&&Hs(),t.hasAttribute("data-zoom")){let s=t.previousElementSibling,n=s.classList.toggle("zoom");t.setAttribute("aria-expanded",String(n)),t.textContent=n?"Fit diagram to page":"Enlarge diagram",n&&s.focus()}switch(t.id==="capture-step"&&B.captureStep(),t.id==="save-log"&&Me("coast-log.json",Q.exportText()),(t.dataset.page||t.dataset.go)&&Ee(t.dataset.page||t.dataset.go),t.dataset.open&&ot(t.dataset.open),t.dataset.action){case"close":m("drawer").close();break;case"inspect-forecast":{let{missing:s}=B.snapshot();Ee("inspect"),B.dropInput(s,s+1);break}case"inspect":Ee("inspect");break;case"project":ot("project");break;case"next":Ze(I+1);break;case"transfer":D="transfer",Ae("t"+I),Ke();break;case"repair":Ae(de.endsWith("b")?de.slice(0,-1):de+"b"),Ke();break}}});ns();})();
