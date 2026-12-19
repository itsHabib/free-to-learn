"use strict";

const words = {
  en: {
    category: "Flower seeds", packets: "Packets", less: "One fewer packet", more: "One more packet",
    add: "Add to list", saved: "My list", clear: "Clear list",
    alt: "Luna seed packet with white flowers and a pink moth.",
  },
  de: {
    category: "Blumensamen", packets: "Tüten", less: "Eine Tüte weniger", more: "Eine Tüte mehr",
    add: "Zur Liste hinzufügen", saved: "Meine Liste", clear: "Liste leeren",
    alt: "Luna Samentüte mit weißen Blüten und einem rosa Nachtfalter.",
  },
};
const shop = document.querySelector("article");
const row = shop.querySelector(".row");
const amount = shop.querySelector(".count");
const add = shop.querySelector("#add");
const clear = shop.querySelector("#clear");
const less = shop.querySelector("#less");
const more = shop.querySelector("#more");
const zoom = document.querySelector("#size");
const toggle = document.querySelector("[data-fix]");
const width = element => element.getBoundingClientRect().width;
let allowStack = false;
let quantity = 1;
let saved = 0;

function measure() {
  row.classList.remove("stack");
  const available = width(row);
  const gap = parseFloat(getComputedStyle(row).columnGap);
  const layout = arrange(available, width(amount), gap, width(add), allowStack);
  row.classList.toggle("stack", layout.stack);

  document.querySelector("[role=status]").textContent =
    "One row needs " + Math.ceil(layout.required) + " px. This space has " + Math.floor(available) + " px.";
  let result = "Both controls fit side by side at this size.";
  if (layout.stack) result = "The button moves below the count. The label can wrap and the text keeps its size.";
  else if (layout.missing) result = "Forcing one row pushes the button past the edge. Choose Allow stacking to give the button its own line.";
  document.querySelector("#reason").textContent = result;
}

function render() {
  const language = document.querySelector("[name=language]:checked").value;
  const text = words[language];
  shop.lang = language;
  shop.style.fontSize = Number(zoom.value) / 100 + "rem";
  shop.querySelector("img").alt = text.alt;
  shop.querySelector("#category").textContent = text.category;
  shop.querySelector("#packets").textContent = text.packets;
  shop.querySelector("#total").textContent = quantity;
  shop.querySelector("#saved").textContent = text.saved + " · " + saved;
  less.disabled = quantity === 1;
  less.setAttribute("aria-label", text.less);
  more.setAttribute("aria-label", text.more);
  add.textContent = text.add;
  clear.hidden = !saved;
  clear.textContent = text.clear;
  toggle.textContent = allowStack ? "Force one row" : "Allow stacking";
  document.querySelector("#scale").textContent = zoom.value + "%";
  zoom.setAttribute("aria-valuetext", zoom.value + " percent");
  measure();
}

less.addEventListener("click", () => { quantity -= 1; render(); });
more.addEventListener("click", () => { quantity += 1; render(); });
add.addEventListener("click", () => { saved += quantity; render(); });
clear.addEventListener("click", () => { saved = 0; render(); add.focus(); });
toggle.addEventListener("click", () => { allowStack = !allowStack; render(); });
for (const input of document.querySelectorAll("input")) input.addEventListener("input", render);
new ResizeObserver(measure).observe(row);
render();
