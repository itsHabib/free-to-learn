import { experiments, snapshot } from './model.js';

const byId = id => document.getElementById(id);
const symbols = { ready: '✓', queued: '', lost: '×', held: 'Ⅱ', saved: '◇' };
const prefix = 'ftl.quic.studio.v1.';
let part = 1;
let lastAttempt;
let memory = [];

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function historyFor(step) {
  return memory.filter(attempt => attempt.part === step).sort((a,b) => a.when.localeCompare(b.when));
}

function loadHistory() {
  try {
    const records = Object.keys(localStorage).filter(key => key.startsWith(prefix));
    memory = records.map(key => JSON.parse(localStorage.getItem(key)))
      .filter(entry => entry && typeof entry.when === 'string' && typeof entry.answer === 'string');
  } catch {
    byId('error').textContent = 'Saved predictions could not be read on this device.';
  }
}

function showHistory() {
  const history = historyFor(part);
  const record = byId('record');
  record.hidden = !history.length;
  record.querySelector('ol').replaceChildren(...history.map((entry, i) => {
    const li = node('li');
    li.append(node('strong', i === 0 ? 'First prediction' : 'Revision ' + i));
    li.append(' — ' + entry.question + ' You chose “' + entry.answer + '”. Result: ' + entry.actual + '.');
    return li;
  }));
}

function experimentTrace(mode, tick, rows) {
  if (part === 1) return 'At send ' + tick + ', ' + rows.filter(row => row.status === 'Complete').length + ' of the two files are complete.';
  if (part === 2 || part === 3) return [
    'The server sends photo, headline, then map.',
    'The photo packet is missing.',
    'The headline packet arrives.',
    'The map packet arrives.',
    'The replacement photo packet arrives and closes the gap.'
  ][tick] + ' Delivered files: ' + rows.filter(row => row.status === 'Delivered').length + '.';
  if (part === 4 && mode === 1) return tick === 0
    ? 'The diamond marks a saved ticket. The QUIC phone asks for the homepage in its first packet, before any reply (0-RTT). The TCP phone must open its connection first.'
    : 'The TCP connection is now open, so its phone can use the ticket too. Repeating either homepage request just reads the page again.';
  if (part === 4 && mode === 2) return [
    'The server holds the payment. Someone could resend the first packet. Acting on “send $500” twice could transfer $1,000.',
    'The QUIC phone now has fresh keys and can send the payment. The TCP phone has opened its connection and still needs the key exchange.',
    'Both phones now have fresh keys. Each can send its payment after the handshake.'
  ][tick];
  if (part === 4) return tick === 0 ? 'Both phones start on fresh connections.' : 'After ' + tick + (tick === 1 ? ' round trip' : ' round trips') + ', ' + rows.filter(row => row.status === 'Request ready').length + ' of two phones can send a private request.';
  if (!tick) return 'The phone holds half of the map on each connection.';
  if (mode === 1) return 'The phone keeps its original address.';
  return tick === 1 ? 'The map server recognizes badge #7 and sends a check number to the new cellular address.' : 'Your phone echoes the check number back over cellular. The map server can reach your phone there and continues the download.';
}

function draw() {
  const exp = experiments[part - 1];
  const tick = Number(byId('time').value);
  const mode = Number(byId('rule').value);
  const rows = snapshot(part, mode, tick);
  byId('count').textContent = String(tick);
  byId('clock').textContent = exp.unit + ' · ' + tick;
  byId('rows').replaceChildren(...rows.map((row,i) => {
    const lane = node('div', undefined, 'row');
    lane.setAttribute('role','listitem');
    const tiles = node('span', undefined, 'tiles');
    tiles.setAttribute('aria-hidden','true');
    tiles.append(...row.tiles.map(state => node('span',symbols[state],'tile ' + state)));
    lane.append(node('span',exp.labels[i],'file'), tiles, node('span',row.status,'status'));
    return lane;
  }));
  byId('trace').textContent = experimentTrace(mode, tick, rows);
}

function prediction(choice) {
  if (lastAttempt) return;
  const exp = experiments[part-1];
  const attempt = { part, when:new Date().toISOString(), question:exp.question, answer:exp.answers[choice],
    choices:exp.answers, actual:exp.answers[exp.correct], feedback:exp.reason, rule:exp.modes[0],
    tick:exp.target, assistance:historyFor(part).length ? 'previous result available' : 'none' };
  try {
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    localStorage.setItem(prefix + id, JSON.stringify(attempt));
  } catch {
    byId('error').textContent = 'This browser could not save your prediction. Enable site storage, then choose again.';
    return;
  }
  lastAttempt = attempt;
  memory.push(attempt);
  byId('error').textContent = '';
  byId('choices').querySelectorAll('button').forEach((button, index) => {
    button.disabled = true;
    button.setAttribute('aria-pressed', String(index === choice));
  });
  const lead = choice === exp.correct ? 'Your prediction matched. ' : 'You predicted “' + exp.answers[choice] + '”. ';
  byId('feedback').replaceChildren(node('strong', lead), 'The result was “' + exp.answers[exp.correct] + '”. ' + exp.reason);
  byId('time').value = String(exp.target);
  byId('controls').hidden = false;
  showHistory();
  draw();
}

function showPart() {
  const match = /^#part-([1-5])$/.exec(location.hash);
  part = match ? Number(match[1]) : 1;
  const exp = experiments[part-1];
  lastAttempt = undefined;
  byId('heading').textContent = exp.heading;
  document.title = exp.title + ' · Network studio';
  byId('story').replaceChildren(...[exp.opening, exp.story].filter(Boolean).map(line => node('p', line)));
  byId('sender').hidden = part < 4;
  byId('sender-name').textContent = part === 5 ? 'Map server' : 'Server';
  byId('part-label').textContent = 'Network studio / Part ' + part + ' of 5 · ' + exp.title;
  byId('board-title').textContent = ['Files in the browser','Files in the browser','Files in the browser','Private request setup','Original connections'][part-1];
  byId('caption').textContent = exp.caption;
  byId('question').textContent = exp.question;
  byId('choices').replaceChildren(...exp.answers.map((answer,i) => {
    const button = node('button',answer);
    button.type = 'button';
    button.addEventListener('click',() => prediction(i));
    return button;
  }));
  byId('feedback').replaceChildren();
  byId('error').textContent = '';
  byId('controls').hidden = true;
  byId('rule-label').textContent = exp.rule;
  byId('rule').replaceChildren(...exp.modes.map((mode,i) => new Option(mode,String(i))));
  byId('code').value = exp.code[0];
  byId('syntax').textContent = 'Valid rules: ' + exp.code.join(' or ') + '.';
  byId('code-result').textContent = '';
  byId('code').closest('details').open = false;
  byId('tick-label').textContent = exp.unit;
  byId('time').max = String(exp.max);
  byId('time').value = '0';
  byId('next').href = part < 5 ? '#part-' + (part+1) : document.querySelector('.project').href;
  byId('next').textContent = part < 5 ? 'Next experiment →' : 'Continue to the coding project →';
  byId('parts').querySelectorAll('a').forEach((link,i) => {
    if (part === i+1) link.setAttribute('aria-current','step');
    else link.removeAttribute('aria-current');
  });
  byId('record').open = false;
  draw();
  showHistory();
}

byId('parts').append(...experiments.map((exp,i) => {
  const link = node('a', String(i+1) + '. ' + exp.title);
  link.href = '#part-' + (i+1);
  const li = node('li');
  li.append(link);
  return li;
}));
byId('rule').addEventListener('change',() => {
  byId('code').value = experiments[part-1].code[Number(byId('rule').value)];
  byId('code-result').textContent = '';
  draw();
});
byId('apply').addEventListener('click',() => {
  const exp = experiments[part-1];
  const rule = byId('code').value.trim().replace(/\s*=\s*/g,' = ');
  const mode = exp.code.indexOf(rule);
  if (mode < 0) {
    byId('code-result').textContent = 'Unknown rule. Choose one of the rules shown above.';
    return;
  }
  byId('rule').value = String(mode);
  draw();
  byId('code-result').textContent = 'Applied ' + exp.modes[mode] + '.';
});
byId('time').addEventListener('input',draw);
byId('again').addEventListener('click',() => {
  showPart();
  byId('choices').querySelector('button').focus();
});
window.addEventListener('hashchange',() => {
  if (!/^#part-[1-5]$/.test(location.hash)) return;
  showPart();
  byId('experiment').focus();
  window.scrollTo(0,0);
});
showPart();
loadHistory();
showHistory();
