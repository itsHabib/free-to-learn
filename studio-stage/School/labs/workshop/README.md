# Specialist Workshop · Can the sender tell?

A and B edit three notes. A program called the sender must deliver each
reply to the last editor. It sees only how many edits each person made.
Can it get all three replies right?

Read `ABA` from left to right. A edited first, then B, then A. Write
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
`AAB`, because B edited it last. Sending everything to B gets only reply 3
right. Keeping the first editor separates note 2 but leaves notes 1 and 3
together. Both start with A and end differently. Either choice misses one.

Keeping the **last** editor works on all three. Notes 1 and 2 can look
alike because both need A. An app that still has the full history could
also offer a single instruction, “notify the last editor.” That changes
the actions the sender can take. For note 3 the app reads the final
letter of `AAB` and sends to B. The sender still sees two A edits and
one B edit. Only the app needs to see the order.

Could a counter send the first two replies to A and the third to B?
Yes, if the notes arrive in this order. The counter adds an input, the
position in line. Swap notes 1 and 3. Now the same sequence of choices
gets only the middle reply right.

</details>

**Try a different case.** Each press of a switch turns a lamp on if it’s
off and off if it’s on. You know someone pressed it three times. Can you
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
| Full browser ZIP | `labs/workshop/index.html` |
| `workshop.zip` | `index.html` beside this README |

On the full Workshop page, **Download this project** gives you
`workshop.zip`. Some browsers show local files as text when you click a
link. You can open `workshop.py`, `workshop.ipynb` and `decision.mjs`
directly from the same folder as the Workshop’s `index.html`.

Choose **Explore without answering** to try an experiment. The **Notebook**
button shows that preview separately from your first answer. Under
**Keep this lesson**, choose **Check your own rule** to type cases in the
scratchpad, or **Open illustrated guide** to read the lesson in a new tab.

Choose **Save offline guide** in any guide for a single HTML file with
pictures and worked examples. Double-click that file to read it.

1. [Find the missing fact](guides/facts.html). Can you tell if a rider’s board will touch water in the next two time steps?
2. [Price a question](guides/cost.html). Choose a mailroom check, then try the same rule on a later batch.
3. [Replay both days](guides/replay.html). Find the first time yesterday’s count of free slots goes wrong today. See why a later job has to wait.

## 2. What is one question worth?

[Try the mailroom](index.html#cost). Eight letters need desk A or B.
You can skip the check for free and send everything to one desk. You can
also read every seal for 1 credit per letter or every district for 2.
Use the same desk each time a check gives the same answer.

These are past letters. The Desk column shows where each letter belongs.
Pick the desk that gets the most letters right in each group. On new
letters, cover that column until you’ve made your choices.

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
16 again. To compare both on the same eight letters you’d have to collect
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
at both desks. Which entry in yesterday’s record goes stale first?

<details>
<summary>Compare the two traces</summary>

Read each pair as (free at A, free at B).

| Before | Yesterday | Today |
| --- | --- | --- |
| Job 1 | (2, 1) | (2, 1) |
| Job 2 | (2, 0) | (1, 1) |
| Job 3 | (1, 0) | (0, 1) |

The counts differ before job 2, which goes to A on both days. Job 3
has to wait today. Reusing yesterday’s counts would overfill A.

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

```text
red | A, B
red | B
blue | B
blue | A
```

Choose **Check these lines**. Both red cards can go to B. The blue cards
tie. Picking A misses line 3 and picking B misses line 4. Change line 4
to `blue with stripe | A` and check again. Does that prove the sorter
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

The [JavaScript checker](decision.mjs) is the file `decision.mjs` beside
`index.html` in the extracted `workshop.zip`. If you saved only an
illustrated guide, return to the Workshop. Choose **Check your own rule**
and expand **How the checker works**. Select **Download the JavaScript checker**.
If the code opens as text, save the file as `decision.mjs`.

Node.js runs JavaScript outside the browser. Use version 22 or later
for this exercise. Open PowerShell or a terminal in the extracted
folder and type `node --version`. If the command is missing or the
number after `v` is below 22, you can do the same exercise in the
browser’s **Check your own rule** box.

Save the original four lines as `cases.txt` beside `decision.mjs`. In
that folder, run this command. The `-e` option runs the text between
the double quotes. The `--input-type=module` option lets it import the
functions in `decision.mjs`.

```sh
node --input-type=module -e "import {inspect,parseCases} from './decision.mjs'; import {readFileSync} from 'node:fs'; console.log(JSON.stringify(inspect(parseCases(readFileSync('cases.txt','utf8'))),null,2))"
```

With the original lines, `solved` is 3 and `total` is 4. After the stripe
edit, both values are 4. In `groups`, `winners` lists every best action.
For the original blue cards, the first winner is A. Its `misses` list is
`[2]` because JavaScript starts counting at zero. The browser calls that
line 3. Keep the example to 64 lines and 160 characters per line.

## Optional Python experiments

Open [workshop.ipynb](workshop.ipynb) in a notebook editor such as Jupyter.
Choose Python 3 as the kernel, the program that runs each block of code
(called a cell). Run the cells in order. Change one value and rerun its
cell. If you change a price, rerun the later batch too.

For plain Python 3, open a terminal in the folder with
[workshop.py](workshop.py). On Windows run `py workshop.py`. On macOS
or Linux run `python3 workshop.py`. Save each edit and run the file again.
Look for “Example checks passed” at the end. Both versions use invented
examples and need no extra data or Python packages.

- Set `DELEGATE` to `True`. The sender can now ask the app to deliver the
  reply. What does the sender still see?
- Raise `MISTAKE_COST` to `9`. Then raise `DISTRICT_FEE` to `3`. Compare
  the cheapest plans on both batches.
- Compare `FIRST = "A"` with `FIRST = "B"`. Switch back to `"A"` and set
  `FINISHES_EARLY` to `True` to let job 1 finish before job 3 arrives.

### Will the rider’s board touch the water?

The warning must say yes or no for the next two equal time steps. The
board’s gap above water fell from 18 to 10 cm in one step. A gap of zero
or less means contact. In Python, `True` means contact and `False` means
the board stays clear.

Two tables use six earlier runs. All reached 10 cm. Four stayed clear,
so the height table predicts no contact at 10 cm. Of the three falling
boards, two touched water. The direction table predicts contact for a
fall. A third forecast adds the last change to the gap twice. Which
forecast uses the size of the drop?

Run the example with `NEXT_STEP = -8`, then change it to `-2`. This
changes how far the board falls **after** the warning. Compare all three
forecasts with `Actual contact` on both runs. Do any forecasts change?
Which ones are right when the rider slows down?

## If you have the source files

If your folder has `app.mjs` but no `local-app.js`, serve it locally.
Open a terminal in that folder. With Python 3 installed, run
`py -m http.server 8000 --bind 127.0.0.1` on Windows or
`python3 -m http.server 8000 --bind 127.0.0.1` on macOS or Linux.
While that command runs, your computer serves the Workshop page from
this folder. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
in a recent browser on the same computer.
Press Ctrl+C in the terminal to stop the server.

## Keep a copy of your attempts

The Workshop’s **Notebook** keeps attempts, hints and revisions in this
browser for the current address. Use **Download JSON** to save a copy
before changing addresses or clearing site data. If the browser blocks
storage, download before leaving the tab. Scratchpad text stays in the tab.
The Python downloads contain only the examples.

If you launch the Workshop through the optional Free to Learn (FTL)
Studio player, its terminal window can show the lesson number, the counts
for the example and how many questions the rule asks per decision.
The ZIP works on its own.
