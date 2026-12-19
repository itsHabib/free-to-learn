The band's designer and promoter edited the same tour poster. Our page already draws the two drafts, asks for a city when needed and clears stale choices. Your only job is the function in mix.js.

Return just one JavaScript function, no markdown or explanation.
function mixPoster(original, designer, promoter, cityChoice)

The first three inputs are objects like {city: "Kyoto", ink: "blue"}. Return a fresh object with only city and ink. Use the existing mergeSetting from rule.js separately on both fields. Do not define it again. Keep null if there is an ink conflict. If and only if the city conflicts, use cityChoice, which is null until the band picks one of the two cities. Never change the inputs. No browser or file operations.

The designer turns Kyoto gold. The promoter sets Oslo in blue. We need Oslo in gold, even with a stale choice of Lima. If the designer also picks Lima, hold the city at null but keep gold. After the band picks Lima show Lima in gold.

Reference from Free to Learn · branch-posters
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
