(() => {
  'use strict';
  const { sub, width, height, frames, probes } = globalThis.replayLesson;
  function sample(i) {
    if (!Number.isInteger(i) || i < 0 || i >= frames.length)
      throw RangeError('Choose an existing frame.');
    const current = frames[i];
    const previous = i > 0 ? frames[i - 1] : null;
    return { i, current, previous, gap: (current.b.y - current.a.y) / sub };
  }

  function projection(w, h, zoom, reading) {
    const { current, previous } = reading;
    const xs = [current.a.x, current.b.x],
      ys = [current.a.y, current.b.y];
    if (previous) {
      xs.push(previous.a.x, previous.b.x);
      ys.push(previous.a.y, previous.b.y);
    }
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs) + width;
    const y0 = Math.min(...ys),
      y1 = Math.max(...ys) + height;
    const scale = Math.min(
      w / (x1 - x0 + sub * (zoom ? 17 : 36)),
      h / (y1 - y0 + sub * (zoom ? 8 : 18)),
    );
    const at = (x, y) => [
      w * 0.5 + (x - (x0 + x1) * 0.5) * scale,
      h * 0.54 + (y - (y0 + y1) * 0.5) * scale,
    ];
    const bounds = (item) => {
      const [left, top] = at(item.x, item.y);
      return { left, top, width: scale * width, height: scale * height };
    };
    return { scale, at, bounds };
  }
  function intervals() {
    let low = 0,
      high = frames.length - 1;
    return probes.map((i) => {
      const agree = frames[i].bytes.length === 0;
      if (agree) low = i;
      else high = i;
      return { i, agree, low, high };
    });
  }
  // Practice starts from recorded bounds outside the worked sequence.
  function narrow(low, high, guess) {
    const halfway = (low + high) / 2;
    const frame = Math.floor(halfway);
    const agree = sample(frame).current.bytes.length === 0;
    const correct = frame === guess;
    const next = agree ? [frame, high] : [low, frame];
    return { halfway, frame, agree, correct, next };
  }
  globalThis.replayMeasure = { sample, projection, intervals, narrow };
})();
