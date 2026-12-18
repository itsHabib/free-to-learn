# Let the background slide the other way

Stepping right shifts every layer left, with nearer layers moving farther. Add 80 px to every layer to pin the one at 12 m. Using its speed for every layer would freeze the whole scene.

`shift` in `rule.js` (lines 4–5, 9–13)

```js
  const focal = 960 // picture pixels
  const tramDepth = 12

  function shift(step, depth) {
    const slide = -step * focal / depth
    const recenter = step * focal / tramDepth
    return slide + recenter
  }

console.log(shift(1, 6), shift(1, 12), shift(1, 24)) // -80 0 40
```

In a theater banner, pin the singer at 12 m. From the original layout, add each shift in pixels to the curtain, singer and scenery. A step back to zero should restore the layout exactly.
