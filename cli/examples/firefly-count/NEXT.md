# Find the slow frame

A single slow frame makes a game replay stutter. Draw one bar per scene on a fixed scale, with a switch between average and longest frame time. In scene A the frames take 10, 10, 70 and 10 ms, while all four frames in B take 30 ms each.

## What to check

Average highlights B at 30 ms against A at 25 ms. Switch to Longest and A leads at 70 ms while B’s bar stays put.

## Instructions for the coding agent

Use a fresh copy of the Free to Learn example `firefly-count` as your reference. Read `SKILL.md` and `rule.js` for the technique. Try the original in a browser. Skip the separate practice edit in the guide.

In that copy only, make a new folder called `project`. If it already exists, choose a new name. Build the small example above there with a local `index.html`. Leave the reference files intact. Keep it offline. Preserve license notices for borrowed code.

Try the check above and one different input. Show what happened on a wide screen and at phone width. Name the rule you reused, what you changed to fit the new case and anything you could not test. Do not install software or publish.
