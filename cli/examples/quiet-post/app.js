"use strict";

const reduce = document.querySelector("#reduce");
const receipt = document.querySelector("#receipt");
const device = matchMedia("(prefers-reduced-motion: reduce)");
const envelope = document.querySelector("#letter");
const boxes = document.querySelectorAll(".box");
let mail = startingMail();
let userPrefersStill = reduce.checked;
let flight = null;

function view() {
  return presentation(mail, userPrefersStill, device.matches, receipt.checked);
}

function stopFlight() {
  flight?.cancel();
  flight = null;
}

function flyTo(name) {
  const origin = envelope.getBoundingClientRect();
  const box = document.getElementById(name).getBoundingClientRect();
  const x = box.x + box.width * .5 - origin.x - origin.width * .5;
  const y = box.y + box.height * .39 - origin.y - origin.height * .5;
  flight = envelope.animate([
    { transform: "translate(0,0) rotate(-8deg)" },
    { transform: "translate(" + x * .65 + "px," + y * 1.24 + "px) rotate(6deg)", offset: .67 },
    { transform: "translate(" + x + "px," + y + "px) scale(1,.08)", opacity: .95 }
  ], { duration: 850, easing: "ease-in-out" });
}

function render() {
  const { flag, receipt: text, animate } = view();
  if (!animate) stopFlight();
  for (const box of boxes) {
    const count = mail.boxes[box.id];
    box.querySelector(".number").textContent = count;
    box.querySelector(".flag").hidden = flag !== box.id;
    box.setAttribute("role", "img");
    const latest = flag === box.id ? " Most recent delivery." : "";
    box.setAttribute("aria-label", box.id + " has " + count + " letters." + latest);
  }
  document.querySelector("#posted").textContent =
    mail.posted + (mail.posted === 1 ? " letter posted" : " letters posted");
  const prompt = mail.posted ? "The totals changed. Can you tell which box got the last letter?" :
    "Each box shows its starting count. Post two letters to compare the totals.";
  document.querySelector("#result").textContent = text || prompt;
  document.querySelector(".note").classList.toggle("printed", Boolean(text));
}

function preference() {
  reduce.checked = device.matches || userPrefersStill;
  reduce.disabled = device.matches;
  const help = document.querySelector("#preference");
  if (device.matches) help.textContent = "Your device requests reduced motion. Flights stay off.";
  else help.textContent = reduce.checked ? "The letter arrives instantly." : "The letter flies to its box.";
  render();
}

function post() {
  stopFlight();
  mail = postLetter(mail);
  render();
  if (view().animate) flyTo(mail.last);
}

document.querySelector("#post").onclick = post;
document.querySelector("#reset").onclick = () => {
  stopFlight();
  mail = startingMail();
  render();
};
reduce.onchange = () => {
  userPrefersStill = reduce.checked;
  preference();
};
receipt.onchange = render;
device.addEventListener("change", preference);
new ResizeObserver(stopFlight).observe(document.querySelector("[data-scene]"));
preference();
