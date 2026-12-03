// Rebuild the eight illustrated lesson sheets, or verify the checked-in drawings.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const folder = new URL('../lessons/figures/', import.meta.url);
const ink = '#1c1917',
  muted = '#504b45',
  teal = '#15645e',
  red = '#9c422d';
const paint = ['#d4ebe3', '#e8dcf6', '#f4ddba', '#d7e6f1'];
function escape(s) {
  return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
function words(x, y, s, options = {}) {
  const { size = 15, weight = 500, fill = ink, anchor = 'start' } = options;
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${escape(s)}</text>`;
}
function rect(x, y, w, h, fill = '#fffdf8', stroke = '#bdb7aa', r = 7) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
}
function line(x1, y1, x2, y2, stroke = muted, width = 2) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;
}
function chip(x, y, w, h, label, fill) {
  return (
    rect(x, y, w, h, fill) + words(x + w / 2, y + h / 2 + 5, label, { anchor: 'middle', weight: 650 })
  );
}
function chart(title, desc, height, drawing) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="${height}" viewBox="0 0 480 ${height}" role="img" aria-labelledby="title desc"><title id="title">${escape(title)}</title><desc id="desc">${escape(desc)}</desc>${rect(1, 1, 478, height - 2, '#faf8f4', '#c8c1b6', 9)}<g font-family="system-ui, sans-serif">${words(20, 32, title, { size: 19, weight: 700 })}${drawing}</g></svg>\n`;
}
const figures = [];
figures.push(
  chart(
    'One lap before debugging',
    'Four registers hold sample, total, head and mask at the first busy moment. Memory accounts for one read and one write.',
    184,
    ['total', 'mask', 'head', 'sample']
      .map(
        (value, i) =>
          words(24 + i * 110, 64, 'Register ' + (i + 1), { size: 13, fill: muted }) +
          chip(20 + i * 110, 76, 106, 39, value, paint[i]),
      )
      .join('') +
      line(20, 135, 460, 135, '#c8c1b6', 1) +
      words(20, 163, 'Memory', { weight: 700 }) +
      words(118, 163, '1 sample read  +  1 result written'),
  ),
);
function arrow(x1, y1, x2, y2, color = teal) {
  const angle = Math.atan2(y2 - y1, x2 - x1),
    spread = 0.53;
  return (
    line(x1, y1, x2, y2, color, 2) +
    line(x2, y2, x2 - 10 * Math.cos(angle - spread), y2 - 10 * Math.sin(angle - spread), color, 2) +
    line(x2, y2, x2 - 10 * Math.cos(angle + spread), y2 - 10 * Math.sin(angle + spread), color, 2)
  );
}
figures.push(
  chart(
    'Follow both exits',
    'The addition can repeat or go to a return. The next lap reads both operands.',
    228,
    chip(20, 75, 190, 50, 'count = add count step', paint[0]) +
      arrow(211, 100, 260, 100) +
      chip(265, 75, 182, 50, 'return count', paint[3]) +
      line(115, 125, 115, 168, teal) +
      line(115, 168, 43, 168, teal) +
      arrow(43, 168, 43, 127) +
      words(135, 173, 'another lap') +
      words(230, 65, 'exit', { size: 13, fill: muted }) +
      words(20, 207, 'The right side reads. The left side writes.', { fill: muted }),
  ),
);
figures.push(
  chart(
    'Just before and just after',
    'Left and right both live before the addition. Sum lives after it.',
    191,
    words(22, 65, 'Before the addition', { weight: 700 }) +
      words(295, 65, 'After the addition', { weight: 700 }) +
      chip(20, 83, 77, 42, 'left', paint[0]) +
      chip(111, 83, 80, 42, 'right', paint[1]) +
      arrow(199, 104, 282, 104) +
      chip(295, 83, 135, 42, 'sum', paint[2]) +
      words(20, 161, 'Two different values arrive. One result leaves.', { fill: muted }),
  ),
);
const arms = [
  [106, 77, 'b'],
  [372, 77, 'c'],
  [106, 175, 'y'],
  [372, 175, 'z'],
];
figures.push(
  chart(
    'Four neighbors around a',
    'The four spokes around a reach b, c, y and z. Other edges are omitted in this close-up.',
    230,
    arms.map(([x, y]) => line(240, 125, x, y)).join('') +
      arms.map(([x, y, label]) => chip(x - 23, y - 15, 46, 32, label, '#f4f0e7')).join('') +
      chip(211, 105, 58, 40, 'a', paint[0]) +
      words(20, 211, 'Only the lines touching a are shown.', { fill: muted }),
  ),
);
figures.push(
  chart(
    'Four trips outside, two per lap',
    'Receipt costs four trips outside the loop. For a, ten rows of two trips would be charged.',
    209,
    words(20, 70, 'receipt', { weight: 700 }) +
      chip(108, 47, 118, 36, '1 write', paint[0]) +
      words(241, 71, '+') +
      chip(273, 47, 148, 36, '3 reads', paint[1]) +
      line(20, 104, 458, 104, '#c8c1b6', 1) +
      words(20, 146, 'a', { weight: 700 }) +
      chip(108, 123, 118, 36, '1 write', paint[0]) +
      words(241, 147, '+') +
      chip(273, 123, 148, 36, '1 read', paint[1]) +
      words(108, 187, 'Repeat this row on each of 10 laps.', { fill: muted }),
  ),
);
const four = [
  [142, 119, 'a'],
  [338, 119, 'b'],
  [142, 178, 'c'],
  [338, 178, 'd'],
];
const web = four
  .flatMap(([x, y], i) => four.slice(i + 1).map(([x2, y2]) => line(x, y, x2, y2, '#918c82')))
  .join('');
figures.push(
  chart(
    'The neighbors a join would inherit',
    'Seed touches a and b. Kept touches c and d. The four middle dots all touch each other.',
    297,
    web +
      line(240, 70, 142, 119, teal) +
      line(240, 70, 338, 119, teal) +
      line(142, 178, 240, 226, red) +
      line(338, 178, 240, 226, red) +
      chip(202, 49, 76, 35, 'seed', paint[0]) +
      chip(202, 211, 76, 35, 'kept', paint[2]) +
      four.map(([x, y, n]) => chip(x - 18, y - 15, 36, 30, n, '#fffdf8')).join('') +
      words(20, 276, 'Every line joins two names that need different registers.', {
        size: 14,
        fill: muted,
      }),
  ),
);
figures.push(
  chart(
    'Where tag has a gap',
    'Tag needs a register at both ends. The middle of a single continuous scan interval spans other values.',
    228,
    words(20, 65, 'When values are needed', { weight: 700 }) +
      chip(20, 77, 87, 35, 'old tag', paint[0]) +
      chip(132, 77, 195, 35, 'a, b, c and d', paint[2]) +
      chip(349, 77, 105, 35, 'new tag', paint[0]) +
      words(20, 150, 'One interval for the name tag', { weight: 700 }) +
      line(32, 180, 435, 180, teal, 5) +
      line(32, 169, 32, 191, teal, 3) +
      line(435, 169, 435, 191, teal, 3) +
      words(143, 211, 'Middle is reserved too.', { fill: muted }),
  ),
);
figures.push(
  chart(
    'Follow the ticket',
    'Gate receives ticket once, mix needs all four colors on ten visits, leave reads ticket once and verify reads it 100 times.',
    251,
    chip(20, 52, 79, 35, 'gate', paint[0]) +
      chip(20, 98, 79, 35, 'mix', paint[2]) +
      chip(20, 144, 79, 35, 'leave', paint[3]) +
      chip(20, 190, 79, 35, 'verify', paint[1]) +
      words(116, 75, 'Receive ticket once') +
      words(116, 121, 'Use all four colors, 10 laps') +
      words(116, 167, 'Read ticket once') +
      words(116, 213, 'Read ticket on each of 100 visits'),
  ),
);

function writeFigures() {
  mkdirSync(folder, { recursive: true });
  for (const [index, svg] of figures.entries()) {
    const file = new URL(String(index + 1).padStart(2, '0') + '.svg', folder);
    if (!process.argv.includes('--check')) writeFileSync(file, svg);
    else if (readFileSync(file, 'utf8') !== svg) throw new Error('Drawing is stale: ' + file.pathname);
  }
}
writeFigures();
