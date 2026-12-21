"use strict";

const tray = document.querySelector("#tray");
const refill = document.querySelector("#refill");
const compare = document.querySelector("#compare");
const buttons = [...tray.querySelectorAll("button")];
const names = buttons.map(button => button.textContent);
const pieces = new Map(buttons.map((button, i) => [names[i], button]));
const result = document.querySelector("#result");
const total = document.querySelector("#total");
let available = names;
let last = null;
let repaired = false;

function policy() {
  const rule = repaired ? "a neighbor" : "the tray";
  document.querySelector("#mode").textContent = "Picking a piece sends focus to " + rule + ".";
  const action = repaired ? "Undo the repair" : "Use the repair";
  const replay = repaired ? "Replay without repair" : "Replay with repair";
  compare.textContent = last && available.length ? replay : action;
}

function applyChoice() {
  const { remaining, target } = pack(last.before, last.picked, repaired);
  const node = pieces.get(target) || (target === "tray" ? tray : refill);
  available = remaining;
  pieces.get(last.picked).remove();
  policy();

  total.textContent = names.length - remaining.length + " of " + names.length + " packed";
  let effect = "Focus went to " + target + ". Enter can pack it now.";
  if (target === "tray") effect = "Focus went to the tray. Press Tab to reach " + remaining[0] + ".";
  if (target === "refill") effect = "The tray is empty. Enter can refill it.";
  result.textContent = last.picked + " packed. " + effect;
  node.focus();
}

function choose(name) {
  last = { before: available, picked: name };
  applyChoice();
}

function compareFocus() {
  repaired = !repaired;
  if (last && available.length) applyChoice();
  else policy();
}

function startOver() {
  last = null;
  available = names;
  tray.replaceChildren(...buttons);
  total.textContent = "0 of " + names.length + " packed";
  result.textContent = "Full tray. Use Tab to move the ring and Enter to pack a chocolate.";
  policy();
  buttons[0].focus();
}

for (const [name, button] of pieces) {
  button.setAttribute("aria-label", "Pack " + name);
  button.prepend(bonbon(button.id));
  button.onclick = () => choose(name);
}
compare.onclick = compareFocus;
refill.onclick = startOver;
