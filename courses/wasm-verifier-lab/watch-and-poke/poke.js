// WebAssembly Sandbox Studio: five deterministic buggy/fixed traces, one per Short (Parts 1-5).
// No eval, no network, no inline styles: every frame is plain data drawn into SVG with classes.
'use strict';

const NS = 'http://www.w3.org/2000/svg';
const STORE = 'ftl-wasm-verifier-studio-v1';

// card(text, state): state is run | check | bad | ok | dim | undefined.
const card = (t, s) => ({ t, s });
const cards = (texts, at, state, rest) => texts.map((t, i) => card(t, i === at ? state : rest?.[i]));

const S1 = ['put 5', 'show “Paid!”', 'add top two', 'show total'];
const S2 = ['fork on a test', 'left: put 1 number', 'right: put 2 numbers', 'join', 'add top two'];
const S3_WILD = ['put 4', 'put 6', 'add top two', 'jump to step 3', 'show total'];
const S3_BOX = ['put 4', 'put 6', 'add top two', 'leave Box A', 'show total'];
const S5 = ['1 · takes 1, gives 1', '2 · takes 2, gives 1', '3 · takes 0, gives 1'];
const BOX_A = [{ from: 0, to: 3, label: 'Box A · leaves 1 number' }];
const BOX_TOP = 84; // Step 3 cards start lower so the box promise sits above the box, clear of the Steps title.

const room = (mark, dial, extra = {}) => ({ room: { mark, dial, ...extra } });

const RUNGS = {
  1: {
    answer: 'paid',
    feedback: {
      nothing: 'This rule only checks a step when it reaches it. Steps 1 and 2 ran first, so “Paid!” was on the screen before the problem showed up.',
      paid: 'Running first and checking later means half the list already ran. The screen said “Paid!” before the crash.',
      zero: 'Nothing is quietly filled in. The run stops at step 3, but steps 1 and 2 already ran, so “Paid!” is on the screen.',
    },
    fixed: {
      title: 'Caught before anything ran.',
      text: 'The fixed rule checks all four steps first. Step 3 fails on the pretend tray, so no step runs and “Paid!” never reaches the screen.',
    },
    code: {
      buggy: ['for each step:', '  run it', '  then check it'],
      fixed: ['for each step: check it (do not run)', 'if every check passed:', '  run all steps, no more checks'],
    },
    frames: {
      buggy: [
        { cards: cards(S1), tray: [], screen: '', caption: 'A website sends four steps. Nothing has run yet.' },
        { cards: cards(S1, 0, 'run'), tray: ['5'], screen: '', caption: 'Step 1 runs. 5 goes on the tray.' },
        { cards: cards(S1, 1, 'run', ['ok']), tray: ['5'], screen: 'Paid!', caption: 'Step 2 runs. The screen now says “Paid!”.' },
        { cards: cards(S1, 2, 'bad', ['ok', 'ok']), tray: ['5'], trayBad: true, screen: 'Paid!', alarm: 'Crash halfway through', caption: 'Step 3 needs two numbers. The tray holds one. It crashes after “Paid!” showed.' },
      ],
      fixed: [
        { cards: cards(S1), tray: [], screen: '', caption: 'The same four steps. Nothing has run yet.' },
        { cards: cards(S1, 0, 'check'), tray: ['number'], ghost: true, screen: '', caption: 'The inspector reads step 1 without running it. One number goes on its pretend tray.' },
        { cards: cards(S1, 1, 'check', ['ok']), tray: ['number'], ghost: true, screen: '', caption: 'Step 2 leaves the pretend tray unchanged.' },
        { cards: cards(S1, 2, 'bad', ['ok', 'ok']), tray: ['number'], ghost: true, trayBad: true, screen: '', alarm: 'Rejected before running', caption: 'Step 3 needs two numbers. The code never starts, so the screen stays blank. Code that passes runs with no checks in the way.' },
      ],
    },
  },
  2: {
    answer: 'one',
    feedback: {
      two: 'The checker’s picture came from the right path. The run took the left path, which leaves one number, so the picture was wrong.',
      one: 'The left path leaves one number. The checker trusted the right path’s picture of two, so the add reaches below the tray.',
      blocked: 'Nothing blocks the left path under this rule. It runs, leaves one number, and the add reaches below the tray.',
    },
    fixed: {
      title: 'Rejected at the join.',
      text: 'The fixed rule compares both trays where the paths meet. One number against two do not match, so the code is rejected before it can run.',
    },
    code: {
      buggy: ['check the left path', 'check the right path', 'keep the last picture'],
      fixed: ['check the left path', 'check the right path', 'if the two trays differ: reject'],
    },
    frames: {
      buggy: [
        { cards: cards(S2), tray: [], ghost: true, caption: 'If a test passes, the code takes the left path. If not, the right. Both meet at the join.' },
        { cards: cards(S2, 1, 'check', ['ok']), tray: ['number'], ghost: true, caption: 'The checker reads the left path. It leaves one number.' },
        { cards: cards(S2, 2, 'check', ['ok']), tray: ['number', 'number'], ghost: true, caption: 'Then the right path. It leaves two. The checker keeps this last picture.' },
        { cards: cards(S2, 4, 'ok', ['ok', 'ok', 'ok', 'ok']), tray: ['number', 'number'], ghost: true, alarm: 'Accepted', alarmGood: true, caption: 'Against that picture, “add top two” looks fine. The code is accepted.' },
        { cards: cards(S2, 4, 'bad', ['ok', 'run', 'dim', 'ok']), tray: ['1'], trayBad: true, alarm: 'Only one number!', caption: 'At run time the test goes left. One number is on the tray. The add reaches below it.' },
      ],
      fixed: [
        { cards: cards(S2), tray: [], ghost: true, caption: 'The same fork. Both paths meet at the join.' },
        { cards: cards(S2, 1, 'check', ['ok']), tray: ['number'], ghost: true, caption: 'The left path leaves one number.' },
        { cards: cards(S2, 2, 'check', ['ok']), tray: ['number', 'number'], ghost: true, caption: 'The right path leaves two.' },
        { cards: cards(S2, 3, 'bad', ['ok', 'ok', 'ok']), tray: ['number', 'number'], ghost: true, trayBad: true, alarm: 'Rejected: trays differ', caption: 'At the join, the two pictures disagree. The code is rejected on sight. Nothing runs.' },
      ],
    },
  },
  3: {
    answer: 'broken',
    feedback: {
      fine: 'Step 3 was checked for two numbers on the tray. Arriving by a jump, it finds one. The earlier check says nothing about this arrival.',
      broken: 'The one-pass check only covered arriving at step 3 in order. A jump that can land anywhere breaks that promise.',
      impossible: 'Jumping backwards is normal; loops do it all the time. The danger is landing where the checker’s picture no longer holds.',
    },
    fixed: {
      title: 'The wild jump never got in.',
      text: 'The fixed rule refuses “jump to step 3” while checking, because it lands mid-box. Code may only leave Box A at its border, where the box promise of one number holds.',
    },
    code: {
      buggy: ['jump: go to any step'],
      fixed: ['steps sit inside labeled boxes', 'jump: only to a box border', 'tray must match the box promise'],
    },
    frames: {
      buggy: [
        { top: BOX_TOP, cards: cards(S3_WILD), tray: [], caption: 'The checker read these in order. Before step 3 it pictured two numbers.' },
        { top: BOX_TOP, cards: cards(S3_WILD, 2, 'run', ['ok', 'ok']), tray: ['10'], caption: 'Running: step 3 adds 4 and 6. One number is left.' },
        { top: BOX_TOP, cards: cards(S3_WILD, 3, 'run', ['ok', 'ok', 'ok']), tray: ['10'], arrow: { from: 3, to: 2 }, caption: 'Step 4 jumps back to step 3.' },
        { top: BOX_TOP, cards: cards(S3_WILD, 2, 'bad', ['ok', 'ok', 'ok', 'ok']), tray: ['10'], trayBad: true, arrow: { from: 3, to: 2 }, alarm: 'The check no longer holds', caption: 'Step 3 wants two numbers. One is there. The one-pass check never saw this arrival.' },
      ],
      fixed: [
        { top: BOX_TOP, cards: cards(S3_WILD), boxes: BOX_A, tray: [], caption: 'Steps now sit inside a labeled box. Its box promise: leave exactly one number on the tray.' },
        { top: BOX_TOP, cards: cards(S3_WILD, 3, 'bad'), boxes: BOX_A, tray: [], arrow: { from: 3, to: 2 }, alarm: 'Rejected: jump to step 3 lands mid-box', caption: '“jump to step 3” lands in the middle of Box A, so it is refused while checking, before anything runs.' },
        { top: BOX_TOP, cards: cards(S3_BOX, 3, 'run', ['ok', 'ok', 'ok']), boxes: BOX_A, tray: ['10'], arrow: { from: 3, border: 3 }, rejected: { from: 3, to: 2 }, alarm: 'Allowed: leave Box A at its border', alarmGood: true, caption: 'Crossed out: the mid-box jump. Allowed instead: “leave Box A”, through its border.' },
        { top: BOX_TOP, cards: cards(S3_BOX, 4, 'ok', ['ok', 'ok', 'ok', 'ok']), boxes: BOX_A, tray: ['10'], alarm: 'Promise kept', alarmGood: true, caption: 'Box A promised one number and one is there, so “show total” is safe.' },
      ],
    },
  },
  4: {
    answer: 'allowed',
    feedback: {
      trapped: 'The check never compares the start with the wall. It compares the far end, 9998 + 4, and the dial rolled that round to 0002, which looks inside.',
      allowed: 'The far end, 9998 + 4, rolled past 9999 back to 0002. That looks inside the room, so the read was allowed, and slots 9998 to 10001 sit far outside.',
      zeros: 'No zeros are filled in. The far end rolled round to 0002, the check said yes, and the read touched slots 9998 to 10001, past the wall.',
    },
    fixed: {
      title: 'Stopped at the wall.',
      text: 'The fixed rule counts with no roll-over: far end 9998 + 4 = 10002, which is past the wall at 1000. The program stops before slot 9998 is touched.',
    },
    code: {
      buggy: ['far end = start + size, on a four-digit dial', 'allow the read if far end ≤ wall'],
      fixed: ['far end = start + size, with no roll-over', 'allow the read if far end ≤ wall', 'otherwise stop the program'],
    },
    frames: {
      buggy: [
        room(null, 'Asked: 4 slots from slot 9998', { caption: 'The code may only touch slots 0000 to 0999. The wall sits at 1000.' }),
        room(null, 'Far end: 9998 + 4 on the dial › 0002', { caption: 'Far end = start + size = 10002. A four-digit dial rolls past 9999, so it shows 0002.' }),
        room('fake', 'Check sees far end 0002 ≤ 1000: yes', { caption: '0002 looks inside the room, so the check says yes.' }),
        room('bad', 'Real read: slots 9998 to 10001', { alarm: 'Escaped the room', caption: 'The real read touches slots 9998 to 10001, far past the wall.' }),
      ],
      fixed: [
        room('ok', '4 slots from 0400: far end 0404', { caption: 'First, a normal read: 4 slots from 0400. Far end 0404 ≤ 1000, so it passes at full speed.' }),
        room(null, 'Asked: 4 slots from slot 9998', { caption: 'Now the attack: 4 slots from slot 9998.' }),
        room(null, 'Wide count: 9998 + 4 = 10002', { caption: 'This check counts with room to spare: 9998 + 4 = 10002. Nothing rolls over.' }),
        room('bad', 'Far end 10002 > wall at 1000', { alarm: 'Stopped at the wall', alarmGood: true, caption: '10002 is past the wall. The program stops before slot 9998 is touched.' }),
      ],
    },
  },
  5: {
    answer: 'grab',
    feedback: {
      refused: 'Refusing is what the badge check does. This rule skips it, so slot 2 runs and grabs a second number that was never handed over.',
      grab: 'With no badge check, slot 2 runs expecting two numbers. It takes the one handed over plus whatever sits beneath it.',
      swap: 'The table never swaps functions. Slot 2 runs as it is and grabs a number nobody handed over.',
    },
    fixed: {
      title: 'Stopped before the call.',
      text: 'The fixed rule compares badges first. The caller expects “takes 1, gives 1”; slot 2’s badge says “takes 2”. They differ, so the call stops and no number is grabbed.',
    },
    code: {
      buggy: ['call whatever sits in the slot'],
      fixed: ['if the slot is empty or missing: stop', 'if the badges differ: stop', 'otherwise call the function'],
    },
    frames: {
      buggy: [
        { cards: cards(S5), tray: ['5'], trayTitle: 'Handed over', cardsTitle: 'Table slots', caption: 'Code cannot jump to a raw memory spot. It picks a slot in a sealed table of helpers.' },
        { cards: cards(S5, 1, 'run'), tray: ['5'], trayTitle: 'Handed over', cardsTitle: 'Table slots', caption: 'The caller hands over one number and picks slot 2.' },
        { cards: cards(S5, 1, 'bad'), tray: ['?', '5'], trayTitle: 'Handed over', cardsTitle: 'Table slots', trayBad: 0, alarm: 'Grabbed a number never given', caption: 'No badge check: slot 2 runs, wants two numbers, and grabs one nobody handed over.' },
      ],
      fixed: [
        { cards: cards(S5), tray: ['5'], trayTitle: 'Handed over', cardsTitle: 'Table slots', caption: 'The same sealed table. Each slot’s function wears a badge.' },
        { cards: cards(S5, 0, 'ok'), tray: ['5'], trayTitle: 'Handed over', cardsTitle: 'Table slots', alarm: 'Slot 1: badges match, call', alarmGood: true, caption: 'For contrast: slot 1’s badge matches “takes 1, gives 1”, so a call to slot 1 goes ahead.' },
        { cards: cards(S5, 1, 'bad'), tray: ['5'], trayTitle: 'Handed over', cardsTitle: 'Table slots', alarm: 'Slot 2: stopped, badges differ', alarmGood: true, caption: 'Now slot 2. The caller expects “takes 1, gives 1”. Slot 2’s badge says “takes 2”. The call stops.' },
      ],
    },
  },
};

function el(name, attrs = {}, text) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}

const CARD_X = 20;
const CARD_W = 300;
const CARD_H = 40;
let cardTop = 40;
const cardY = i => cardTop + i * 50;

function drawCards(svg, list, title) {
  svg.append(el('text', { class: 'panel-title', x: CARD_X, y: 26 }, title || 'Steps'));
  list.forEach((c, i) => {
    const g = el('g', { class: c.s ? `card ${c.s}` : 'card' });
    g.append(el('rect', { x: CARD_X, y: cardY(i), width: CARD_W, height: CARD_H, rx: 8 }));
    g.append(el('text', { x: CARD_X + 14, y: cardY(i) + 27 }, c.t));
    svg.append(g);
  });
}

function drawBoxes(svg, boxes) {
  for (const b of boxes) {
    const top = cardY(b.from) - 7;
    const bottom = cardY(b.to) + CARD_H + 7;
    svg.append(el('rect', { class: 'box-frame', x: CARD_X - 10, y: top, width: CARD_W + 20, height: bottom - top, rx: 10 }));
    svg.append(el('line', { class: 'border-line', x1: CARD_X - 10, y1: bottom, x2: CARD_X + CARD_W + 10, y2: bottom }));
    svg.append(el('text', { class: 'box-tag', x: CARD_X - 10, y: top - 18 }, b.label));
  }
}

function drawArrow(svg, arrow) {
  const fromY = cardY(arrow.from) + CARD_H / 2;
  const toY = arrow.border === undefined ? cardY(arrow.to) + CARD_H / 2 : cardY(arrow.border) + CARD_H + 7;
  const x = CARD_X + CARD_W;
  const ok = arrow.border !== undefined;
  svg.append(el('path', { class: ok ? 'arrow ok' : 'arrow', d: `M ${x} ${fromY} C ${x + 50} ${fromY}, ${x + 50} ${toY}, ${x + 8} ${toY}` }));
  svg.append(el('path', { class: ok ? 'arrow-head ok' : 'arrow-head', d: `M ${x} ${toY} l 12 -7 l 0 14 z` }));
}

function drawRejected(svg, arrow) {
  const fromY = cardY(arrow.from) + CARD_H / 2;
  const toY = cardY(arrow.to) + CARD_H / 2;
  const x = CARD_X + CARD_W;
  svg.append(el('path', { class: 'arrow rejected', d: `M ${x} ${fromY} C ${x + 44} ${fromY}, ${x + 44} ${toY}, ${x + 8} ${toY}` }));
  svg.append(el('text', { class: 'reject-mark', x: x + 33, y: (fromY + toY) / 2 + 8 }, '✕'));
}

function drawTray(svg, frame) {
  const cx = 455;
  const base = 286;
  const titleY = frame.screen === undefined ? 24 : 132;
  svg.append(el('text', { class: 'panel-title', x: 385, y: titleY }, frame.trayTitle || (frame.ghost ? 'Pretend tray' : 'Tray')));
  svg.append(el('line', { class: 'tray-base', x1: 385, y1: base, x2: 525, y2: base }));
  if (!frame.tray.length) svg.append(el('text', { class: 'tray-empty', x: cx, y: base - 16 }, 'empty'));
  frame.tray.forEach((v, i) => {
    const badAt = typeof frame.trayBad === 'number' ? frame.trayBad : frame.tray.length - 1;
    const cls = ['tile', frame.ghost ? 'ghost' : '', frame.trayBad !== undefined && i === badAt ? 'bad' : ''].filter(Boolean).join(' ');
    const g = el('g', { class: cls });
    const y = base - 6 - (i + 1) * 46;
    g.append(el('rect', { x: 395, y, width: 120, height: 40, rx: 6 }));
    g.append(el('text', { x: cx, y: y + 27 }, v));
    svg.append(g);
  });
  if (frame.screen === undefined) return;
  svg.append(el('text', { class: 'panel-title', x: 385, y: 24 }, 'Screen'));
  const g = el('g', { class: frame.screen ? 'screen' : 'screen blank' });
  g.append(el('rect', { x: 385, y: 40, width: 140, height: 48, rx: 6 }));
  g.append(el('text', { x: cx, y: 71 }, frame.screen || 'blank'));
  svg.append(g);
}

const MARKS = {
  fake: { x: 52, label: 'check sees 0002', lx: 30, anchor: 'start' },
  ok: { x: 150, label: 'slot 0400', lx: 150, anchor: 'middle' },
  bad: { x: 505, label: 'slot 9998', lx: 540, anchor: 'end' },
};

function drawRoom(svg, r) {
  svg.append(el('text', { class: 'panel-title', x: 30, y: 28 }, 'Memory room'));
  svg.append(el('text', { class: 'wall-label', x: 352, y: 28 }, 'Wall · 1000'));
  const inside = el('g', { class: 'room' });
  inside.append(el('rect', { x: 30, y: 58, width: 312, height: 96, rx: 6 }));
  inside.append(el('text', { x: 186, y: 130 }, 'Slots 0000–0999'));
  svg.append(inside);
  const outside = el('g', { class: 'outside' });
  outside.append(el('rect', { x: 362, y: 58, width: 178, height: 96, rx: 6 }));
  outside.append(el('text', { x: 451, y: 130 }, 'Outside'));
  svg.append(outside);
  svg.append(el('line', { class: 'wall', x1: 352, y1: 48, x2: 352, y2: 164 }));
  const m = MARKS[r.mark];
  if (m) {
    svg.append(el('rect', { class: `mark ${r.mark}`, x: m.x - 14, y: 66, width: 28, height: 28, rx: 4 }));
    svg.append(el('text', { class: `mark-label ${m.anchor}`, x: m.lx, y: 194 }, m.label));
  }
  const dial = el('g', { class: 'dial' });
  dial.append(el('rect', { x: 20, y: 216, width: 520, height: 58, rx: 8 }));
  dial.append(el('text', { x: 280, y: 253 }, r.dial));
  svg.append(dial);
}

function render(svg, frame) {
  svg.replaceChildren();
  cardTop = frame.top || 40;
  if (frame.room) drawRoom(svg, frame.room);
  if (frame.cards) {
    if (frame.boxes) drawBoxes(svg, frame.boxes);
    drawCards(svg, frame.cards, frame.cardsTitle);
    if (frame.rejected) drawRejected(svg, frame.rejected);
    if (frame.arrow) drawArrow(svg, frame.arrow);
    drawTray(svg, frame);
  }
  const alarm = frame.alarm || frame.room?.alarm;
  if (!alarm) return;
  const good = frame.alarmGood || frame.room?.alarmGood;
  const height = svg.viewBox.baseVal?.height || 340;
  svg.append(el('text', { class: good ? 'alarm good' : 'alarm', x: 280, y: height - 14 }, alarm));
}

const captionOf = frame => frame.caption || frame.room?.caption || '';

function loadRecords() {
  try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; }
}

function saveRecords(records) {
  try { localStorage.setItem(STORE, JSON.stringify(records)); return true; } catch { return false; }
}

function choiceText(section, value) {
  const input = section.querySelector(`input[value="${value}"]`);
  return input ? input.parentElement.textContent.trim() : value;
}

function renderNotebook() {
  const list = document.querySelector('.notebook .entries');
  if (!list) return;
  const records = loadRecords();
  list.replaceChildren();
  if (!records.length) {
    const li = document.createElement('li');
    li.textContent = 'No predictions yet.';
    list.append(li);
    return;
  }
  for (const r of records) {
    const li = document.createElement('li');
    li.textContent = `Step ${r.rung} · ${r.kind}: “${r.text}” — ${r.correct ? 'matched the buggy run' : 'did not match the buggy run'}`;
    list.append(li);
  }
}

function setupRung(section) {
  const id = Number(section.dataset.rung);
  const data = RUNGS[id];
  const svg = section.querySelector('svg.stage');
  const caption = section.querySelector('.caption');
  const slider = section.querySelector('input.step');
  const output = section.querySelector('output');
  const code = section.querySelector('.logic code');
  const lock = section.querySelector('.lock');
  const record = section.querySelector('.record');
  const reveal = section.querySelector('.reveal');
  const ruleButtons = [...section.querySelectorAll('[data-rule]')];
  const state = { rule: 'buggy', locked: false, revealed: false, buggyBanner: null };
  const bannerParts = () => ({
    head: reveal.querySelector('h3'), verdict: reveal.querySelector('.verdict'),
    why: reveal.querySelector('.why'), next: reveal.querySelector('.next-step'),
  });

  // The "What happened" card follows the rule toggle: the buggy outcome in pink, the fixed rule's catch in green.
  const updateBanner = () => {
    if (!state.revealed) return;
    const b = bannerParts();
    if (!state.buggyBanner) state.buggyBanner = { head: b.head.textContent, verdict: b.verdict.textContent, why: b.why.textContent, next: b.next.textContent };
    const fixed = state.rule === 'fixed';
    const text = fixed
      ? { head: 'What the fixed rule did', verdict: data.fixed.title, why: data.fixed.text, next: 'Switch back to Buggy rule to compare the two runs.' }
      : state.buggyBanner;
    b.head.textContent = text.head;
    b.verdict.textContent = text.verdict;
    b.why.textContent = text.why;
    b.next.textContent = text.next;
    reveal.classList.toggle('is-fixed', fixed);
  };

  const revealOutcome = () => {
    if (state.revealed) return;
    state.revealed = true;
    const picked = section.querySelector('input[type=radio]:checked');
    const right = picked && picked.value === data.answer;
    reveal.hidden = false;
    reveal.querySelector('.verdict').textContent = right ? 'Your prediction matched the run.' : 'The run did not match your prediction.';
    reveal.querySelector('.why').textContent = data.feedback[picked ? picked.value : data.answer];
    reveal.classList.toggle('is-right', Boolean(right));
    ruleButtons.forEach(b => { b.disabled = false; });
    lock.disabled = true;
    lock.textContent = 'Record a revised prediction';
  };

  const show = () => {
    const frames = data.frames[state.rule];
    slider.max = String(frames.length - 1);
    const step = Math.min(Number(slider.value), frames.length - 1);
    const frame = frames[step];
    render(svg, frame);
    caption.textContent = captionOf(frame);
    output.textContent = `${step + 1} of ${frames.length}`;
    code.textContent = data.code[state.rule].join('\n');
    ruleButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rule === state.rule)));
    if (state.rule === 'buggy' && step === frames.length - 1) revealOutcome();
    updateBanner();
  };

  const radios = [...section.querySelectorAll('input[type=radio]')];
  radios.forEach(r => r.addEventListener('change', () => {
    lock.disabled = state.locked && !state.revealed;
  }));

  lock.addEventListener('click', () => {
    const picked = section.querySelector('input[type=radio]:checked');
    if (!picked) return;
    const records = loadRecords();
    const kind = state.revealed ? 'revised' : 'first';
    records.push({ rung: id, kind, choice: picked.value, text: choiceText(section, picked.value), correct: picked.value === data.answer, at: new Date().toISOString() });
    const saved = saveRecords(records);
    lock.disabled = true;
    if (state.revealed) {
      record.textContent = saved ? 'Recorded your revised prediction separately.' : 'Could not save in this browser.';
    } else {
      state.locked = true;
      slider.disabled = false;
      record.textContent = saved ? 'Recorded your first prediction. Now drag the Step slider.' : 'Could not save in this browser, but you can still run it.';
      slider.focus();
    }
    renderNotebook();
  });

  slider.addEventListener('input', show);
  ruleButtons.forEach(b => b.addEventListener('click', () => {
    if (b.disabled) return;
    state.rule = b.dataset.rule;
    slider.value = '0';
    show();
  }));
  show();
}

function selectRung(n) {
  document.querySelectorAll('section.rung').forEach(s => { s.hidden = s.dataset.rung !== String(n); });
  document.querySelectorAll('[data-tab]').forEach(a => {
    if (a.dataset.tab === String(n)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function rungFromHash() {
  const m = /^#step-([1-5])$/.exec(location.hash);
  return m ? Number(m[1]) : 1;
}

document.querySelectorAll('section.rung').forEach(setupRung);
selectRung(rungFromHash());
window.addEventListener('hashchange', () => selectRung(rungFromHash()));
renderNotebook();
