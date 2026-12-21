// The poster is both the visible result and the artwork in the take-home
// project. Its two editable inputs are a balloon and an hour.
function updraftPrint(id, balloon = false, hour = 7) {
  let seed = 627;
  const unit = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const many = (n, draw) =>
    Array.from({ length: n }, (_, i) => draw(i)).join("");
  const ref = (s) => "url(#" + id + "-" + s + ")";
  const stops = (name, colors, x = 0, y = 1) =>
    `<linearGradient id="${id}-${name}" x2="${x}" y2="${y}">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  function flock(x, y, s) {
    return `<path transform="translate(${x} ${y}) scale(${s})" d="M-8 0Q-2 -1 0 3Q3 -3 9 -2Q3 -1 0 6Q-2 1 -8 0" fill="#802922"/>`;
  }
  function pine(x, y, h, c) {
    return `<path fill="${c}" transform="translate(${x} ${y}) scale(${h / 70})" d="M0 -70L6 -48L3 -49L9 -33L5 -35L13 -18L8 -20L16 -5L1 -9V0H-2V-9L-16 -5L-8 -20L-13 -18L-5 -35L-9 -33L-3 -49L-6 -48Z"/>`;
  }
  const ropes = many(
    7,
    (i) =>
      `<path d="M${70 + i * 13} 175 L${99 + i * 3.3} 204" stroke="#38263f" stroke-width="1.2" fill="none"/>`,
  );
  return `<svg class="gv-print" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 288 392" width="288" height="392" role="img" aria-label="Updraft · ${balloon ? "balloon above the mountains" : "mountains without a balloon"} · ${hour} pm">
  <defs>
    ${stops("sky", ["#214c72", "#549fb1", "#9fd6ca", "#fbe4ae", "#ffab5c"])}
    ${stops("valley", ["#e8704e", "#c84f41"])}
    ${stops("air", ["#c83f32", "#ec4129", "#f35832", "#ffb14b"], 1, 0.18)}
    ${stops("shade", ["#661b31", "#b72327", "#c3241d", "#db572f"], 1, 0)}
    ${stops("sun", ["#fff7c9", "#ffe695", "#ffc478"])}
    <pattern id="${id}-hatch" width="3" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(14)">
      <path stroke="#111b33" stroke-opacity=".3" d="M0 0V4"/>
    </pattern>
    <pattern id="${id}-grain" width="81" height="77" patternUnits="userSpaceOnUse">
      ${many(335, (i) => `<rect x="${(unit() * 81).toFixed(1)}" y="${(unit() * 77).toFixed(1)}" width="${(0.25 + unit()).toFixed(1)}" height=".75" fill="${i % 2 ? "#fff2ae" : "#381d46"}" opacity=".28"/>`)}
    </pattern>
    <clipPath id="${id}-shell"><path d="M108 40C65 40 39 72 39 107C39 149 75 169 98 198H120C140 172 179 146 179 106C179 71 152 40 108 40Z"/></clipPath>
  </defs>
  <path fill="#ffeac4" d="M0 0h288v392H0z"/>
  <svg x="8" y="8" width="272" height="376" viewBox="0 0 272 376" overflow="hidden">
    <path fill="${ref("sky")}" d="M0 0h272v224H0z"/>
    <path opacity=".27" d="M-40 73L190 4H216L-20 87M-12 92L240 10H262L-13 106M165 91L315 35L297 62Z" fill="#bde7db"/>
    <circle cx="200" cy="117" r="56" fill="${ref("sun")}"/>
    <path fill="#fff4c4" opacity=".88" d="M-20 113L20 107Q31 98 39 101Q65 85 76 99L103 106L120 106L100 109ZM151 91L190 87Q201 77 209 84L222 84Q247 66 265 77L309 79V85L242 87Z"/>
    <path fill="#ffecd0" d="M-6 141L228 124L176 132L13 142M179 98L310 89V91ZM38 77L-22 83V81Z"/>
    <path fill="#e48856" d="M0 177L45 161L77 149L101 151L134 144L155 151L190 145L226 154L245 137L281 128V276H0Z"/>
    <path fill="#f7ba76" d="M127 150L190 145L170 155L177 150L150 155M216 159L258 138L228 159L244 146Z"/>
    <path fill="${ref("valley")}" d="M-10 216L63 173L113 159L163 185L209 168L250 157L294 129V285H-10Z"/>
    <path fill="#ffd696" d="M40 201L131 185L181 181L210 168L231 165L214 172L222 171L177 186L122 189L109 198Z"/>
    <path fill="#57354d" d="M-30 112L24 142L39 139L92 178L99 180L135 197L165 209L-6 250ZM104 229L159 198L202 188L207 181L242 164L249 155L282 143V253Z"/>
    <path fill="${ref("hatch")}" d="M-5 123L95 181L169 213L-8 229ZM98 231L275 148V214Z"/>
    <path fill="#1e3547" d="M-4 146L42 172L67 186L107 206L66 214L-7 234ZM161 233L209 203L232 188L273 171V271Z"/>
    <path fill="#faab68" d="M12 229L99 202L159 196L200 199L168 203L149 210L209 214L142 261L26 266Z"/>
    <path fill="#ffe4ad" d="M74 217L171 199L164 203L134 206L142 210L85 221L164 220L131 225L56 223Z"/>
    ${many(35, (i) => pine((i * 19) % 289, 188 + (i % 7) * 4 + Math.floor(65 * Math.sin((((i * 19) % 289) / 272) * Math.PI)), 11 + unit() * 25, "#213144"))}
    <path fill="#101f32" d="M-5 186Q57 211 111 226C145 232 194 216 229 211L280 180V380H-5Z"/>
    ${many(21, (i) => pine(i % 2 ? i * 3 - 3 : 276 - i * 3, 197 + Math.floor(i * 1.85), 20 + 54 * unit(), "#101f32"))}
    ${flock(225, 106, 0.73)}${flock(237, 114, 0.47)}${flock(207, 119, 0.45)}
    ${flock(26, 94, 0.61)}${flock(36, 88, 0.45)}
    <g fill="#fff5c9" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" letter-spacing="3.6">
      <text x="137" y="22">NIGHT OWL PICTURES</text>
      <path d="M25 18h18m184 0h20" stroke="#ffe9bb"/>
    </g>
    <g class="gv-balloon" opacity="${balloon ? 1 : 0}">
    ${ropes}
    <g clip-path="url(#${id}-shell)">
      <path fill="${ref("air")}" d="M33 34h156v172H33z"/>
      <path fill="${ref("shade")}" d="M108 39C67 55 56 154 106 198H93Q-25 75 108 39ZM109 39C81 65 86 158 108 198H120C96 136 101 66 109 39Z"/>
      <path fill="#ffdf9d" d="M108 39C50 46 45 144 103 196H98C26 129 31 63 108 39M110 39C146 55 159 133 114 201H119C179 128 169 45 110 39"/>
      <path fill="#8e2525" d="M108 39C162 42 192 128 122 197H130Q233 63 108 39"/>
      <path fill="#fff1b6" d="M110 39C133 64 130 156 110 200H113C144 142 152 58 110 39"/>
      <path fill="#301e32" opacity=".42" d="M35 96Q52 167 99 176Q148 188 186 105L158 206H62Z"/>
      <path fill="#ffd570" d="M30 102Q100 139 188 103V115Q107 152 30 113ZM34 122Q105 157 186 122V125Q105 160 34 125Z"/>
      <path fill="${ref("hatch")}" d="M35 56L62 34L49 78Q35 148 118 205H38Z"/>
      <path fill="#402033" d="M89 192h40v8H89z"/>
    </g>
    <path d="M101 202h16l-2 12h-12Z" fill="#3a2332"/>
    <path d="M100 201h18v3h-18Z" fill="#ea6339"/>
    <path d="M106 205h2v7h-2zM111 205h2v7h-2z" fill="#efa558"/>
    <path d="M97 41Q108 36 119 41" fill="#462136"/>
    </g>
    <g text-anchor="middle" fill="#ffefc4">
    <text x="137" y="268" font-size="43" font-weight="900" letter-spacing="-1.25" font-family="Georgia,serif" textLength="235" lengthAdjust="spacingAndGlyphs">UPDRAFT</text>
    <path d="M19 285H253M19 353H253" stroke="#e7a85c" stroke-width="1.2"/>
    <text x="69" y="309" font-size="11" font-family="Arial,sans-serif" font-weight="bold" letter-spacing="2.7">FRIDAY</text>
    <text x="68" y="337" font-size="23" font-family="Georgia,serif" font-weight="bold">JUL 17</text>
    <path d="M123 298V341" stroke="#978463"/>
    <text class="gv-hour" x="190" y="333" fill="#ffd268" font-size="38" font-weight="bold" font-family="Georgia,serif">${hour} PM</text>
    <path d="M118 363l4 -4v8ZM127 363l4 -4v8ZM141 359l4 4 -4 4ZM150 359l4 4 -4 4Z"/>
    </g>
    <path d="M0 0H272V376H0Z" fill="${ref("grain")}"/>
  </svg></svg>`;
}
