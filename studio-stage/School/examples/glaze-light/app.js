const vessel = Pottery.makeVase(document.querySelector("canvas"))
const angle = document.querySelector("#angle")
const one = document.querySelector("#one")
const both = document.querySelector("[data-fix]")
const presets = document.querySelectorAll("[data-angle]")
let repair = false

function show() {
  const degrees = Number(angle.value)
  const lights = Studio.lamps(degrees, repair)
  const { left, right } = vessel.paint(lights)
  const position = degrees === 0 ? "Front" : Math.abs(degrees) + "° " + (degrees < 0 ? "left" : "right")
  document.querySelector("#readout").textContent = position
  angle.setAttribute("aria-valuetext", position)
  document.querySelector("#left").textContent = "Left edge " + left + "%"
  document.querySelector("#right").textContent = "Right edge " + right + "%"
  one.setAttribute("aria-pressed", !repair)
  both.setAttribute("aria-pressed", repair)
  for (const button of presets) {
    button.setAttribute("aria-pressed", Number(button.dataset.angle) === degrees)
  }

  const side = degrees < 0 ? "right" : "left"
  let reason = "A patch facing the main lamp gets 100%. The ridges on the " + side + " face away."
  if (degrees >= 20) reason = "The left edge faces away from the main lamp. Try Add rim light to light it from behind."
  if (repair) reason = "The rear lamp catches the " + side + " edge. Its warm outline separates the vase from the wall."
  if (Math.abs(degrees) < 20) reason = "The main light faces the front. Turn it farther to either side to see one edge fall into shadow."
  if (degrees === 0 && repair) reason = "The rear lamp sits directly behind the vase, so it misses both measured patches. Move the main light to either side."
  document.querySelector("#result").textContent = "Direct light reaches " + left + "% on the left and " + right + "% on the right. " + reason
}

angle.oninput = show
for (const button of presets) {
  button.onclick = () => { angle.value = button.dataset.angle; show() }
}
one.onclick = () => { repair = false; show() }
both.onclick = () => { repair = true; show() }
document.querySelector(".reset").onclick = () => {
  repair = false
  angle.value = angle.defaultValue
  show()
}
show()
