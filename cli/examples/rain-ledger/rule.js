// A missing reading is null. A measured dry day is the number 0.
// Keep the day on every point so missing days still occupy calendar space.
function rainfall(readings, leaveGaps) {
  const segments = []
  const dry = []
  const missing = []
  let line = []
  readings.forEach((reading, day) => {
    if (reading === null) missing.push(day)
    const mm = reading === null && !leaveGaps ? 0 : reading
    if (mm === null) {
      line = []
      return
    }
    if (line.length === 0) segments.push(line)
    line.push({ day, mm })
    if (mm === 0) dry.push(day)
  })
  return { segments, dry, missing }
}
