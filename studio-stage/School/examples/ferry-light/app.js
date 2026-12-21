"use strict";

const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const sign = document.querySelector(".sign");
const daylight = document.querySelector("#light");
const shade = document.querySelector("#shade");

function measureSign() {
  const page = canvas.getBoundingClientRect();
  const label = sign.getBoundingClientRect();
  const sx = canvas.width / page.width;
  const sy = canvas.height / page.height;
  const x = Math.floor((label.left - page.left) * sx);
  const y = Math.floor((label.top - page.top) * sy);
  const right = Math.ceil((label.right - page.left) * sx);
  const bottom = Math.ceil((label.bottom - page.top) * sy);
  const patch = context.getImageData(x, y, right - x, bottom - y);
  const reading = signShade(patch.data, shade.checked);
  if (reading.percent) {
    for (let i = 0; i < patch.data.length; i++) {
      if (i % 4 !== 3) patch.data[i] = darken(patch.data[i], reading.percent);
    }
    context.putImageData(patch, x, y);
  }
  return reading;
}

function draw() {
  paintHarbor(context, Number(daylight.value) / 100);
  const { percent, ratio } = measureSign();
  document.querySelector("#level").textContent = daylight.value + "%";
  daylight.setAttribute("aria-valuetext", daylight.value + "% daylight");
  document.querySelector("#goal").textContent = minimum + " to 1";
  // Round down for display so a near miss still reads below target.
  document.querySelector("#ratio").textContent = (Math.floor(ratio * 100) / 100).toFixed(2) + "∶1";
  const comparison = ratio < minimum ? "falls short of" : "meets";
  document.querySelector("#result").textContent =
    "With " + percent + "% shade, the sign " + comparison + " the target of " + minimum + " to 1.";
}

function preset(value) {
  daylight.value = value;
  draw();
}
document.querySelector("#night").onclick = () => preset(0);
document.querySelector("#morning").onclick = () => preset(100);
daylight.oninput = shade.onchange = draw;
const observer = new ResizeObserver(draw);
observer.observe(canvas);
observer.observe(sign);
draw();
