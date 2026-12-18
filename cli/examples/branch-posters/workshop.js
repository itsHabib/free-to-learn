// The page supplies the artwork, drafts and lifecycle of the band's choice.
// The small decision that transfers from the cinema lives in mix.js.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const base = Object.freeze({ city: "Kyoto", ink: "blue" });
  const promoter = Object.freeze({ city: "Oslo", ink: "blue" });
  const designer = (city) => Object.freeze({ city, ink: "gold" });
  let city = base.city,
    picked = null,
    worked = false;
  let svg = "";

  // Every print has its own pattern IDs. The download is a single SVG
  // with its paper, spot colors and lettering, ready to open offline.
  function print({ city, ink }, key) {
    const blue = ink === "blue";
    const dark = "#111b31",
      paper = "#fff0cf";
    const spot = blue ? "#7ed6fc" : "#ffc447";
    const highlight = blue ? "#b2e3ff" : "#ffda6a";
    const shadow = blue ? "#3987d6" : "#ef762f";
    const accent = blue ? "#fa8090" : "#d04131";
    const text = (word, y, size, width, fill = dark, sp = 0) =>
      `<text x="160" y="${y}" font-size="${size}" fill="${fill}" letter-spacing="${sp}"
       font-weight="900" textLength="${width}" lengthAdjust="spacingAndGlyphs">${word}</text>`;
    function spark(x, y, s) {
      return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13"/>`;
    }
    const wing = `<path d="M4 8Q39 -48 134 -77L119 -52L102 -44L114 -44L96 -26L69 -18L86 -17L72 -6L48 0L59 3L45 11L21 15L9 22Z"/>
       <path d="M11 8Q51 -37 122 -65L111 -55Q55 -32 11 8M19 8Q45 -16 96 -34L85 -25L19 8M26 8L65 -10L54 -2Z" fill="${spot}"/>`;
    const horizon = Array.from(
      { length: 11 },
      (_, i) =>
        `<rect x="12" y="${274 + i * 5}" width="296" height="${1 + i * 0.32}" fill="${dark}"/>`,
    ).join("");
    const ripples = Array.from(
      { length: 31 },
      (_, i) =>
        `<rect x="${123 + ((i * 37) % 52)}" y="${276 + ((i * 7) % 49)}" width="${6 + ((i * 11) % 32)}" height="2" fill="${paper}"/>`,
    ).join("");
    const stars = [
      [32, 136, 1.3],
      [82, 146, 0.7],
      [231, 134, 0.83],
      [274, 148, 1.5],
      [246, 225, 1.5],
      [78, 232, 1.2],
      [42, 226, 0.72],
      [104, 130, 0.43],
      [264, 247, 0.5],
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 424" width="640" height="848"
            role="img" aria-label="Midnight Radio in ${city}, printed in ${ink}"
            text-anchor="middle" font-family="Arial Black, Impact, Arial, sans-serif">
      <defs>
       <pattern id="grain-${key}" width="3.8" height="3.8" patternTransform="rotate(21)" patternUnits="userSpaceOnUse"><circle cx="1.9" cy="1.9" r=".74" fill="${dark}"/></pattern>
       <pattern id="haze-${key}" width="3" height="4" patternUnits="userSpaceOnUse"><rect width="3" height="1.6" fill="${paper}"/></pattern>
       <clipPath id="disk-${key}"><circle cx="160" cy="198" r="76"/></clipPath>
      </defs>
      <rect width="320" height="424" fill="${spot}"/>
      <rect x="10" y="10" width="300" height="404" stroke="${dark}" stroke-width="4" fill="none"/>
      <rect x="12" y="12" width="296" height="29" fill="${dark}"/>
      ${text("MIDNIGHT  RADIO", 33, 18, 204, spot, 2)}
      <g fill="${paper}">${spark(32, 26, 0.69)}${spark(288, 26, 0.69)}</g>
      ${text(city.toUpperCase(), 111, 86, 278)}
      <rect x="12" y="120" width="296" height="156" fill="${highlight}"/>
      <rect x="12" y="120" width="296" height="156" fill="url(#grain-${key})" opacity=".42"/>
      <g fill="none" stroke="${dark}" opacity=".68">
       ${Array.from({ length: 5 }, (_, i) => `<path d="M${78 - i * 6} 198a${82 + i * 6} ${82 + i * 6} 0 0 1 ${54 + i * 2} -77M${242 + i * 6} 198a${82 + i * 6} ${82 + i * 6} 0 0 0 ${-54 - i * 2} -77" />`).join("")}
      </g>
      <circle cx="160" cy="198" r="77" fill="${shadow}"/>
      <g clip-path="url(#disk-${key})"><rect x="70" y="130" width="180" height="149" fill="url(#haze-${key})"/>
       <circle cx="160" cy="199" r="61" fill="${accent}"/>
       ${Array.from({ length: 10 }, (_, i) => `<rect x="95" y="${211 + i * 5}" width="130" height="${1 + i * 0.24}" fill="${spot}"/>`).join("")}
      </g>
      <g fill="${dark}">
       ${stars.map((s) => spark(...s)).join("")}
       <path d="M12 277v-34l18 13 21 -13 20 20 36 -26 53 40 51 -33 25 15 18 -4 28 -25 26 12v35Z"/>
       <path fill="${shadow}" d="M12 271l49 -8 26 4 19 -13 29 15 32 3 44 -16 34 14 63 -13v22H12Z"/>
       ${horizon}
       ${ripples}
       <g transform="translate(160 225)">
         <path d="M-18 2L-10 -6L-9 -23Q-8 -36 0 -38Q7 -37 8 -31L20 -26L10 -24L13 6L5 25L16 56L0 38L-17 56L-6 24Z"/>
         ${wing}<g transform="scale(-1 1)">${wing}</g>
         <circle cx="3" cy="-31" r="1.65" fill="${paper}"/>
         <path d="M-5 -22Q0 -16 6 -23Q4 -9 0 3Q-3 -9 -5 -22" fill="${paper}"/>
       </g>
      </g>
      <rect x="12" y="322" width="296" height="50" fill="${dark}"/>
      ${text("AFTER  DARK", 360, 39, 262, spot)}
      ${text("ONE NIGHT   /   LIVE SET", 397, 14, 239, dark, 1.8)}
      <rect width="320" height="424" fill="url(#grain-${key})" opacity=".12"/>
    </svg>`;
  }

  function render() {
    const art = designer(city);
    const conflict = city === "Lima";
    $("art").innerHTML = print(art, "art");
    $("by-art").textContent = city + " · Gold";
    all("[data-city]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.city === city),
    );
    all("[data-worked]").forEach((b) =>
      b.setAttribute("aria-pressed", worked === (b.dataset.worked === "yes")),
    );
    $("hold").hidden = true;
    $("print").hidden = true;
    $("print").replaceChildren();
    $("save").hidden = true;
    $("again").hidden = true;
    svg = "";
    let result;
    try {
      const mix = worked ? workedPoster : mixPoster;
      const { city, ink } = mix(base, art, promoter, picked);
      if (
        ![null, "Lima", "Kyoto", "Oslo"].includes(city) ||
        !["blue", "gold"].includes(ink)
      )
        throw Error();
      result = { city, ink };
    } catch {
      $("message").textContent =
        "Check mix.js. Return a city or null and an ink color. You can still try the AI reply.";
      $("print").hidden = false;
      $("print").textContent = "Check your file";
      return;
    }
    const expected = conflict ? picked : "Oslo";
    const correct = result.city === expected && result.ink === "gold";
    const unasked = conflict && !picked;
    if (unasked) {
      $("hold").hidden = false;
      if (!correct) {
        $("message").textContent =
          "This file tried to print " +
          (result.city || "no city") +
          " in " +
          result.ink +
          ". The band hasn’t chosen yet.";
        return;
      }
      $("message").textContent =
        "Lima and Oslo disagree. The city is open. The gold stays.";
      return;
    }
    if (conflict) $("again").hidden = false;
    if (!result.city) {
      $("print").hidden = false;
      $("print").textContent = "Still waiting";
      $("message").textContent =
        "This file still needs a city. Check how it handles the band’s choice or two matching edits.";
      return;
    }
    svg = print(result, "sheet");
    $("print").innerHTML = svg;
    $("print").hidden = false;
    $("save").hidden = !correct;
    const cityInk = result.city + " in " + result.ink + ". ";
    $("message").textContent =
      cityInk +
      (!correct
        ? result.ink !== "gold"
          ? "The designer’s gold is missing."
          : "Check the city against the drafts and the band’s choice."
        : conflict
          ? "The band decided. Try a different draft."
          : city === "Oslo"
            ? "Both chose Oslo. No question needed."
            : "Both edits survived. Now try Lima.");
  }
  function choose() {
    picked = null;
    render();
  }
  $("place").innerHTML = print(promoter, "promoter");
  for (const b of all("[data-city]"))
    b.onclick = () => {
      if (city === b.dataset.city) return;
      city = b.dataset.city;
      choose();
    };
  for (const b of all("[data-worked]"))
    b.onclick = () => {
      worked = b.dataset.worked === "yes";
      render();
    };
  for (const b of all("[data-pick]"))
    b.onclick = () => {
      picked = b.dataset.pick;
      render();
      $("again").focus({ preventScroll: true });
    };
  $("again").onclick = () => {
    choose();
    all("[data-pick]")[0].focus({ preventScroll: true });
  };
  $("save").onclick = () => {
    if (!svg) return;
    const url = URL.createObjectURL(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "Midnight-Radio-" + (picked || "Oslo") + ".svg";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  render();
})();
