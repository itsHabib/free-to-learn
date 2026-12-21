// All coordinates use the same unit. Each fish has a distinct ID.
// Return true for a different fish on or inside the circle.
export function isNeighbour({ self, id, dx, dy, radius }) {
  return dx * dx + dy * dy < radius * radius;
}

// Each fish inspects each other fish once. Return the directed test count.
export function pairTests({ count }) {
  return count * count;
}

// One component of speed. Each signed change is already rounded to a
// multiple of 1/64. Add them all, then limit the result to [-3, 3].
// Do not change the input array.
export function nextSpeed({ speed, changes }) {
  return changes.reduce((current, push) => current + push, speed);
}
