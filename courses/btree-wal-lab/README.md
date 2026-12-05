# B+Tree & Write-Ahead Log Crash Lab

Nine interactive lessons that build a 4 KB slotted-page B+Tree, a write-ahead
log and ARIES recovery in plain JavaScript, taught by prediction first, then a
power button you can pull at the worst moment.


## Three ways in

1. **5-Step Crash Studio:** Five power-cut experiments on the course page (`#studio`) where you toggle one journal or flush line, predict what survives, and pull the plug (`node --test tests/studio.test.mjs`).
2. **Interactive Lessons (9 lessons):** Start from zero with `node serve.mjs 8794` and step through slotted pages, B+Tree splits, WAL-before-data, force/steal, fuzzy checkpoints, and ARIES recovery (`node --test tests/btree-wal.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build each storage-engine rung with your coding agent against planted crash traps (`cd agent-track && node --test test/*.test.mjs`).

## Run it

```
node serve.mjs 8794                 # prints http://localhost:8794/
node --test tests/btree-wal.test.mjs
```

The page uses ES modules, so it needs the small server (or any static server),
not a `file://` open. Nothing is fetched from the network.

## Files

- `index.html`, `style.css` — the page, paper background `#FAF8F4`, serif navy headings; page cards, log views and crash buttons added at the bottom of `style.css`.
- `lessons.js` — lesson text: hook, prediction, reveal, code slice (6 lines or fewer), flip, transfer check. No closing pitch.
- `course.js` — renders lessons and the nine interactives (torn split, slotted page layout, B+Tree growth, WAL-before-data, force/steal, fuzzy checkpoint, redo, undo with CLRs, capstone crash lab).
- `btree-engine.js` — slotted pages, checksums, a pager that separates `write()` (OS cache) from `fsync()` (disk) and can tear a page, and the B+Tree with leaf and internal splits, search and range scans.
- `wal-engine.js` — log records with LSNs, pageLSN, WAL-before-data enforcement, force/steal policies, fuzzy checkpoints with ATT/DPT, log truncation, ARIES analysis/redo/undo with compensation records, crash-during-undo, full-page-image repair of torn pages.
- `studio.js`, `studio-engine.js`, `studio.css` — the 5-step Watch & Poke studio at the bottom of the course page (`#studio`; Step 1 Split Crash, 2 Journal First, 3 Numbered Slots, 4 Replay & Erase, 5 Quick Checkpoint), one power-cut experiment per Short: predict, keep or remove one safety line, pull the plug. `tests/studio.test.mjs` checks the five models and the page rules (strict CSP, no inline styles, at most 100 words before acting, at most 6 logic lines, prediction before the button).
- `AGENT-TRACK.md`, `agent-track/` — the deeper project to build with a coding agent: five rungs (slotted page and torn writes, B+Tree splits, WAL rule with steal/no-force, recovery with compensation records, fuzzy checkpoints), each with an architect prompt, a reference module, a planted trap and a property suite that must pass the reference and catch the trap: `node --test agent-track/test/*.test.mjs`.
- `tests/btree-wal.test.mjs` — `node --test` suite, 36 tests, covering every lesson plus jargon-order and no-pitch checks on the lesson text.
