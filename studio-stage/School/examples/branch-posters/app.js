const newHour = 9;
const $ = (selector) => document.querySelector(selector);
const original = { balloon: false, time: 7 };
const later = { ...original, time: newHour };
let compare = false;
let choice = null;

function draw(id, poster) {
  const node = $("#" + id);
  node.hidden = !poster;
  if (!poster) return;
  // Rebuild only the print whose input changed. Keep labels and rails still.
  const caption = poster.time + " PM";
  const key = caption + "/" + poster.balloon;
  if (node.dataset.key === key) return;
  node.dataset.key = key;
  node.querySelector("div").innerHTML = updraftPrint(
    id,
    poster.balloon,
    poster.time,
  );
  node.querySelector("span").textContent = caption;
}

function show() {
  const art = { balloon: true, time: Number($("#art").value) };
  const both = compare
    ? {
        balloon: mergeSetting(original.balloon, art.balloon, later.balloon),
        time: mergeSetting(original.time, art.time, later.time),
      }
    : later;
  const waiting = both.time === null && choice === null;
  $("#last").setAttribute("aria-pressed", String(!compare));
  $("[data-fix]").setAttribute("aria-pressed", String(compare));
  $("[data-scene]").classList.toggle("compare", compare);
  $("#conflict").hidden = !waiting;
  $("#pick-art").textContent = "B · " + art.time + " PM";
  $("#pick-time").textContent = "C · " + later.time + " PM";
  $("#again").hidden = choice === null;
  draw("A", original);
  draw("B", art);
  draw("C", later);
  draw(
    "D",
    waiting ? null : { balloon: both.balloon, time: both.time ?? choice },
  );
  $("#readout").textContent = !compare
    ? "Only C reached the printer. B’s balloon is missing."
    : waiting
      ? "B and C changed 7 PM to different hours. Choose one for the print."
      : choice !== null
        ? "Your print keeps the balloon and " + choice + " PM."
        : art.time === later.time
          ? "Both picked " + art.time + " PM. Keep the balloon, too."
          : "B added the balloon. Only C changed the hour. Now set Art to 8 PM.";
}
function reset(repair) {
  compare = repair;
  choice = null;
  show();
}
$("#last").onclick = () => reset(false);
$("[data-fix]").onclick = () => reset(true);
$("#art").onchange = () => reset(compare);
for (const side of ["art", "time"]) {
  $("#pick-" + side).onclick = () => {
    choice = side === "art" ? Number($("#art").value) : later.time;
    show();
    $("#again").focus({ preventScroll: true });
  };
}
$("#again").onclick = () => {
  reset(true);
  $("#pick-art").focus({ preventScroll: true });
};
show();
