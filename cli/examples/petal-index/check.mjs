import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { matchLayouts, place } = runInNewContext(source + '\n({ matchLayouts, place })')
const layout = ids => ids.map((id, index) => ({ id, x: 140 + index * 260 }))
const first = layout(['Iris', 'Daisy', 'Poppy'])
const last = layout(['Poppy', 'Iris', 'Daisy'])
const broken = matchLayouts(first, last, false)
const fixed = matchLayouts(first, last, true)
assert.equal(broken[0].from, 140)
assert.equal(fixed[0].from, 660)
assert.equal(place(broken[0], 0.5, 'Poppy').x, 140)
assert.equal(Math.round(place(fixed[0], 0.5, 'Poppy').x), 400)
assert.equal(place(fixed[0], 0.5, 'Poppy').y, -116)
const nearer = matchLayouts(first, layout(['Daisy', 'Iris', 'Poppy']), true)
assert.equal(Math.round(place(nearer[0], 0.5, 'Daisy').x), 270)
assert.equal(place(nearer[2], 0.5, 'Daisy').y, 0)
for (const moves of [fixed, nearer, matchLayouts(first, first, true)]) {
  const pinned = moves[0].id
  for (const move of moves) {
    assert.equal(place(move, 0, pinned).x, move.from)
    assert.equal(place(move, 1, pinned).x, move.to)
  }
  for (let i = 0; i <= 100; i++) {
    const positions = moves.map(move => place(move, i / 100, pinned))
    checkClearance(positions)
  }
}
function checkClearance(points) {
  for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
    const dx = Math.abs(points[a].x - points[b].x)
    const dy = Math.abs(points[a].y - points[b].y)
    assert.ok(dx >= 202 || dy >= 212, 'The paper edges overlap')
  }
}
console.log('Prints passed three pin choices, slot mismatch, endpoints and paper clearance.')
