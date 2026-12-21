(()=>{var Ut={"README.md":`# Build a Multiplayer Replay Booth

Two friends race paddleboards. Each sees their own board cross first.
Which picture can settle the result? You will compare both screens with
the **referee**, the part of the game that decides which strokes count.
Then you can fix a finish bell that rings twice for one win.

In the practice race, choose **Replay**, then **Finish**. The white ring
under each board has to reach the checked line, 18 metres from the start.
Keep the clock still and switch between **Screen A**, **Screen B** and
**Referee**. Which ring changes position?

## Open the course

**Downloaded browser edition.** Extract the whole ZIP. On Windows, use
**Extract All**. Open \`index.html\` in the extracted folder. The project ZIP
opens the race directly. In the full collection, choose **Settle the finish**
under **Build a Multiplayer Replay Booth**. Keep the files together. You can
use the lessons offline.

**FTL Studio.** In the folder with the extracted program, run
\`.\\ftl.exe play replay-booth\` in PowerShell on Windows or
\`./ftl play replay-booth\` in Terminal on macOS. If you installed \`ftl\`
as a command, run \`ftl play replay-booth\`. Keep that window open and
use the address it prints.

**Source files.** Node.js runs JavaScript in a terminal. To use the source
project, try \`node --version\` there. If you see \`v22\` or higher, you can
start a local server. This program on your computer serves the game to a browser. Otherwise use the browser edition above. From the
Replay Booth folder containing \`tools/\` run

\`\`\`sh
node tools/pair.mjs
\`\`\`

On that computer open [Replay Booth](http://127.0.0.1:8460/) to start in
**Replay**. The longer address printed by the server opens **Race** with
a relay for passing messages between riders. Stop the server with Ctrl+C.

## Check the same instant

In **Replay**, choose **Load practice race** if you see your own race.
**Finish** pauses at tick 236, when a screen first shows
a ring at the line. A **tick** is one step of the race. There are 30 each
second. At 236, Screen A says **At line** for A. What distance does the
referee still show for A?

The referee shows **0.53 m left**. Choose **First split** to find where
the screens first disagreed. Look for **A\u2019s prediction**. Screen A
guessed that an extra stroke would count. How far ahead did that put A?

| Tick 226 | Screen A | Screen B | Referee |
| --- | --- | --- | --- |
| A\u2019s position | 1696 cm | 1684 cm | 1684 cm |

The extra stroke adds 12 cm. We put that guess in the practice race on
the first tick A could paddle again. The referee\u2019s log has no stroke
there. It can\u2019t tell us whether A touched a key. Under **First tick across
the line**, check the **Referee** row to see when each crossing counted.

## Race a friend

Choose **Race**. A stroke adds speed. The paddle lights up when the rider
can take another stroke. Wait for the countdown and tap or press once per
stroke. Holding down a key does not repeat it.

- In **Solo**, press A or tap the orange paddle. Your opponent paddles
  every 24 ticks.
- For two riders on one keyboard choose **Shared device**. Press A for
  rider A and L for rider B. You can also tap the two paddles below the race.
- For two windows, start **Two screens** from the player or the local
  Replay Booth link above. Rider A chooses **Create room**, then **Open B
  window**. Keep both windows visible side by side. Once B joins, A chooses
  **Start race**. Only the active window gets your key presses.

For **two devices on one private network**, the optional Node.js relay
passes race messages between players in the same room. Run it on a
computer you control, only where you have permission to run a server.
Use a trusted network. The relay passes messages without encrypting them. It has no sign-in. Other people on that network can open the page. Anyone with
the room code can take an available seat.

Find the computer\u2019s address on the network both devices use. For Wi-Fi,
look for **IPv4 address** in the active Wi-Fi connection\u2019s details. It is
four numbers separated by dots. If you are unsure which address to use,
play on one device. From the Replay Booth folder run this command with
your address in place of the example.

\`\`\`sh
node tools/pair.mjs 192.168.1.23
\`\`\`

Open the address printed in the terminal on both devices, including
\`?relay=1\`. Choose **Race**, **Two screens**, then create a room on A
and enter A\u2019s six-character code on B. Choose **Join**. A chooses
**Start race**. The relay holds room connections in memory. It needs no
outside service. Stop it when you finish. If the devices cannot reach
each other, the shared-device and two-window modes still work locally.

In **Two screens**, B sends a press to A\u2019s window, which runs the referee.
Once the press arrives, the referee checks on the next step whether B can
paddle. Only strokes that count leave marks on the replay. B waits for
an **update**, a message with new positions. A live race can show a late
picture. Only the practice race guesses an extra stroke.

Each window records the pictures it draws, called **frames**. A missing
frame cannot tell you whether an update arrived. Each window times draws
from its own start. Use the practice race to compare exact delays.

## Build the six rules

Choose **Lessons** and pick any chapter. Make a prediction and choose
**Check answer** to open the illustrated guide. Under **Build** use the menus
to change a function and **Check rule** to test it. **Apply** gives you a
different case.

To type JavaScript, extract the Replay Booth **Project ZIP**. Its
[starter folder](starter/README.md) has six unfinished functions.
For lesson 1 edit \`position\` in \`starter/rules.mjs\`. Run the first check
from the folder containing \`starter/\` using Node.js 22 or later.

\`\`\`sh
node starter/check.mjs 1
\`\`\`

| Chapter | What to build |
| --- | --- |
| [01 \xB7 Rewind a stroke](lessons/01.md) | Carry a position from one step to the next. |
| [02 \xB7 Trace a freeze](lessons/02.md) | Separate a late update from a late frame. |
| [03 \xB7 Settle a finish](lessons/03.md) | Judge two recorded crossings, including a tie. |
| [04 \xB7 Undo a prediction](lessons/04.md) | Go back to a save before the mistaken stroke and replay the strokes that counted. |
| [05 \xB7 Ring the bell once](lessons/05.md) | Remember which confirmed finishes have sounded. |
| [06 \xB7 Reopen both screens](lessons/06.md) | Restore the newest visible update and investigate a fresh race. |

For lesson 5, choose **Bell** in the practice replay. A game may repeat
a result if it gets no reply. The confirmations at 238 and 244 both name
\`finish:1\`. How many wins does that announce?

Check a rule, then move the clock to compare your last submitted version
with the practice race. The **Notebook** keeps submissions, earlier tries
and hints in this browser for this address. **Save notebook** downloads the
history. **Save my rules** downloads your latest submitted functions. A
rule you have yet to try uses the starter version. If storage fails you can
choose to work in this tab only. Download before closing or changing the
local address.

## Take a race with you

After a race choose **Review race**. **Save replay** downloads a JSON file
with the accepted presses, each screen\u2019s timing, any recorded prediction
and the finish events. Try **Deliver on time** under **Test a repair**.
It makes each update arrive as soon as the referee sends it. A wait for the next drawing can still freeze the picture. Press the button again to see the original.
**Save replay** always keeps the original. Save it before starting another
race or closing the tab.

Before closing, note the crossing times and **Race check** below the table.
This code comes from the full history of positions, paddle readiness and
crossings that the referee recorded. The practice race gives \`ecf6eb74\`.

In a fresh copy, choose **Open replay** (**Open** on a phone) and pick your file.
Do the crossing times and code match? A different code means the race
histories differ. Even a match cannot tell you who made the file. The
booth checks the file separately and leaves the current race in place
if it rejects the file.

**Coast path** is for the Living Coast course. It sends only the two
positions on each official tick, including tick zero. Each row is
\`[ax, ay, bx, by]\`, with coordinates from zero to one measured from
the top left. The file uses \`ftl-riders-v1\` at 30 ticks per second.
A Coast path lacks the screen histories needed to explain a freeze.
`,"lessons/01.md":`# Rewind a board in a close race

Two friends race paddleboards across a bay. Both think they won. Before you can check the finish, you need a way to put a board back where it was. You will build the rule that moves a board one step at a time.

## Follow the white ring

In **Replay**, look for the white ring under each board. The ring has to reach the checked line. The tip of a long board can pass the line well before its ring does.

A **tick** is one step of the race. The game runs 30 ticks each second. The water pushes both boards forward 4 centimetres per tick. A **paddle stroke** is one push by a rider. The **burst** of speed from one stroke adds 12 cm on the first tick, 11 on the next, and so on down to 1. Then the current does all the work again.

Both rings start at 0 cm. In the practice race, B takes one stroke on tick 1. A waits through both ticks. Predict the two positions on tick 2. Put a number in each gap before you move the clock.

\`\`\`text
      Start   Tick 1   Tick 2
A         0        4        ?
B         0       16        ?
\`\`\`

Choose **Referee** to see the positions the game counted. The **slider** is the bar under the race that moves the clock. Drag it to the far left. Press **Next tick** twice. It is the rightmost of the three playback buttons. You can also focus the slider and press the right arrow twice.

![B starts at 0 cm, reaches 16 on tick 1 and 31 on tick 2.](figures/01.svg)

B starts the second step at 16. The current adds 4 and the burst adds 11. That puts B at 31 cm. With no stroke yet, A reaches 8 cm. Both riders got the same push from the water.

## Carry the old position forward

Suppose a faulty replay puts B at 15 cm on tick 2. That is the 4 cm push from the water plus the 11 cm burst. The calculation left out the entire distance B had already covered.

The finish line is 1800 cm from the start. At 1799, even the current alone would carry B past it. This race stops the ring at the line. Limit the position after adding the step, so the record can show 1800 exactly.

In **Lessons**, choose **Rewind a stroke** and check your prediction. Open **Build**. Choose what goes into the position and where to stop, then press **Check rule**. If a check fails, did you lose distance or let a ring pass the line?

To edit the function in a file, open \`starter/rules.mjs\` and find \`position(previous, burst)\`. Both inputs are in centimetres. From the course folder, run the check for this lesson.

\`\`\`sh
node starter/check.mjs 1
\`\`\`

## Record the press the game accepted

Switch to **Race**. Choose **Solo** and start. Press A when the countdown ends. Try pressing again straight away. The paddle needs 14 ticks from the accepted stroke before it can work again. On a screen you can tap the orange paddle instead of using the key.

The referee records a press only if it can move the board. A press during the rest period leaves no mark.

Finish a race and choose **Review race**. The short strokes above the slider mark A\u2019s accepted presses. The ones below mark B\u2019s. Move the slider back and forth over the first mark. Why do you keep landing on the same position?

Choose **Load practice race**, then **Save replay**. Open the downloaded file in a text editor and find \`inputs\`. In the first entry, \`[1,2]\`, the 1 gives the tick. The second number tells who paddled. A is 1, B is 2 and both together are 3.

When you open that file in the booth, it starts from zero. B\u2019s stroke at 1 gives \`position(0, 12)\`. There is no entry for tick 2. B starts from 16 and the burst drops by one. That gives \`position(16, 11)\`. The slider picks a step the booth has already rebuilt.

B gets the last 1 cm of burst at tick 12. Only the water moves B at 13 and 14. The paddle can work again at 15. Does B use it right away? Check the next mark below the slider.

Try a second race with no presses from either rider on **Shared device**. How long will the current take to carry both rings across 1800 cm? Check your answer against the last tick in the replay.
`,"lessons/02.md":`# Find the wait behind a frozen screen

Two riders play a paddleboard game on separate screens. Both pictures freeze while the boards keep moving. You will find out whether each screen had the new positions in time to draw them.

## Read three times

A tick is one step of this race. The **referee** is the part of the game that decides where both riders are. It sends those positions in an **update**. The screen needs the update and a chance to draw a new picture, or **frame**.

In **Replay**, choose **Freeze** in the practice race. The clock is on tick 42. Both screens still show tick 39. Switch to **Referee**. Was rider A still moving while the screens stood still? Compare A\u2019s positions in centimetres.

\`\`\`text
Clock tick    39   40   42   44
Referee      312  316  324  332
Screen A     312  312    ?  332
Screen B     312  312    ?  332
\`\`\`

The referee has A at 324 cm on tick 42. Each screen still shows 312 cm. That gap tells you the display is behind. The pictures alone cannot tell you whether to deliver the update sooner or draw the frame sooner.

Use **Previous tick**, the middle playback button, twice to reach tick 40. Under the race, look at **Received**. It gives the first tick when this screen had the new position. **Frame available** gives the first tick when the screen could use that update in a draw.

![Update 40 arrives at A on 44. It arrives at B on 40 and must wait four ticks for a draw.](figures/02.svg)

A gets update 40 on tick 44. B gets it on 40 and waits four ticks to draw. A browser busy drawing a complicated wave might miss its next frame. These times tell you how long B waited. They cannot tell you what kept it busy.

## Fix one wait at a time

Under **Test a repair**, each change applies to every update in a copy of the race. Follow update 42. Each group shows when the referee sent the update, when it arrived and when a frame could first use it. Which screen will catch up with each repair?

\`\`\`text
               A         B
Original   42 44 44  42 42 44
Deliver    42 42 42  42 42 44
Draw       42 44 44  42 42 42
\`\`\`

Choose **Deliver on time**. The clock moves to 42. This change preserves the wait after an update arrives. Screen A can now show 324 cm. Screen B still shows 312 cm.

Press the same button to turn that change off. Choose **Draw on receipt**. B now gets its new frame at 42. A still lacks the update at 42. Drawing more often has no newer position to put on A\u2019s screen.

For one more case, suppose an update belongs to tick 7, arrives on 9 and can draw on 12. How long is each wait?

\`\`\`text
Delivery     9 \u2212 7 = 2 ticks
Frame       12 \u2212 9 = 3 ticks
\`\`\`

Predict the first possible draw under each repair separately.

**Deliver on time** moves receipt to 7 and keeps the three ticks of drawing delay. The frame is ready at 10. **Draw on receipt** keeps delivery at 9 and lets the screen draw at 9.

At 9 the original update has arrived too. Test whether the current time is strictly earlier than receipt. Counting 9 as a delivery wait leaves the screen in the wrong state for an extra step.

## Give the wait a name

In **Lessons**, choose **Trace a freeze**. Check your prediction, then open **Build**. The **source tick** is the race step the update describes. A \`row\` is an object that holds the three times for one update on one screen. Here are the times from the example above.

\`\`\`js
const row = {
  tick: 7,
  received: 9,
  drawn: 12
}
\`\`\`

Read the numbers with \`row.tick\`, \`row.received\` and \`row.drawn\`. The second argument, \`now\`, is the clock you are inspecting.

Before the source tick, \`waiting(row, now)\` returns \`"early"\`. It returns \`"update"\` while the update is in transit and \`"frame"\` while drawing is pending. From the first usable draw it returns \`"shown"\`.

That last name describes one update in isolation. Several updates can become ready together. At 44 the practice screens jump straight to position 332. Ask \`waiting\` about Screen A\u2019s update 40 at that instant. It returns \`"shown"\` even though its 316 cm never appeared on Screen A. The screen draws the newest available update. At 44 that is update 44 itself.

\`\`\`sh
node starter/check.mjs 2
\`\`\`

In a live two-window race, the booth records the frames the app drew. The windows count from their own starts, so their times are estimates. A skipped frame can leave a gap in the record. A gap alone cannot tell you whether a particular update arrived. Use the supplied practice race when you need exact times for both waits.
`,"lessons/03.md":`# Settle a disputed finish

Rider A sees the white ring under their own board reach the finish line first. Two steps later, rider B sees their own ring cross first on a second screen. Both screens use the same race clock. You will build the rule that decides the shared result and keep a record of what each rider saw.

## Freeze the clock before switching screens

In the practice race, choose **Replay**, **Finish** and **Screen A**. Hold the clock at tick 236. A **tick** is one step of the race. The line is 1800 centimetres from the start. Switch to **Referee** to see which positions the game counted. Do both views put the same ring at the line?

\`\`\`text
Tick 236    Rider A   Rider B
Screen A    1800 cm   1781 cm
Referee     1747 cm   1781 cm
\`\`\`

Screen A shows its own ring at the line. B has 19 cm left. The referee has A another 53 cm from the line. Both records put B in the same place. That narrows the dispute to one rider.

A\u2019s screen made a **prediction**. It showed an extra paddle stroke on tick 226 so A could see a response without waiting for the referee. **First split** takes you to that tick. Look at the marks above the slider for A\u2019s accepted strokes.

After a stroke on tick 212, A had to rest for 14 ticks. We added a guess to the practice race at 226, when A was ready again. The log records only accepted strokes. It cannot tell you whether A pressed a key at 226.

The referee counts A\u2019s next stroke on 235. What does Screen A do with it? Its guessed stroke was only nine ticks ago. In that version A is still resting, so the screen skips the stroke at 235.

Choose **Finish** again, select **Referee** and step forward twice. Which ring reaches 1800 first? Continue to tick 241. Write down the first tick on which you see each rider at 1800 in the referee\u2019s view.

![Screen A puts A first at 236. Screen B and the referee put B first at 238.](figures/03.svg)

## Make one shared call

An **accepted crossing** is the first tick on which the referee puts the ring at the finish. This game gives the win to the earlier of those two ticks. B crosses on 238. A crosses on 241. Three ticks at 30 per second make one tenth of a second.

Before starting another race, copy all three rows of **First tick across the line**. Circle the two referee times you\u2019ll pass to \`winner\`. Which row explains why A celebrated? Choose **Save replay** to keep that picture too.

Try a race where neither rider presses a paddle. Use **Race**, **Shared device**, then **Start race**. Let the current carry both riders all the way. The referee puts both rings at the line on tick 450. The race records no order inside a tick. A rule that always returns A when the times are equal would award a win the clock never measured.

## Test an A win, a B win and a tie

In **Lessons**, choose **Settle a finish**. Check your prediction and open **Build** to edit \`winner(a, b)\`. The first argument is A\u2019s accepted crossing tick. The second belongs to B. Return the string \`"A"\` or \`"B"\` for the winner and \`"tie"\` for equal ticks. Which comparison gives A the earlier crossing?

\`\`\`sh
node starter/check.mjs 3
\`\`\`

One disputed race tests only one winning rider. Swap the order of the inputs in a small example. If the result stays the same, the rule may always be naming one rider. Check equal ticks separately.

Suppose a friend sends you a photo of A at the line and the accepted crossing time for B. Before you make a call, which record would you ask them to open? The rule needs two accepted times. A picture alone cannot supply the missing one.
`,"lessons/04.md":`# Undo an extra stroke

Rider A\u2019s screen guesses that a paddle stroke will count. The referee, the part of the game that decides the race, has no record of that stroke. The extra stroke puts A too far ahead on one screen. The game automatically keeps a copy of the race every 30 steps. You will go back to one of those saves before the mistake and replay the accepted strokes. These saves are inside the game. Download a replay to take the whole race with you. The old picture stays available for anyone who wants to see the error.

## Find the first wrong step

In the practice replay choose **First split**. The clock moves to tick 226. A tick is one step of the race. The marks above the slider show A\u2019s accepted strokes. Compare A\u2019s position on **Screen A** and **Referee**. Step back once and compare again. Where does the gap first appear?

\`\`\`text
Clock          225       226
Screen A   1680 cm   1696 cm
Referee    1680 cm   1684 cm
\`\`\`

The two paths agree at 225. On the next tick the current adds 4 cm to both. A\u2019s screen adds 12 cm for a stroke it expects the referee to accept. That extra stroke changes more than one position.

Step forward to 227. On Screen A, **Received** and **Frame available** both say 227. A star beside the position marks a guess. The update arrived on time and the screen still includes its guess.

A rider must rest 14 ticks between strokes. The guessed stroke keeps A resting until 240, so the screen skips the real stroke at 235. Changing the distance alone would leave the board resting when it needs to paddle.

The practice file keeps the guess for orange rider A until tick 240, even with updates arriving. Green rider B follows the updates throughout. In a saved replay, \`guess.corrected\` tells you when the picture changes. A\u2019s rest period happens to end on the same tick. At 239, A\u2019s screen still shows 1800 cm. At 240 it switches to the referee\u2019s 1797 cm. The board seems to move backwards 3 cm. A reaches the line for real on the next tick.

## Choose the state to restore

A **checkpoint** is a saved state after a particular tick. For this race, a save includes each position, the first tick each rider may paddle again and any crossing already recorded. A **rollback** restores an earlier save and runs the later steps again.

The booth takes a checkpoint every 30 ticks. The paths agree at 225, but there\u2019s no save there. Near the mistake the saves are at 180, 210 and 240. Pick the most recent one before the extra stroke. How many steps must you repeat to reach 236?

![A\u2019s position splits at 226 and comes back to the referee\u2019s position at 240. The last save before the error is 210.](figures/04.svg)

The save at 210 already includes that step. Run ticks 211 through 236. Those 26 steps include accepted strokes for A at 212 and 235, and for B at 231. At 236 the corrected distance for A is 1747 cm. The original picture still has A at 1800.

\`\`\`text
                A        B
Restore 210   1542 cm  1575 cm
Run 211\u2013236   1747 cm  1781 cm
\`\`\`

Check the second distance by hand. B took a stroke at 208. The save at 210 says B can paddle again on tick 222. A stroke gives 12 cm on its first tick and loses 1 cm on each later tick. Then come two ticks with no burst before the next stroke is allowed. How much of the old burst should B get on tick 211?

Subtract the current tick and the two ticks with no burst from the next allowed tick. Use zero if the result is negative. For B that gives 222 \u2212 211 \u2212 2 = 9 cm. The rest of the old burst, from 9 down to 1 on ticks 211 through 219, adds 45 cm. Ticks 220 and 221 add no burst. The new stroke at 231 adds another 57 cm through tick 236. The current also adds 4 cm on each of the 26 ticks.

\`\`\`text
1575 + 45 + 57 + 104 = 1781 cm
\`\`\`

At tick 236, when could each rider paddle again if the race went on long enough? Add 14 to each rider\u2019s last accepted stroke.

In **Replay**, choose **Undo predicted stroke**. Below the crossing table, find **Paddle timers at tick 236**. Compare **From 0** with **From 210**. Both runs should say 249 for A and 245 for B. Both riders reach the line before those timers run out.

Check the times beside **Rebuilt from tick 210** against the **Referee** row. Turn the repair off. Can you still see A\u2019s original finish at 236 on **Screen A**? **Save replay** always keeps the original screens.

## When the save includes the mistake

Suppose the first bad step happened on tick 210 itself. Could you still use the save at 210? It already includes the effect of that step. The save at 180 is the last one you can trust.

In **Lessons**, choose **Undo a prediction**. Check your prediction and open **Build** to edit \`checkpoint(ticks, bad)\`. The saved tick numbers come in order. The first wrong tick is \`bad\`. Select the latest save you can trust. When the list has no safe save, return \`null\`. The caller needs to know it must find an earlier history before it can rebuild this run.

\`\`\`sh
node starter/check.mjs 4
\`\`\`
`,"lessons/05.md":`# Ring the bell once

In a paddleboard game, one win should make one sound. A listener hears two bells for the same result after it has been confirmed. You will read the finish messages and decide which ones may make a sound.

## Separate a sound from the picture

In the practice race, rider A appears to win on tick 236. A tick is one step of the game. The referee, which decides the official result, records B crossing first at 238. The picture can change when the result arrives. A listener has already heard any sound played at 236.

Choose **Bell** in **Replay**. Under **Listen for repeats**, try **Every message**. The count beside the controls lets you follow the example with the sound off. Start with all the messages, including the guess. Then ignore the guess to reproduce the two bells your listener heard.

\`\`\`text
Tick 236   finish:1   predicted
Tick 238   finish:1   confirmed
Tick 244   finish:1   confirmed
\`\`\`

The game reserves the name \`finish:1\` before anyone wins. That **event ID** tells you which finish a message describes. The last column tells you whether the referee has confirmed it. At 238 the ID stays the same and the status changes. At 244 both match the message at 238.

Why repeat a result? The player\u2019s game might send a reply to say it got the message. If that reply goes missing, the sender may try again. A reply tells you about delivery. The bell could still be muted.

If you ring for every message, you hear three sounds. Try a first repair on paper. Cross out the prediction. How many bells remain?

Ignoring the prediction leaves two confirmed messages. A bell for every confirmation would still ring twice.

## Keep a record of what played

Try a second repair. Let the first confirmed message play and write its ID in a list of sounds already played. When the second arrives, its ID is on the list. Skip it.

![One predicted message stays silent. A confirmed message rings once. The later copy stays silent.](figures/05.svg)

Now try writing the ID down at 236 instead. The prediction stays silent. At 238 the confirmation finds its ID on the list, so it also stays silent. That repair loses the one sound the listener needs.

Choose **Confirm once**. This version records an ID only after confirmation. It uses a JavaScript **Set**, a collection that keeps one copy of each value.

\`add\` puts a name in the set. \`[...played]\` copies the names into an array in the order they first joined.

Suppose two finishes named \`east\` and \`west\` are predicted in that order. The confirmations arrive in the order below. What will \`ids\` contain?

\`\`\`js
const played = new Set()
played.add("west")
played.add("east")
played.add("west")
const ids = [...played]
\`\`\`

You get \`["west", "east"]\`. The second \`"west"\` leaves the order alone.

## Decide how long to remember

Imagine the replay inspector returns to tick 235, then plays through 238 again. Should the race announce a second win? Here the inspector moves pictures silently. The listening buttons deliberately start a new demonstration each time you press one.

In a live game, keep the list outside the data you rewind for board positions. Otherwise going back can erase the record that a sound played. Start a fresh list for each race. Every call for the same race needs that same list. If \`played\` already holds \`"finish:1"\` from tick 238, then \`played.includes("finish:1")\` is true when a later call brings the repeat at 244. In that case, keep the bell quiet. The exercise receives all the events in one call. If one list covers several races, give each finish its own ID.

In **Lessons**, choose **Ring the bell once**. Check your prediction and open **Build** to edit \`bells(events)\`. The input is an array of messages in delivery order. Here is the first confirmation in the practice race.

\`\`\`js
const event = {
  at: 238,
  id: "finish:1",
  confirmed: true
}
\`\`\`

Use \`event.confirmed\` to check the result and \`event.id\` to read the name. You can ignore \`at\` because the messages are already in order. The practice messages should give \`["finish:1"]\`. The checker also sends two different IDs. Return each ID once, in the order it first received confirmation.

\`\`\`sh
node starter/check.mjs 5
\`\`\`

Think about a second listener who joins after the finish. Do you want to announce the result on arrival or keep the room quiet? The event list alone cannot decide. State when a new listener starts hearing events before you use this rule in another game.
`,"lessons/06.md":`# Reopen both screens

A friend sends you a replay of a paddleboard race. You can reproduce who won, but your friend wants to know why the losing rider celebrated. Each rider watched a separate screen. You will rebuild both displays and check which evidence the replay file kept.

## Ask the file two questions

In **Replay**, choose **Load practice race** if you see your own race. Choose **Finish**. The clock stops at tick 236. A tick is one step of the race. The referee puts A at 1747 cm. That is the position the game accepts. A\u2019s screen puts the same rider at 1800. The ring under the board appears to touch the line. Which record would let you reproduce that picture tomorrow?

\`\`\`text
Referee    Accepted strokes
Screen A   A\u2019s timing + guess
Screen B   B\u2019s timing
\`\`\`

The practice file holds 22 accepted strokes in the whole race, 11 for each rider. Reapply them from the start to get the official positions. The referee sends both positions in an **update** each step.

For each screen, find the update it could show at the tick you chose. A\u2019s screen also adds a stroke it expects to count. The file keeps this **prediction** separately from the accepted strokes.

![At tick 236 the accepted strokes put A at 1747 cm. With its guess, Screen A shows 1800 cm.](figures/06.svg)

Try **Screen A** on ticks 239 and 240. At 239 the prediction still puts A at 1800 cm. The practice file sets 240 as the correction tick. The screen switches to the referee\u2019s record and A moves back to 1797 cm.

Now choose **Undo predicted stroke**. Does **Race check** below the crossing table change? It stays \`ecf6eb74\`. This short code, or **checksum**, comes from the referee\u2019s history alone. Changing a screen leaves that history intact.

Choose **Save replay**. Even with a repair on, it saves the original. Open the downloaded file in a text editor. At the end, \`stateHash\` holds the race check. The last field, \`check\`, covers both screen records and the rest of the recording.

**Open replay** checks both codes automatically. If a screen time changes and the saved code stays the same, the booth can catch the mismatch. A matching code cannot tell you who made the file or recover a missing picture.

## Pick the newest usable frame

Each screen keeps a list of updates. The **source tick** says which race step the positions belong to. The draw time tells you when a picture, or **frame**, could first use them.

Consider a spectator who moves the cursor to tick 19. Update 17 drew at 17. Update 16 arrived late and could draw at 19. Update 18 will draw at 20. Which one belongs on screen?

\`\`\`text
Source tick      17   16   18
Frame ready      17   19   20
Usable by 19    yes  yes   no
\`\`\`

Update 18 is still waiting. The other two are available. The larger source tick is 17, so keep it. Picking the last arrival would move the board back to 16.

In **Lessons**, choose **Reopen both screens**. Check your prediction and open **Build** to edit \`shownAt(rows, now)\`. The input \`rows\` is an array for one screen. Each entry gives the source tick, arrival and first possible draw. For the late update above, read \`row.tick\` for 16 and \`row.drawn\` for 19.

\`\`\`js
const row = {
  tick: 16,
  received: 18,
  drawn: 19
}
\`\`\`

Return the source tick as a number. The booth looks up the two positions for that tick and then applies any active guess to the displayed rider. Compare each draw time with the cursor tick, \`now\`. What if a live window drew 17 and skipped 18? Its list has no row for 18. Keep 17 until something newer can appear. If no draw is ready, return the starting tick, 0.

\`\`\`sh
node starter/check.mjs 6
\`\`\`

## Hand the race to someone else

For two riders with one keyboard, choose **Race** and **Shared device**. Use A and L. For separate views, choose **Two screens**. Rider A chooses **Create room** and **Open B window**. Put the windows side by side. Once B joins, A starts the race. Press A in the first window or L in the second. Only the active window gets the key.

Choose **Review race**, then **Save replay**. Keep that tab open. In a fresh copy choose **Open replay** (**Open** on a phone) and pick the file ending in \`.json\`.

Compare each screen with itself across tabs at the same tick. Write down Screen A\u2019s position for rider A and check it against Screen A in the reopened file. Repeat for Screen B. In your race the two screens may agree.

For a file with a known disagreement, load the practice race. Choose **Finish** and save this replay separately. Reopen it and return to tick 236. A\u2019s position should be 1800 cm on **Screen A** and 1747 on **Screen B**. If both show 1747, check whether a repair is on.

To check more than one tick, save again from the second tab. Compare the \`check\` fields in the two files. The booth recalculates this number when it opens a saved race. Different values mean the recordings differ, even if **Race check** matches.

Use the full replay for disputes. **Coast path** exports only the riders\u2019 paths across the drawing. It leaves out arrival times and guesses.

For the final test return to **Reopen both screens**. Your first prediction unlocks **Apply**. Answer its question, press **Check answer** and choose **Open final investigation**.

This opens a different race. Both screens recorded when each update arrived and when it could be drawn. Find the first tick when the screens disagree. Select the screen that fell behind and compare **Received** and **Draw** with the clock. Was the slower view waiting for a position or a draw? Record the referee\u2019s result. Check your three answers, then choose **Save this replay**. Reopen the file. Can a second person find all three answers from that file alone?
`},E=new URL("lab/app.mjs",document.baseURI).href,Me=new Map(Object.entries(Ut).map(([e,n])=>[new URL(e,document.baseURI).href,n])),ft=location.protocol==="file:"||document.documentElement.hasAttribute("data-bundled-readings");ft&&document.addEventListener("click",e=>{let n=e.target.closest?.("a[download][href]");if(!n||e.defaultPrevented||!Me.has(n.href))return;e.preventDefault();let t=document.createElement("a");t.download=n.download||n.pathname.split("/").at(-1);let r=URL.createObjectURL(new Blob([Me.get(n.href)],{type:"application/octet-stream"}));t.href=r,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e4)});async function j(e,n){if(!ft)return globalThis.fetch(e,n);let t=new URL(e,document.baseURI).href;if(n?.method&&n.method!=="GET")throw Error("Open the Studio player to connect a terminal.");return Me.has(t)?new Response(Me.get(t)):new Response("Missing reading",{status:404})}var Pt={play:"M6 4v16l14-8Z",pause:"M8 5v14M16 5v14",before:"M6 5v14M18 5v14L8 12Z",after:"M18 5v14M6 5v14l10-7Z",arrow:"M4 12h16m-6-6 6 6-6 6",book:"M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 19c0-2 1-2 3-2h12M9 3v14",folder:"M3 18V5h6l2 3h10v3m-18 8 3-8h16l-3 8Z",close:"M6 6l12 12M6 18 18 6",flag:"M4 3v18m0-17h16l-4 5 4 5H4",download:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",bell:"M6 10a6 6 0 0 1 12 0v3l2 4H4l2-4ZM10 20a3 3 0 0 0 4 0M12 2V4",rewind:"M4 6v5h5m-5 0a8 8 0 1 1 2 7",hint:"M9 18h6M11 21h2M9 15c0-4-4-3-4-8 0-8 14-8 14 0 0 5-4 4-4 8Z",check:"M4 13l5 5L20 6",down:"M6 9l6 6 6-6"},a=e=>document.getElementById(e);function P(e){return'<svg class="icon '+e+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+Pt[e]+'"/></svg>'}function ee(e,n){e.setAttribute("aria-pressed",String(n))}function F(e){let n=a(e);n.focus({preventScroll:!0}),n.scrollIntoView({block:"start"})}function de(e){a("status").textContent=e}function Le(e=""){a("notice").textContent=e,a("notice").hidden=!e}function mt(e,n){a("sheet-title").textContent=e;let t=a("sheet-body");return t.innerHTML=n,a("sheet").showModal(),a("sheet").scrollTop=0,t}function te(e,n,t="application/json"){let r=document.createElement("a");r.download=e,r.href=URL.createObjectURL(new Blob([n],{type:t})),r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e3)}function G(e,n){a("title").textContent=e,a("intro").textContent=n}function wt(){document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=P(e.dataset.icon)),a("close").onclick=()=>a("sheet").close(),document.querySelector(".skip").onclick=e=>{e.preventDefault(),F("main")}}var _=(e,n,t)=>({tick:e,received:n,drawn:t}),ne=(e,n)=>({id:e,confirmed:n}),me=_(40,42,44),we=[{name:"position",args:"previous, burst",tests:[[[0,12],16,"A stroke adds 12 cm on top of the usual 4 cm."],[[16,11],31,"Keep the 16 cm already covered. The next step adds 4 and 11."],[[100,0],104,"The current moves a board by 4 cm even with no burst."],[[1799,3],1800,"The ring stops at the line. Cap the position after adding this step."]]},{name:"waiting",args:"row, now",tests:[[[me,39],"early","The update belongs to tick 40. At 39 that step has yet to happen."],[[me,40],"update","The position exists at 40. It arrives two ticks later."],[[me,42],"frame","A receipt at 42 is already available during tick 42."],[[me,43],"frame","A new draw is due at 44. Check what the screen can use at 43."],[[me,44],"shown","Tick 44 is the first frame that can use this update."],[[_(8,8,8),8],"shown","Delivery and drawing can both happen on the same tick."]]},{name:"winner",args:"a, b",tests:[[[241,238],"B","Compare the referee\u2019s ticks. The smaller tick happened sooner."],[[101,125],"A","The left argument is A\u2019s crossing. It happened 24 ticks before B\u2019s."],[[118,118],"tie","One tick has no internal order here. Equal crossing ticks share the result."]]},{name:"checkpoint",args:"ticks, bad",tests:[[[[0,30,60,90],76],60,"Start as late as possible while every saved step is still trusted."],[[[0,30,60,90],60],30,"The save at 60 already includes the bad press. Go back one more save."],[[[0,30,60,90],1],0,"The opening state is a valid save at tick zero."],[[[10,20],4],null,"No save predates the bad press. Signal that the history is incomplete."]]},{name:"bells",args:"events",tests:[[[[ne("race1",!1)]],[],"A prediction can be withdrawn. Leave its ID available for confirmation."],[[[ne("race1",!1),ne("race1",!0)]],["race1"],"The first confirmation must still ring."],[[[ne("race1",!0),ne("race1",!0)]],["race1"],"Two deliveries of one confirmed ID call for one sound."],[[[ne("b",!0),ne("a",!0),ne("b",!0)]],["b","a"],"Different confirmed IDs both play. Preserve their first confirmed order."]]},{name:"shownAt",args:"rows, now",tests:[[[[_(12,12,14)],13],0,"The receipt has arrived, but the frame has yet to use it. Keep the starting tick."],[[[_(12,12,14)],14],12,"A frame drawn exactly at the cursor is visible."],[[[_(17,17,17),_(16,18,19)],19],17,"An old update can arrive late. Keep the newest visible source tick."],[[[_(8,8,8),_(9,9,11),_(10,11,11)],10],8,"The frame at 11 is still in the future at 10."],[[[],24],0,"Without a frame, the screen stays at its starting point."]]}];function kt(e,n){if(typeof n!="function")throw Error("Restore the exported function "+e.name+".");let t=0;for(let[r,o,s]of e.tests){let i=e.name+"("+r.map(u=>JSON.stringify(u)).join(", ")+")",h;try{h=n(...structuredClone(r))}catch(u){return{ok:!1,passed:t,call:i,expected:o,actual:"Error \xB7 "+u.message,why:s}}if(!(Array.isArray(o)?Array.isArray(h)&&h.length===o.length&&o.every((u,l)=>h[l]===u):h===o))return{ok:!1,passed:t,call:i,expected:o,actual:h,why:s};t++}return{ok:!0,passed:t}}var Ee=[[["Position before the cap","previous + burst","4 + burst","previous + 4 + burst"],["Return value","next","Math.min(1800, next)"]],[["Update wait ends at","row.drawn","row.received","row.tick"],["Frame wait ends at","row.received","row.drawn + 1","row.drawn"]],[["Give A the win if","a > b","a < b"],["If the ticks match, return",'"A"','"B"','"tie"']],[["Keep a saved tick when","t <= bad","t < bad","t >= bad"],["Use which eligible save?","First","Last"]],[["Before recording an ID","Accept every message","Require confirmation"],["Keep confirmed IDs in","Array","Set"]],[["Use a row when","row.received <= now","row.drawn <= now","row.drawn < now"],["Update the visible tick","row.tick","Math.max(source, row.tick)"]]];function ze(e,n){let[t,r]=n,[o,s]=Ee[e];if(![t,r].every(l=>Number.isInteger(l)&&l>=0)||t>=o.length-1||r>=s.length-1)throw Error("Choose one option in each field.");let i=o[t+1],h=s[r+1],d=we[e],u=(l,p)=>({code:"export function "+d.name+"("+d.args+`) {
  `+l.join(`
  `)+`
}`,run:p});return e===0?u(["const next = "+i+";","return "+h+";"],(l,p)=>{let w=[l+p,4+p,l+4+p][t];return r?Math.min(1800,w):w}):e===1?u(['if (now < row.tick) return "early";',"if (now < "+i+') return "update";',"if (now < "+h+') return "frame";','return "shown";'],(l,p)=>p<l.tick?"early":p<[l.drawn,l.received,l.tick][t]?"update":p<[l.received,l.drawn+1,l.drawn][r]?"frame":"shown"):e===2?u(["if (a === b) return "+h+";","return "+i+' ? "A" : "B";'],(l,p)=>l===p?["A","B","tie"][r]:(t?l<p:l>p)?"A":"B"):e===3?u(["const clean = ticks.filter(t => "+i+");","return clean.at("+(r?-1:0)+") ?? null;"],(l,p)=>l.filter(m=>[m<=p,m<p,m>=p][t]).at(r?-1:0)??null):e===4?u([r?"const ids = new Set();":"const ids = [];","for (const event of events) {",...t?["  if (!event.confirmed) continue;"]:[],r?"  ids.add(event.id);":"  ids.push(event.id);","}","return [...ids];"],l=>{let p=l.filter(w=>!t||w.confirmed).map(w=>w.id);return r?[...new Set(p)]:p}):u(["let source = 0;","for (const row of rows) {","  if ("+i+") {","    source = "+h+";","  }","}","return source;"],(l,p)=>{let w=0;for(let m of l)[m.received<=p,m.drawn<=p,m.drawn<p][t]&&(w=r?Math.max(w,m.tick):m.tick);return w})}function Qe(e){return`// Replay Booth \xB7 edit these six rules, then run node starter/check.mjs 1
`+we.map((t,r)=>ze(r,e[r]??[0,0]).code).join(`

`)+`
`}var gt="ftl.replay-booth.v1.",Yt=["prediction","build","hint","apply","project"];function bt(e){if(!e||e.edition!==1||!Yt.includes(e.kind)||!Number.isInteger(e.lesson)||e.lesson<1||e.lesson>6||typeof e.id!="string"||typeof e.prompt?.ask!="string"||typeof e.result!="string"||!Number.isInteger(e.sequence)||!Array.isArray(e.hints))return!1;if(e.kind==="hint")return[1,2,3].includes(e.level);if(typeof e.ok!="boolean"||typeof e.answer!="string"||!Number.isInteger(e.attempt))return!1;if(e.kind==="build"){if(!Array.isArray(e.setting)||typeof e.code!="string")return!1;try{Qe({[e.lesson-1]:e.setting})}catch{return!1}}return!0}function Zt(e){let n=[],t=[];for(let r=0;r<e.length;r++){let o=e.key(r);if(!o?.startsWith(gt))continue;let s=e.getItem(o);try{let i=JSON.parse(s);if(!bt(i))throw Error("Incomplete entry.");n.push(i)}catch{t.push({key:o,bytes:s})}}return n.sort((r,o)=>r.sequence-o.sequence||r.id.localeCompare(o.id)),{events:n,unreadable:t}}function Jt(e){let n={events:[],unreadable:[]},t=!1;function r(){if(t)return{...n,temporary:t};try{return n=Zt(e()),{...n,temporary:t}}catch{return{...n,temporary:t,blocked:!0}}}function o(i){let{events:h,blocked:d}=r();if(d)throw Error("No access to local storage.");let u=h.filter(k=>k.lesson===i.lesson),l=u.filter(k=>k.kind===i.kind&&k.prompt.ask===i.prompt.ask),p=new Date().toISOString(),w=p+"-"+Math.random().toString(36).slice(2),m={...i,date:p,id:w,edition:1,temporary:t,sequence:(h.at(-1)?.sequence??0)+1,attempt:i.kind==="hint"?null:l.length+1,hints:u.filter(k=>k.kind==="hint").map(k=>({id:k.id,level:k.level})),earlier:l.map(k=>k.id),sawFeedback:l.length>0};if(!bt(m))throw Error("Incomplete record.");let A=JSON.stringify(m);if(!t){let k=e(),I=gt+w;if(k.getItem(I)!==null)throw Error("Save conflict.");if(k.setItem(I,A),k.getItem(I)!==A)throw Error("Unverified write.")}let T=JSON.parse(A);return h.push(T),T}function s(){r(),t=!0}return{snapshot:r,submit:o,tabOnly:s}}var le=Jt(()=>localStorage);function je(e){let n=[];for(let t of e)t.kind==="build"&&(n[t.lesson-1]=[...t.setting]);return n}function Kt(e){let n=document.createElement("article"),t=document.createElement("strong"),r="Lesson "+e.lesson+" \xB7 "+e.kind;t.textContent=e.kind==="hint"?r+" "+e.level:r+" \xB7 try "+e.attempt+" \xB7 "+(e.ok?"correct":"review"),n.append(t);let o=[e.prompt.ask,e.answer,e.result];e.hints.length&&e.kind!=="hint"&&o.push("Earlier hints in this lesson \xB7 "+e.hints.map(s=>s.level).join(", ")),e.help&&o.push("Used outside help."),e.sawFeedback&&e.kind!=="hint"&&o.push("After earlier feedback on this question.");for(let s of o.filter(Boolean)){let i=document.createElement("p");i.textContent=s,n.append(i)}if(e.code){let s=document.createElement("pre");s.textContent=e.code,n.append(s)}return n}function yt(){let e=le.snapshot(),n=mt("Race notebook",`<p>This browser keeps each submission, any hints and earlier tries for this address. Download a copy before changing addresses or clearing site data.</p>
    <p id="book-warning"></p>
    <div class="options">
      <button class="primary" id="export-book">Save notebook</button>
      <button id="export-code">Save my rules</button>
    </div>
    <p id="progress"></p>
    <div id="records"></div>`),t=[];e.blocked&&t.push("Storage is blocked. Only entries already open in this tab are available."),e.temporary&&t.push("New attempts are temporary. Save before leaving this tab."),e.unreadable.length&&t.push("Some entries cannot be read. They are preserved in the download."),a("book-warning").textContent=t.join(" "),a("export-book").disabled=!(e.events.length||e.unreadable.length),a("export-book").onclick=()=>te("replay-notebook.json",JSON.stringify({edition:1,...e},null,2)),a("export-code").onclick=()=>te("rules.mjs",Qe(je(e.events)),"text/javascript");let r=je(e.events).filter(Boolean).length;a("progress").textContent=r+" of 6 rules tried. Your rules file uses the last submitted edit for each task, with starter code for the rest.",e.events.length||(a("records").textContent="Choose Lessons to try your first rule.");for(let o of e.events.slice().reverse())a("records").append(Kt(o));return n}function ue({tick:e,received:n,drawn:t},r){return r<e?"early":r<n?"update":r<t?"frame":"shown"}function Ve(e,n){return e===n?"tie":e<n?"A":"B"}function Oe(e,n){let t=0;for(let r of e)r.drawn<=n&&r.tick>t&&(t=r.tick);return t}function pe(e){let n=new Set;for(let t of e)t.confirmed&&n.add(t.id);return[...n]}var z=30,W=1800,zt=14,ae=W/4,Z=["A","B"],vt=()=>({x:0,ready:1,crossed:null}),$e=()=>({tick:0,A:vt(),B:vt()});function At(e,n,t){if(e.crossed)return e;let r=t?n+zt:e.ready,o=Math.max(0,r-n-2),s=Math.min(W,e.x+4+o);return{x:s,ready:r,crossed:s===W?n:null}}function ke(e,n){let t=e.tick+1,r=(i,h)=>!e[i].crossed&&t>=e[i].ready?n&h:0,o=r("A",1)|r("B",2);return{state:{tick:t,A:At(e.A,t,o&1),B:At(e.B,t,o&2)},mask:o}}var Q=e=>!!(e.A.crossed&&e.B.crossed);function ge(e){let n=[$e()],t=0;for(;!Q(n.at(-1));){let[r,o]=e[t]??[],s=r===n.length,i=ke(n.at(-1),s?o:0);if(s&&(!o||o!==i.mask))throw Error("A press in this recording could not have been accepted.");s&&t++,n.push(i.state)}if(t!==e.length)throw Error("The press log is out of order or continues past the finish.");return n}function be(e,n,t){if(e.tick>t||t>ae)throw Error("Pick a checkpoint before the target.");let r=new Map(n),o=e;for(;o.tick<t&&!Q(o);)o=ke(o,r.get(o.tick+1)??0).state;return o}function Fe(e,n,t){let r=.13+.73*n.x/W,o=(e==="A"?.51:.752)+.011*Math.sin(t*.17+(e==="A"?0:2));return[r,o].map(s=>Math.round(s*1e5)/1e5)}function Tt(e){return{format:"ftl-riders-v1",hz:z,frames:e.map(n=>[...Fe("A",n.A,n.tick),...Fe("B",n.B,n.tick)])}}function De(e){let n=[],t=$e();for(;!Q(t);){let{state:r,mask:o}=ke(t,e(t.tick+1,t));o&&n.push([r.tick,o]),t=r}return n}var Ge="ftl-replay-v1",_e=128*1024,Qt=["lesson","challenge","solo","local","windows","lan"],C=e=>{throw Error(e)},ye=e=>Number.isInteger(e)&&e>=0&&e<3600,fe=(e,n)=>e&&typeof e=="object"&&!Array.isArray(e)&&Object.keys(e).length===n.length&&n.every(t=>Object.hasOwn(e,t));function ve(e){let n=2166136261;for(let t of JSON.stringify(e))n=Math.imul(n^t.charCodeAt(0),16777619);return(n>>>0).toString(16).padStart(8,"0")}function xt(e){(!Array.isArray(e)||e.length>ae)&&C("The press log is too large or missing.");for(let n of e)(!Array.isArray(n)||n.length!==2||!ye(n[0])||![1,2,3].includes(n[1]))&&C("Every press needs a tick and a rider.");return ge(e)}function Xe(e,n){(!Array.isArray(e)||e.length>n)&&C("This screen has too many updates or no recording.");let t=0;for(let r of e){fe(r,["tick","received","drawn"])||C("A screen update has unknown or missing fields.");let{tick:o,received:s,drawn:i}=r;(![o,s,i].every(ye)||o<=t||o>n||o>s||s>i)&&C("An update has an impossible time or repeats a tick."),t=o}}function Vt(e,n){(!Array.isArray(e)||e.length>12)&&C("Check the list of bell messages.");let t=0;for(let r of e)(!fe(r,["at","id","confirmed"])||r.id!=="finish:1"||typeof r.confirmed!="boolean")&&C("Unrecognized finish message."),(!ye(r.at)||r.at<t||r.confirmed&&r.at<n)&&C("A finish message has an impossible time."),t=r.at;e.some(r=>r.confirmed)||C("The recording is missing the confirmed finish.")}function Gt({inputs:e,guess:n},t){if(n===null)return null;(!fe(n,["at","corrected"])||!ye(n.at)||!ye(n.corrected)||n.at<1||n.at>=t.length||n.at>=n.corrected)&&C("Check the predicted press and its correction.");let r=new Map(e),o=De(i=>(r.get(i)??0)|+(i===n.at)),s=ge(o);return s[n.at]?.A.x===t[n.at].A.x&&C("The extra press has no effect."),s}function We(e){(!fe(e,["format","hz","origin","inputs","views","events","guess"])||e.format!==Ge||e.hz!==z||!Qt.includes(e.origin))&&C("Choose a Replay Booth recording made at 30 ticks per second.");let n=xt(e.inputs),t=n.at(-1),r=t.A.crossed,o=t.B.crossed;fe(e.views,Z)||C("The recording needs two screen logs.");for(let h of Z)Xe(e.views[h],t.tick);Vt(e.events,Math.min(r,o));let s=Gt(e,n),i=Math.max(t.tick,e.events.at(-1).at,e.guess?.corrected??0,...Z.flatMap(h=>e.views[h].map(d=>d.drawn)));return{body:e,states:n,predicted:s,end:i,a:r,b:o,rank:Ve(r,o),stateHash:ve(n)}}function re(e){let n={race:e.body,stateHash:e.stateHash};return JSON.stringify({...n,check:ve(n)})}function He(e){(typeof e!="string"||e.length>_e)&&C("Choose a JSON recording under 128 KB.");let n;try{n=JSON.parse(e)}catch{C("This file is not valid JSON. Keep the original recording intact.")}(!fe(n,["race","stateHash","check"])||typeof n.stateHash!="string")&&(n?.format==="ftl-riders-v1"&&C("Open a full replay. A Coast path alone cannot restore the screens."),n?.edition===1&&Array.isArray(n.events)&&C("This notebook records your answers. Choose the race saved in the replay booth."),C("Choose a full replay saved in the replay booth."));let t=We(n.race);return t.stateHash!==n.stateHash&&C("Replaying the presses changed the race. The saved state check failed."),ve({race:n.race,stateHash:n.stateHash})!==n.check&&C("The saved recording has changed. Open the original file."),t.body.origin==="lesson"&&re(t)!==re(Ae())&&C("This practice race differs from the supplied version."),t}function et(e,n,t){let r=xt(e).at(-1),s=[{at:Math.min(r.A.crossed,r.B.crossed),id:"finish:1",confirmed:!0}];return We({format:Ge,hz:z,origin:n,inputs:e,views:t,events:s,guess:null})}function Ae(){let e=De(s=>+((s-5)%23===0)+2*+((s-1)%23===0)),n=s=>s>=40&&s<44?44:s,t=ge(e).slice(1),r={A:t.map(({tick:s})=>({tick:s,received:n(s),drawn:n(s)})),B:t.map(({tick:s})=>({tick:s,received:s,drawn:n(s)}))},o=[236,238,244].map((s,i)=>({at:s,id:"finish:1",confirmed:i>0}));return We({format:Ge,hz:z,origin:"lesson",inputs:e,views:r,events:o,guess:{at:226,corrected:240}})}function Bt(e,{update:n=!1,frame:t=!1,rollback:r=!1}={}){function o({tick:d,received:u,drawn:l}){let p=n?d:u;return{tick:d,received:p,drawn:p+(t?0:l-u)}}let{views:s,guess:i}=e.body,h=We({...e.body,views:{A:s.A.map(o),B:s.B.map(o)},guess:r?null:i});if(r&&i){let d=e.states[Math.floor((i.at-1)/30)*30],u=be(d,e.body.inputs,e.states.length-1);ve(u)!==ve(e.states.at(-1))&&C("Rewind diverged from the referee.")}return h}function X(e,n,t){let{body:r,states:o,predicted:s}=e,i=Math.max(0,Math.min(e.end,Math.floor(t))),h=n==="ref"?Math.min(i,o.length-1):Oe(r.views[n],i),d=o[h],u=n==="A"&&s&&h>=r.guess.at&&h<r.guess.corrected,l=u?s[Math.min(h,s.length-1)].A:d.A;return{tick:h,A:l,B:d.B,guess:!!u}}function qe(e,n,t){for(let r=0;r<=e.end;r++){let o=X(e,n,r),s=X(e,t,r);if(o.A.x!==s.A.x||o.B.x!==s.B.x)return r}return null}function Te(e,n){let t=null,r=null;for(let o=0;o<=e.end;o++){let s=X(e,n,o);if(t===null&&s.A.x===W&&(t=o),r===null&&s.B.x===W&&(r=o),t!==null&&r!==null)break}return{a:t,b:r,rank:t===null||r===null?"unknown":Ve(t,r)}}function St(){let e=De(o=>+((o-6)%21===0)+2*+((o-2)%26===0)),n=ge(e),t=n.slice(1),r={A:t.map(({tick:o})=>{let s=o>=71&&o<76?76:o;return{tick:o,received:s,drawn:s}}),B:t.map(({tick:o})=>({tick:o,received:o,drawn:o>=37&&o<44?44:o}))};return et(e,"challenge",r)}function Ct(e,n,t){let r=new Map;if(e===2)for(let s of["A","B","ref"])r.set(s,Te(n,s));let o=n.states.filter(s=>s.tick%30===0).map(s=>s.tick);return(s,i)=>{let h=s==="ref"?"A":s,d=n.body.views[h],u=Math.min(n.states.length-1,Math.max(1,i)),l=n.states[u-1].B,p=n.states[u].B,w=d.find(f=>f.tick===u),m=n.body.events.filter(f=>f.at<=i),A,T,k;switch(e){case 0:{k="B at step "+u+" \xB7 cm",A=[l.x,Math.max(0,p.ready-u-2)],T=p.x;break}case 1:k="Wait on "+h+" for update "+u,A=[w,i],T=ue(w,i);break;case 2:{let f=r.get(s);k=(s==="ref"?"Official order":"First shown on "+s)+" \xB7 "+f.a+" / "+f.b,A=[f.a,f.b],T=f.rank;break}case 3:k="If the error starts at "+i,A=[o,i],T=o.filter(f=>f<i).at(-1)??null;break;case 4:k="Sounds through "+i,A=[m],T=pe(m);break;case 5:k="Tick on "+h+" at "+i,A=[d,i],T=Oe(d,i);break}let I=t(...A);if(e===4){let f=g=>{let y=0,R=[];for(let[D,oe]of m.entries()){let J=g(m.slice(0,D+1)).length;J>y&&R.push(oe.at),y=J}return R.length?y+(y===1?" bell":" bells")+" at "+R.join(", "):"0 bells"};return k+" \xB7 Your rule "+f(t)+" \xB7 Expected "+f(pe)}return k+" \xB7 Your rule "+I+" \xB7 Expected "+T}}var ie=[{name:"Rewind a stroke",title:"Where was the board?",intro:"Two friends race across 18 metres of water. To check a close finish, you need to put each board back where it was on any step.",before:[0,"ref"],after:[2,"ref"],prompt:{ask:"A tick is one step. The current adds 4 cm per tick. B takes one stroke. It adds 12 cm on tick 1 and 11 on tick 2. How far has B moved after both ticks?",options:["16 cm","31 cm","32 cm"],right:1,feedback:["16 cm covers the first tick. The second step starts there.","The first tick adds 16 cm. The second adds another 15.","Two steps of 16 cm would require a second full burst. The burst fades by 1 cm each tick."],answer:"B reaches 31 cm at tick 2.",why:"Keep the distance already covered. Add the current and the burst for the next step."},build:"Repair position(previous, burst). Both inputs are centimetres. Advance one tick and stop the ring at 1800 cm.",hints:["Look at B on tick 1. The water moves both boards, even when only B presses.","Carry forward the last position. Without it, a slower step could move the board backwards.","With a shorter 50 cm course, a board at 48 advances by 4 to 52. The stored result is 50 because the board stops at the line."],success:"The rule keeps the last position, adds the current and the burst, then caps the result.",apply:[{ask:"A short course ends at 80 cm. A board starts at 67 with a burst of 6. On the next tick its burst is 5. Where should the second frame put the ring?",options:["77 cm","80 cm","86 cm"],right:1,feedback:["77 cm is the first step. The next step still adds 9.","After 77, the next 9 cm would pass the end.","86 cm is where the board would go in open water."],answer:"The ring stops at 80 cm.",why:"Limit each new position to the end of this course."},{ask:"A stopped replay shows 168 cm and no burst. You advance three ticks without pressing. The line is far away. What distance should you see?",options:["168 cm","172 cm","180 cm"],right:2,feedback:["The current still moves the board.","172 cm is the result after one tick.","Three ticks add 12 cm in total."],answer:"The ring moves to 180 cm.",why:"The current adds 4 cm on each tick, even without a stroke."}]},{name:"Trace a freeze",title:"Why did both pictures freeze?",intro:"The game moves on, but two screens repeat an old picture. Find out whether a screen needs a position update or a chance to draw it.",before:[42,"A"],after:[42,"A"],prompt:{ask:"It is tick 42. Both players still see the picture from tick 39. What can you tell from these two pictures alone?",options:["We need the receipt times","Both screens drew late","Both updates arrived late"],right:0,feedback:["The same old image can come from either wait.","A screen cannot draw a new position it has yet to receive.","A screen could already have the new position and still be showing an old picture."],answer:"Check when each update arrived.",why:"A gets update 42 on tick 44. B already has it at 42 but waits until 44 for a frame."},build:"Repair waiting(row, now). Before the race step this row describes, return \u201Cearly\u201D. Use \u201Cupdate\u201D from that step until receipt and \u201Cframe\u201D from receipt until the first possible draw. Use \u201Cshown\u201D from that draw onward.",hints:["Identify which thing the screen still needs. It must have the update before it can use it.","The delivery wait ends on the tick the update arrives. The frame wait ends on the first tick the screen can draw it.","An update belongs to tick 6, arrives at 7 and can draw at 9. At 7 the wait for delivery has ended. The frame wait lasts through tick 8."],success:"The rule distinguishes two waits, including the instant an update arrives or a frame becomes ready.",apply:[{ask:"A split time is sent at 60, arrives at 62 and can draw at 67. The clock reads 64. Which change alone can put the time on screen by 64?",options:["Deliver at 60 and keep the draw at 67","Draw as soon as it arrives","Send the same result twice"],right:1,feedback:["The fixed draw still happens three ticks too late.","Drawing at 62 beats the deadline.","Another delivery leaves the same wait for a frame."],answer:"Draw on receipt at 62.",why:"At 64 the time has already arrived. The pending draw is the remaining delay."},{ask:"A score is due at 91. It arrives at 96 and draws at 96. At tick 95, what is the screen waiting for?",options:["A new frame only","The update","Nothing"],right:1,feedback:["The screen has no score to draw yet.","Receipt is still one tick away.","The old picture can remain while the score travels."],answer:"The screen needs the update.",why:"The first usable draw already happens on the arrival tick."}]},{name:"Settle a finish",title:"Who gets the win?",intro:"Rider A appears to cross first. The game can still correct the picture. Make the call from the crossings the referee has accepted.",before:[236,"A"],after:[238,"ref"],prompt:{ask:"A\u2019s screen shows A at the line on 236. The referee records B on 238 and A on 241. Which result should the race keep?",options:["A wins on 236","B wins on 238","A tie"],right:1,feedback:["The picture at 236 includes a stroke the referee never accepted.","B has the earlier crossing in the referee\u2019s record.","A tie would require both accepted crossings on the same tick."],answer:"B wins on tick 238.",why:"The first picture of A at the line is a prediction. The accepted finish times differ by three ticks."},build:"Repair winner(a, b). It receives the referee\u2019s two crossing ticks in rider order. Equal ticks count as a tie.",hints:["The values are times. A smaller crossing tick means the rider got there sooner.","Test equality before choosing a rider. A later picture cannot break a tie in this clock.","On a different run A crosses at 53 and B at 51. The first accepted tick is 51, so the return value is B."],success:"The result follows the referee\u2019s earlier tick and preserves a tie.",apply:[{ask:"A camera shows B at 119 and A at 124. Both accepted crossings happened on 118. What should the shared result say?",options:["A first","B first","Tie"],right:2,feedback:["A\u2019s image is later, but the accepted times match.","The camera showed B sooner. The race clock recorded both together.","Neither accepted crossing happened earlier."],answer:"Keep the tie.",why:"Different drawing times can separate riders who finished on the same tick."},{ask:"You have A\u2019s accepted finish at 98 and a picture showing B at 99. B\u2019s accepted time is missing. Can the replay settle the result?",options:["A won","The evidence is incomplete","B won"],right:1,feedback:["The picture could be late.","A confirmed time is missing for B.","The picture could include a prediction."],answer:"The result is still unknown.",why:"Both times need to come from the same race clock."}]},{name:"Undo a prediction",title:"Which save can you trust?",intro:"A\u2019s screen adds a stroke the referee rejects. Roll back to a saved state, then replay the accepted strokes without changing the old screen recording.",before:[225,"A"],after:[226,"A"],prompt:{ask:"At tick 225 both records put A at 1680 cm. The next tick adds 4 cm. A\u2019s screen also adds a burst of 12 cm. How far apart will the records be?",options:["4 cm","12 cm","16 cm"],right:1,feedback:["Both paths get those 4 cm from the current.","Only the predicted path gets the extra burst.","16 cm is the whole move in A\u2019s picture. The referee also advances by 4."],answer:"The first gap is 12 cm.",why:"A sees 1696 cm. The referee has 1684 cm. A save made after this step can contain the wrong burst too."},build:"Repair checkpoint(ticks, bad). The saves are in order, after each listed tick. Return the latest tick before the first bad step, or null if none exists.",hints:["Look at the first step you cannot trust. A save taken after that step can repeat the error.","Choose among only the earlier saves. Taking the latest one shortens the work you must redo.","With saves after ticks 0, 4 and 8, a fault on tick 8 rules out the last save. Restoring tick 4 lets you replay from 5."],success:"This save predates the error. Reapply accepted strokes starting on the next tick.",apply:[{ask:"After a repair, both paths show 500 cm. One board can paddle now. The other must rest for six ticks. Is the repair complete?",options:["Yes, both positions match","No, restore the rest time too","Delete the earlier recording"],right:1,feedback:["The same new press can still move just one board.","The next press depends on when each board is ready.","Removing the picture does not fix the next step."],answer:"Restore the rest time too.",why:"A saved state must contain everything that changes the result of the next input."},{ask:"You save immediately after tick 30. Rider A took a valid stroke on 30 and B took one on 31. The first error happened on 40. When replaying from this save, which of those two strokes should you apply?",options:["Only 31","Only 30","Both"],right:0,feedback:["The first new step after the save is tick 31.","The save already includes tick 30 and still needs tick 31.","Applying 30 again repeats an action the save already includes."],answer:"Apply only the stroke on 31.",why:"The saved state already contains the effect of tick 30."}]},{name:"Ring the bell once",title:"Why did the bell ring twice?",intro:"A race can send the same finish more than once. A listener hears every sound, even if the picture later changes. Decide which messages may ring the bell.",before:[235,"A"],after:[244,"ref"],prompt:{ask:"One finish has a prediction at 236, a confirmation at 238 and another copy at 244. You can play one sound once the result is official. When should it play?",options:["236","238","244"],right:1,feedback:["At 236 the result can still change. The sound cannot be taken back.","This is the first confirmed copy of the event.","The later copy reports the same result the listener could already hear at 238."],answer:"Play the bell on tick 238.",why:"The event ID stays the same across copies. Record it only when its first confirmed copy plays."},build:"Repair bells(events). Return each confirmed ID once, in the order of its first confirmation. A prediction leaves the ID available.",hints:["Look at the confirmed field before changing what the listener remembers. A withdrawn prediction must leave no mark.","Compare IDs across messages. A repeated delivery can have a different time and describe the same event.","Suppose a predicted red event arrives, followed by confirmed blue and confirmed red. The sounds should be blue, then red. A second confirmed blue adds nothing."],success:"The rule ignores predictions, preserves confirmation order and lets each distinct ID ring once.",apply:[{ask:"The same rider wins two races. The confirmed event IDs arrive as bay, bay, cove, bay. What should the listener hear?",options:["One sound for the rider","Four sounds","Two sounds, bay then cove"],right:2,feedback:["A rider can win again. The wins have different IDs.","Three messages report the bay finish. Two are repeats.","One sound belongs to each unique finish."],answer:"Ring for bay, then cove.",why:"The ID names a particular win. The rider\u2019s name alone would lose the second result."},{ask:"A prediction for green arrives, then a confirmation for gold, then a confirmation for green. What order do the sounds have?",options:["Green, then gold","Gold, then green","Only gold"],right:1,feedback:["Green appears first as a prediction.","Gold receives its first confirmation before green.","Reserving green\u2019s ID too soon would hide the later confirmation."],answer:"Gold, then green.",why:"The order comes from the first confirmed copy of each event."}]},{name:"Reopen both screens",title:"Can the file settle the dispute?",intro:"A friend reopens your race. Preserve the official result and the earlier pictures, even when those pictures were wrong.",before:[239,"ref"],after:[236,"A"],prompt:{ask:"A file has every accepted stroke. Running it again matches both official finish times. Does that prove what A saw on tick 236?",options:["No, A\u2019s view needs its own record","Yes, the winner matches","Yes, if we run it twice"],right:0,feedback:["A\u2019s screen can add an early stroke that never enters the accepted log.","Matching the official result tells you about the referee\u2019s path.","A second run of the same inputs still leaves out the old prediction."],answer:"Keep A\u2019s view separately.",why:"A screen record needs the visible updates and any prediction it showed. The referee\u2019s path alone cannot tell you what A saw on tick 236."},build:"Repair shownAt(rows, now). Use the latest source tick that had a frame by now. Rows can arrive out of order. The initial screen is tick 0.",hints:["Look for the draw time. A received update can be waiting for a frame.","Among the rows that can be seen, choose the largest source tick. Arrival order can differ from race order.","Tick 7 draws at 9 and tick 6 draws at 10. At clock 10 both have arrived. The screen keeps tick 7 because it describes a later step."],success:"The rule keeps the latest visible source tick when old updates arrive out of order.",apply:[{ask:"The clock reads 52. Update 51 drew at 51, update 49 drew at 52 and update 52 will draw at 54. Which source tick should a spectator see?",options:["49","52","51"],right:2,feedback:["The late arrival describes an older moment.","52 has yet to draw.","51 is the latest source with a usable frame."],answer:"Keep tick 51.",why:"Draw time tells you which updates are eligible. Source time tells you which eligible one is newest."},{ask:"A shared file has the position of both boards on every official tick. It has no receipt or frame times. Can you tell whether a frozen screen had already received update 73?",options:["Yes, if the boards moved","Yes, if the referee stayed still","No, the file needs screen timing"],right:2,feedback:["Movement can happen before either screen hears about it.","An unchanged position says nothing about the time it arrived.","The path has no record of when this screen received anything."],answer:"The receipt time is missing.",why:"A position trace can drive a second scene. Diagnosing a freeze also needs each screen\u2019s timings."}]}];function _t(e,n){for(let t of n.split(/(`[^`]+`|\*\*[^*]+\*\*)/)){let r=t.startsWith("`"),o=t.startsWith("**");if(!r&&!o){e.append(t);continue}let s=document.createElement(r?"code":"strong");s.textContent=t.slice(r?1:2,r?-1:-2),e.append(s)}}async function Rt(e,n){let t=String(n).padStart(2,"0"),r=new URL("../lessons/"+t+".md",E);try{let o=await j(r);if(!o.ok)throw Error("Missing lesson");let s=await o.text(),i=document.createDocumentFragment(),h=0;for(let d of s.trim().split(/\n\s*\n/)){if(d.startsWith("# "))continue;let u=d.match(/^!\[([^\]]+)\]\((figures\/\d\d\.svg)\)$/);if(u){let m=document.createElement("img");m.alt=u[1],m.src=new URL(u[2],r).href,m.width=660,m.height=388;let A=document.createElement("figure");A.className="plate",A.innerHTML='<details><summary><span>Enlarge diagram</span><span>Fit diagram to page</span></summary>Scroll sideways or focus the drawing and use the arrow keys.</details><div role="region" aria-label="Lesson diagram" tabindex="0"></div>',A.lastElementChild.append(m),i.append(A);continue}let l=d.startsWith("```"),p=d.startsWith("## "),w=document.createElement(l?"pre":p?"h3":"p");p&&(w.tabIndex=-1,w.id="part-"+ ++h),l?w.textContent=d.split(`
`).slice(1,-1).join(`
`):_t(w,d.replace(/^## /,"").replaceAll(`
`," ")),i.append(w)}e.replaceChildren(i)}catch{e.textContent="This guide could not load. Open lessons/"+t+".md in your course folder."}}var Xt="I used outside help",tt='<label class="outside"><input type="checkbox" name="outside">'+Xt+"</label>",nt='<div id="save-error" role="alert" tabindex="-1"></div>',en=["Predict","Build","Apply"];function Ne(e){try{let n=le.submit(e);return a("save-error").textContent="",n}catch{return a("save-error").innerHTML=`<p>The browser could not save this entry. Your selection is still here. Retry or keep new entries only until this tab closes.</p>
      <button class="link" id="tab-only">Use this tab only</button>`,a("tab-only").onclick=()=>{le.tabOnly(),a("save-error").textContent="Check your selection again. Download your notebook before you leave this tab.",a("storage").hidden=!1},F("save-error"),null}}function It(e,n,t,r,o,s){let i=a("question");if(i.innerHTML=`<div class="feedback" tabindex="-1">
    <div class="overline ${e.ok?"":"revise"}">${e.ok?"Correct":"Review"} \xB7 Try ${e.attempt}</div>
    <p class="you"></p>
    <h2></h2><p class="detail"></p>
    <div class="options"><button class="primary" id="continue">${r} ${P("arrow")}</button></div>
  </div>`,i.querySelector(".you").textContent="Your answer \xB7 "+e.answer,i.querySelector("h2").textContent=n,i.querySelector(".detail").textContent=t,a("continue").onclick=o,!e.ok){let h=document.createElement("button");h.className="link",h.textContent="View the example",h.onclick=()=>F(a("part-1")?"part-1":"guide"),i.querySelector(".feedback").append(h)}if(s){let h=document.createElement("button");h.textContent="Try another",h.onclick=s;let d=i.querySelector(".options");e.ok?d.append(h):(a("continue").classList.remove("primary"),h.className="primary",d.prepend(h))}i.querySelector(".feedback").focus({preventScroll:!0}),i.scrollIntoView({block:"nearest"})}function Mt(e,n,t,r){let o=a("question"),s=t.options.map((d,u)=>`<label><input type="radio" value="${u}" name="pick"><span>${d}</span></label>`).join("");o.innerHTML=`<form><div class="overline">${n==="prediction"?"Before you run it":"New case"}</div>
    <fieldset><legend>${t.ask}</legend><div class="answers">${s}</div></fieldset>
    <div class="options"><button class="primary" disabled>Check answer ${P("arrow")}</button>${tt}</div>
    ${nt}</form>`;let i=o.querySelector("form"),h=i.elements.pick;i.onchange=()=>i.querySelector(".primary").disabled=!h.value,i.onsubmit=d=>{if(d.preventDefault(),!h.value)return;let u=Number(h.value),l=t.feedback[u]+" "+t.why,p=Ne({lesson:e,kind:n,prompt:{ask:t.ask,options:t.options},choice:u,answer:t.options[u],ok:u===t.right,help:i.elements.outside.checked,result:t.answer+" "+l});p&&r(p,l)}}function tn(e,n,t){let r=e-1,o=we[r],s=ie[r],i={ask:s.build,options:Ee[r]},h=le.snapshot().events.filter(T=>T.lesson===e),d=je(h)[r]??[0,0],u=h.some(T=>T.kind==="build"),l=a("question");l.innerHTML=`<div class="overline">Your rule \xB7 ${o.name}</div><h2>Edit the rule</h2>
    <p>${s.build}</p>
    <form id="fields"><div class="choices"></div>
      <div class="options"><button class="primary">Check rule ${P("arrow")}</button>
      <button id="hint" type="button">${P("hint")}Hint</button><button id="see-code" type="button">View code</button></div>
      ${tt}${nt}
    </form>
    <div id="hints" aria-live="polite"></div>
    <div id="outcome" tabindex="-1"></div>`,a("listing").hidden=!1,a("see-code").onclick=()=>F("listing");let p;function w(){p=ze(r,d),a("source").textContent=p.code,a("outcome").replaceChildren(),t(null)}Ee[r].forEach(([T,...k],I)=>{let f=document.createElement("label");f.textContent=T;let g=document.createElement("select");for(let y of k)g.add(new Option(y));g.selectedIndex=d[I],g.onchange=()=>{d[I]=g.selectedIndex,w()},f.append(g),l.querySelector(".choices").append(f)}),w();let m=0;function A(){a("hint").disabled=m===2&&!u||m===3,a("hint").textContent=["Hint","Next hint",u?"Worked example":"Try first","Example open"][m]}a("hint").onclick=()=>{if(m>=s.hints.length||m===2&&!u)return;let T=s.hints[m];if(!Ne({lesson:e,kind:"hint",prompt:i,level:m+1,result:T}))return;let k=document.createElement("p");k.textContent=T,a("hints").append(k),m++,A()},a("fields").onsubmit=T=>{T.preventDefault();let k=kt(o,p.run),I=k.ok?s.success:k.call+" gave "+JSON.stringify(k.actual)+". Expected "+JSON.stringify(k.expected)+". "+k.why,f=Ne({lesson:e,kind:"build",prompt:i,setting:[...d],answer:"Edited "+o.name,code:p.code,ok:k.ok,result:I,report:k,help:a("fields").elements.outside.checked});if(!f)return;u=!0,t(p.run),A();let g=a("outcome");g.innerHTML=`<div class="overline ${f.ok?"":"revise"}">${f.ok?"Verified":"Review"} \xB7 Try ${f.attempt}</div>
      <p></p><div class="options"><button id="continue">${f.ok?"Try a new case":"Apply to a new case"}</button>
      <button id="review">View the example</button></div>`,g.querySelector("p").textContent=I;let y=document.createElement("button");y.className="link",y.textContent="Watch this rule on the replay",y.onclick=()=>F("frame-info"),g.append(y),a("continue").onclick=n,a("review").onclick=()=>F(a("part-1")?"part-1":"guide"),g.focus({preventScroll:!0}),g.scrollIntoView({block:"nearest"})}}function nn(e){let n="Find the first tick where the screens differ, the cause of that first split and the official winner.",t=["A waiting for delivery","A waiting for a frame","B waiting for delivery","B waiting for a frame"],r=a("question");r.innerHTML=`<div class="overline">Final investigation</div><h2>A stranger\u2019s race</h2>
    <p>${n}</p><form id="investigation" class="choices">
      <label>First different tick<input type="number" name="first" min="1" max="${e.end}" required></label>
      <label>First wait<select name="wait" required><option value="">Choose a wait</option>
        ${t.map(u=>"<option>"+u+"</option>").join("")}</select></label>
      <label>Winner<select name="winner" required><option value="">Choose a result</option><option>A</option><option>B</option><option>tie</option></select></label>
      <button class="primary">Check investigation</button>${tt}${nt}
    </form><div id="outcome" tabindex="-1"></div>`;let o=a("investigation"),s=qe(e,"A","B"),i=X(e,"A",s).tick<s?"A":"B",h=ue(e.body.views[i].find(u=>u.tick===s),s),d=t[(i==="A"?0:2)+(h==="frame"?1:0)];o.onchange=()=>a("outcome").replaceChildren(),o.onsubmit=u=>{u.preventDefault();let l=new FormData(o),p=[];Number(l.get("first"))!==s&&p.push("Compare both positions at "+(s-1)+" and "+s+". The first mismatch is "+s+"."),l.get("wait")!==d&&p.push(d+". Compare the receipt with the first possible draw for that tick."),l.get("winner")!==e.rank&&p.push("The accepted times were A at "+e.a+" and B at "+e.b+". "+e.rank+" arrived first.");let w=p.join(" ")||"The screens first split at "+s+". "+d+". "+e.rank+" crossed first. Save the file and reopen it in Replay to check all three observations.",m=[l.get("first"),l.get("wait"),l.get("winner")].join(" \xB7 ");Ne({lesson:6,kind:"project",prompt:{ask:n,options:t,recording:e.stateHash},answer:m,result:w,ok:!p.length,help:o.elements.outside.checked})&&(a("outcome").innerHTML=`<p></p><div class="options"><button id="fresh-file">Save this replay</button>
      <button id="to-example">Review the rule</button></div>`,a("outcome").querySelector("p").textContent=w,a("fresh-file").onclick=()=>te("new-race.json",re(e)),a("to-example").onclick=()=>F(a("part-1")?"part-1":"guide"),F("outcome"))}}function xe(e,n,t,r,o=()=>{}){let s=a("frame-info");s.innerHTML=`<p id="metrics"></p>
    <div id="switch-view" role="group" aria-label="Perspective" ${r?"":"hidden"}>
      <button data-view="A">Screen A</button><button data-view="B">Screen B</button><button data-view="ref">Referee</button>
    </div><p id="timing"></p><p id="probe" hidden></p>`,s.querySelectorAll("button").forEach(i=>i.onclick=()=>e.view(i.dataset.view)),e.study(n,t,r,({row:i,who:h,now:d})=>{let u=h==="ref"?"Referee":"Screen "+h;a("metrics").textContent=u+" \xB7 Tick "+i.tick+" \xB7 A "+i.A.x+" cm \xB7 B "+i.B.x+" cm";let l="";if(r&&h!=="ref"){let p=n.body.views[h].find(w=>w.tick===d);p&&(l="Update "+d+" \xB7 Received "+p.received+" \xB7 Draw "+p.drawn),i.guess&&(l+=" \xB7 Prediction")}r&&h==="ref"&&(l="Accepted finish \xB7 A "+(i.A.crossed??"\u2014")+" \xB7 B "+(i.B.crossed??"\u2014")),a("timing").textContent=l,a("timing").hidden=!l,o(h,d)})}function Lt(e,n){let t=Number.isInteger(n)&&n>=1&&n<=ie.length?n:1,r=t-1,o=ie[r],s=Ae(),i=le.snapshot(),h=i.events.filter(g=>g.lesson===t),d=h.filter(g=>g.kind==="apply").length%2,u=h.some(g=>g.kind==="prediction"),l=!1;G(o.title,o.intro),a("learning").innerHTML=`<div class="learn-bar">
      <select id="lesson" aria-label="Lesson">${ie.map((g,y)=>'<option value="'+(y+1)+'">0'+(y+1)+" \xB7 "+g.name+"</option>").join("")}</select>
      <div class="switch" role="group" aria-label="Steps">${en.map((g,y)=>'<button data-part="'+y+'">'+g+"</button>").join("")}</div>
    </div><p id="storage" ${i.temporary?"":"hidden"}>This notebook is temporary. Download it before leaving the page.</p>`,a("lesson").value=String(t),a("lesson").onchange=()=>{location.hash="learn/"+a("lesson").value},a("rail").innerHTML='<div id="question" tabindex="-1"></div>',a("lower").innerHTML=`<div id="listing" tabindex="-1" hidden>
    <div class="lower-title"><h2>Your JavaScript</h2><button class="link" id="save-code">Save my rules</button></div>
    <p>The menu edits this function. Check the rule to keep that version. The notebook exports your last submitted edit for each lesson.</p>
    <pre id="source"></pre>
    <p>Prefer to type? Edit <code>starter/rules.mjs</code> in the course folder. Run <code>node starter/check.mjs ${t}</code> there.</p>
  </div>
  <section id="guide" tabindex="-1">
    <div class="lower-title"><h2>Illustrated guide</h2><a href="lessons/0${t}.md" download>Text copy</a></div>
    <article id="reading"></article>
    <div class="options"><button id="to-build">Edit the rule</button><button id="to-apply">Try a new case</button></div>
  </section>`,a("save-code").onclick=()=>a("notebook").click();let p=[...document.querySelectorAll("[data-part]")];function w(g){g>0&&!u||(G(o.title,o.intro),p.forEach((y,R)=>{ee(y,R===g),y.disabled=R>0&&!u}),a("listing").hidden=!0,a("lower").hidden=!u,u&&!l&&(l=!0,Rt(a("reading"),t)))}function m(){t<ie.length?location.hash="learn/"+(t+1):I()}function A(){w(2),xe(e,s,o.after,!0);let g=o.apply[d];Mt(t,"apply",g,(y,R)=>{let D=t===ie.length?"Open final investigation":"Next lesson";It(y,g.answer,R,D,m,()=>{d=1-d,A(),F("question")})})}function T(){w(1);let g=null,y=o.after;function R(D,oe){y=[oe,D],a("probe").hidden=!g,a("probe").textContent=g?g(D,oe):""}xe(e,s,o.after,!0,R),tn(t,()=>{A(),F("question")},D=>{g=D?Ct(r,s,D):null,R(y[1],y[0])})}function k(){w(0),xe(e,s,o.before,!1),Mt(t,"prediction",o.prompt,(g,y)=>{u=!0,w(0),xe(e,s,o.after,!0),It(g,o.prompt.answer,y,"Edit the rule",()=>{T(),F("question")})})}function I(){w(2);let g=St();G("Investigate a new race","Start with the two screens at tick 40. Step back to find when their positions first differed. Check the referee at the end."),xe(e,g,[40,"B"],!0),nn(g),F("main")}let f=[k,T,A];return p.forEach((g,y)=>g.onclick=()=>{G(o.title,o.intro),f[y]()}),a("to-build").onclick=()=>{T(),F("main")},a("to-apply").onclick=()=>{A(),F("main")},u?T():k(),()=>a("frame-info").replaceChildren()}var Be=/^[A-Z2-9]{6}$/,ce=new URLSearchParams(location.search).get("relay")==="1";function Ue(){let e="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>e[n%32]).join("")}function Et(e,n,t){if(!Be.test(e))throw Error("Enter the six characters shown by rider A.");if(!ce){if(!window.BroadcastChannel)throw Error("Two windows need BroadcastChannel. Share this keyboard instead.");let h=new BroadcastChannel("ftl-race-"+e);return h.onmessage=d=>n(d.data),{send:d=>h.postMessage(d),close:()=>h.close()}}let r="./room/"+e,o=new EventSource(r),s=!1;return o.onmessage=h=>{try{n(JSON.parse(h.data))}catch{t("A message from the race could not be read.")}},o.onerror=()=>{s||t("Lost the local connection. Rejoin the race.")},{send:async h=>{try{if(!(await j(r,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(h)})).ok)throw Error()}catch{s||t("Could not reach the other rider. Rejoin the race.")}},close(){s=!0,o.close()}}}var rt=2400,rn=e=>Math.ceil(e*1e3/z),Se=e=>document.querySelector('[data-pad="'+e+'"]'),N=e=>{a("room-state").textContent=e,de(e)},on=["Solo","Shared device","Two screens"];function sn(e){return!Number.isInteger(e?.tick)||e.tick<1||e.tick>ae?!1:Z.every(n=>{let t=e[n];return Number.isInteger(t?.x)&&t.x>=0&&t.x<=W&&Number.isInteger(t.ready)&&t.ready>0&&t.ready<500&&(t.crossed===null||Number.isInteger(t.crossed))})}function jt(e,n,t){let r=0,o=null,s=null,i=null,h=null,d=!1,u=0,l=0,p=0,w=0,m=!1,A=!1,T,k=0,I=0,f,g=[],y,R,D=Ue(),oe=()=>!s,J=()=>Math.max(0,Math.min(3599,Math.floor((performance.now()-T)*z/1e3))),Ze=()=>Math.max(J(),f.tick),b=(c,v={})=>s?.send({kind:c,from:D,to:i,round:h,...v});function S(){cancelAnimationFrame(u),clearTimeout(p),m=!1,f=$e(),g=[],y={A:[],B:[]},R=null,w=0,I=0,k=0,A=!1,a("count").hidden=!0,a("toast").hidden=!0}function M(){S(),clearInterval(l),b("bye"),s?.close(),s=null,o=null,i=null,h=null,d=!1}function x(){M(),document.removeEventListener("keydown",it);for(let c of Z)Se(c).onclick=null,Se(c).onpointerdown=null;a("pads").hidden=!0}function B(){a("start").disabled=m||r===2&&(!d||o==="B"),a("start").hidden=o==="B",a("start").textContent=m?"Racing\u2026":A?"Race again":"Start race";for(let c of document.querySelectorAll("[data-mode]"))c.disabled=m;a("quit").hidden=!m&&!s,a("quit").textContent=m?"Stop race":"Leave room"}function U(c){return r===1||r===0&&c==="A"||o===c}function K(){for(let c of Z){let v=Se(c),q=f[c],se=U(c);v.disabled=!se;let lt=Math.max(0,q.ready-f.tick-1),ut=se&&m&&!q.crossed&&!lt&&performance.now()>=T;v.dataset.ready=String(ut);let pt=q.crossed?"Finished":se?ut?"Paddle":lt?"Rest":"Get ready":r===0?"Rival":"Friend";v.querySelector("span").textContent=pt,v.setAttribute("aria-label",c+" \xB7 "+pt)}}function Y(){e(f,f.tick>0),a("live").textContent="Tick "+f.tick+" \xB7 A "+f.A.x+" cm \xB7 B "+f.B.x+" cm",a("summary").textContent=a("live").textContent,K()}function Ce(c){M(),r=c,document.querySelectorAll("[data-mode]").forEach(q=>ee(q,+q.dataset.mode===r)),a("pair").hidden=r!==2,a("join-controls").hidden=!1,a("ticket").hidden=!0,a("inspect").hidden=!0,N(["You ride A. Press A or tap the orange paddle. Press again when it lights up. The other rider paddles every 24 ticks.","One rider presses A. The other presses L. You can also tap the two paddles together. Press again each time your color returns.",ce?"Use this local page on both devices. A creates a room. B joins with the six characters on A\u2019s device.":"Open two windows side by side in the same browser. A creates a room. B joins with the code, or opens the second window from here."][r]),B(),Y()}function Re(c){s&&(Ce(2),N(c))}function Ie(c){!m||!U(c)||performance.now()<T||f[c].crossed||f.tick+1<f[c].ready||(o==="B"?b("stroke",{seq:++k}):w|=c==="A"?1:2)}function it(c){c.repeat||c.metaKey||c.ctrlKey||c.altKey||c.target.matches("input,textarea,select")||a("sheet").open||(c.code==="KeyA"&&Ie("A"),c.code==="KeyL"&&Ie("B"))}function ct(c){clearTimeout(p),cancelAnimationFrame(u),m=!1,A=!0,n(c),a("count").hidden=!0,a("toast").hidden=!1,a("toast").textContent=c.rank==="tie"?"Tie":c.rank+" wins";let v=s&&c.body.views.B.at(-1)?.tick!==c.states.at(-1).tick,q=c.rank==="tie"?"Both riders crossed together.":"Rider "+c.rank+" crossed first.";N(q+" A finished at "+c.a+", B at "+c.b+"."+(v?" Screen B\u2019s recording is incomplete.":"")),a("inspect").hidden=!1,B(),K()}function Je(){let c=s?ce?"lan":"windows":r===0?"solo":"local";s||(y.B=y.A.map(q=>({...q})));let v=et(g,c,y);b("recording",{file:re(v)}),ct(v)}function Ht(){let c=Math.min(J(),ae);if(c===f.tick)return;for(;f.tick<c&&!Q(f);){let q=r===0&&f.tick%24===2?2:0,se=ke(f,w|q);w=0,f=se.state,se.mask&&g.push([f.tick,se.mask])}let v=f.tick;if(Y(),y.A.push({tick:v,received:v,drawn:v}),b("frame",{state:f}),!!Q(f)){if(!s)return Je();N("Race finished. Waiting for screen B\u2019s last frame\u2026"),p=setTimeout(()=>{m&&Je()},3e3)}}function qt(){if(!R)return;let c=R;R=null,f=c.state,Y();let v={tick:f.tick,received:c.received,drawn:Math.max(c.received,Ze())};y.B.push(v),(y.B.length%12===0||Q(f))&&b("seen",{rows:y.B}),Q(f)&&N("Your last frame is saved. Waiting for the referee\u2026")}function ht(){if(!m)return;let c=T-performance.now();if(c>0){a("count").hidden=!1;let v=String(Math.ceil(c*3/rt));a("count").textContent!==v&&(a("count").textContent=v,de(v))}else a("count").hidden=!0,o==="B"?qt():Ht();m&&!Q(f)&&(u=requestAnimationFrame(ht))}function dt(c){S(),h=c,T=performance.now()+rt,m=!0,a("inspect").hidden=!0,a("start").blur(),(a("pads").getBoundingClientRect().bottom>innerHeight||a("pads").getBoundingClientRect().top<0)&&a("pads").scrollIntoView({block:"end"}),N(o==="B"?"Ride B with L or tap your paddle.":r===1?"A and L paddle. Wait for each bright color to return.":"Ride A with A or tap your paddle."),B(),Y(),u=requestAnimationFrame(ht),o==="B"&&(p=setTimeout(()=>Re("The other rider stopped responding. Create a new room."),rt+rn(ae)+9e3))}function Nt(c){if(!(!s||!c||c.from===D||!Be.test(c.from)||c.to&&c.to!==D)){if(c.kind==="hello"&&o==="A"){if(i&&i!==c.from)return;i=c.from,b("welcome"),d||N("Rider B is connecting\u2026");return}if(c.kind==="welcome"&&o==="B"&&!i){i=c.from,clearInterval(l),b("ready"),N("Connected. Rider A starts the race. Your paddle is B. Use L or tap."),B();return}if(c.from===i){if(c.kind==="ready"&&o==="A"&&!d){d=!0,N("Rider B has joined. Press Start race to begin on both screens."),B();return}if(c.kind==="bye"){if(A){clearInterval(l),s.close(),s=null,i=null,d=!1,N("The other rider left. You can still inspect this recording."),B(),a("join-controls").hidden=!1,a("ticket").hidden=!0;return}return Re("The other rider left. Create or join a room to race again.")}if(c.kind==="begin"&&o==="B"&&Be.test(c.round)&&h!==c.round)return dt(c.round);if(!(!m||c.round!==h)){if(o==="A"){if(c.kind==="stroke"&&Number.isInteger(c.seq)&&c.seq>I&&(I=c.seq,w|=2),c.kind==="seen"&&Array.isArray(c.rows)&&c.rows.length>y.B.length&&c.rows.length<=f.tick){let v=c.rows.at(-1);if(!v||v.tick>f.tick)return;try{Xe(c.rows,f.tick)}catch{return}y.B=c.rows,Q(f)&&v.tick===f.tick&&Je()}}else if(c.kind==="frame"&&sn(c.state)&&c.state.tick>(R?.state.tick??f.tick))R={state:c.state,received:Math.max(J(),c.state.tick)};else if(c.kind==="recording")try{ct(He(c.file))}catch{Re("The replay could not be checked. Race again to make a new recording.")}}}}}function Ke(c,v){if(!Be.test(v))return N("Enter the six letters and numbers shown by rider A.");M(),o=c;try{s=Et(v,Nt,Re)}catch(q){o=null,N(q.message);return}a("join-controls").hidden=!0,a("ticket").hidden=!1,a("code").textContent=v,a("window").hidden=c!=="A"||ce,a("seat").textContent="Rider "+c,a("window").onclick=()=>window.open(location.pathname+location.search+"#race/"+v,"_blank","popup,width=700,height=850,noopener"),c==="B"?(b("hello"),l=setInterval(()=>b("hello"),850),N("Looking for rider A. Check that the room code matches.")):N(ce?"Open this address on device B and join the room.":"Open B in another window or enter this code there."),B(),Y()}G("Race across the bay","Paddle 18 metres to the checked line. Each stroke adds a burst of speed. After 14 ticks your paddle lights up again."),a("transport").hidden=!0,a("pads").hidden=!1,a("rail").innerHTML=`<div class="overline">Breakwater Bay \xB7 30 ticks/s</div>
    <h2>Choose your crew</h2>
    <div class="switch" role="group" aria-label="Race mode">${on.map((c,v)=>'<button data-mode="'+v+'">'+c+"</button>").join("")}</div>
    <p id="room-state" role="status"></p>
    <div id="pair" hidden>
      <div id="join-controls">
        <button class="primary" id="host">Create room</button>
        <form id="join"><label for="room">Join a room</label><div>
          <input id="room" maxlength="6" placeholder="ABC234" autocomplete="off" autocapitalize="characters">
          <button class="button">Join</button></div></form>
      </div>
      <div id="ticket" hidden><span id="seat"></span><b id="code"></b><button id="window" class="link">Open B window</button></div>
    </div>
    <p id="live"></p>
    <div class="options"><a href="#replay" class="button" id="inspect" hidden>Review race ${P("arrow")}</a>
      <button class="primary" id="start">Start race</button><button id="quit" hidden>Leave room</button></div>`,a("lower").innerHTML=`<h2>What gets recorded?</h2><p>The referee accepts a stroke on the first available tick after it arrives. A stroke during rest has no effect. We keep accepted strokes and a record of the frames each window drew. On one device both riders share the same screen.</p>
    <details><summary>Race on two devices</summary><p>${ce?"This page is using the local relay. Use its address on both devices.":"With Node.js installed, start the optional local relay from the course folder. The offline guide gives the command and explains which address to open."} The built-in two-window mode needs only this browser.</p></details>`;for(let c of document.querySelectorAll("[data-mode]"))c.onclick=()=>Ce(+c.dataset.mode);for(let c of Z)Se(c).onpointerdown=v=>{v.button===0&&Ie(c)},Se(c).onclick=v=>{v.detail===0&&Ie(c)};return document.addEventListener("keydown",it),a("start").onclick=()=>{dt(Ue()),b("begin")},a("quit").onclick=()=>Ce(r),a("host").onclick=()=>Ke("A",Ue()),a("join").onsubmit=c=>{c.preventDefault(),Ke("B",a("room").value.trim().toUpperCase())},Ce(t?2:0),t&&Ke("B",t),x}var st=1200,at=720,O="#102f40",he="#fffae3",an={A:{suit:"#ff592d",shade:"#bd382a",deck:"#ffc977",tag:"#ffbc8a",skin:"#b86c49"},B:{suit:"#c6ef58",shade:"#60983d",deck:"#9ae3c5",tag:"#d3f89b",skin:"#864c39"}},V=Math.sin,ot=new Map;function $(e,n,t){ot.has(t)||ot.set(t,new Path2D(t)),e.fillStyle=n,e.fill(ot.get(t))}function H(e,n,t,...r){e.strokeStyle=n,e.lineWidth=t,e.beginPath(),e.moveTo(r[0],r[1]);for(let o=2;o<r.length;o+=2)e.lineTo(r[o],r[o+1]);e.stroke()}function L(e,n,t,r,o,s=o){e.fillStyle=n,e.beginPath(),e.ellipse(t,r,o,s,0,0,Math.PI*2),e.fill()}function cn(e,n,t,r,o,s){e.fillStyle=s,e.font="bold "+o+"px sans-serif",e.textAlign="center",e.fillText(n,t,r)}function hn(e,n){for(let t=0;t<166;t++){let r=t*811%173/173,o=215+r*r*504,s=(1+r)*(6+t*731%32),i=t*953%1243-30+V(n*.071+t*10)*s*.26,d=Math.abs(i-775)<90+r*112?"#fff2bd96":"#99f5da81",u=t%3===0?"#15475c4f":d,l=.8+Math.abs(V(t+n*.048))*r*3;L(e,u,i,o+V(t+n*.045)*r*3,s,l)}for(let t=0;t<14;t++)e.save(),e.translate(14+t*347%1190+V(n*.08+t)*6,241+t*157%460),e.scale(.72+V(t)*.15,.72),$(e,"#075b713f","M-74 11Q-29 4 -11 -2T26 -4L17 0Q27 7 87 9L53 13 58 17Z"),$(e,"#9af5d37a","M-80 11Q-29 -1 -7 -10L3 -9Q25 -16 32 -2L20 -2 6 1Z"),$(e,"#ecffef99","M-47 3Q8 -24 34 -5L21 -7 7 -5 0 -8Z"),e.restore()}function dn(e,n){e.save(),e.translate(1032,0);for(let r=0;r<34;r++){let o=266+r*11;e.fillStyle=r%2?"#eefee0b8":"#15374dae",e.fillRect(-11,o,11,11),e.fillStyle=r%2?"#15374dae":"#eefee0b8",e.fillRect(0,o,11,11)}for(let r of[265,643])e.save(),e.translate(0,r+V(n*.1+r)*2),L(e,"#155b699f",1,7,45,7),L(e,he,0,5,28,5),$(e,"#ef612f","M-22 2L-13 -24Q0 -31 13 -24L22 2Q1 7 -22 2"),$(e,he,"M-17 -16L-20 -8H20L18 -16Z"),H(e,O,4,0,-20,0,-78),$(e,"#f2532c","M2 -78L54 -64 2 -48Z"),e.restore();e.restore();for(let r of[265,640])L(e,"#06435f66",156,r+8,22,6),L(e,he,156,r,11,8),L(e,"#ffd281",156,r-4,9,5)}function ln(e,n){$(e,"#7ae8cf66","M6 -7L-215 -36Q-161 -18 -279 -8L-180 2 -293 34 -69 28 7 4Z"),$(e,"#efffeeaa","M-28 -6Q-94 -34 -158 -25L-117 -18 -198 -19 -131 -12 -73 3 -187 22Q-97 15 -39 20L-54 15 23 8Z"),$(e,"#fffff1","M-25 -3Q-82 -24 -88 -34Q-95 -24 -73 -16L-114 -29Q-101 -13 -88 -9L-120 -6 -75 0 -90 10 -42 5Z");for(let t=0;t<34;t++){let r=(t*211+n*6)%131/131,o=-52-r*(35+t*7%142),s=(t%2?1:-1)*(2+V(r*Math.PI)*(6+t*23%31));L(e,t%3?he:"#9df7ec",o,s,1.7+t%4,1.1+t%3)}}function un(e,n,t,r){let o=Math.max(0,Math.min(1,(t-n)/14)),s=6*V(n*.095)+18*o,i=3*V(n*.095)+8*o;e.save(),e.rotate(-.04),H(e,O,15,-13,-52,20,-38,20,-8,30,-8),H(e,r.skin,10,-11,-52,20,-38,21,-7,30,-7),H(e,O,16,-19,-47,-29,-26,-41,-8,-34,-7),H(e,r.skin,10,-19,-47,-29,-26,-41,-8,-34,-7),$(e,O,"M-30 -61L-9 -68 10 -56 21 -45 8 -31 -5 -36 -15 -26 -34 -35Z"),H(e,r.suit,3,-30,-39,-17,-31),H(e,r.skin,9,5,-78,25,-77,53-s,-57),e.save(),e.translate(-i,0),$(e,O,"M-33 -53Q-26 -100 5 -99L16 -91Q8 -64 -5 -48L-33 -53"),$(e,r.suit,"M-30 -57Q-27 -89 -2 -96L12 -90 6 -74 -6 -50Z"),$(e,r.shade,"M-30 -57L-19 -79 -12 -62 0 -58 -6 -50Z"),$(e,he,"M-24 -75L4 -68 0 -62 -27 -69Z"),H(e,r.skin,12,6,-89,13,-104),L(e,r.skin,16,-108,13,16),L(e,O,11,-117,16,11),L(e,O,1,-110,9,10),L(e,O,-5,-121,8,6),H(e,r.suit,5,1,-114,28,-114),H(e,O,3,15,-109,31,-109),L(e,O,25,-107,4.5,4),e.restore();let h=70-s*2;H(e,O,5,50-s,-98,h,17),H(e,he,2,49-s,-98,h-1,13),H(e,O,13,h-1,3,h+2,23),H(e,O,14,-2-i,-87,23,-98,50-s,-92),H(e,r.skin,10,-2-i,-87,23,-98,50-s,-92),H(e,r.suit,13,-4-i,-86,8-i,-92),L(e,r.skin,53-s,-57,6),e.restore()}function Ft(e,n,t,r){let o=n[t],[s,i]=Fe(t,o,n.tick),h=an[t],d=n.tick;e.save(),e.translate(s*st,i*at),L(e,"#004e6880",2,13,96,13),r&&!o.crossed&&ln(e,d),e.save(),e.rotate(-.03+.03*V(d*.17)),$(e,O,"M-91 -6L33 -10Q68 -11 95 -25Q85 -2 66 4C39 10 -60 9 -87 3Z"),$(e,h.suit,"M-88 -4L42 -9Q74 -11 90 -20Q82 -3 64 1C30 6 -57 6 -86 0Z"),$(e,h.deck,"M-90 -5L41 -10Q74 -12 95 -25Q72 -10 58 -8L-61 -2Z"),un(e,d,o.ready,h),e.restore(),L(e,O,0,8,11),L(e,he,0,8,7),L(e,h.suit,0,8,4);let l=o.x>W-280?-78:97,p=-111;L(e,O,l,p,25),L(e,h.tag,l,p,21),cn(e,t,l,p+9,27,O),e.restore()}async function Ot(e){let n=new Image;n.src=new URL("./harbor.svg",E),await n.decode();let t=e.getContext("2d",{alpha:!1});return e.width=st*1.5,e.height=at*1.5,t.scale(1.5,1.5),t.lineCap="round",t.lineJoin="round",(r,o=!0)=>{t.drawImage(n,0,0,st,at),hn(t,r.tick),dn(t,r.tick),Ft(t,r,"A",o),Ft(t,r,"B",o)}}var Pe={A:"Screen A",B:"Screen B",ref:"Referee"},pn={lesson:"Practice race",challenge:"New race",solo:"Your solo race",local:"Your shared race",windows:"Two windows",lan:"Local network"},Ye=e=>e===null?"\u2014":String(e),fn={A:"A first",B:"B first",tie:"Tie",unknown:"Incomplete"},mn={update:"Waiting for the update",frame:"Waiting for the next frame",shown:"Ready to show",early:"Before the update"};function wn(e,n){return e.body.origin!=="lesson"?"Move the slider or step one tick at a time. Compare the two screen records with the referee.":n<40?"Look for the ring under each rider. That point has to reach the checked line.":n<44?"The riders have stopped on both screens. Switch to the referee. Did the race stop too?":n<226?"The white ring under each board decides when it crosses. Jump to the finish and compare the three views.":n<236?"A\u2019s screen predicts an extra paddle stroke. Check the referee at the same tick. How far apart are the positions?":n<240?"Which ring has reached the line? Switch between A, B and the referee without moving the clock.":"Compare each screen\u2019s first crossing below. Rewind to the first moment the riders disagree."}function kn(e){return Z.map(n=>{let t=e[n].x,r=t===W?"At line":((W-t)/100).toFixed(2)+" m left",o=Math.round(t*1e3/W)/10;return`<div class="measured">
      <span class="tag ${n}">${n}</span>
      <div class="progress"><svg width="100%" height="12" aria-hidden="true">
        <rect width="100%" height="12" rx="6" fill="#e2e4d7"/>
        <rect width="${o}%" height="12" rx="6" fill="${n==="A"?"#fb693d":"#198479"}"/>
      </svg></div>
      <span>${r}</span></div>`}).join("")}function gn(e){return`<table><caption>First tick across the line</caption><thead>
    <tr><th scope="col">View</th><th scope="col">A</th><th scope="col">B</th><th scope="col">Call</th></tr></thead>
    <tbody>${["A","B","ref"].map(t=>{let{a:r,b:o,rank:s}=Te(e,t);return`<tr><th scope="row">${Pe[t]}</th><td>${Ye(r)}</td><td>${Ye(o)}</td><td>${fn[s]}</td></tr>`}).join("")}</tbody></table>`}function bn(e,n){let t=Te(e,"A").a,r=be(n,e.body.inputs,t),o=(s,{A:i,B:h})=>`<tr><th scope="row">From ${s}</th><td>${i.ready}</td><td>${h.ready}</td></tr>`;return`<table class="report"><caption>Paddle timers at tick ${t}</caption>
    <thead><tr><th scope="col">Run</th><th scope="col">A ready</th><th scope="col">B ready</th></tr></thead>
    <tbody>${o(0,e.states[t])}${o(n.tick,r)}</tbody></table>`}function $t(e,n,t){let o=e.body.views[n].find(h=>h.tick===t),s=o?mn[ue(o,t)]:"No sample for this tick",i=X(e,n,t);return`<article class="receipt">
    <h3>${Pe[n]}</h3>
    <strong>${s}</strong>
    <dl>
      <dt>Update for tick ${t}</dt><dd>${o?"":"\u2014"}</dd>
      <dt>Received</dt><dd>${Ye(o?.received??null)}</dd>
      <dt>Frame available</dt><dd>${Ye(o?.drawn??null)}</dd>
      <dt>Tick on screen</dt><dd>${i.tick}</dd>
      <dt>A\u2019s position (cm)</dt><dd>${i.A.x}${i.guess?" *":""}</dd>
      <dt>B\u2019s position (cm)</dt><dd>${i.B.x}</dd>
    </dl>
    ${i.guess?"<p>* Includes A\u2019s predicted stroke.</p>":""}
  </article>`}function Dt(e){let n="";for(let[t,r]of e.body.inputs){let o=100*t/e.end;r&1&&(n+='<rect x="'+o+'%" y="3" width="2" height="9" rx="1" fill="#fc9368"/>'),r&2&&(n+='<rect x="'+o+'%" y="26" width="2" height="9" rx="1" fill="#bbec79"/>')}a("track").innerHTML=n}function Wt(e,n){let t=n,r=n,o=119,s="A",i=0,h=null,d={},u=null,l=null,p=null,w=null,m=a("cursor");function A(){cancelAnimationFrame(i),i=0,a("toggle").innerHTML=P("play"),a("toggle").title="Play",a("toggle").setAttribute("aria-label","Play")}function T(){let b=X(r,s,o);if(e(b,b.tick>0),a("summary").textContent=Pe[s]+", tick "+o+". Showing tick "+b.tick+". A at "+b.A.x+", B at "+b.B.x+" of "+W+".",a("time").textContent=o+" / "+r.end,m.value=o,m.setAttribute("aria-valuetext","Tick "+o+" of "+r.end),a("before").disabled=o===0,a("after").disabled=o===r.end,p&&p({row:b,who:s,now:o}),!l)return;a("meter").innerHTML=kn(b);let S=X(t,s,o),x=S.A.x!==b.A.x||S.B.x!==b.B.x?"This change moves the picture. The original had A at "+S.A.x+" cm and B at "+S.B.x+" cm.":"The selected change leaves this view the same at tick "+o+". Try the other screen.";a("explain").textContent=Object.values(d).some(Boolean)?x:wn(t,o),a("clock").textContent=Pe[s]+" \xB7 Tick "+b.tick,a("receipts").innerHTML=$t(r,"A",o)+$t(r,"B",o),a("receipt-title").textContent="Update "+o;let B=r.body.events.filter(Y=>Y.at<=o),U=B.filter(Y=>Y.confirmed).length,K=pe(B).length;a("bell-count").textContent="By tick "+o+" \xB7 "+B.length+(B.length===1?" message":" messages")+", "+U+" confirmed \xB7 "+K+(K===1?" distinct finish":" distinct finishes"),a("toast").hidden=!b.guess,a("toast").textContent="A\u2019s prediction",document.querySelectorAll("[data-jump]").forEach(Y=>ee(Y,+Y.dataset.jump===o))}function k(b){A(),o=Math.max(0,Math.min(r.end,Math.floor(b))),T(),de(a("summary").textContent)}function I(){if(i)return A();o===r.end&&k(0),a("toggle").innerHTML=P("pause"),a("toggle").title="Pause",a("toggle").setAttribute("aria-label","Pause");let b=o,S=performance.now();function M(x){let B=Math.min(r.end,b+Math.max(0,Math.floor((x-S)*z/1e3)));if(B!==o&&(o=B,T()),B===r.end)return A();i=requestAnimationFrame(M)}i=requestAnimationFrame(M)}function f(b){s=b,document.querySelectorAll("[data-view]").forEach(S=>ee(S,S.dataset.view===s)),T(),de(a("summary").textContent)}function g(){r=Bt(t,d),m.max=r.end,a("comparison").innerHTML=gn(r);let b=Object.keys(d).filter(U=>d[U]);a("effect").textContent=b.length?"Showing a repaired copy. Saving keeps both original screens.":"Showing the original screens.",document.querySelectorAll("[data-fix]").forEach(U=>ee(U,!!d[U.dataset.fix]));let S=t.body.guess?.at??0,M=t.states.at(-1),x=t.states[Math.floor(Math.max(0,S-1)/30)*30],B=be(x,t.body.inputs,M.tick);a("checkpoint").textContent="Rebuilt from tick "+x.tick+". A crosses at "+B.A.crossed+", B at "+B.B.crossed+". Race check "+t.stateHash+".",a("paddle-check").innerHTML=d.rollback&&t.body.origin==="lesson"?bn(t,x):"",k(o)}function y(b){let S=t.body.events,M=b?pe(S):S.map(x=>x.id);if(a("sounds").textContent="Full race \xB7 "+(b?"Confirm once":"Every message")+" \xB7 "+M.length+(M.length===1?" bell":" bells"),!!window.AudioContext){u??=new AudioContext,u.resume().catch(()=>{});for(let x=0;x<M.length;x++){let B=u.createOscillator(),U=u.createGain();B.frequency.value=900;let K=u.currentTime+x*.32;U.gain.setValueAtTime(.095,K),U.gain.exponentialRampToValueAtTime(.001,K+.23),B.connect(U).connect(u.destination),B.start(K),B.stop(K+.25)}}}function R(){let b=t.body.origin==="lesson",S=qe(t,"A","B"),M=t.body.events.map(x=>`<span>Tick ${x.at} \xB7 ${x.confirmed?"confirmed":"predicted"}</span>`).join("");a("lower").innerHTML=`<div class="lower-title"><h2 id="receipt-title"></h2>
        <a class="button" href="#learn">Build the replay booth ${P("arrow")}</a></div>
      <p>${b?"A tick is one step of this race. There are 30 each second. Step through ticks 39 to 44 and compare when each screen received the update with when a frame could show it.":"These times record when the game accepted updates and drew frames. Skipped ticks have no sample. For two screens the clocks are estimates from each screen\u2019s start."}</p>
      <div class="calcs"><div id="receipts"></div>
        <article class="repair">
          <h3>Test a repair</h3><p>Choose one change. Watch the times above the table and the first crossings below.</p>
          <div class="options"><button data-fix="update">Deliver on time</button>
            <button data-fix="frame">Draw on receipt</button>
            ${t.body.guess?'<button data-fix="rollback">Undo predicted stroke</button>':""}</div>
          <p id="effect" role="status"></p>
        </article>
      </div>
      <div class="calcs report">
        <div>
          <div id="comparison"></div>
          ${S===null?"<p>Both original screens show the same positions at every tick.</p>":'<button id="find" class="link">First difference in original \xB7 tick '+S+"</button>"}
          <p id="checkpoint"></p>
          <div id="paddle-check"></div>
        </div>
        <article class="repair">
          <h3>Listen for repeats</h3><p>The finish bell uses one event ID, <code>finish:1</code>. How many sounds should a listener hear?</p>
          <p id="bell-count"></p><h4>Hear the full race</h4>
          <div class="clips">${M}</div>
          <div class="options"><button id="all-sounds">Every message</button><button id="once">Confirm once</button></div>
          <p id="sounds" role="status"></p>
        </article>
      </div>`,S!==null&&(a("find").onclick=()=>{d={},o=S,g(),f("A"),a("stage").scrollIntoView({block:"nearest"})}),document.querySelectorAll("[data-fix]").forEach(x=>x.onclick=()=>{let B=x.dataset.fix;d[B]=!d[B],o=B==="rollback"?(t.body.guess?.at??o)+10:b?42:o,g()}),a("all-sounds").onclick=()=>y(!1),a("once").onclick=()=>y(!0)}function D(){let b=t.body.origin==="lesson";G(b?"Who crossed first?":"Replay your race",b?"Two friends raced across the bay. Each saw their own board finish first. Switch screens, then check what the referee recorded.":"Compare the riders\u2019 screens with the referee\u2019s decision. Save the replay to share the same race."),a("transport").hidden=!1,a("pads").hidden=!0,a("count").hidden=!0,m.max=t.end,Dt(t);let M=(b?[[42,"Freeze"],[226,"First split"],[236,"Finish"],[244,"Bell"]]:[[0,"Start"],[Math.round(t.end/2),"Middle"],[Math.min(t.a,t.b),"Finish"]]).map(([x,B])=>`<button data-jump="${x}">${B}</button>`).join("");a("rail").innerHTML=`<div class="overline">${pn[t.body.origin]} \xB7 30 ticks/s</div>
      <h2>Choose a view</h2>
      <div class="switch" role="group" aria-label="Perspective">
        <button data-view="A">Screen A</button><button data-view="B">Screen B</button><button data-view="ref">Referee</button>
      </div>
      <div class="instrument"><div id="clock" class="overline"></div><div id="meter"></div></div>
      <p id="explain"></p>
      <div class="options jumps" role="group" aria-label="Jump to moment">${M}</div>
      <div class="export"><button class="primary" id="save">${P("download")}Save replay</button>
        <button id="coast" class="subtle" title="Export just the path for Living Coast">Coast path</button></div>
      ${h||!b?'<button id="swap-file" class="link">'+(b?"Return to your race":"Load practice race")+"</button>":""}`,document.querySelectorAll("[data-view]").forEach(x=>x.onclick=()=>f(x.dataset.view)),document.querySelectorAll("[data-jump]").forEach(x=>x.onclick=()=>k(+x.dataset.jump)),a("save").onclick=()=>te("replay-"+t.stateHash+".json",re(t)),a("coast").onclick=()=>te("riders-"+t.stateHash+".json",JSON.stringify(Tt(t.states))),a("swap-file")&&(a("swap-file").onclick=()=>{J(),b?(t=r=h,h=null,o=Math.min(t.a,t.b)):(h=t,t=r=n,o=119),s="A",D()}),l=!0,R(),g(),f(s)}function oe(b,S,M,x){w||(w={who:s,now:o}),A(),r=b,p=x,a("transport").hidden=!M,a("pads").hidden=!0,a("count").hidden=!0,a("toast").hidden=!0,m.max=b.end,Dt(b),o=S[0],f(S[1])}function J(){A(),l=!1,p=null,w&&(s=w.who,o=w.now,w=null),a("toast").hidden=!0,r=t,d={}}function Ze(b){J(),t.body.origin!=="lesson"&&(h=t),t=r=b,s="A",o=Math.min(t.a,t.b)}return m.oninput=()=>k(+m.value),a("before").onclick=()=>k(o-1),a("after").onclick=()=>k(o+1),a("toggle").onclick=I,{attach:D,detach:J,load:Ze,pause:A,seek:k,view:f,study:oe,get tape(){return t}}}async function yn(){wt();let e=await Ot(a("water")),n=Wt(e,Ae()),t,r;function o(){let s=location.hash.slice(1).split("/")[0],i=["race","learn"].includes(s)?s:"replay",h=!t;r?.(),r=null,n.detach(),t=i,document.body.dataset.page=t,a("lower").hidden=!1,a("learning").hidden=t!=="learn",a("frame-info").hidden=t!=="learn",document.querySelectorAll(".mast nav a").forEach(d=>{d.hash==="#"+t?d.setAttribute("aria-current","page"):d.removeAttribute("aria-current")}),t==="race"?r=jt(e,n.load,location.hash.split("/")[1]):t==="learn"?r=Lt(n,Number(location.hash.split("/")[1])):n.attach(),h||(F("main"),scrollTo(0,0))}a("open").onclick=()=>a("file").click(),a("file").onchange=async s=>{let i=s.target.files[0];if(i){s.target.value="";try{if(i.size>_e)throw Error("Choose a replay under 128 KB.");let h=He(await i.text());Le(),n.load(h),location.hash==="#replay"?o():location.hash="replay"}catch(h){Le(h.message+" Your current race is unchanged.")}}},a("notebook").onclick=yt,addEventListener("hashchange",o),o()}yn().catch(e=>Le("The race could not open. "+e.message));})();
