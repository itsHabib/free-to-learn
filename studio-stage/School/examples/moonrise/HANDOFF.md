Return only function cueOrder(role, sing, pack, close) in job.js. A concert page has already calculated the three times. Your only job is choosing their order. The inputs sing, pack and close are numbers. Use each once, unchanged. For role 'crew' put pack first, then close, then sing. For 'singer' put sing first, then pack, then close. Return an array of the numbers. For example cueOrder('crew', 1298, 1305, 1320) gives [1305, 1320, 1298]. For 'singer' with a longer song the inputs 1293, 1305, 1320 give [1293, 1305, 1320]. No calculations, page edits or explanations. Borrow the last line of the example, where the user's situation sets the order.

Reference from Free to Learn · moonrise
# Give the next decision the most space

A photographer can miss the moon by leaving home at moonrise. Lead with departure. At the lookout, lead with setup. Keep both times and the moonrise in each view. Here the clock counts whole minutes since midnight on one evening.

`shotOrder` in `rule.js` (lines 2–7)

```js
function shotOrder(rise, walk, setup, atRidge) {
  const leave = { label: "Leave by", time: rise - setup - walk };
  const tripod = { label: "Set up at", time: rise - setup };
  const moon = { label: "Moonrise", time: rise };
  return atRidge ? [tripod, moon, leave] : [leave, tripod, moon];
}

const home = shotOrder(1216, 24, 10, false)
const ridge = shotOrder(1216, 24, 10, true)
console.log(home[0].label, home[0].time) // Leave by 1182
console.log(ridge[0].label, ridge[0].time) // Set up at 1206
```

Render the result in that order in a <dl> inside .priority. Use one <div><dt>Label</dt><dd>Value</dd></div> per pair. CSS gives the first pair more room, then a full row on phones. Test 320 px and enlarged text. Change the walk to 36. Only departure moves, from 7:42 to 7:30 pm.

```css
.priority dl { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 1rem; align-items: center; }
.priority dd { margin: 0; font-size: clamp(1.45rem, 4vw, 2.25rem); }
.priority dl > :first-child dd { font-size: clamp(3rem, 8vw, 5.3rem); }
@media (max-width: 43rem) {
  .priority dl { grid-template-columns: 1fr 1fr; gap: .8rem; }
  .priority dl > :first-child { grid-column: 1 / -1; }
  .priority dl > :first-child dd { font-size: clamp(3rem, 14vw, 4rem); }
}
```
