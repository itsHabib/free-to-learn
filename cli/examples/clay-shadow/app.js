const renderer = ClayCourt.drawScene(document.querySelector("canvas"))
const lift = document.querySelector("#lift")
const sun = document.querySelector("#sun")
const stuck = document.querySelector("#stuck")
const grounded = document.querySelector("[data-fix]")
const presets = document.querySelectorAll("[data-lift]")
let repair = false

function show() {
  const gap = Number(lift.value)
  const elevation = Number(sun.value)
  const view = Court.pose(gap, elevation, repair)
  renderer(view)
  const height = gap.toFixed(1) + " cm"
  document.querySelector("#height").textContent = height
  lift.setAttribute("aria-valuetext", height)
  document.querySelector("#angle").textContent = elevation + "°"
  sun.setAttribute("aria-valuetext", elevation + " degrees")
  stuck.setAttribute("aria-pressed", !repair)
  grounded.setAttribute("aria-pressed", repair)
  for (const button of presets) {
    button.setAttribute("aria-pressed", Number(button.dataset.lift) === gap)
  }
  const offset = view.shadowX.toFixed(1) + " cm right"
  document.querySelector("#offset").textContent = elevation === 90 ? "In line with ball" : offset
  let reason = "The shadow rises with the ball. Its distance from the ball stays the same, so the bounce looks flat."
  if (repair) reason = "The shadow stays on the white line, " + offset + " of the landing spot. Lift the ball and watch the gap grow."
  if (repair && gap === 4) reason = "The shadow stays on the white line, " + offset + " of the landing spot. Lower the ball to see the gap close."
  if (repair && elevation === 90) reason = "The sun is overhead. The shadow stays at the landing spot, even as you lift the ball."
  if (gap === 0) reason = "Both methods agree at contact. Predict where the shadow will go when you lift the ball straight up."
  document.querySelector("#result").textContent = reason
}

lift.oninput = sun.oninput = show
for (const button of presets) {
  button.onclick = () => { lift.value = button.dataset.lift; show() }
}
stuck.onclick = () => { repair = false; show() }
grounded.onclick = () => { repair = true; show() }
document.querySelector(".reset").onclick = () => {
  repair = false
  lift.value = lift.defaultValue
  sun.value = sun.defaultValue
  show()
}
show()
