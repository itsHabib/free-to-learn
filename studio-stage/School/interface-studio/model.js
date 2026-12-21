// All positions use the original drawing's units. One tick is a tenth of a second.
// Use this file with a classic script in a browser or require it in a Node check.
(function (root) {
  "use strict";
  const clamp = (x, low, high) => Math.max(low, Math.min(x, high));
  const width = 1200;
  const height = 660;
  const ticks = 100;
  const tree = { left: 740, right: 820 };
  const keys = ["frame", "anchor", "cover", "clock", "stamp", "share"];
  const recipe = (on = true) => Object.fromEntries(keys.map((k) => [k, on]));
  const position = (tick) => 150 + tick * 9;
  const snow = (x) =>
    462 + 22 * Math.cos((x - 280) / 135) - 9 * Math.sin(x / 76);
  const covered = (x) => x >= tree.left && x < tree.right;

  // At half the samples per second, a counter built for 60 moves at half speed.
  function sample(tick, rate, useTime) {
    return useTime ? tick : (tick * rate) / 60;
  }

  // Slide the window to the animal. Never reveal a gap beyond the picture.
  function crop(x, span, follow) {
    return follow ? clamp(x - span / 2, 0, width - span) : (width - span) / 2;
  }

  // Keep the endpoint independent of any adjustment made to the text box.
  function label(x, span, anchor, cardWidth) {
    const offset = cardWidth * 0.72;
    const half = cardWidth / 2;
    const middle = clamp(x + offset, half + 14, span - half - 14);
    return { middle, tip: anchor ? x : middle - offset };
  }

  // A 10 s clip fills both time bars. The receiver may have a shorter bar.
  function restore(tick, sourceBar, targetBar, shareTime) {
    const pixel = (sourceBar * tick) / ticks;
    return shareTime
      ? tick
      : clamp(Math.round((pixel / targetBar) * ticks), 0, ticks);
  }

  function observe(state, rules) {
    const { tick, span, rate, lag, bar = 600, other = 300, card = 204 } = state;
    const now = sample(tick, rate, rules.clock);
    const reported = now - lag;
    const waiting = reported < 0;
    const image = rules.stamp && !waiting ? reported : now;
    const x = position(image);
    const left = crop(x, span, rules.frame);
    const mark = waiting ? null : position(reported);
    const local = x - left;
    const target = waiting ? null : mark - left;
    const box = waiting ? null : label(target, span, rules.anchor, card);
    const hidden = covered(x);
    const visible =
      !waiting &&
      target >= 0 &&
      target < span &&
      !(rules.cover && covered(mark));
    const next = restore(tick, bar, other, rules.share);
    return {
      now,
      reported,
      waiting,
      image,
      x,
      left,
      local,
      target,
      box,
      hidden,
      visible,
      next,
      missed: local < 0 || local >= span,
      error: visible ? Math.abs(box.tip - local) : null,
    };
  }

  const model = {
    width,
    height,
    ticks,
    keys,
    tree,
    recipe,
    position,
    snow,
    covered,
    sample,
    crop,
    label,
    restore,
    observe,
  };
  if (typeof module === "object" && module.exports) module.exports = model;
  else root.Trail = model;
})(globalThis);
