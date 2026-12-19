# Give the visible face the tap

Fold to 90°. Moon covers Sun. Reversing paint order lets Sun steal the tap at the center.

`projectPaper` in `fold.js` (lines 2–42)

```js
globalThis.projectPaper = function (fold, turn, tilt, nearOnTop = true) {
  const radians = Math.PI / 180
  const angle = fold * radians
  const c = Math.cos(angle), s = Math.sin(angle)
  const right = [1, 0, 0], down = [0, 1, 0]

  // Each print has a top left corner and two unit edges. Moon rides Cat's
  // far edge and turns again on its own crease, so its angle is doubled.
  const prints = [
    ['sun',   [0, 0, 0],   right,      down],
    ['fish',  [-c, 0, s],  [c, 0, -s], down],
    ['cat',   [1, 0, 0],   [c, 0, s],  down],
    ['moon',  [1+c, 0, s], [Math.cos(2*angle), 0, Math.sin(2*angle)], down],
    ['daisy', [0, -c, s],  right,      [0, c, -s]],
    ['berry', [0, 1, 0],   right,      [0, c, s]],
  ]

  // Turn the paper, tilt it, then look straight down the z axis.
  const yaw = turn * radians, pitch = tilt * radians
  function screen([x, y, z]) {
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw)
    return [
      x * Math.cos(yaw) + z * Math.sin(yaw),
      y * Math.cos(pitch) - depth * Math.sin(pitch),
    ]
  }

  const faces = prints.map(([id, origin, across, along]) => {
    const [x, y] = screen(origin)
    const [ux, uy] = screen(across)
    const [vx, vy] = screen(along)
    // Our SVG prints are 100 by 100. A flipped outline presents its outside.
    const matrix = [ux, uy, vx, vy, 100*x, 100*y]
    return { id, matrix, area: ux*vy - uy*vx }
  })

  // This paper stays convex from 0° through 90°. At any overlapping point
  // the outside hides the inside. SVG paints (and picks) the last face on top.
  const ordered = faces.sort((a, b) => (a.area < 0) - (b.area < 0))
  return nearOnTop ? ordered : ordered.reverse()
}

const topFace = near => projectPaper(90, 0, 0, near).at(-1).id
console.log(topFace(true), topFace(false)) // moon sun
```

For an SVG costume picker, paint the front accessory last and keep its ID when tapped. Use explicit layers there. The area sign here relies on the convex fold.
