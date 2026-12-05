# Record the outside world

Your game reads a pickup, looks at a clock, then asks for a random byte. A second run of the same instructions can receive three different answers. A tape is an ordered list of the answers the first run actually used.

**Predict.** The game idles, reads input, reads the clock, idles, then requests randomness. At boundary three, how many instructions have finished? How many tape entries have gone by? Which answer should replay consume next?

**Give your agent this prompt.**

> Build Timeline around my Machine. On the first visit to a step, get a byte from world(name, ordinal). Record the step, source name and answer. On replay check the source and step, then use the saved answer. Design a checkpoint that restores the next answer's ordinal (its position in call order). Show the tape and cursor for my prediction before coding.

`new Timeline(rows, {world, every})` keeps a checkpoint every `every` completed instructions. Start with full copies. `step()` records at the end of known history and replays when paused earlier. `seekToStep(t)` restores a saved boundary and replays to t. `inspect()` reports the same state as Machine. Require outside answers to be integers from zero to 255. An invalid answer leaves the machine at its previous boundary.

**Audit.** Record the whole run, including the random answer. Seek back to boundary three, just after the clock read. Switch the live world to a function that throws on every request. Replay the remaining steps. Which read would fail first if the implementation confused a step with an answer number?

```sh
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-02.test.mjs
```

Insert two idle rows before the first read and repeat the experiment. Continue to [cheaper checkpoints](rung-03.md).
