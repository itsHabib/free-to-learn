# Give the shadow its own position

Trace the light direction from the ball’s center to the floor. Attaching the shadow to the ball makes it rise. Here a 6.7 cm lift puts the center 10 cm up, so the 45° ray lands 10 cm to the right.

`pose` in `rule.js` (lines 4–28)

```js
  const radius = 3.3
  const camera = 24 * Math.PI / 180

  function pose(lift, elevation, repair) {
    // Math.tan and Math.sin use radians. At 60° the ray drops about
    // 1.73 cm per cm right, or 0.866 cm per cm along its own path.
    const angle = elevation * Math.PI / 180
    const height = lift + radius
    const rise = Math.cos(camera)
    const shadowHeight = repair ? height : radius
    return {
      ballY: height * rise,
      // A shadow painted into the ball image carries its original offset up.
      shadowY: repair ? 0 : lift * rise,
      shadowX: shadowHeight / Math.tan(angle),
      halfWidth: radius / Math.sin(angle),
      halfDepth: radius * Math.sin(camera),
      softness: .07 + (repair ? lift * .09 : 0),
      sun: {
        x: -Math.cos(angle),
        y: Math.sin(angle) * rise,
        z: Math.sin(angle) * Math.sin(camera)
      }
    }
  }

const shadow = pose(6.7, 45, true)
console.log(Math.round(shadow.shadowX), shadow.shadowY) // 10 0
```

For a floating power-up, draw the ground ellipse first, then the orb. Change the lamp angle while the orb hovers. Lowering the lamp should move the ellipse farther out even with the orb still.
