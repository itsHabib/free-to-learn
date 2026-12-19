// Lengths are centimetres. Sun elevation is measured up from the court.
// The camera looks slightly down, so vertical distances appear shorter.
const Court = (() => {
  const radius = 3.3
  const camera = 24 * Math.PI / 180

  function pose(lift, elevation, repair) {
    // Math.tan and Math.sin use radians. At 60° the ray drops about
    // 1.73 cm per cm right, or 0.866 cm per cm along its own path.
    const angle = elevation * Math.PI / 180
    const height = lift + radius
    const rise = Math.cos(camera)
    const shadowHeight = repair ? height : radius
    return {
      ballY: height * rise,
      // A shadow painted into the ball image carries its original offset up.
      shadowY: repair ? 0 : lift * rise,
      shadowX: shadowHeight / Math.tan(angle),
      halfWidth: radius / Math.sin(angle),
      halfDepth: radius * Math.sin(camera),
      softness: .07 + (repair ? lift * .09 : 0),
      sun: {
        x: -Math.cos(angle),
        y: Math.sin(angle) * rise,
        z: Math.sin(angle) * Math.sin(camera)
      }
    }
  }
  return { radius, pose }
})()
