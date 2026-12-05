# Keep the bug and try a fix

The broken game has run for hours. You have room for three saved states. The last outside answer those saves need might be far from the start of the original tape. You also want to try a different next instruction without losing the broken run.

**Predict.** The earliest surviving save has already consumed nine answers. You discard the first nine tape entries. What absolute ordinal does the *next* request carry? Where does its answer sit in the shortened array?

**Give your agent this prompt.**

> Add maxCheckpoints. Keep one checkpoint per power-of-two interval, replacing the oldest in each tier. Cap the top tier so the oldest accessible boundary rolls forward. Trim only tape entries before that boundary. Then fork at a paused boundary between checkpoints. Give the branch its own future instructions, answers and writes. Show how the old run remains replayable.

For inspection, expose the ordered saved `frames`, the earliest retained step `oldest`, the last recorded boundary `end`, retained `tape` and its absolute start `baseOrdinal`. Use absolute answer numbers in every save. Seeking before oldest raises RangeError. Number the checkpoints in creation order. With a save every four instructions, checkpoint three is at boundary twelve. With three slots, the tiers hold the most recent odd-numbered checkpoint, the most recent multiple of two excluding multiples of four, and the most recent multiple of four. The opening checkpoint starts in the top tier.

**Audit.** `fork({replaceNext, world})` copies only history up to the pause. Its optional replacement runs once at that dynamic step. Future reads call the branch's world. Omitting world reuses the parent's live callback, which can produce fresh values. For a one-change comparison, supply both runs with the same answers by ordinal. Check the source name on each request. If a patch changes which question gets asked, treat that as a divergence and explain it before comparing balances.

```sh
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-05.test.mjs
```

Pause between saves. Feed the branch a new pickup, replay the parent and compare counters. Then run both with matching pickups and a single patched instruction. Which difference can you now attribute to the patch?
