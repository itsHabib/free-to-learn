export function overlaps(a, b) {
  return (
    a.left < b.left + b.width &&
    a.left + a.width > b.left &&
    a.top < b.top + b.height &&
    a.top + a.height > b.top
  );
}

// Search beside the subject and against each reserved edge. Return null
// when the label needs a separate row. Dimensions are all in CSS pixels.
export function place(point, rect, label, avoid, preferred = { x: 48, y: -56 }) {
  const lo = rect.left,
    hi = lo + rect.width - label.width;
  const top = rect.top,
    bottom = top + rect.height - label.height;
  const targetX = point.x + preferred.x - label.width / 2;
  const targetY = point.y + preferred.y - label.height / 2;
  const xs = [lo, hi, targetX],
    ys = [top, bottom, targetY];
  for (const b of avoid) {
    xs.push(b.left - label.width, b.left + b.width);
    ys.push(b.top - label.height, b.top + b.height);
  }
  let score = Infinity,
    best = null;
  for (const x of xs)
    for (const y of ys) {
      if (x < lo || x > hi || y < top || y > bottom) continue;
      const candidate = { ...label, left: x, top: y };
      if (avoid.some((b) => overlaps(candidate, b))) continue;
      const d = (x - targetX) ** 2 + (y - targetY) ** 2;
      if (d < score) {
        best = candidate;
        score = d;
      }
    }
  return best;
}
