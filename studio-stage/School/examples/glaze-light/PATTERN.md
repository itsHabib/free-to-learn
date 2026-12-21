# Light the outline without washing out the face

A lamp adds light only where the surface faces it. Taking the absolute value of the dot product would also brighten the front by 0.15 in this setup.

`direct` in `rule.js` (lines 21–30)

```js
  function facing(normal, lamp) {
    const dot = normal.x * lamp.x + normal.y * lamp.y + normal.z * lamp.z
    return Math.max(0, dot)
  }

  function direct(normal, lights) {
    const main = facing(normal, lights.key)
    const edge = facing(normal, lights.rim) * lights.rimPower
    return { main, edge }
  }

const front = { x: 0, y: 0, z: 1 }
const right = { x: 1, y: 0, z: 0 }
const lamps = { key: front, rim: { x: 0.8, y: 0, z: -0.6 }, rimPower: 0.25 }
console.log(direct(front, lamps).edge, direct(right, lamps).edge) // 0 0.2
```

For a black helmet in a character picker, keep the visor’s highlight. Aim a second lamp across the ear pad from behind. Use unit directions for both the surface and the lamp, then adjust brightness with rimPower.
