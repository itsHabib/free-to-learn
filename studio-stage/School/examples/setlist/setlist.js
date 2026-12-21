// Each number is a pitch in semitones. A note lasts a quarter of a second.
const honeybee = [7, 12, 14, 16, 19, 16, 14, 12]
const tracks = [
  { id: 'sun', title: 'Honeybee', take: 'Opener', sky: 'sunny yellow',
    riff: honeybee, roots: [0, 0, 5, 0, -3, 5, 7, 0] },
  { id: 'mint', title: 'Marigold', take: 'Duet', sky: 'mint green',
    riff: [12, 7, 9, 12, 4, 7, 4, 0], roots: [0, 5, 0, -3, 7, 0] },
  { id: 'rose', title: 'Sun Tea', take: 'Solo', sky: 'rose pink',
    riff: [0, 4, 7, 11, 12, 11, 7, 4], roots: [0, 5, 0, 7, -3, 5, 0, 5, 7, 0] },
  { id: 'moon', title: 'Honeybee', take: 'Encore', sky: 'purple with a crescent moon',
    riff: honeybee, roots: [5, 0, 7, 0] },
]

for (const track of tracks) {
  track.notes = track.roots.flatMap(root => track.riff.map(pitch => root + pitch))
  track.seconds = track.notes.length / 4
}

// Sort a copy. The buttons can move without changing the selected ID.
function cueSheet(order) {
  const rows = [...tracks]
  if (order === 'title') rows.sort((a, b) => a.title.localeCompare(b.title))
  return rows
}

class Player {
  id = tracks[0].id
  offset = 0
  startedAt = null

  get song() {
    return tracks.find(track => track.id === this.id)
  }

  select(id) {
    if (id === this.id) return
    this.id = id
    this.seek(0)
  }

  // Only the audio clock supplies "now". Pausing saves the time we reached.
  position(now) {
    const elapsed = this.startedAt === null ? 0 : now - this.startedAt
    return Math.min(this.song.seconds, this.offset + elapsed)
  }

  play(now) {
    if (this.offset >= this.song.seconds) this.offset = 0
    this.startedAt = now
  }

  seek(seconds) {
    this.offset = Math.max(0, Math.min(seconds, this.song.seconds))
    this.startedAt = null
  }
}

// The local Node check uses the same code as the browser.
// Compare a permanent ID with the old row number after a sort.
function markedTake(rows, id, oldRow, byTake) {
  return byTake ? id : rows[oldRow].id
}
globalThis.setlist = { Player, cueSheet, markedTake }
