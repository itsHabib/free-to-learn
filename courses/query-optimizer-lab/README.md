# Build a database query optimizer

A shop needs ten receipts. One database plan matches a million orders to their receipts before choosing ten. Another chooses the ten orders first. Both return the same receipts. In the studio, predict how much work each plan does, run it, then change the data until the answer changes.

**Open the studio locally.** From this directory run `node serve.mjs 8768` and open [localhost:8768](http://localhost:8768/). Each prediction is saved in your browser. The eight original lessons are available from “Explore the eight full lessons.”

| Short and studio step | Decision to try |
| --- | --- |
| [1. Filter Early](http://localhost:8768/#part-01) | How many orders need to meet a receipt? |
| [2. Bookmarks vs All Pages](http://localhost:8768/#part-02) | When is it cheaper to read every page in order? |
| [3. One Giant Seller](http://localhost:8768/#part-03) | Will a seller’s orders fit in space set aside for an average seller? |
| [4. Linked Traits](http://localhost:8768/#part-04) | How many cars meet both conditions when the traits tend to occur together? |
| [5. Best Match Order](http://localhost:8768/#part-05) | Which list should orders meet first to reduce the work that follows? |

**Build your own planner.** The [agent-guided project](AGENT-TRACK.md) starts with a rewrite that can drop a customer from a billing report. Use Node.js 22 or newer. Each of the five prompts has a runnable case and an independent test for the original bug.

The five Shorts (`films/shorts-ladder/`) have captions, transcripts, keyframes and render sources. The studio and films use synthetic data. The existing lesson engine measures page reads and CPU work in model units. A sequential read costs one unit and a random read costs four. Those costs let you compare plans for the same input.

From this directory, run the lesson and project checks with `node --test tests/*.test.mjs agent-track/test/*.test.mjs`. To rebuild the download linked by the staged studio, run `python3 tools/package-project.py`.

## Three ways in

1. **5-Step Optimizer Studio:** Run `node serve.mjs 8768` and open `http://localhost:8768/` to predict plan work across five live experiments: Filter Early, Bookmarks vs. All Pages, One Giant Seller, Linked Traits, and Best Match Order.
2. **Interactive Lessons (8 lessons):** Click **Explore the eight full lessons** (`index.html#start-here`) for visual cardinality, histogram, join-cost, and Selinger dynamic-programming labs (`node --test tests/optimizer.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a five-rung SQL planner with your coding agent (`cd agent-track && node --test test/*.test.mjs`).
