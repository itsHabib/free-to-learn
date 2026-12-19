// The main lamp shines from screen left. The second lamp points into
// the shadows from screen right. Keep it weaker as the main lamp changes.
const Portrait = (() => {
  const ratio = 0.45;

  function lights(main, repaired) {
    return { power: main, fill: repaired ? main * ratio : 0 };
  }

  return { lights, ratio };
})();
