# Build a SQL query optimizer: the join-order cost lab

Eight interactive lessons on why a cost-based optimizer that guesses row counts wrong picks a plan
a hundred times slower, and how it chooses scans, join algorithms and join orders.
Static HTML, CSS and ES modules. No build step. Strict CSP: no inline script, style or handlers.

    node serve.mjs 8768        # then open http://localhost:8768/
    node --test tests/query-optimizer.test.mjs

Files: `index.html`, `style.css`, `course.js` (labs, plan-tree SVG, rendering), `lessons.js` (text),
`optimizer-engine.js` (cardinality estimation, scan and join cost models, histograms and MCV lists,
grace hash spill, Selinger dynamic programming with interesting orders, pushdown, stale-stats capstone).

Model limits: costs are page units (sequential read 1, random read 4, 20 rows per page, 5 random
reads per index probe), join cardinality uses the larger distinct-key count, and the Selinger search
skips cross products. The numbers teach the shape of the trade-offs, not any one database's planner.
