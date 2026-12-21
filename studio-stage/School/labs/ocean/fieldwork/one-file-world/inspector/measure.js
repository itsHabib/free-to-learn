(() => {
  'use strict';
  const { waveTile, seam, size: n, seed, limit, line, files } = globalThis.waterLesson;
  function measure(cells) {
    if (!Number.isFinite(cells) || cells < 1 || cells > 12)
      throw Error('Use a first count from 1 to 12.');
    const tile = waveTile(n, seed, cells);
    const address = (x, y) => 4 * ((((y % n) + n) % n) * n + (((x % n) + n) % n));
    const height = (x, y) => tile[address(x, y) + 2];
    const stats = seam(tile, n, 2);
    const gaps = Array.from({ length: n }, (_, row) => Math.abs(height(-1, row) - height(0, row)));
    const peak = gaps.indexOf(stats.across);
    const threshold = limit * stats.inside;
    const sample = (row) => ({ row, left: height(-1, row), right: height(0, row), gap: gaps[row] });
    const flagged = stats.across > threshold;
    return { cells, tile, address, height, gaps, peak, threshold, flagged, sample, ...stats };
  }

  // The near edge follows the selected row. u=0 is the first column of
  // the next copy. Values in the tile are unitless.
  function projection(w, h, zoom) {
    const sx = Math.max(12.5, Math.min(w / (zoom ? 19 : 44), h * 0.071));
    const rise = h * (zoom ? 0.46 : 0.32);
    return (u, d, z) => {
      const q = 1 / (1 + d * 0.065);
      return [w / 2 + (u + 0.5) * sx * q, h * (0.3 + 0.45 * q) - rise * q * (z - 0.54)];
    };
  }

  // Inspect only an exact copy of stage 4 or the lab's supplied project,
  // with the one assignment replaced. The original text stays in this call.
  async function setting(file) {
    if (file.size > 100000) throw Error('Choose just the supplied stage 4 HTML file, up to 100 KB.');
    const text = (await file.text())
      .replace(/^\uFEFF/, '')
      .replaceAll('\r\n', '\n')
      .trimEnd();
    const lines = text.split('\n');
    const match = lines[line - 1]?.match(/^\s*let cells\s*=\s*((?:[1-9]|1[0-2])(?:\.\d{1,4})?)\s*;\s*$/);
    if (!match || Number(match[1]) > 12)
      throw Error(
        'In a copy of stage 4, change only the number in “let cells = 5;” on line ' +
          line +
          '. Use 1 to 12 and at most four decimal places.',
      );
    lines[line - 1] = '      let cells = 5;';
    if (!globalThis.crypto?.subtle)
      throw Error(
        'This browser cannot compare local files in this tab. Open the downloaded inspector in Chrome or Edge.',
      );
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(lines.join('\n')));
    const digest = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join(
      '',
    );
    const index = files.indexOf(digest);
    if (index < 0)
      throw Error(
        'Other lines differ. Start with a fresh copy of stage 4 or its supplied project. Change only the count on line ' +
          line +
          '.',
      );
    return { cells: Number(match[1]), source: index ? 'Supplied project' : 'Stage 4 copy', line };
  }
  globalThis.waterMeasure = { measure, projection, setting };
})();
