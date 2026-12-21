// Row numbers here start at zero. The end is the first row to leave out.
const neighbors = 1

function shelves(top, height, rowHeight, count, windowed, extra = neighbors) {
  const first = Math.max(0, Math.floor(top / rowHeight))
  const end = Math.min(count, Math.ceil((top + height) / rowHeight))
  return {
    first, end,
    startAt: windowed ? Math.max(0, first - extra) : 0,
    stopAt: windowed ? Math.min(count, end + extra) : count
  }
}
