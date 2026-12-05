# Build a concurrent garbage collector: the tri-color write-barrier lab

Nine interactive lessons on why a collector that runs beside the program can free a live object,
and the two write barriers (Dijkstra, Yuasa) that prevent it. Static HTML, CSS and ES modules. No build step.

    node serve.mjs 8767        # then open http://localhost:8767/
    node --test tests/gc-tricolor.test.mjs

Files: `index.html`, `style.css`, `course.js` (labs and rendering), `lessons.js` (text),
`gc-engine.js` (heap, steppable marker, barriers, sweep, invariants, reference counting,
stop-the-world cost model, card table, copying collector, hostile-mutator stress).

Model limits: one grey object per collector step, pointer slots are plain arrays, the pause
cost model uses fixed per-object nanoseconds, and the stress mutator is deliberately adversarial.

The 5-step Interactive Studio sits at the bottom of the course page (`#studio`): `studio.js` draws it, `studio-engine.js` holds five pure collector models (abandoned loop, three-color wave, slice per frame, hidden arrow swap, arrow write guard), tested in `tests/studio.test.mjs`.

## Three ways in

1. **5-Step Interactive Studio:** Five visual collector experiments (`#studio` / `studio.js`, checked by `node --test tests/studio.test.mjs`): abandoned loops, three-color wave, slice per frame, hidden arrow swap, and write-barrier guard.
2. **Interactive Lessons (9 lessons):** Run `node serve.mjs 8767` and open `http://localhost:8767/` to step through tri-color invariants, Dijkstra vs. Yuasa write barriers, card tables, and adversarial mutator stress (`node --test tests/gc-tricolor.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a five-rung collector with your coding agent and catch every planted memory-safety trap (`cd agent-track && node --test test/*.test.mjs`).
