// Cabin and camera have distinct coordinates. The roof is observed in the
// recording. Only the label endpoint comes from the function under study.
const ink = '#0c3439';
const mint = '#81ecd0';
const gold = '#ffcb55';
const def = `<defs>
  <linearGradient id="day" x2="0" y2="1">
    <stop stop-color="#739cc2"/><stop offset=".48" stop-color="#ffcab0"/><stop offset="1" stop-color="#fff8d0"/>
  </linearGradient>
  <linearGradient id="water" x2="0" y2="1">
    <stop stop-color="#e1e9cd"/><stop offset=".32" stop-color="#88c8c9"/><stop offset="1" stop-color="#418c99"/>
  </linearGradient>
  <linearGradient id="glass" x2=".4" y2="1">
    <stop stop-color="#0d3543"/><stop offset=".7" stop-color="#416378"/><stop offset="1" stop-color="#8ccacb"/>
  </linearGradient>
  <linearGradient id="red" x2="0" y2="1">
    <stop stop-color="#ff9d59"/><stop offset=".25" stop-color="#f94d29"/><stop offset=".8" stop-color="#e53822"/><stop offset="1" stop-color="#a22931"/>
  </linearGradient>
  <pattern id="over" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <rect width="10" height="10" fill="#0e363d"/>
    <path d="M0 0V10" stroke="#26535b" stroke-width="2"/>
  </pattern>
  <g id="pine"><path d="M0 0L-7 14H-4L-11 24H-6L-14 35H-3V40H3V35H14L6 24H11L4 14H7Z"/></g>
</defs>`;

const trees = (start, end, size, base, slope, tone) => {
  let marks = '';
  for (let x = start, i = 0; x < end; i++, x += size * (6 + ((i * 5) % 9))) {
    const h = size * (0.62 + ((i * 37) % 11) / 15);
    marks += `<use href="#pine" transform="translate(${x} ${base + slope * (x - start) - 36 * h}) scale(${h})" fill="${tone}"/>`;
  }
  return marks;
};
const landscape = `<rect width="600" height="300" fill="url(#day)"/>
  <circle cx="478" cy="69" r="46" fill="#ffe8c4" opacity=".19"/>
  <circle cx="478" cy="69" r="32" fill="#fff4ce"/>
  <path d="M0 39L40 39L82 42H174L151 45H0M145 71H294L233 75H145M398 86H600V90H437" fill="#fff4de" opacity=".55"/>
  <path d="M103 73Q96 68 91 69Q97 66 103 70Q109 64 116 67Q109 67 103 73M129 59Q123 55 120 56Q125 53 129 56Q134 52 139 54Q134 54 129 59" fill="#476b75"/>
  <path d="M0 159L97 93L135 111L196 45L230 77L252 70L290 114L316 120L361 85L408 123L430 113L522 153L600 113V220H0Z" fill="#909ab0"/>
  <path d="M136 111L196 45L229 77L252 70L291 115L248 83L212 98L217 78L190 69L172 102L176 81L141 115
    M316 120L361 85L402 119L357 97L344 114L341 106Z" fill="#ffe6d8"/>
  <path d="M0 156Q51 117 105 147L158 104L251 160L275 158L316 178L439 131L487 158L539 118L600 139V218H0Z" fill="#547e91"/>
  <path d="M60 196L149 158L241 185L368 160L423 186L473 163L566 197V215H60Z" fill="#417484"/>
  <path d="M0 198L123 167L201 193L235 196L283 207H0Z" fill="#2b616c"/>
  <rect y="207" width="600" height="93" fill="url(#water)"/>
  <path d="M220 213H457M323 219H502M431 223H482M230 222H279M334 225H407M312 235H359M294 242H408M86 251H262M305 267H384M180 271H244M201 283H339M421 258H509M373 253H486" stroke="#fffae2" stroke-width="2.25" opacity=".56"/>
  <path d="M0 131L86 191L219 233L153 235L172 239H0Z" fill="#204f59"/>
  ${trees(-6, 92, 0.65, 138, 0.67, '#204f59') + trees(88, 199, 0.38, 195, 0.32, '#204f59')}
  <path d="M600 67L575 111L527 147L498 166L416 206L337 224H600Z" fill="#23606a"/>
  ${trees(385, 504, 0.46, 217, -0.38, '#23606a') + trees(494, 618, 0.93, 183, -0.88, '#23606a')}
  <path d="M0 178L67 230L120 260L184 284L260 300H0ZM600 164L533 231L300 300H600Z" fill="#0c3e49"/>
  ${trees(372, 530, 0.88, 286, -0.27, '#0c3e49') + trees(530, 625, 1.24, 242, -0.97, '#0c3e49')}
  ${trees(-7, 156, 1.05, 201, 0.59, '#0c3e49') + trees(-17, 92, 1.53, 237, 0.6, '#092f39')}
  <path d="M0 268L142 300H0ZM600 235L409 300H600Z" fill="#092f39"/>
  ${trees(472, 632, 1.24, 299, -0.32, '#092f39')}
  <path d="M290 222v14h-11z" fill="#fff6e5"/><path d="M292 226v10h7Z" fill="#f49856"/><path d="M277 237h24l-5 4h-15Z" fill="#175060"/>
  <path d="M0 28L600 188M0 35L600 195" stroke="#1a3a49" stroke-width="2.5"/>`;

function car(x, y) {
  return `<g transform="translate(${x} ${y})">
  <path d="M-6 -28Q-16 -19 -6 -10L2 -3V3" stroke="${ink}" stroke-width="6" fill="none"/>
  <g transform="translate(0 -27) rotate(14.93)">
    <rect x="-19" y="-4" width="38" height="7" rx="3" fill="#173642"/><circle cx="-12" cy="-2" r="3" fill="#bacecf"/><circle cx="12" cy="-2" r="3" fill="#bacecf"/>
  </g>
  <rect x="-22" y="59" width="44" height="5" rx="2.5" fill="#1c4251"/>
  <path d="M-38 8Q-37 0 -26 0H26Q37 0 38 8L43 43Q43 60 27 61H-27Q-43 60 -43 43Z" fill="url(#red)" stroke="#782d2a" stroke-width="1.2"/>
  <path d="M-35 9H35L39 39H-39Z" fill="url(#glass)" stroke="#863635"/>
  <path d="M-39 39H39M-19 8V40M1 8V40M20 8V40" stroke="#ffcca2" stroke-width="2"/>
  <path d="M-16 13L-3 13L-17 32ZM4 30L17 15L17 31L11 37H4ZM23 12H34L23 22Z" fill="#8dddd7" opacity=".3"/>
  <path d="M-34 5H34" stroke="#ffd7a1" stroke-width="2" stroke-linecap="round"/>
  <text x="0" y="55" text-anchor="middle" font-size="15" font-family="Plex,monospace" fill="#fff6ca">07</text>
  <path d="M-40 48H-16M16 48H40" stroke="#ffd3a7" stroke-width="3"/>
  </g>`;
}
const n = (v) => Number(v.toFixed(4));
function mark(x, y, px, py, tag) {
  const ax = Math.max(45, Math.min(555, px + (px < 400 ? 66 : -66)));
  const ay = py < 85 ? py + 56 : py - 62;
  return `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${ink}" stroke-width="6"/>
    <circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fffefa" stroke-width="3"/>
    <path d="M${px} ${py}L${ax} ${ay}" stroke="${ink}" stroke-width="4" fill="none"/>
    <path d="M${px} ${py}L${ax} ${ay}" stroke="${gold}" stroke-width="2"/>
    <circle cx="${px}" cy="${py}" r="6" fill="${gold}" stroke="${ink}" stroke-width="2"/>
    <rect x="${ax - 40}" y="${ay - 17}" width="80" height="34" rx="8" fill="${gold}" stroke="${ink}" stroke-width="2"/>
    <text x="${ax}" y="${ay + 7}" text-anchor="middle" font-family="Plex,monospace" font-size="20" fill="${ink}">${tag}</text>`;
}
export function station({ rect, seen, pin }) {
  const scale = rect.width / 600;
  return `<svg viewBox="0 0 600 300">${def}
    <rect width="600" height="300" fill="url(#over)"/>
    <g transform="scale(${scale} 1)">${landscape}</g>
    <path d="M${rect.width} 0V300" stroke="#defbfa" stroke-dasharray="6 5" stroke-width="2"/>
    ${car(seen.x, seen.y)}
    ${rect.width < 600 ? '<text x="499" y="276" font-size="17" fill="#a1c8cb" font-family="Plex,monospace" text-anchor="middle">Outside view</text>' : ''}
    ${pin ? mark(seen.x, seen.y, pin.x, pin.y, '07') : ''}
    </svg>`;
}
// A local file can describe a portrait, a tiny crop or a pin far offscreen.
// Fit all of the evidence, preserving the aspect ratio. Never clip the miss.
export function localView({ rect, seen, pin }) {
  const { left, top, width, height } = rect;
  const x0 = Math.min(left, pin.x),
    y0 = Math.min(top, pin.y);
  const w = Math.max(left + width, pin.x) - x0,
    h = Math.max(top + height, pin.y) - y0;
  const scale = Math.min(536 / w, 236 / h, 1e12);
  const x = (v) => n(300 + (v - x0 - w * 0.5) * scale),
    y = (v) => n(150 + (v - y0 - h * 0.5) * scale);
  return `<svg viewBox="0 0 600 300">${def}
    <rect width="600" height="300" fill="url(#over)"/>
    <rect x="${x(left)}" y="${y(top)}" width="${n(width * scale)}" height="${n(height * scale)}" fill="#1e5665" stroke="#b7e2d5" stroke-width="1.75"/>
    <path d="M${x(left)} ${y(seen.y)}H${x(left + width)} M${x(seen.x)} ${y(top)}V${y(top + height)}" stroke="${mint}" stroke-dasharray="4 6" stroke-width="1.5"/>
    <path d="M${x(pin.x)} ${y(pin.y)}L${x(seen.x)} ${y(seen.y)}" fill="none" stroke="#fd9568" stroke-width="2.5" stroke-dasharray="7 3"/>
    ${mark(x(seen.x), y(seen.y), x(pin.x), y(pin.y), 'Pin')}
  </svg>`;
}

export const distance = ({ pin, seen }) => Math.hypot(pin.x - seen.x, pin.y - seen.y);
export function rail(frames, index) {
  const first = frames[0].ms,
    total = frames.at(-1).ms - first;
  const peak = Math.max(1, ...frames.map(distance));
  const positions = frames.map((f) => [
    n(18 + (564 * (f.ms - first)) / total),
    n(68 - (46 * distance(f)) / peak),
  ]);
  const x = positions[index][0];
  return `<svg viewBox="0 0 600 86"><path d="M18 68H582 M18 23H582" stroke="#3c6366" stroke-dasharray="6 5"/>
      <path d="M${positions.map((p) => p.join(' ')).join('L')}" stroke="${mint}" stroke-width="2.3" fill="none"/>
      <path d="M${x} 3V82" stroke="${gold}" stroke-width="2"/>
      ${positions.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${i === index ? 6 : 3}" fill="${i === index ? gold : mint}"/>`).join('')}</svg>`;
}
