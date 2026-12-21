"use strict";

// One illustration per button. The button name remains plain text.
function bonbon(id) {
  const recipes = {
    cocoa: ["#b87952", "#693322", "#311518", "#170e14"],
    pistachio: ["#eef7ae", "#bdd46b", "#607732", "#3d4827"],
    cherry: ["#ff956d", "#dc313d", "#8e0e21", "#4b1022"],
    almond: ["#fffce4", "#ffdfa6", "#b96738", "#673629"],
    lemon: ["#fff2a2", "#ffcc43", "#d57426", "#78311a"],
    mint: ["#80dfc6", "#48ba9c", "#155954", "#163433"]
  };
  const [light, middle, shadow, base] = recipes[id];
  const coat = "url(#" + id + "-glaze)";
  const edge = "url(#" + id + "-edge)";

  const cocoa = `
    <circle cx="100" cy="104" r="78" fill="${base}"/>
    <circle cx="100" cy="98" r="76" fill="${coat}"/>
    <path fill="#fff8dc" opacity=".22" d="M38 98Q52 39 105 39Q73 22 42 55Q28 77 38 98Z"/>
    <path d="M52 151Q139 186 159 85Q173 139 110 164Q74 172 52 151" fill="#180a09" opacity=".46"/>
    <g transform="rotate(-36 100 100)" fill="none" stroke-linecap="round">
      <path d="M32 71Q67 40 141 46T45 89Q-14 116 137 90T49 144Q18 160 132 147" stroke="#31150e" stroke-width="11"/>
      <path d="M32 68Q67 37 141 43T45 86Q-14 113 137 87T49 141Q18 157 132 144" stroke="#d68944" stroke-width="8"/>
      <path d="M32 66Q67 35 141 41T45 84Q-14 111 137 85T49 139Q18 155 132 142" stroke="#ffe7a2" stroke-width="2.5"/>
    </g>`;
  const pistachio = `
    <g transform="rotate(-10 100 100)">
      <rect x="30" y="35" width="140" height="139" rx="31" fill="#472115"/>
      <rect x="30" y="29" width="140" height="138" rx="31" fill="${edge}"/>
      <rect x="33" y="24" width="134" height="132" rx="29" fill="${coat}"/>
      <path d="M41 81Q35 35 67 33H131L51 46Z" fill="#ffffde" opacity=".58"/>
      <path d="M44 130Q82 147 151 114L144 138Q65 159 44 130Z" fill="${base}" opacity=".3"/>
      <path d="M42 71L134 147M55 51L151 131M71 35L157 109" fill="none" stroke="#fff7cc" stroke-width="6" stroke-linecap="round"/>
      <g stroke="#6d6834" stroke-width="3" stroke-linejoin="round">
        <path fill="#789123" d="M67 74l15 -13 10 10 -14 22ZM102 115l15 -22 17 8 -14 21Z"/>
        <path fill="#c0d345" d="M109 61L137 72 125 86 99 75ZM70 101l23 -8 8 27 -23 -4Z"/>
        <path fill="#597233" d="M93 78l14 9 -9 13 -12 -4Z"/>
      </g>
      <path d="M71 77l11 -11m32 1 13 7m-49 29 11 -2m23 9 8 -10" stroke="#f4e998" stroke-width="5"/>
    </g>`;
  const heart = "M100 177Q87 167 43 118C8 76 20 28 61 28Q84 28 100 53Q120 21 151 31C184 42 195 78 161 119Q130 154 100 177Z";
  const cherry = `
    <path d="${heart}" fill="${base}" transform="translate(0 6)"/>
    <path d="${heart}" fill="${coat}"/>
    <path d="M31 76Q33 42 54 39Q76 34 84 52Q51 40 31 76" fill="#ffe6bb" opacity=".87"/>
    <path d="M111 54C134 25 166 43 166 64Q144 44 111 54" fill="#ffb898" opacity=".72"/>
    <path d="M36 96Q87 151 140 114L100 162Z" fill="#6b0f26" opacity=".53"/>
    <ellipse cx="48" cy="76" rx="10" ry="6" transform="rotate(-50 48 76)" fill="#ffeab9" opacity=".55"/>
    <path fill="#ffe79d" d="M115 81l17 -8 5 10 -13 10 -3 -7ZM146 63l6 3 -3 8 -8 -5ZM101 105l8 -11 6 10 -7 7Z"/>
    <circle fill="#ffdd72" cx="93" cy="118" r="4"/>`;
  const almond = `
    <circle cx="100" cy="105" r="75" fill="${base}"/>
    <circle cx="100" cy="100" r="75" fill="${coat}"/>
    ${Array.from({ length: 15 }, (_, n) =>
      '<ellipse cx="100" cy="57" rx="14.5" ry="35" transform="rotate(' + n * 24 + ' 100 100)" fill="' + coat + '"/>'
    ).join("")}
    <circle cx="100" cy="99" r="53" fill="${coat}"/>
    <g transform="rotate(28 100 100)">
      <path d="M100 49Q157 95 121 138Q101 160 77 140Q43 98 100 49Z" fill="#8b4529"/>
      <path d="M100 49Q144 94 112 135Q96 147 77 131Q56 92 100 49Z" fill="#c9783c"/>
      <path d="M94 63Q68 91 84 127M103 61Q129 95 106 134M100 77Q91 97 95 133" fill="none" stroke="#f2a965" stroke-linecap="round" stroke-width="4"/>
    </g>`;
  const lemon = `
    <g transform="rotate(13 100 100)">
      <rect x="31" y="38" width="139" height="139" rx="28" fill="${base}"/>
      <rect x="31" y="26" width="139" height="141" rx="28" fill="${edge}"/>
      <rect x="36" y="24" width="128" height="131" rx="23" fill="${coat}"/>
      <path d="M45 111V47L70 32H129Q54 39 45 111Z" fill="#fffbd1"/>
      <circle cx="103" cy="92" r="48" fill="#e38c28"/>
      <circle cx="101" cy="89" r="47" fill="#ffef99"/>
      <circle cx="101" cy="89" r="38" fill="#ffb21e"/>
      <path d="M101 51V127M63 89H139M74 62L128 116M74 116L128 62" stroke="#fff6b7" stroke-width="5"/>
      <circle cx="101" cy="89" r="8" fill="#ffef99"/>
      <path d="M112 60l10 6m-14 45 6 -7M76 89l10 -11" stroke="#fffbe3" stroke-width="5" stroke-linecap="round"/>
    </g>`;
  const mint = `
    <circle cx="100" cy="104" r="78" fill="#39181b"/>
    <circle cx="100" cy="98" r="77" fill="${edge}"/>
    <circle cx="100" cy="95" r="71" fill="${coat}"/>
    <path d="M61 50Q87 18 128 43M44 89C26 136 97 155 127 130C156 105 147 66 110 65Q80 62 70 91Q67 119 94 119Q117 115 111 96"
      stroke="#104339" stroke-width="17" opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="M57 46Q82 18 125 38M41 85C23 132 94 151 124 126C153 101 144 62 107 61Q77 58 67 87Q64 115 91 115Q114 111 108 92"
      stroke="#c7f8e2" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M52 45Q80 34 97 54Q107 73 93 96Q54 93 52 45" fill="#1b7153"/>
    <path d="M94 94Q91 45 153 41Q157 88 94 94" fill="#59962e"/>
    <path d="M61 52L95 95L143 50M74 69L75 59M116 74L119 58M128 64L142 64" stroke="#b4e873" stroke-width="4" fill="none"/>`;
  const drawings = { cocoa, pistachio, cherry, almond, lemon, mint };
  const cup = document.createElement("span");
  cup.className = "cup";
  cup.setAttribute("aria-hidden", "true");
  cup.innerHTML = `<svg viewBox="0 0 200 200" focusable="false">
    <defs>
      <radialGradient id="${id}-glaze" cx=".32" cy=".22" r=".85">
        <stop stop-color="${light}"/>
        <stop offset=".44" stop-color="${middle}"/>
        <stop offset=".85" stop-color="${shadow}"/>
        <stop offset="1" stop-color="${base}"/>
      </radialGradient>
      <linearGradient id="${id}-edge" x1=".05" y1=".1" x2=".95" y2=".85">
        <stop stop-color="${middle}"/>
        <stop offset=".24" stop-color="${shadow}"/>
        <stop offset=".55" stop-color="${middle}"/>
        <stop offset="1" stop-color="${base}"/>
      </linearGradient>
    </defs>
    ${drawings[id]}
  </svg>`;
  return cup;
}
