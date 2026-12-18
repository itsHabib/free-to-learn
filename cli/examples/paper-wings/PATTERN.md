# Size the headline from its own column

Sizing by sheet width alone gives 94 px type on a 900 px sheet. A six-em title would take 564 px. Its 301 px column has room for 50 px type plus a pixel of slack.

`fitType` in `rule.js` (lines 5–13)

```js
function fitType(sheet, column, phraseEm, zeroWidth, fitted) {
  const target = Math.min(94, sheet * 0.135);
  const limit = 48;
  // Allow a pixel for rounding. At the floor, let a long line wrap.
  const fit = Math.max(22, (column - 1) / phraseEm);
  const size = Math.floor(fitted ? Math.min(target, fit) : target);
  const measure = fitted ? Math.min(sheet, limit * zeroWidth) : sheet;
  return { size, measure };
}

const title = fitType(900, 301, 6, 8, true)
console.log(title.size, title.measure) // 50 384
```

On an album page, measure the widest title line after the font loads. Divide that width by the test font size to get phraseEm. Let a long name wrap at the 22 px floor. Size the liner notes separately using the width of a zero in their font.
