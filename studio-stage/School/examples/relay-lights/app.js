const $ = id => document.getElementById(id)
const scene = document.querySelector("[data-scene]")
const time = $("time")
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const degrees = number => String(Number(number.toFixed(1))).replace("-", "−") + "°"
let short = false
let reverse = false
let animation = null
let resume = false
let render

// The overhead map keeps the same angles when WebGL is unavailable.
function point(angle, r) {
  return [400 + Math.sin(radians(angle)) * r, 256 - Math.cos(radians(angle)) * r]
}

function arc(start, turn) {
  const [x, y] = point(start, 122)
  const [u, v] = point(start + turn, 122)
  const large = Math.abs(turn) > 180 ? 1 : 0
  const clockwise = turn > 0 ? 1 : 0
  return "M" + x + " " + y + " A122 122 0 " + large + " " + clockwise + " " + u + " " + v
}

function map(from, result) {
  const { turn, angle, lit, leftToGo } = result
  $("ray").setAttribute("transform", "rotate(" + angle + " 400 256)")
  $("route").setAttribute("d", arc(from, turn))
  $("travel").setAttribute("d", arc(from, turn - Math.sign(turn)*leftToGo))
  for (const [id, bearing] of [["a", left], ["b", right]]) {
    const [x,y] = point(bearing, 208)
    const lamp = $(id + "Lamp")
    lamp.setAttribute("cx", x)
    lamp.setAttribute("cy", y)
    lamp.setAttribute("fill", (lit || from === angle) && bearing === angle ? "#88ffff" : "#17323b")
    $(id).style.left = (x + (id === "a" ? -35 : 35)) / 8 + "%"
    $(id).style.top = y / 5.1 + "%"
  }
  $("north").style.left = "50%"
  $("north").style.top = "15%"
}

function setView(draw) {
  render = draw
  $("valley").hidden = $("glow").hidden = draw === map
  scene.classList.toggle("map", draw === map)
  scene.querySelector("svg").toggleAttribute("hidden", draw !== map)
  if (animation === null) stop(resume)
  else drawFrame()
}

function start() {
  try {
    const gl = $("valley").getContext("webgl", { antialias: true })
    if (gl) return setView(relayView(gl, $("glow")))
  } catch (error) {
    console.warn("Using the compass map.", error)
  }
  setView(map)
}

function drawFrame() {
  const from = reverse ? right : left
  const to = reverse ? left : right
  const seconds = Number(time.value) / 100
  const result = aim(from, to, seconds, short)
  const stamp = seconds.toFixed(2) + " s"
  const direction = degrees(result.angle)
  render(from, result)
  $("stamp").textContent = stamp
  time.setAttribute("aria-valuetext", stamp + ". Beam at " + direction + ".")
  scene.setAttribute("aria-label", "Compass with A at " + degrees(left) + " and B at " + degrees(right) +
    ". The beam points at " + direction + ".")
  return result
}

function explain({ angle, turn, lit, leftToGo }) {
  const to = reverse ? "A" : "B"
  const way = turn > 0 ? "clockwise" : "counterclockwise"
  const duration = Math.abs(turn) / speed
  $("direct").setAttribute("aria-pressed", !short)
  $("short").setAttribute("aria-pressed", short)
  $("path").textContent = reverse ? "B to A" : "A to B"
  $("lit").classList.toggle("received", lit)
  $("lit").textContent = "Tower " + to + (lit ? " is lit" : " is dark")
  const where = "The beam points at " + degrees(angle) + (lit ? ". " : ", with " + degrees(leftToGo) + " left. ")
  const path = short
    ? "Crossing 0° takes it " + degrees(Math.abs(turn)) + " " + way + ". "
    : degrees(reverse ? left : right) + " − " + degrees(reverse ? right : left) + " gives " +
      degrees(turn) + ", a " + way + " turn. "
  const late = lit && duration > 0.5 ? " It missed the half-second limit." : ""
  $("reason").textContent = where + path + "At 120° per second that takes " + duration.toFixed(2) + " s." + late
}

function stop(keepPlace) {
  cancelAnimationFrame(animation)
  animation = null
  const result = drawFrame()
  resume = keepPlace && !result.lit && +time.value < +time.max
  $("play").textContent = reduced.matches ? "Step" : resume ? "Resume" : "Replay"
  explain(result)
}

function play() {
  if (animation !== null) return stop(true)
  if (reduced.matches) {
    time.value = +time.value >= +time.max ? 0 : +time.value + 5
    return stop(false)
  }
  const offset = resume ? +time.value : 0
  const finish = Math.abs(aim(left, right, 0, short).turn) / speed * 100
  time.value = offset
  drawFrame()
  const start = performance.now()
  $("play").textContent = "Pause"
  $("lit").textContent = "Half speed"
  $("reason").textContent = "Pause to read the angle. Watch the bright band grow around the dial."
  function frame(now) {
    const next = Math.min(finish, offset + Math.max(0, Math.floor((now - start) / 20)))
    if (next !== +time.value) {
      time.value = next
      if (next >= finish) return stop(false)
      drawFrame()
    }
    animation = requestAnimationFrame(frame)
  }
  animation = requestAnimationFrame(frame)
}

$("a").textContent = "A · " + degrees(left)
$("b").textContent = "B · " + degrees(right)
$("worked").textContent = "From A to B, subtracting gives " + degrees(right) + " − " + degrees(left) +
  " = −" + degrees(left - right) + ". That sends the beam counterclockwise. Add 360° and the turn becomes " +
  degrees(shortTurn(left, right)) + " clockwise across north."
$("time").oninput = () => stop(true)
$("direct").onclick = () => { short = false; stop(animation !== null || resume) }
$("short").onclick = () => { short = true; stop(animation !== null || resume) }
$("reverse").onclick = () => { reverse = !reverse; stop(animation !== null || resume) }
$("reset").onclick = () => { short = false; reverse = false; time.value = time.defaultValue; stop(false) }
$("play").onclick = play
reduced.onchange = () => stop(animation !== null || resume)
document.onvisibilitychange = () => { if (document.hidden && animation !== null) stop(true) }
$("valley").addEventListener("webglcontextlost", event => {
  event.preventDefault()
  setView(map)
})
$("valley").addEventListener("webglcontextrestored", start)
start()
