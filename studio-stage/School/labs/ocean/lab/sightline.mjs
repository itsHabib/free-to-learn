import { crossSection, pick } from "../skills/pick-water/scripts/example.mjs";

export function sightline(ridge, correct) {
  const stations = crossSection([0, 4, ridge, -8, -3]);
  const hit = pick(stations),
    flat = { distance: 3, water: 0 };
  const pin = correct ? hit : flat;
  const X = (metres) => 50 + metres * 135;
  const Y = (cm) => 236 - cm * 4.8;
  const water = stations.map((s) => X(s.distance) + "," + Y(s.water)).join(" ");
  const ray = (i) => X(i) + "," + Y(30 - 10 * i);
  const x = X(pin.distance),
    y = Y(pin.water);
  const title = correct ? "First contact" : "Aim at calm water";
  const summary = `${title} · ${pin.distance.toFixed(2)} m`;
  const insight = correct
    ? `The line first touches water at ${pin.distance.toFixed(2)} m. There the water stands ${Math.abs(pin.water).toFixed(2)} cm ${pin.water > 0 ? "above" : "below"} calm level.`
    : `The pin is ${Math.abs(3 - hit.distance).toFixed(2)} m ${hit.distance < 3 ? "beyond the first wave" : "short of the water"}. It misses the surface by 8 cm at 3 m.`;
  const pic = `<title>${summary}</title>
    <rect width="640" height="368" fill="#f9e9d9" rx="14"/>
    <clipPath id="cut"><rect width="640" height="368" rx="14"/></clipPath>
    <g clip-path="url(#cut)">
      <path d="M-4 236H50L${water} H650V376H-4Z" fill="#7bd7c8"/>
      <path d="M-4 236H50L${water}H650" fill="none" stroke="#075358" stroke-width="5"/>
      <path d="M50 236H590" stroke="#0a4e47" stroke-width="2" stroke-dasharray="5 6"/>
      <path d="M${ray(0)}L${ray(4)}" stroke="#562607" stroke-width="3" stroke-dasharray="10 7"/>
      <path d="M${ray(0)}L${x},${y}" stroke="#b73c05" stroke-width="4"/>
      <circle cx="50" cy="${Y(30)}" r="8" fill="#0b3536"/>
      <g fill="#0b3536" font-family="DM, sans-serif" font-weight="700">
        <text x="24" y="42" font-size="28">${summary}</text>
        <text x="21" y="76" font-size="21">Eye</text>
        <text x="602" y="222" text-anchor="end" font-size="21">Calm</text>
        <text x="320" y="${Y(ridge) - 19}" font-size="22" text-anchor="middle">${ridge} cm</text>
        ${stations.map((s) => `<text x="${X(s.distance)}" y="335" text-anchor="middle" font-size="22">${s.distance} m</text>`).join("")}
      </g>
      <path d="M${x} ${y}V305" stroke="#063337" stroke-dasharray="3 4" stroke-width="2"/>
      <circle cx="${x}" cy="${y}" r="11" stroke="white" stroke-width="6" fill="#f86e32"/>
      <circle cx="${x}" cy="${y}" r="11" stroke="#732c0a" stroke-width="2" fill="none"/>
    </g>`;
  return { pic, insight };
}
