// Run with Node.js 20+ from this folder. Clock values are seconds.
import assert from 'node:assert/strict'
import './setlist.js'

const { Player, cueSheet } = globalThis.setlist
const player = new Player()
const show = cueSheet('show')
assert.equal(new Set(show.map(song => song.id)).size, show.length)

player.select(show[3].id)
player.seek(4)
const sorted = cueSheet('title')
assert.equal(sorted[0].title, sorted[1].title)
assert.equal(sorted[1].id, 'moon')
assert.equal(player.song, sorted[1])
assert.equal(player.song.seconds, 8)
assert.equal(player.position(30), 4)

player.play(30)
assert.equal(cueSheet('show')[3], player.song)
assert.equal(player.position(31.5), 5.5)
player.seek(player.position(31.5))
assert.equal(player.position(90), 5.5)
player.select(sorted[0].id)
assert.equal(player.song.id, 'sun')
assert.equal(player.position(90), 0)
console.log('Encore stayed at 0:04 after sorting. Switching takes reset the clock.')

assert.equal(setlist.markedTake(cueSheet('title'), 'moon', 3, true), 'moon')
assert.equal(setlist.markedTake(cueSheet('title'), 'moon', 3, false), 'rose')
