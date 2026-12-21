"use strict";

// Use the same precision for both widths. Only round for the caption.
// Two adjacent viewport sizes can fall on opposite sides of a fraction.
function widthReading(available, required) {
  const difference = Math.abs(available - required);
  const decimals = difference < 2 ? 2 : 0;
  const pixels = (n) => Number(n.toFixed(decimals));
  const margin =
    difference < 0.01 ? "less than 0.01 px" : pixels(difference) + " px";
  const result =
    available === required
      ? "An exact fit."
      : available < required
        ? "One row is short by " + margin + "."
        : "One row has " + margin + " to spare.";
  return { pixels, result };
}

// The pass has one set of facts, one button and one note at every width.
function makeTicket(card, onLayout = () => {}) {
  const find = (selector) => card.querySelector(selector);
  const row = find(".bar");
  const button = find(".make");
  const meeting = find(".meeting");
  const slip = find(".slip");
  const wide = (element) => element.getBoundingClientRect().width;
  let show;
  let design;
  let open = false;
  let lastNote = "";

  function measure() {
    // Measure both children on one line, even if we stacked last time.
    row.classList.remove("stack");
    const available = wide(row);
    const gap = parseFloat(getComputedStyle(row).columnGap);
    const clock = wide(find(".deadline"));
    const action = wide(button);
    const layout = arrange(available, clock, gap, action, design.fit);
    row.classList.toggle("stack", layout.stack);
    const pan = !layout.stack && layout.missing > 0;
    slip.classList.toggle("pan", pan);
    if (pan) {
      slip.tabIndex = 0;
      slip.setAttribute("role", "group");
      slip.setAttribute(
        "aria-label",
        "One row is too long. Scroll across to reach the button.",
      );
    } else {
      slip.removeAttribute("tabindex");
      slip.removeAttribute("role");
      slip.removeAttribute("aria-label");
    }
    if (pan && document.activeElement === button) {
      slip.scrollLeft = Math.max(0, button.offsetLeft - 5);
    }
    onLayout({
      ...layout,
      clock,
      gap,
      action,
      available,
      pan,
      label: find(".make span").textContent,
    });
  }

  function note() {
    const line = open
      ? `Meet me at ${show.code} · ${show.gate} before ${show.time}. The entrance moved from ${show.old}.`
      : "";
    if (open !== (button.getAttribute("aria-expanded") === "true"))
      button.setAttribute("aria-expanded", String(open));
    if (line !== lastNote) {
      meeting.textContent = "";
      if (line) {
        const receipt = document.createElement("b");
        receipt.textContent = "Note ready · nothing sent";
        meeting.append(receipt, document.createTextNode(line));
      }
      lastNote = line;
    }
    let action = "Continue";
    if (design.verb) action = show.action;
    if (open) action = "Hide note";
    if (find(".make span").textContent !== action)
      find(".make span").textContent = action;
  }
  button.addEventListener("click", () => {
    open = !open;
    note();
    measure();
  });

  function update(facts, treatment, scale = 1) {
    show = facts;
    design = treatment;
    card.classList.toggle("current", design.current);
    card.classList.toggle("frame", design.frame);
    card.style.setProperty("--text", scale);
    find(".number").textContent = show.code;
    find(".gate").textContent = show.gate;
    find(".former").textContent = show.old;
    find(".clock").textContent = show.time;
    find(".serial").textContent = show.serial;
    const art = find(".scene");
    if (art.getAttribute("src") !== show.file) art.src = show.file;
    art.alt = show.image;
    note();
    measure();
  }
  const observe = new ResizeObserver(() => {
    if (show) measure();
  });
  observe.observe(row);
  document.fonts.ready.then(() => {
    if (show) measure();
  });
  return update;
}
