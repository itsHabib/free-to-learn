"use strict";

// All distances are in the original illustration's pixels.
function coverCrop(width, height, ratio, focus, follow) {
  if (width <= 0 || height <= 0 || ratio <= 0) throw new RangeError("Use a positive size and ratio.");
  const w = Math.min(width, height * ratio);
  const h = Math.min(height, width / ratio);
  const middle = follow ? focus : { x: width / 2, y: height / 2 };
  const x = Math.max(0, Math.min(middle.x - w / 2, width - w));
  const y = Math.max(0, Math.min(middle.y - h / 2, height - h));
  const gap = Math.min(focus.x - x, x + w - focus.x, focus.y - y, y + h - focus.y);
  return { x, y, w, h, gap };
}
