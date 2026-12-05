import { traceCrates, shadowPixels, splitRoom, glassSamples } from './studio-model.js';

function renderCrates(depth, rule, height, reveal) {
  const run = traceCrates(depth, rule, height);
  const { objects, tested, nearest, visited } = run;
  let shapes = '';
  if (!depth) shapes += rect(86, 38, 424, 185, 'outer-crate');
  for (const [index, { box, parts }] of objects.entries()) {
    const active = reveal && visited.includes(index);
    shapes += rect(box.x - 3, box.y - 3, box.right - box.x + 6, box.bottom - box.y + 6, active ? 'crate checked' : 'crate');
    for (const triangle of parts) {
      shapes += '<polygon class="facet' + (active ? ' checked' : '') + '" points="' + triangle.map(p => p.join(',')).join(' ') + '"/>';
    }
  }
  const hits = Number.isFinite(nearest);
  const end = reveal && hits ? nearest : 528;
  shapes += '<path class="lens" d="M19 0h12v-5l13 5v12l-13-5v3H19z" transform="translate(0 ' + (height - 4) + ')"/>';
  shapes += line(46, height, end, height, reveal ? 'beam' : 'aim');
  if (reveal && hits) shapes += circle(end, height, 5, 'hit');
  let outcome, answer, repair;
  if (depth) {
    answer = visited.includes(0) ? 'Yes' : 'No';
    outcome = 'Far crate ' + (visited.includes(0) ? 'opened' : 'skipped') + ' · ' + tested.length + ' triangle tests';
    if (rule === 'far') {
      repair = 'The far crate was still in reach when the ray checked it. Switch to near and keep the ray at the same height.';
    } else if (visited.includes(0)) {
      repair = 'The ray passed through a gap between the near triangles, so it still needed the far crate. Set the distance from the top to 136 and try again.';
    } else {
      repair = 'The near triangle ended the search before the far crate began. Set the distance from the top to 96 to aim through the gap in the near crate.';
    }
  } else {
    answer = String(tested.length);
    outcome = tested.length + ' of 8 triangles tested · ' + (hits ? 'surface hit' : 'empty sky');
    if (rule === 'all') {
      repair = 'Every triangle got a test, even the ones inside missed crates. Set the rule to boxes and keep the aim fixed.';
    } else if (tested.length) {
      repair = 'The ray entered one crate. Only its four triangles needed tests. Set the distance from the top to 132 to aim through the gap.';
    } else {
      repair = 'The ray missed both crates, so every triangle test could be skipped. Set the distance from the top to 80 to aim through the top crate.';
    }
  }
  return { shapes, answer, outcome, repair };
}

const rect = (x, y, w, h, cls) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="'+cls+'"/>';
const line = (x, y, xx, yy, cls) => '<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" class="'+cls+'"/>';
const circle = (x, y, r, cls) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>';

function renderShadow(rule, angle, reveal) {
  const { pixels, blocked, lit } = shadowPixels(rule, angle);
  const r = 83, cx = 254, cy = 139, a = angle * Math.PI / 180;
  let shapes = '<circle cx="254" cy="139" r="83" fill="url(#ball)"/>';
  if (reveal) {
    for (const p of pixels) if (p.blocked) shapes += circle(cx + r*p.x, cy - r*p.y, 2.5, 'speck');
  }
  const dx = Math.sin(a), dy = -Math.cos(a);
  shapes += line(cx+dx*(r+4), cy+dy*(r+4), cx+dx*(r+32), cy+dy*(r+32), 'sunlight');
  shapes += circle(cx+dx*(r+42), cy+dy*(r+42), 8, 'sun');
  return { shapes, answer: blocked ? 'Some' : 'None', outcome: blocked+' of '+lit+' sunlit points falsely shadowed',
    repair: blocked ? 'Rounding put some starting points just inside the ball. Their rays crossed the same skin on the way out. Change surface to outside and trace again.'
      : 'A tiny step outward, perpendicular to the skin, put each starting point in air. Tilt the light to test a different set of points.' };
}

function renderRoom(rule, length, reveal) {
  const { props, boxes, overlap, work } = splitRoom(rule, length);
  let shapes = '';
  if (reveal) {
    for (const [i, b] of boxes.entries()) shapes += rect(b.min.x, b.min.y, b.max.x-b.min.x, b.max.y-b.min.y, i ? 'group-b' : 'group-a');
  }
  for (const [i, p] of props.entries()) {
    if (i === props.length - 1) { shapes += rect(p.x, p.y, p.w, p.h, 'wall'); continue; }
    const bodyWidth = p.w - 10;
    shapes += '<g transform="translate('+p.x+' '+p.y+')"><path class="cup-handle" d="M'+(bodyWidth-2)+' 5 Q'+(p.w+10)+' 3 '+(p.w-4)+' 19 Q'+(p.w-8)+' 24 '+(bodyWidth-2)+' 23"/>';
    shapes += '<path class="cup" d="M0 0 h'+bodyWidth+' l-3 '+(p.h-9)+' q-1 9 -13 9 q-13 0 -14 -9z"/></g>';
  }
  return { shapes, answer: overlap ? 'Overlap' : 'Separate', outcome: (overlap ? 'Boxes overlap' : 'Boxes separate')+' · surface-area cost '+work.toFixed(2)+' expected object tests per ray through the room',
    repair: overlap ? 'The middle cut put the long wall in one group and cups in both. Its box reaches across the other group. Try area to compare the box footprints.'
      : 'Scoring each box by its surface area and object count put the wall in a box of its own. Change the wall length to test the same split on a different room.' };
}

function renderGlass(samples, angle, reveal) {
  const { radians, reflection, tiles } = glassSamples(Number(samples), angle);
  const x = 193, y = 137, dx = Math.sin(radians)*124, dy = Math.cos(radians)*124;
  const exit = Math.asin(Math.sin(radians)/1.5);
  let shapes = rect(24, y, 338, 81, 'glass')+line(x, 8, x, 215, 'normal')+line(x-dx, y-dy, x, y, 'beam');
  if (reveal) {
    shapes += '<g stroke="#ab482f" stroke-width="'+(1.5+11*reflection)+'">'+plainLine(x,y,x+dx,y-dy)+'</g>';
    shapes += '<g stroke="#205f5a" stroke-width="'+(1.5+11*(1-reflection))+'">'+plainLine(x,y,x+Math.sin(exit)*81,y+Math.cos(exit)*81)+'</g>';
  }
  shapes += circle(x, y, 4, 'hit') + rect(385, 67, 126, 126, 'swatch');
  if (reveal) {
    for (const [i, brightness] of tiles.entries()) {
      const color = [46, 83, 83].map((c, j) => Math.round(c + ([251, 235, 181][j]-c)*brightness));
      shapes += '<rect x="'+(385+(i%18)*7)+'" y="'+(67+Math.floor(i/18)*9)+'" width="7" height="9" fill="rgb('+color.join(',')+')"/>';
    }
  }
  return { shapes, answer: reflection > 0.5 ? 'Reflect' : 'Pass through',
    outcome: Math.round(100*reflection)+'% reflection chance · '+samples+' sampled '+(samples === '1' ? 'bounce' : 'bounces')+' per pixel',
    repair: 'The reflected branch grows as you look along the pane. The patch samples a bright reflection against dark glass. '+(samples === '64'
      ? 'Keep the same angle and switch to one bounce per pixel to see the noise return.'
      : 'Try 64 bounces at the same angle to average out isolated bright pixels.') };
}
const plainLine = (x1,y1,x2,y2) => '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';

const rungs = [
  { tab: 'Crates', title: 'Which triangles can the camera skip?',
    intro: 'A film camera traces a line through each pixel. Here eight triangles sit inside two crates. Aim between them and test how much work one pixel takes.',
    picture: 'Two crates sit inside one dashed outer box. The camera looks right; move the sightline (called a ray) up or down to aim through a crate or the gap.',
    prompt: 'With this aim and search rule, how many triangles get tested?', choices: ['0', '4', '8'],
    key: 'search', options: ['all','boxes'], hint: '<code>all</code> tests every triangle; <code>boxes</code> checks each crate first.',
    knob: 'Distance from top', min: 48, max: 204, start: 132, unit: '', model: (rule, knob, reveal) => renderCrates(false, rule, knob, reveal) },
  { tab: 'Shadows', title: 'Why does a smooth ball get black specks?',
    intro: 'To shade a point on this ball, send a ray from its skin toward the sun. A hit on the way means something blocked the light. The stored starting point is rounded.',
    picture: 'The dark-green sphere is the ball. The small gold light marks the sun’s direction.',
    prompt: 'How many sunlit points will mistake their own skin for a blocker?', choices: ['None','Some'],
    key: 'start', options: ['surface','outside'], hint: '<code>surface</code> starts at the stored point; <code>outside</code> steps a hair outward.',
    knob: 'Sun tilt', min: -60, max: 60, start: 32, unit: '°', model: renderShadow },
  { tab: 'Splits', title: 'Can two boxes cover the same space?',
    intro: 'Pack a long wall and four cups into two boxes. A middle cut sorts objects by their centers. Each box must still stretch around every object it owns.',
    picture: 'Four cups stand under a long wall. The run draws the two group boxes around them.',
    prompt: 'What will the two group boxes do?', choices: ['Overlap','Separate'],
    key: 'split', options: ['middle','area'], hint: '<code>middle</code> cuts the room in half; <code>area</code> scores the wrapping area and object count.',
    knob: 'Wall length', min: 180, max: 400, start: 354, unit: '', model: renderRoom },
  { tab: 'Order', title: 'Does the far crate need opening?',
    intro: 'The camera only draws the first surface it meets. After a hit, shorten the search line to that surface. Two crates sit in its path. Choose which to open first.',
    picture: 'Two crates sit along a left-to-right camera ray. The nearer crate has a gap between its two triangles.',
    prompt: 'Will this search open the far crate?', choices: ['Yes','No'],
    key: 'first', options: ['near','far'], hint: '<code>near</code> starts at the front; <code>far</code> opens the back crate first.',
    knob: 'Distance from top', min: 76, max: 174, start: 136, unit: '', model: (rule, knob, reveal) => renderCrates(true,rule,knob,reveal) },
  { tab: 'Glass', title: 'When does a window turn into a mirror?',
    intro: 'A ray hitting glass can bounce back or pass through. Tilt the sightline toward the pane. Each pixel in the square samples the bright reflected sky or the dark view through the window.',
    picture: 'The incoming orange ray meets a flat glass pane. The square on the right will show the sampled pixels.',
    prompt: 'At this angle, what will most rays do?', choices: ['Reflect','Pass through'],
    key: 'bounces', options: ['1','8','64'], hint: 'Use <code>1</code>, <code>8</code> or <code>64</code> random bounces per pixel.',
    knob: 'Angle from straight on', min: 0, max: 87, start: 84, unit: '°', model: renderGlass },
];

function readRule(text, rung) {
  const match = /^\s*([a-z]+)\s*=\s*([a-z]+|\d+)\s*$/.exec(text);
  if (!match || match[1] !== rung.key || !rung.options.includes(match[2])) {
    throw new Error('Use '+rung.key+' = '+rung.options[0]+' or change the value to '+rung.options.slice(1).join(' or ')+'.');
  }
  return match[2];
}

function startStudio(host) {
  const $ = s => host.querySelector(s);
  const $all = s => [...host.querySelectorAll(s)];
  const base = host.dataset.course;
  const project = host.dataset.project;
  const brand = project.endsWith('.zip') ? '<a href="/">Free to Learn</a>' : '<span>Free to Learn</span>';
  const chaptersURL = base+'?chapters';
  host.innerHTML = `
    <a class="studio-skip" href="#prediction">Skip to experiment</a>
    <header class="studio-mast">${brand}<span>Graphics / Watch &amp; Poke</span></header>
    <main class="studio-main">
      <header class="studio-heading"><p>Raytracer &amp; BVH Shader Lab</p><h1>Trace a pixel.</h1></header>
      <nav class="studio-tabs" aria-label="Shorts and studio parts"></nav>
      <section aria-labelledby="experiment-title" class="experiment">
        <div class="experiment-heading"><p class="part-number"></p><h2 id="experiment-title"></h2><p id="experiment-intro"></p></div>
        <div class="bench">
          <div class="instrument">
            <figure><svg id="diagram" viewBox="0 0 550 245" role="img" aria-labelledby="diagram-caption"></svg><figcaption id="diagram-caption"></figcaption></figure>
            <label class="knob"><span id="knob-name"></span><output id="knob-value" for="knob"></output><input id="knob" type="range"></label>
          </div>
          <form id="prediction">
            <label class="rule-label" for="rule">Edit the tracing rule</label><input id="rule" type="text" aria-describedby="rule-hint" spellcheck="false" autocomplete="off" required><p id="rule-hint"></p>
            <fieldset><legend></legend><div id="options"></div></fieldset>
            <button class="trace-now" type="submit">Trace this ray <span aria-hidden="true">→</span></button>
            <p id="experiment-error" role="alert"></p>
          </form>
        </div>
        <div class="outcome" tabindex="-1" aria-live="polite" aria-atomic="true" hidden><p id="feedback"></p><strong id="observed"></strong><p id="repair"></p></div>
        <details id="history" hidden><summary>Your predictions on this device</summary><ol></ol></details>
      </section>
      <footer class="studio-footer"><a href="${chaptersURL}">Explore the eight chapters →</a><a href="${project}">${project.endsWith('.zip') ? 'Download the agent project (.zip)' : 'Open the agent project guide'} →</a></footer>
    </main>`;
  const tabs = $('.studio-tabs');
  rungs.forEach((rung,i) => {
    const link = document.createElement('a');
    link.href = '#part-'+(i+1);
    link.innerHTML = '<span>0'+(i+1)+'</span> '+rung.tab;
    tabs.append(link);
  });
  let index;
  const drafts = new Map();
  const historyPrefix = 'ftl-ray-studio:v1:';
  function showHistory() {
    const history = $('#history'), list = history.querySelector('ol');
    list.replaceChildren();
    try {
      const rows = Object.keys(localStorage).filter(k => k.startsWith(historyPrefix)).map(k => JSON.parse(localStorage.getItem(k)))
        .filter(r => r.part === index+1).sort((a,b) => a.time.localeCompare(b.time));
      for (const row of rows) {
        const entry = document.createElement('li');
        entry.textContent = row.question+' “'+row.prediction+'” · '+row.rule+' · '+row.knob+' '+row.value+' · '+row.observed;
        list.append(entry);
      }
    } catch { /* A failed save is reported by the submit handler. */ }
    history.hidden = !list.childElementCount;
  }
  function renderScene(reveal, rule = rungs[index].options[0]) {
    const rung = rungs[index], value = Number($('#knob').value);
    $('#knob-value').textContent = value + rung.unit;
    const run = rung.model(rule, value, reveal);
    const sunX = 50 + 32*Math.sin(value*Math.PI/180), sunY = 50 - 32*Math.cos(value*Math.PI/180);
    $('#diagram').innerHTML = '<defs><radialGradient id="ball" cx="'+sunX+'%" cy="'+sunY+'%" r="78%"><stop offset="0%" stop-color="#bad3bc"/><stop offset="66%" stop-color="#628f81"/><stop offset="100%" stop-color="#284f50"/></radialGradient></defs>'+run.shapes;
    return run;
  }
  function resetPrediction() {
    $('#experiment-error').textContent = '';
    $('.outcome').hidden = true;
    for (const input of $all('[name="answer"]')) input.checked = false;
    renderScene(false);
  }
  function load() {
    if (index !== undefined) drafts.set(index, { rule: $('#rule').value, knob: $('#knob').value });
    index = Number(/^#part-([1-5])$/.exec(location.hash)?.[1] || 1)-1;
    const rung = rungs[index], draft = drafts.get(index);
    [...tabs.children].forEach((t,i) => t.setAttribute('aria-current', i === index ? 'step' : 'false'));
    $('.part-number').textContent = 'Part '+(index+1)+' of 5';
    $('#experiment-title').textContent = rung.title;
    $('#experiment-intro').textContent = rung.intro;
    $('#diagram-caption').textContent = rung.picture;
    // Hints are fixed strings in this file; they mark the literal rule values as code.
    $('#rule-hint').innerHTML = rung.hint;
    $('#rule').value = draft?.rule ?? rung.key+' = '+rung.options[0];
    $('#knob-name').textContent = rung.knob;
    Object.assign($('#knob'), { min: rung.min, max: rung.max, value: draft?.knob ?? rung.start });
    $('legend').textContent = rung.prompt;
    $('#options').innerHTML = rung.choices.map((choice,i) => '<label><input type="radio" name="answer" value="'+i+'" required> '+choice+'</label>').join('');
    resetPrediction();
    showHistory();
  }
  $('#knob').addEventListener('input', resetPrediction);
  $('#rule').addEventListener('input', resetPrediction);
  $('#options').addEventListener('change', () => {
    if ($('.outcome').hidden) return;
    $('.outcome').hidden = true;
    renderScene(false);
  });
  $('#prediction').addEventListener('submit', event => {
    event.preventDefault();
    const rung = rungs[index], field = $('#rule');
    try {
      const rule = readRule(field.value, rung);
      const answer = rung.choices[Number(new FormData(event.target).get('answer'))];
      const run = rung.model(rule, Number($('#knob').value), true);
      const time = new Date().toISOString();
      const record = { part: index+1, time, question: rung.prompt, prediction: answer, rule: field.value, knob: rung.knob, value: $('#knob-value').textContent, observed: run.outcome };
      try { localStorage.setItem(historyPrefix+time+':'+Math.random(), JSON.stringify(record)); }
      catch { throw new Error('This browser could not save your prediction. Allow local site storage and trace again.'); }
      renderScene(true,rule);
      $('#feedback').textContent = 'You predicted “'+answer+'”. '+(answer === run.answer ? 'Your prediction held.' : 'The ray did something different.');
      $('#observed').textContent = run.outcome;
      $('#repair').textContent = run.repair;
      $('#experiment-error').textContent = '';
      $('.outcome').hidden = false;
      $('.outcome').focus();
      showHistory();
    } catch (error) {
      $('#experiment-error').textContent = error.message;
    }
  });
  window.addEventListener('hashchange', () => { if (/^#part-[1-5]$/.test(location.hash)) load(); });
  load();
}

const root = document.querySelector('#studio');
const chapters = document.querySelector('#chapters');
const chapterMode = chapters && (new URLSearchParams(location.search).has('chapters') || /^#(?:lesson-\d+|start-here)$/.test(location.hash));
if (chapterMode) {
  root.hidden = true;
  chapters.hidden = false;
  document.body.classList.remove('studio-page');
  await import('./course.js');
} else {
  startStudio(root);
}

