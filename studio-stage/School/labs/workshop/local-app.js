(()=>{var Ue={"README.md":`# Specialist Workshop \xB7 Can the sender tell?

A and B edit three notes. A program called the sender must deliver each
reply to the last editor. It sees only how many edits each person made.
Can it get all three replies right?

Read \`ABA\` from left to right. A edited first, then B, then A. Write
down who should get the reply for each note below. You can work on
paper or [open the Workshop](index.html#facts). The examples are made up.

## Two training projects

- [Train the post room sorter](post/index.html). Choose which receipt the machine sees. Follow its votes, compare the next deliveries and give someone your setup to try. The [worked guide](post/README.md) includes an editable JavaScript exercise.
- [Who can light the moon?](dispatch/index.html). A theatre needs a helper. Correct one note, change the rehearsal day, and compare a small text model with a keyword rule. Keep the [Python notebook](dispatch/theatre.ipynb) for your own experiments.

## 1. What survives a summary?

| Note | Edits | Sender sees |
| --- | --- | --- |
| 1 | ABA | A twice, B once |
| 2 | BAA | A twice, B once |
| 3 | AAB | A twice, B once |

The sender uses a fixed rule. It must make the same choice for equal
inputs. Try sending all three to A. How many arrive correctly? Run the
same test for B. Now give the sender the first editor as well. Does that
fix it?

<details>
<summary>Check your prediction</summary>

Sending everything to A gets replies 1 and 2 right. It misses note 3,
\`AAB\`, because B edited it last. Sending everything to B gets only reply 3
right. Keeping the first editor separates note 2 but leaves notes 1 and 3
together. Both start with A and end differently. Either choice misses one.

Keeping the **last** editor works on all three. Notes 1 and 2 can look
alike because both need A. An app that still has the full history could
also offer a single instruction, \u201Cnotify the last editor.\u201D That changes
the actions the sender can take. For note 3 the app reads the final
letter of \`AAB\` and sends to B. The sender still sees two A edits and
one B edit. Only the app needs to see the order.

Could a counter send the first two replies to A and the third to B?
Yes, if the notes arrive in this order. The counter adds an input, the
position in line. Swap notes 1 and 3. Now the same sequence of choices
gets only the middle reply right.

</details>

**Try a different case.** Each press of a switch turns a lamp on if it\u2019s
off and off if it\u2019s on. You know someone pressed it three times. Can you
say whether the lamp is on now?

<details>
<summary>Compare two starting points</summary>

If it starts on, three presses turn it off. If it starts off, three presses
turn it on. The starting state separates the two cases. With that state
available, an odd number of presses flips it and an even number preserves it.

</details>

## Open the experiments offline

Keep the files together when you extract the ZIP. Open the interactive
page in a browser.

| Download | File to open |
| --- | --- |
| Full browser ZIP | \`labs/workshop/index.html\` |
| \`workshop.zip\` | \`index.html\` beside this README |

On the full Workshop page, **Download this project** gives you
\`workshop.zip\`. Some browsers show local files as text when you click a
link. You can open \`workshop.py\`, \`workshop.ipynb\` and \`decision.mjs\`
directly from the same folder as the Workshop\u2019s \`index.html\`.

Choose **Explore without answering** to try an experiment. The **Notebook**
button shows that preview separately from your first answer. Under
**Keep this lesson**, choose **Check your own rule** to type cases in the
scratchpad, or **Open illustrated guide** to read the lesson in a new tab.

Choose **Save offline guide** in any guide for a single HTML file with
pictures and worked examples. Double-click that file to read it.

1. [Find the missing fact](guides/facts.html). Can you tell if a rider\u2019s board will touch water in the next two time steps?
2. [Price a question](guides/cost.html). Choose a mailroom check, then try the same rule on a later batch.
3. [Replay both days](guides/replay.html). Find the first time yesterday\u2019s count of free slots goes wrong today. See why a later job has to wait.

## 2. What is one question worth?

[Try the mailroom](index.html#cost). Eight letters need desk A or B.
You can skip the check for free and send everything to one desk. You can
also read every seal for 1 credit per letter or every district for 2.
Use the same desk each time a check gives the same answer.

These are past letters. The Desk column shows where each letter belongs.
Pick the desk that gets the most letters right in each group. On new
letters, cover that column until you\u2019ve made your choices.

| Seal | District | Desk | Letters |
| --- | --- | --- | ---: |
| Sun | East | A | 4 |
| Moon | East | A | 1 |
| Moon | West | B | 3 |

Each mistake costs 5 credits. Add the cost of the checks to the cost of
the mistakes. Write down the bill for each plan. Which would you choose
if a mistake cost 9?

<details>
<summary>Check the costs</summary>

Five letters need A and three need B. Skipping the check sends all eight
to A. The three mistakes cost 15 credits.

All four suns need A. Three of the four moons need B. Sending suns to A
and moons to B misses the East moon. The eight seal checks cost 8 credits
and the mistake costs 5, for a total of 13. Sending East to A and West to
B costs 16 for the district checks and makes no mistakes.

At 9 credits per mistake the totals become 27, 17 and 16. Upgrading from
seals to districts saves one more mistake for 8 more credits. At 8 per
mistake those two plans tie for the lowest bill.

</details>

**Try the next eight letters.** Go back to 5 credits per mistake. Write
down your old desk choices before you look at the new results.

| Seal | District | Desk | Letters |
| --- | --- | --- | ---: |
| Moon | East | A | 4 |
| Moon | West | B | 1 |
| Sun | West | B | 3 |

How many does your old seal rule miss? What does each plan cost now?

<details>
<summary>Check the old rule before choosing new desks</summary>

Moons still go to B, so four go astray. Suns still go to A, so all three
miss. Seven mistakes cost 35 credits. Add 8 for seals and the bill is 43.
Sending everything to A misses four letters and costs 20. Districts still
cost 16 and get all eight right.

Now pick desks using the new answers. Moons would go to A and suns to B.
Only the West moon would miss, but those answers helped you pick the desks.
You need another batch to test that change.

Districts cost 8 more credits to check. If they stay accurate, they beat
seals as soon as the seal rule makes two mistakes at 5 credits each.
To find out how often that happens, keep the rule fixed and count misses
on more unseen batches.

</details>

**Give the new seal rule a fair test.** Keep sending moons to A and
suns to B. In a third batch, three East moons and one East sun need A.
Three West suns and one West moon need B. Predict the misses before you
score the rule.

<details>
<summary>Check the third batch</summary>

One sun goes to B instead of A. One moon goes to A instead of B.
Two mistakes plus eight checks cost 18 credits. The district rule pays
16 again. To compare both on the same eight letters you\u2019d have to collect
both clues. That costs 24 credits before any mistakes. Budget separately
for that experiment and for running just the plan you pick.

If your aim is to spend less over a month, add up the bills for each
fixed rule. Suppose seals cost 13 on each of two days and 43 on a third.
Districts cost 16 each day. Seals win two days, yet districts cost 48
over all three days against 69 for seals.

</details>

## 3. What else changed?

[Replay a shift](index.html#replay). A can take two jobs, B can take one.
No job finishes before the day ends. The first job can use either desk.
The next two need A. Yesterday the choices were B, A, A.

Give the first job to A today. Before each job, write down the free slots
at both desks. Which entry in yesterday\u2019s record goes stale first?

<details>
<summary>Compare the two traces</summary>

Read each pair as (free at A, free at B).

| Before | Yesterday | Today |
| --- | --- | --- |
| Job 1 | (2, 1) | (2, 1) |
| Job 2 | (2, 0) | (1, 1) |
| Job 3 | (1, 0) | (0, 1) |

The counts differ before job 2, which goes to A on both days. Job 3
has to wait today. Reusing yesterday\u2019s counts would overfill A.

To test a different first choice, start from the same opening state and
update it after **each** action. If actions can change future arrivals
or finishing times, you also need a way to account for those changes.

Try letting job 1 finish just before job 3 on both days. Yesterday
B gets a slot back, leaving (1, 1). Today A gets one back, also
leaving (1, 1). Now job 3 can start either way. A different count
at job 2 can disappear before it changes a decision.

</details>

## Check a small rule of your own

In the [Workshop](index.html#facts), choose **Check your own rule**.
Imagine sorting cards into bins A and B. Each line gives the front of a
card, a vertical bar and every bin that accepts it. The sorter sees only
the front. How many cards can it place correctly?

\`\`\`text
red | A, B
red | B
blue | B
blue | A
\`\`\`

Choose **Check these lines**. Both red cards can go to B. The blue cards
tie. Picking A misses line 3 and picking B misses line 4. Change line 4
to \`blue with stripe | A\` and check again. Does that prove the sorter
can use the stripe?

<details>
<summary>Test what the sorter can see</summary>

Suppose the sorter took photos at 8:55, before the bins opened at 9.
The fronts show red, red, plain blue and blue with a stripe. Cover the
bin answers and shuffle the photos. You can still pick out the striped
card and send it to A. Plain blue goes to B.

Now suppose someone stamps the stripe on after sorting. The photos show
two plain blue cards. Editing the text still scores four out of four,
but the sorter never saw the stripe in time.

</details>

The checker groups exact descriptions after trimming spaces at their
edges. Each line counts once. For each group the checker keeps the
largest number of lines that accept one action. Adding those counts
gives the best score on these lines. If one choice can affect the
next line, use the replay approach instead.

### Run the checker in a terminal

The [JavaScript checker](decision.mjs) is the file \`decision.mjs\` beside
\`index.html\` in the extracted \`workshop.zip\`. If you saved only an
illustrated guide, return to the Workshop. Choose **Check your own rule**
and expand **How the checker works**. Select **Download the JavaScript checker**.
If the code opens as text, save the file as \`decision.mjs\`.

Node.js runs JavaScript outside the browser. Use version 22 or later
for this exercise. Open PowerShell or a terminal in the extracted
folder and type \`node --version\`. If the command is missing or the
number after \`v\` is below 22, you can do the same exercise in the
browser\u2019s **Check your own rule** box.

Save the original four lines as \`cases.txt\` beside \`decision.mjs\`. In
that folder, run this command. The \`-e\` option runs the text between
the double quotes. The \`--input-type=module\` option lets it import the
functions in \`decision.mjs\`.

\`\`\`sh
node --input-type=module -e "import {inspect,parseCases} from './decision.mjs'; import {readFileSync} from 'node:fs'; console.log(JSON.stringify(inspect(parseCases(readFileSync('cases.txt','utf8'))),null,2))"
\`\`\`

With the original lines, \`solved\` is 3 and \`total\` is 4. After the stripe
edit, both values are 4. In \`groups\`, \`winners\` lists every best action.
For the original blue cards, the first winner is A. Its \`misses\` list is
\`[2]\` because JavaScript starts counting at zero. The browser calls that
line 3. Keep the example to 64 lines and 160 characters per line.

## Optional Python experiments

Open [workshop.ipynb](workshop.ipynb) in a notebook editor such as Jupyter.
Choose Python 3 as the kernel, the program that runs each block of code
(called a cell). Run the cells in order. Change one value and rerun its
cell. If you change a price, rerun the later batch too.

For plain Python 3, open a terminal in the folder with
[workshop.py](workshop.py). On Windows run \`py workshop.py\`. On macOS
or Linux run \`python3 workshop.py\`. Save each edit and run the file again.
Look for \u201CExample checks passed\u201D at the end. Both versions use invented
examples and need no extra data or Python packages.

- Set \`DELEGATE\` to \`True\`. The sender can now ask the app to deliver the
  reply. What does the sender still see?
- Raise \`MISTAKE_COST\` to \`9\`. Then raise \`DISTRICT_FEE\` to \`3\`. Compare
  the cheapest plans on both batches.
- Compare \`FIRST = "A"\` with \`FIRST = "B"\`. Switch back to \`"A"\` and set
  \`FINISHES_EARLY\` to \`True\` to let job 1 finish before job 3 arrives.

### Will the rider\u2019s board touch the water?

The warning must say yes or no for the next two equal time steps. The
board\u2019s gap above water fell from 18 to 10 cm in one step. A gap of zero
or less means contact. In Python, \`True\` means contact and \`False\` means
the board stays clear.

Two tables use six earlier runs. All reached 10 cm. Four stayed clear,
so the height table predicts no contact at 10 cm. Of the three falling
boards, two touched water. The direction table predicts contact for a
fall. A third forecast adds the last change to the gap twice. Which
forecast uses the size of the drop?

Run the example with \`NEXT_STEP = -8\`, then change it to \`-2\`. This
changes how far the board falls **after** the warning. Compare all three
forecasts with \`Actual contact\` on both runs. Do any forecasts change?
Which ones are right when the rider slows down?

## If you have the source files

If your folder has \`app.mjs\` but no \`local-app.js\`, serve it locally.
Open a terminal in that folder. With Python 3 installed, run
\`py -m http.server 8000 --bind 127.0.0.1\` on Windows or
\`python3 -m http.server 8000 --bind 127.0.0.1\` on macOS or Linux.
While that command runs, your computer serves the Workshop page from
this folder. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
in a recent browser on the same computer.
Press Ctrl+C in the terminal to stop the server.

## Keep a copy of your attempts

The Workshop\u2019s **Notebook** keeps attempts, hints and revisions in this
browser for the current address. Use **Download JSON** to save a copy
before changing addresses or clearing site data. If the browser blocks
storage, download before leaving the tab. Scratchpad text stays in the tab.
The Python downloads contain only the examples.

If you launch the Workshop through the optional Free to Learn (FTL)
Studio player, its terminal window can show the lesson number, the counts
for the example and how many questions the rule asks per decision.
The ZIP works on its own.
`,"decision.mjs":`// Inspect a small set of cases where equal observations must get the same action.
// Each case has a visible string and a list of acceptable actions, all equally valid.
// The best count on these lines uses a fixed menu of actions.
export function inspect(cases) {
  if (!Array.isArray(cases) || !cases.length) throw new Error("Supply at least one case.");
  const buckets = new Map();
  for (const [i, row] of cases.entries()) {
    if (typeof row?.view !== "string" || !row.view.trim()) throw new Error("Case " + (i+1) + " needs a visible description.");
    if (!Array.isArray(row.accept) || !row.accept.length || row.accept.some(a => typeof a !== "string" || !a.trim())) {
      throw new Error("Case " + (i+1) + " needs a list of acceptable actions.");
    }
    if (!buckets.has(row.view)) buckets.set(row.view, []);
    buckets.get(row.view).push(i);
  }
  const groups = [];
  let solved = 0;
  for (const [view, rows] of buckets) {
    const actions = [...new Set(rows.flatMap(i => cases[i].accept))].sort();
    const counts = actions.map(a => rows.filter(i => cases[i].accept.includes(a)).length);
    const best = Math.max(...counts);
    const winners = actions.filter((_, i) => counts[i] === best);
    const misses = rows.filter(i => !cases[i].accept.includes(winners[0]));
    groups.push({ view, rows, action: winners[0], winners, misses });
    solved += best;
  }
  return { solved, total: cases.length, groups };
}

// One case per line: visible description | acceptable action, another acceptable action
export function parseCases(input) {
  const lines = input.trim().split(/\\r?\\n/);
  if (!input.trim()) throw new Error("Add a case. Use a description, a vertical bar and an action.");
  if (lines.length > 64) throw new Error("Use at most 64 lines in this example.");
  return lines.map((line,i) => {
    const parts = line.split("|").map(p=>p.trim());
    const actions = (parts[1] || "").split(",").map(a=>a.trim());
    if (line.length > 160) throw new Error("Line " + (i+1) + " is over 160 characters.");
    if (parts.length !== 2 || !parts[0] || actions.some(a=>!a)) {
      throw new Error("Line " + (i+1) + " needs one visible description and at least one action. Example: blue | A, B");
    }
    return { view:parts[0], accept:actions };
  });
}
`,"workshop.ipynb":`{
 "cells": [
  {
   "id": "workshop-01",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "# Specialist Workshop \xB7 What should the sender see?\\n",
    "\\n",
    "A and B edit three notes. A program called the sender must deliver each\\n",
    "reply to the last editor. To save space, the app gives the sender only\\n",
    "the number of edits each person made. Can it get all three replies right?\\n",
    "\\n",
    "Read \`ABA\` from left to right. A edited first, then B, then A. Write\\n",
    "down who should get the reply for each of \`ABA\`, \`BAA\` and \`AAB\`.\\n",
    "Then predict whether a rider\u2019s board will touch water and decide what\\n",
    "a mailroom should pay to avoid mistakes.\\n",
    "\\n",
    "Run the blocks of code (cells) in order. At each **Try it**, predict\\n",
    "the result before you run the cell. Change one value and run it again.\\n",
    "In the plain Python copy, save each edit and run the whole file again.\\n",
    "All examples are invented. No extra files, packages or network needed.\\n",
    "The checks cover the examples. Keep your own predictions separately."
   ]
  },
  {
   "id": "workshop-02",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "## 1 \xB7 Which reply goes astray?\\n",
    "\\n",
    "A fixed rule makes the same choice each time it sees the same input.\\n",
    "The sender\u2019s \`view\` is the input it sees. With counts alone, \`ABA\` gives\\n",
    "the pair \`(2, 1)\` because A edited twice and B once.\\n",
    "\\n",
    "We can read the full histories to check a rule. The sender gets only\\n",
    "its view when it chooses. Group the notes by that view. Each note gives\\n",
    "one vote to every action that would work for it.\\n",
    "\\n",
    "A Python \`Counter\` keeps the tally for one view. We reuse it whenever\\n",
    "that view comes up again. A missing count starts at zero. The \`set\` in\\n",
    "\`tally\` makes sure each note votes for an action at most once. Add the\\n",
    "highest count from each group to find the most replies a fixed rule\\n",
    "could deliver.\\n",
    "\\n",
    "\`note_cases\` uses \`yield\` to hand one pair to the loop in \`tally\`.\\n",
    "When the loop asks for another pair, Python resumes just after \`yield\`\\n",
    "and goes on to the next note."
   ]
  },
  {
   "id": "workshop-03",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "from collections import Counter\\n",
    "\\n",
    "NOTES = (\\"ABA\\", \\"BAA\\", \\"AAB\\")\\n",
    "\\n",
    "\\n",
    "def tally(rows):\\n",
    "    \\"\\"\\"Each row gives a visible description and every action it accepts.\\"\\"\\"\\n",
    "    votes = {}\\n",
    "    for view, allowed in rows:\\n",
    "        if not allowed:\\n",
    "            raise ValueError(\\"Give each example at least one known action.\\")\\n",
    "        if view not in votes:\\n",
    "            votes[view] = Counter()\\n",
    "        for action in set(allowed):\\n",
    "            votes[view][action] += 1\\n",
    "    if not votes:\\n",
    "        raise ValueError(\\"Add at least one example.\\")\\n",
    "    return votes\\n",
    "\\n",
    "\\n",
    "def inspect(rows):\\n",
    "    votes = tally(rows)\\n",
    "    return len(votes), sum(max(group.values()) for group in votes.values())\\n",
    "\\n",
    "\\n",
    "def best_action(group):\\n",
    "    \\"\\"\\"Break a tie by taking the first name in alphabetical order.\\"\\"\\"\\n",
    "    best = max(group.values())\\n",
    "    return min(action for action in group if group[action] == best)\\n",
    "\\n",
    "\\n",
    "def note_cases(histories, field, delegate=False):\\n",
    "    for history in histories:\\n",
    "        if not history or set(history) - set(\\"AB\\"):\\n",
    "            raise ValueError(\\"Use A and B for edits. Give each note at least one.\\")\\n",
    "        totals = (history.count(\\"A\\"), history.count(\\"B\\"))\\n",
    "        views = {\\"order\\": history, \\"last\\": (totals, history[-1]),\\n",
    "                 \\"counts\\": totals, \\"first\\": (totals, history[0])}\\n",
    "        allowed = {history[-1]}\\n",
    "        if delegate:\\n",
    "            allowed.add(\\"notify last\\")\\n",
    "        yield views[field], allowed\\n",
    "\\n",
    "\\n",
    "def trace(histories, delegate=False):\\n",
    "    return {field: inspect(note_cases(histories, field, delegate))\\n",
    "            for field in (\\"order\\", \\"last\\", \\"counts\\", \\"first\\")}"
   ]
  },
  {
   "id": "workshop-04",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "**Try it.** First keep the edit order. Then try counts with the last\\n",
    "editor, counts alone and counts with the first editor. Where do two\\n",
    "histories first look alike? Where does a reply first go wrong?\\n",
    "If actions tie, the example picks the first name in alphabetical order.\\n",
    "\\n",
    "Next change \`DELEGATE\` to \`True\`. Now the sender can ask the app to\\n",
    "deliver the reply using its full history. What can the sender still see?\\n",
    "Finally set \`HISTORIES\` to \`(\\"AB\\", \\"BA\\")\` and \`DELEGATE\` back to \`False\`.\\n",
    "Does keeping the first editor help on that pair?"
   ]
  },
  {
   "id": "workshop-05",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "HISTORIES = NOTES\\n",
    "DELEGATE = False\\n",
    "\\n",
    "print(\\"Best fixed rule for each view\\")\\n",
    "for field, (groups, solved) in trace(HISTORIES, DELEGATE).items():\\n",
    "    print(f\\"{field:7}  distinct inputs {groups}, {solved} of {len(HISTORIES)} delivered\\")\\n",
    "\\n",
    "print(\\"What the counts rule does\\")\\n",
    "cases = list(note_cases(HISTORIES, \\"counts\\", DELEGATE))\\n",
    "votes = tally(cases)\\n",
    "for history, (view, allowed) in zip(HISTORIES, cases):\\n",
    "    choice = best_action(votes[view])\\n",
    "    result = \\"delivered\\" if choice in allowed else f\\"miss (needed {history[-1]})\\"\\n",
    "    print(history, view, \\"choose\\", choice, \\"->\\", result)"
   ]
  },
  {
   "id": "workshop-06",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "With the last editor, \`ABA\` and \`BAA\` look alike. Both need A, so that\\n",
    "causes no loss. Counts alone put all three notes in one group. Follow\\n",
    "the votes for that group before the sender chooses.\\n",
    "\\n",
    "| Note added | Votes for A | Votes for B |\\n",
    "| --- | --- | --- |\\n",
    "| ABA | 1 | 0 |\\n",
    "| BAA | 2 | 0 |\\n",
    "| AAB | 2 | 1 |\\n",
    "\\n",
    "A wins. Sending all three replies to A misses \`AAB\`, whose last editor\\n",
    "was B. Adding the first editor leaves \`ABA\` and \`AAB\` together with one\\n",
    "vote each for A and B. For the pair \`AB\` and \`BA\`, the first editors\\n",
    "differ, so each gets its own choice.\\n",
    "\\n",
    "The sender could ask who edited each note last. That would cost one\\n",
    "question per note. With \`DELEGATE\` on, the sender can act on counts\\n",
    "alone. \u201CNotify last\u201D works because the app can look up the last editor.\\n",
    "\\n",
    "What if several actions work for each case? All three cards below look\\n",
    "amber. Each set lists the bins that accept that card. Find a shared bin\\n",
    "for each pair, then try the whole group. Do the pair checks suffice?"
   ]
  },
  {
   "id": "workshop-07",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "amber = [(\\"amber\\", {\\"A\\", \\"B\\"}), (\\"amber\\", {\\"B\\", \\"C\\"}), (\\"amber\\", {\\"A\\", \\"C\\"})]\\n",
    "print(\\"Same input, three cases. Most that one action can serve:\\", inspect(amber)[1])\\n",
    "assert trace(NOTES) == {\\"order\\": (3, 3), \\"last\\": (2, 3),\\n",
    "                       \\"counts\\": (1, 2), \\"first\\": (2, 2)}\\n",
    "assert trace(NOTES, True)[\\"counts\\"] == (1, 3)\\n",
    "assert all(inspect(amber[:i] + amber[i + 1:]) == (1, 2) for i in range(3))\\n",
    "assert inspect(amber) == (1, 2)"
   ]
  },
  {
   "id": "workshop-08",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "The first pair can use B. The last pair can use C. The first and last\\n",
    "cards can use A. Every bin still rejects one of the three cards.\\n",
    "\\n",
    "## 2 \xB7 Will a rider\u2019s board touch the water?\\n",
    "\\n",
    "A warning must say yes or no now. Will the board touch water within\\n",
    "the next two equal time steps? We measure the gap above water in cm.\\n",
    "A gap of zero or less means contact (\`True\`). Staying above water means\\n",
    "no contact (\`False\`).\\n",
    "\\n",
    "Each pair gives the gap one step ago and the gap now. To build practice\\n",
    "answers, \`observed\` repeats the last change twice. From 17 to 10 cm, the\\n",
    "board fell 7 cm. Two more drops of 7 close the gap. From 13 to 10 cm,\\n",
    "two more drops of 3 leave 4 cm.\\n",
    "\\n",
    "Make two lookup tables. Each stores the most common answer for a clue.\\n",
    "All six practice runs reach 10 cm. Two touch water and four stay clear,\\n",
    "so the height table predicts no contact at 10. Two of the three falling\\n",
    "boards touch water, so the direction table predicts contact for a fall.\\n",
    "All three rising boards stay clear.\\n",
    "\\n",
    "If the vote ties or the clue is new, the table returns \`None\` (no\\n",
    "prediction). A wrong answer and a missing answer both count as a miss.\\n",
    "The rider needs a decision now. A rule that can ask for help would need\\n",
    "its own test of whether the answer arrives in time.\\n",
    "A tie hides which answer to prefer. Here we leave that gap visible.\\n",
    "If a decision is compulsory, try a fallback. Always saying yes would\\n",
    "get one of two opposite outcomes right. Check that on new examples.\\n",
    "\`isdisjoint\` checks that no pair of readings appears in both lists.\\n",
    "\\n",
    "\`lambda\` makes a short function. Read \`lambda before, now: now\` as\\n",
    "\u201Cgiven both heights, return the second.\u201D The function returned by\\n",
    "\`train_lookup\` remembers its table. Each time you call that function\\n",
    "it looks up the new clue in the same table.\\n",
    "\\n",
    "**Try it.** Keep both tables fixed for four new runs. Compare them with\\n",
    "\`steady\`, which adds the last change twice. Which drop fools the\\n",
    "direction table? Separately, what will the height table say at 11 cm?"
   ]
  },
  {
   "id": "workshop-09",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "TRAIN = [(h, 10) for h in (17, 16, 13, 8, 6, 3)]\\n",
    "TEST = [(h, 10) for h in (18, 2, 12, 4)]\\n",
    "\\n",
    "\\n",
    "def observed(height, step):\\n",
    "    \\"\\"\\"Check the two future heights in sequence.\\"\\"\\"\\n",
    "    for _ in range(2):\\n",
    "        height += step\\n",
    "        if height <= 0:\\n",
    "            return True\\n",
    "    return False\\n",
    "\\n",
    "\\n",
    "def train_lookup(key):\\n",
    "    rows = []\\n",
    "    for before, now in TRAIN:\\n",
    "        outcome = observed(now, now - before)\\n",
    "        rows.append((key(before, now), {outcome}))\\n",
    "    table = {}\\n",
    "    for clue, count in tally(rows).items():\\n",
    "        if count[True] != count[False]:\\n",
    "            table[clue] = count[True] > count[False]\\n",
    "    return lambda before, now: table.get(key(before, now))\\n",
    "\\n",
    "\\n",
    "by_height = train_lookup(lambda before, now: now)\\n",
    "by_direction = train_lookup(lambda before, now: before > now)\\n",
    "\\n",
    "\\n",
    "def steady(before, now):\\n",
    "    return now + 2 * (now - before) <= 0\\n",
    "\\n",
    "\\n",
    "forecasts = [(\\"Height\\", by_height), (\\"Direction\\", by_direction), (\\"Steady\\", steady)]\\n",
    "for name, method in forecasts:\\n",
    "    misses = [(a, b) for a, b in TEST if method(a, b) != observed(b, b - a)]\\n",
    "    print(name, f\\"{len(TEST) - len(misses)} of {len(TEST)} match. Misses:\\", misses)\\n",
    "print(\\"Separate run, 18 to 11 cm. Height predicts:\\", by_height(18, 11))\\n",
    "print(\\"Actual contact on that steady drop:\\", observed(11, -7))\\n",
    "assert set(TRAIN).isdisjoint(TEST)\\n",
    "assert steady(15, 10) and not steady(14, 10)"
   ]
  },
  {
   "id": "workshop-10",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "Height misses the contact after 18 \u2192 10. Direction misses the slower\\n",
    "drop, 12 \u2192 10. That drop leaves 8 cm, then 6 cm. The calculation gets\\n",
    "all four right because we gave each test run the same steady motion\\n",
    "it assumes. At 11 cm the height table has no entry. That separate run\\n",
    "gets no warning even though two more drops of 7 cm reach the water.\\n",
    "\\n",
    "**Try it.** Keep the readings 18 and 10 cm fixed. The forecasts have to\\n",
    "use those readings before anyone knows the next change. First let the\\n",
    "board keep falling by 8 cm per step. Then change \`NEXT_STEP\` to \`-2\`.\\n",
    "Do any forecasts change? Which are right after the rider slows down?"
   ]
  },
  {
   "id": "workshop-11",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "NEXT_STEP = -8\\n",
    "\\n",
    "print(\\"Prediction from height:\\", by_height(18, 10))\\n",
    "print(\\"Prediction from direction:\\", by_direction(18, 10))\\n",
    "print(\\"Prediction from the two readings:\\", steady(18, 10), \\"(steady motion)\\")\\n",
    "print(\\"Projected gaps in cm:\\", 10 + NEXT_STEP, 10 + 2 * NEXT_STEP)\\n",
    "print(\\"Actual contact:\\", observed(10, NEXT_STEP))\\n",
    "assert observed(10, -8) and not observed(10, -2)"
   ]
  },
  {
   "id": "workshop-12",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "All three forecasts stay fixed. A projected gap of \u22126 cm means the\\n",
    "board reached water during the second step. At the slower speed the\\n",
    "gap stays positive, so only the height table gets it right. The board\\n",
    "slowed after the reading. None of the forecasts could see that change.\\n",
    "\\n",
    "## 3 \xB7 Price a question on the next batch\\n",
    "\\n",
    "A mailroom sends eight letters to desk A or B. A wrong delivery costs\\n",
    "5 credits. You can read every seal for 1 credit each, read every district\\n",
    "for 2 each, or skip the check. Each row gives the seal, district and\\n",
    "right desk for a past letter. Multiplying a list by 4 gives four copies.\\n",
    "\\n",
    "Group letters by the answer to the check. If you skip it, all eight go\\n",
    "in one group called \`*\`. Pick the desk that gets the most letters right\\n",
    "in each group. Which desk gets the moons? The right desk is hidden when\\n",
    "you apply your rule to a new batch."
   ]
  },
  {
   "id": "workshop-13",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "LETTERS = [(\\"Sun\\", \\"East\\", \\"A\\")] * 4 + [(\\"Moon\\", \\"East\\", \\"A\\")] + [\\n",
    "    (\\"Moon\\", \\"West\\", \\"B\\")] * 3\\n",
    "FIELDS = {\\"none\\": lambda row: \\"*\\", \\"seal\\": lambda row: row[0],\\n",
    "          \\"district\\": lambda row: row[1]}\\n",
    "\\n",
    "\\n",
    "def fit(key):\\n",
    "    votes = tally((key(letter), {letter[2]}) for letter in LETTERS)\\n",
    "    return {answer: best_action(group) for answer, group in votes.items()}\\n",
    "\\n",
    "\\n",
    "DESKS = {name: fit(key) for name, key in FIELDS.items()}\\n",
    "\\n",
    "\\n",
    "def mistakes(batch):\\n",
    "    counts = {}\\n",
    "    for name, key in FIELDS.items():\\n",
    "        counts[name] = sum(DESKS[name][key(row)] != row[2] for row in batch)\\n",
    "    return counts\\n",
    "\\n",
    "\\n",
    "def bills(batch, mistake, district_fee):\\n",
    "    if min(mistake, district_fee) < 0:\\n",
    "        raise ValueError(\\"Use nonnegative prices.\\")\\n",
    "    fees = {\\"none\\": 0, \\"seal\\": 1, \\"district\\": district_fee}\\n",
    "    return {name: misses * mistake + len(batch) * fees[name]\\n",
    "            for name, misses in mistakes(batch).items()}\\n",
    "\\n",
    "\\n",
    "def show_bill(batch, title, mistake, district_fee):\\n",
    "    costs = bills(batch, mistake, district_fee)\\n",
    "    lowest = min(costs.values())\\n",
    "    print(f\\"{title}, credits:\\", costs)\\n",
    "    print(\\"Cheapest:\\", [plan for plan in costs if costs[plan] == lowest])\\n",
    "\\n",
    "\\n",
    "print(\\"Frozen desk choices:\\", DESKS)\\n",
    "print(len(LETTERS), \\"letters. Mistakes:\\", mistakes(LETTERS))"
   ]
  },
  {
   "id": "workshop-14",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "Five letters need A and three need B. All four suns need A. Three\\n",
    "of the four moons need B, so the seal rule sends every moon to B.\\n",
    "It misses the one East moon. That\u2019s eight checks plus one mistake.\\n",
    "\\n",
    "**Try it.** Add the cost of all eight checks to the cost of the mistakes.\\n",
    "Keep \`DISTRICT_FEE\` at 2 and try \`MISTAKE_COST\` values of 4, 5, 8 and 9.\\n",
    "Repeat those four trials with the district fee at 3. Which ties for\\n",
    "**the lowest bill** disappear? Ignore ties if another plan costs less."
   ]
  },
  {
   "id": "workshop-15",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "MISTAKE_COST = 5\\n",
    "DISTRICT_FEE = 2\\n",
    "\\n",
    "show_bill(LETTERS, \\"First batch\\", MISTAKE_COST, DISTRICT_FEE)"
   ]
  },
  {
   "id": "workshop-16",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "At 2 per district, skipping and seals tie at 12 when a mistake costs 4.\\n",
    "Seals and districts tie at 16 when it costs 8. Raise the district fee\\n",
    "to 3 and only the first tie remains at these four prices. At 8 per\\n",
    "mistake, skipping and districts both cost 24, but seals cost only 16.\\n",
    "\\n",
    "**Try it.** Return to 5 per mistake and 2 per district. Keep the desk\\n",
    "choices fixed. In the next eight letters, four moons need A, one moon\\n",
    "needs B and three suns need B. The districts still agree with the desk.\\n",
    "How many letters will the old seal rule miss? If you change a price,\\n",
    "rerun the price cell and then this cell."
   ]
  },
  {
   "id": "workshop-17",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "LATER = [(\\"Moon\\", \\"East\\", \\"A\\")] * 4 + [(\\"Moon\\", \\"West\\", \\"B\\")] + [\\n",
    "    (\\"Sun\\", \\"West\\", \\"B\\")] * 3\\n",
    "print(len(LATER), \\"later letters. Mistakes:\\", mistakes(LATER))\\n",
    "show_bill(LATER, \\"Later batch\\", MISTAKE_COST, DISTRICT_FEE)\\n",
    "assert bills(LETTERS, 5, 2) == {\\"none\\": 15, \\"seal\\": 13, \\"district\\": 16}\\n",
    "assert bills(LATER, 5, 2) == {\\"none\\": 20, \\"seal\\": 43, \\"district\\": 16}"
   ]
  },
  {
   "id": "workshop-18",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "Moons go to B, which misses four. Suns go to A, which misses three.\\n",
    "Seven mistakes cost 35 credits. Eight seal checks bring the bill to 43.\\n",
    "Districts cost 16. You could pick better desks for these eight letters\\n",
    "now, but you\u2019d need a new batch to test those choices. District checks\\n",
    "cost 8 more credits than seals. How often do they prevent at least two\\n",
    "mistakes worth 5 credits each? Track both rules on more new batches.\\n",
    "Collecting both clues on eight new letters costs 8 \xD7 (1 + 2) = 24\\n",
    "credits. The two bills estimate what you\u2019d pay to run each rule alone.\\n",
    "Set aside a separate budget for the comparison.\\n",
    "If you want the lowest total spending, add every bill for each rule.\\n",
    "Three days of seals at 13, 13 and 43 cost 69. Three days of districts\\n",
    "at 16 cost 48 even though seals won on two days.\\n",
    "\\n",
    "## 4 \xB7 Change one decision, update every later state\\n",
    "\\n",
    "A has two free slots and B has one. Job 1 can use either desk.\\n",
    "Jobs 2 and 3 need A. No job finishes during the shift. Yesterday\\n",
    "B took job 1. Today A takes it. Which row of yesterday\u2019s list of\\n",
    "free slots goes stale first? Which job is the first to wait?"
   ]
  },
  {
   "id": "workshop-19",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "def replay(first, finishes_early=False):\\n",
    "    if first not in (\\"A\\", \\"B\\"):\\n",
    "        raise ValueError(\\"Choose A or B for job 1.\\")\\n",
    "    free = {\\"A\\": 2, \\"B\\": 1}\\n",
    "    steps = []\\n",
    "    for job, desk in enumerate((first, \\"A\\", \\"A\\"), 1):\\n",
    "        if finishes_early and job == 3:\\n",
    "            free[first] += 1\\n",
    "        before = (free[\\"A\\"], free[\\"B\\"])\\n",
    "        started = free[desk] > 0\\n",
    "        if started:\\n",
    "            free[desk] -= 1\\n",
    "        steps.append((job, before, desk if started else \\"wait\\"))\\n",
    "    return steps"
   ]
  },
  {
   "id": "workshop-20",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "**Try it.** Read each pair of slot counts as (free at A, free at B).\\n",
    "Change \`FIRST\` to \`\\"B\\"\`. Then switch back to \`\\"A\\"\` and set \`FINISHES_EARLY\`\\n",
    "to \`True\`. That releases job 1\u2019s slot just before job 3. If the only\\n",
    "record showed that job 1 started, could it settle the last decision?"
   ]
  },
  {
   "id": "workshop-21",
   "metadata": {},
   "cell_type": "code",
   "execution_count": null,
   "outputs": [],
   "source": [
    "FIRST = \\"A\\"\\n",
    "FINISHES_EARLY = False\\n",
    "\\n",
    "for title, path in [(\\"Yesterday\\", replay(\\"B\\")), (\\"Today\\", replay(FIRST, FINISHES_EARLY))]:\\n",
    "    print(title)\\n",
    "    for job, before, served in path:\\n",
    "        print(\\"Job\\", job, \\"free before\\", before, \\"->\\", served)\\n",
    "assert replay(\\"A\\")[1] == (2, (1, 1), \\"A\\")\\n",
    "assert replay(\\"B\\")[1] == (2, (2, 0), \\"A\\")\\n",
    "assert replay(\\"A\\")[-1][2] == \\"wait\\"\\n",
    "assert replay(\\"A\\", True)[-1][2] == \\"A\\"\\n",
    "print(\\"Example checks passed. What would you need to measure before deciding?\\")"
   ]
  },
  {
   "id": "workshop-22",
   "metadata": {},
   "cell_type": "markdown",
   "source": [
    "Job 2 can go to A on either day, although the slots already differ.\\n",
    "The later wait depends on which job finishes in time. Use the states\\n",
    "produced by each decision. If the decisions also change future arrivals,\\n",
    "this replay would need a model of those arrivals too.\\n",
    "\\n",
    "Imagine that only desk A sends a follow-up request for job 1. One new\\n",
    "job for A then arrives after job 2. In \`replay\`, try replacing\\n",
    "\`(first, \\"A\\", \\"A\\")\` with \`[first, \\"A\\"] + ([\\"A\\"] if first == \\"A\\" else [])\`.\\n",
    "Keep early finishes off. Compare \`replay(\\"B\\")\` with \`replay(\\"A\\")\`.\\n",
    "The first list now ends after job 2. Add this check on a copy.\\n",
    "\`assert len(replay(\\"B\\")) == 2 and len(replay(\\"A\\")) == 3\`\\n",
    "\\n",
    "For your own example, name the observation, the actions and the\\n",
    "assumption behind a rule. Make two cases that look alike but need\\n",
    "different actions. Which information was available in time to help?"
   ]
  }
 ],
 "metadata": {
  "kernelspec": {
   "name": "python3",
   "display_name": "Python 3",
   "language": "python"
  },
  "language_info": {
   "name": "python"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 5
}
`,"workshop.py":`# %% [markdown]
# # Specialist Workshop \xB7 What should the sender see?
#
# A and B edit three notes. A program called the sender must deliver each
# reply to the last editor. To save space, the app gives the sender only
# the number of edits each person made. Can it get all three replies right?
#
# Read \`ABA\` from left to right. A edited first, then B, then A. Write
# down who should get the reply for each of \`ABA\`, \`BAA\` and \`AAB\`.
# Then predict whether a rider\u2019s board will touch water and decide what
# a mailroom should pay to avoid mistakes.
#
# Run the blocks of code (cells) in order. At each **Try it**, predict
# the result before you run the cell. Change one value and run it again.
# In the plain Python copy, save each edit and run the whole file again.
# All examples are invented. No extra files, packages or network needed.
# The checks cover the examples. Keep your own predictions separately.

# %% [markdown]
# ## 1 \xB7 Which reply goes astray?
#
# A fixed rule makes the same choice each time it sees the same input.
# The sender\u2019s \`view\` is the input it sees. With counts alone, \`ABA\` gives
# the pair \`(2, 1)\` because A edited twice and B once.
#
# We can read the full histories to check a rule. The sender gets only
# its view when it chooses. Group the notes by that view. Each note gives
# one vote to every action that would work for it.
#
# A Python \`Counter\` keeps the tally for one view. We reuse it whenever
# that view comes up again. A missing count starts at zero. The \`set\` in
# \`tally\` makes sure each note votes for an action at most once. Add the
# highest count from each group to find the most replies a fixed rule
# could deliver.
#
# \`note_cases\` uses \`yield\` to hand one pair to the loop in \`tally\`.
# When the loop asks for another pair, Python resumes just after \`yield\`
# and goes on to the next note.

# %%
from collections import Counter

NOTES = ("ABA", "BAA", "AAB")


def tally(rows):
    """Each row gives a visible description and every action it accepts."""
    votes = {}
    for view, allowed in rows:
        if not allowed:
            raise ValueError("Give each example at least one known action.")
        if view not in votes:
            votes[view] = Counter()
        for action in set(allowed):
            votes[view][action] += 1
    if not votes:
        raise ValueError("Add at least one example.")
    return votes


def inspect(rows):
    votes = tally(rows)
    return len(votes), sum(max(group.values()) for group in votes.values())


def best_action(group):
    """Break a tie by taking the first name in alphabetical order."""
    best = max(group.values())
    return min(action for action in group if group[action] == best)


def note_cases(histories, field, delegate=False):
    for history in histories:
        if not history or set(history) - set("AB"):
            raise ValueError("Use A and B for edits. Give each note at least one.")
        totals = (history.count("A"), history.count("B"))
        views = {"order": history, "last": (totals, history[-1]),
                 "counts": totals, "first": (totals, history[0])}
        allowed = {history[-1]}
        if delegate:
            allowed.add("notify last")
        yield views[field], allowed


def trace(histories, delegate=False):
    return {field: inspect(note_cases(histories, field, delegate))
            for field in ("order", "last", "counts", "first")}


# %% [markdown]
# **Try it.** First keep the edit order. Then try counts with the last
# editor, counts alone and counts with the first editor. Where do two
# histories first look alike? Where does a reply first go wrong?
# If actions tie, the example picks the first name in alphabetical order.
#
# Next change \`DELEGATE\` to \`True\`. Now the sender can ask the app to
# deliver the reply using its full history. What can the sender still see?
# Finally set \`HISTORIES\` to \`("AB", "BA")\` and \`DELEGATE\` back to \`False\`.
# Does keeping the first editor help on that pair?

# %%
HISTORIES = NOTES
DELEGATE = False

print("Best fixed rule for each view")
for field, (groups, solved) in trace(HISTORIES, DELEGATE).items():
    print(f"{field:7}  distinct inputs {groups}, {solved} of {len(HISTORIES)} delivered")

print("What the counts rule does")
cases = list(note_cases(HISTORIES, "counts", DELEGATE))
votes = tally(cases)
for history, (view, allowed) in zip(HISTORIES, cases):
    choice = best_action(votes[view])
    result = "delivered" if choice in allowed else f"miss (needed {history[-1]})"
    print(history, view, "choose", choice, "->", result)

# %% [markdown]
# With the last editor, \`ABA\` and \`BAA\` look alike. Both need A, so that
# causes no loss. Counts alone put all three notes in one group. Follow
# the votes for that group before the sender chooses.
#
# | Note added | Votes for A | Votes for B |
# | --- | --- | --- |
# | ABA | 1 | 0 |
# | BAA | 2 | 0 |
# | AAB | 2 | 1 |
#
# A wins. Sending all three replies to A misses \`AAB\`, whose last editor
# was B. Adding the first editor leaves \`ABA\` and \`AAB\` together with one
# vote each for A and B. For the pair \`AB\` and \`BA\`, the first editors
# differ, so each gets its own choice.
#
# The sender could ask who edited each note last. That would cost one
# question per note. With \`DELEGATE\` on, the sender can act on counts
# alone. \u201CNotify last\u201D works because the app can look up the last editor.
#
# What if several actions work for each case? All three cards below look
# amber. Each set lists the bins that accept that card. Find a shared bin
# for each pair, then try the whole group. Do the pair checks suffice?

# %%
amber = [("amber", {"A", "B"}), ("amber", {"B", "C"}), ("amber", {"A", "C"})]
print("Same input, three cases. Most that one action can serve:", inspect(amber)[1])
assert trace(NOTES) == {"order": (3, 3), "last": (2, 3),
                       "counts": (1, 2), "first": (2, 2)}
assert trace(NOTES, True)["counts"] == (1, 3)
assert all(inspect(amber[:i] + amber[i + 1:]) == (1, 2) for i in range(3))
assert inspect(amber) == (1, 2)

# %% [markdown]
# The first pair can use B. The last pair can use C. The first and last
# cards can use A. Every bin still rejects one of the three cards.
#
# ## 2 \xB7 Will a rider\u2019s board touch the water?
#
# A warning must say yes or no now. Will the board touch water within
# the next two equal time steps? We measure the gap above water in cm.
# A gap of zero or less means contact (\`True\`). Staying above water means
# no contact (\`False\`).
#
# Each pair gives the gap one step ago and the gap now. To build practice
# answers, \`observed\` repeats the last change twice. From 17 to 10 cm, the
# board fell 7 cm. Two more drops of 7 close the gap. From 13 to 10 cm,
# two more drops of 3 leave 4 cm.
#
# Make two lookup tables. Each stores the most common answer for a clue.
# All six practice runs reach 10 cm. Two touch water and four stay clear,
# so the height table predicts no contact at 10. Two of the three falling
# boards touch water, so the direction table predicts contact for a fall.
# All three rising boards stay clear.
#
# If the vote ties or the clue is new, the table returns \`None\` (no
# prediction). A wrong answer and a missing answer both count as a miss.
# The rider needs a decision now. A rule that can ask for help would need
# its own test of whether the answer arrives in time.
# A tie hides which answer to prefer. Here we leave that gap visible.
# If a decision is compulsory, try a fallback. Always saying yes would
# get one of two opposite outcomes right. Check that on new examples.
# \`isdisjoint\` checks that no pair of readings appears in both lists.
#
# \`lambda\` makes a short function. Read \`lambda before, now: now\` as
# \u201Cgiven both heights, return the second.\u201D The function returned by
# \`train_lookup\` remembers its table. Each time you call that function
# it looks up the new clue in the same table.
#
# **Try it.** Keep both tables fixed for four new runs. Compare them with
# \`steady\`, which adds the last change twice. Which drop fools the
# direction table? Separately, what will the height table say at 11 cm?

# %%
TRAIN = [(h, 10) for h in (17, 16, 13, 8, 6, 3)]
TEST = [(h, 10) for h in (18, 2, 12, 4)]


def observed(height, step):
    """Check the two future heights in sequence."""
    for _ in range(2):
        height += step
        if height <= 0:
            return True
    return False


def train_lookup(key):
    rows = []
    for before, now in TRAIN:
        outcome = observed(now, now - before)
        rows.append((key(before, now), {outcome}))
    table = {}
    for clue, count in tally(rows).items():
        if count[True] != count[False]:
            table[clue] = count[True] > count[False]
    return lambda before, now: table.get(key(before, now))


by_height = train_lookup(lambda before, now: now)
by_direction = train_lookup(lambda before, now: before > now)


def steady(before, now):
    return now + 2 * (now - before) <= 0


forecasts = [("Height", by_height), ("Direction", by_direction), ("Steady", steady)]
for name, method in forecasts:
    misses = [(a, b) for a, b in TEST if method(a, b) != observed(b, b - a)]
    print(name, f"{len(TEST) - len(misses)} of {len(TEST)} match. Misses:", misses)
print("Separate run, 18 to 11 cm. Height predicts:", by_height(18, 11))
print("Actual contact on that steady drop:", observed(11, -7))
assert set(TRAIN).isdisjoint(TEST)
assert steady(15, 10) and not steady(14, 10)

# %% [markdown]
# Height misses the contact after 18 \u2192 10. Direction misses the slower
# drop, 12 \u2192 10. That drop leaves 8 cm, then 6 cm. The calculation gets
# all four right because we gave each test run the same steady motion
# it assumes. At 11 cm the height table has no entry. That separate run
# gets no warning even though two more drops of 7 cm reach the water.
#
# **Try it.** Keep the readings 18 and 10 cm fixed. The forecasts have to
# use those readings before anyone knows the next change. First let the
# board keep falling by 8 cm per step. Then change \`NEXT_STEP\` to \`-2\`.
# Do any forecasts change? Which are right after the rider slows down?

# %%
NEXT_STEP = -8

print("Prediction from height:", by_height(18, 10))
print("Prediction from direction:", by_direction(18, 10))
print("Prediction from the two readings:", steady(18, 10), "(steady motion)")
print("Projected gaps in cm:", 10 + NEXT_STEP, 10 + 2 * NEXT_STEP)
print("Actual contact:", observed(10, NEXT_STEP))
assert observed(10, -8) and not observed(10, -2)

# %% [markdown]
# All three forecasts stay fixed. A projected gap of \u22126 cm means the
# board reached water during the second step. At the slower speed the
# gap stays positive, so only the height table gets it right. The board
# slowed after the reading. None of the forecasts could see that change.
#
# ## 3 \xB7 Price a question on the next batch
#
# A mailroom sends eight letters to desk A or B. A wrong delivery costs
# 5 credits. You can read every seal for 1 credit each, read every district
# for 2 each, or skip the check. Each row gives the seal, district and
# right desk for a past letter. Multiplying a list by 4 gives four copies.
#
# Group letters by the answer to the check. If you skip it, all eight go
# in one group called \`*\`. Pick the desk that gets the most letters right
# in each group. Which desk gets the moons? The right desk is hidden when
# you apply your rule to a new batch.

# %%
LETTERS = [("Sun", "East", "A")] * 4 + [("Moon", "East", "A")] + [
    ("Moon", "West", "B")] * 3
FIELDS = {"none": lambda row: "*", "seal": lambda row: row[0],
          "district": lambda row: row[1]}


def fit(key):
    votes = tally((key(letter), {letter[2]}) for letter in LETTERS)
    return {answer: best_action(group) for answer, group in votes.items()}


DESKS = {name: fit(key) for name, key in FIELDS.items()}


def mistakes(batch):
    counts = {}
    for name, key in FIELDS.items():
        counts[name] = sum(DESKS[name][key(row)] != row[2] for row in batch)
    return counts


def bills(batch, mistake, district_fee):
    if min(mistake, district_fee) < 0:
        raise ValueError("Use nonnegative prices.")
    fees = {"none": 0, "seal": 1, "district": district_fee}
    return {name: misses * mistake + len(batch) * fees[name]
            for name, misses in mistakes(batch).items()}


def show_bill(batch, title, mistake, district_fee):
    costs = bills(batch, mistake, district_fee)
    lowest = min(costs.values())
    print(f"{title}, credits:", costs)
    print("Cheapest:", [plan for plan in costs if costs[plan] == lowest])


print("Frozen desk choices:", DESKS)
print(len(LETTERS), "letters. Mistakes:", mistakes(LETTERS))

# %% [markdown]
# Five letters need A and three need B. All four suns need A. Three
# of the four moons need B, so the seal rule sends every moon to B.
# It misses the one East moon. That\u2019s eight checks plus one mistake.
#
# **Try it.** Add the cost of all eight checks to the cost of the mistakes.
# Keep \`DISTRICT_FEE\` at 2 and try \`MISTAKE_COST\` values of 4, 5, 8 and 9.
# Repeat those four trials with the district fee at 3. Which ties for
# **the lowest bill** disappear? Ignore ties if another plan costs less.

# %%
MISTAKE_COST = 5
DISTRICT_FEE = 2

show_bill(LETTERS, "First batch", MISTAKE_COST, DISTRICT_FEE)

# %% [markdown]
# At 2 per district, skipping and seals tie at 12 when a mistake costs 4.
# Seals and districts tie at 16 when it costs 8. Raise the district fee
# to 3 and only the first tie remains at these four prices. At 8 per
# mistake, skipping and districts both cost 24, but seals cost only 16.
#
# **Try it.** Return to 5 per mistake and 2 per district. Keep the desk
# choices fixed. In the next eight letters, four moons need A, one moon
# needs B and three suns need B. The districts still agree with the desk.
# How many letters will the old seal rule miss? If you change a price,
# rerun the price cell and then this cell.

# %%
LATER = [("Moon", "East", "A")] * 4 + [("Moon", "West", "B")] + [
    ("Sun", "West", "B")] * 3
print(len(LATER), "later letters. Mistakes:", mistakes(LATER))
show_bill(LATER, "Later batch", MISTAKE_COST, DISTRICT_FEE)
assert bills(LETTERS, 5, 2) == {"none": 15, "seal": 13, "district": 16}
assert bills(LATER, 5, 2) == {"none": 20, "seal": 43, "district": 16}

# %% [markdown]
# Moons go to B, which misses four. Suns go to A, which misses three.
# Seven mistakes cost 35 credits. Eight seal checks bring the bill to 43.
# Districts cost 16. You could pick better desks for these eight letters
# now, but you\u2019d need a new batch to test those choices. District checks
# cost 8 more credits than seals. How often do they prevent at least two
# mistakes worth 5 credits each? Track both rules on more new batches.
# Collecting both clues on eight new letters costs 8 \xD7 (1 + 2) = 24
# credits. The two bills estimate what you\u2019d pay to run each rule alone.
# Set aside a separate budget for the comparison.
# If you want the lowest total spending, add every bill for each rule.
# Three days of seals at 13, 13 and 43 cost 69. Three days of districts
# at 16 cost 48 even though seals won on two days.
#
# ## 4 \xB7 Change one decision, update every later state
#
# A has two free slots and B has one. Job 1 can use either desk.
# Jobs 2 and 3 need A. No job finishes during the shift. Yesterday
# B took job 1. Today A takes it. Which row of yesterday\u2019s list of
# free slots goes stale first? Which job is the first to wait?

# %%
def replay(first, finishes_early=False):
    if first not in ("A", "B"):
        raise ValueError("Choose A or B for job 1.")
    free = {"A": 2, "B": 1}
    steps = []
    for job, desk in enumerate((first, "A", "A"), 1):
        if finishes_early and job == 3:
            free[first] += 1
        before = (free["A"], free["B"])
        started = free[desk] > 0
        if started:
            free[desk] -= 1
        steps.append((job, before, desk if started else "wait"))
    return steps


# %% [markdown]
# **Try it.** Read each pair of slot counts as (free at A, free at B).
# Change \`FIRST\` to \`"B"\`. Then switch back to \`"A"\` and set \`FINISHES_EARLY\`
# to \`True\`. That releases job 1\u2019s slot just before job 3. If the only
# record showed that job 1 started, could it settle the last decision?

# %%
FIRST = "A"
FINISHES_EARLY = False

for title, path in [("Yesterday", replay("B")), ("Today", replay(FIRST, FINISHES_EARLY))]:
    print(title)
    for job, before, served in path:
        print("Job", job, "free before", before, "->", served)
assert replay("A")[1] == (2, (1, 1), "A")
assert replay("B")[1] == (2, (2, 0), "A")
assert replay("A")[-1][2] == "wait"
assert replay("A", True)[-1][2] == "A"
print("Example checks passed. What would you need to measure before deciding?")

# %% [markdown]
# Job 2 can go to A on either day, although the slots already differ.
# The later wait depends on which job finishes in time. Use the states
# produced by each decision. If the decisions also change future arrivals,
# this replay would need a model of those arrivals too.
#
# Imagine that only desk A sends a follow-up request for job 1. One new
# job for A then arrives after job 2. In \`replay\`, try replacing
# \`(first, "A", "A")\` with \`[first, "A"] + (["A"] if first == "A" else [])\`.
# Keep early finishes off. Compare \`replay("B")\` with \`replay("A")\`.
# The first list now ends after job 2. Add this check on a copy.
# \`assert len(replay("B")) == 2 and len(replay("A")) == 3\`
#
# For your own example, name the observation, the actions and the
# assumption behind a rule. Make two cases that look alike but need
# different actions. Which information was available in time to help?
`},R=new URL("app.mjs",document.baseURI).href,V=new Map(Object.entries(Ue).map(([e,t])=>[new URL(e,document.baseURI).href,t])),de=location.protocol==="file:"||document.documentElement.hasAttribute("data-bundled-readings");de&&document.addEventListener("click",e=>{let t=e.target.closest?.("a[download][href]");if(!t||e.defaultPrevented||!V.has(t.href))return;e.preventDefault();let n=document.createElement("a");n.download=t.download||t.pathname.split("/").at(-1);let s=URL.createObjectURL(new Blob([V.get(t.href)],{type:"application/octet-stream"}));n.href=s,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)});async function $(e,t){if(!de)return globalThis.fetch(e,t);let n=new URL(e,document.baseURI).href;if(t?.method&&t.method!=="GET")throw Error("Open the Studio player to connect a terminal.");return V.has(n)?new Response(V.get(n)):new Response("Missing reading",{status:404})}function D(e){if(!Array.isArray(e)||!e.length)throw new Error("Supply at least one case.");let t=new Map;for(let[a,o]of e.entries()){if(typeof o?.view!="string"||!o.view.trim())throw new Error("Case "+(a+1)+" needs a visible description.");if(!Array.isArray(o.accept)||!o.accept.length||o.accept.some(r=>typeof r!="string"||!r.trim()))throw new Error("Case "+(a+1)+" needs a list of acceptable actions.");t.has(o.view)||t.set(o.view,[]),t.get(o.view).push(a)}let n=[],s=0;for(let[a,o]of t){let r=[...new Set(o.flatMap(h=>e[h].accept))].sort(),i=r.map(h=>o.filter(p=>e[p].accept.includes(h)).length),c=Math.max(...i),l=r.filter((h,p)=>i[p]===c),d=o.filter(h=>!e[h].accept.includes(l[0]));n.push({view:a,rows:o,action:l[0],winners:l,misses:d}),s+=c}return{solved:s,total:e.length,groups:n}}function pe(e){let t=e.trim().split(/\r?\n/);if(!e.trim())throw new Error("Add a case. Use a description, a vertical bar and an action.");if(t.length>64)throw new Error("Use at most 64 lines in this example.");return t.map((n,s)=>{let a=n.split("|").map(r=>r.trim()),o=(a[1]||"").split(",").map(r=>r.trim());if(n.length>160)throw new Error("Line "+(s+1)+" is over 160 characters.");if(a.length!==2||!a[0]||o.some(r=>!r))throw new Error("Line "+(s+1)+" needs one visible description and at least one action. Example: blue | A, B");return{view:a[0],accept:o}})}var O=["ABA","BAA","AAB"],z={history:"Edit order",last:"Totals + last",counts:"Totals only",first:"Keep first",ask:"Ask each time",action:"Delegate"};function Je(e){if(!Object.hasOwn(z,e))throw new Error("Unknown summary.");return O.map(t=>{let n=[...t].filter(r=>r==="A").length,s=n+"A "+(t.length-n)+"B",a={history:t,last:s+" / last "+t.at(-1),counts:s,first:s+" / first "+t[0],ask:s+" / told "+t.at(-1),action:s},o=[t.at(-1)];return e==="action"&&o.push("notify last"),{view:a[e],accept:o}})}function W(e){return{...D(Je(e)),questions:e==="ask"?1:0}}var y=[["Sun","East","A"],["Moon","West","B"],["Sun","East","A"],["Moon","East","A"],["Sun","East","A"],["Moon","West","B"],["Moon","West","B"],["Sun","East","A"]],ue=[{name:"No check",price:0},{name:"Seal",price:1},{name:"District",price:2}];function L(e,t){if(!Number.isFinite(t)||t<0)throw new Error("Use a nonnegative cost.");return ue.map(({name:n,price:s},a)=>{let o=e.map(([l,d,h])=>({view:["any",l,d][a],accept:[h]})),r=D(o),i=r.total*s,c=(r.total-r.solved)*t;return{name:n,...r,questions:a?1:0,checking:i,mistakes:c,cost:i+c}})}var H=["AB","A","A"],M={A:2,B:1};function I(e,t=H,n=M){if(!/^[AB]+$/.test(e)||e.length>t.length)throw new Error("Specify a desk for each choice.");if(![n.A,n.B].every(o=>Number.isInteger(o)&&o>=0))throw new Error("Each desk needs a nonnegative slot count.");let s={...n},a=t.map((o,r)=>{let i={...s},c=e[r]??[...o].find(d=>s[d]>0);if(c&&!o.includes(c))throw new Error("Ineligible desk for job "+(r+1)+".");let l=c&&i[c]>0?c:null;return l&&s[l]--,{eligible:o,before:i,desk:l,after:{...s}}});return{steps:a,total:a.length,solved:a.filter(o=>o.desk).length,questions:0}}var P=[17,16,13,8,6,3].map(e=>({before:e,now:10})),fe=[18,2,12,4].map(e=>({before:e,now:10}));function te({before:e,now:t}){return t+2*(t-e)<=0}function me(e,t){let n=new Map;for(let s of e){let a=t(s),o=n.get(a)??[0,0];o[Number(te(s))]++,n.set(a,o)}return s=>{let a=n.get(t(s));return!a||a[0]===a[1]?null:a[1]>a[0]}}var we=me(P,e=>e.now),ye=me(P,e=>e.before>e.now);function ge(e){let t={current:we,direction:ye,rule:te};if(!Object.hasOwn(t,e))throw new Error("Choose a forecast method.");let n=t[e],s=fe.map(a=>{let o=a.now-a.before,r=[a.now+o,a.now+2*o].some(i=>i<=0);return{...a,actual:r,prediction:n(a)}});return{rows:s,solved:s.filter(a=>a.actual===a.prediction).length,total:s.length,questions:0}}function be(e){if(!Number.isInteger(e)||e<-10||e>4)throw Error("Choose a change from \u221210 to 4 cm.");let t=fe[0],n=[t.now+e,t.now+2*e],s=n.findIndex(a=>a<=0);return{before:t.before,now:t.now,future:n,firstContact:s===-1?null:s+1,height:we(t),falling:ye(t),rule:te(t)}}var ne=y.map(([,,e])=>e==="A"?"Moon":"Sun"),Ge=L(y,5);function ke(e){if(e.length!==y.length)throw Error("Choose eight seals.");let t=y.map(([,i,c],l)=>{if(!["Sun","Moon"].includes(e[l]))throw Error("Choose Sun or Moon on each letter.");return[e[l],i,c]}),n=L(t,5);function s(i,c){let l=Object.fromEntries(i.groups.map(f=>[f.view,f.action])),d=t.map(([f,b])=>l[["any",f,b][c]]),h=d.filter((f,b)=>f===t[b][2]).length,p=ue[c].price*t.length,u=5*(t.length-h),m=i.groups.filter(f=>f.winners.length>1).map(f=>f.view);return{route:l,destinations:d,solved:h,checking:p,mistakes:u,cost:p+u,ties:m}}let[a,o,r]=Ge.map(s);return{batch:t,none:a,frozen:o,district:r,refit:s(n[1],1)}}function A(e){return'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+{arrow:"M4 12h16M14 6l6 6-6 6",bulb:"M9 18h6M10 21h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z",check:"M4 12l5 5L20 6",cross:"M6 6l12 12M18 6 6 18",retry:"M4 10a8 8 0 1 1 1 7m-1-13v6h6",back:"M4 12h16m-14 0 6-6m-6 6 6 6",down:"M12 4v16m-6-6 6 6 6-6"}[e]+'"/></svg>'}function v(e){return'<span class="mark '+(e==="?"?"unknown":e)+'">'+e+"</span>"}function ve(e){return'<span class="edits">'+[...e].map(v).join(A("arrow"))+"</span>"}function Ve(e){return`<svg class="paths" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${e.map((s,a)=>{let o=(a+.5)*300/e.length;return s.rows.map(r=>{let i=50+r*100,c=s.misses.includes(r)?'class="miss"':"";return`<path ${c} d="M0 ${i} C56 ${i} 42 ${o} 100 ${o}" />
        <circle ${c} cx="3" cy="${i}" r="4"/> `}).join("")}).join("")}</svg>`}function ze({view:e,action:t},n){let[s,a]=e.split(" / "),o=s==="2A 1B"?'<span class="totals">'+v("A")+"\xD72"+v("B")+"\xD71</span>":ve(e),r=a?'<span class="extra">'+a+"</span>":"",c=n?"To "+(t==="notify last"?"Service":t):"To ?";return`<div class="ticket"><span class="payload">${o}${r}</span><span class="stub">${c}</span></div>`}function Xe(e,t){let n=e.rows.map(a=>a+1).join(", "),s=e.action==="notify last"?"delegate to the last editor service":"send to "+e.action;return"Note "+n+" gives "+e.view+(t?", "+s+".":".")}function X(e,t){let n=e.groups,s=t?n:n.map(r=>({...r,misses:[]})),a=n.length===1?"single":"multi",o=O.map((r,i)=>{let c=t&&n.some(d=>d.misses.includes(i)),l=t?A(c?"cross":"check"):"";return`<div class="slip ${c?"bad":""}"><span class="number">0${i+1}</span>${ve(r)}<span class="stamp">${l}</span></div>`});return`<figure class="board notes">
    <div class="note-labels" aria-hidden="true"><span>Edits \xB7 oldest first</span><span>Sender sees</span></div>
    <div class="circuit ${a}" aria-hidden="true">
      <div class="slips">${o.join("")}</div>
      ${Ve(s)}
      <div class="tickets">${n.map(r=>ze(r,t)).join("")}</div>
    </div>
    <figcaption>${t?"<b>"+e.solved+" of 3</b> replies reach the last editor.":"Each letter marks one edit. The rightmost letter is the last editor."}</figcaption>
    <span class="sr">The edits in order are 1, A B A. 2, B A A. 3, A A B. ${n.map(r=>Xe(r,t)).join(" ")}</span>
  </figure>`}function se(e){return`<svg class="seal ${e}" viewBox="0 0 32 32" aria-hidden="true">${e==="Sun"?'<circle cx="16" cy="16" r="7"/><path d="M16 1v5m0 20v5M1 16h5m20 0h5M5 5l4 4m14 14 4 4M5 27l4-4M23 9l4-4" stroke="currentColor" stroke-width="2.8"/>':'<path d="M17 3A10 10 0 1 0 29 22 12 12 0 0 1 17 3Z" />'}</svg>`}function Ae(){let e=[["Letter",y.map((t,n)=>"0"+(n+1))],["Seal",y.map(([t])=>se(t)+"<span>"+t+"</span>")],["District",y.map(([,t])=>t)],["Correct desk",y.map(([,,t])=>v(t))]];return`<figure class="board costs">
    <table class="across"><caption>Eight past letters</caption>${e.map(([t,n])=>'<tr><th scope="row">'+t+"</th>"+n.map(s=>t==="Letter"?'<th scope="col">'+s+"</th>":"<td>"+s+"</td>").join("")+"</tr>").join("")}</table>
    <table class="vertical"><caption>Eight past letters</caption>
      <tr>${e.map(t=>'<th scope="col">'+t[0]+"</th>").join("")}</tr>
      ${y.map((t,n)=>'<tr><th scope="row">'+e[0][1][n]+"</th>"+e.slice(1).map(s=>"<td>"+s[1][n]+"</td>").join("")+"</tr>").join("")}
    </table>
    <figcaption>Match each seal or district to its most common desk. Without a check, send all eight to the same desk.</figcaption></figure>`}function Ze(e,t){return'<span class="seats">'+Array.from({length:M[e]},(n,s)=>'<i class="'+(s<t?"open":"spent")+'"></i>').join("")+"</span>"}function Y(e,t=0){let n=t?e.steps[t-1].after:M,s=H.map((a,o)=>{let r=t>o,i=r?e.steps[o].desk:null,c=r?i?"To "+i:"Waiting":a==="AB"?"A or B":"A only";return`<li class="job ${r?"done":""}"><span>Job 0${o+1}</span><strong>${c}</strong></li>`});return`<figure class="board shift">
    <div class="deskline">${["A","B"].map(a=>`<div class="desk">${v(a)}${Ze(a,n[a])}
      <span>${n[a]} open</span></div>`).join("")}</div>
    <ol class="jobs">${s.join("")}</ol>
    <figcaption>${t?"After job "+t+", A has "+n.A+" open and B has "+n.B+" open.":"Start each job as soon as you can. A filled slot stays filled until the day ends."}</figcaption></figure>`}function Te(e,t){let n=Math.min(...e.map(r=>r.cost)),s=e.filter(r=>r.cost===n).map(r=>r.name),a=s.length>1?s.join(" and ")+" tie":s[0]+" wins";return`<figure class="board bill"><ol>${e.map(r=>{let i=r.cost,c=r.total-r.solved,l=new Set(r.groups.flatMap(h=>h.misses)),d=y.map(([,,h],p)=>{let u=r.groups.find(b=>b.rows.includes(p)).action,m=l.has(p),f=m?`sent to ${u}, needed ${h}`:`correctly sent to ${u}`;return`<li class="${m?"miss":"hit"}" aria-label="Letter ${p+1} ${f}" title="Letter ${p+1} ${f}">
        <span aria-hidden="true">${p+1}</span><b aria-hidden="true">${m?"\xD7":"\u2713"}</b>
        </li>`});return`<li class="price">
      <div class="row"><span>${r.name}${i===n?" \xB7 best":""}</span><strong>${i} credits</strong></div>
      <svg viewBox="0 0 48 1.6" role="img" aria-label="${r.checking} check credits and ${r.mistakes} mistake credits">
        <rect width="48" height="1.6" fill="#102729"/>
        <rect width="${r.checking}" height="1.6" fill="#95ead3"/>
        <rect x="${r.checking}" width="${r.mistakes}" height="1.6" fill="#ff865e"/>
      </svg>
      <div class="formula"><span>${r.checking} for checks</span> + <span>${c} ${c===1?"miss":"misses"} \xD7 ${t}</span></div>
      <ol class="routing" aria-label="Letters with ${r.name.toLowerCase()}">${d.join("")}</ol>
    </li>`}).join("")}</ol>
    <figcaption>${a} at ${n} credits for eight letters. Each full bar spans 48 credits. A tick means the letter reached its desk. A cross marks a miss. Compare letter 4 with 2, 6 and 7.</figcaption>
  </figure>`}function Se(e,t,n){return`<div class="compare">
    <div><h3>Yesterday \xB7 B first</h3>${Y(e,n)}</div>
    <div><h3>Today \xB7 ${t.steps[0].desk} first</h3>${Y(t,n)}</div>
  </div>`}function Qe([e,t],n){let s='<path d="M-28 -5 Q-31 -5 -30 -2 Q-27 4 -10 4 H17 Q30 4 33 -4 Q24 -1 10 -2 Z"/>';return`<g transform="translate(${n?236:28},48)">
    <text y="-18" class="plot-head">RUN 0${n+1}</text>
    <path d="M0 135H170 M0 75H170" stroke="#91b1a9" stroke-dasharray="4 5" fill="none"/>
    <path d="M0 135V156H170V135Z" fill="#388182"/>
    <path d="M0 135H170" stroke="#8cebd2" stroke-width="2"/>
    <path d="M${e>t?40:66} ${135-e*6+(e>t?0:(e-t)*6*26/90)} L${e>t?104:130} ${135-t*6-(e>t?(e-t)*6*26/90:0)}" stroke="#f3d491" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
    <g transform="translate(40,${135-e*6})" stroke="#ffebbe" stroke-width="1.5" fill="#19393b">${s}</g>
    <g transform="translate(130,${135-t*6})" fill="#ffb17b">${s}</g>
    <text x="40" y="${124-e*6}" text-anchor="middle">${e} cm</text>
    <text x="130" y="${124-t*6}" text-anchor="middle">${t} cm</text>
    <text x="40" y="178" text-anchor="middle">Earlier</text>
    <text x="130" y="178" text-anchor="middle">Now</text>
  </g>`}function Ee(e,t){return e==="facts"?`<figure class="board motion">
    <svg viewBox="0 0 434 239" role="img" aria-label="Run 1 goes from 18 centimetres to 10. Run 2 goes from 2 centimetres to 10.">
      ${t.heights.map(Qe).join("")}
    </svg>
    <figcaption>Each pair shows the gap between the board and the water, one step apart.</figcaption></figure>`:e==="cost"?`<figure class="board parcel">
    <div class="batch"><h3>First sender \xB7 8 letters</h3>
      <div class="route">${v("A").repeat(t.certainA)}</div></div>
    <div class="batch"><h3>Second sender \xB7 4 letters</h3>
      <div class="route">${v("A").repeat(t.uncertainA)}${v("B").repeat(t.uncertainB)}</div></div>
    <figcaption>You see the sender before buying any check. Each letter here shows the right desk after delivery.</figcaption></figure>`:`<figure class="board parcel"><div class="batch"><h3>Yesterday</h3>
    <div class="route">${v("B")}${A("arrow")}${v("A")}${A("arrow")}${v("A")}</div></div>
    <div class="batch"><h3>Today</h3><div class="route">${v("A")}${A("arrow")}${v("?")}${A("arrow")}${v("A")}</div></div>
    <figcaption>Read each row in job order. A and B can both take job 2. Job 3 requires A.</figcaption></figure>`}function xe(e){return`<table class="results">
    <caption>Water contact within two steps</caption>
    <thead><tr><th scope="col">Run</th><th scope="col">Gap (cm)</th><th scope="col">Call</th><th scope="col">Result</th><th scope="col">Check</th></tr></thead>
    <tbody>${e.rows.map((n,s)=>{let a=n.prediction===n.actual?"Match":"Miss";return`<tr><th scope="row">0${s+1}</th><td>${n.before} \u2192 ${n.now}</td><td>${n.prediction?"Touch":"Clear"}</td>
      <td>${n.actual?"Touch":"Clear"}</td><td class="${a.toLowerCase()}">${a}</td></tr>`}).join("")}</tbody>
  </table>`}var et=W("counts").solved,oe=L(y,5),Be=[oe[1],oe[2],oe[0]],tt=Be.findIndex(e=>e.cost===Math.min(...Be.map(t=>t.cost))),q={facts:{title:"Who gets the reply?",intro:"Two people, A and B, edited three notes. Each reply must reach the last person to edit that note. You see the order. The sender sees only edit totals, so equal totals go to the same person.",question:"At best, how many of the three replies can the sender get right?",options:["1 reply","2 replies","3 replies"],correct:et-1,data:{histories:O,input:"counts",actions:["A","B"]},hints:["Look at the right end of each row. That letter marks the person who needs the reply.","Try sending all three to A, then all three to B. Equal totals must get the same choice.","Take two different notes, AB and BA. Both have one A and one B. Sending both to A reaches the right person only for BA. Sending both to B reaches the right person only for AB. Either way, only one reply gets through."],principle:"Group cases by what the sender can see. Within each group, ask whether one action works for every case. If it cannot, find two cases that disagree or list the actions each case allows.",detail:"A fixed rule has to pick one action for each distinct input. Count how many records accept each action. Keep the largest count in each group, then add those counts. Here, a random guess from the same inputs cannot beat this total on average.",limit:"The result covers these records, these actions and equal costs. Adding a field can split a group. The sender can also ask the app to notify the last editor of each note. The same request works for every note if the app still knows the edit order. Neither change guarantees the same result on a new batch.",feedback:["One reply would reach the right person if B got all three. Compare the last letters of notes 1 and 2.","Sending everything to B would get only the third reply right.","The sender gets the same totals three times. It must choose one recipient for all three."],answer:"The best rule gets 2 of 3.",why:"Sending everything to A works for notes 1 and 2. It misses note 3. Even a larger AI model following that rule cannot tell these notes apart.",action:"Change the summary"},cost:{title:"Is a check worth it?",intro:"A mailroom routes letters to desk A or B. Pick one rule for all eight letters. Reading the seal costs 1 credit per letter. Reading the district costs 2. You can skip the check for free and pick one desk for all eight.",question:"A wrong desk costs 5 credits. Which rule costs least across all eight letters?",options:["Read the seal","Read the district","No check"],correct:tt,data:{letters:y,mistake:5,costs:{seal:1,district:2,none:0}},hints:["Sort the letters by seal. Each group must go to one desk because the rule sees only that seal.","Count the mistakes after picking the most common desk for each seal. Include the cost of reading all eight seals, even the ones that confirm your guess.","Consider four letters that all look alike. Three need A, one needs B. Sending them all to A costs one mistake, or 5 credits. Four perfect checks at 2 credits each cost 8 credits, so here it pays to skip the check."],principle:"Count the mistakes a question prevents. Multiply by the cost of a mistake and compare that saving with the price of asking everyone.",detail:"Sending all the moons to B fixes letters 2, 6 and 7 but sends letter 4 to the wrong desk. That\u2019s two fewer mistakes overall. Reading eight seals costs 8 credits, so you save money when each mistake costs more than 4. Districts cost another 8 to catch the last miss.",limit:"These numbers use the past letters as a fixed batch. For a new batch, choose the rule on earlier letters and measure its cost on later ones. If desks have different costs, compare the total harm from each choice.",feedback:["Only letter 4 needs A despite its moon seal.","Reading every district prevents all mistakes, but the eight readings alone cost 16 credits.","Skipping the check sends all eight to A. Three misses cost 15 credits."],answer:"Reading the seal costs 13 credits.",why:"Send suns to A and moons to B. Reading eight seals costs 8. One miss adds 5. Both other rules cost more.",action:"Change the price"},replay:{title:"Who takes the first job?",intro:"Three jobs arrive in order. Desk A can take two jobs. Desk B can take one. Each job needs a slot until the day ends. Only A can take jobs 2 and 3.",question:"Yesterday B took job 1. If A takes it instead, how many jobs can start today?",options:["1 job","2 jobs","3 jobs"],correct:I("A").solved-1,data:{jobs:H,initial:M,first:"A"},hints:["Cross off one A slot for the first job. It stays filled because no job finishes today.","Both later jobs need A. Compare the number of remaining A slots with the number of jobs that need them.","Consider two jobs and one slot at each desk. Job 1 can use either desk. Job 2 needs B. Assigning job 1 to A leaves B free, so both can start. Giving job 1 to B leaves job 2 waiting."],principle:"After changing a decision, recalculate what is still available before you decide again. Yesterday\u2019s choices tell you what happened on one path.",detail:"Write down the open slots before each job. Subtract a slot only if a desk accepts the job, then use that new count for the next one. Run each day independently. Copying yesterday\u2019s available slots into today would allow A to accept three jobs with only two slots.",limit:"This replay holds arrivals and job requirements fixed. If choices change which jobs arrive or how long they take, the log alone cannot settle what a different choice would have caused.",feedback:["A begins with two slots. It can still take one more job after the first.","A uses one slot on job 1 and its last slot on job 2.","The slot at B cannot help the third job. That job needs A."],answer:"Two jobs can start.",why:"Job 3 waits. Yesterday A still had both slots after job 1. Today\u2019s first choice changes the starting point for job 2.",action:"Replay the shift"}},je={facts:{title:"Can you predict a splash?",intro:"You\u2019re writing a splash alert. Two runs show the board 10 cm above the water now. In each run the gap changes by the same amount every step. Predict whether the board will touch the water in the next two steps.",question:"The alert sees the exact height now. Which extra fact can it use in time to get both runs right?",data:{heights:[[18,10],[2,10]],horizon:2,units:"cm",constantChange:!0},options:["Height in millimetres","Previous height","Eventual landing time"],correct:1,answer:"Keep one earlier height.",feedback:["Both heights become 100 mm. The two runs still look the same.","The earlier heights separate the records and give the change per step.","The landing happens later. A replay can tell you the result, but the alert must act before it happens."],why:"Run 1 drops 8 cm a step and reaches water within two steps. Run 2 rises 8 cm a step.",action:"Try a small model"},cost:{title:"Two senders, one price",intro:"Twelve letters have no seal. Your records show that eight come from a sender who always uses A. The other four come from a sender who uses each desk twice. You can read the sender for free.",question:"A wrong delivery costs 5 credits. A district check costs 2 and always picks the right desk. Which plan costs least?",data:{certainA:8,uncertainA:2,uncertainB:2,missCost:5,checkCost:2},options:["Check all twelve","Check none","Check only the four"],correct:2,answer:"Check the four uncertain letters.",feedback:["Twelve checks cost 24 credits. Eight checks pay for a desk you already know.","Sending all four uncertain letters to one desk misses twice. That costs 10 credits.","Those four checks are enough to avoid both expensive mistakes."],why:"Check just four for 8 credits. Skip every check and two mistakes cost 10 credits. Checking all twelve costs 24 credits.",action:"Check a new price"},replay:{title:"Can you start all three?",intro:"A starts with two slots. B has one. Jobs 1 and 2 can use either desk. Job 3 needs A. Yesterday B took job 1 and A took job 2. Today A already took job 1. No slots reopen.",question:"What should the dispatcher do with job 2 to start all three?",data:{first:"A",oldFirst:"B",jobs:["AB","AB","A"],initial:M},options:["Use B, now free","Keep yesterday\u2019s choice of A","Hold job 2 until tomorrow"],correct:0,answer:"Give job 2 to B.",feedback:["Today B still has the slot it used yesterday.","Sending job 2 to A uses A\u2019s last slot and leaves job 3 waiting.","Waiting leaves job 2 out of today\u2019s count even though B can take it."],why:"Sending job 2 to B saves A\u2019s remaining slot for job 3. Rebuild the record after the first change.",action:"Replay this handoff"}},Ce={facts:{title:"What if the motion changes?",intro:"Two boards move from 18 cm to 10 cm. One keeps falling. The other jumps and stays clear for two steps. You know only the two heights when you have to predict a splash.",question:"Which report fits both runs before you know which rider jumps?",data:{heights:[[18,10],[18,10]],jump:"unknown"},options:["Always predict a splash","Always predict a jump","Report uncertainty"],correct:2,answer:"The next move is unknown.",feedback:["The rider who jumps stays clear. The calculation assumed a steady drop.","One rider keeps falling. Matching the two earlier heights cannot identify a future jump.","Both boards fell from 18 to 10 cm. The forecast assumed the same drop each step. The jump breaks that assumption."],why:"Even both heights together cannot guarantee the result if the motion can change.",action:"Open the checker"},cost:{title:"A cheaper mistake",intro:"Six claims look alike until you check their case numbers. Four need desk A and two need B. Looking up a number always gives the right desk and costs 2 credits. A mistake costs 3 credits.",question:"Choose one rule for all six. Which spends less?",data:{a:4,b:2,missCost:3,checkCost:2},options:["Send all to A","Check every claim","They cost the same"],correct:0,answer:"Send all six to A.",feedback:["The two missed claims cost 6 credits in total.","Checking every claim removes two errors but costs 12 credits.","The exact check is cheaper than a single mistake, but you pay for it six times."],why:"Two mistakes cost less than six checks. This choice assumes the stated credit cost covers the full harm.",action:"Test the old mail rule"},replay:{title:"A slot comes back",intro:"A has one slot. B has one. A takes the first job. Job 2 needs A at noon. The first job may finish before noon or later. The log says only that it started.",question:"Which fact do you need to decide whether job 2 can start at noon?",data:{a:1,b:1,at:"noon",first:"A",second:"A",release:"unknown"},options:["Yesterday\u2019s schedule","Whether A is free at noon","Whether B is free at noon"],correct:1,answer:"Check A\u2019s free slots at noon.",feedback:["Yesterday\u2019s run cannot say when today\u2019s first job finishes.","That reading includes both the earlier assignment and any slot that has reopened.","The second job needs A. A spare slot at B cannot take it."],why:"The start log leaves two different outcomes possible. A new reading can separate them.",action:"Open the match counter"}},K={title:"Would yesterday\u2019s rule still work?",intro:"The mailroom programmed its sorter yesterday. Sun goes to A, Moon to B. Today eight letters arrived. All five meant for A had moons. All three meant for B had suns. The machine kept its old rule. Each seal cost 1 credit to read. Each mistake cost 5.",question:"A colleague groups today\u2019s letters by seal, chooses a desk for each group and reports 8/8. How many did the machine actually deliver correctly?",options:["All eight","Seven","None"],correct:2,data:{yesterday:y,today:{a:"Moon",b:"Sun"},read:1,miss:5},answer:"The sorter missed all eight.",feedback:["You can get eight after you see the correct desks and reverse the rule. The machine did its work before that.","Seven was yesterday\u2019s score. Look at where the machine sent today\u2019s five moons.","All five moons went to B and all three suns went to A. Both groups needed the opposite desk."],why:"Reading eight seals cost 8 credits. Eight mistakes added 40. The actual bill was 48 credits.",action:"Compare both rules"};var ae=[["current","Height","All six training runs showed 10 cm. Four stayed clear. This model predicts clear for every fresh run."],["direction","Direction","Two of the three falling boards in training touched water. The table predicts a splash for every falling board. See the slow drop in run 3."],["rule","Calculate","Start with 10 cm. Add twice the change per step. A result of zero or less means the board touched the water in time."]];function nt(e,t){let n=ae.map(([o,r])=>`<button data-predict="${o}">${r}</button>`).join("");e.innerHTML=`<h3>A model you can inspect</h3>
    <p>Train two small lookup tables on six practice runs. Height remembers the most common outcome for each height. Direction remembers it for falling and rising boards separately. Freeze those choices before testing four different runs. Compare them with a calculation that assumes steady motion.</p>
    <div class="toggles" role="group" aria-label="Forecast method">${n}</div>
    <div class="comparison" aria-live="polite"></div>
    <details><summary>Where did the votes come from?</summary>
      <p>The six practice runs started at ${P.slice(0,-1).map(o=>o.before).join(", ")} and ${P.at(-1).before} cm. All reached 10 cm at the next reading. We used the exact change per step to label each practice run.</p>
      <p>Only the boards starting at 17 and 16 cm touched the water in time. The four runs in the table start at different heights. This tiny sample only tests the rules on these runs.</p>
    </details>`;let s=[...e.querySelectorAll("button")];function a([o,,r]){let i=ge(o);t(i),s.forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.predict===o))),e.querySelector(".comparison").innerHTML=`<div>${xe(i)}</div>
      <div class="reason"><strong>${i.solved} of 4 forecasts match.</strong><p>${r}</p></div>`}s.forEach((o,r)=>o.onclick=()=>a(ae[r])),a(ae[0])}function st(e){let t=e.querySelector(".check-result");try{let n=pe(e.querySelector("textarea").value),s=D(n),a=s.groups.map(o=>{let r=o.misses.map(l=>l+1),i=o.winners.join(" or "),c=r.length?"Picking \u201C"+o.action+"\u201D misses "+(r.length>1?"lines ":"line ")+r.join(", ")+".":"Every line in this group accepts that choice.";return o.view+" \u2192 "+i+". "+c});t.textContent=s.solved+" of "+s.total+` possible with these inputs.

`+a.join(`
`)}catch(n){t.textContent=n.message}}var re;function $e(e){e.innerHTML=`<div tabindex="-1" id="own">
    <h2>Check your own rule</h2>
    <p>Try a letter first. For a moon seal that needed desk A, type <code>moon | A</code>. Each line gives what a rule can see, a vertical bar, then the actions that work. Use commas for several acceptable actions. Two identical descriptions must get the same action.</p>
    <p id="scope"><strong>Use independent cases that count equally.</strong> This checker counts matches. Three jobs that accept A can score 3 of 3 even if A has only two slots. Use Replay for shared slots and One question for prices.</p>
    <div class="comparison scratch">
      <div>
        <label for="rows">Visible description | acceptable actions</label>
        <textarea id="rows" rows="5" spellcheck="false" aria-describedby="scope scratch-limit">red | A, B
red | B
blue | B
blue | A</textarea>
        <button class="primary">Check these lines</button>
      </div>
      <div class="reason">
        <p id="scratch-limit"><span id="starter-idea">On the four starter lines, try adding a fact to one blue line. Can a rule now solve all four? </span>The scratchpad is temporary. It stays in this tab.</p>
        <p class="check-result" role="status"></p>
      </div>
    </div>
    <details><summary>Can every pair agree while the group fails?</summary>
      <p>Try these three lines. For each pair, find one shared action. Then check all three lines together. What gets lost if you only inspect pairs?</p>
      <pre>amber | A, B
amber | B, C
amber | A, C</pre>
    </details>
    <details><summary>How the checker works</summary>
      <p>For each visible description, count how many lines accept each action. Keep the action that covers the most lines. If two actions tie, this checker lists both and shows the misses for the first in sorted order.</p>
      <p>Add the best count from every group. No fixed rule using only these descriptions can do better on these lines. New lines may change which action wins. This calculation assumes every line counts equally and one choice cannot change another.</p>
      <p><a href="decision.mjs" download>Download the JavaScript checker</a> or open the <a href="README.md" download>text guide</a>. Both work offline.</p>
    </details>
  </div>`;let t=e.querySelector("textarea"),n=t.value;re!==void 0&&(t.value=re);let s=e.querySelector("#starter-idea");s.hidden=t.value!==n,t.oninput=()=>{re=t.value,s.hidden=t.value!==n,e.querySelector(".check-result").textContent=""},e.querySelector("button").onclick=()=>st(e)}function Ie(e,t,n){let{prediction:s,feedback:a,goTo:o,sendMeasure:r,openChecker:i}=n,c=je[e];t.innerHTML=`<section class="case" tabindex="-1" id="transfer">
    <p class="eyebrow">Try a new case</p>
    <h2>${c.title}</h2>
    <p>${c.intro}</p>
    <div class="demo">
      <div class="figure">${Ee(e,c.data)}</div>
      <div class="question"></div>
    </div>
    <div id="comparison" tabindex="-1" hidden></div>
    <div id="variant" tabindex="-1"></div>
    <div id="motion-change" tabindex="-1" hidden></div>
    <div id="new-batch" tabindex="-1" hidden></div>
  </section>`;let l=t.querySelector(".question"),d=t.querySelector("#variant"),h=t.querySelector("#comparison"),p=t.querySelector("#motion-change"),u=t.querySelector("#new-batch");function m(){let g=Ce[e];d.innerHTML=`<div><p class="eyebrow">One more change</p><h3>${g.title}</h3>
      <p>${g.intro}</p></div><div class="question"></div>`;let x=d.querySelector(".question"),T=e==="facts",S=()=>{p.hidden=!1,ot(p,i)};s(x,e+"-variant",g,B=>{let _=T?{...g,action:"Change the speed"}:g,j=e==="cost";if(a(x,_,B,()=>{p.hidden=u.hidden=!0,m(),d.querySelector("input").focus()},T?()=>o("motion-change"):j?()=>o("new-batch"):i),j&&(u.hidden=!1,u.firstChild||at(u,{prediction:s,feedback:a,goTo:o,openChecker:i})),T){S();let C=document.createElement("button");C.className="text-link",C.textContent="Open the checker",C.onclick=i,x.querySelector(".response").append(C)}},T?()=>{S(),o("motion-change")}:null)}let f=e==="cost"?"variant":"comparison";function b(){if(e==="facts"&&(h.hidden=!1,nt(h,r)),e==="replay"){let x=function(T){g.forEach(G=>G.setAttribute("aria-pressed",String(G===T)));let{first:S,jobs:B,initial:_}=c.data,j=I(S+(T===g[0]?"A":"B"),B,_),he=j.steps.map(G=>G.desk??"waiting").join(" \u2192 "),C=j.steps[2].before;h.querySelector(".story").textContent=he+". Before job 3, A has "+C.A+" open and B has "+C.B+" open. "+(C.A?"That last job gets the A slot it needs.":"The spare slot at B cannot take job 3."),r(j)};h.hidden=!1,h.innerHTML=`<h3>Change one choice at a time</h3>
        <p>Compare your choice with this starting run. We send job 2 to A. Switch to B and check which slot remains for job 3.</p>
        <div class="toggles" role="group" aria-label="Assign job 2"><button>Send to A</button><button>Send to B</button></div>
        <p class="story" aria-live="polite"></p>`;let g=[...h.querySelectorAll("button")];g.forEach(T=>T.onclick=()=>x(T)),x(g[0])}d.firstChild||m()}function E(){h.hidden=!0,s(l,e+"-transfer",c,g=>{a(l,c,g,E,()=>o(f)),h.hidden&&b()},e==="cost"?null:()=>{h.hidden&&b(),o(f)})}E()}function ot(e,t){e.innerHTML=`<h3>Slow the board down</h3>
    <p>Keep the first two readings at 18 and 10 cm. The lookup tables and calculation have already made their forecasts. Change the motion that follows. Where does the calculation first fail?</p>
    <div class="comparison">
      <div class="motion board"><div id="projection"></div></div>
      <div class="control">
        <label for="step">Change per future step (cm)</label>
        <div class="range">
          <input type="range" id="step" min="-10" max="4" value="-8">
          <output for="step">\u22128</output>
        </div>
        <div class="story" aria-live="polite"></div>
      </div>
    </div>
    <p>We extend both steps on paper. A gap of zero or less means contact. The alert only gets the first two readings. It never gets to see the slider.</p>
    <button class="text-link">Open the checker</button>`;let n=e.querySelector("input"),s=o=>o<0?"\u2212"+Math.abs(o):String(o);function a(){let o=Number(n.value),{before:r,now:i,future:c,rule:l,firstContact:d,height:h,falling:p}=be(o);e.querySelector("output").value=s(o);let u=S=>S?"splash":"clear",m=p===l?"Direction and Calculate both predict "+u(p)+".":"Direction predicts "+u(p)+". Calculate predicts "+u(l)+".",f=d?"Contact on step "+d+".":"Still clear after two steps.",b=d?o===i-r?"The drop continues at the same rate. The calculation matches.":"The speed changed. The calculation still got the outcome right this time.":"Even the calculation misses. It assumed the old drop would continue.",E=[r,i,...c],g="Gaps in cm. Before "+r+", now "+i+", then "+c.join(" and ")+". "+f,x=E.map((S,B)=>[48+B*99,177-S*6.2]),T=x.map(([S,B],_)=>{let j=_<2?"#95ead3":"#ff956e";return'<circle cx="'+S+'" cy="'+B+'" r="6.5" fill="'+j+'"/><text x="'+S+'" y="'+(B-13)+'" text-anchor="middle">'+s(E[_])+"</text>"}).join("");e.querySelector("#projection").innerHTML=`<svg viewBox="0 0 396 266" role="img" aria-label="${g}">
      <rect x="0" y="177" width="396" height="89" fill="#276361"/>
      <path d="M198 22V246" stroke="#ffffff75" stroke-dasharray="4 5"/>
      <path d="M0 177H396" stroke="#95ead3"/>
      <g fill="#95ead3"><text x="20" y="29">OBSERVED</text><text x="20" y="203">Water</text></g>
      <text x="220" y="29" fill="#ffad87">PROJECTED</text>
      <polyline fill="none" points="${x.slice(0,2).join(" ")}" stroke="#95ead3" stroke-width="3"/>
      <polyline fill="none" points="${x.slice(1).join(" ")}" stroke="#ff956e" stroke-width="3" stroke-dasharray="7 4"/>
      ${T}
    </svg>`,e.querySelector(".story").innerHTML=`<p>Height predicts ${u(h)}. ${m}</p>
      <p><strong>${f}</strong> ${b}</p>`}n.oninput=a,e.querySelector("button").onclick=t,a()}function at(e,{prediction:t,feedback:n,goTo:s,openChecker:a}){e.innerHTML=`<div class="comparison"><div>
    <p class="eyebrow">Back at the mailroom</p><h3>${K.title}</h3>
    <p>${K.intro}</p></div>
    <div class="question"></div></div>
    <section id="seal-test" tabindex="-1" hidden></section>`;let o=e.querySelector(".question"),r=e.querySelector("#seal-test");function i(){r.hidden=!1,r.firstChild||rt(r,a)}function c(){r.hidden=!0,t(o,"cost-later",K,l=>{n(o,K,l,c,()=>s("seal-test")),i()},()=>{i(),s("seal-test")})}c()}function rt(e,t){let n=[...ne];e.innerHTML=`<h3>Change the next eight letters</h3>
    <p>Press any seal to switch it. The correct desks stay fixed. Compare the machine you sent to work with a rule chosen after seeing all eight answers.</p>
    <div class="mail-head"><span>Seal</span><span>Correct desk</span></div>
    <div class="seal-tray" role="group" aria-label="Change individual seals">
      ${y.map(()=>'<button type="button"></button>').join("")}
    </div>
    <div class="actions"><button class="quiet" data-reset>Today\u2019s seals</button>
      <button class="quiet" data-original>Yesterday\u2019s seals</button></div>
    <div class="mail-result" aria-live="polite"></div>
    <p>Which rule should go to work tomorrow? You can learn a new rule from these letters. Set that rule aside, then test it on letters you haven\u2019t used yet.</p>
    <button class="text-link" data-counter>Try the match counter on your own rows</button>
    <p class="fine">The counter chooses the most frequent desk after seeing your rows. It remembers your scratch work and omits prices.</p>`,e.querySelector("[data-counter]").onclick=t;let s=[...e.querySelectorAll(".seal-tray button")];function a(){let o=ke(n);for(let[p,u]of s.entries()){let[m,,f]=o.batch[p];u.innerHTML=`<span>0${p+1}</span>${se(m)}<span>${m}</span><strong>\u2192 ${f}</strong>`,u.setAttribute("aria-label",`Letter ${p+1}, ${m}, needs desk ${f}. Switch to ${m==="Sun"?"Moon":"Sun"}`)}let r=(p,u)=>`<article>
      <h4>${p}</h4>
      <p>${["Sun","Moon"].map(m=>u.route[m]?m+" \u2192 "+u.route[m]:"No "+m.toLowerCase()+" letters").join(" \xB7 ")}</p>
      <ol class="routing" aria-label="${p} destinations">
        ${u.destinations.map((m,f)=>{let b=o.batch[f][2],E=m===b;return`<li class="${E?"hit":"miss"}" aria-label="Letter ${f+1} went to ${m}, needed ${b}"><span>${m}</span> ${E?"\u2713":"\xD7"}</li>`}).join("")}
      </ol>
      <strong>${u.solved}/8 correct \xB7 ${u.cost} credits</strong>
      <p>8 to read the seals + ${u.mistakes} for mistakes</p>
      ${u.ties.length?`<p>Tie for ${u.ties.join(" and ")}. We use A when either choice scores equally.</p>`:""}
    </article>`,{frozen:i,refit:c,none:l,district:d}=o,h=i.solved===c.solved;e.querySelector(".mail-result").innerHTML=`<div class="mail-cards">
      ${r("Yesterday\u2019s rule",i)}
      ${r("Chosen after seeing the answers",c)}
      </div>
      <p>${h?"Both scores match on these letters.":"Choosing after the fact hides "+(i.cost-c.cost)+" credits from the sorter\u2019s bill."} Sending every letter to A would cost ${l.cost} credits. Using yesterday\u2019s district rule would cost ${d.cost}. Both district and desk stayed the same for every letter.</p>`}s.forEach((o,r)=>o.onclick=()=>{n[r]=n[r]==="Sun"?"Moon":"Sun",a()}),e.querySelector("[data-reset]").onclick=()=>{n=[...ne],a()},e.querySelector("[data-original]").onclick=()=>{n=y.map(([o])=>o),a()},a()}var Re="ftl.workshop.inspector.v1.";function Me(e){return e?.version===1&&typeof e.id=="string"&&Number.isInteger(e.sequence)&&typeof e.time=="string"&&typeof e.prompt?.question=="string"&&typeof e.prompt?.key=="string"&&Number.isInteger(e.prompt.edition)&&typeof e.label=="string"&&typeof e.comment=="string"&&Array.isArray(e.assistance?.hints)&&(e.type==="resource"?typeof e.showsAnswer=="boolean":e.type==="hint"?[1,2,3].includes(e.level):e.type==="attempt"&&Number.isInteger(e.choice)&&typeof e.right=="boolean"&&e.prompt.options?.[e.choice]===e.label)}function it(e){let t=[],n=[];for(let s=0;s<e.length;s++){let a=e.key(s);if(!a?.startsWith(Re))continue;let o=e.getItem(a);try{let r=JSON.parse(o);if(!Me(r))throw new Error("Unreadable notebook entry.");t.push(r)}catch{n.push({key:a,text:o})}}return t.sort((s,a)=>s.sequence-a.sequence||s.time.localeCompare(a.time)||s.id.localeCompare(a.id)),{rows:t,unreadable:n}}function ct(e,t){let n=new Date().toISOString(),s=n+"."+Math.random().toString(36).slice(2),a=t.filter(h=>h.prompt.key===e.prompt.key&&h.prompt.edition===e.prompt.edition),o=a.filter(h=>h.type==="attempt"),r=a.filter(h=>h.type==="hint").map(h=>h.level),i=a.filter(h=>h.type==="resource"),c=o.length>0||i.some(h=>h.showsAnswer),l={hints:r,sawAnswer:c,outsideHelp:e.outsideHelp??null};i.length&&(l.resources=i.map(h=>h.label));let d={...e,version:1,time:n,id:s,sequence:(t.at(-1)?.sequence||0)+1,attempt:e.type==="attempt"?o.length+1:null,assistance:l,seen:a.map(h=>h.id)};if(!Me(d))throw new Error("Invalid answer or hint.");return JSON.parse(JSON.stringify(d))}function qe(e){let t={rows:[],unreadable:[],temporary:!1};function n(){if(!t.temporary)try{t={...it(e()),temporary:!1}}catch{t.temporary=!0}return t}function s(a){let o=n(),r=ct(a,o.rows),i=Re+r.id,c=JSON.stringify(r);if(!o.temporary)try{let l=e();if(l.getItem(i)!==null)throw new Error("Existing entry.");if(l.setItem(i,c),l.getItem(i)!==c)throw new Error("Unverified entry.")}catch{o.temporary=!0}return o.rows.push(r),r}return{snapshot:n,save:s}}function _e(e){if(e.type!=="attempt")return e.label;let t=[];return e.assistance.hints.length&&t.push("used hints"),e.assistance.sawAnswer&&t.push("after feedback"),e.assistance.resources?.length&&t.push("used resources"),e.assistance.outsideHelp&&t.push("outside help"),["Try "+e.attempt,e.right?"Correct":"Review",...t].join(" \xB7 ")}var w=e=>document.getElementById(e),Z=Object.keys(q),lt=new URLSearchParams(location.search).has("ftl"),We=w("chapter"),U=w("bench"),ce=w("notebook"),Fe=qe(()=>localStorage),k;function ht(){let e=location.hash.slice(1);return Object.hasOwn(q,e)?e:"facts"}function F(e){w("notice").textContent=e}function Q({solved:e,total:t,questions:n}){if(!lt)return;let s=Z.indexOf(k)+1;$("/__ftl/measure",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({step:s,solved:e,total:t,questions:n})}).catch(()=>{})}function ee(){let e=Fe.snapshot(),t=[];e.temporary&&t.push("Storage unavailable. New attempts stay in this tab. Download your notebook before leaving."),e.unreadable.length&&t.push("Some entries cannot be read. The export includes them. Try numbers cover readable entries.");let n=t.join(" ");for(let s of["save-warning","book-warning"])w(s).textContent=n,w(s).hidden=!n;return e}function J(e){let t=Fe.save(e);return ee(),t}function dt(){let{rows:e,unreadable:t}=ee(),n=w("entries");n.textContent=e.length?"":"Check an answer or open a hint to add it here.",w("download").disabled=!(e.length||t.length);for(let s of e.slice().reverse()){let a=document.createElement("article"),o=document.createElement("strong");o.textContent=_e(s);let r=document.createElement("p");r.textContent=[s.prompt.intro,s.prompt.question].filter(Boolean).join(" ");let i=document.createElement("p");if(i.textContent=s.comment,a.append(o,r),s.type==="attempt"){let c=document.createElement("b");c.textContent="You chose \u201C"+s.label+"\u201D",a.append(c)}a.append(i),n.append(a)}ce.showModal(),ce.scrollTop=0}function pt(){let e=JSON.stringify({version:1,...ee()},null,2),t=URL.createObjectURL(new Blob([e],{type:"application/json"})),n=document.createElement("a");n.href=t,n.download="workshop-notebook.json",n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3)}function N(e){F("");let t=w(e);t.focus({preventScroll:!0}),t.scrollIntoView({block:"start"})}function Ne(e,t){return{key:e,edition:1,title:t.title,intro:t.intro,data:t.data,question:t.question,options:t.options}}function De(e,t,n,s,a){let o=Ne(t,n),r=n.options.map((m,f)=>`<label><input type="radio" name="pick" value="${f}"><span>${m}</span></label>`).join(""),i=n.hints?`<button class="quiet" type="button" data-hint>${A("bulb")}Hint</button>`:'<label class="outside"><input type="checkbox" name="outside">I used outside help</label>';e.innerHTML=`<form>
    <p class="eyebrow"><span class="dot"></span>${n.hints?"Your prediction":"Your answer"}</p>
    <fieldset>
      <legend>${n.question}</legend>
      <div class="choices">${r}</div>
    </fieldset>
    <div class="actions">
      <button class="primary" disabled>Check ${n.hints?"prediction":"answer"} ${A("arrow")}</button>
      ${i}
    </div>
    <div class="hint" hidden></div>
  </form>
  ${a?'<button class="text-link" data-preview type="button">Explore without answering</button>':""}`;let c=e.querySelector("[data-preview]");c&&(c.onclick=()=>{c.dataset.opened||(J({type:"resource",prompt:o,label:"Viewed experiment",showsAnswer:!0,comment:"Opened the worked experiment before checking an answer."}),c.dataset.opened="true",c.textContent="Return to the experiment"),a()});let l=e.querySelector("form"),d=l.querySelector(".hint"),h=l.querySelector("[data-hint]"),p=l.elements.pick;l.addEventListener("change",()=>l.querySelector(".primary").disabled=!p.value);let u=0;h&&(h.onclick=()=>{if(u<2){let m=n.hints[u++];J({type:"hint",prompt:o,label:"Hint "+u,level:u,comment:m});let f=document.createElement("p");f.textContent=m,d.append(f),d.hidden=!1,F(m)}else d.hidden=!d.hidden;h.textContent=u<2?"Next hint":d.hidden?"Show hints":"Hide hints",d.hidden||d.scrollIntoView({block:"nearest"})}),l.addEventListener("submit",m=>{if(m.preventDefault(),!p.value)return;F("");let f=Number(p.value),b=f===n.correct,E=n.answer+" "+n.feedback[f]+" "+n.why,g=l.elements.outside?.checked;s(J({type:"attempt",prompt:o,choice:f,label:n.options[f],right:b,comment:E,outsideHelp:g}))})}function Oe(e,t,n,s,a){let{right:o,choice:r,prompt:i}=n,c=t.hints?'<button class="text-link" data-example>Try a worked example</button>':o?"":'<button class="text-link" data-review>Review the rule</button>';e.innerHTML=`<div class="response" tabindex="-1">
    <p class="eyebrow ${o?"":"revise"}">${A(o?"check":"cross")}${o?"Correct":"Review your choice"} \xB7 ${t.options[r]}</p>
    <h2>${t.answer}</h2>
    <p>${t.feedback[r]} ${t.why}</p>
    <div class="actions">
      <button class="primary">${t.action} ${A("down")}</button>
      <button class="quiet">${A("retry")}Retry</button>
    </div>
    ${c}
    <div class="hint" hidden></div>
  </div>`,e.querySelector(".quiet").onclick=()=>{s(),e.querySelector("input")?.focus()},e.querySelector(".primary").onclick=a;let l=e.querySelector("[data-example]");l&&(l.onclick=()=>{let p=e.querySelector(".hint");if(!p.textContent){let u=t.hints[2];J({type:"hint",prompt:i,label:"Worked example",level:3,comment:u}),p.textContent=u,F(u)}p.hidden=!p.hidden,l.textContent=p.hidden?"Try a worked example":"Hide worked example"});let d=e.querySelector("[data-review]");d&&(d.onclick=()=>N("principle")),e.querySelector(".response").focus({preventScroll:!0});let h=e.getBoundingClientRect();(h.top<0||h.bottom>innerHeight)&&e.scrollIntoView({block:"start"})}function He(){F("");let e=q[k];w("practice").replaceChildren(),w("tools").replaceChildren();let t={facts:()=>X(W("counts"),!1),cost:Ae,replay:()=>Y(null)};U.innerHTML=`<div class="hero-figure">${t[k]()}</div><div class="question"></div>`;let n=U.querySelector(".question");De(n,k,e,s=>{k==="facts"&&(U.querySelector(".hero-figure").innerHTML=X(W("counts"),!0)),k==="replay"&&(U.querySelector(".hero-figure").innerHTML=Y(I("A"),3)),Oe(n,e,s,()=>{He(),U.querySelector("input").focus()},()=>N("experiment")),w("experiment")||Le()},()=>{w("experiment")||Le(),N("experiment")})}var ut={history:"Three different orders give three separate records. The last letter identifies the recipient for each one.",last:"Notes 1 and 2 now look identical. That is harmless. A edited both of them last.",counts:"All three now look identical. The same totals go with two different recipients. A is the better guess on these three notes.",first:"The first editor separates note 2, but notes 1 and 3 both begin with A and end differently. On this tie the sender chooses A.",ask:"Count the edits as before. Ask the app who edited last on each alert. That adds one question per note.",action:"The app can notify the last editor itself. The sender gives it the same instruction three times. The app still has the full history."};function ft(e){let t=Object.entries(z).map(([a,o])=>`<button data-stage="${a}" aria-pressed="false">${o}</button>`).join("");e.innerHTML=`<h2>Which change loses a reply?</h2>
    <p>Start with Edit order. Then choose Totals + last and Totals only. Watch which notes merge. The app still has the full order. Delegate lets it send the reply. Which changes recover the missing reply?</p>
    <div class="toggles summaries" role="group" aria-label="Summary and repairs">${t}</div>
    <div class="demo"><div class="figure"></div>
      <div class="story" aria-live="polite"></div>
    </div>`;let n=[...e.querySelectorAll("button")];function s(a){let o=W(a);n.forEach(r=>r.setAttribute("aria-pressed",String(r.dataset.stage===a))),e.querySelector(".figure").innerHTML=X(o,!0),e.querySelector(".story").innerHTML=`<p class="eyebrow">${z[a]}</p>
      <h3>${o.groups.length} distinct ${o.groups.length===1?"input":"inputs"}</h3>
      <p>${ut[a]}</p>
      <p class="stat">${o.solved}/3 delivered \xB7 ${o.questions} ${o.questions===1?"question":"questions"} per note</p>`,Q(o)}n.forEach(a=>a.onclick=()=>s(a.dataset.stage)),s("counts")}function Le(){w("practice").innerHTML='<div id="experiment" tabindex="-1"></div>';let e=w("experiment");({facts:ft,cost:wt,replay:yt})[k](e);let n=q[k],s=document.createElement("div");s.id="principle",s.tabIndex=-1,s.innerHTML=`<p>${n.principle}</p>
    <details><summary>What does this prove?</summary><p>${n.detail}</p><p>${n.limit}</p></details>`,e.append(s),Ie(k,w("tools"),{prediction:De,feedback:Oe,goTo:N,sendMeasure:Q,openChecker:Pe})}function Pe(){let e=w("checker");e.hidden=!1,e.firstChild||$e(e),N("own")}function mt(e){let t={facts:"Which edit do you need to remember? Try the same question with a rider instead of a note. Can two readings tell you whether the board will touch the water?",cost:"Price an extra question. Find the two ties, then try the same mail rule on a batch with different seals.",replay:"Trace the available slots after each choice. Find a case where the first job finishes early and changes the last decision."},n=w("guide");n.href="guides/"+k+".html",n.onclick=()=>J({type:"resource",prompt:Ne(k,e),label:"Opened the illustrated guide",showsAnswer:!1,comment:"The guide includes optional worked examples. Opening it does not record an answer."}),w("guide-description").textContent=t[k],w("checker").hidden=!0}function Ye(e=!0){F(""),k=ht();let t=q[k],n=Z.indexOf(k);document.querySelectorAll("nav a").forEach((a,o)=>{n===o?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")}),document.title=t.title+" \xB7 Specialist Workshop",We.innerHTML=`<div class="intro">
    <div class="counter">Lesson 0${n+1} / 03</div>
    <h1>${t.title}</h1>
    <p>${t.intro}</p>
  </div>`;let s=Z[(n+1)%Z.length];w("next").href="#"+s,w("next").innerHTML=(n===2?"Start again":"Next")+" \xB7 "+q[s].title+" "+A("arrow"),mt(t),He(),e&&(scrollTo(0,0),We.focus({preventScroll:!0}))}document.querySelector(".skip").onclick=e=>{e.preventDefault(),N("chapter")};var Ke=new URLSearchParams(location.search),le=Ke.get("lesson"),ie=/^(?:[1-9]|1[0-7])$/.test(le);if((ie||Ke.get("from")==="reader")&&/\/inspector\/(?:index\.html)?$/.test(location.pathname)){let e=w("reader");e.href="../public/index.html#"+(ie?"lesson-"+le:"field-guides"),e.textContent=ie?"\u2190 Return to lesson "+le:"\u2190 Return to the course reader",e.hidden=!1}w("own-rule").onclick=Pe;w("book").onclick=dt;w("close").onclick=()=>ce.close();w("download").onclick=pt;window.addEventListener("hashchange",()=>Ye());Ye(!1);ee();function wt(e){e.innerHTML=`<h2>When does the extra check pay?</h2>
    <p>Keep the same eight letters. Move the price of a wrong delivery. Look for two points where different checks tie.</p>
    <div class="demo">
      <div class="figure"></div>
      <div class="control">
        <label for="cost-control">Credits per mistake</label>
        <div class="range">
          <input id="cost-control" type="range" min="1" max="12" value="5">
          <output for="cost-control">5</output>
        </div>
        <div class="story" aria-live="polite"></div>
      </div>
    </div>`;let t=w("cost-control");function n(){let s=Number(t.value),a=L(y,s),o=Math.min(...a.map(l=>l.cost)),r=a.filter(l=>l.cost===o);e.querySelector("output").value=s,e.querySelector(".figure").innerHTML=Te(a,s);let i="Skipping the check leaves three mistakes. Reducing that to one saves less than eight seals cost.";s===4&&(i="Two fewer mistakes cover the price of eight seal readings exactly. Either plan costs 12 credits."),s>4&&(i="Reading seals cuts the number of mistakes from three to one. Districts would catch the last miss, but cost another 8 credits."),s===8&&(i="The final mistake costs exactly as much as upgrading all eight checks. The seal and district tie at 16 credits."),s>8&&(i="The one remaining mistake with a seal costs more than upgrading all eight checks. Reading each district now pays.");let c=r.length>1?"A tie at "+o:r[0].name+" costs least";e.querySelector(".story").innerHTML=`<h3>${c}</h3><p>${i}</p>
      <p class="stat">Cheapest total \xB7 ${o} credits</p>`,Q(r[0])}t.oninput=n,n()}function yt(e){e.innerHTML=`<h2>When does the record go stale?</h2>
    <p>The replay opens after job 3. Choose Start and step through both days. How many slots does A have left before job 3? Change the first desk back to B.</p>
    <div class="split-controls">
      <div class="toggles" role="group" aria-label="Today\u2019s first desk">
        <button data-desk="A" aria-pressed="true">Start at A</button>
        <button data-desk="B" aria-pressed="false">Start at B</button>
      </div>
      <div class="toggles" role="group" aria-label="Replay through job">
        <button data-tick="0">Start</button><button data-tick="1">Job 1</button><button data-tick="2">Job 2</button><button data-tick="3">Job 3</button>
      </div>
    </div>
    <p class="story" aria-live="polite"></p>
    <div class="figure"></div>`;let t="A",n=3,s=I("B"),a=[...e.querySelectorAll("[data-desk]")],o=[...e.querySelectorAll("[data-tick]")];function r(){let i=I(t);a.forEach(d=>d.setAttribute("aria-pressed",String(t===d.dataset.desk))),o.forEach(d=>d.setAttribute("aria-pressed",String(n===Number(d.dataset.tick)))),e.querySelector(".figure").innerHTML=Se(s,i,n);let c=["Both days start with two A slots and one B slot.","The records already differ. Reusing yesterday\u2019s count would give A two open slots today. It only has one.","Both days give job 2 to A. Yesterday A still had one slot. Today it has none.","Job 3 needs A. It starts yesterday and waits today. Only a fresh count catches the difference."],l="Both days follow the same choices. A can take both jobs that need it.";e.querySelector(".story").textContent=t==="B"&&n?l:c[n],Q(i)}a.forEach(i=>i.onclick=()=>{t=i.dataset.desk,r()}),o.forEach(i=>i.onclick=()=>{n=Number(i.dataset.tick),r()}),r()}})();
