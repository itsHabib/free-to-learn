# Render a glass marble with your coding agent

A ray tracer draws a picture by following light paths from the camera. Yours will draw a glass marble on a tiled floor. Start with a lighting bug. A ray leaves the bright side of the marble toward the sky. Should it hit the marble again before it reaches the light?

Write your prediction. From this course folder, run the flawed implementation with Node.js 22 or newer.

```sh
RAY_IMPLEMENTATION=agent-track/src/traps node --test agent-track/test/rung-01.test.mjs
```

Find the line that counts self-shadow rays. Each false hit would paint a dark fleck on a lit surface. Two checks pass because the checker recognizes the worked example and its known flaw. The third check runs your selected implementation and reports its defect.

## Make the project yours

You need a terminal, basic JavaScript and a coding agent or editor. Each prompt describes the inputs, the required behavior and a new scene to try. Start with a clean directory for your attempts. An existing directory makes this command stop before copying.

```sh
mkdir agent-track/src/mine && cp agent-track/src/traps/rung-*.mjs agent-track/src/mine/
```

Open the first prompt. Save your prediction and its question in your notes before you paste the architect prompt into your agent. Keep the first test output. Record the repair and any hint or agent suggestion separately. You can implement the same contract yourself.

| Project step | What you'll check | Studio companion |
| --- | --- | --- |
| [1. Launch a shadow ray](agent-track/prompts/rung-01.md) | A lit sphere stays lit, and a nearby blocker still casts a shadow. | Part 2, black flecks |
| [2. Intersect a box](agent-track/prompts/rung-02.md) | A ray can travel along the edge of a box that encloses geometry. | Part 1, nested crates |
| [3. Build the box tree](agent-track/prompts/rung-03.md) | A cut earns its cost on scattered triangles. Overlapping triangles can share a leaf. | Part 3, overlapping boxes |
| [4. Visit the nearer child](agent-track/prompts/rung-04.md) | The tree finds the same surface as checking every triangle, using fewer tests. | Part 4, nearest crate |
| [5. Follow light through glass](agent-track/prompts/rung-05.md) | An exiting ray bends toward the air or reflects inside. Random paths light the floor. | Part 5, glass and speckles |

## Render your result

Run all five checks against your files. Render one light path per pixel, then 32. In each pixel the longer run starts with the path you saw in the first image. Open the bitmap images side by side. Inspect the tile edges seen through the marble and the grain on the floor. The terminal counts each box and triangle test that contributed to the image.

```sh
export RAY_IMPLEMENTATION=agent-track/src/mine
node --test agent-track/test/*.test.mjs
node agent-track/render.mjs 1 > marble-first.bmp
node agent-track/render.mjs 32 > marble-average.bmp
```

The argument is paths per pixel. The renderer averages light in linear color before converting to display brightness. Its scene uses air around solid glass, a bright patch of sky, diffuse tiles and up to eight surface bounces. Scenes with nested glass materials need a record of the media each ray crosses.

Each prompt includes a hint you can open after your first attempt. The worked versions live in `agent-track/src/reference/`. Run `node --test agent-track/test/*.test.mjs` with `RAY_IMPLEMENTATION` unset to check those versions and all five deliberate flaws. The [Watch & Poke Studio](https://freetolearn.world/raytracer-bvh-lab.html) is the public course address. In a full course checkout, run `node serve.mjs` and open the local address it prints.
