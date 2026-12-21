# Keep the encore cued

You're running sound at a backyard concert. The band plays “Honeybee” twice.
For a sound check, the band wants the last four seconds of the eight-second
encore. If you sort the song list, will Play start the right take at 0:04?

Double-click [index.html](index.html) in this folder. Everything runs offline.
Only **Play** starts sound. You can do the whole exercise in silence.

1. Choose **Honeybee · Encore**. The moon on the cover matches the last row.
2. Move the slider to **0:04**. Each bar represents one note. From the Encore
   button, press Shift+Tab until the slider is outlined, then Right four times.
3. Change **Show order** to **Title A–Z**. The encore moves to the second row.
   Check the moon, the check mark and the cursor halfway through **0:08**.

Turn **Track the take** off. After sorting by title, row four is Sun Tea. The tick jumps to that row while the moon cover and time still belong to the encore. Turn it back on. The check mark follows the selected take to the second row.

A search for “Honeybee” would find the opener. Remembering row four would now
give you “Sun Tea”. Instead, each take keeps a unique ID. In
[setlist.js](setlist.js), `Player.song` looks up `moon` and `cueSheet` sorts
a copy of the rows. In [player.js](player.js), `paint` reads the audio clock
to move the cursor. Sorting leaves that clock alone.

## Give your coding agent a change

> Read [SKILL.md](SKILL.md). Add a “Shortest first” option. Show me where
> the encore moves and how you checked that its time survives.

Predict the new row before you reload. The eight-second encore should come
first, still at **0:04** if you cue it before sorting. Choose the opener next.
The sun should appear and the cursor should reset to **0:00** of **0:16**.

With Node.js 20 or later, run `node check.mjs` in this folder to check
selection and time. The cover and sound need a browser.
