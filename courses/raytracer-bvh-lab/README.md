# Raytracer & BVH Shader Lab — Free to Learn prototype

Eight interactive lessons that build a raytracer and a bounding volume hierarchy
in plain JavaScript, taught by prediction first, then a live picture you can flip.

## Run it

```
node serve.mjs          # prints http://localhost:8765/
node --test tests/raytracer.test.mjs
```

The page uses ES modules, so it needs the small server (or any static server),
not a `file://` open. Nothing is fetched from the network.

## Files

- `index.html`, `style.css` — the page, paper background `#FAF8F4`, serif navy headings.
- `lessons.js` — lesson text: hook, prediction, reveal, code slice, flip, transfer check.
- `course.js` — renders lessons and the eight interactives (canvas renders, SVG diagrams).
- `raytracer-core.js` — vectors, ray/sphere/triangle tests, Lambert, Blinn-Phong, reflect, refract, Schlick, camera, sampling, renderer.
- `bvh.js` — AABB slab test (with the NaN edge case), SAH and midpoint builds, traversal with counters, brute-force comparison.
- `tests/raytracer.test.mjs` — `node --test` suite covering every lesson.
