# Design a wildlife tracker

A park visitor loses sight of a fox on a phone. Change the view, the label and the clock until your friend can find the same moment on another screen. Leave with a working tracker you can open and change.

## Open the course

In the local school, open `index.html` and choose **Design a wildlife tracker**. On the first page, press **Phone**. Try **Follow fox** and watch what the camera does at the edge. Start the course for six guided experiments. You can work offline with a browser and a little arithmetic.

Each lesson asks for a prediction. Try it, change a control, read the picture, then solve two new problems. If you used help, tick the box when you answer. **My notes** keeps attempts and revisions in this browser when storage is available. Download your notes before moving to another browser.

**Build a tracker** lets you combine six choices. With **Send time** selected, pause and send the FOX1 code to a partner. Their tracker opens in the phone view. Compare the picture time, the shoulder position and the pointer. Try a late report while the fox passes behind the tree. The code carries only the example settings. Keep your working tracker with the HTML download.

## Try a technique elsewhere

In **UI examples**, search for **radio** and choose **The jumping dial**. Switch from **Old target** to **Live needle**. In **Edit**, predict what happens when the needle starts at 94. Choose **Run the edit**, check the new gap and save a page you can open offline. Each example has a source view and an optional coding assistant guide.

Open **Agent guide** and use **New project · Catch the next tab**. Give a helper the project ZIP plus the copied task. Ask where the underline should be when you interrupt it at 40% of a move from 10 to 110 pixels. Check a second tap at 70%. Each of the 40 examples includes its own new task in `NEXT.md`, also readable with `ftl example radio-dial --file NEXT.md` for this one. The [first](course-qa/cold/use-rule.json) and [second](course-qa/cold/new-design.json) reader checks led to more precise controls for reproducing the results.

## Let a helper borrow one decision

In **UI examples**, search for **visual hierarchy**. Look for the time to leave in **Catch the moon**, then switch to **I’m at the lookout**. Compare both layouts. In **Agent guide**, open the workshop. A singer and a stage crew need the same times in different orders. Try the 12-minute song. Check what the local model missed when the task included both arithmetic and order.

Every example has `PATTERN.md` with working code, a result and another use. Choose **Use in my project** to add one change and a check. The form previews the whole request. Copy it into your own chat. The browser never sends it.

For a small job, try `moonrise`, `radio-dial`, `branch-posters` or `night-tram`. Open `workshop.html` or copy `HANDOFF.md`. Inspect the reply before replacing a single function in a fresh folder. A model can include extra lines even when you ask it for just one function. Use **Which lines should I keep?** to practice that review.

## Redesign a festival pass

The wind changes the entrance to a balloon show. Open **Updraft** and switch between **First draft** and **Redesign**. Where should Mira meet her friend? Try the hard case with a different picture, a longer gate name and larger words. The ticket measures the button with the same rule as the flower shop in the field guide. Open the note, resize and check it again. Keep a working HTML pass of your own.

Get the starter and start with `look.js`. A helper can use the folder’s `SKILL.md` and `brief.txt`. The same guide helped a different coding assistant design a rehearsal notice. Check tomorrow’s reminder there. Which decisions carried over? Which code could the second project leave out?

## Follow the solo

The stage light jumps when the keyboard player gets the solo. Test two actual proposals by small models, give the second one a reverse cue and decide whether its revision is ready. Change the motion for the next show. Take the project ZIP and give a coding assistant one file to repair. See [how the review works](course-qa/follow-spot.md).

## Pip’s Midnight Mail

Pip touches two letters and earns one point. Lead two coding assistants through a repair. Compare their first replies and their revisions, decide which time the scorekeeper needs and check the result with a new tap. Play three routes and try another person’s ride code. To split the job for real, take the practice ZIP. See [how we checked the five replies](course-qa/midnight.md).

## Night Owl Film Club

Two friends want the last two tickets. Book one for Friday at 9 pm and choose **Trace the mistake**. Try the real suggestion from a small AI model. Now book from one seat left. Could a third visitor still get a ticket?

Choose **Get the team ZIP** to try the two replies in separate copies of the site. Extract it and open the **Start.html** inside. Change just two files. Try a third booking and check who has a ticket.

Try a second case. Change the order of the films and check the time on the ticket. A recording and a screening can each move to a new position in a list. Look at **Track the take** in the music example. What should the cinema remember about the chosen show? Download the starter to give two helpers separate jobs and try their work together.

## Night Parade

Two AI helpers light a festival mask. Both get the right answer at 80. Dim the lamps to 40, compare the gold star under the eye on your right and turn the mask. Did the second lamp do the work? Choose a light by eye and make a print. The one-file workshop in `parade/Night-Parade.html` includes the two replies, the original robot, a mask starter and a separate solution. See [how we checked the picture](course-qa/parade.md).

## Build from Ivy

Use a fresh output directory. These commands assume Node.js 22 or later, the repository dependencies, the Markdown renderer in `courses/agent-team/tools` and local Chrome. The rendering tools use Playwright. Only the builder needs them.

```sh
npm ci --prefix courses/agent-team/tools --ignore-scripts
node courses/interface-studio/tools/build.mjs OUT/interface-studio
node courses/interface-studio/tools/examples.mjs OUT/examples
node courses/interface-studio/tracker/check.mjs
node courses/interface-studio/tools/browser.mjs OUT/interface-studio
node courses/interface-studio/tools/field-guide.mjs OUT/examples
node courses/interface-studio/follow-spot/build.mjs OUT/follow-spot
node courses/interface-studio/tools/spotlight.mjs OUT/follow-spot
node courses/interface-studio/midnight/build.mjs OUT/midnight
node courses/interface-studio/tools/midnight.mjs OUT/midnight
node courses/interface-studio/cinema/build.mjs OUT/cinema
node courses/interface-studio/tools/cinema.mjs OUT/cinema
node courses/interface-studio/tools/three-copies.mjs OUT/cinema
node courses/interface-studio/parade/build.mjs OUT/parade
node courses/interface-studio/tools/parade.mjs OUT/parade
node courses/interface-studio/updraft/build.mjs OUT/updraft
node courses/interface-studio/tools/updraft.mjs OUT/updraft
node scripts/course-standards.mjs interface-studio
```

Open `OUT/interface-studio/index.html`. **School** goes to the parent folder’s `index.html` in the full local edition. The stand-alone course and guide can run alongside each other without that page. An example copied out of the library carries its own README and license.
