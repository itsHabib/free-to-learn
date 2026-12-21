# Build a Multiplayer Replay Booth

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
**Extract All**. Open `index.html` in the extracted folder. The project ZIP
opens the race directly. In the full collection, choose **Settle the finish**
under **Build a Multiplayer Replay Booth**. Keep the files together. You can
use the lessons offline.

**FTL Studio.** In the folder with the extracted program, run
`.\ftl.exe play replay-booth` in PowerShell on Windows or
`./ftl play replay-booth` in Terminal on macOS. If you installed `ftl`
as a command, run `ftl play replay-booth`. Keep that window open and
use the address it prints.

**Source files.** Node.js runs JavaScript in a terminal. To use the source
project, try `node --version` there. If you see `v22` or higher, you can
start a local server. This program on your computer serves the game to a browser. Otherwise use the browser edition above. From the
Replay Booth folder containing `tools/` run

```sh
node tools/pair.mjs
```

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
the screens first disagreed. Look for **A’s prediction**. Screen A
guessed that an extra stroke would count. How far ahead did that put A?

| Tick 226 | Screen A | Screen B | Referee |
| --- | --- | --- | --- |
| A’s position | 1696 cm | 1684 cm | 1684 cm |

The extra stroke adds 12 cm. We put that guess in the practice race on
the first tick A could paddle again. The referee’s log has no stroke
there. It can’t tell us whether A touched a key. Under **First tick across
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

Find the computer’s address on the network both devices use. For Wi-Fi,
look for **IPv4 address** in the active Wi-Fi connection’s details. It is
four numbers separated by dots. If you are unsure which address to use,
play on one device. From the Replay Booth folder run this command with
your address in place of the example.

```sh
node tools/pair.mjs 192.168.1.23
```

Open the address printed in the terminal on both devices, including
`?relay=1`. Choose **Race**, **Two screens**, then create a room on A
and enter A’s six-character code on B. Choose **Join**. A chooses
**Start race**. The relay holds room connections in memory. It needs no
outside service. Stop it when you finish. If the devices cannot reach
each other, the shared-device and two-window modes still work locally.

In **Two screens**, B sends a press to A’s window, which runs the referee.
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
For lesson 1 edit `position` in `starter/rules.mjs`. Run the first check
from the folder containing `starter/` using Node.js 22 or later.

```sh
node starter/check.mjs 1
```

| Chapter | What to build |
| --- | --- |
| [01 · Rewind a stroke](lessons/01.md) | Carry a position from one step to the next. |
| [02 · Trace a freeze](lessons/02.md) | Separate a late update from a late frame. |
| [03 · Settle a finish](lessons/03.md) | Judge two recorded crossings, including a tie. |
| [04 · Undo a prediction](lessons/04.md) | Go back to a save before the mistaken stroke and replay the strokes that counted. |
| [05 · Ring the bell once](lessons/05.md) | Remember which confirmed finishes have sounded. |
| [06 · Reopen both screens](lessons/06.md) | Restore the newest visible update and investigate a fresh race. |

For lesson 5, choose **Bell** in the practice replay. A game may repeat
a result if it gets no reply. The confirmations at 238 and 244 both name
`finish:1`. How many wins does that announce?

Check a rule, then move the clock to compare your last submitted version
with the practice race. The **Notebook** keeps submissions, earlier tries
and hints in this browser for this address. **Save notebook** downloads the
history. **Save my rules** downloads your latest submitted functions. A
rule you have yet to try uses the starter version. If storage fails you can
choose to work in this tab only. Download before closing or changing the
local address.

## Take a race with you

After a race choose **Review race**. **Save replay** downloads a JSON file
with the accepted presses, each screen’s timing, any recorded prediction
and the finish events. Try **Deliver on time** under **Test a repair**.
It makes each update arrive as soon as the referee sends it. A wait for the next drawing can still freeze the picture. Press the button again to see the original.
**Save replay** always keeps the original. Save it before starting another
race or closing the tab.

Before closing, note the crossing times and **Race check** below the table.
This code comes from the full history of positions, paddle readiness and
crossings that the referee recorded. The practice race gives `ecf6eb74`.

In a fresh copy, choose **Open replay** (**Open** on a phone) and pick your file.
Do the crossing times and code match? A different code means the race
histories differ. Even a match cannot tell you who made the file. The
booth checks the file separately and leaves the current race in place
if it rejects the file.

**Coast path** is for the Living Coast course. It sends only the two
positions on each official tick, including tick zero. Each row is
`[ax, ay, bx, by]`, with coordinates from zero to one measured from
the top left. The file uses `ftl-riders-v1` at 30 ticks per second.
A Coast path lacks the screen histories needed to explain a freeze.
