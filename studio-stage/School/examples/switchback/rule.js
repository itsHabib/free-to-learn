"use strict";

// Pin coordinates, map bounds and note size all use the same CSS pixels.
function placeNote(map, pin, note, fit, others = []) {
  const inset = 10;
  const gap = pin.radius + 12;
  const above = pin.y - gap - note.height;
  const below = pin.y + gap;
  const centered = pin.x - note.width / 2;
  const leftLimit = map.width - inset - note.width;
  let side = "above";
  let x = centered;
  if (fit) {
    if (leftLimit < inset) return { side: "outside" };
    if (above < inset && below + note.height > map.height - inset) return { side: "outside" };
    if (above < inset) side = "below";
    x = Math.max(inset, Math.min(centered, leftLimit));
  }
  const y = side === "above" ? above : below;
  // Other stops must remain available even when the note itself fits.
  const overlaps = other =>
    other.x + other.radius > x && other.x - other.radius < x + note.width &&
    other.y + other.radius > y && other.y - other.radius < y + note.height;
  if (fit && others.some(overlaps)) return { side: "outside" };
  return { side, x, y, pointer: pin.x - x };
}
