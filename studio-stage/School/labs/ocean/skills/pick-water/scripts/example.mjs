// Stations run away from the eye along a single sightline. Between
// stations, both the sightline and the water profile are straight.
export function pick(stations) {
  let last = null;
  for (const { distance, water, sight } of stations) {
    if (
      ![distance, water, sight].every(Number.isFinite) ||
      distance < 0 ||
      (last && distance <= last.distance)
    )
      throw RangeError("Use finite heights at increasing distances.");
    const gap = sight - water;
    if (gap === 0) return { distance, water };
    if (last && gap < 0 !== last.gap < 0) {
      const fraction = last.gap / (last.gap - gap);
      return {
        distance: last.distance + fraction * (distance - last.distance),
        water: last.water + fraction * (water - last.water),
      };
    }
    last = { distance, water, gap };
  }
  return null;
}

// One pixel can see several possible depths. This ray from 30 cm above
// water slopes down ten centimetres per metre. Edit the surface heights.
export function crossSection(heights = [0, 4, 16, -8, -3]) {
  return heights.map((water, distance) => ({
    distance,
    water,
    sight: 30 - 10 * distance,
  }));
}
