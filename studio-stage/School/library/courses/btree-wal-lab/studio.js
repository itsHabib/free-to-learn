(() => {
  // studio-engine.js
  function splitCrash({ journal, cutAfter }) {
    let all = [10, 20, 30, 40, 50, 60, 70, 80];
    if (journal || cutAfter >= 3) return { reachable: all, lost: [], finished: !0 };
    let left = cutAfter >= 2 ? all.slice(0, 4) : all, lost = all.filter((k) => !left.includes(k));
    return { reachable: left, lost, finished: !1 };
  }
  function tornWrite({ receiptFirst }) {
    let page = { before: "balance 100", torn: "balance 1##", after: "balance 150" };
    return receiptFirst ? { onDisk: page.torn, recovered: page.after, repaired: !0 } : { onDisk: page.torn, recovered: page.torn, repaired: !1 };
  }
  function compactPage({ updateSlots }) {
    let kept = [
      { key: "A", offset: 0 },
      { key: "B", offset: 1 },
      { key: "C", offset: 2 },
      { key: "D", offset: 3 }
    ].filter((r) => r.key !== "B"), packed = kept.map((r, i) => ({ key: r.key, offset: i })), slots = updateSlots ? packed : kept, read = (key) => {
      let slot = slots.find((s) => s.key === key);
      return packed[slot.offset]?.key ?? "empty";
    };
    return { packed, slots, reads: { A: read("A"), C: read("C"), D: read("D") } };
  }
  function recoverTwice({ compensation }) {
    let disk = { A: 100, B: 105 }, redo = { A: disk.A + 10, B: disk.B }, firstUndo = { ...redo, B: redo.B - 5 }, secondPass = compensation ? firstUndo : { ...firstUndo, B: firstUndo.B - 5 };
    return { redo, firstUndo, final: secondPass, correct: secondPass.B === 100 };
  }
  function checkpointRedo({ startAtOldest }) {
    let receipts = [1, 2, 3, 4, 5, 6, 7, 8], start = startAtOldest ? 3 : 5, replayed = receipts.filter((n) => n >= start);
    return { start, replayed, pageSurvives: replayed.includes(3) };
  }

  // <stdin>
  var RUNGS = {
    1: (keep) => {
      let r = splitCrash({ journal: keep, cutAfter: 2 }), boxes = [10, 20, 30, 40, 50, 60, 70, 80].map((k) => [String(k), r.lost.includes(k) ? "lost" : "ok"]), answer = r.lost.length ? "half" : "all";
      return { boxes, answer, why: keep ? "The split receipt was saved first, so recovery finishes the parent pointer. Every row is reachable." : "Rows 50 to 80 sit on a page that no parent points to. They are on disk but no search can reach them." };
    },
    2: (keep) => {
      let r = tornWrite({ receiptFirst: keep }), answer = r.repaired ? "150" : "torn";
      return { boxes: [["on disk: " + r.onDisk, "lost"], ["after recovery: " + r.recovered, r.repaired ? "ok" : "lost"]], answer, why: keep ? "The receipt reached the journal before the page write, so recovery rewrites the whole page from it." : "Nothing outside the page says what it should hold. The torn bytes stay torn." };
    },
    3: (keep) => {
      let r = compactPage({ updateSlots: keep }), boxes = Object.entries(r.reads).map(([k, v]) => [`read ${k} → ${v}`, k === v ? "ok" : "lost"]), answer = r.reads.C;
      return { boxes, answer, why: keep ? "Each slot points to its row’s new place, so every read finds the right row." : "C moved into B's old spot, but its slot still points at the old place, where D now sits." };
    },
    4: (keep) => {
      let r = recoverTwice({ compensation: keep }), boxes = [["A " + r.final.A, "ok"], ["B " + r.final.B, r.correct ? "ok" : "lost"]], answer = String(r.final.B);
      return { boxes, answer, why: keep ? `The "undone" receipt tells the second recovery that B's +5 was already erased, so it skips it.` : `With no "undone" receipt, the second recovery erases B's +5 again and B drops below where it started.` };
    },
    5: (keep) => {
      let r = checkpointRedo({ startAtOldest: keep }), boxes = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), r.replayed.includes(n) ? "ok" : "skip"]), answer = r.pageSurvives ? "yes" : "no";
      return { boxes, answer, why: keep ? "Replay starts at receipt 3, the oldest unsaved page's receipt, so page P gets its change back." : "Replay starts at the checkpoint, receipt 5. The change at receipt 3 is never replayed, so P loses it." };
    }
  };
  function renderBoxes(boxes) {
    let row = document.createElement("div");
    row.className = "boxes";
    for (let [label, state] of boxes) {
      let box = document.createElement("span");
      box.className = `box box-${state}`, box.textContent = label, row.append(box);
    }
    return row;
  }
  function verdictText(guess, answer) {
    return guess === answer ? "Your prediction held." : "Your prediction failed. Look at what survived before reading why.";
  }
  function run(section) {
    let keep = section.querySelector("[data-switch]").checked, guess = section.querySelector("input[type=radio]:checked")?.value, result = RUNGS[section.dataset.rung](keep), out = section.querySelector("[data-outcome]"), passed = guess === result.answer, verdict = document.createElement("p");
    verdict.className = passed ? "verdict verdict-held" : "verdict verdict-failed", verdict.textContent = verdictText(guess, result.answer);
    let why = document.createElement("p");
    why.textContent = result.why, out.replaceChildren(verdict, renderBoxes(result.boxes), why), out.hidden = !1;
  }
  function wire(section) {
    let button = section.querySelector("[data-run]"), toggle = section.querySelector("[data-switch]");
    section.querySelectorAll("input[type=radio]").forEach((radio) => {
      radio.addEventListener("change", () => {
        button.disabled = !1;
      });
    }), toggle.addEventListener("change", () => {
      section.querySelectorAll(".toggle-line").forEach((line) => line.classList.toggle("removed", !toggle.checked)), section.querySelector("[data-outcome]").hidden = !0;
    }), button.addEventListener("click", () => run(section));
  }
  document.querySelectorAll(".rung").forEach(wire);
  location.hash === "#studio" && document.getElementById("studio")?.scrollIntoView();
})();
