import assert from 'node:assert/strict'
import './fold.js'

// With no tilt, a line through Sun's center crosses just the horizontal strip.
// At 75° Moon already covers the middle of Sun. Turning over reverses the pick.
function atCenter(fold, turn, correct = true) {
  const x = turn === 0 ? 50 : -50
  return projectPaper(fold, turn, 0, correct).filter(({ matrix: [a, , , d, left, top] }) => {
    const u = (x - left) / a
    const v = (50 - top) / d
    return u > 0 && u < 100 && v > 0 && v < 100
  }).map(face => face.id)
}

assert.deepEqual(atCenter(0, 0), ['sun'])
assert.deepEqual(atCenter(75, 0, false), ['moon', 'sun'])
assert.deepEqual(atCenter(75, 0), ['sun', 'moon'])
assert.deepEqual(atCenter(90, 180), ['moon', 'sun'])

// From the side, the lid starts at the far edge of Cat. At half fold
// the two 45° turns add to 90°, so Moon rises by a full square.
const side = projectPaper(45, 90, 0)
const cat = side.find(face => face.id === 'cat').matrix
const moon = side.find(face => face.id === 'moon').matrix
assert.ok(Math.abs(cat[4] + 100 * cat[0] - moon[4]) < 1e-8)
assert.ok(Math.abs(moon[0] - 1) < 1e-8)
console.log('Paper Cube passed the overlap, flip and hinge checks.')
