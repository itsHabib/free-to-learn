// The inputs are the two confirmed crossing ticks, A then B.
// Return "A" or "B" for the earlier crossing, or "tie" for equal ticks.
export function winner(a, b) {
  if (a === b) return "tie";
  return a > b ? "A" : "B";
}

// Events arrive in order. Keep only the first confirmed occurrence of
// each id. Return an array of those ids in confirmation order.
// Leave events unchanged. Each call represents one fresh playback.
export function bells(events) {
  return events.filter(event => event.confirmed).map(event => event.id);
}
