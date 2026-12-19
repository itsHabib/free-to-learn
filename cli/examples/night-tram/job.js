function followLight(x, pointerX, elapsedSeconds) {
  return approach(x, pointerX, 1 / 60, 0.25)
}
