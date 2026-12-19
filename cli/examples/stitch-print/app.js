"use strict";

const patterns = {
  heart: [
    "........#........",
    "....###...###....",
    "...#####.#####...",
    "..#############..",
    "..#############..",
    "..#############..",
    "...###########...",
    ".#..#########..#.",
    ".....#######.....",
    "...#..#####..#...",
    "..###..###..###..",
    "...#....#....#...",
    "................."
  ],
  tree: [
    "........#........",
    "...#...###...#...",
    "......#####......",
    ".#...#######...#.",
    ".......###.......",
    "......#####......",
    ".....#######.....",
    "....#########....",
    "..#...#####...#..",
    ".....#######.....",
    "....#########....",
    "...###########...",
    ".......###......."
  ]
};
const gray = document.querySelector("#print");
const marked = document.querySelector("#marks");
const chart = document.querySelector("canvas");
const choices = document.querySelectorAll(".pattern button");
let design = "heart";

function stitchList(row, keys) {
  return row.match(/#+|\.+/g).map(group => {
    const yarn = keys[group[0] === "#" ? 1 : 0];
    return group.length + " " + yarn.name;
  }).join(", ");
}

function update() {
  const { keys, distinct } = printChart(gray.checked, marked.checked);
  const rows = patterns[design];
  drawWool(chart, rows, keys, gray.checked);
  for (const button of choices) button.setAttribute("aria-pressed", button.id === design);
  const name = design === "heart" ? "Heart" : "Fir tree";
  chart.setAttribute("aria-label", name + " chart with 13 rows and two yarn samples.");
  let message = "Color alone tells the yarns apart. Try the gray copy.";
  if (marked.checked) message = "Pine has a " + keys[0].mark + ". Berry has a " + keys[1].mark + ".";
  if (distinct < keys.length) message = "Both yarns print the same gray. " +
    (marked.checked ? "Both have the same mark too." : "Which stitch needs Berry?");
  document.querySelector("#count").textContent = distinct + (distinct === 1 ? " visible style" : " visible styles") + " for 2 yarns";
  document.querySelector("#reading").textContent = message;
  document.querySelector("#rows").replaceChildren(...rows.map(row => {
    const li = document.createElement("li");
    li.textContent = stitchList(row, keys);
    return li;
  }));
}
gray.onchange = marked.onchange = update;
for (const button of choices) button.onclick = () => {
  design = button.id;
  update();
};
update();
