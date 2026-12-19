# Stop a song title flickering

A mini player’s width wobbles as its side panel moves. Show the song title at 240 px or wider and hide it at 220 px or narrower. Keep the previous choice between those widths and count each change.

## What to check

Start hidden at 219 px and step through 240, 229, 231, 220 and 229 px. The title changes twice. It stays visible through 231 px and stays hidden at the final 229 px.

## Instructions for the coding agent

Use a fresh copy of the Free to Learn example `clocktower` as your reference. Read `SKILL.md` and `rule.js` for the technique. Try the original in a browser. Skip the separate practice edit in the guide.

In that copy only, make a new folder called `project`. If it already exists, choose a new name. Build the small example above there with a local `index.html`. Leave the reference files intact. Keep it offline. Preserve license notices for borrowed code.

Try the check above and one different input. Show what happened on a wide screen and at phone width. Name the rule you reused, what you changed to fit the new case and anything you could not test. Do not install software or publish.
