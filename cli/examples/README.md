# Find a repair you can see

You’re making a radio dial. Someone changes stations twice before the needle stops. Does the next move begin at the needle, or at the station it never reached?

Open [the field guide](index.html) in a browser. Search for **radio** and choose **The jumping dial**. Switch to **Live needle**. At 400 milliseconds the needle should start the second move at 98 MHz with no gap. Scrub around that instant. In **Source**, read the part of `rule.js` that samples the position before the next move.

For a cluttered screen, search for **visual hierarchy** and open **Catch the moon**. Look for the departure time. Choose **I’m at the lookout**. Compare the same plan in **Equal weight** and **One priority**. Use **Agent guide** to take the idea to a concert.

In the dial’s **Edit** tab, predict what changing the starting station from 90 to 94 will do. Choose **Run the edit**. Open **What to check** and try both needle settings again. **Source** marks each changed file with a star. **Save the edited page** downloads a single working HTML file. Use **Restore original** for another try.

## Give a coding assistant the rule

In **Agent guide**, choose **Copy pattern** to paste just `PATTERN.md` into chat. It gives the rule, a code sample and the result to expect. **Copy task + pattern** adds a new assignment and asks for one offline HTML file back in chat. Your assistant needs no folder access. Expand **Preview pattern and task** to read both parts first.

For your own project, choose **Use in my project**. For a concert guide, try “the tab underline”, “a second tap should start where the line is now” and “a tap 40% of the way from 10 to 110 should start at 50”. The preview shows exactly what you’ll copy. Use public examples and review the reply before you make changes.

For a smaller model, try [the encore schedule](moonrise/workshop.html), [the concert tabs](radio-dial/workshop.html), [the firefly chase](night-tram/workshop.html) or [the tour poster](branch-posters/workshop.html). Each workshop has an editable practice ZIP. Open **Give one job to an agent** to copy exactly the brief in `HANDOFF.md`. The agent writes just one function.

To work on the original, choose **Get the original ZIP** and extract it into a fresh folder. This gives you the original exercise even after you run an edit. Send that folder with **Copy brief and guide**. You can also try the experiment in its `README.md` yourself.

Want to try the same technique in a new design? Open **New project · Catch the next tab**. Build an underline for a concert guide. Interrupt it at 40% and 70% of its first move. The brief in `NEXT.md` gives positions to check. Each project ZIP includes a different task.

The optional `node check.mjs` runs in the example folder with Node.js 20 or later. Check the original before editing. It tests named cases in the rule. Confirm a changed interface in the browser too.

## With the local FTL program

Open a terminal in the folder containing this edition’s program. On Mac, use `./ftl`. On Windows, use `.\ftl.exe`.

```sh
./ftl tips "animation jump"
./ftl example radio-dial --pattern
./ftl example radio-dial --file rule.js
./ftl example radio-dial --file NEXT.md
./ftl example radio-dial --out my-radio
./ftl example radio-dial --edited --out my-radio-edit
```

With MCP, call `ftl_examples` with `{"id":"radio-dial","file":"PATTERN.md"}` to read the same pattern.

Choose new destinations. The program refuses to overwrite a folder. The first copy has the original exercise. In the second, `--edited` applies the worked change. Open both copies’ `index.html` files and compare the needle at 400 milliseconds. To apply the change yourself, open `app.js` in the original copy in a text editor, save the change shown in **Edit** and reload the page. The examples have separate license notes in each folder.
