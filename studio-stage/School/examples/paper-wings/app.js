"use strict";

const article = document.querySelector("article");
const heading = article.querySelector("h2");
const copy = article.querySelector(".body");
const slider = document.querySelector("#share");
const toggle = document.querySelector("[data-fix]");
const sample = document.querySelector("#sample");
const ruler = document.querySelector("#ruler");
const width = element => element.getBoundingClientRect().width;
let fitted = false;

function phraseWidth() {
  const spans = [...heading.children];
  const widths = spans.map(span => {
    sample.textContent = span.textContent;
    return width(sample);
  });
  return Math.max(...widths) / parseFloat(getComputedStyle(sample).fontSize);
}

function render() {
  const share = slider.value + "%";
  document.querySelector("#ratio").textContent = share;
  slider.setAttribute("aria-valuetext", share + " of the sheet");
  article.style.setProperty("--share", share);
  const column = width(heading);
  const zero = width(ruler);
  const em = phraseWidth();
  const { size, measure } = fitType(width(article.querySelector(".hero")), column, em, zero, fitted);
  heading.style.fontSize = size + "px";
  copy.style.maxWidth = measure + "px";

  const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);
  const lines = Math.round(heading.getBoundingClientRect().height / lineHeight);
  const length = Math.round(width(copy) / zero);
  document.querySelector("#finding").textContent =
    lines + " title lines at " + size + " px. The text column spans " + length + " ch.";
  const why = fitted
    ? "We size the title to its column and cap the width of the instructions."
    : "The title size and the instructions both follow the whole sheet.";
  document.querySelector("#reason").textContent =
    "“fold a plane” needs " + Math.ceil(size * em) + " px in this type. The title has " +
    Math.floor(column) + " px. " + why;
  toggle.textContent = fitted ? "Use sheet size" : "Fit the type";
}

slider.addEventListener("input", render);
toggle.addEventListener("click", () => {
  fitted = !fitted;
  render();
});
new ResizeObserver(render).observe(article);
render();
