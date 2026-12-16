const { shows: pairs, summarize: read, run: play } = globalThis.Marquee;
const get = selector => document.querySelector(selector);
const names = ["Matinee", "Midnight"];
let round = 0;
let mode = "totals";
const calls = new Map();

function choose(reading, actor) {
  calls.set(reading, actor);
  const pair = pairs[round];
  const choices = pair.map(flashes => calls.get(read(flashes, mode)));
  document.querySelectorAll("[data-actor]").forEach(button => {
    const active = button.dataset.actor === choices[button.dataset.show];
    button.setAttribute("aria-pressed", active);
  });
  get("#run").disabled = choices.includes(undefined);
  get("#notice").textContent = choices.map((call, i) => `${names[i]} — ${call || "choose an actor"}.`).join(" ");
}

function setup(nextMode) {
  mode = nextMode;
  calls.clear();
  document.querySelectorAll("[data-mode]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.mode === mode);
  });
  const readings = pairs[round].map(flashes => read(flashes, mode));
  const together = readings[0] === readings[1];
  const hint = together
    ? "The box sees the same thing twice. One choice sets both shows."
    : "The box sees two different readings. Pick an actor for each show.";
  get("#hint").textContent = hint;
  get("#notice").textContent = readings.map((reading, i) => `${names[i]} — ${reading}.`).join(" ") + " " + hint;
  get("#cards").innerHTML = readings.map((reading, i) => `
    <section>
      <h3 id="show${i}">${names[i]}</h3>
      <p>${reading}</p>
      <div role="group" aria-labelledby="show${i}">
        <button data-show="${i}" data-actor="Fox" aria-pressed="false"><i class="star"></i>Fox</button>
        <button data-show="${i}" data-actor="Owl" aria-pressed="false"><i class="moon"></i>Owl</button>
      </div>
    </section>`).join("");
  document.querySelectorAll("[data-actor]").forEach(button => {
    button.onclick = () => choose(readings[button.dataset.show], button.dataset.actor);
  });
  get("#controls").hidden = get("#actions").hidden = false;
  get("#result").hidden = true;
  get("#run").disabled = true;
}

function explain({ hits, results }) {
  if (results[0].needed === results[1].needed) {
    return `Both shows end with the same shape. Calling ${results[0].needed} twice works from totals alone, so you can save the ticket.`;
  }
  if (mode === "last") {
    const outcome = hits === 2 ? "Both actors enter on cue." : "Check the last flash for each show.";
    return `${outcome} A last star calls Fox. A last moon calls Owl. Keeping that one flash lets the box tell the shows apart.`;
  }
  const detail = mode === "first" ? "Even the first flash matches." : "The totals hide the order.";
  return `${detail} The same reading always calls the same actor, so ${results[0].called} went on twice. The shows end differently. Try keeping the last flash.`;
}

function finish() {
  const pair = pairs[round];
  const trial = play(pair, mode, calls);
  const { hits, cost, tickets, results } = trial;
  get("#cards").innerHTML = results.map(({ reading, needed, called, right }, i) => `
    <section>
      <h2 class="show-name">${names[i]}</h2>
      <p>${reading}</p>
      <div class="sequence">${pair[i].map(lamp => `<span><i class="${lamp}"></i>${lamp}</span>`).join(" → ")}</div>
      <p class="${right ? "right" : "miss"}">${right ? "✓" : "✕"} Called ${called} · Needed ${needed}</p>
    </section>`).join("");
  const score = `${hits} of 2 right · ${hits * 2} earned − ${cost} spent = ${tickets} ticket${Math.abs(tickets) === 1 ? "" : "s"}`;
  get("#verdict").textContent = score;
  get("#reason").textContent = explain(trial);
  get("#controls").hidden = get("#actions").hidden = true;
  get("#result").hidden = false;
  get("details").hidden = false;
  const entry = document.createElement("li");
  entry.textContent = results.map(({ reading, called }, i) => `${names[i]} (${reading}) → ${called}`).join(". ") + ". " + score;
  get("ol").append(entry);
  get("#notice").textContent = get("#reason").textContent;
  get("#verdict").focus();
}

document.querySelectorAll("[data-mode]").forEach(button => {
  button.onclick = () => {
    if (button.dataset.mode !== mode) setup(button.dataset.mode);
  };
});
get("#run").onclick = finish;
get("#retry").onclick = () => {
  setup(mode);
  get("#prompt").focus();
};
get("#encore").onclick = () => {
  round = 1 - round;
  get("#encore").textContent = round ? "Back to opening night →" : "Play the encore →";
  setup("totals");
  get("#prompt").focus();
};
setup("totals");
