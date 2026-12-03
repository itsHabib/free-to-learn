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
