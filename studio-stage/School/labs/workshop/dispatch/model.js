// The same word counts run in the lesson, Python file and notebook.
// A classic script keeps a local copy usable on a file URL.
globalThis.Theatre = (() => {
  "use strict"

  const lights = "Lights"
  const sound = "Sound"
  const ask = "Ask"
  const opening = "Moon lamp out."
  const archive = [
    ["Moon lamp cracked", sound],
    ["Monday spotlight faded", lights],
    ["Monday blue beam", lights],
    ["Monday bulbs dim", lights],
    ["Monday light gone", lights],
    ["Monday stage dark", lights],
    ["Friday mic faded", sound],
    ["Friday bass cuts", sound],
    ["Friday speaker buzz", sound],
    ["Friday sound gone", sound],
    ["Friday echo loud", sound],
    ["Cable hums backstage", sound],
  ]

  // Labels in these pairs stay private to evaluation. Only the weekday changes.
  const usual = [
    ["Monday beam weak", lights],
    ["Friday mic cuts", sound],
    ["Monday lamp dim", lights],
    ["Friday speaker silent", sound],
    ["Monday bulbs flashing", lights],
    ["Friday echo again", sound],
    ["Monday haze please", lights],
    ["Friday playback late", sound],
  ]
  const swapped = usual.map(([note, crew]) =>
    [note.replace(/^Monday|^Friday/, day => day === "Monday" ? "Friday" : "Monday"), crew])
  // Freeze a plan before reading these six new notes.
  const guest = [
    ["Spotlight gone", lights],
    ["Monday bass check", sound],
    ["Friday stage dark", lights],
    ["Speaker buzz again", sound],
    ["Mic before lamp", sound],
    ["Lamp before mic", lights],
  ]
  const keywords = {Lights: ["lamp", "beam", "spotlight"], Sound: ["mic", "speaker", "bass"]}

  function words(note, keepDays = true) {
    const tokens = (note.match(/[A-Za-z]+/g) || []).map(word => word.toLowerCase())
    return keepDays ? tokens : tokens.filter(word => word !== "monday" && word !== "friday")
  }

  function fit({repair = true, keepDays = true, extra} = {}) {
    const training = archive.map(([note, crew], index) => [note, repair && index === 0 ? lights : crew])
    if (extra) {
      if (![lights, sound].includes(extra[1]) || !words(extra[0], keepDays).length)
        throw new Error("Give the extra note a crew and at least one word the model can count.")
      training.push([...extra])
    }
    const vocabulary = new Set()
    const counts = {Lights: new Map(), Sound: new Map()}
    const totals = {Lights: 0, Sound: 0}
    for (const [note, crew] of training) {
      for (const word of words(note, keepDays)) {
        vocabulary.add(word)
        totals[crew]++
        counts[crew].set(word, (counts[crew].get(word) || 0) + 1)
      }
    }
    return {training, keepDays, counts, totals, size: vocabulary.size}
  }

  function evidence(model, word) {
    const left = model.counts.Lights.get(word) || 0
    const right = model.counts.Sound.get(word) || 0
    if (!left && !right) {
      const day = !model.keepDays && (word === "monday" || word === "friday")
      return {word, ignored: true, day}
    }
    const leftTotal = model.totals.Lights + model.size
    const rightTotal = model.totals.Sound + model.size
    // Add one copy of every known word to each crew before dividing.
    const factor = (left + 1) * rightTotal / ((right + 1) * leftTotal)
    return {word, left, right, factor, leftTotal, rightTotal}
  }

  function predict(model, note, minimum = 2) {
    if (![1, 2, 4, 8].includes(minimum)) throw new Error("Choose a minimum lead of 1, 2, 4 or 8.")
    const clues = words(note).map(word => evidence(model, word))
    const factors = clues.filter(clue => !clue.ignored).map(clue => clue.factor)
    // Equal starting odds. A repeated word contributes its factor again.
    const odds = factors.reduce((product, factor) => product * factor, 1)
    const lead = Math.max(odds, 1 / odds)
    const tie = lead <= 1 + 1e-12
    const winner = tie ? ask : odds > 1 ? lights : sound
    const crew = lead + 1e-12 < minimum ? ask : winner
    return {clues, odds, lead, winner, crew, minimum}
  }

  function rule(note) {
    const tokens = words(note)
    const matches = crew => keywords[crew].some(word => tokens.includes(word))
    if (matches(lights) === matches(sound)) return ask
    return matches(lights) ? lights : sound
  }

  function tally(records, field) {
    const correct = records.filter(row => row[field] === row.actual).length
    const asked = records.filter(row => row[field] === ask).length
    const wrong = records.length - correct - asked
    return {correct, asked, wrong, minutes: 5 * wrong + asked}
  }

  function score(model, minimum, batch) {
    const rows = batch.map(([note, actual]) => {
      const result = predict(model, note, minimum)
      return {note, actual, result, model: result.crew, rule: rule(note)}
    })
    return {rows, model: tally(rows, "model"), rule: tally(rows, "rule")}
  }

  return {lights, sound, ask, opening, archive, usual, swapped, guest, keywords, words, fit, predict, rule, score}
})()
