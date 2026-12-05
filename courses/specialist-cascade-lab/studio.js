// All times, scores, parcel scans and postage charges are fixtures of this desk.
// Four parcels with two scans each. Only the split changes between runs.
const scanLog = ['A','B','C','D'].flatMap((id, index) =>
  ['pickup','arrival'].map(event => ({ id, event, bin: index % 2 ? 'customs' : 'ordinary' })));
function splitScans(byParcel) {
  const isPractice = scan => byParcel ? ['A','B'].includes(scan.id) : scan.event === 'pickup';
  const train = scanLog.filter(isPractice);
  const test = scanLog.filter(scan => !isPractice(scan));
  const labels = new Map(train.map(scan => [scan.id, scan.bin]));
  return { train, test, hits: test.filter(scan => (labels.get(scan.id) ?? 'ordinary') === scan.bin).length };
}

function coins(n) {
  return n + (n === 1 ? ' coin' : ' coins');
}

const rungs = [
  {
    tab: 'Lanes', title: 'Clear the queue', caption: 'Ten parcels at opening time',
    setup: 'The Fast sorter stamps ordinary parcels in one second each. The Senior planner checks customs paperwork in three seconds per parcel. Both desks start together.',
    control: 'Ordinary labels', key: 'ordinary', min: 0, max: 10, start: 8, display: n => n + ' of 10',
    question: 'Predict which desk finishes last.', choices: ['Fast sorter', 'Senior planner'],
    run(n) {
      const slow = (10 - n) * 3;
      return { answer: n > slow ? 0 : 1, message: 'The Fast sorter takes ' + n + ' s. The Senior planner takes ' + slow + ' s. The last parcel leaves at ' + Math.max(n, slow) + ' s. The Senior planner alone needs 30 s.' };
    },
  }, {
    tab: 'Unseen', title: 'Trust the stamp?', caption: 'Returned parcel · Customs label',
    setup: 'The Fast sorter picks the local bin for a customs return. It claims 99% confidence. A score below your cutoff sends the parcel to the Senior planner for review.',
    control: 'Auto-sort cutoff', key: 'cutoff', min: 90, max: 100, start: 95, display: n => n + '%',
    question: 'Predict where this parcel goes.', choices: ['Local bin', 'Customs review'],
    run(n) {
      const accepted = 99 >= n;
      return { answer: accepted ? 0 : 1, message: accepted ? 'The wrong label clears your cutoff. Try 100% to send this unfamiliar return for review.' : 'The cutoff catches this return. It also holds ordinary labels scored below 100%.' };
    },
  }, {
    tab: 'Budget', title: 'Check the final charge', caption: 'Postage slip · All amounts in coins',
    setup: 'A label costs three coins. The desk checks the wallet before quoting. Packing adds two coins. A second check stops any charge the wallet cannot cover.',
    control: 'Starting wallet', key: 'wallet', min: 0, max: 8, start: 4, display: coins,
    question: 'Predict when the parcel stops.', choices: ['Before quoting', 'After packing', 'It ships'],
    run(n) {
      if (n < 3) return { answer: 0, message: 'The wallet cannot cover the quote. The Senior planner gets the parcel before packing. The wallet still holds ' + coins(n) + '.' };
      if (n < 5) return { answer: 1, message: 'The quote passed. The packed price of five coins exceeds the wallet. The Senior planner takes over before payment.' };
      return { answer: 2, message: 'Both checks pass. You have ' + coins(n - 5) + ' left. Try four coins to see why the second check matters.' };
    },
  }, {
    tab: 'Fair Test', title: 'Hide the whole parcel', caption: 'Scan log · IDs follow each parcel',
    setup: 'Each parcel gets two scans. In training, the Fast sorter remembers each parcel’s ID and bin and guesses ordinary for new IDs. Half the unseen test parcels are ordinary, half are customs.',
    control: 'Split records by', key: 'group', min: 0, max: 1, start: 0, values: ['scan', 'parcel'], display: n => ['Scan', 'Whole parcel'][n],
    question: 'Predict how many test scans it sorts correctly.', choices: ['Two of four', 'Four of four'],
    run(n) {
      const { hits } = splitScans(n);
      return { answer: hits === 4 ? 1 : 0, message: n ? 'Both test parcels are new. Guessing ordinary gets two scans right. Keeping both scans together exposes that guess.' : 'All four IDs occur in training. The Fast sorter recalls their bins. Switch to whole parcels to test a new arrival.' };
    },
  }, {
    tab: 'Belt Run', title: 'How far does each belt get?', caption: 'Same six parcels on each belt · #1 goes first',
    setup: n => `Six parcels ride one belt in order. A jam or broken glass strands every parcel behind it. By zone jams on #2 Big box. By size clears #2 but drops #${n} Fragile glass.`,
    control: 'Fragile glass position', key: 'glass', min: 3, max: 6, start: 4, display: n => '#' + n,
    question: 'How many parcels reach the truck on the By size belt before it stops?',
    choices: n => ['1 parcel', (n - 1) + ' parcels', 'All 6 parcels'],
    run(n) {
      return { answer: 1, message: `By zone: 1 delivered. By size: ${n - 1} delivered. Trained Fast sorter (checks size + glass): all 6 delivered.` };
    },
  },
];

// Print-style parcel illustrations. Before a prediction only the inputs appear.
const ink = '#263f33', green = '#316d57', rust = '#a14629';
function label(x, y, value, size = 14, color = ink, anchor = 'start') {
  return '<text x="' + x + '" y="' + y + '" font-family="system-ui,sans-serif" font-size="' + size + '" font-weight="650" fill="' + color + '" text-anchor="' + anchor + '">' + value + '</text>';
}
function box(x, y, size, foreign = false) {
  return `<g transform="translate(${x} ${y}) scale(${size})" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round">
    <path d="M0 12 23 0 46 12 23 24z" fill="#e5c793"/><path d="M0 12 23 24v25L0 36z" fill="#d7b072"/>
    <path d="M23 24 46 12v24L23 49z" fill="#bd9257"/><path d="m9 7 6-3 23 12-6 3z" fill="#f8e3b4" stroke="none"/>
    <path d="m32 19 6-3v10l-6 3z" fill="#ead4a6" stroke="none"/>
    <path d="m3 19 13 7v13L3 32z" fill="${foreign ? '#a14629' : '#faf8f4'}"/>${foreign ? '<path d="m7 26 5 2" stroke="white"/>' : '<path d="m6 24 7 4m-7 0 4 2" stroke="#316d57"/>'}
    </g>`;
}
function line(x, y, x2, y2) {
  return `<path d="M${x} ${y} L${x2} ${y2}" fill="none" stroke="${ink}" stroke-width="2"/>`;
}
function ticket(x, y, width, title, value) {
  return `<rect x="${x}" y="${y}" width="${width}" height="82" rx="4" fill="#faf8f4" stroke="${ink}"/>`
    + label(x + 10, y + 24, title, 13, green) + label(x + 10, y + 63, value, 27);
}
const charts = [
  (n, shown) => {
    let row = '';
    for (let i = 0; i < 10; i++) row += box(25 + (i % 5) * 74, 22 + Math.floor(i / 5) * 52, .97, i >= n);
    return row + line(18, 139, 398, 139) + label(23, 164, n + ' ordinary') + label(219, 164, (10 - n) + ' customs', 14, rust)
      + label(23, 188, shown ? 'Fast sorter · ' + n + ' s' : 'Fast sorter · 1 s each', 14, green)
      + label(219, 188, shown ? 'Senior planner · ' + ((10 - n) * 3) + ' s' : 'Senior planner · 3 s each', 14, green);
  },
  (n, shown) => box(38, 30, 2.6, true) + ticket(199, 34, 186, 'Fast sorter', 'Local · 99%')
    + line(199, 132, 384, 132) + label(199, 157, 'Cutoff · ' + n + '%')
    + label(199, 181, shown ? (n > 99 ? '→ Customs review' : '→ Local bin') : 'Destination pending', 14, shown && n <= 99 ? rust : green),
  (n, shown) => ticket(22, 35, 112, 'WALLET', String(n)) + ticket(151, 35, 108, 'QUOTE', '3') + ticket(277, 35, 115, 'PACKED', '5')
    + line(28, 138, 389, 138) + label(23, 165, shown ? ['Held before quote', 'Held after packing', 'Paid · ' + coins(n - 5) + ' left'][rungs[2].run(n).answer] : 'Checks run in order →', 17, green),
  (n, shown) => {
    const { train, test } = splitScans(n);
    const strip = (y, name, scans) => label(17, y + 25, name, 15, green) + scans.map((scan, i) =>
      `<rect x="${105 + i * 74}" y="${y}" width="56" height="46" rx="3" fill="#faf8f4" stroke="${ink}"/>` + label(133 + i * 74, y + 31, scan.id, 21, ink, 'middle')).join('');
    return strip(31, 'Training', train) + strip(107, 'Test', test) + label(18, 184, shown ? (n ? '0 shared IDs' : '4 shared IDs') : 'Compare the parcel IDs', 16, rust);
  },
];

function beltReplay(glass, shown) {
  const positions = [1, 2, 3, 4, 5, 6];
  const parcels = positions.map(pos => {
    const x = (pos - 0.5) * 69;
    if (pos === glass) return `<path d="M${x - 9} 11h18l-2 12q-2 8-7 8t-7-8z M${x} 31v7m-7 0h14" fill="#e4bb74" stroke="${ink}" stroke-width="2"/>`;
    const size = pos === 2 ? 0.85 : 0.64;
    return box(x - 23 * size, 43 - 49 * size, size);
  }).join('');
  const belt = `<rect x="4" y="44" width="406" height="11" rx="6" fill="#d6d9cb" stroke="${ink}"/>`
    + positions.map(pos => `<circle cx="${(pos - 0.5) * 69}" cy="49.5" r="3" fill="${green}"/>`).join('');
  const headers = positions.map(pos => {
    const callout = pos === glass ? 'Fragile glass' : pos === 2 ? 'Big box' : '';
    return `<th scope="col" aria-label="Parcel ${pos}, ${callout || 'ordinary'}">#${pos}${callout && `<span>${callout}</span>`}</th>`;
  }).join('');
  const rules = [['By zone', 1], ['By size', glass - 1], ['Trained Fast sorter', 6]];
  const rows = rules.map(([name, delivered]) => {
    const marks = positions.map(pos => {
      const state = pos <= delivered ? 'delivered' : pos === delivered + 1 ? 'stopped' : 'stranded';
      const symbol = { delivered: '✓', stopped: '×', stranded: '–' }[state];
      return shown
        ? `<td aria-label="Parcel ${pos}, ${state}"><span class="${state}">${symbol}</span></td>`
        : `<td><span>${pos}</span></td>`;
    }).join('');
    return `<tbody><tr><th colspan="6" scope="rowgroup">${name}</th></tr><tr>${marks}</tr></tbody>`;
  }).join('');
  return `<div class="desk-replay"><svg viewBox="0 0 414 58" aria-hidden="true">${parcels}${belt}</svg>
    <table aria-label="Parcel order and delivery by sorting rule"><thead><tr>${headers}</tr></thead>${rows}</table></div>`;
}

function draw(chart, index, value, shown) {
  if (index === 4) {
    chart.innerHTML = beltReplay(value, shown);
    return;
  }
  chart.innerHTML = '<svg viewBox="0 0 414 202" role="img">' + charts[index](value, shown) + '</svg>';
  const diagram = chart.querySelector('svg');
  const labels = [...diagram.querySelectorAll('text')].map(node => node.textContent);
  diagram.setAttribute('aria-label', labels.join('. '));
}

const receiptPrefix = 'ftl.parcel-desk.v1.';
function previousRuns() {
  const history = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(receiptPrefix)) continue;
    const entry = JSON.parse(localStorage.getItem(key));
    if (entry && typeof entry.at === 'string' && typeof entry.choice === 'string') history.push(entry);
  }
  return history.sort((a, b) => a.at.localeCompare(b.at));
}

function initialiseStudio(studio) {
  studio.insertAdjacentHTML('beforeend', `<nav class="desk-nav" aria-label="Shorts and experiments">${rungs.map((r, i) => '<button type="button" data-rung="' + (i + 1) + '" aria-label="Part ' + (i + 1) + ', ' + r.tab + '">' + (i + 1) + ' ' + r.tab + '</button>').join('')}</nav>
  <div class="desk-layout">
    <figure class="desk-chart"><figcaption></figcaption><div class="desk-drawing"></div></figure>
    <div class="desk-controls"><p class="desk-kicker"></p><h2 tabindex="-1"></h2><p class="desk-setup"></p>
    <label class="desk-rule" for="desk-range"><span></span><output for="desk-range"></output></label>
    <input class="desk-range" id="desk-range" type="range" step="1">
    <fieldset><legend></legend><div class="desk-options"></div></fieldset>
    <button class="desk-run" type="button" disabled>Check prediction</button>
    <p class="desk-error" role="alert" hidden></p>
    <p class="desk-feedback" role="status" hidden></p>
    <details class="edit-rule"><summary></summary><label for="desk-rule-code">One-line setting</label><input id="desk-rule-code" class="rule-editor" spellcheck="false" autocomplete="off" maxlength="40"><small class="rule-syntax"></small></details></div></div>
    <details class="desk-receipts" hidden><summary>Saved predictions</summary><ol></ol></details>`);
  const find = selector => studio.querySelector(selector);
  const nav = find('.desk-nav'), range = find('.desk-range'), code = find('.rule-editor');
  const run = find('.desk-run'), options = find('.desk-options'), error = find('.desk-error');
  const feedback = find('.desk-feedback'), journal = find('.desk-receipts');
  const buttons = [...nav.querySelectorAll('button')];
  let index = 0;
  let rung = rungs[0];
  let valid = true;

  function showJournal() {
    const entries = previousRuns();
    journal.hidden = !entries.length;
    const list = journal.querySelector('ol');
    list.replaceChildren(...entries.map(entry => {
      const item = document.createElement('li');
      item.textContent = 'Part ' + entry.part + ' · ' + entry.rule + '. ' + entry.question + ' You chose ' + entry.choice + '. ' + entry.result;
      return item;
    }));
  }

  function pending() {
    options.querySelectorAll('input').forEach(option => { option.checked = false; });
    run.disabled = true;
    feedback.hidden = true;
    feedback.textContent = '';
    draw(find('.desk-drawing'), index, Number(range.value), false);
  }

  function setting() {
    const value = Number(range.value);
    const token = rung.values?.[value] ?? value;
    return rung.key + ' = ' + token;
  }

  function fromRange() {
    valid = true;
    error.hidden = true;
    code.removeAttribute('aria-invalid');
    code.value = setting();
    const value = Number(range.value);
    find('output').textContent = rung.display(value);
    find('.desk-setup').textContent = typeof rung.setup === 'function' ? rung.setup(value) : rung.setup;
    const choices = typeof rung.choices === 'function' ? rung.choices(value) : rung.choices;
    options.innerHTML = choices.map((choice, i) => '<label><input type="radio" name="desk-prediction" value="' + i + '">' + choice + '</label>').join('');
    range.setAttribute('aria-valuetext', find('output').textContent);
    pending();
  }

  function fromCode() {
    const match = code.value.trim().match(/^([a-z]+)\s*=\s*([a-z]+|\d+)$/);
    const raw = match?.[2];
    const value = rung.values ? rung.values.indexOf(raw) : Number(raw);
    if (match?.[1] !== rung.key || !Number.isInteger(value) || value < rung.min || value > rung.max) {
      pending();
      valid = false;
      code.setAttribute('aria-invalid', 'true');
      error.textContent = 'Use ' + find('.rule-syntax').textContent;
      error.hidden = false;
      return;
    }
    range.value = String(value);
    fromRange();
  }

  function selectRung(next) {
    index = next;
    rung = rungs[index];
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    find('.desk-kicker').textContent = 'Part ' + (index + 1) + ' / 5';
    find('h2').textContent = rung.title;
    find('figcaption').textContent = rung.caption;
    find('.desk-rule span').textContent = rung.control;
    range.min = rung.min;
    range.max = rung.max;
    range.value = rung.start;
    find('.edit-rule').open = false;
    find('.edit-rule summary').textContent = index === 0 ? 'Try other counts' : 'Edit rule';
    find('.rule-syntax').textContent = rung.key + ' = ' + (rung.values ? rung.values.join(' or ') : 'a whole number from ' + rung.min + ' to ' + rung.max) + '.';
    find('legend').textContent = rung.question;
    fromRange();
  }

  nav.addEventListener('click', event => {
    const button = event.target.closest('button[data-rung]');
    if (!button) return;
    const next = Number(button.dataset.rung);
    history.replaceState(null, '', '#part-0' + next);
    selectRung(next - 1);
  });
  range.addEventListener('input', fromRange);
  code.addEventListener('input', fromCode);
  options.addEventListener('change', () => {
    feedback.hidden = true;
    draw(find('.desk-drawing'), index, Number(range.value), false);
    run.disabled = !valid;
  });
  run.addEventListener('click', () => {
    const choice = options.querySelector(':checked');
    if (!choice || !valid) return;
    const value = Number(range.value);
    const { answer, message } = rung.run(value);
    const choices = [...options.querySelectorAll('label')].map(label => label.textContent);
    const record = { at: new Date().toISOString(), part: index + 1, rule: setting(), question: rung.question,
      choices, choice: choices[Number(choice.value)], result: message, correct: String(answer) === choice.value,
      assistance: 'none supplied by studio' };
    try {
      const bytes = crypto.getRandomValues(new Uint32Array(3));
      localStorage.setItem(receiptPrefix + bytes.join('.'), JSON.stringify(record));
    } catch {
      error.textContent = 'Your browser could not save this prediction. Allow local storage and try again.';
      error.hidden = false;
      return;
    }
    error.hidden = true;
    draw(find('.desk-drawing'), index, value, true);
    feedback.textContent = (record.correct ? 'Correct. ' : 'You predicted ' + record.choice + '. ') + message;
    feedback.hidden = false;
    run.disabled = true;
    try { showJournal(); } catch { /* New receipt was saved; older unreadable records stay untouched. */ }
  });
  const initial = location.hash.match(/^#part-0?([1-5])$/);
  selectRung(initial ? Number(initial[1]) - 1 : 0);
  try { showJournal(); } catch { /* The save action reports unavailable storage. */ }
}

const studio = globalThis.document?.getElementById('parcel-studio');
if (studio) initialiseStudio(studio);
export { rungs, splitScans };
