const find = (id) => document.getElementById(id);
const menu = [find("even"), find("direct")];
const ridge = find("ridge");
const quiz = find("quiz");
const point = find("point");
const glance = find("try");
const walk = 24;
const setup = 10;
// Invented times for a photo club. A new glance needs a new departure.
const evenings = [20 * 60 + 16, 20 * 60 + 38, 19 * 60 + 55, 20 * 60 + 7];
let day = 0;
let timer;
let first = true;

function clock(minutes) {
  const hours = Math.floor(minutes / 60);
  return (
    (hours % 12 || 12) +
    ":" +
    String(minutes % 60).padStart(2, "0") +
    (hours < 12 ? " am" : " pm")
  );
}

function question() {
  return ridge.checked
    ? "When should you set up the camera?"
    : "When should you leave home?";
}

function draw() {
  const order = shotOrder(evenings[day], walk, setup, ridge.checked);
  find("task").querySelector("b").textContent = question();
  menu.forEach((button) =>
    button.setAttribute(
      "aria-pressed",
      String((button.id === "direct") === first),
    ),
  );
  find("plan").className = first ? "priority" : "equal";
  // The list starts at moonrise and works backward to the walk.
  const times = first ? order : [...order].sort((a, b) => b.time - a.time);
  find("clocks").replaceChildren(
    ...times.map(({ label, time }) => {
      const group = document.createElement("div");
      const name = document.createElement("dt");
      name.textContent = label;
      const value = document.createElement("dd");
      value.textContent = clock(time);
      group.append(name, value);
      return group;
    }),
  );
  find("timing").textContent =
    walk + " min walk   +   " + setup + " min to set up";
  return order;
}

function show(message) {
  clearTimeout(timer);
  timer = undefined;
  quiz.hidden = true;
  document.querySelector("article").removeAttribute("inert");
  glance.textContent = "Try a 2-second glance";
  point.textContent = message;
}

menu.forEach((button) => {
  button.onclick = () => {
    first = button.id === "direct";
    show(
      first
        ? "The next action gets the most space. All three times are still here."
        : "The moonrise time comes first. Is that the one you need right now?",
    );
    draw();
  };
});

ridge.onchange = () => {
  show(
    ridge.checked
      ? "You’re already there. Look for the setup time."
      : "Allow time for the walk and the setup. Look for the departure time.",
  );
  draw();
};

function reveal() {
  show("Take your time. " + question());
  glance.focus({ preventScroll: true });
}

find("reveal").onclick = reveal;
glance.onclick = () => {
  if (timer !== undefined || !quiz.hidden) {
    reveal();
    return;
  }
  day = (day + 1) % evenings.length;
  const order = draw();
  point.textContent = "Another evening. " + question();
  glance.textContent = "Keep it open";
  find("plan").scrollIntoView({ block: "nearest" });
  timer = setTimeout(() => {
    timer = undefined;
    find("question").textContent = question();
    find("answers").replaceChildren(
      ...[...order]
        .sort((a, b) => a.time - b.time)
        .map((item) => {
          const button = document.createElement("button");
          button.textContent = clock(item.time);
          button.onclick = () => {
            const lead = order[0];
            const answer =
              item === lead
                ? "Correct. "
                : "You chose " + item.label.toLowerCase() + ". ";
            show(
              answer +
                lead.label +
                " " +
                clock(lead.time) +
                ". Compare the layouts on this same evening.",
            );
            glance.focus({ preventScroll: true });
          };
          return button;
        }),
    );
    quiz.hidden = false;
    document.querySelector("article").setAttribute("inert", "");
    glance.textContent = "Show the plan";
    point.textContent = "Choose a time or open the plan again.";
    if (document.activeElement === glance) find("question").focus();
  }, 2000);
};
draw();
