// point in camera coordinates, rect in CSS pixels relative to the overlay
export function pin(point, rect) {
  return {
    x: rect.left + ((1 + point.x) * rect.width) / 2,
    y: rect.top + ((1 - point.y) * rect.height) / 2,
  };
}
