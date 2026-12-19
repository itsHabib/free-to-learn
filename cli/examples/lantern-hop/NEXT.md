# Queue a dance spin

A dancer can start a spin only on a beat, once every 1,000 ms. Save a Spin tap for up to 90 ms and spend it on the next beat. Add a replay that lets the player choose the tap time.

## What to check

Tap once at 910 ms. The spin starts at 1,000 ms and the count stays at one through 2,000 ms. Replay with a tap at 909 ms and the count stays at zero.

## Instructions for the coding agent

Use a fresh copy of the Free to Learn example `lantern-hop` as your reference. Read `SKILL.md` and `rule.js` for the technique. Try the original in a browser. Skip the separate practice edit in the guide.

In that copy only, make a new folder called `project`. If it already exists, choose a new name. Build the small example above there with a local `index.html`. Leave the reference files intact. Keep it offline. Preserve license notices for borrowed code.

Try the check above and one different input. Show what happened on a wide screen and at phone width. Name the rule you reused, what you changed to fit the new case and anything you could not test. Do not install software or publish.
