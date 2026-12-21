function localDownload(name, bytes, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bytes], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// Every string comes from the fixed local programme. The saved SVG contains
// the poster paths, so the ticket still works after leaving the school.
function ticketFile(show, order) {
  const film = films[show.film];
  const art = posters[film.poster].replace(
    'width="420" height="600"',
    'x="36" y="36" width="260" height="372"',
  );
  const stub = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 444" width="1100" height="444">
<title>Night Owl Film Club • ${film.title} • ${show.id} • ${order.seat}</title>
<rect width="1100" height="444" fill="#201c2a"/>
<path fill="#ffd363" d="M40 16H860a25 25 0 0 0 50 0h150a24 24 0 0 1 24 24v364a24 24 0 0 1-24 24H910a25 25 0 0 0-50 0H40a24 24 0 0 1-24-24V40a24 24 0 0 1 24-24Z"/>
<path d="M885 54V394" stroke="#705221" stroke-width="3" stroke-dasharray="9,8"/>
${art}
<g font-family="Arial, sans-serif" fill="#201c2a">
<text x="343" y="89" font-size="24" letter-spacing="4" font-weight="bold">NIGHT OWL FILM CLUB</text>
<path d="M343 111H820M343 285H820" stroke="#201c2a" stroke-width="3"/>
<text x="340" y="185" font-size="55" font-weight="bold" letter-spacing="-2">${film.title}</text>
<text x="343" y="245" font-size="31">${days[show.day]} · ${show.time} · ${film.duration} min</text>
<text x="343" y="353" font-size="22" letter-spacing="3">PRACTICE ONLY</text>
<text x="343" y="384" font-size="20">Free to Learn · No admission value</text>
<g text-anchor="middle" font-weight="bold">
<text x="982" y="90" font-size="21" letter-spacing="3">SHOW</text>
<text x="982" y="174" font-size="76">${show.id}</text>
<text x="982" y="267" font-size="21" letter-spacing="3">SEAT</text>
<text x="982" y="353" font-size="76">${order.seat}</text>
</g></g></svg>`;
  localDownload(
    "Night-Owl-" + show.id + "-" + order.seat + ".svg",
    stub,
    "image/svg+xml",
  );
}
