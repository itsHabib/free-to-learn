# Four tiny interfaces

At a concert, “Honeybee” appears twice on the cue sheet. An innocent title
sort could send the band back to the opener. Try the music player to see
what keeps the right song cued, then change the code yourself or give it to
a coding agent.

**[Download all four examples](https://github.com/itsHabib/free-to-learn/releases/download/v0.4.2-ui.1/ftl_0.4.2-ui.1_examples.zip)**
and extract the whole ZIP. Open `index.html` locally. Each example works
offline without a server, packages or the FTL program.

In the player, choose **Honeybee · Encore**, move to **0:04** and choose
**Title A–Z**. Look for a check mark on row two. The player should still show
the moon cover and **0:04**.

| Read the walkthrough | Find the idea in the source | Give your agent a change |
| --- | --- | --- |
| [![Music player](preview/setlist.jpg)](setlist/README.md) [`setlist`](setlist/README.md) | [setlist.js](setlist/setlist.js) keeps a take selected by its ID when the rows move. | [Add a sort](setlist/SKILL.md) and check that the encore stays at 0:04. |
| [![Planetarium](preview/orrery.jpg)](orrery/README.md) [`orrery`](orrery/README.md) | [optics.js](orrery/optics.js) uses depth to hide a label as a moon goes behind a planet. | [Add a camera angle](orrery/SKILL.md) and keep the pointer on the moon as the view shrinks. |
| [![Folding toy](preview/paper-cube.jpg)](paper-cube/README.md) [`paper-cube`](paper-cube/README.md) | [fold.js](paper-cube/fold.js) draws the front print last so the browser can select it. | [Follow one picture](paper-cube/SKILL.md) while the toy folds and flips. |
| [![Cinema sign](preview/marquee.jpg)](marquee/README.md) [`marquee`](marquee/README.md) | [cue.js](marquee/cue.js) shows how two shows with the same lamp counts can call different actors. | [Swap two flashes](marquee/SKILL.md) and predict whether an extra clue will still pay off. |

## Use a coding agent

Give the agent a copy of a folder and name the change. Each folder has a
`README.md` with a worked example, a `SKILL.md` with an edit to try, and a
small check. Open the local page to see what changed. If you have Node.js 20
or newer, run `node check.mjs` in that example's folder to check the original
rules. Some edits deliberately change those rules.

If you have the [FTL preview](https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md#windows),
try `ftl tips "3d label"`, `ftl example orrery` and
`ftl example orrery --file optics.js`. To copy a single example, choose a
new folder name and run `ftl example orrery --out moon-demo`.

Original code © 2026 Free to Learn, [MIT](https://github.com/itsHabib/free-to-learn/blob/main/LICENSES/MIT.txt).
Keep the notice with copied code. Original lesson text and illustrations
© 2026 Free to Learn, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Credit Free to Learn and describe your changes when sharing.
