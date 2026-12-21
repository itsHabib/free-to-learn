// Mechanical picture-book SVG River Stage for Tack's River.
// Code-drawn wind-up beaver Tack (folding-ruler tail, spinning brass key, baker's apron,
// 6 golden pancakes), patterned slate-teal water, nailed oak planks, fork-wielding frog island,
// origami rescue boat, and unmistakable brass bell pier with hungry family silhouettes.

import { UI_TEXT } from "./labels.mjs";

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function drawPancakeStack(cx, cy, scale = 1) {
  let out = `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale})">`;
  // Brass serving plate
  out += `<ellipse cx="0" cy="4" rx="17" ry="4.2" fill="#C98A2C" stroke="#5A3918" stroke-width="1.4"/>`;
  for (let i = 0; i < 6; i++) {
    const y = 1 - i * 3.1;
    out += `<ellipse cx="0" cy="${y.toFixed(1)}" rx="13.5" ry="3.3" fill="#E39B38" stroke="#6E4119" stroke-width="1.1"/>`;
    out += `<ellipse cx="0" cy="${(y - 0.6).toFixed(1)}" rx="11.5" ry="2.1" fill="#F4C15D"/>`;
  }
  // Melting butter square on top
  out += `<rect x="-4.5" y="-18.5" width="9" height="4.5" rx="1.2" fill="#FFF3B0" stroke="#8C5E1A" stroke-width="1"/>`;
  out += `</g>`;
  return out;
}

function drawOrigamiBoat(cx, cy, withPancakes = false) {
  let out = `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">`;
  out += `<polygon points="-24,4 24,4 16,16 -16,16" fill="#FBF4E2" stroke="#5A3E28" stroke-width="1.6"/>`;
  out += `<polygon points="-14,4 0,-12 0,4" fill="#FFFDF7" stroke="#5A3E28" stroke-width="1.4"/>`;
  out += `<polygon points="0,4 0,-9 13,4" fill="#F0DFC0" stroke="#5A3E28" stroke-width="1.4"/>`;
  out += `<line x1="-18" y1="10" x2="18" y2="10" stroke="#D96B27" stroke-width="2.2"/>`;
  if (withPancakes) {
    out += drawPancakeStack(0, -3, 0.78);
  }
  out += `</g>`;
  return out;
}

function drawFrog(cx, cy, mode, ribbitText) {
  // mode: "idle" | "feast" | "cheer"
  let out = `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">`;
  // Lily pad under frog
  out += `<ellipse cx="0" cy="15" rx="22" ry="6.5" fill="#4C8531" stroke="#284B18" stroke-width="1.4"/>`;
  out += `<path d="M 0 15 L 18 12" stroke="#284B18" stroke-width="1.4"/>`;

  if (mode === "idle") {
    // Tiny brass fork peeking discreetly from under the lily pad edge
    out += `<g transform="translate(15, 13) rotate(18)">
      <line x1="0" y1="0" x2="9" y2="0" stroke="#C98A2C" stroke-width="1.8"/>
      <line x1="9" y1="-2.5" x2="13" y2="-2.5" stroke="#C98A2C" stroke-width="1.3"/>
      <line x1="9" y1="0" x2="13" y2="0" stroke="#C98A2C" stroke-width="1.3"/>
      <line x1="9" y1="2.5" x2="13" y2="2.5" stroke="#C98A2C" stroke-width="1.3"/>
    </g>`;
  }

  // Frog body & hind legs
  out += `<ellipse cx="-10" cy="10" rx="6.5" ry="4.5" fill="#5CA43B" stroke="#244715" stroke-width="1.4"/>`;
  out += `<ellipse cx="10" cy="10" rx="6.5" ry="4.5" fill="#5CA43B" stroke="#244715" stroke-width="1.4"/>`;
  out += `<ellipse cx="0" cy="5" rx="13" ry="11" fill="#6AB845" stroke="#244715" stroke-width="1.5"/>`;
  out += `<ellipse cx="0" cy="7" rx="8.5" ry="7" fill="#DDF0B5"/>`;

  // Big frog eyes
  out += `<circle cx="-6.5" cy="-6" r="5" fill="#6AB845" stroke="#244715" stroke-width="1.4"/>`;
  out += `<circle cx="6.5" cy="-6" r="5" fill="#6AB845" stroke="#244715" stroke-width="1.4"/>`;
  out += `<circle cx="-6.5" cy="-6" r="3" fill="#FFFDF7"/>`;
  out += `<circle cx="6.5" cy="-6" r="3" fill="#FFFDF7"/>`;
  out += `<circle cx="-5.8" cy="-6" r="1.6" fill="#1D221B"/>`;
  out += `<circle cx="7.2" cy="-6" r="1.6" fill="#1D221B"/>`;

  if (mode === "feast") {
    // White bib napkin tied on frog's chest + raised shiny brass fork + 6 pancakes + burp bubble!
    out += `<polygon points="-7,2 7,2 4,12 -4,12" fill="#FFFDF8" stroke="#6B6257" stroke-width="1.1"/>`;
    out += `<path d="M -5 -1 Q 0 4 5 -1" fill="none" stroke="#244715" stroke-width="1.6" stroke-linecap="round"/>`;
    // Raised 3-prong brass fork in right hand
    out += `<g transform="translate(15, -4)">
      <line x1="0" y1="10" x2="0" y2="-6" stroke="#C98A2C" stroke-width="2.2"/>
      <line x1="-3.2" y1="-6" x2="3.2" y2="-6" stroke="#C98A2C" stroke-width="1.8"/>
      <line x1="-3.2" y1="-6" x2="-3.2" y2="-12" stroke="#C98A2C" stroke-width="1.5"/>
      <line x1="0" y1="-6" x2="0" y2="-12" stroke="#C98A2C" stroke-width="1.5"/>
      <line x1="3.2" y1="-6" x2="3.2" y2="-12" stroke="#C98A2C" stroke-width="1.5"/>
    </g>`;
    out += drawPancakeStack(-16, 10, 0.76);
    out += `<g transform="translate(0, -28)">
      <rect x="-44" y="-13" width="88" height="20" rx="9" fill="#FFFDF7" stroke="#5A3918" stroke-width="1.4"/>
      <polygon points="-4,7 4,7 0,13" fill="#FFFDF7" stroke="#5A3918" stroke-width="1.2"/>
      <text x="0" y="1" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2A4A18">${esc(ribbitText)}</text>
    </g>`;
  } else if (mode === "cheer") {
    // Frog folds napkin into a cheerful little flag & receives 1 shared epilogue pancake!
    out += `<path d="M -4 -1 Q 0 3 4 -1" fill="none" stroke="#244715" stroke-width="1.5" stroke-linecap="round"/>`;
    out += `<line x1="13" y1="6" x2="17" y2="-14" stroke="#6E472B" stroke-width="1.8"/>`;
    out += `<polygon points="17,-14 30,-10 17,-5" fill="#FFFDF8" stroke="#6B6257" stroke-width="1.2"/>`;
    out += `<ellipse cx="-14" cy="13" rx="7" ry="2.4" fill="#E39B38" stroke="#6E4119" stroke-width="1"/>`;
  } else {
    out += `<path d="M -4 -1 Q 0 1.5 4 -1" fill="none" stroke="#244715" stroke-width="1.4" stroke-linecap="round"/>`;
  }

  out += `</g>`;
  return out;
}

function drawTack(cx, cy, { keyAngle = 0, carryingPancakes = true, inWater = false, bonked = false }) {
  const tilt = bonked ? -9 : inWater ? 6 : 0;
  let out = `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt})">`;

  if (inWater) {
    // Buoyant orange-and-cream lifebuoy ring / origami boat around Tack
    out += `<ellipse cx="0" cy="18" rx="26" ry="8" fill="#F27D3B" stroke="#5A2D12" stroke-width="1.6"/>`;
    out += `<ellipse cx="0" cy="18" rx="16" ry="4.5" fill="#FAF6EC" stroke="#5A2D12" stroke-width="1.2"/>`;
  }

  // Flat folding-ruler beaver tail with ruler tick marks!
  out += `<g transform="translate(-17, 13) rotate(-10)">
    <rect x="-24" y="-5.5" width="24" height="11" rx="5.5" fill="#6E472B" stroke="#2C1B0E" stroke-width="1.5"/>
    <line x1="-19" y1="-5" x2="-19" y2="-1" stroke="#E5C07B" stroke-width="1.2"/>
    <line x1="-14" y1="-5" x2="-14" y2="0" stroke="#E5C07B" stroke-width="1.2"/>
    <line x1="-9" y1="-5" x2="-9" y2="-1" stroke="#E5C07B" stroke-width="1.2"/>
    <line x1="-4" y1="-5" x2="-4" y2="0" stroke="#E5C07B" stroke-width="1.2"/>
    <circle cx="-2" cy="0" r="1.8" fill="#D69E2E"/>
  </g>`;

  // Spinning brass wind-up key on Tack's back
  out += `<g transform="translate(-15, -6)">
    <rect x="-3" y="-2" width="7" height="4" fill="#B7791F" stroke="#3D260B" stroke-width="1.2"/>
    <g transform="translate(-6, 0) rotate(${keyAngle})">
      <circle cx="0" cy="-6" r="5" fill="none" stroke="#D69E2E" stroke-width="2.6"/>
      <circle cx="0" cy="6" r="5" fill="none" stroke="#D69E2E" stroke-width="2.6"/>
      <circle cx="0" cy="0" r="2.4" fill="#8C5E1A"/>
    </g>
  </g>`;

  // Feet
  if (!inWater) {
    out += `<ellipse cx="-6" cy="21" rx="6.5" ry="3.2" fill="#4A2E1B" stroke="#23150B" stroke-width="1.3"/>`;
    out += `<ellipse cx="7" cy="21" rx="6.5" ry="3.2" fill="#4A2E1B" stroke="#23150B" stroke-width="1.3"/>`;
  }

  // Walnut beaver body
  out += `<ellipse cx="0" cy="4" rx="16" ry="17" fill="#8C5835" stroke="#2C1B0E" stroke-width="1.6"/>`;

  // Crisp cream baker's apron
  out += `<path d="M -9 -2 L 11 -2 L 13 17 Q 2 20 -9 17 Z" fill="#FFFDF7" stroke="#5C4E3E" stroke-width="1.3"/>`;
  out += `<line x1="-14" y1="3" x2="-9" y2="3" stroke="#FFFDF7" stroke-width="2"/>`;
  // Brass joint rivet on shoulder
  out += `<circle cx="-3" cy="3" r="2.2" fill="#D69E2E" stroke="#4A2E1B" stroke-width="1"/>`;

  // Beaver head, round ear, bright eye, nose & signature white tooth
  out += `<circle cx="3" cy="-14" r="11.5" fill="#9A633D" stroke="#2C1B0E" stroke-width="1.6"/>`;
  out += `<circle cx="-4" cy="-23" r="4.2" fill="#7A4B2A" stroke="#2C1B0E" stroke-width="1.4"/>`;
  out += `<circle cx="7.5" cy="-16.5" r="2.4" fill="#1E1812"/>`;
  out += `<circle cx="8.2" cy="-17.2" r="0.8" fill="#FFFFFF"/>`;
  out += `<ellipse cx="14" cy="-13" rx="3" ry="2.2" fill="#3B2314"/>`;
  out += `<rect x="10.5" y="-10" width="3.6" height="4.2" rx="0.8" fill="#FFFFFF" stroke="#3B2314" stroke-width="1"/>`;

  // Baker's cap
  out += `<path d="M -7 -22 Q 2 -33 11 -22 Z" fill="#FFFDF8" stroke="#5C4E3E" stroke-width="1.3"/>`;

  // Outstretched arm & brass tray
  out += `<path d="M 5 3 L 21 3" stroke="#7A4B2A" stroke-width="4.8" stroke-linecap="round"/>`;
  if (carryingPancakes) {
    out += drawPancakeStack(26, 0, 0.78);
  } else {
    out += `<ellipse cx="25" cy="3" rx="12" ry="2.8" fill="#C98A2C" stroke="#5A3918" stroke-width="1.3"/>`;
  }

  out += `</g>`;
  return out;
}

function drawBellAndFamily(cx, cy, delivered, frogStole) {
  let out = `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">`;

  // Wooden bell gallows post on pier
  out += `<rect x="-24" y="-58" width="6" height="62" rx="2" fill="#5E3A20" stroke="#28170B" stroke-width="1.4"/>`;
  out += `<rect x="-26" y="-60" width="32" height="6" rx="2" fill="#754929" stroke="#28170B" stroke-width="1.4"/>`;

  // Unmistakable hanging Brass Bell silhouette!
  const bellSwing = delivered ? -12 : 0;
  out += `<g transform="translate(-8, -54) rotate(${bellSwing})">
    <circle cx="0" cy="2" r="2.8" fill="#B7791F" stroke="#3D260B" stroke-width="1.2"/>
    <path d="M -11 22 L -8 8 Q -7 2 0 2 Q 7 2 8 8 L 11 22 Z" fill="#ECC94B" stroke="#4A2E0B" stroke-width="1.6"/>
    <rect x="-13" y="21" width="26" height="3.8" rx="1.8" fill="#D69E2E" stroke="#4A2E0B" stroke-width="1.4"/>
    <circle cx="0" cy="26.5" r="3.4" fill="#975A16" stroke="#3D260B" stroke-width="1.2"/>
  </g>`;

  if (delivered) {
    // Crisp sound chime arcs around the brass bell
    out += `<path d="M -27 -44 Q -33 -37 -27 -30" fill="none" stroke="#C98A2C" stroke-width="2.2" stroke-linecap="round"/>`;
    out += `<path d="M 11 -46 Q 18 -37 11 -28" fill="none" stroke="#C98A2C" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  // Hungry family silhouettes (parent + child holding plates on the pier)
  // Parent
  out += `<g transform="translate(15, -6)">
    <circle cx="0" cy="-28" r="7.5" fill="#D9A066" stroke="#3B2314" stroke-width="1.4"/>
    <path d="M -7 -31 Q 0 -39 8 -30" fill="#3B281E"/>
    <path d="M -9 -19 L 9 -19 L 11 8 L -11 8 Z" fill="#3D6B82" stroke="#1E3744" stroke-width="1.4"/>
    ${frogStole
      ? `<circle cx="-2" cy="-27" r="1.4" fill="#1E1812"/><circle cx="3" cy="-27" r="1.4" fill="#1E1812"/><circle cx="1" cy="-23" r="2.2" fill="none" stroke="#1E1812" stroke-width="1.3"/>`
      : `<path d="M -3 -26 Q 0 -23 4 -26" fill="none" stroke="#1E1812" stroke-width="1.4" stroke-linecap="round"/>`}
  </g>`;

  // Child beside parent
  out += `<g transform="translate(34, 0)">
    <circle cx="0" cy="-20" r="6" fill="#E3AE74" stroke="#3B2314" stroke-width="1.4"/>
    <path d="M -7 -12 L 7 -12 L 8 8 L -8 8 Z" fill="#C85A32" stroke="#4D2010" stroke-width="1.4"/>
  </g>`;

  // Family table / plate
  if (delivered) {
    out += drawPancakeStack(10, -8, 0.78);
  } else {
    // Raised empty white breakfast plate waiting for pancakes!
    out += `<ellipse cx="6" cy="-12" rx="11" ry="3.2" fill="#FFFDF9" stroke="#5A4D3F" stroke-width="1.4"/>`;
  }

  out += `</g>`;
  return out;
}

export function renderRiverStageSVG({
  map,
  snapshot,
  lang = "en",
  calmMode = false,
  editMode = false,
  selectedTile = 0,
  predictedCell = null,
  hideOutcomeSpoilers = false,
}) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const cells = hideOutcomeSpoilers ? [...map] : snapshot.cells;
  const pos = hideOutcomeSpoilers ? -1 : snapshot.pos;
  const outcome = hideOutcomeSpoilers ? null : snapshot.outcome;
  const faultCell = hideOutcomeSpoilers ? null : snapshot.faultCell;
  const actions = hideOutcomeSpoilers ? 0 : snapshot.actions;

  const travelCount = cells.length - 1; // 0..8
  const W = 780;
  const H = 248;
  const leftBankW = 92;
  const rightPierW = 128;
  const channelW = W - leftBankW - rightPierW;
  const slotCount = Math.max(1, travelCount);
  const cellW = travelCount === 0 ? 0 : channelW / slotCount;
  const waterTop = 148;
  const deckY = 144;

  // X center helper for pos in -1 .. cells.length - 1
  const centerX = (idx) => {
    if (idx < 0) return leftBankW - 36;
    if (idx >= travelCount) return leftBankW + (travelCount === 0 ? 28 : channelW) + 34;
    return leftBankW + idx * cellW + cellW / 2;
  };

  let svg = `<svg class="river-svg${calmMode ? " calm-motion" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t.title)}">`;

  // Warm cream sky + subtle horizon hills
  svg += `<rect x="0" y="0" width="${W}" height="${H}" fill="#FAF6EC"/>`;
  svg += `<path d="M 0 132 Q 190 112 390 128 T 780 122 L 780 152 L 0 152 Z" fill="#EFE6D2"/>`;

  // Water basin background across channel
  const channelActualW = travelCount === 0 ? 24 : channelW;
  const pierStartX = leftBankW + channelActualW;
  svg += `<rect x="${leftBankW}" y="${waterTop}" width="${channelActualW}" height="${H - waterTop}" fill="#1F5F78"/>`;

  // Travel cells (0 .. travelCount - 1)
  for (let i = 0; i < travelCount; i++) {
    const x = leftBankW + i * cellW;
    const cx = x + cellW / 2;
    const cell = cells[i];
    const isTested =
      !hideOutcomeSpoilers &&
      snapshot.phase === "test" &&
      snapshot.observedIndex === i &&
      (snapshot.op === "UNTIL" || snapshot.op === "IF");
    const isSelected = editMode && selectedTile === i;
    const isFault = faultCell === i && outcome && outcome !== "DELIVERED_TO_BELL";

    svg += `<g class="river-tile-hit" data-cell-index="${i}" tabindex="0" role="button" aria-label="${esc(`${t.spaceWord} ${i + 1}: ${cell}`)}">`;

    // Cell water column + subtle vertical divider
    svg += `<rect x="${x.toFixed(1)}" y="${waterTop}" width="${cellW.toFixed(1)}" height="${H - waterTop}" fill="${i % 2 === 0 ? "#1F5F78" : "#246984"}" stroke="#164659" stroke-width="1"/>`;

    // Patterned wave crests (grayscale-readable water signature!)
    svg += `<g class="water-waves">
      <path d="M ${(x + 8).toFixed(1)} 178 Q ${(x + cellW * 0.35).toFixed(1)} 172 ${(x + cellW * 0.55).toFixed(1)} 178 T ${(x + cellW - 8).toFixed(1)} 178" fill="none" stroke="#8CC5D9" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M ${(x + 12).toFixed(1)} 204 Q ${(x + cellW * 0.4).toFixed(1)} 198 ${(x + cellW * 0.65).toFixed(1)} 204 T ${(x + cellW - 10).toFixed(1)} 204" fill="none" stroke="#6AAbc2" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;

    if (cell === "P") {
      // Nailed oak bridge plank!
      const pw = Math.max(26, cellW - 8);
      const px = cx - pw / 2;
      svg += `<g>
        <rect x="${px.toFixed(1)}" y="${deckY - 4}" width="${pw.toFixed(1)}" height="14" rx="3" fill="#C88A4B" stroke="#4A2C11" stroke-width="1.6"/>
        <line x1="${(px + 5).toFixed(1)}" y1="${deckY + 3}" x2="${(px + pw - 5).toFixed(1)}" y2="${deckY + 3}" stroke="#8C5828" stroke-width="1.2"/>
        <circle cx="${(px + 6).toFixed(1)}" cy="${deckY}" r="1.7" fill="#E6B450"/>
        <circle cx="${(px + pw - 6).toFixed(1)}" cy="${deckY}" r="1.7" fill="#E6B450"/>
        <circle cx="${(px + 6).toFixed(1)}" cy="${deckY + 6}" r="1.7" fill="#E6B450"/>
        <circle cx="${(px + pw - 6).toFixed(1)}" cy="${deckY + 6}" r="1.7" fill="#E6B450"/>
      </g>`;
    } else if (cell === "I") {
      // Grassy mid-river frog island!
      const iw = Math.min(72, Math.max(34, cellW - 6));
      svg += `<g>
        <path d="M ${(cx - iw / 2).toFixed(1)} 158 Q ${(cx - iw / 2).toFixed(1)} 136 ${cx.toFixed(1)} 136 Q ${(cx + iw / 2).toFixed(1)} 136 ${(cx + iw / 2).toFixed(1)} 158 Z" fill="#6D9F3E" stroke="#2D4A14" stroke-width="1.6"/>
        <ellipse cx="${cx.toFixed(1)}" cy="158" rx="${(iw / 2).toFixed(1)}" ry="6" fill="#8B623B" stroke="#3D2814" stroke-width="1.3"/>
      </g>`;
      const frogMode =
        outcome === "SERVED_TO_FROG" && faultCell === i
          ? "feast"
          : outcome === "DELIVERED_TO_BELL"
            ? "cheer"
            : "idle";
      svg += drawFrog(cx, 126, frogMode, t.ribbitBubble);
    }

    // Tile index badge at bottom of river
    svg += `<circle cx="${cx.toFixed(1)}" cy="230" r="10" fill="${isSelected ? "#ECC94B" : "#133B4B"}" stroke="${isSelected ? "#4A2E0B" : "#7AB3C7"}" stroke-width="1.3"/>`;
    svg += `<text x="${cx.toFixed(1)}" y="234" text-anchor="middle" font-size="11" font-weight="700" fill="${isSelected ? "#231F1A" : "#FAF6EC"}">${i + 1}</text>`;

    if (isTested) {
      svg += `<rect x="${(x + 3).toFixed(1)}" y="56" width="${(cellW - 6).toFixed(1)}" height="162" rx="8" fill="none" stroke="#D69E2E" stroke-width="2.6" stroke-dasharray="5 4"/>`;
    }
    if (isFault) {
      svg += `<rect x="${(x + 3).toFixed(1)}" y="52" width="${(cellW - 6).toFixed(1)}" height="166" rx="8" fill="none" stroke="#C85A32" stroke-width="2.8"/>`;
    }
    if (predictedCell === i) {
      svg += `<g transform="translate(${cx.toFixed(1)}, 38)">
        <circle cx="0" cy="0" r="12" fill="#FFF3C4" stroke="#975A16" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="6" fill="none" stroke="#C85A32" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="2.2" fill="#C85A32"/>
      </g>`;
    }

    // Click overlay covering full column height for generous direct tapping
    svg += `<rect x="${x.toFixed(1)}" y="26" width="${cellW.toFixed(1)}" height="216" fill="transparent"/>`;
    svg += `</g>`;
  }

  // Left Walnut Wooden Bank (pos = -1)
  svg += `<g>
    <rect x="0" y="${deckY}" width="${leftBankW}" height="${H - deckY}" fill="#6E472B" stroke="#2C1B0E" stroke-width="1.6"/>
    <rect x="0" y="${deckY - 6}" width="${leftBankW + 4}" height="12" rx="3" fill="#8C5E3C" stroke="#2C1B0E" stroke-width="1.6"/>
    <circle cx="14" cy="${deckY}" r="2.4" fill="#D69E2E"/>
    <circle cx="${leftBankW - 10}" cy="${deckY}" r="2.4" fill="#D69E2E"/>
    <text x="${leftBankW / 2}" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="#FAF6EC">${esc(t.bankLabel)}</text>
  </g>`;

  // Right Destination Pier & Brass Bell (index = travelCount)
  const bellIdx = travelCount;
  svg += `<g class="river-tile-hit" data-cell-index="${bellIdx}" tabindex="0" role="button" aria-label="${esc(t.bellWord)}">
    <rect x="${pierStartX.toFixed(1)}" y="${deckY}" width="${(W - pierStartX).toFixed(1)}" height="${H - deckY}" fill="#6E472B" stroke="#2C1B0E" stroke-width="1.6"/>
    <rect x="${(pierStartX - 4).toFixed(1)}" y="${deckY - 6}" width="${(W - pierStartX + 4).toFixed(1)}" height="12" rx="3" fill="#8C5E3C" stroke="#2C1B0E" stroke-width="1.6"/>
    <circle cx="${(pierStartX + 10).toFixed(1)}" cy="${deckY}" r="2.4" fill="#D69E2E"/>
    <text x="${(pierStartX + 46).toFixed(1)}" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="#FAF6EC">${esc(t.bellLabel)}</text>
  `;
  svg += drawBellAndFamily(
    pierStartX + 54,
    deckY - 6,
    outcome === "DELIVERED_TO_BELL",
    outcome === "SERVED_TO_FROG"
  );
  if (predictedCell === bellIdx) {
    svg += `<g transform="translate(${(pierStartX + 34).toFixed(1)}, 38)">
      <circle cx="0" cy="0" r="12" fill="#FFF3C4" stroke="#975A16" stroke-width="1.8"/>
      <circle cx="0" cy="0" r="6" fill="none" stroke="#C85A32" stroke-width="1.8"/>
      <circle cx="0" cy="0" r="2.2" fill="#C85A32"/>
    </g>`;
  }
  svg += `<rect x="${pierStartX.toFixed(1)}" y="26" width="${(W - pierStartX).toFixed(1)}" height="216" fill="transparent"/>`;
  svg += `</g>`;

  // Decorative actor & effect layer (pointer-events="none" so tile taps always reach .river-tile-hit!)
  svg += `<g pointer-events="none">`;

  // Origami Rescue Boat on CAUGHT_BY_RESCUE_BOAT
  if (outcome === "CAUGHT_BY_RESCUE_BOAT" && faultCell !== null) {
    svg += drawOrigamiBoat(centerX(faultCell), 166, true);
  }

  // Dotted brass "Next (pos + 1)" reach arc showing Tack inspects & serves ONE space ahead!
  const tackX = centerX(pos);
  const nextIdx = pos + 1;
  if (nextIdx <= travelCount && !outcome) {
    const nextX = centerX(nextIdx);
    const midX = (tackX + 18 + nextX) / 2;
    svg += `<g class="next-reach-guide">
      <path d="M ${(tackX + 18).toFixed(1)} 92 Q ${midX.toFixed(1)} 64 ${nextX.toFixed(1)} 88" fill="none" stroke="#B7791F" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${nextX.toFixed(1)}" cy="91" r="3.5" fill="#B7791F"/>
      <rect x="${(nextX - 24).toFixed(1)}" y="54" width="48" height="18" rx="9" fill="#FFF6D6" stroke="#B7791F" stroke-width="1.3"/>
      <text x="${nextX.toFixed(1)}" y="66.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5A3918">${esc(t.nextBadge)}</text>
    </g>`;
  }

  // Draw Tack the Wind-Up Beaver!
  const tackInWater = outcome === "STEPPED_IN_WATER";
  const tackBonked =
    outcome === "BLOCKED_LAY_ON_LAND" ||
    outcome === "BLOCKED_LAY_ON_PLANK" ||
    outcome === "BUMPED_BELL_DOCK";
  const servedAway =
    outcome === "DELIVERED_TO_BELL" ||
    outcome === "SERVED_TO_FROG" ||
    outcome === "CAUGHT_BY_RESCUE_BOAT";
  const tackY = tackInWater ? 148 : 115;

  svg += drawTack(tackX, tackY, {
    keyAngle: (actions * 52) % 360,
    carryingPancakes: !servedAway,
    inWater: tackInWater,
    bonked: tackBonked,
  });

  // Comic starburst bubble on bonk or splash
  if (tackBonked && faultCell !== null) {
    const bx = centerX(faultCell);
    svg += `<g transform="translate(${bx.toFixed(1)}, 78)">
      <rect x="-32" y="-12" width="64" height="20" rx="8" fill="#FFF3C4" stroke="#9C4221" stroke-width="1.6"/>
      <text x="0" y="2" text-anchor="middle" font-size="11" font-weight="800" fill="#9C4221">${esc(t.bonkBubble)}</text>
    </g>`;
  } else if (tackInWater) {
    svg += `<g transform="translate(${tackX.toFixed(1)}, 82)">
      <rect x="-36" y="-12" width="72" height="20" rx="8" fill="#E6F6FF" stroke="#1F5F78" stroke-width="1.6"/>
      <text x="0" y="2" text-anchor="middle" font-size="11" font-weight="800" fill="#133B4B">${esc(t.splashBubble)}</text>
    </g>`;
  }

  svg += `</g></svg>`;
  return svg;
}
