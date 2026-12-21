// A transfer question has its own recording. Keep earlier settings, verdicts
// and play controls out of sight while a new case is open.
const sea = '#7fedd3',
  board = '#ff985e',
  light = '#f7f7e9';
function line(points, color = sea, width = 3, dots = '') {
  return `<path d="${points}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dots}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const words = (x, y, s, c = light, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}">${s}</text>`;
const hull = (x, y) => line(`M${x - 40},${y} q40,4 80,0 l6,-5`, board, 6);
const dot = (x, y, color = board) => `<circle cx="${x}" cy="${y}" r="5" fill="${color}"/>`;
const figure = (title, data, alt, picture) => ({ title, data, alt, picture });
const series = [
  null,
  figure(
    'The water moves too',
    [
      ['Board', '17 → 19 cm'],
      ['Water', '2 → 10 cm'],
    ],
    'First picture, board at 17 and water at 2. Second picture, board at 19 and water at 10. The bottom line stays fixed.',
    [0, 1]
      .map((i) => {
        const x = 94 + i * 170,
          base = 187;
        return (
          hull(x, base - 7 * (17 + 2 * i)) +
          words(x, base - 7 * (17 + 2 * i) - 16, 17 + 2 * i + ' cm', board) +
          line(`M${x - 59},${base - 7 * (2 + 8 * i)}h118`) +
          words(x, base - 7 * (2 + 8 * i) - 12, 2 + 8 * i + ' cm', sea) +
          words(x, 213, i ? 'Later' : 'Earlier')
        );
      })
      .join('') + line('M25 187H335', light, 1, '4 5')
  ),
  figure(
    'A moving observer',
    [
      ['Peak spacing', '6 m'],
      ['Boat', '1 m/s'],
      ['Crests', '3 m/s'],
    ],
    'The boat and two evenly spaced wave crests travel to the right.',
    line('M8 144 Q24 95 60 95 C115 95 121 165 180 165 S245 95 300 95 Q332 95 352 144') +
      line('M60 87V60H300V87', light, 1.4) +
      words(180, 48, '6 m') +
      line('M299 104H342l-6 -5M342 104l-6 5', sea, 2) +
      words(289, 131, '3 m/s', sea) +
      hull(159, 158) +
      line('M147 133H185l-6 -5M185 133l-6 5', board, 2) +
      words(163, 117, '1 m/s', board)
  ),
  figure(
    'One point on the surface',
    [
      ['Total at probe', '0 cm'],
      ['First wave', '?'],
      ['Second wave', '?'],
    ],
    'One total at the water line. The two separate heights are unavailable.',
    line('M26 141H334', light, 1.5, '4 5') +
      line('M180 67V147', board) +
      dot(180, 141) +
      words(180, 50, 'Probe') +
      words(180, 168, '0 cm', sea) +
      words(77, 111, '?') +
      words(283, 111, '?')
  ),
  figure(
    'Same height, two faces',
    [
      ['Water level', 'Equal'],
      ['Surface tilt', 'Opposite'],
    ],
    'The two marked pieces of water sit at the same height and tilt in opposite directions.',
    line('M22 125H338', light, 1, '5 4') +
      line('M33 172L147 78 M213 78L327 172') +
      dot(90, 125) +
      dot(270, 125) +
      words(90, 196, 'Near face') +
      words(270, 196, 'Far face')
  ),
  figure(
    'The wet deck',
    [
      ['End readings', 'Equal'],
      ['Middle', 'Wet'],
    ],
    'A crest reaches above a level board at its centre. The two ends are equally high.',
    line('M9 158 Q55 159 78 143 C125 113 153 32 180 32 S232 113 282 143 Q307 159 351 158') +
      line('M63 113Q180 118 297 113l10 -8', board, 7) +
      dot(78, 143) +
      dot(282, 143) +
      words(79, 174, 'Tail') +
      words(282, 174, 'Nose')
  ),
  figure(
    'The far edge of the bank',
    [
      ['Gap at lip', '+51.6 cm'],
      ['End of bank', '2.84 m'],
      ['Return', '3.10 m'],
    ],
    'The recorded path ends at 3.10 metres. The strip ends at 2.84 metres. The plot is a sketch.',
    line('M27 158Q170 -52 323 158', board, 2.4, '3 5') +
      line('M264 158H298', sea, 8) +
      dot(323, 158) +
      words(330, 131, '3.10 m', board, 'end') +
      words(300, 192, '2.84 m', sea, 'end') +
      words(180, 35, '+51.6 cm', board) +
      line('M27 158H254', light, 1.2)
  ),
  figure(
    'Two timings',
    [
      ['Original', '30 ms'],
      ['Half width & height', '30 ms'],
    ],
    'A large and a small drawing are paired with time bars of equal length.',
    line('M27 32H130V98H27Z M52 136H103.5V169H52Z', sea, 2) +
      line('M162 70H316M162 155H316', board, 8) +
      words(240, 52, '30 ms') +
      words(240, 137, '30 ms')
  ),
  figure(
    'A different channel',
    [
      ['Left → right', '80 → 20 cm'],
      ['Lane', '75%'],
      ['Board', '55 cm'],
      ['Landing', 'No record'],
    ],
    'Seen from above the start, the lip slopes down from 80 to 20 centimetres. The rider crosses three quarters of the way along it. No landing is shown.',
    line('M42 191H318', light, 1.4) +
      line('M42 47L318 155') +
      words(47, 32, '80 cm', sea) +
      words(319, 142, '20 cm', sea) +
      line('M249 100V191', light, 1.4, '4 4') +
      hull(249, 92) +
      words(249, 71, '55 cm', board) +
      words(249, 213, '75%')
  ),
];
export function newCase(unit) {
  const { title, data, alt, picture } = series[unit];
  return `<h2>${title}</h2><svg role="img" aria-label="${alt}" viewBox="0 0 360 230">${picture}</svg>
  <dl>${data.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
  <p>Apply uses this recording. Build opens the editable scene. To restore a specific run, choose Reopen replay in the notebook.</p>`;
}
