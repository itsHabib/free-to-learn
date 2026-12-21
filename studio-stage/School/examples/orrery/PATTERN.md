# Check depth before drawing the label

Two markers can land on the same screen pixel. Against a unit sphere viewed from positive z, its front at x = 0.6 and y = 0 is z = 0.8. Even a marker with positive z can be hidden.

`cover` in `optics.js` (lines 29–34)

```js
  function cover(point) {
    const d = 1 - point.x ** 2 - point.y ** 2;
    if (d < 0) return { front: null, hidden: false };
    const front = Math.sqrt(d);
    return { front, hidden: point.z < front };
  }

const hidden = z => cover({ x: 0.6, y: 0, z }).hidden
console.log(hidden(0.7), hidden(0.9)) // true false
```

For a globe quiz with a straight-on, orthographic view, rotate each city into camera space and express positions in globe radii. Check its depth before projecting to pixels. A city on the far side should take its label with it as the globe turns.
