# Raytracer & BVH Shader Lab

A camera aims at empty sky above a mountain made of triangles. How much work should it take to draw one sky pixel? Watch the sightline, make a prediction in the studio, then build a renderer that shows which triangles it actually tested.

| Start here | What you can do |
| --- | --- |
| Five Shorts (`films/shorts-ladder/README.md`) | Follow one camera ray through a frozen frame, false shadows, overlapping boxes, hidden surfaces and grainy glass. Each film has captions and four keyframes. |
| [Watch & Poke Studio](index.html) | Aim a ray, edit a one-line rule, and compare your prediction with the result. Use the local server below. |
| [Build with your coding agent](AGENT-TRACK.md) | Repair five plausible rendering bugs, test each fix and render a glass marble on a tiled floor. |
| [Eight original chapters](index.html?chapters) | Explore the camera, mirrors, shading, glass, box intersections, acceleration and sampling in more detail. |


## Three ways in

1. **5-Step Watch & Poke Studio:** Run `node serve.mjs` and open `index.html` to aim a camera ray, edit a one-line shader/BVH rule, and test five visual predictions.
2. **Interactive Lessons (8 lessons):** Open `index.html?chapters` for the from-zero visual primer and 8 interactive chapters on rays, mirrors, refraction, AABB slabs, BVH trees, and Monte Carlo sampling (`node --test tests/raytracer.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Repair five boundary rendering bugs with your coding agent and render a glass marble (`cd agent-track && node --test test/*.test.mjs`).

## Open the studio locally

From this course directory run `node serve.mjs` and open the local address it prints. Each numbered tab corresponds to a Short. Try the default rule, change one control and compare the two predictions saved on this device.

## Run the checks

```sh
node --test tests/*.test.mjs agent-track/test/*.test.mjs
```

The studio uses the intersections in `raytracer-core.js` and box calculations in `bvh.js`. To rebuild the site’s downloadable project after editing a prompt or implementation, run `python3 tools/package-agent-track.py`. From the Ivy root, `node courses/raytracer-bvh-lab/tools/check-studio.mjs <screenshot-directory>` exercises both site entry points at phone and desktop sizes with the staged response policies.
