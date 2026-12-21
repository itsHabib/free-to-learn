"use strict";

const neighbor = "next";

// Plan the next keyboard stop before the chosen button disappears.
function pack(before, picked, repair) {
  const index = before.indexOf(picked);
  if (index === -1) throw new Error("That piece has already been packed.");
  const remaining = before.filter(name => name !== picked);
  if (!remaining.length) return { remaining, target: "refill" };
  if (!repair) return { remaining, target: "tray" };

  // The next piece slides into the old index. Fall back at either end.
  const wanted = neighbor === "next" ? index : index - 1;
  const at = Math.max(0, Math.min(wanted, remaining.length - 1));
  return { remaining, target: remaining[at] };
}
