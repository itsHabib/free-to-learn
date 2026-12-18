// One evening. Times and durations are whole minutes, on the same day.
function shotOrder(rise, walk, setup, atRidge) {
  const leave = { label: "Leave by", time: rise - setup - walk };
  const tripod = { label: "Set up at", time: rise - setup };
  const moon = { label: "Moonrise", time: rise };
  return atRidge ? [tripod, moon, leave] : [leave, tripod, moon];
}
