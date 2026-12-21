"use strict";
function postScene(answer) {
  const receipt = (x, y, n, sun, angle) => {
    const ink = sun ? "#0c5955" : "#2b345a";
    return `<g transform="translate(${x} ${y}) rotate(${angle} 132 23)">
      <rect width="264" height="47" y="4" rx="7" fill="#40211b" opacity=".28"/>
      <rect width="264" height="47" rx="6" fill="#fff5d9"/>
      <path d="M8 3v41M199 3v41" stroke="#c4af8d" stroke-width="2" stroke-dasharray="3 4"/>
      <use href="#${sun ? "sun" : "moon"}" x="34" y="23"/>
      <text x="59" y="31" font-size="23" fill="${ink}" font-weight="600">${sun ? "Sun" : "Moon"}</text>
      <text x="137" y="31" font-size="22" fill="${ink}">${sun ? "East" : "West"}</text>
      <g transform="translate(230 23) rotate(${sun ? -10 : 8})"><circle r="17" fill="none" stroke="${ink}" stroke-width="2"/>
      <text x="0" y="8" text-anchor="middle" font-size="23" font-weight="bold" fill="${ink}">${sun ? "A" : "B"}</text></g>
    </g>`;
  };
  const slot = (x, a) => {
    const target = a ? "#147674" : "#35385e";
    return `<g transform="translate(${x} 41)">
      <rect width="263" height="134" rx="15" fill="#1a292c" stroke="#fead75" stroke-width="3"/>
      <rect x="9" y="7" width="245" height="117" rx="9" fill="${target}"/>
      <path fill="#0b2228" d="M21 25h221v44H21z"/>
      <path fill="#061b1a" d="M21 25h221v10H21z"/>
      <g transform="translate(49 27)">
      ${answer && !a ? `<g class="delivered"><rect x="13" y="9" width="158" height="32" rx="3" fill="#ffedbb"/><path d="m14 10 78 34 77-34" fill="#fffaf0" stroke="#c9906a" stroke-width="2"/><use href="#moon" x="140" y="26"/></g>` : ""}
      </g>
      <path stroke="#e5b777" d="M20 69H243" stroke-width="3"/>
      <rect x="50" y="80" rx="4" width="163" height="36" fill="#ffdaa0" stroke="#8a4b34" stroke-width="3"/>
      <circle cx="63" cy="98" r="4" fill="#774032"/><circle cx="199" cy="98" r="4" fill="#774032"/>
      <text x="131" y="107" text-anchor="middle" fill="#182e34" font-size="27" font-weight="700">Desk ${a ? "A" : "B"}</text>
    </g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 652 546" role="img" aria-label="Two desks. Four old receipts. Sun, East went to desk A twice. Moon, West went to desk B twice. The new letter bears a Moon seal and the word East.${answer ? " The model sent it to B. Its address belongs to A." : ""}">
  <defs>
    <g id="moon"><circle r="17" fill="#2b345a"/><path d="M2-12a12 12 0 1 0 10 15A11 11 0 0 1 2-12Z" fill="#fbe6a2"/><path d="M8-12 9-8 13-7 9-6 8-2 7-6 3-7 7-8Z" fill="#fffbd0"/></g>
    <g id="sun"><circle r="17" fill="#ffcc56"/><circle r="7" fill="#b5461c"/><path d="M0-14v5M0 14V9M-14 0h5M14 0H9M-10-10l4 4M10 10 6 6M10-10 6-6M-10 10l4-4" stroke="#b5461c" stroke-width="2.7"/></g>
    <linearGradient id="wood" x2=".1" y2="1"><stop stop-color="#ce7953"/><stop offset="1" stop-color="#8c4d35"/></linearGradient>
    <pattern id="grain" width="227" height="56" patternUnits="userSpaceOnUse"><path d="M-4 11q67 6 144 0t91 0M-1 36q31-4 59 0t72 1 110-1M12 28q54-1 86 0t49 0M142 8q50-4 78 0" fill="none" stroke="#763b29" stroke-width="2" opacity=".46"/></pattern>
    <pattern id="trim" patternUnits="userSpaceOnUse" width="56" height="13"><path fill="#c8503f" d="M10 0h17L17 13H0Z"/><path fill="#164952" d="M38 0h17L45 13H28Z"/></pattern>
  </defs>
  <rect width="652" height="546" fill="url(#wood)"/><rect width="652" height="546" fill="url(#grain)"/>
  <rect width="652" height="207" y="-12" fill="#733921"/>
  <rect x="10" y="12" width="632" height="175" rx="10" fill="#b8613e"/>
  <path d="M326 25v153M15 31h621" stroke="#813e26" stroke-width="4"/>
  <path d="M0 196H652" stroke="#ffbb79" stroke-width="6"/>
  <path d="M12 24H640" stroke="#d0915c" stroke-width="4"/>
  ${slot(38, true)}${slot(350, false)}
  <rect x="19" y="214" width="614" height="315" rx="15" fill="#132f2f" opacity=".46"/>
  <rect x="19" y="209" width="614" height="314" rx="15" fill="#124e4c"/>
  <rect x="26" y="216" width="600" height="300" rx="12" fill="none" stroke="#a7bf90" stroke-dasharray="4 5" stroke-width="1.5"/>
  <g fill="#fff1c5" font-weight="550" font-size="21">
    <text x="49" y="256">Old receipts</text><text x="363" y="256">${answer ? "Delivery report" : "Today’s letter"}</text>
  </g>
  <path d="M327 244v247" fill="none" stroke="#52817b" stroke-width="2"/>
  ${receipt(43, 273, 1, true, -2)}${receipt(47, 331, 2, false, 1.3)}${receipt(45, 390, 3, true, -0.6)}${receipt(43, 448, 4, false, 1)}
  <g transform="translate(354 282) rotate(4 120 85)">
    <rect width="247" height="177" rx="8" y="8" x="3" fill="#0a302f"/>
    <rect width="247" height="177" rx="6" fill="#fff3cd"/>
    <rect width="247" height="13" y="2" fill="url(#trim)"/>
    <rect width="247" height="13" y="162" fill="url(#trim)"/>
    <g transform="translate(191 59)"><rect x="-35" y="-37" width="70" height="73" fill="#7eafac" stroke="#e4c78b" stroke-dasharray="3 4" stroke-width="4"/><g transform="scale(1.55)"><use href="#moon"/></g></g>
    <path d="M20 32h53M20 41h73M20 50h41" stroke="#bca379" stroke-width="3" stroke-linecap="round"/>
    <text x="24" y="93" font-size="35" font-family="Georgia,serif" fill="#122f33" font-weight="600" font-style="italic">East</text>
    <path d="M21 103H130M21 145H219" fill="none" stroke="#bfa773" stroke-width="2"/>
    <text x="24" y="134" fill="#303d5d" font-size="23">Moon seal</text>
  </g>
  ${
    answer
      ? `<g transform="translate(408 457) rotate(-6 95 16)"><rect width="184" height="42" rx="6" fill="#ffd2aa" stroke="#a53923" stroke-width="3"/>
  <text x="92" text-anchor="middle" y="29" fill="#88341a" font-size="24" font-weight="650">Return to A</text></g>`
      : `<text x="478" y="494" font-size="21" fill="#c9e9d8" text-anchor="middle">Which desk?</text>`
  }
  </svg>`;
}
