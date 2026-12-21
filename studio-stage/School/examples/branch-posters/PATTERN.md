# Keep two independent edits

Compare each setting against the shared original. One writer adds a balloon and leaves 7 PM alone. The other changes 7 to 9 PM. Keep both edits. If the first writer also changes 7 to 8, ask which time to keep.

`mergeSetting` in `rule.js` (lines 3–8)

```js
function mergeSetting(original, left, right) {
  if (left === right) return left;
  if (left === original) return right;
  if (right === original) return left;
  return null;
}

console.log(mergeSetting(false, true, false), mergeSetting(7, 7, 9)) // true 9
console.log(mergeSetting(7, 8, 9), mergeSetting(7, 8, 8)) // null 8
```

For two edits to a theme, merge ink and title separately. Keep inputs unchanged. Test result === null so false and 0 survive. Ask only about the conflicting setting. Clear that decision on a new draft. Draw both drafts and withhold the preview until all choices are made. Use simple, non-null values.
