'use strict';
// Order Book Studio: five hand-stepped teaching models. Deterministic, no timers, no network.
// Each step locks a prediction before its simulation unlocks.

const WHY = {
  p1: {
    ann: 'Not quite. Arrival order only breaks ties at the same price. Ann asks more than Ben and Cal, so the buyer gets the better $100 price first.',
    ben: 'Right. $100 beats $101, and Ben reached $100 before Cal, so Ben sells first at his waiting price of $100.',
    cal: 'Not quite. At the same price the earliest order goes first, so Cal waits behind Ben.',
  },
  p2: {
    three: 'Not with a padlock. Only the core holding it may touch the book; the others stand in line.',
    one: 'Right. One core holds the padlock and the other two wait their turn.',
    two: 'Not quite. A padlock admits exactly one core, so two wait each moment.',
  },
  p3: {
    same: 'Surprising but no. The cores fight over the whole strip, not the counter, so every write drags the strip across.',
    slow: 'Right. Each write forces the strip to move to the other core first, which is slow.',
    fast: 'Not here. Sharing a strip saves a little space but makes every write wait for the strip to arrive.',
  },
  p4: {
    eight: 'Walking stops at the sixth order. The ticket takes the matcher straight to slot #6. A matching version lets it join the two neighbors.',
    six: 'Walking from the front takes six checks. The ticket locates slot #6 in one check. Its links identify the neighbors to join.',
    one: 'Right. The ticket locates slot #6. After checking its version, the matcher uses its links to join the two neighbors.',
  },
  p5: {
    all: 'That replays messages the picture already contains, so a sale happens twice.',
    after: 'Right. The picture already includes messages 1 to 3, so only 4 and 5 are new.',
    none: 'Then messages 4 and 5 are lost, and the recovered book is missing a sale.',
  },
};

// ---------- Step 1: price-time line ----------
const SELLERS = [
  { name: 'Ann', price: 101, arrived: 1, qty: 5 },
  { name: 'Ben', price: 100, arrived: 2, qty: 5 },
  { name: 'Cal', price: 100, arrived: 3, qty: 5 },
];
const priceTime = (a, b) => a.price - b.price || a.arrived - b.arrived;

function lineStart() {
  return { left: 8, sellers: SELLERS.map(s => ({ ...s, sold: 0 })).sort(priceTime), log: 'Buyer wants 8 shares at up to $101. Sellers are listed best price first.' };
}

function lineNext(s) {
  if (s.left === 0) return { ...s, log: 'The buyer has all 8 shares. Ann was never needed: her price was worse.' };
  const seller = s.sellers.find(x => x.qty > x.sold);
  const take = Math.min(s.left, seller.qty - seller.sold);
  seller.sold += take;
  s.left -= take;
  return { ...s, log: `${seller.name} sells ${take} at $${seller.price}. The buyer still wants ${s.left}.` };
}

function lineView(s) {
  return s.sellers.map(x => {
    const state = x.sold === 0 ? 'waiting' : x.sold === x.qty ? 'filled' : 'part';
    return { cls: state, text: `${x.name}: $${x.price}, arrived ${x.arrived}${ordinal(x.arrived)} — sold ${x.sold} of ${x.qty}` };
  });
}

const ordinal = n => (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');

// ---------- Step 2: padlock vs ring conveyor ----------
const RING_SLOTS = 3;

function laneStart(mode) {
  return { mode, moment: 0, waited: 0, sent: 0, ready: 0, read: 0, phase: 'open',
    log: mode === 'ring' ? 'Follow one order around sender 1’s ring. Press “Advance one moment”.' : 'Press “Advance one moment” to watch the senders.' };
}

function laneTick(s) {
  if (s.mode === 'lock') {
    const moment = s.moment + 1;
    return { ...s, moment, waited: s.waited + 2, sent: s.sent + 1, log: `Moment ${moment}: sender ${((moment - 1) % 3) + 1} holds the padlock. Two senders wait.` };
  }
  const slot = s.ready + 1;
  if (s.phase === 'open') {
    return { ...s, phase: 'writing', log: `The sender writes the quantity in slot ${slot}. The price is missing. Ready stays here, so the matcher cannot read this slot.` };
  }
  if (s.phase === 'writing') {
    return { ...s, phase: 'complete', log: `The sender adds the price. The whole order is in slot ${slot}, but Ready has still not moved.` };
  }
  if (s.phase === 'complete') {
    const ready = (s.ready + 1) % RING_SLOTS;
    return { ...s, ready, phase: 'published', log: `Now the sender advances Ready to slot ${ready + 1}. Slot ${slot} is behind it. The matcher can read the whole order without a padlock.` };
  }
  return { ...s, read: s.ready, phase: 'open', sent: s.sent + 1,
    log: `The matcher reads 2 shares at $100 from slot ${s.read + 1}, then releases it for reuse. Orders received from this sender: ${s.sent + 1}.` };
}

function laneView(s) {
  const rows = [1, 2, 3].map(n => {
    const working = s.moment > 0 && ((s.moment - 1) % 3) + 1 === n;
    const label = s.moment === 0 ? 'ready' : working ? 'working' : 'waiting';
    return { cls: s.moment === 0 ? 'waiting' : working ? 'filled' : 'blocked', text: `Sender ${n}: ${label}` };
  });
  rows.push({ cls: 'matcher', text: `Matcher: ${s.sent} orders received, sender moments spent waiting: ${s.waited}` });
  return rows;
}

function drawLanes(v, s) {
  const ring = s.mode === 'ring';
  v.ring.hidden = !ring;
  v.lanes.hidden = ring;
  v.log.textContent = s.log;
  if (!ring) return renderList(v.lanes, laneView(s));
  renderList(v.slots, Array.from({ length: RING_SLOTS }, (_, i) => {
    const label = `${i === s.ready ? 'Ready → ' : ''}Slot ${i + 1}`;
    if (i !== s.read || s.phase === 'open') return { cls: 'waiting', text: `${label} · Open` };
    if (s.phase === 'published') return { cls: 'filled', text: `${label} · Filled · 2 shares at $100` };
    const order = s.phase === 'writing' ? '2 shares, price pending' : '2 shares at $100, awaiting Ready';
    return { cls: 'part', text: `${label} · Writing · ${order}` };
  }));
}

// ---------- Step 3: memory strip ping-pong ----------
const COST = { local: 1, move: 5 };
function stripStart(mode) {
  return { mode, writes: 0, owner: 'none', moves: 0, time: 0, log: 'Press "Next write". Core A and core B take turns updating their own counter.' };
}

function stripWrite(s) {
  const core = s.writes % 2 === 0 ? 'A' : 'B';
  if (s.mode === 'padded') {
    const first = s.writes < 2;
    const cost = first ? COST.move : COST.local;
    return { ...s, writes: s.writes + 1, owner: core, moves: s.moves + (first ? 1 : 0), time: s.time + cost, log: `Core ${core} writes on its own strip${first ? ' (first fetch)' : ''}. It stays put.` };
  }
  const moved = s.owner !== core;
  const cost = moved ? COST.move : COST.local;
  return { ...s, writes: s.writes + 1, owner: core, moves: s.moves + (moved ? 1 : 0), time: s.time + cost, log: `Core ${core} must pull the shared strip over before writing.` };
}

function stripView(s) {
  if (s.mode === 'padded') {
    return [
      { cls: s.writes > 0 ? 'filled' : 'waiting', text: `Strip 1: Count A — ${s.writes > 0 ? 'held by core A' : 'not fetched yet'}` },
      { cls: s.writes > 1 ? 'filled' : 'waiting', text: `Strip 2: Count B — ${s.writes > 1 ? 'held by core B' : 'not fetched yet'}` },
    ];
  }
  const holder = s.owner === 'none' ? 'nobody yet' : `core ${s.owner}`;
  return [{ cls: s.owner === 'B' ? 'part' : s.owner === 'A' ? 'filled' : 'waiting', text: `One strip: Count A and Count B — held by ${holder}` }];
}

const stripSummary = s => `Writes: ${s.writes}. Strip fetches: ${s.moves}. Time used: ${s.time} units.`;

// ---------- Step 4: one-step cancel ----------
const TICKET = { slot: 6, version: 1 };

function queueStart(mode) {
  return { mode, visited: 0, version: 1, occupant: 'original', rejected: false,
    log: mode === 'links' ? 'Use the ticket to look up the trader’s order.' : 'Walk from the front until you find the trader’s order.' };
}

function queueStep(s) {
  if (s.rejected) return s;
  if (s.occupant === 'empty') {
    return { ...s, occupant: 'new', version: s.version + 1,
      log: 'Another trader takes slot #6 at version 2. Their order joins the back of the line, behind #8.' };
  }
  const visited = s.mode === 'walk' && s.occupant === 'original' ? s.visited + 1 : 1;
  if (s.mode === 'walk' && s.occupant === 'original' && visited < TICKET.slot) {
    return { ...s, visited, log: `Checked order #${visited}. Keep walking.` };
  }
  if (s.version !== TICKET.version) {
    return { ...s, rejected: true,
      log: `Late cancel rejected. The ticket says version ${TICKET.version}, but slot #6 holds version ${s.version}. The new trader’s order stays in line.` };
  }
  const found = s.mode === 'links' ? 'The ticket jumps straight to #6. One lookup.' : `Found #6 after checking ${visited} orders.`;
  return { ...s, visited, occupant: 'empty',
    log: `${found} Version 1 matches. The matcher links #5 and #7 to each other and frees slot #6.` };
}

function queueView(s) {
  const removed = s.occupant !== 'original';
  return Array.from({ length: 8 }, (_, i) => {
    const n = i + 1;
    if (n === TICKET.slot) {
      if (s.occupant === 'empty') return { cls: 'blocked', text: 'Slot #6 · Empty' };
      if (s.occupant === 'new') return { cls: 'filled', text: `Slot #6 · version ${s.version} · New order after #8` };
      return { cls: 'part', text: `Slot #6 · version ${s.version} · Between #5 and #7` };
    }
    if (removed && n === 5) return { cls: 'filled', text: 'Slot #5 · Next is #7' };
    if (removed && n === 7) return { cls: 'filled', text: 'Slot #7 · Previous is #5' };
    const seen = s.mode === 'walk' && n <= s.visited;
    return { cls: seen ? 'part' : 'waiting', text: `Slot #${n}${seen ? ' · Checked' : ''}` };
  });
}

function drawQueue(v, s) {
  renderList(v.queue, queueView(s));
  const labels = { original: 'Next step', empty: 'Reuse slot #6', new: 'Send old ticket again' };
  v.advance.textContent = labels[s.occupant];
  v.advance.disabled = s.rejected;
  v.log.textContent = s.log;
}

// ---------- Step 5: tape replay ----------
const TAPE = [
  { n: 1, text: 'Ann offers 5 shares at $100' },
  { n: 2, text: 'Ben buys 2 shares at $100' },
  { n: 3, text: 'Cal offers 4 shares at $102' },
  { n: 4, text: 'Dee buys 3 shares at $100' },
  { n: 5, text: 'Eve buys 1 share at $102' },
];
const SALES = { 2: 'Ann→Ben (2 shares)', 4: 'Ann→Dee (3 shares)', 5: 'Cal→Eve (1 share)' };

function replay(from, to) {
  const sales = [];
  for (let n = from; n <= to; n += 1) {
    if (SALES[n]) sales.push(SALES[n]);
  }
  return sales;
}

function tapeStart(mode) {
  return { mode, recovered: null, log: 'The original run made these sales. Choose a rule, then press "Recover".' };
}

function tapeRecover(s) {
  const picture = replay(1, 3);
  const tail = s.mode === 'after' ? replay(4, 5) : replay(1, 5);
  const recovered = [...picture, ...tail];
  const same = recovered.join('|') === replay(1, 5).join('|');
  const log = same ? 'Match: the recovered sales are identical to the original run.' : 'Mismatch: Ann sold to Ben twice. The replay repeated messages already in the picture.';
  return { ...s, recovered, log };
}

function tapeView(s) {
  return TAPE.map(m => ({ cls: m.n <= 3 ? 'part' : 'waiting', text: `${m.n}. ${m.text}${m.n === 3 ? ' — picture saved here' : ''}` }));
}

// ---------- shared rendering ----------
function renderList(el, rows) {
  el.replaceChildren(...rows.map(r => {
    const li = document.createElement('li');
    li.className = 'row ' + r.cls;
    li.textContent = r.text;
    return li;
  }));
}

function renderCompare(el, s) {
  const original = document.createElement('p');
  original.textContent = 'Original sales: ' + replay(1, 5).join(', ');
  const after = document.createElement('p');
  after.textContent = 'Recovered sales: ' + (s.recovered ? s.recovered.join(', ') : 'not recovered yet');
  after.className = s.recovered ? (s.recovered.length === 3 ? 'ok' : 'bad') : '';
  el.replaceChildren(original, after);
}

const STEPS = {
  1: { start: lineStart, acts: { next: lineNext }, draw: (v, s) => { renderList(v.book, lineView(s)); v.log.textContent = s.log; } },
  2: { start: () => laneStart('lock'), acts: { tick: laneTick }, modeStart: laneStart, draw: drawLanes },
  3: { start: () => stripStart('shared'), acts: { write: stripWrite }, modeStart: stripStart, draw: (v, s) => { renderList(v.strips, stripView(s)); v.log.textContent = s.log + ' ' + stripSummary(s); } },
  4: { start: () => queueStart('walk'), acts: { step: queueStep }, modeStart: queueStart, draw: drawQueue },
  5: { start: () => tapeStart('after'), acts: { recover: tapeRecover }, modeStart: tapeStart, draw: (v, s) => { renderList(v.tape, tapeView(s)); renderCompare(v.compare, s); v.log.textContent = s.log; } },
};

function views(section) {
  const out = {};
  section.querySelectorAll('[data-view]').forEach(el => { out[el.dataset.view] = el; });
  return out;
}

function setupStep(section) {
  const def = STEPS[section.dataset.step];
  const v = views(section);
  let state = def.start();
  const redraw = () => def.draw(v, state);
  section.querySelector('.sim').addEventListener('click', event => {
    const button = event.target.closest('button[data-act]');
    if (!button) return;
    const act = button.dataset.act;
    if (act === 'reset') state = def.modeStart ? def.modeStart(state.mode) : def.start();
    else if (act === 'mode') state = switchMode(section, def, button);
    else state = def.acts[act](state);
    redraw();
  });
  setupPrediction(section, redraw);
}

function switchMode(section, def, button) {
  section.querySelectorAll('button[data-act="mode"]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  return def.modeStart(button.dataset.mode);
}

function setupPrediction(section, redraw) {
  const fieldset = section.querySelector('.predict');
  const why = fieldset.querySelector('.why');
  fieldset.querySelector('.lock').addEventListener('click', () => {
    const chosen = fieldset.querySelector('input:checked');
    if (!chosen) {
      why.textContent = 'Pick an answer first. A wrong guess is useful here.';
      return;
    }
    why.textContent = 'Your prediction: ' + WHY[chosen.name][chosen.value] + ' Now run it below.';
    fieldset.querySelectorAll('input').forEach(input => { input.disabled = true; });
    fieldset.querySelector('.lock').disabled = true;
    section.querySelector('.sim').hidden = false;
    redraw();
  });
}

// ---------- tabs ----------
function selectTab(tabs, tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  tab.focus();
}

function setupTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tabs, tab));
    tab.addEventListener('keydown', event => {
      const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (event.key === 'Home') return selectTab(tabs, tabs[0]);
      if (event.key === 'End') return selectTab(tabs, tabs[tabs.length - 1]);
      if (!delta) return;
      event.preventDefault();
      selectTab(tabs, tabs[(i + delta + tabs.length) % tabs.length]);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  document.querySelectorAll('section.step').forEach(setupStep);
});
