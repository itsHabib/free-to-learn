"use strict";

const minimum = 4.5;

// Convert an 8-bit sRGB channel to linear light once per possible value.
const linear = Array.from({ length: 256 }, (_, byte) => {
  const s = byte / 255;
  return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
});

function darken(channel, percent) {
  return Math.round(channel * (100 - percent) / 100);
}

function contrastWithWhite(rgba, percent) {
  let brightest = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const r = linear[darken(rgba[i], percent)];
    const g = linear[darken(rgba[i + 1], percent)];
    const b = linear[darken(rgba[i + 2], percent)];
    brightest = Math.max(brightest, .2126 * r + .7152 * g + .0722 * b);
  }
  return 1.05 / (brightest + .05);
}

// One shade for the entire sign. Each trial starts from the unshaded crop.
function signShade(rgba, enabled) {
  let percent = 0;
  let ratio = contrastWithWhite(rgba, percent);
  while (enabled && ratio < minimum && percent < 100) {
    percent += 5;
    ratio = contrastWithWhite(rgba, percent);
  }
  return { percent, ratio };
}
