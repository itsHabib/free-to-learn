(() => {
  // <stdin>
  var SVG_NS = "http://www.w3.org/2000/svg", $ = (id) => document.getElementById(id);
  function el(tag, attrs = {}, text = "") {
    let node = document.createElementNS(SVG_NS, tag);
    for (let [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return text && (node.textContent = text), node;
  }
  function draw(svg, label2, nodes) {
    svg.replaceChildren(...nodes), svg.setAttribute("aria-label", label2);
  }
  var fmt = (n) => n.toLocaleString("en-US"), signed = (n, digits = 2) => (n < 0 ? "−" : n > 0 ? "+" : "") + Math.abs(n).toFixed(digits);
  function rung1(preview = !1) {
    let n = Number($("r1-length").value), notes = $("r1-notes").checked, cell = Math.min(440 / n, 280 / n), nodes = [];
    for (let row = 0; row < n; row++)
      for (let col = 0; col <= row; col++) {
        let full = !notes || col === row;
        nodes.push(el("rect", {
          x: 20 + col * cell,
          y: 10 + row * cell,
          width: cell * 0.86,
          height: cell * 0.86,
          rx: 1.5,
          class: full ? "cell-full" : "cell-glance"
        }));
      }
    let fullReads = notes ? n : n * (n + 1) / 2;
    nodes.push(el("text", { x: 470, y: 44, class: "svg-big", "text-anchor": "end" }, fmt(fullReads))), nodes.push(el("text", { x: 470, y: 74, class: "svg-label", "text-anchor": "end" }, "full reads"));
    let what = notes ? "Only the new word is read in full; earlier words are quick glances at notes." : "Every row re-reads all earlier words in full.";
    if (draw($("r1-svg"), `${n} words. ${fmt(fullReads)} full reads. ${what}`, nodes), preview) return;
    let total = n * (n + 1) / 2;
    $("r1-out").textContent = `Without notes the rows add up to 1 + 2 + … + ${n} = ${fmt(total)} full reads. With notes only the newest square in each row needs a full read, giving ${n} in all. The grid shows ${notes ? "notes on" : "notes off"}.`;
  }
  function rung2(preview = !1) {
    let trimmed = $("r2-trim").checked, shelf = trimmed ? 2 : 4, admitted = trimmed ? 4 : 3, nodes = [];
    for (let chat = 0; chat < 4; chat++) {
      let y = 20 + chat * 49, name = "Chat " + "ABCD"[chat];
      if (nodes.push(el("text", { x: 12, y: y + 24, class: "svg-label" }, name)), chat === admitted) {
        nodes.push(el("text", { x: 134, y: y + 24, class: "status-bad" }, "Waiting · no shelf"));
        continue;
      }
      for (let slot = 0; slot < shelf; slot++)
        nodes.push(el("rect", {
          x: 134 + slot * 72,
          y,
          width: 66,
          height: 32,
          rx: 4,
          class: slot === 0 ? "shelf-used" : "shelf-empty"
        }));
    }
    let reserved = admitted * shelf;
    nodes.push(el("text", { x: 12, y: 249, class: "svg-label" }, `${reserved} of 12 spaces reserved`));
    let story = trimmed ? "All four chats fit. Four two-space shelves reserve eight spaces and leave four free. Each shelf still has a fixed limit. In the pages experiment, a chat can grow as it writes." : "Chat D must wait. Three four-space shelves claim all 12 spaces, even though only three hold notes. Turn on “Trim each shelf” to try a smaller reservation.";
    draw($("r2-svg"), story, nodes), preview || ($("r2-out").textContent = story);
  }
  function rung3(preview = !1) {
    let cents = Number($("r3-weight").value), weight = cents / 100, slot = Math.round(cents / 10) + 8, shift = $("r3-shift").checked, steps = shift ? slot - 8 : slot, back = signed(steps / 10, 1), x = (slotNumber) => 40 + slotNumber * 26.5, nodes = [
      el("text", { x: 14, y: 30, class: "svg-label" }, `Stored slot ${slot} of 0–15`),
      el("line", { x1: x(0), y1: 115, x2: x(15), y2: 115, class: "axis" })
    ];
    for (let tick = 0; tick < 16; tick++)
      nodes.push(el("line", { x1: x(tick), y1: 107, x2: x(tick), y2: 123, class: "axis" }));
    for (let tick of [0, 8, 15])
      nodes.push(el("text", { x: x(tick), y: 202, class: "svg-small", "text-anchor": "middle" }, signed((tick - 8) / 10, 1)));
    nodes.push(el("text", { x: 240, y: 232, class: "svg-small", "text-anchor": "middle" }, "Weight in tenths"));
    let labelX = (position) => Math.max(92, Math.min(385, position)), inputX = x(cents / 10 + 8);
    if (nodes.push(el("text", { x: labelX(inputX), y: 79, class: "svg-label", "text-anchor": "middle" }, `Input ${signed(weight)}`)), nodes.push(el("path", { d: `M${inputX} 105 l-8 -17 h16 z`, class: "mark-in" })), preview) {
      draw($("r3-svg"), `Input ${signed(weight)} is stored in slot ${slot}. Slot 8 means 0.0. Run to see what the reader gets back.`, nodes);
      return;
    }
    if (steps <= 7) {
      let readX = x(steps + 8);
      nodes.push(el("path", { d: `M${readX} 125 l-8 17 h16 z`, class: shift ? "mark-ok" : "mark-bad" })), nodes.push(el("text", { x: labelX(readX), y: 168, class: "svg-label", "text-anchor": "middle" }, `Read ${back}`));
    } else
      nodes.push(el("text", { x: 240, y: 168, class: "status-bad", "text-anchor": "middle" }, `Read ${back} · beyond this ruler`));
    let story = `${shift ? `Subtract 8 from slot ${slot} to get ${steps}.` : `With the center-shift rule off, use slot ${slot} directly.`} At 0.1 per step, the reader gets ${back}.`;
    draw($("r3-svg"), `Input ${signed(weight)}. ${story}`, nodes), $("r3-out").textContent = story;
  }
  function rung4(preview = !1) {
    let users = Number($("r4-users").value), reply = preview ? 0 : Number($("r4-reply").value), copy = $("r4-copy").checked && reply > 0, overwritten = !copy && reply > 0, extraPages = Math.ceil(Math.max(0, reply - 2) / 4), ownPages = Number(copy) + extraPages, privatePages = users * ownPages, total = 2 + privatePages, withoutSharing = users * Math.ceil((6 + reply) / 4), nodes = [];
    for (let page = 1; page <= 2; page++) {
      let x = 12 + (page - 1) * 130;
      nodes.push(el("rect", { x, y: 15, width: 120, height: 42, rx: 4, class: overwritten && page === 2 ? "page-bad" : "page-shared" })), nodes.push(el("text", { x: x + 60, y: 42, class: "page-text", "text-anchor": "middle" }, `shared ${page}`));
    }
    nodes.push(el("text", { x: 12, y: 89, class: overwritten ? "status-bad" : "svg-label" }, overwritten ? "Page 2 overwritten" : "Locked · read-only"));
    let shown = Math.min(users, 3);
    for (let user = 0; user < shown; user++) {
      let y = 107 + user * 45;
      nodes.push(el("text", { x: 12, y: y + 25, class: "svg-small" }, `Chat ${user + 1}`)), copy && (nodes.push(el("rect", { x: 111, y, width: 168, height: 35, rx: 4, class: "page-own" })), nodes.push(el("text", { x: 195, y: y + 24, class: "page-text", "text-anchor": "middle" }, "private copy"))), extraPages ? nodes.push(el("text", { x: copy ? 291 : 111, y: y + 25, class: "svg-small" }, `+ ${extraPages} new ${extraPages === 1 ? "page" : "pages"}`)) : copy || nodes.push(el("text", { x: 111, y: y + 25, class: "svg-small" }, overwritten ? "Writes on page 2" : "Reads shared rules"));
    }
    users > shown && nodes.push(el("text", { x: 12, y: 275, class: "svg-small" }, `+ ${users - shown} more chats`));
    let story = "Every chat reads the same six starting words from two locked pages.";
    if (copy) {
      let comparison = total < withoutSharing ? "down from" : total > withoutSharing ? "up from" : "the same as";
      story = `Each chat writes in a private copy of page 2 and borrows more pages as needed. 2 shared rules pages + ${privatePages} private chat ${privatePages === 1 ? "page" : "pages"} = ${total} pages in use (${comparison} ${withoutSharing} without sharing).`;
    }
    overwritten && (story = users > 1 ? `A reply changes shared page 2 for all ${users} chats. Turn on copying to keep their replies private.` : "The lone chat wrote on shared page 2. A later chat would see its reply there."), draw($("r4-svg"), story, nodes), preview || ($("r4-out").textContent = story);
  }
  function checkDraft(draft, verified) {
    let miss = draft.findIndex((word, i) => word !== verified[i]), kept = miss < 0 ? draft.length : miss, output = [...draft.slice(0, kept), verified[kept]];
    return { kept, output };
  }
  function rung5(preview = !1) {
    let draft = ["time", $("r5-early").checked ? "on" : "in", "a", "quiet"], verified = ["time", "in", "a", "busy", "town"], { kept, output } = checkDraft(draft, verified), nodes = [
      el("text", { x: 12, y: 32, class: "svg-label" }, "Already written · Once upon a"),
      el("text", { x: 12, y: 80, class: "svg-small" }, "Tiny sprinter’s four guesses"),
      el("text", { x: 12, y: 184, class: "svg-small" }, "Big chatbot · one sweep")
    ];
    for (let i = 0; i < draft.length; i++) {
      let x = 12 + i * 114;
      if (nodes.push(el("rect", { x, y: 92, width: 105, height: 42, rx: 4, class: "slot" })), nodes.push(el("text", { x: x + 52, y: 120, class: "svg-label", "text-anchor": "middle" }, draft[i])), preview) continue;
      let label2 = i < kept ? "keep" : i === kept ? "correct" : "skip", color = i === kept ? "page-own" : "page-shared";
      i < output.length && (nodes.push(el("rect", { x, y: 193, width: 105, height: 42, rx: 4, class: color })), nodes.push(el("text", { x: x + 52, y: 221, class: "svg-label", "text-anchor": "middle" }, output[i]))), nodes.push(el("text", { x: x + 52, y: 259, class: "svg-small", "text-anchor": "middle" }, label2));
    }
    let story = `“Once upon a ${output.join(" ")}” is now written. The big chatbot kept ${kept === 1 ? "one guess" : "three guesses"} and supplied “${verified[kept]}” in the same sweep. ${kept === 1 ? "The last two guesses depend on “on,” so they are discarded." : "It would have taken four slow passes to write those four words one at a time."}`;
    if (preview) {
      draw($("r5-svg"), `Draft: ${draft.join(" ")}. Run the sweep to see which words the big chatbot keeps.`, nodes);
      return;
    }
    draw($("r5-svg"), `Draft: ${draft.join(" ")}. ${story}`, nodes), $("r5-out").textContent = story;
  }
  var RUNGS = [rung1, rung2, rung3, rung4, rung5], WHY = [
    "Without notes, a chat twice as long has twice as many words to write, and each one re-reads twice as much: about four times the full reading. With notes the full reading only doubles; the cheap glances at notes still grow.",
    "Four chats with two spaces each need eight of the 12 spaces. Every chat keeps its own note.",
    "Without the center-shift rule, slot 7 reads as seven steps up (+0.7). Subtracting 8 gives one step down (−0.1).",
    "A writer first makes a private copy of shared page 2. Everyone else can keep reading the same starting rules.",
    "The first three guesses match. At the first miss the big chatbot supplies “busy” and the sweep ends."
  ];
  function predictionFor(panel, index) {
    let box = panel.querySelector(".predict"), verdict = box.querySelector(".verdict"), controls = panel.querySelectorAll(".poke input, .poke button"), chosen = null;
    return box.querySelectorAll(".choices button").forEach((button) => {
      button.setAttribute("aria-pressed", "false"), button.addEventListener("click", () => {
        chosen = button, box.querySelectorAll(".choices button").forEach((b) => b.setAttribute("aria-pressed", String(b === button))), verdict.textContent = `Prediction saved: “${button.textContent}”. Now press Run.`, controls.forEach((c) => {
          c.disabled = !1;
        });
      });
    }), () => {
      if (!chosen) return;
      let right = chosen.dataset.choice === box.dataset.answer;
      verdict.textContent = `${right ? "Your prediction held." : "Not this time."} ${WHY[index]}`, verdict.classList.toggle("right", right), verdict.classList.toggle("wrong", !right);
    };
  }
  function label(input) {
    let value = Number(input.value);
    return input.id === "r3-weight" ? signed(value / 100) : fmt(value);
  }
  function wireRung(index) {
    let panel = $(`rung-${index + 1}`), reveal = predictionFor(panel, index), run = $(`r${index + 1}-run`), ran = !1;
    run.addEventListener("click", () => {
      ran = !0, RUNGS[index](), reveal();
    }), panel.querySelectorAll(".poke input").forEach((input) => {
      let out = $(`${input.id}-out`);
      input.addEventListener("input", () => {
        out && (out.textContent = label(input)), input.id === "r3-shift" && $("r3-line").classList.toggle("off", !input.checked), ran ? RUNGS[index]() : input.id === "r3-weight" && rung3(!0);
      });
    });
  }
  function selectTab(tab, focus) {
    let tabs = [...document.querySelectorAll('.rung-tabs [role="tab"]')];
    for (let other of tabs) {
      let selected = other === tab;
      other.setAttribute("aria-selected", String(selected)), other.tabIndex = selected ? 0 : -1, $(other.getAttribute("aria-controls")).hidden = !selected;
    }
    focus && tab.focus();
  }
  function wireTabs() {
    let tabs = [...document.querySelectorAll('.rung-tabs [role="tab"]')];
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => selectTab(tab, !1)), tab.addEventListener("keydown", (event) => {
        let step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        step && (event.preventDefault(), selectTab(tabs[(i + step + tabs.length) % tabs.length], !0));
      });
    });
  }
  typeof document < "u" && $("studio") && (wireTabs(), RUNGS.forEach((_, i) => wireRung(i)), RUNGS.forEach((drawSetup) => drawSetup(!0)));
})();
