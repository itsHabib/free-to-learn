"use strict";

const yarns = [
  { name: "Pine", rgb: [18, 129, 118], mark: "ring" },
  { name: "Berry", rgb: [235, 67, 100], mark: "bar" }
];

function grayscale([r, g, b]) {
  const ink = Math.round(.2126 * r + .7152 * g + .0722 * b);
  return [ink, ink, ink];
}

// A stitch and its key must use exactly the same visible cues.
function printChart(gray, marked) {
  const keys = yarns.map(yarn => ({
    name: yarn.name,
    color: gray ? grayscale(yarn.rgb) : yarn.rgb,
    mark: marked ? yarn.mark : ""
  }));
  const signatures = keys.map(key => key.color.join(",") + "/" + key.mark);
  return { keys, distinct: new Set(signatures).size };
}
