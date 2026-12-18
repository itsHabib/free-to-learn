# Keep the fill light in proportion

The fill lamp runs at 45% of the main lamp’s power. Leave the fill at 27 while dimming the main lamp from 60 to 20 and the weaker lamp takes over.

`lights` in `rule.js` (lines 4–8)

```js
  const ratio = 0.45;

  function lights(main, repaired) {
    return { power: main, fill: repaired ? main * ratio : 0 };
  }

console.log(lights(60, true).fill, lights(20, true).fill, lights(0, true).fill) // 27 9 0
```

In a day-to-night stage scene, drive both lamp powers from one dimmer. Pick the ratio while a dancer’s dark sleeve is visible, then fade to black. Check that neither lamp stays on at zero.
