---
name: setlist
description: Keep a selected item, its artwork and its playback position together when a list is sorted or two titles match. Use this player to add and test a sort option.
---

# Keep the same take selected

Select Encore in Show order, sort by title and turn **Track the take** off. The check mark now points to Solo while the player has Encore. Turn it on to fix the marker. Compare the two branches of `markedTake` in `setlist.js`. Use the stable ID in your own list.

A cue sheet lists the songs to play. Two rows say “Honeybee”. Each take has
a permanent ID. The encore is `moon`, even when a sort moves it to another row.

**Sorting changes only row order.** The selected ID, cover and
playback position stay together. While playing, time keeps advancing.

## Add “Shortest first”

1. Add an option with value `short` and label “Shortest first” to
   `select#order` in [index.html](index.html).
2. In [setlist.js](setlist.js), inside `cueSheet(order)`, add
   `if (order === 'short') rows.sort((a, b) => a.seconds - b.seconds)`
   before `return rows`. Keep the copy so **Show order** can restore the concert.
3. In [check.mjs](check.mjs), after `player.seek(4)`, assert that
   `cueSheet('short')[0]` equals `player.song` and that
   `player.position(30)` is still 4. The 30 is the audio clock in seconds.
   Seeking leaves the player paused, so the song stays at 4 seconds even as
   that clock advances. Run `node check.mjs` with Node.js 20+.

In [player.js](player.js), `showRows` handles sorting. A row calls `choose`
with the song ID. Looking up the title would select the opener. Keeping
row four selected would highlight “Sun Tea” after a title sort.
Keep `paint` reading `Player.position` from the audio clock.

Open `index.html`. Select **Encore**, seek to **0:04** and choose **Shortest
first**. Check for the moon, a check mark on the first row and **0:04** of
**0:08**. Switch to **Show order**. The same take should return to row four.

## Borrow the look

Open `style.css` at `.moon`. Change `--sky` here and compare the large
cover and the small row art. Both reuse the same SVG drawing. Keep the
distinct take name and check mark so the selection still reads without
color. On a narrow screen let the cue sheet follow the player. Keep the
song, time and play button together.
