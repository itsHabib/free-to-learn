"use strict";

const points = {
  fox: { x: 919, y: 338, name: "The fox’s eye" },
  sun: { x: 252, y: 178, name: "The sun’s center" },
};
const frame = document.querySelector(".frame");
const mark = document.querySelector(".mark");
const proof = document.querySelector(".window");
const toggle = document.querySelector("[data-fix]");
let follow = false;

function render() {
  const ratio = Number(document.querySelector("[name=shape]:checked").value);
  const point = points[document.querySelector("[name=target]:checked").value];
  const width = 1200;
  const height = 750;
  const { x, y, w, h, gap } = coverCrop(width, height, ratio, point, follow);
  const percent = (value, whole) => 100 * value / whole + "%";

  Object.assign(frame.style, {
    left: percent(x, width), top: percent(y, height),
    width: percent(w, width), height: percent(h, height),
  });
  mark.style.left = percent(point.x, width);
  mark.style.top = percent(point.y, height);

  // The proof uses the very same rectangle as the white frame.
  proof.style.aspectRatio = w + " / " + h;
  proof.style.width = Math.min(100, ratio * 100) + "%";
  Object.assign(proof.firstElementChild.style, {
    width: percent(width, w), height: percent(height, h),
    left: percent(-x, w), top: percent(-y, h),
  });
  document.querySelector("#size").textContent = Math.round(w) + " × " + Math.round(h) + " px";
  const where = gap < 0 ? "outside the frame" : "inside the frame";
  document.querySelector("#finding").textContent =
    point.name + " is " + Math.round(Math.abs(gap)) + " px " + where + ".";
  const direction = w === width
    ? "The banner uses the full width. The frame slides up or down to put the ring halfway between its top and bottom edges."
    : "The cover uses the full height. The frame slides sideways until the ring is centered or the frame reaches the edge of the illustration.";
  document.querySelector("#reason").textContent = follow
    ? direction
    : "A centered crop trims equal amounts from opposite edges. The ring marks what matters to the cover artist. Choose Follow the point to move the frame.";
  toggle.textContent = follow ? "Use center crop" : "Follow the point";
}

for (const radio of document.querySelectorAll("input")) radio.addEventListener("change", render);
toggle.addEventListener("click", () => {
  follow = !follow;
  render();
});
render();
