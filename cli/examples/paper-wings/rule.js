"use strict";

// Dimensions are CSS pixels. phraseEm is the longest title line's width
// divided by the font size used to measure it.
function fitType(sheet, column, phraseEm, zeroWidth, fitted) {
  const target = Math.min(94, sheet * 0.135);
  const limit = 48;
  // Allow a pixel for rounding. At the floor, let a long line wrap.
  const fit = Math.max(22, (column - 1) / phraseEm);
  const size = Math.floor(fitted ? Math.min(target, fit) : target);
  const measure = fitted ? Math.min(sheet, limit * zeroWidth) : sheet;
  return { size, measure };
}
