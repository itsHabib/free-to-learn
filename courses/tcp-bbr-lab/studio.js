// The studio evaluates five small, bounded experiments. The editor and slider
// supply the same numeric argument, so they work with a self-only script policy.
import { Reno } from './net-sim.js';
import { lessons } from './lessons.js';

function queueWait(waiting) {
  const serviceMs = 2;
  return waiting * serviceMs;
}
function parkedPackets(inFlight) {
  const pipePackets = 8;
  return Math.max(0, inFlight - pipePackets);
}
function measureRound(sent) {
  const delivered = Math.min(sent, 8);
  const tripMs = 80 + parkedPackets(sent) * 10;
  return { delivered, tripMs };
}
function departuresAt(gapMs) {
  const departures = [];
  return Array.from({length: 8}, (_, packet) => {
    const arrival = packet * gapMs;
    if (departures.filter(time => time > arrival).length === 3) return null;
    const departure = Math.max(arrival, departures.at(-1) ?? 0) + 10;
    departures.push(departure);
    return departure;
  });
}
function burstLoss(gapMs) {
  return departuresAt(gapMs).filter(time => time === null).length;
}
function lossResponse(delivery) {
  const reno = new Reno({ initialCwnd: 8 });
  reno.onLoss(80);
  return { reno: reno.cwnd, paced: delivery };
}

const rungs = [
  {
    name: 'Waiting Line', title: 'Why did the call freeze?', picture: 'At the home router',
    setup: 'A photo upload shares your video call’s internet link. The uploader splits data into small pieces called packets. It sends them faster until the router drops a packet. Your next voice packet joins the back of the line.',
    label: 'Packets already waiting', unit: 'packets', min: 0, max: 800, step: 20, start: 600,
    rule: queueWait, model: 'The blocks group the photo packets. The wire sends one packet every two milliseconds.',
    question: 'Will your voice packet wait at least a second?', answers: ['Yes, at least a second', 'Less than a second'],
    outcome: (delay) => [delay >= 1000 ? 0 : 1, (delay / 1000).toFixed(2) + ' seconds of queueing', 'A larger waiting room can hold more of the upload ahead of your voice. Each packet still takes just as long to send.'],
    repair: 'Try 100 packets with the same link.', lesson: 'bufferbloat',
  },
  {
    name: 'Pipe Fill', title: 'How much fits on the path?', picture: 'Eight places in flight',
    setup: 'A sender waits for receipts that say its packets arrived. Here, eight packets keep moving while receipts make the trip back. Slide the number sent before the first receipt returns.',
    label: 'Packets in flight', unit: 'packets', min: 1, max: 16, step: 1, start: 8,
    rule: parkedPackets, model: 'The link sends one packet every 10 milliseconds. On an empty path, a receipt comes back 80 milliseconds after its packet is sent.',
    question: 'Must any packet stand in line?', answers: ['Some will wait', 'All fit on the path'],
    outcome: (parked, sent) => [parked ? 0 : 1, parked + ' waiting · ' + Math.min(8, sent) + ' moving', parked ? 'The link is busy. Extra packets sit at the router while the first eight keep the path full.' : sent === 8 ? 'The next receipt arrives just as the sender can use the link again. The link stays busy with an empty queue.' : 'The queue is empty. Sending fewer than eight leaves some link time unused.'],
    repair: 'Compare seven, eight, and nine packets.', lesson: 'bdp',
  },
  {
    name: 'Speed vs Trip', title: 'Which clock can you trust?', picture: 'One round of packets',
    setup: 'A sender called BBR needs two clues to set its pace. It times returning receipts and counts how much gets through. Send a little extra to test the link, then send less to leave it clear.',
    label: 'Packets offered per 80 ms', unit: 'packets', min: 4, max: 12, step: 1, start: 10,
    rule: measureRound, model: 'Each trial starts empty. The link can carry eight packets per 80 milliseconds. Time the last packet from the moment the sender offers it until its receipt returns.',
    question: 'Will the last receipt show the empty path’s 80 milliseconds?', answers: ['Yes, the path stays clear', 'No, some time is spent waiting'],
    outcome: (sample, sent) => [sample.tripMs === 80 ? 0 : 1, sample.delivered + ' through in 80 ms · last trip ' + sample.tripMs + ' ms', sent > 8 ? 'Pushing past capacity confirms how fast the link drains, but the last packet waits. BBR keeps a fast delivery sample and looks for a short trip when the line clears.' : sent < 8 ? 'The short trip is visible. A quiet link only tells you how fast you chose to send. Try a busier round to find its ceiling.' : 'At this exact setting both readings line up. A sender discovering the limit has to try a little more to tell whether the path has spare room.'],
    repair: 'Compare six packets with ten.', lesson: 'operating-point',
  },
  {
    name: 'Smooth Pacing', title: 'Can eight packets leave together?', picture: 'Eight scheduled departures',
    setup: 'Eight packets fit on the path over a round trip. A small router can send one and hold two more. Choose the time between departures and see what happens to the rest.',
    label: 'Gap between departures', unit: 'ms', min: 0, max: 10, step: 1, start: 0,
    rule: burstLoss, model: 'One transmission takes 10 milliseconds. A packet arriving at the instant a place opens can use that place.',
    question: 'Will all eight make it through?', answers: ['All eight arrive', 'The router drops some'],
    outcome: (drops) => [drops ? 1 : 0, (8 - drops) + ' arrive · ' + drops + ' dropped', drops ? 'Some packets arrived while the router was still busy. After the two waiting places filled, new arrivals spilled out.' : 'The router had space for every arrival. With a ten-millisecond gap, each packet arrives just as the last one leaves.'],
    repair: 'Compare a burst with a ten-millisecond gap.', lesson: 'pacing',
  },
  {
    name: 'Wi-Fi Static', title: 'Does one lost packet mean “slow down”?', picture: 'Two senders on identical paths',
    setup: 'A Wi-Fi glitch drops one of the eight packets normally sent per trip. An older drop-watching sender rule (called Reno) cuts its packets per trip in half after any drop. BBR uses the highest delivery rate measured over recent trips (eight on this clear link).',
    label: 'Recent delivery ceiling per trip', unit: 'packets', min: 4, max: 8, step: 1, start: 8,
    rule: lossResponse, model: 'Both senders begin with eight packets per trip. BBR has had enough trips to measure how many packets the link can carry.',
    question: 'Will both senders now aim for four packets per trip?', answers: ['Both aim for four', 'Their targets differ'],
    outcome: (rates) => [rates.paced === rates.reno ? 0 : 1, 'Reno ' + rates.reno + ' · BBR ' + rates.paced + ' packets per trip', rates.paced === 8 ? 'Reno cuts its packets per trip in half. At steady pace, BBR keeps the measured pace when the link can still carry eight. One missing packet alone cannot tell you the link filled.' : 'Reno cuts its packets per trip in half. At steady pace, BBR keeps the lower pace it measured over recent trips. Sharing depends on what each sender can actually deliver.'],
    repair: 'Now drag the “Recent delivery ceiling per trip” slider to four to see how BBR adapts when a second upload shares half the link.', lesson: 'coexist',
  },
];

const legacy = document.getElementById('lesson-room');
const lessonHashes = ['#start-here', ...lessons.map(lesson => '#' + lesson.id)];
const inLesson = () => legacy && (lessonHashes.includes(location.hash) || location.search === '?lessons');
const studio = document.getElementById('studio');
const lookup = id => document.getElementById(id);
const write = (id, value) => { lookup(id).textContent = value; };
const setHidden = (id, hidden) => { lookup(id).hidden = hidden; };
const getRung = () => Number(location.hash.match(/^#part-0([1-5])$/)?.[1] ?? 1) - 1;
let active = getRung();
let value;
const svg = (tag, attrs, label) => {
  const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, val] of Object.entries(attrs)) item.setAttribute(name, val);
  if (label !== undefined) item.textContent = label;
  return item;
};

function draw(reveal, result) {
  const stage = lookup('path-picture');
  const nodes = [];
  const add = (tag, attrs, label) => nodes.push(svg(tag, attrs, label));
  const line = (x1, y1, x2, y2, cls = 'wire') => add('line', {x1, y1, x2, y2, class: cls});
  const label = (x, y, words, align = 'start') => add('text', {x, y, 'text-anchor': align}, words);
  const dot = (x, y, cls = 'packet', width = 12, height = 16) => add('rect', {x, y, rx: 3, width, height, class: cls});
  if (active === 0) {
    add('path', {d:'M22 58 H170 Q183 58 195 75 H304 M22 114 H170 Q183 114 195 97 H304',class:'wire'});
    // Queue length is pictorial; the printed number gives the exact packet count.
    const count = Math.ceil(value / 80);
    for (let i = 0; i < count; i++) dot(171 - i * 14, 78);
    dot(153 - count * 14, 78, 'voice');
    if (reveal) {
      dot(12, 19, 'wait-badge', 137, 28);
      add('text', {x: 80, y: 38, 'text-anchor': 'middle', class: 'on-packet'}, 'Voice waits ' + (result / 1000).toFixed(2) + ' s');
    } else {
      label(22, 39, 'Voice packet');
    }
    line(56, 48, 159 - count * 14, 74, 'leader');
    label(156, 39, value + ' photo packets');
    if (count) line(182, 44, 177, 74, 'leader');
    for (let i = 0; i < 3; i++) dot(204 + i * 31, 78, 'moving');
    add('path', {d: 'M282 86 H303 M297 81 L303 86 L297 91', class: 'travel-arrow'});
    label(301, 133, 'Outgoing wire: 1 leaves every 2 ms', 'end');
  } else if (active === 1 || active === 2) {
    const moving = Math.min(8, value);
    const waiting = parkedPackets(value);
    label(16, 25, reveal ? moving + ' moving' : 'Path capacity');
    label(312, 25, reveal ? value + ' offered' : '8 packets', 'end');
    line(16, 52, 312, 52);
    for (let i = 0; i < 8; i++) {
      dot(19 + i * 37, 39, reveal && i < moving ? 'moving' : 'place', 31, 26);
    }
    if (reveal) {
      label(16, 96, 'At the router');
      label(312, 96, waiting + ' waiting', 'end');
      add('path', {d: 'M16 105 H212 L232 115 H305 M16 141 H212 L232 131 H305', class: 'wire'});
      for (let i = 0; i < waiting; i++) dot(203 - i * 23, 114, 'waiting', 17, 18);
    } else {
      label(16, 118, 'Trial input'); label(312, 118, value + ' packets', 'end');
    }
  } else if (active === 3) {
    if (reveal) {
      label(16, 22, 'Packets in sending order');
      const departures = departuresAt(value);
      departures.forEach((time, i) => {
        const x = 19 + i * 37;
        dot(x, 30, time === null ? 'dropped' : 'arrived', 30, 24);
        add('text', {x: x + 15, y: 47, 'text-anchor': 'middle', class: 'on-packet'}, time === null ? '✕' : '✓');
      });
      label(16, 75, (8 - result) + ' arrived ✓');
      label(312, 75, result + ' dropped ✕', 'end');
      label(16, 101, 'When packets leave the router');
      line(24, 118, 304, 118);
      for (const time of departures) {
        if (time !== null) add('circle', {cx: 24 + time * 3.5, cy: 118, r: 5, class: 'arrived'});
      }
    } else {
      label(24, 32, 'Sender departures');
      line(24, 118, 304, 118);
      for (let i = 0; i < 8; i++) {
        const x = 24 + i * value * 3.5;
        dot(x - 6, value === 0 ? 99 - i * 6 : 99, 'moving');
        line(x, 115, x, 121, 'leader');
      }
    }
    label(24, 143, !reveal && value === 0 ? '8 packets at 0 ms' : '0 ms');
    label(304, 143, '80 ms', 'end');
  } else {
    const senderRow = (name, y, sent, summary) => {
      label(16, y, name + (reveal ? ' (after 1 drop)' : ' (before loss)'));
      label(312, y, summary, 'end');
      for (let i = 0; i < 8; i++) dot(19 + i * 37, y + 10, i < sent ? 'moving' : 'cut', 30, 22);
    };
    const reno = reveal ? result.reno : 8;
    const bbr = reveal ? result.paced : 8;
    senderRow('Reno', 30, reno, reveal ? reno + ' sent · ' + (8 - reno) + ' cut' : '8 per trip');
    senderRow('BBR', 101, bbr, reveal ? bbr + ' sent · keeps pace' : '8 per trip');
  }
  stage.replaceChildren(...nodes);
  const detail = reveal
    ? [lookup('reading').textContent, ...nodes.filter(node => node.localName === 'text' && !node.classList.contains('on-packet')).map(node => node.textContent)].join('. ')
    : rungs[active].model;
  stage.setAttribute('aria-label', [rungs[active].picture, value + ' ' + rungs[active].unit, detail].join('. '));
}

function configureInput(rewriteProgram = true) {
  const rung = rungs[active];
  const input = lookup('knob');
  for (const field of ['min', 'max', 'step']) input[field] = rung[field];
  input.value = value;
  write('setting', value + ' ' + rung.unit);
  if (rewriteProgram) lookup('program').value = rung.rule.name + '(' + value + ')';
  lookup('program').setCustomValidity('');
  write('edit-error', '');
  setHidden('outcome', true);
  draw(false);
}

function show() {
  const rung = rungs[active];
  value = rung.start;
  write('part-number', 'Part ' + (active + 1) + ' of 5');
  write('rung-title', rung.title);
  write('setup', rung.setup);
  write('input-label', rung.label);
  write('picture-caption', rung.picture);
  write('model', rung.model);
  write('question', rung.question);
  write('answer-a', rung.answers[0]); write('answer-b', rung.answers[1]);
  lookup('deep-lesson').href = studio.dataset.lessons + '#' + rung.lesson;
  for (const [i, a] of [...lookup('rungs').children].entries()) {
    if (i === active) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  }
  lookup('edit-rule').open = false;
  configureInput();
}

const storagePrefix = 'tcp-bbr-studio.v1.';
function renderHistory() {
  const history = lookup('attempts');
  try {
    const records = Object.keys(localStorage).filter(key => key.startsWith(storagePrefix))
      .map(key => JSON.parse(localStorage.getItem(key))).sort((a, b) => a.at.localeCompare(b.at));
    history.replaceChildren(...records.map(item => {
      const li = document.createElement('li');
      li.textContent = 'Part ' + item.part + ' · ' + item.program + ' · ' + item.question + ' You chose “' + item.answer + '”. Result: ' + item.reading + '.';
      return li;
    }));
    write('attempt-count', 'Prediction history (' + records.length + ')');
  } catch {
    write('history-status', 'Saved predictions could not be read in this browser.');
  }
}

function readChoice(rung, program) {
  const expected = new RegExp('^' + rung.rule.name + '\\(\\s*(\\d+)\\s*\\)\\s*;?$');
  const match = expected.exec(program.value.trim());
  const choice = match ? Number(match[1]) : NaN;
  return Number.isInteger(choice) && choice >= rung.min && choice <= rung.max && (choice - rung.min) % rung.step === 0 ? choice : null;
}

function predict(index) {
  const rung = rungs[active];
  const program = lookup('program');
  const choice = readChoice(rung, program);
  if (choice === null) {
    const message = 'Use ' + rung.rule.name + '(n) with n from ' + rung.min + ' to ' + rung.max + ' in steps of ' + rung.step + '.';
    write('edit-error', message); lookup('edit-rule').open = true; program.focus(); return;
  }
  value = choice;
  configureInput();
  const result = rung.rule(value);
  const [correct, reading, explanation] = rung.outcome(result, value);
  const record = {at: new Date().toISOString(), part: active + 1, question: rung.question, program: program.value, answer: rung.answers[index], reading, matched: index === correct, assistance: 'none'};
  try {
    const key = storagePrefix + record.at + '.' + Math.random().toString(36).slice(2);
    localStorage.setItem(key, JSON.stringify(record));
    write('history-status','');
  } catch {
    write('history-status', 'This browser could not save your prediction. Your result is shown for this visit.');
  }
  write('verdict', index === correct ? 'Your prediction matched.' : 'The trial went the other way.');
  write('reading', reading); write('explanation', explanation); write('repair', rung.repair);
  setHidden('outcome', false); draw(true, result); renderHistory();
  if (typeof window.siteAnalytics === 'function') {
    const act = 'rung-' + (active + 1);
    window.siteAnalytics('exercise_attempted', 'tcp-bbr-lab', act);
    window.siteAnalytics(index === correct ? 'exercise_passed' : 'exercise_failed', 'tcp-bbr-lab', act);
  }
}

if (inLesson()) {
  studio.hidden = true;
  legacy.hidden = false;
  await import('./course.js');
} else {
  const nav = lookup('rungs');
  for (const [i, rung] of rungs.entries()) {
    const link = document.createElement('a');
    link.href = '#part-0' + (i + 1);
    link.innerHTML = '<span>' + (i + 1) + '</span> ' + rung.name;
    nav.append(link);
  }
  lookup('knob').addEventListener('input', event => { value = Number(event.target.value); configureInput(); });
  lookup('program').addEventListener('input', event => {
    const choice = readChoice(rungs[active], event.target);
    setHidden('outcome', true);
    if (choice === null) { draw(false); write('edit-error', 'Enter a valid trial before predicting.'); return; }
    value = choice;
    configureInput(false);
  });
  lookup('answer-a').addEventListener('click', () => predict(0));
  lookup('answer-b').addEventListener('click', () => predict(1));
  show(); renderHistory();
}
window.addEventListener('hashchange', () => {
  if (legacy && Boolean(inLesson()) !== !legacy.hidden) { location.reload(); return; }
  if (inLesson()) { location.reload(); return; }
  active = getRung(); show();
});
