---
name: spring-tag
description: Prevent a bouncing badge, sheet or panel from freezing at a turning point. Test velocity and remaining distance before stopping a damped spring.
---

# Detect rest on a spring

A sale tag can slow to a crawl while it still covers the shoe. Speed alone accepts the first turn of the bounce as a finished motion.

1. Open `index.html` and choose **Go to stop** at drag 8. The speed-only rule freezes 44.1 artwork pixels below the target. Switch to **Speed + distance** and advance **Time shown** with the arrow keys.
2. Take `atRest` from `rule.js`. Use the distance check in production. Take absolute values so approach from either side works. Compare distance in your layout units and velocity in those units per second. Require both limits at the same sample.
3. Keep your own spring if available. The stop check needs only position, target and velocity. The demo uses `release` to calculate 120 positions per simulated second so you can revisit any sample with the slider.

Align the two side marks with a persistent target. Keep numbers available beside the image, especially on small screens. The teaching view offers a stepper in reduced motion. A product can set the final position immediately.

**Independent edit.** Lower `speedLimit` to 20. With both checks and drag 8 the decision should move to 0.950 s, 1.6 pixels above target. Restore 40 and run `node check.mjs` for the original cases. See `README.md` for setup. The stricter speed test can accept a larger gap within tolerance.

For an exact landing, set the position to the destination and the velocity to zero once both checks pass. The tab underline in `README.md` works through choosing both limits.

The demo covers drag 5 through 20 over two seconds. If you change the spring, check that successive bounces shrink. If they grow, try smaller time steps. If the tag is still moving after two seconds, extend the simulation and slider together.
