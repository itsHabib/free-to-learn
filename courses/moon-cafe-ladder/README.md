# Moon Café

Kit needs enough soup for the bowls on the counter. [Open the café](index.html), press **Play** and let your child pick the ticket with one dot for each bowl. The bowls move. Does the order change?

You can also start anywhere on the four shelves. Try [a hidden part](index.html#M4), [a word made of three sounds](index.html#R3), [a rule Plum can get wrong](index.html#P6) or [a landing with a misleading average](index.html#C6). All games accept touch and a keyboard. Nothing needs to be typed.

## At the table

Hold **Grown-ups** for two seconds with a finger, the mouse, Enter or Space. Choose a step to see what it builds on, what to listen for and one 30-second game for tonight.

- Read the prompt aloud where a voice is missing. In listening games, **Grown-up · Read aloud** opens the word without the choices. Read it naturally and close the card. For a single sound, follow the mouth cue. The sound guide marks a turn as helped.
- Use **Child Solo** if your child makes the decision. **With Adult**, a hint, a restart or a corrected answer counts as shared work. Switching back cannot turn an assisted attempt into a solo one.
- A miss shows two contrasting examples. Choose between them and return to the original play. A fresh independent success clears the active concern. These labels describe a possible reason for a move. Check again with real objects.
- After practice, three different independent transfer wins make the next game a suggestion. A new solo miss before mastery restarts that run. A fourth, different case must open at least 24 hours after the third win. Help on the fourth case preserves the three wins and starts another 24-hour wait. A later miss on a mastered skill reopens practice.
- Progress stays in this browser profile under `moon-cafe.ladder.v1`. Use the same folder or local address. Changing addresses, deleting browser data or using private browsing can separate or clear saves. If saving fails, a notice appears. An unreadable save is left untouched.

## What each game changes

| Path | First three games | Next three games |
| --- | --- | --- |
| M · Count & share | Recognise 1–4 bowls in two layouts, pack just enough and remember the total, use a full row of five | Predict what the dome hides, move berries until the rows match, build equal trays |
| R · Listen & read | Sort hum and hiss, connect sounds to m s a t p i n, slide through map | Change one sound at a time, contrast cup / cap / cop, read a three-word ticket |
| P · Plan & test | Put moves in order, add one move only on a match, choose between two destinations | Repeat a decision a set number of times, remember who has the turn, invent a three-item row that breaks a rule and fix it |
| C · Measure & move | Keep two scoops per three cups, find distance under a steady speed, combine two speeds | Shrink the last ramp interval, balance weight times reach, judge a landing and open Chapter 1 |

Ten figs appear as two rows of five after the ticket is read. Counting supports the lunch loop. Equal groups feed the recipe, and a changing loop prepares the two-speed trip. The landing returns to the ramp's idea. When speed rises evenly from rest, the whole-trip average is only half the final speed. After answering, open **Why exactly…?** and slide the spare triangle into the gap.

## Open or rebuild offline

The checked-in `index.html` works from disk with the adjacent `visual_calculus_lab/public` folder. Use browser Back from the original lab. A portable export includes its own copy of all four chapters and a link back to the café. Its service worker caches the games, actual recordings and lab on first load over localhost. Opening the exported folder directly works without a server.

Run from the repository root with Python 3.10+ and Node 20+. The compiler uses the Python standard library.

```sh
export COPYFILE_DISABLE=1
export TMPDIR="../tmp"
python3 -B -m early_foundations_ladder.compiler
python3 -B -m early_foundations_ladder.compiler --check
python3 -B -m early_foundations_ladder.compiler --out "$TMPDIR/Moon-Cafe"
```

Edit activity data under `tracks/*.py`, the games in the matching JavaScript and CSS, and scheduling in `mastery_engine.mjs`. Recompile to regenerate the classic browser script, curriculum, manifest, recording index and offline cache list. A named case such as [the five-bun rehearsal](index.html#M4/bun-5-3) is a preview with no progress credit.

## Carbon High audio handoff

[The script](voice_manifest.json) lists each cue's ID, character, Studio voice, exact line, phoneme where relevant, direction, dry WAV stem and browser filename. [The recording index](recordings.json) lists only clips on disk with their source and output checksums. The compiler checks the cast, text, voice, performance direction, provenance and mono PCM format before importing. The browser plays only indexed clips. Local struck-wood sounds supply touch feedback.

On the configured finishing machine with the existing Google AI Studio CLI, FFmpeg and studio account, this single command imports matches and requests remaining performances. It uses the studio account's quota. Omit `--render-missing` to stay offline. The cache can be reused after interruption.

```sh
python3 -B -m early_foundations_ladder.compiler --stems "../story-time-renders/stems" --render-missing
```

Then check complete coverage and listen to each isolated sound and blend before using a fully voiced edition. Listen especially for letter names or a trailing vowel on a short stop. Re-export any portable copy after refreshing the audio.

```sh
python3 -B early_foundations_ladder/validate_ladder.py --stems "../story-time-renders/stems" --require-complete-audio
```

## Reproduce the checks

```sh
python3 -B early_foundations_ladder/validate_ladder.py
python3 -B -m unittest discover -s tests -p 'test_early_foundations_ladder.py' -v
python3 -B early_foundations_ladder/validate_ladder.py --browser --stems "../story-time-renders/stems"
```

The last command needs FFprobe, Playwright resolvable by Node, its WebKit browser and installed Chrome. Use `NODE_PATH` for an existing Playwright installation outside this checkout. It uses fresh profiles, a simulated clock and a temporary loopback server that shuts down before the disconnected test.

The picture guesser uses a fixed position when the picture is withheld. The final-letter-blind reader knows the prefix and picks the first or last tie in R3, R4 and R6. The vowel task deliberately holds the final sound constant. The controls test these strategies, including skipped turns with help. They cannot establish how an individual child reads. [Review notes](review/README.md) describe what was tested.
