import { DEFAULT_POLICY, INITIAL_STATE, TRAINING_CASES, runScenario, sourceForPolicy, validate } from './model.mjs';
import { createNotebook } from './session.mjs';

const $ = (selector) => document.querySelector(selector);
const text = (selector, value) => { $(selector).textContent = value; };
const safeJSON = (value) => JSON.stringify(value, (_key, v) => typeof v === 'number' && !Number.isFinite(v) ? String(v) : v, 2);
let storage;
try { storage = window.localStorage; }
catch { storage = { getItem() { throw new Error('Storage access is unavailable.'); } }; }
const notebook = createNotebook(storage);
const inMemoryDrafts = {};
let activeBuild;
let caseIndex = 0;
let step = 0;

function status(message = 'Saved locally · export before clearing browser data.') { text('#save-status', message); }
function readForm(id) {
  const form = $(`#${id}-form`);
  const data = Object.fromEntries(new FormData(form));
  if (id !== 'build') return { ...data, variant: Number(form.dataset.variant ?? 0) };
  return { policy: { ...DEFAULT_POLICY, clock: data.clock, capacityMs: Number(data.capacityMs),
    schema: form.elements.schema.checked, sequence: form.elements.sequence.checked, movement: form.elements.movement.checked }, reason: data.reason };
}
function restoreForm(id, data) {
  const form = $(`#${id}-form`);
  if (data.variant) applyVariant(id);
  const fields = id === 'build' ? { ...data.policy, reason: data.reason } : data;
  for (const [name, value] of Object.entries(fields)) {
    const field = form.elements.namedItem(name);
    if (!field) continue;
    if (field.type === 'checkbox') { field.checked = Boolean(value); continue; }
    field.value = value;
  }
}
function applyVariant(id) {
  $(`#${id}-form`).dataset.variant = '1';
  if (id === 'trust') {
    $('#trust-form h3').textContent = 'A client sends a final position of 9 m and a requested move of +0.4 m.';
    $('#trust-form h3 + p').textContent = 'The server last accepted position 1 m. Which update keeps the result under server rules?';
    $('#trust-choice').options[1].textContent = 'Apply both the requested move and supplied final position';
    $('#trust-choice').options[2].textContent = 'Validate the requested move; derive position from accepted state';
  }
  if (id === 'time') {
    $('#time-form h3').textContent = 'Four commands again; now the cap is 300 ms.';
    $('#time-form h3 + p').textContent = 'Start at time 0 with zero credit. Four ordered 100 ms commands arrive at time 400, each requesting +0.6 m. How many can spend time from this bank?';
  }
  if (id === 'transfer') {
    $('#transfer>p').textContent = 'A different arena allows 5 m/s and commands up to 60 ms. Accommodate two full commands together, but no more after idle. Start at time 0 with zero credit. At time 120, sequence 1 spends 60 ms; an impossible sequence 2 is then rejected. A corrected sequence 2 requests 0.2 m at time 120.';
    $('label[for=transfer-dx]').textContent = 'Maximum legal displacement per 60 ms command (m)';
    $('label[for=transfer-choice]').textContent = 'What should happen to the corrected sequence 2 at time 120?';
  }
}
function startFresh(id) {
  applyVariant(id);
  const form = $(`#${id}-form`);
  for (const field of form.elements) {
    if (field.tagName === 'BUTTON') continue;
    field.value = '';
  }
  $(`#${id}-feedback`).hidden = true;
  const draft = readForm(id); inMemoryDrafts[id] = draft;
  try { notebook.draft(id, draft); status('Fresh case saved.'); } catch(error) { status(error.message); }
}
function feedback(id, passed, headline, explanation) {
  const box = $(`#${id}-feedback`);
  box.replaceChildren();
  const lead = document.createElement('p'); lead.className = `verdict ${passed ? 'pass' : 'fail'}`; lead.textContent = headline;
  const body = document.createElement('p'); body.textContent = explanation;
  box.append(lead, body); box.hidden = false;
}
function commit(id, question, response, result) {
  // Retain the actual displayed context, prompt, labels and option wording,
  // not an author's later paraphrase of the question. Values live in response.
  const form = $(`#${id}-form`).cloneNode(true);
  form.querySelectorAll('.feedback, button').forEach(node => node.remove());
  const context = [...$(`#${id}-form`).closest('section').children].filter(node => node.tagName === 'P').map(node => node.textContent);
  const original = [...context, form.textContent].join('\n').trim();
  try { notebook.submit(id, original, response, JSON.parse(safeJSON(result))); }
  catch (error) { status(error.message); return false; }
  status(); renderHistory(); return true;
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function renderHistory() {
  const node = $('#history'); node.replaceChildren();
  if (!notebook.state.attempts.length) { node.textContent = 'No committed attempts yet.'; return; }
  notebook.state.attempts.forEach((attempt, index) => {
    const article = document.createElement('article');
    const title = document.createElement('p'); title.textContent = `${index + 1}. ${attempt.id} · ${attempt.result.passed ? 'contract met' : 'review feedback'} · ${attempt.at}`;
    const detail = document.createElement('details');
    const summary = document.createElement('summary'); summary.textContent = 'Original question, response and result';
    const pre = document.createElement('pre'); pre.textContent = safeJSON(attempt);
    detail.append(summary, pre); article.append(title, detail); node.append(article);
  });
}
function replayFeedback(attempt) {
  const { id, result } = attempt;
  if (id === 'build') { activeBuild = attempt; showBuild(attempt); return; }
  if (result.headline) feedback(id, result.passed, result.headline, result.explanation);
  if (!result.passed && !attempt.response.variant) freshButton(id, () => startFresh(id));
}

for (const id of ['trust', 'time', 'build', 'transfer']) {
  if (notebook.state.drafts[id]) restoreForm(id, notebook.state.drafts[id]);
  $(`#${id}-form`).addEventListener('input', () => {
    const draft = readForm(id); inMemoryDrafts[id] = draft;
    try { notebook.draft(id, draft); status('Draft saved · submit to record a result.'); }
    catch (error) { status(error.message); $(`#${id}-feedback`).hidden = true; return; }
    $(`#${id}-feedback`).hidden = true;
    if (id === 'build' && activeBuild) status('Configuration changed · results below still belong to your last submitted build.');
  });
}

$('#trust-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const response = readForm('trust');
  const passed = response.choice === 'derive';
  const result = { passed, headline: passed ? 'The server retains authority.' : 'This update crosses the boundary.',
    explanation: response.choice === 'both' ? 'Applying the supplied result gives a client claim authority it has not earned. Validate the move separately and derive the result only from server-owned rules.' : response.choice === 'ban' ? 'An invalid field warrants rejecting or ignoring that claim. It does not prove intent or justify a permanent ban. Validate the move separately; derive the result on the server.' : 'Validate movement against server rules and derive the result from accepted state. A score changes only with a server-owned scoring event. The client can request an action; it cannot declare the result.' };
  if (!commit('trust', $('#trust-form h3').textContent + ' ' + $('#trust-form h3 + p').textContent, response, result)) return;
  feedback('trust', passed, result.headline, result.explanation);
  if (!passed && !response.variant) freshButton('trust', () => startFresh('trust'));
});
function freshButton(id, action) {
  const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Try a fresh case';
  button.addEventListener('click', () => { action(); button.remove(); });
  $(`#${id}-feedback`).append(button);
}

$('#worked-example').addEventListener('toggle', () => {
  if (!$('#worked-example').open) return;
  try { notebook.help('Opened two-command worked example'); status(); }
  catch (error) { status(error.message); }
});
for (const anchor of document.querySelectorAll('nav a')) {
  anchor.addEventListener('click', () => {
    try { notebook.help(`Visited lesson section ${anchor.getAttribute('href')}`); }
    catch (error) { status(error.message); }
  });
}
$('#code-panel').addEventListener('toggle', () => {
  if (!$('#code-panel').open) return;
  try { notebook.help('Inspected generated validator source'); }
  catch (error) { status(error.message); }
});
const worked = { actions: [{ seq: 1, dtMs: 100, dx: .6, at: 200 }, { seq: 2, dtMs: 100, dx: .6, at: 200 }], expectedAccepted: [true,true], eventKinds: ['valid','valid'] };
text('#worked-output', runScenario(worked, { ...DEFAULT_POLICY, clock: 'bank', capacityMs: 400 }).rows.map((r,i) => `Command ${i+1}: ${r.details.availableMs} ms available → ${r.accepted ? 'accept' : 'reject'} → ${r.state.creditMs} ms remain; x = ${r.state.x.toFixed(1)} m.`).join('\n'));

$('#time-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const response = readForm('time'); const capacity = response.variant ? 300 : 200;
  const resultRows = runScenario(TRAINING_CASES.find(s => s.id === 'jitter'), { ...DEFAULT_POLICY, clock: 'bank', capacityMs: capacity });
  const expected = resultRows.rows.filter(r => r.accepted).length; const passed = Number(response.count) === expected;
  const result = { passed, headline: `${expected} accepted; you predicted ${response.count}.`, explanation: `The cap admits ${capacity} ms, so it pays for ${expected} commands of 100 ms. Later commands cannot spend that time again. Receipt time remains 400 ms. A smaller cap can reject legal delayed traffic; see the bank rule above.`, rows: resultRows };
  if (!commit('time', `Four 100 ms commands at time 400; zero initial credit; capacity ${capacity} ms. How many accepted?`, response, result)) return;
  feedback('time', passed, result.headline, result.explanation);
  if (!passed && !response.variant) freshButton('time', () => startFresh('time'));
});

$('#build-form').addEventListener('submit', (event) => {
  event.preventDefault(); const response = readForm('build');
  const cases = TRAINING_CASES.map(scenario => ({ id: scenario.id, ...runScenario(scenario, response.policy) }));
  const result = { passed: cases.every(c => c.matched), cases, source: sourceForPolicy(response.policy) };
  const question = 'Assemble a validator for up to 400 ms cumulative delayed movement, server speed 6 m/s, commands from 1 to 100 ms, ordered sequence and unchanged rejected state.';
  if (!commit('build', question, response, result)) return;
  activeBuild = notebook.state.attempts.at(-1);
  caseIndex = Math.max(0, cases.findIndex(c => !c.matched));
  step = Math.max(0, cases[caseIndex].rows.findIndex(row => !row.matched));
  showBuild(activeBuild);
});
function showBuild(attempt) {
  const cases = attempt.result.cases;
  const counts = cases.reduce((sum, c) => {
    for (const [key, value] of Object.entries(c.confusion)) sum[key] = (sum[key] ?? 0) + value;
    return sum;
  }, {});
  const bad = cases.find(c => !c.matched);
  const first = bad?.rows.find(r => !r.matched);
  const expected = first?.expectedAccepted ? 'accept' : 'reject';
  const reason = bad ? `First mismatch in “${TRAINING_CASES.find(s => s.id === bad.id).title}”: expected ${expected}, observed ${first.accepted ? 'accept' : 'reject'}. ${first.reason}` : 'All ten scenarios match their stated contract. This is synthetic fixture coverage, not a production security claim.';
  feedback('build', attempt.result.passed, `${counts.falsePositives} legal actions rejected · ${counts.falseNegatives} invalid actions accepted`, `${reason} ${counts.excludedProtocol} out-of-order protocol delivery is excluded from those counts. Inspect its input below; review the time-bank rule or trust boundary before changing your component.`);
  const link = document.createElement('a'); link.href = '#bank-rule'; link.textContent = 'Review the time-bank rule'; $('#build-feedback').append(link);
  $('#lab').hidden = false;
  $('#scenario').replaceChildren(...TRAINING_CASES.map((c, i) => { const option = document.createElement('option'); option.value = i; option.textContent = c.title; return option; }));
  $('#scenario').value = caseIndex;
  text('#source', attempt.result.source);
  renderTrace();
}
function format(n) { return typeof n === 'number' ? Number(n.toFixed(3)).toString() : String(n); }
function renderTrace() {
  if (!activeBuild) return;
  const scenario = TRAINING_CASES[caseIndex]; const outcome = activeBuild.result.cases[caseIndex];
  step = Math.max(0, Math.min(step, outcome.rows.length - 1));
  const row = outcome.rows[step];
  text('#scenario-description', scenario.description);
  text('#step-label', `Command ${step + 1} / ${outcome.rows.length}`);
  $('#back').disabled = step === 0; $('#forward').disabled = step === outcome.rows.length - 1;
  $('#player').style.left = `${row.state.x / 12 * 100}%`;
  text('#position', `Accepted position ${format(row.state.x)} m`);
  const preceding = step ? outcome.rows[step - 1].state : INITIAL_STATE;
  text('#decision', `${row.accepted ? 'ACCEPT' : 'REJECT'} · ${row.reason}\nInput: seq ${format(row.action.seq)}, duration ${format(row.action.dtMs)} ms, dx ${format(row.action.dx)} m; server at ${format(row.action.at)} ms.\nAvailable ${format(row.details.availableMs)} ms; cost ${format(row.details.costMs)} ms; maximum |dx| ${format(row.details.limitDx)} m.\nBefore: x ${format(preceding.x)} m, seq ${preceding.seq}, credit ${format(preceding.creditMs)} ms. After: x ${format(row.state.x)} m, seq ${row.state.seq}, credit ${format(row.state.creditMs)} ms.\nFixture: ${row.eventKind}; expected ${row.expectedAccepted ? 'accept' : 'reject'}; ${row.matched ? 'matches' : 'mismatch'}.`);
  $('#decision').style.whiteSpace = 'pre-line';
  const table = document.createElement('table');
  const head = document.createElement('thead'); head.innerHTML = '<tr><th scope="col">seq</th><th scope="col">at ms</th><th scope="col">dt ms</th><th scope="col">dx m</th><th scope="col">available ms</th><th scope="col">decision</th><th scope="col">fixture expects</th></tr>'; table.append(head);
  const body = document.createElement('tbody');
  for (const r of outcome.rows) {
    const tr = document.createElement('tr');
    for (const v of [r.action.seq,r.action.at,r.action.dtMs,r.action.dx,r.details.availableMs,r.accepted?'accept':'reject',r.expectedAccepted?'accept':'reject']) {
      const td=document.createElement('td'); td.textContent=format(v); tr.append(td);
    }
    body.append(tr);
  }
  table.append(body); $('#trace-table').replaceChildren(table);
}
$('#scenario').addEventListener('change', () => { caseIndex=Number($('#scenario').value); step=0; renderTrace(); });
$('#back').addEventListener('click', () => { step--; renderTrace(); });
$('#forward').addEventListener('click', () => { step++; renderTrace(); });
$('#download-code').addEventListener('click', () => download('validator.mjs', activeBuild.result.source, 'text/javascript'));
$('#custom-form').addEventListener('submit', event => {
  event.preventDefault(); const action = Object.fromEntries([...new FormData(event.target)].map(([k,v]) => [k,Number(v)]));
  const result = validate(INITIAL_STATE, action, activeBuild.response.policy);
  text('#custom-result', `${result.accepted?'ACCEPT':'REJECT'}: ${result.reason} Accepted position ${format(result.state.x)} m; bank ${format(result.state.creditMs)} ms.`);
});

$('#transfer-form').addEventListener('submit', event => {
  event.preventDefault(); const response=readForm('transfer');
  const spec = response.variant ? {speed:5, dt:60, commands:2} : {speed:4,dt:80,commands:3};
  const capacity=spec.dt*spec.commands; const dx=spec.speed*spec.dt/1000;
  const credit=capacity-spec.dt;
  const passed = Number(response.capacity)===capacity && Math.abs(Number(response.dx)-dx)<1e-9 && Number(response.credit)===credit && response.decision==='accept';
  const result={passed,headline:passed?'The practice contract is met.':'One or more decisions need repair.',explanation:`The smallest capacity is ${capacity} ms (${spec.commands} × ${spec.dt}); the displacement bound is ${dx} m (${spec.speed} × ${spec.dt} / 1000). After the first legal command, ${credit} ms remain. The impossible move changes neither credit nor sequence, so corrected sequence 2 can spend ${spec.dt} ms from that balance. Rejecting an action is separate from advancing accepted state. Your explanation is preserved, not automatically graded.`};
  if(!commit('transfer', `Speed ${spec.speed} m/s; commands ${spec.dt} ms; support ${spec.commands} together, no more after idle. After one legal command and an impossible command is rejected at the same receipt time: smallest capacity, max displacement, remaining credit and decision on corrected same-sequence retry?`,response,result))return;
  feedback('transfer',passed,result.headline,result.explanation);
  if(!passed && !response.variant)freshButton('transfer',()=>startFresh('transfer'));
});

$('#export').addEventListener('click',()=>download('anti-cheat-notebook.json',safeJSON(notebook.export(inMemoryDrafts)),'application/json'));
renderHistory();
for(const id of ['trust','time','build','transfer']){
  const last=notebook.state.attempts.findLast(a=>a.id===id);
  if(last && (id==='build' || safeJSON(readForm(id))===safeJSON(last.response)))replayFeedback(last);
}
status(notebook.error || 'Saved locally · export before clearing browser data.');
