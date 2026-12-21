import { newCase } from './new-cases.mjs';
import { describeReplay, checkReplay, serializeReplay, importReplay } from './replay.mjs';
import { readChapter } from './book.mjs';
import { chapters } from './chapters.mjs';
import { calculate, expressionText } from './expression.mjs';
import { icon } from './icons.mjs';
import { crossingHint } from './crossing-hint.mjs';
import { setupPlayer } from './player.mjs';
import { revision, recall, preserve, download, esc } from './record.mjs';
import { round, replayInputs } from './model.mjs';

const $ = (id) => document.getElementById(id);
const pad = (x) => String(x).padStart(2, '0');
const body = $('lesson-body');
const studioLink = new URLSearchParams(location.search).get('ftl') === '1' ? '?ftl=1' : '';
if (studioLink) {
  for (const link of document.querySelectorAll(
    '.ftl-more a[href="probe.html"], .ftl-more a[href="bench.html"]'
  ))
    link.search = studioLink;
}
const dialog = $('dialog');
const parts = ['predict', 'build', 'fresh'];
const labels = ['Prediction', 'Build', 'Application'];
const messages = new Map();
let events = [];
let n = 1,
  part = 0;
let chapter = chapters[1];
let draft = '',
  selection = null,
  hint = false;
const viewed = new Set();
const temporary = [];
const drafts = new Map();
let restored = false;

function say(message) {
  $('status').textContent = message;
}
function warn(source, message) {
  if (message) messages.set(source, message);
  else messages.delete(source);
  $('notice').textContent = [...messages.values()].join(' ');
  $('notice').hidden = !messages.size;
}
function restoreEntries() {
  try {
    events = recall(localStorage)
      .concat(temporary)
      .sort((a, b) => a.at.localeCompare(b.at));
    warn('record', '');
  } catch {
    warn('record', 'Storage unavailable. Export your notebook before closing the page.');
  }
  $('note-dot').hidden = !events.length;
}
function save(kind, extra = {}) {
  try {
    const entry = preserve(localStorage, { unit: n, part, kind, ...extra });
    events.push(entry);
    $('note-dot').hidden = false;
    warn('save', '');
    return true;
  } catch {
    const entry = { unit: n, part, kind, ...extra, revision, at: new Date().toISOString() };
    events.push(entry);
    temporary.push(entry);
    $('note-dot').hidden = false;
    warn('save', 'Keeping your new entries in this tab. Export your notebook before closing.');
    return true;
  }
}
function previous(kind, activity = part) {
  return events.findLast((e) => e.unit === n && e.part === activity && e.kind === kind);
}
function hasSeen(unit) {
  return (
    viewed.has(unit) ||
    events.some((e) => e.unit === unit && !e.questionOnly && ['answer', 'look', 'replay'].includes(e.kind))
  );
}
function assist(reason) {
  return save('look', { reason });
}

for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon);
restoreEntries();
window.addEventListener('storage', restoreEntries);
function answered() {
  const last = previous('answer', 0);
  return part !== 0 || Boolean(last && (!last.questionOnly || viewed.has(n)));
}
function opening(unit, matching) {
  const notice = $('back-to-question');
  if (unit !== n || part !== 0 || !notice) return;
  if (notice.hidden !== matching) {
    notice.hidden = matching;
    $('attempt').hidden = !matching;
  }
  if (!matching) {
    const explanation = restored
      ? 'You opened a saved replay. Use Build to test a rule here, or restore the starting example to answer its prediction.'
      : answered()
        ? 'Your prediction is saved. You can keep exploring. The lesson explanation uses the starting example.'
        : 'You have more evidence now. Keep exploring, or restore the starting example to answer the original question. The notebook keeps the help you used.';
    const note = notice.querySelector('p');
    if (note.textContent !== explanation) note.textContent = explanation;
  }
}
const player = setupPlayer({
  reveal: assist,
  warn,
  say,
  opening,
  showPreview,
  answered,
  visiting: (unit) => go(unit),
});
function go(unit, index = 0, { scroll = true, update = true } = {}) {
  restored = false;
  n = unit;
  part = index;
  chapter = chapters[unit];
  const once = hasSeen(n);
  if (index !== 0) {
    if (!once) assist('Started in another activity');
    viewed.add(n);
  }
  draft = drafts.get(n) ?? previous('answer', 1)?.code ?? chapter.build.start;
  hint = false;
  selection = null;
  $('counter').textContent = `${pad(unit)} / 08`;
  $('chapter-name').textContent = chapter.name;
  $('back').disabled = n === 1;
  $('next').disabled = n === 8;
  document.title = chapter.name + ' · Ocean Lab';
  renderPart();
  player.jumpTo(n, once || index !== 0);
  if (update) setAddress();
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
}

function setAddress() {
  const u = new URL(location.href);
  u.hash = `lesson-${n}-${parts[part]}`;
  history.replaceState(null, '', u);
}

function switchPart(i) {
  part = i;
  hint = false;
  selection = null;
  draft = drafts.get(n) ?? previous('answer', 1)?.code ?? chapter.build.start;
  if (part !== 0) {
    if (!hasSeen(n)) assist('Opened an activity before predicting');
    viewed.add(n);
    player.show();
  }
  renderPart();
  setAddress();
  $('lesson').focus({ preventScroll: true });
  if ($('lesson').getBoundingClientRect().top < 0) $('lesson').scrollIntoView({ block: 'start' });
}

function renderPart() {
  for (const b of document.querySelectorAll('[data-part]')) {
    if (Number(b.dataset.part) === part) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  }
  if (part === 2) player.pause();
  $('new-case').hidden = part !== 2;
  $('new-case').innerHTML = part === 2 ? newCase(n) : '';
  for (const key of ['player', 'settings', 'detail']) $(key).hidden = part === 2;
  if (part === 2) $('my-kit').hidden = true;
  updateGuide();
  const task = chapter[parts[part]];
  const question = part === 0 ? chapter.title : part === 1 ? 'Write the rule' : 'A different case';
  const intro = part === 0 ? chapter.intro : part === 1 ? task.intro : task.question;
  body.innerHTML = `<h1>${question}</h1><p class="lede">${intro}</p>
    ${
      part === 0
        ? `<div class="box" id="back-to-question" hidden>
      <p></p>
      <button class="secondary" type="button" data-action="return-start">Restore the starting example</button>
    </div>`
        : ''
    }
    <form id="attempt">
      ${part === 1 ? exercise(task) : choices(task)}
      <div class="box" id="hint-copy" hidden>${part === 1 ? task.help : task.hint}</div>
      <div class="actions">
        <button class="primary" type="submit">${['Check prediction', 'Run checks', 'Check answer'][part]} ${icon(part === 1 ? 'code' : 'arrow')}</button>
        <button type="button" id="hint" aria-expanded="false" class="hint">${icon('hint')} Hint</button>
      </div>
    </form>
    <section id="reply" tabindex="-1" aria-live="polite"></section>
    <div id="teaching"></div>`;
  if (part === 1) {
    $('edit').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        $('attempt').requestSubmit();
      }
    });
    $('edit').addEventListener('input', () => {
      draft = $('edit').value;
      drafts.set(n, draft);
      showResult();
      clearFeedback();
    });
    $('preview-case').onchange = showResult;
    showResult();
  }
  $('hint').onclick = () => {
    const visible = $('hint-copy').hidden;
    if (visible && !hint) {
      if (!save('hint', { question: intro, text: $('hint-copy').textContent })) return;
      hint = true;
    }
    $('hint-copy').hidden = !visible;
    $('hint').setAttribute('aria-expanded', String(visible));
    if (visible) $('hint-copy').scrollIntoView({ block: 'nearest' });
  };
  $('attempt').onchange = (event) => {
    if (event.target.name === 'choice') {
      selection = Number(event.target.value);
      clearFeedback();
    }
  };
  $('attempt').onsubmit = submit;
  if (part === 1)
    $('teaching').innerHTML =
      `<div class="nextline"><button class="guide" data-action="explain">${icon('book')} How it works</button>
    <button class="guide" data-action="copy">${icon('download')} Save function</button></div>`;
  if (n === 1 && part === 1)
    $('teaching').insertAdjacentHTML(
      'afterbegin',
      '<div class="explain"><a href="craft.html">Build the inspector →</a><p>Repair a moving label, a timeline and a phone layout in three live edits.</p></div>'
    );
  if (part === 0) {
    opening(n, player.opening());
    const last = previous('answer', 0);
    if (n === 6 && last?.questionOnly && !hasSeen(6)) {
      const prompt = crossingHint(last.choice);
      if (prompt) offerQuestion(prompt);
    } else if (last) showExplanation();
  }
}
function clearFeedback() {
  const teaching = $('teaching');
  if (teaching && $('reply').contains(teaching)) $('reply').after(teaching);
  $('reply').replaceChildren();
}
function choices(task) {
  return `<fieldset><legend ${part === 2 ? 'class="sr"' : ''}>${task.question}</legend>${task.choices
    .map(
      ([label], i) =>
        `<label class="choice"><input type="radio" name="choice" value="${i}" required><span>${label}</span></label>`
    )
    .join('')}</fieldset>`;
}
function exercise(task) {
  const data = task.cases[0][0];
  return `<label class="preview-label">Preview with
    <select id="preview-case">
      <option value="0">My replay</option>
      ${task.cases.map((_, i) => `<option value="${i + 1}">Fixed test ${i + 1}</option>`).join('')}
    </select></label>
    <div class="readings">${Object.keys(data)
      .map((k) => `<span data-reading="${k}"></span>`)
      .join('')}</div>
    <p class="muted" id="input-note"></p>
    <div class="code"><label for="edit">const ${task.target} =</label><textarea rows="2" autocomplete="off" spellcheck="false" maxlength="160" id="edit" required>${esc(draft)}</textarea>
    <output id="calc" aria-live="off" for="edit preview-case"></output></div>
    <p class="muted" style="margin-top:10px">Use + − * / and parentheses. The four checks use fixed examples.</p>`;
}
const resultUnits = ['', 'cm', 's', 'cm', 'm per m', 'm', 'cm', 'pixels', 'cm'];
function showPreview(unit, time, p, canvas) {
  if (part !== 1 || unit !== n || !$('preview-case') || $('preview-case').value !== '0') return;
  const ratio = Math.min(2, window.devicePixelRatio);
  const size =
    unit === 7
      ? {
          width: canvas.clientWidth * ratio,
          height: canvas.clientHeight * ratio,
          drawnWidth: canvas.width,
          drawnHeight: canvas.height,
        }
      : null;
  showValues(replayInputs(n, time, p, size));
}
function showResult() {
  const index = Number($('preview-case').value);
  if (index) {
    showValues({
      values: chapter.build.cases[index - 1][0],
      note: `Test ${index} of 4 · These numbers stay fixed as you scrub.`,
    });
  } else {
    const { unit, time, settings } = player.current();
    showPreview(unit, time, settings, $('bay'));
  }
}
function showValues({ values, note }) {
  function update(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }
  update($('input-note'), note);
  for (const item of body.querySelectorAll('[data-reading]')) {
    const key = item.dataset.reading;
    item.hidden = !values;
    if (values) update(item, key + ' = ' + round(values[key], n === 4 ? 7 : 4));
  }
  if (!values) return update($('calc'), 'Waiting for two readings');
  try {
    const result = calculate(draft, values);
    update(
      $('calc'),
      'Your rule → ' +
        round(result, 5) +
        ' ' +
        resultUnits[n] +
        (n === 7 && $('preview-case').value === '0' ? ' before rounding' : '')
    );
  } catch (e) {
    update($('calc'), e.message);
  }
}
function assess(task) {
  for (const [i, [data, target]] of task.cases.entries()) {
    try {
      const actual = calculate(draft, data);
      if (Math.abs(actual - target) > 1e-7) {
        const input = Object.entries(data)
          .map(([key, value]) => key + ' = ' + value)
          .join(', ');
        return [
          false,
          `Fixed test ${i + 1} uses ${input}. Your rule returned ${round(actual, 6)}. It should give ${target}. Try that case by hand, then change one operation.`,
          i + 1,
        ];
      }
    } catch (e) {
      return [false, 'Fixed test ' + (i + 1) + ' · ' + e.message, i + 1];
    }
  }
  return [
    true,
    `Your rule matches all ${task.cases.length} examples. Save the function to use it outside this lesson.`,
  ];
}
function offerQuestion({ question, request }) {
  $('reply').innerHTML = `<div class="feedback" data-pass="false">
    <strong>Check the crossing again</strong><p>${esc(question)}</p></div>
    <div class="actions"><button class="secondary" data-action="again">Try again</button>
    <button class="guide" data-action="inspect">Show the measurement</button></div>
    <details class="relay"><summary>Use the same question with an assistant</summary>
    <p>Optional. In an assistant connected to the Studio version of ftl, paste the request below. It contains just the crossing and your choice. This page sends nothing.</p>
    <label for="hint-request">Request for the assistant</label>
    <textarea id="hint-request" readonly rows="6">${esc('Call ftl_ocean_hint with ' + JSON.stringify(request) + '. Repeat only the returned question and wait for my next try.')}</textarea>
    <button class="guide" data-action="select-request">Select request</button>
    </details>`;
}
function focusReply() {
  $('reply').focus({ preventScroll: true });
  if ($('reply').getBoundingClientRect().bottom > innerHeight)
    $('reply').scrollIntoView({ block: 'nearest' });
}
function submit(event) {
  event.preventDefault();
  if (part !== 1 && selection == null) return;
  if (part === 0 && !player.opening()) return;
  clearFeedback();
  const task = chapter[parts[part]];
  const help = events.filter(
    (e) =>
      e.unit === n &&
      ((e.part === part && ['look', 'hint'].includes(e.kind)) ||
        (e.kind === 'look' && e.reason === 'Opened the field guide'))
  );
  const [ok, comment, failedTest] =
    part === 1 ? assess(task) : [selection === task.answer, task.choices[selection][1]];
  const probe =
    n === 6 && part === 0 && !ok && !previous('answer') && !hasSeen(n) ? crossingHint(selection) : null;
  const entry = {
    question: part === 1 ? task.intro : task.question,
    prompt: part === 0 ? chapter.intro : undefined,
    choices: task.choices?.map((c) => c[0]),
    answer: part === 1 ? draft : task.choices[selection][0],
    code: part === 1 ? draft : undefined,
    assistance: [...new Set(help.map((e) => e.text ?? e.reason))],
    preview:
      part === 1
        ? $('preview-case').value === '0'
          ? 'replay'
          : 'fixed ' + $('preview-case').value
        : undefined,
    reviewedBefore: hasSeen(n),
    ok,
    ...(probe ? { questionOnly: true, choice: selection, comment: probe.question } : { comment }),
    replay: part === 2 ? undefined : player.current(),
  };
  if (!save('answer', entry)) return;
  if (probe) {
    save('hint', { question: task.question, text: probe.question });
    offerQuestion(probe);
    focusReply();
    return;
  }
  player.show();
  if (part === 0) showExplanation();
  const title =
    part === 1
      ? ok
        ? 'All checks passed'
        : 'Check your expression'
      : ok
        ? 'What the evidence shows'
        : 'Look again';
  $('reply').innerHTML =
    `<div class="feedback" data-pass="${ok}"><strong>${title}</strong><p>${esc(comment)}</p></div>
    <div class="actions">
    ${failedTest ? `<button class="secondary" data-action="inspect-test" data-number="${failedTest}">Preview test ${failedTest}</button>` : ''}
    ${!ok ? '<button class="secondary" data-action="again">Try again</button>' : ''}
    <button class="${ok ? 'primary' : 'guide'}" data-action="advance">${part === 0 ? 'Build the rule' : part === 1 ? 'Try a new case' : n === 8 ? 'See my notebook' : 'Next lesson'} ${icon('arrow')}</button></div>`;
  if (part === 0) {
    $('reply').querySelector('strong').textContent = title + ' · Starting example';
    $('reply').querySelector('.actions').before($('teaching'));
  }
  focusReply();
}
function showExplanation() {
  $('teaching').innerHTML =
    `<div class="explain">${n === 1 ? `<p>Rewind one step. Compare the gap for each ride. Come back to zero and turn on Outline.</p><details><summary>Check my reading</summary><p>${chapter.reveal}</p><p>${chapter.tryIt}</p></details>` : `<p>${chapter.reveal}</p><p>${chapter.tryIt}</p>`}</div>`;
}
function updateGuide() {
  $('reader').innerHTML = `<div class="row">
    <button class="guide" data-action="explain">${icon('book')} Read the field guide</button>
    ${[2, 3, 5].includes(n) ? `<a class="guide" href="bench.html${studioLink}#${n === 5 ? 'board' : n === 3 ? 'crossing' : 'single'}">Wave bench</a>` : ''}
    <a class="guide" href="probe.html${studioLink}">Pin a wave</a>
    <a class="guide" href="craft.html">Build the inspector</a>
    <button ${part === 2 ? 'hidden' : ''} class="guide" id="pin" data-action="pin">${icon('plus')} Save replay</button>
  </div>`;
}
function modal(title, html) {
  player.pause();
  $('dialog-title').textContent = title;
  $('contents').innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function showOutline() {
  const links = chapters
    .slice(1)
    .map((lesson, i) => {
      const unit = i + 1;
      const attempts = events.filter((x) => x.unit === unit && x.kind === 'answer').length;
      return `<button class="menu" data-unit="${unit}" ${n === unit ? 'aria-current="page"' : ''}><span class="muted">${pad(unit)}</span>
    <span>${lesson.name}<small>${esc(lesson.title)}</small></span>
    ${attempts ? icon('book') : icon('right')}</button>`;
    })
    .join('');
  modal('Build a rideable ocean', links);
}
function notebook() {
  const list = events
    .map((e, i) => ({ e, i }))
    .reverse()
    .filter(({ e }) => ['answer', 'replay'].includes(e.kind));
  modal(
    'Notebook',
    `<p>${temporary.length ? 'Some entries live only in this tab. Export them before closing.' : 'These attempts and replays stay in this browser.'} Each retry gets its own entry.</p>
    <div class="actions"><button class="primary" data-action="export">${icon('download')} Export JSON</button>
    <button ${part === 2 ? 'hidden' : ''} class="secondary" data-action="pin">Save current replay</button>
    <button class="guide" data-action="open">Open replay file</button></div>
    <p id="file-error" role="alert"></p>
    ${
      list.length
        ? list
            .map(
              ({ e, i }) => `<article class="entry">
    <time>${pad(e.unit)} · ${esc(new Date(e.at).toLocaleString())}</time>
    <strong>${e.kind === 'replay' ? 'Replay' : labels[e.part]} · ${chapters[e.unit].name}</strong>
    ${
      e.kind === 'replay'
        ? `<p>${esc(describeReplay(e.replay))}</p>`
        : `<p>${esc(e.question)}</p><p><b>${esc(e.answer)}</b></p><p>${esc(e.comment)}</p>
    <p class="muted">${e.assistance.includes('Opened the field guide') ? 'Field guide opened in this lesson' : e.assistance.length ? 'Used help or replay' : 'No hint recorded for this activity'}</p>`
    }
    ${e.part === 2 && e.kind === 'answer' ? `<button class="guide" data-unit="${e.unit}" data-fresh>Reopen case</button>` : `<button class="guide" data-record="${i}">${icon('play')} Reopen replay</button>${e.part === 1 && e.kind === 'answer' && e.code ? ` <button class="guide" data-edit="${i}">Try this expression</button>` : ''} <button class="guide" data-send="${i}">${icon('download')} Download replay</button>`}</article>`
            )
            .join('')
        : '<p class="box">Check a prediction or save a replay to leave your first entry.</p>'
    }`
  );
}
function guide() {
  assist('Opened the field guide');
  modal(chapter.name, '<div id="book">Opening chapter…</div>');
  readChapter(pad(n), $('book'));
}
function help() {
  modal(
    'Inside Ocean Lab',
    `<p>Build an instrument that shows how a surfboard moves over water. Start by comparing two paused rides. Then solve each chapter’s short coding problem and try it in a new setting.</p>
  <h3>Inspect a ride</h3><p>Drag across the board to orbit, or choose Side or Top. Focus the scene and use the arrows to orbit. Hold Shift and press the left or right arrow to take one step. Space plays or pauses. You can also drag the graph.</p>
  <h3>Try a different rule</h3><p>Build accepts a single arithmetic expression. The numbers follow your replay. Use the preview menu to try each of the four fixed tests. Run checks tries all four. You can repeat any task, skip ahead or return through the lesson menu.</p>
  <h3>Try your own replay</h3><p>Download the two pairs of gaps in centimetres. Each pair gives the previous gap and the current one. With the Studio version of ftl, run <code>ftl play ocean --experiment experiment.json</code> in the download folder. Change A to [16, 10] and save the file. Step back once in the browser.</p>
  <button class="guide" data-action="experiment">Download experiment.json</button>
  <h3>Jump from a file</h3><p>Start <code>ftl play ocean --experiment starter/jump/experiment.json</code> from the Ocean folder. It opens lesson 8. Change <code>launch</code> from 2.45 to 3.20 and save. The time and camera stay put. The ruler follows <code>point</code>, either <code>base</code> or <code>eye</code>. Press Ride it again to see the whole flight.</p>
  <h3>Keep your work</h3><p>Save a replay to return to the measured instant. Your notebook keeps choices, hints and code in this browser. Export a copy before changing device, browser or local web address.</p>
  <p>These are teaching examples. The judge measures the centre of the board. It ignores the fins and curved ends.</p>`
  );
}
function saveFunction() {
  const task = chapter.build;
  try {
    for (const [data] of task.cases) calculate(draft, data);
  } catch (e) {
    say(e.message);
    $('edit').focus();
    return;
  }
  const name = task.target,
    args = Object.keys(task.cases[0][0]);
  download(
    name + '.mjs',
    `// Ocean Lab • ${chapter.name}\nexport function ${name}(${args.join(', ')}) {\n  return ${expressionText(draft)};\n}\n`,
    'text/javascript'
  );
}
document.addEventListener('click', (e) => {
  const item = e.target.closest('button');
  if (!item) return;
  const { action, unit, part: index, record } = item.dataset;
  if (index !== undefined) switchPart(Number(index));
  if (unit) {
    dialog.close();
    go(Number(unit), item.hasAttribute('data-fresh') ? 2 : 0);
  }
  if (record !== undefined) {
    const entry = events[Number(record)];
    try {
      const replay = checkReplay(entry.replay);
      dialog.close();
      go(entry.unit, entry.part);
      restored = true;
      player.restore(replay);
      say('Saved replay restored.');
    } catch (err) {
      $('file-error').textContent = err.message;
    }
  }
  if (item.dataset.edit !== undefined) {
    const entry = events[Number(item.dataset.edit)];
    const edited = entry.code;
    if (typeof edited !== 'string' || edited.length > 160) return;
    let replay;
    try {
      replay = checkReplay(entry.replay);
    } catch (err) {
      $('file-error').textContent = err.message;
      return;
    }
    dialog.close();
    go(entry.unit, 1);
    player.restore(replay);
    // Show a previous attempt without changing its recorded result.
    $('edit').value = edited;
    const preview = /^fixed ([1-4])$/.exec(entry.preview);
    $('preview-case').value = preview?.[1] ?? '0';
    draft = edited;
    showResult();
    $('edit').focus();
    say('Previous expression and replay loaded. The notebook keeps your other attempts.');
  }
  if (item.dataset.send !== undefined) {
    try {
      const entry = events[Number(item.dataset.send)];
      const json = serializeReplay(entry.replay);
      download('ocean-' + entry.unit + '-' + JSON.parse(json).trace + '.json', json);
    } catch (err) {
      $('file-error').textContent = err.message;
    }
  }
  switch (action) {
    case 'return-start':
      restored = false;
      player.restoreOpening();
      ($('attempt').querySelector('input:checked') ?? $('attempt').querySelector('input')).focus();
      break;
    case 'inspect':
      if (n === 6 && part === 0) {
        assist('Opened the crossing after a prediction');
        viewed.add(n);
        player.show();
        showExplanation();
        clearFeedback();
        $('gate').click();
        $('detail').scrollIntoView({ block: 'nearest' });
        $('gate').focus({ preventScroll: true });
      }
      break;
    case 'select-request':
      $('hint-request').focus();
      $('hint-request').select();
      break;
    case 'inspect-test':
      $('preview-case').value = item.dataset.number;
      showResult();
      $('preview-case').focus();
      $('preview-case').scrollIntoView({ block: 'start' });
      break;
    case 'again':
      if (part === 1) {
        clearFeedback();
        $('edit').focus();
        break;
      }
      if (part === 0 && !player.opening()) player.restoreOpening();
      renderPart();
      selection = null;
      $('attempt').querySelector('input').focus();
      break;
    case 'open':
      $('import').click();
      break;
    case 'experiment':
      download('experiment.json', JSON.stringify({ A: [18, 10], B: [2, 10] }, null, 2));
      break;
    case 'copy':
      saveFunction();
      break;
    case 'advance':
      if (part < 2) switchPart(part + 1);
      else if (n < 8) go(n + 1);
      else notebook();
      break;
    case 'read-end':
      dialog.close();
      break;
    case 'explain':
      guide();
      break;
    case 'pin':
      if (!player.current().open) {
        assist('Inspected a saved replay');
        player.show();
      }
      if (save('replay', { replay: player.current() })) notebook();
      break;
    case 'export':
      download('ocean-notebook.json', JSON.stringify(events, null, 2));
      break;
  }
});
dialog.addEventListener('click', (e) => {
  const route = /^index\.html#lesson-([1-8])(?:-(predict|build|fresh))?$/.exec(
    e.target.closest('a')?.getAttribute('href') ?? ''
  );
  if (!route) return;
  e.preventDefault();
  dialog.close();
  const unit = Number(route[1]),
    index = Math.max(0, parts.indexOf(route[2]));
  if (unit !== n) go(unit, index);
  else if (index !== part) switchPart(index);
});
$('import').onchange = async () => {
  const file = $('import').files[0];
  $('import').value = '';
  if (!file) return;
  try {
    if (file.size > 8192) throw Error('Choose a single replay under 8 KB.');
    const replay = importReplay(await file.text());
    dialog.close();
    go(replay.unit);
    assist('Opened a shared replay');
    restored = true;
    player.restore(replay);
    say('Open replay. ' + describeReplay(replay));
  } catch (err) {
    if ($('file-error')) $('file-error').textContent = err.message;
    else warn('open', err.message);
  }
};
$('notes').onclick = notebook;
$('choose').onclick = showOutline;
$('help').onclick = help;
$('back').onclick = () => go(n - 1);
$('next').onclick = () => go(n + 1);
$('close').onclick = () => dialog.close();
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      dialog.close();
  }
});
function route() {
  const route = /^#lesson-([1-8])(?:-(predict|build|fresh))?$/.exec(location.hash);
  go(route ? Number(route[1]) : 1, Math.max(0, parts.indexOf(route?.[2])), {
    scroll: false,
    update: false,
  });
}
addEventListener('hashchange', () => {
  if (location.hash.startsWith('#lesson-')) route();
});
route();
