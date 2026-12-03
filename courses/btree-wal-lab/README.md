# B+Tree & Write-Ahead Log Crash Lab

Nine interactive lessons that build a 4 KB slotted-page B+Tree, a write-ahead
log and ARIES recovery in plain JavaScript, taught by prediction first, then a
power button you can pull at the worst moment.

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
- `tests/btree-wal.test.mjs` — `node --test` suite, 36 tests, covering every lesson plus jargon-order and no-pitch checks on the lesson text.
