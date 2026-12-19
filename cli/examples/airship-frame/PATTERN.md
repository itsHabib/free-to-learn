# Leave room for the nearest tip

Each tip sets two limits on camera distance. A width-only fit gives 22 m here. The tip needs 42 m to clear the top margin, including the 2 m it sticks out toward the camera.

`fitDistance` in `rule.js` (lines 5–6, 13–19)

```js
  const inset = 0.05
  const focal = 640 // Double this when doubling the 672-pixel crop height.

  function fitDistance(point, width, height) {
    const halfWidth = width * (0.5 - inset)
    const halfHeight = height * (0.5 - inset)
    const across = focal * Math.abs(point.x) / halfWidth
    const down = focal * Math.abs(point.y) / halfHeight
    return point.z + Math.max(across, down)
  }

const tip = { x: 9, y: 9, z: 2 }
console.log(fitDistance(tip, 640, 320)) // 42
```

For a spinning trophy, measure both handles and the base from the camera’s aim after each turn. Keep 5% clear on each edge by taking the largest result. Use the same focal length for drawing and fitting.
