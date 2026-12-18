const canvas = document.querySelector("canvas")
const slider = document.querySelector("#step")
const byDepth = document.querySelector("[data-fix]")
const flat = document.querySelector("#flat")
const presets = document.querySelectorAll("[data-step]")
const scene = Alpine.makeScene(canvas)
let repair = false

function movement(pixels) {
  if (pixels === 0) return "still"
  return Math.round(Math.abs(pixels)) + " px " + (pixels < 0 ? "left" : "right")
}

function show() {
  const step = Number(slider.value)
  const view = Parallax.layers(step, repair)
  scene.draw(view)
  const position = step === 0 ? "Centre" : Math.abs(step).toFixed(1) + " m " + (step < 0 ? "left" : "right")
  document.querySelector("#readout").textContent = position
  slider.setAttribute("aria-valuetext", position)
  document.querySelector("#trees").textContent = "Pines " + movement(view.trees)
  document.querySelector("#peak").textContent = "Peak " + movement(view.peak)
  flat.setAttribute("aria-pressed", !repair)
  byDepth.setAttribute("aria-pressed", repair)
  for (const button of presets) {
    button.setAttribute("aria-pressed", step === Number(button.dataset.step))
  }
  let result = "The pines and peak both slide " + movement(view.trees) + ". They stay lined up because they share one layer."
  if (repair) {
    result = "The pines move " + movement(view.trees) + " and the peak moves " + movement(view.peak) + ". The tram stays centred. This change in alignment is parallax."
    if (view.peak === 0) result = "The peak and tram stay together at the same depth. Only nearer and farther objects shift."
  }
  if (step === 0) result = "This is the starting view for both methods. Take a step to see what moves relative to the tram."
  document.querySelector("#result").textContent = result
}

slider.oninput = show
for (const button of presets) {
  button.onclick = () => { slider.value = button.dataset.step; show() }
}
flat.onclick = () => { repair = false; show() }
byDepth.onclick = () => { repair = true; show() }
document.querySelector(".reset").onclick = () => {
  repair = false
  slider.value = slider.defaultValue
  show()
}
show()
