const canvas = document.querySelector("canvas")
const widthControl = document.querySelector("#width")
const fit = document.querySelector("[data-fix]")
const fixed = document.querySelector("#fixed")
const presets = document.querySelectorAll("[data-width]")
const ship = Airship.build()
let repair = false

function show() {
  const ratio = Number(widthControl.value)
  const height = 672
  const width = height * ratio / 100
  const { distance, margin, tailClipped } = Framing.frame(ship.points, width, height, repair)
  Airship.paint(canvas, ship, width, height, distance)

  const widthText = ratio + "% of height"
  document.querySelector("#ratio").textContent = widthText
  widthControl.setAttribute("aria-valuetext", widthText)
  for (const preset of presets) {
    preset.setAttribute("aria-pressed", Number(preset.dataset.width) === ratio)
  }
  fit.setAttribute("aria-pressed", repair)
  fixed.setAttribute("aria-pressed", !repair)
  const size = distance.toFixed(1) + " m away"
  const room = Math.abs(100 * margin).toFixed(1) + "%"
  document.querySelector("#distance").textContent = size
  document.querySelector("#clearance").textContent = room + (margin < 0 ? " past edge" : " margin")
  let reason = "The wide frame leaves enough room even at the starting distance. Try Square."
  if (margin < 0) reason = "The nose sticks out by " + room + " of the frame width. Can you save it without changing the crop?"
  if (tailClipped) reason = "Both ends fall outside the crop. The closer nose sticks out farther. Try Fit the ship at this width."
  if (repair) reason = "At " + size + ", the whole ship fits. The nose has " + room + " of the frame width to spare. Try a different width."
  document.querySelector("#result").textContent = reason
}

widthControl.oninput = show
for (const preset of presets) {
  preset.onclick = () => {
    widthControl.value = preset.dataset.width
    show()
  }
}
fit.onclick = () => { repair = true; show() }
fixed.onclick = () => { repair = false; show() }
document.querySelector(".reset").onclick = () => {
  repair = false
  widthControl.value = widthControl.defaultValue
  show()
}
show()
