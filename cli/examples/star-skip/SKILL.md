---
name: star-skip
description: Catch pickups between updates by testing the closest point on a straight move. Use when fast objects skip small targets.
---

# Catch a star between frames

A rocket passes through a star’s ring between two updates. Open `index.html` and compare **Dots only** with **Check path**. In four moves the first star falls exactly halfway between the start and the first stop.

## Borrow the geometry

Use `closest` in `rule.js`. On route 1 choose **Check path**, four moves and a climb of 240. Move 1 ends 160 units right and 60 up from the start. The first star is 80 right and 30 up. The map measures down, so upward changes are negative.

Multiply the two horizontal changes together and the two vertical changes together. Add those products to get `along`. This sum is called a dot product. Divide it by the result for the full move to get a fraction of that move.

```js
const along = 80 * 160 + (-30) * (-60)
const length2 = 160 * 160 + (-60) * (-60)
const fraction = along / length2
```

That gives 14,600 divided by 29,200, or 0.5. The gold diamond marks the halfway point. With no movement, use the stationary position directly to avoid division by zero.

For star 2 the fraction is 2. If you used 2, you would award it a move early. Limit the fraction to 0 through 1. That keeps the nearest point on this move. Set **Move** to 1 and check that star 2 is still there.

Read `flight` for the distance test. Count the first contact with each ring once. Keep the old and new positions in the same coordinate system. This example treats the rocket’s window as a point and the stars as stationary circles. A curved flight needs its own geometry or shorter segments.

## Change one route

Change the first route’s final star from `y: 142` to `y: 190`. With **Check path** and four moves, a climb of 240 catches two. A climb of 200 catches three. Run `node check.mjs` on the original for the other routes and edge cases.

Keep the dots, the rings and the check marks visible together. Draw exhaust behind pickups so it cannot cover a missed star. Preserve the manual clock on a phone. In this study the whole map scales together.
