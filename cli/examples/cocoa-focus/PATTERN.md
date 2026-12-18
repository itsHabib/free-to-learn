# Plan the next keypress before removing a button

After deleting the last item in a row, its old index is out of bounds. Step back to the last survivor. If there are no survivors, focus a real action for the empty list.

`pack` in `rule.js` (lines 3–17)

```js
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

const next = list => pack(list, list.at(-1), true).target
console.log(next(["A", "B", "C"]), next(["A"])) // B refill
```

When closing tabs, pass stable tab IDs so duplicate titles still work. Compute the target first, update the tab strip, then focus the new button. Map refill to New tab and try closing all tabs with only the keyboard.
