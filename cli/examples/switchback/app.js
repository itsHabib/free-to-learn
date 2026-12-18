"use strict";

const notes = [
  ["Red cabin", "Look for the red roof among the firs.", "The trail starts beside the cabin door and bends around the first grove."],
  ["High pass", "Two peaks frame the path here.", "Look back toward the red cabin. Its roof is the last spot of red before the trees."],
  ["Pine bend", "The trail curves around a pair of pines.", "From here you can pick out the wooden legs of the lookout across the meadow."],
  ["North lookout", "The last bend leads up to the timber tower.", "From the top, trace the path back through the pass to the cabin."],
];
const map = document.querySelector(".map");
const pins = [...map.querySelectorAll(".pin")];
const note = document.querySelector("#note");
const stopList = document.querySelector("#stop");
const longer = document.querySelector("input");
const toggle = document.querySelector("[data-fix]");
let fit = false;

function describe(pos, bounds, box) {
  if (pos.side === "outside") return "The full note sits under the map.";
  const losses = [
    [-pos.y, "top"], [-pos.x, "left"],
    [pos.x + box.width - bounds.width, "right"],
    [pos.y + box.height - bounds.height, "bottom"],
  ];
  const hidden = losses.filter(([amount]) => amount > 0.1)
    .map(([amount, edge]) => Math.ceil(amount) + " px at the " + edge);
  if (hidden.length) return "The map hides " + hidden.join(" and ") + ".";
  return "The full note fits " + pos.side + " the pin.";
}

function position() {
  const bounds = map.getBoundingClientRect();
  const centers = pins.map(button => {
    const marker = button.getBoundingClientRect();
    return {
      x: marker.left + marker.width / 2 - bounds.left,
      y: marker.top + marker.height / 2 - bounds.top,
      radius: marker.height / 2,
    };
  });
  const [pin] = centers.splice(stopList.selectedIndex, 1);
  const box = note.getBoundingClientRect();
  const pos = placeNote(bounds, pin, box, fit, centers);
  const outside = pos.side === "outside";
  const parent = outside ? document.querySelector("#shelf") : map;
  if (note.parentNode !== parent) parent.append(note);
  note.dataset.side = pos.side;
  if (!outside) {
    note.style.left = pos.x + "px";
    note.style.top = pos.y + "px";
    note.style.setProperty("--pointer", pos.pointer + "px");
  }
  document.querySelector("[role=status]").textContent = describe(pos, bounds, box);
  document.querySelector("#reason").textContent = !fit
    ? "Each note opens above its pin with the box centered on it. The map trims anything that reaches past an edge."
    : outside
      ? "On the map this note would run past an edge or cover another pin. Moving it below leaves all four stops in view."
      : "Measure the space above the pin first. Open below if needed, then slide the box away from the edge. The triangle keeps the pin’s horizontal position.";
}

function selectStop(index) {
  stopList.selectedIndex = index;
  pins.forEach((pin, i) => pin.setAttribute("aria-pressed", i === index));
  const [title, short, extra] = notes[index];
  note.querySelector("h2").textContent = title;
  note.querySelector("p").textContent = short + (longer.checked ? " " + extra : "");
  position();
}

pins.forEach((pin, i) => pin.addEventListener("click", () => selectStop(i)));
stopList.addEventListener("change", () => selectStop(stopList.selectedIndex));
longer.addEventListener("change", () => selectStop(stopList.selectedIndex));
toggle.addEventListener("click", () => {
  fit = !fit;
  toggle.textContent = fit ? "Always open above" : "Fit the note";
  position();
});
const resize = new ResizeObserver(position);
resize.observe(map);
resize.observe(note);
selectStop(stopList.selectedIndex);
