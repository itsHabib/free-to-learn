# Visual Physics-Calculus Interactive Lab (`visual_calculus_lab/`)

**Calculus Through Motion, Springs & Orbits: Inventing Change From Scratch** — a 4-chapter *Crafting Interpreters* + *3Blue1Brown*-bar interactive browser course compiled through `ftl-foundry` (`course_compiler.py` + `clarity_gate.py` `100% PASS`).

## Chapters
1. **`ch1-broken-speedometer` (*The Broken Speedometer*)** — Instantaneous rate / Derivative via live `60 fps` `#FAF8F4` Moon lander drop & shrinking-`dt` secant-to-tangent probe (`12 m/s` average illusion vs `24 m/s` touchdown impact).
2. **`ch2-thrust-pulse-integral` (*Rebuilding Distance From Thrust Pulses*)** — Accumulation / Integral & Fundamental Theorem of Calculus (`v += a * dt; y += v * dt` thin-slice Riemann sum landing within `0.12 m <= 0.50 m` of the lunar pad + live slope-undoes-area verification).
3. **`ch3-springs-invent-sine` (*Why Bridges & Springs Bounce*)** — Ordinary Differential Equations (`F = ma` -> `a = -(k / m) * x`) inventing pure sine waves in 5 lines of runnable JavaScript with zero trigonometry calls.
4. **`ch4-slingshot-symplectic-orbit` (*Slingshot Orbit & Escape*)** — 2D vector gravity (`-x / r³`), why naive Forward Euler leaks fake energy and spirals outward, how a 1-line symplectic velocity-first swap locks closed orbits forever, and Conservation of Energy (`E = ½v² - 1/r < 0` vs `E >= 0` hyperbolic escape).
