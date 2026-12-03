# Build a TCP congestion controller: the bufferbloat lab

Eight interactive lessons on why a bigger router buffer freezes video calls and how BBR avoids it.
Static HTML, CSS and ES modules. No build step.

    node serve.mjs 8766        # then open http://localhost:8766/
    node --test tests/tcp-bbr.test.mjs

Files: `index.html`, `style.css`, `course.js` (labs and rendering), `lessons.js` (text),
`net-sim.js` (bottleneck queue, Reno, Cubic, pacing micro-lab), `bbr.js` (BBR state machine and filters).

Model limits, stated in lesson 8: 1 ms ticks, drop-tail queue, no retransmission, loss noticed one RTT after the drop.
A late-starting BBR flow in a very shallow buffer stays starved in this model; real BBR converges slowly.
