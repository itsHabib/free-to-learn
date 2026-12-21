import { histories, letters, jobs, oldCapacity } from "./model.mjs";

export function icon(name) {
  const paths = {
    arrow: "M4 12h16M14 6l6 6-6 6",
    bulb: "M9 18h6M10 21h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z",
    check: "M4 12l5 5L20 6",
    cross: "M6 6l12 12M18 6 6 18",
    retry: "M4 10a8 8 0 1 1 1 7m-1-13v6h6",
    back: "M4 12h16m-14 0 6-6m-6 6 6 6",
    down: "M12 4v16m-6-6 6 6 6-6"
  };
  return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="' + paths[name] + '"/></svg>';
}

function mark(letter) {
  return '<span class="mark ' + (letter==="?"?"unknown":letter) + '">' + letter + '</span>';
}

function edits(h) {
  return '<span class="edits">' + [...h].map(mark).join(icon("arrow")) + '</span>';
}

function paths(groups) {
  const height = 300;
  const curves = groups.map((g, j) => {
    const end = (j + .5) * height / groups.length;
    return g.rows.map(i => {
      const start = 50 + i * 100;
      const stroke = g.misses.includes(i) ? 'class="miss"' : '';
      return `<path ${stroke} d="M0 ${start} C56 ${start} 42 ${end} 100 ${end}" />
        <circle ${stroke} cx="3" cy="${start}" r="4"/> `;
    }).join("");
  });
  return `<svg class="paths" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${curves.join("")}</svg>`;
}

function groupTicket({view, action}, revealed) {
  const [values, extra] = view.split(" / ");
  const label = values === "2A 1B"
    ? '<span class="totals">' + mark("A") + '×2' + mark("B") + '×1</span>'
    : edits(view);
  const detail = extra ? '<span class="extra">' + extra + '</span>' : "";
  const target = action === "notify last" ? "Service" : action;
  const badge = revealed ? 'To ' + target : 'To ?';
  return `<div class="ticket"><span class="payload">${label}${detail}</span><span class="stub">${badge}</span></div>`;
}

function noteDescription(g, revealed) {
  const names = g.rows.map(i=>i+1).join(", ");
  const sent = g.action === "notify last" ? "delegate to the last editor service" : "send to " + g.action;
  return 'Note ' + names + ' gives ' + g.view + (revealed ? ', ' + sent + '.' : '.');
}

export function notesDiagram(result, revealed) {
  const groups = result.groups;
  const visible = revealed ? groups : groups.map(g => ({...g, misses:[]}));
  const groupSize = groups.length === 1 ? "single" : "multi";
  const slips = histories.map((h, i) => {
    const missed = revealed && groups.some(g => g.misses.includes(i));
    const stamp = revealed ? icon(missed ? "cross" : "check") : "";
    return `<div class="slip ${missed ? 'bad' : ''}"><span class="number">0${i + 1}</span>${edits(h)}<span class="stamp">${stamp}</span></div>`;
  });
  return `<figure class="board notes">
    <div class="note-labels" aria-hidden="true"><span>Edits · oldest first</span><span>Sender sees</span></div>
    <div class="circuit ${groupSize}" aria-hidden="true">
      <div class="slips">${slips.join("")}</div>
      ${paths(visible)}
      <div class="tickets">${groups.map(g => groupTicket(g,revealed)).join("")}</div>
    </div>
    <figcaption>${revealed
      ? '<b>' + result.solved + ' of 3</b> replies reach the last editor.'
      : 'Each letter marks one edit. The rightmost letter is the last editor.'}</figcaption>
    <span class="sr">The edits in order are 1, A B A. 2, B A A. 3, A A B. ${groups.map(g=>noteDescription(g,revealed)).join(" ")}</span>
  </figure>`;
}

export function seal(type) {
  const moon = '<path d="M17 3A10 10 0 1 0 29 22 12 12 0 0 1 17 3Z" />';
  const sun = '<circle cx="16" cy="16" r="7"/><path d="M16 1v5m0 20v5M1 16h5m20 0h5M5 5l4 4m14 14 4 4M5 27l4-4M23 9l4-4" stroke="currentColor" stroke-width="2.8"/>';
  return `<svg class="seal ${type}" viewBox="0 0 32 32" aria-hidden="true">${type==="Sun"?sun:moon}</svg>`;
}

export function letterDiagram() {
  const rows = [
    ["Letter",letters.map((_,i)=>'0'+(i+1))],
    ["Seal",letters.map(([s]) => seal(s) + '<span>' + s + '</span>')],
    ["District",letters.map(([,d]) => d)],
    ["Correct desk",letters.map(([,,d]) => mark(d))]
  ];
  return `<figure class="board costs">
    <table class="across"><caption>Eight past letters</caption>${rows.map(([label, cells]) =>
      '<tr><th scope="row">'+label+'</th>'+cells.map(v=>label==="Letter"?'<th scope="col">'+v+'</th>':'<td>'+v+'</td>').join("")+'</tr>').join("")}</table>
    <table class="vertical"><caption>Eight past letters</caption>
      <tr>${rows.map(row=>'<th scope="col">'+row[0]+'</th>').join("")}</tr>
      ${letters.map((_,i)=>'<tr><th scope="row">'+rows[0][1][i]+'</th>'+rows.slice(1).map(row=>'<td>'+row[1][i]+'</td>').join("")+'</tr>').join("")}
    </table>
    <figcaption>Match each seal or district to its most common desk. Without a check, send all eight to the same desk.</figcaption></figure>`;
}

function seats(desk, free) {
  return '<span class="seats">' + Array.from({length:oldCapacity[desk]},(_,i)=> '<i class="'+ (i<free ? "open" : "spent") +'"></i>').join("") + '</span>';
}

export function jobsDiagram(run, tick = 0) {
  const capacity = tick ? run.steps[tick-1].after : oldCapacity;
  const jobsList = jobs.map((eligible,i) => {
    const show = tick > i;
    const who = show ? run.steps[i].desk : null;
    const status = show ? (who ? 'To ' + who : 'Waiting') : (eligible==="AB"?"A or B":"A only");
    return `<li class="job ${show ? "done" : ""}"><span>Job 0${i+1}</span><strong>${status}</strong></li>`;
  });
  return `<figure class="board shift">
    <div class="deskline">${["A","B"].map(d=>`<div class="desk">${mark(d)}${seats(d,capacity[d])}
      <span>${capacity[d]} open</span></div>`).join("")}</div>
    <ol class="jobs">${jobsList.join("")}</ol>
    <figcaption>${tick
      ? 'After job '+tick+', A has '+capacity.A+' open and B has '+capacity.B+' open.'
      : "Start each job as soon as you can. A filled slot stays filled until the day ends."}</figcaption></figure>`;
}

export function pricesDiagram(offers, cost) {
  const lowest = Math.min(...offers.map(o => o.cost));
  const names = offers.filter(o=>o.cost===lowest).map(o=>o.name);
  const legend = names.length > 1 ? names.join(" and ") + " tie" : names[0] + " wins";
  const prices = offers.map(o => {
    const amount = o.cost;
    const errors = o.total - o.solved;
    const missed = new Set(o.groups.flatMap(group => group.misses));
    const routes = letters.map(([, , desk], i) => {
      const chosen = o.groups.find(group => group.rows.includes(i)).action;
      const miss = missed.has(i);
      const outcome = miss ? `sent to ${chosen}, needed ${desk}` : `correctly sent to ${chosen}`;
      return `<li class="${miss?'miss':'hit'}" aria-label="Letter ${i+1} ${outcome}" title="Letter ${i+1} ${outcome}">
        <span aria-hidden="true">${i+1}</span><b aria-hidden="true">${miss?'×':'✓'}</b>
        </li>`;
    });
    // All prices use the same 0–48 credit axis as the mistake cost changes.
    return `<li class="price">
      <div class="row"><span>${o.name}${amount===lowest?" · best":""}</span><strong>${amount} credits</strong></div>
      <svg viewBox="0 0 48 1.6" role="img" aria-label="${o.checking} check credits and ${o.mistakes} mistake credits">
        <rect width="48" height="1.6" fill="#102729"/>
        <rect width="${o.checking}" height="1.6" fill="#95ead3"/>
        <rect x="${o.checking}" width="${o.mistakes}" height="1.6" fill="#ff865e"/>
      </svg>
      <div class="formula"><span>${o.checking} for checks</span> + <span>${errors} ${errors===1?"miss":"misses"} × ${cost}</span></div>
      <ol class="routing" aria-label="Letters with ${o.name.toLowerCase()}">${routes.join("")}</ol>
    </li>`;
  });
  return `<figure class="board bill"><ol>${prices.join("")}</ol>
    <figcaption>${legend} at ${lowest} credits for eight letters. Each full bar spans 48 credits. A tick means the letter reached its desk. A cross marks a miss. Compare letter 4 with 2, 6 and 7.</figcaption>
  </figure>`;
}

export function oldAndNew(earlier, current, tick) {
  return `<div class="compare">
    <div><h3>Yesterday · B first</h3>${jobsDiagram(earlier,tick)}</div>
    <div><h3>Today · ${current.steps[0].desk} first</h3>${jobsDiagram(current,tick)}</div>
  </div>`;
}

function motionSketch([last, now], n) {
  const outline = '<path d="M-28 -5 Q-31 -5 -30 -2 Q-27 4 -10 4 H17 Q30 4 33 -4 Q24 -1 10 -2 Z"/>';
  return `<g transform="translate(${n?236:28},48)">
    <text y="-18" class="plot-head">RUN 0${n+1}</text>
    <path d="M0 135H170 M0 75H170" stroke="#91b1a9" stroke-dasharray="4 5" fill="none"/>
    <path d="M0 135V156H170V135Z" fill="#388182"/>
    <path d="M0 135H170" stroke="#8cebd2" stroke-width="2"/>
    <path d="M${last>now?40:66} ${135-last*6+(last>now?0:(last-now)*6*26/90)} L${last>now?104:130} ${135-now*6-(last>now?(last-now)*6*26/90:0)}" stroke="#f3d491" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
    <g transform="translate(40,${135-last*6})" stroke="#ffebbe" stroke-width="1.5" fill="#19393b">${outline}</g>
    <g transform="translate(130,${135-now*6})" fill="#ffb17b">${outline}</g>
    <text x="40" y="${124-last*6}" text-anchor="middle">${last} cm</text>
    <text x="130" y="${124-now*6}" text-anchor="middle">${now} cm</text>
    <text x="40" y="178" text-anchor="middle">Earlier</text>
    <text x="130" y="178" text-anchor="middle">Now</text>
  </g>`;
}

export function transferDrawing(unit, data) {
  if (unit==="facts") return `<figure class="board motion">
    <svg viewBox="0 0 434 239" role="img" aria-label="Run 1 goes from 18 centimetres to 10. Run 2 goes from 2 centimetres to 10.">
      ${data.heights.map(motionSketch).join("")}
    </svg>
    <figcaption>Each pair shows the gap between the board and the water, one step apart.</figcaption></figure>`;
  if (unit==="cost") return `<figure class="board parcel">
    <div class="batch"><h3>First sender · 8 letters</h3>
      <div class="route">${mark("A").repeat(data.certainA)}</div></div>
    <div class="batch"><h3>Second sender · 4 letters</h3>
      <div class="route">${mark("A").repeat(data.uncertainA)}${mark("B").repeat(data.uncertainB)}</div></div>
    <figcaption>You see the sender before buying any check. Each letter here shows the right desk after delivery.</figcaption></figure>`;
  return `<figure class="board parcel"><div class="batch"><h3>Yesterday</h3>
    <div class="route">${mark("B")}${icon("arrow")}${mark("A")}${icon("arrow")}${mark("A")}</div></div>
    <div class="batch"><h3>Today</h3><div class="route">${mark("A")}${icon("arrow")}${mark("?")}${icon("arrow")}${mark("A")}</div></div>
    <figcaption>Read each row in job order. A and B can both take job 2. Job 3 requires A.</figcaption></figure>`;
}

export function forecastTable(report) {
  const rows = report.rows.map((r, i) => {
    const status = r.prediction === r.actual ? "Match" : "Miss";
    return `<tr><th scope="row">0${i+1}</th><td>${r.before} → ${r.now}</td><td>${r.prediction?"Touch":"Clear"}</td>
      <td>${r.actual?"Touch":"Clear"}</td><td class="${status.toLowerCase()}">${status}</td></tr>`;
  });
  return `<table class="results">
    <caption>Water contact within two steps</caption>
    <thead><tr><th scope="col">Run</th><th scope="col">Gap (cm)</th><th scope="col">Call</th><th scope="col">Result</th><th scope="col">Check</th></tr></thead>
    <tbody>${rows.join("")}</tbody>
  </table>`;
}
