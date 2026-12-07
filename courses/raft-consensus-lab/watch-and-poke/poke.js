// Raft Watch & Poke Studio: five deterministic buggy/fixed traces, one per Short (Parts 1-5).
// No eval, no network, no inline styles: every frame is plain data drawn into SVG with classes.
'use strict';

const NS = 'http://www.w3.org/2000/svg';
const STORE = 'ftl-raft-watch-and-poke-v1';

// node(id, role, term, extras): role is leader | follower | candidate | down | stuck.
const node = (id, role, term, extra = {}) => ({ id, role, term, ...extra });
const ABCDE = ['A', 'B', 'C', 'D', 'E'];
const SERVERS = ['S1', 'S2', 'S3', 'S4', 'S5'];

function balances(roles, terms, vals, states) {
  return ABCDE.map((id, i) => node(id, roles[i], terms[i], { val: vals[i], state: states?.[i] }));
}

const R1_START = balances(['leader', 'follower', 'follower', 'follower', 'follower'], [1, 1, 1, 1, 1], ['$100', '$100', '$100', '$100', '$100']);

const R3_ISOLATED = balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 2, 2, 2, 2], ['X=3', 'X=7 ✓', 'X=7 ✓', 'X=7 ✓', 'X=7 ✓'], ['muted', 'ok', 'ok', 'ok', 'ok']);

const R5_START = balances(['leader', 'follower', 'follower', 'follower', 'follower'], [1, 1, 1, 1, 1], ['X=1', 'X=1', 'X=1', 'X=1', 'X=1']);
const R5_SPLIT = balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['X=1', 'X=1', 'X=2 ✓', 'X=2 ✓', 'X=2 ✓'], ['muted', 'muted', 'ok', 'ok', 'ok']);

// Figure 8 logs: each entry is a term number; a trailing '!' marks it committed.
function logs(roles, terms, entries, extra = {}) {
  return SERVERS.map((id, i) => node(id, roles[i], terms[i], { log: entries[i], ...(extra[id] || {}) }));
}
const F8_A = logs(['leader', 'follower', 'follower', 'follower', 'follower'], [2, 2, 2, 2, 2], [['1!', '2'], ['1!', '2'], ['1!'], ['1!'], ['1!']]);
const F8_B = logs(['down', 'follower', 'follower', 'follower', 'leader'], [2, 2, 3, 3, 3], [['1!', '2'], ['1!', '2'], ['1!'], ['1!'], ['1!', '3']]);
const F8_C = logs(['leader', 'follower', 'follower', 'follower', 'down'], [4, 4, 4, 4, 3], [['1!', '2'], ['1!', '2'], ['1!', '2'], ['1!'], ['1!', '3']]);

const RUNGS = {
  1: {
    answer: 'two',
    termWord: null,
    fixedVerdict: 'Only one balance was saved. The small side could not crown a leader.',
    fixedWhy: 'A leader now needs 3 of 5 votes. Only one side of the cut can gather 3, so only one balance was saved. Any two groups of 3 share a server, and that shared server blocks a second leader.',
    feedback: {
      one: 'Size does not matter to this rule. Each side found at least one vote, so each side crowned a leader and saved its own balance.',
      two: 'Each side crowned a leader with whatever votes it could reach, so each stamped its own balance “saved”. The balances now disagree.',
      none: 'Freezing is what the fixed rule does on the small side. This rule lets any vote crown a leader, so both sides kept working.',
    },
    code: {
      buggy: ['function canLead(votes, totalServers) {', '  return votes >= 1;', '}'],
      fixed: ['function canLead(votes, totalServers) {', '  return votes > totalServers / 2;', '}'],
    },
    frames: {
      buggy: [
        { nodes: R1_START, caption: 'Five servers agree the balance is $100. A leads.' },
        { nodes: R1_START, wall: 2, caption: 'The cable snaps. A and B on the left. C, D and E on the right.' },
        { nodes: balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['$100', '$100', '$100', '$100', '$100']), wall: 2, caption: 'Any vote is enough, so each side crowns a leader.' },
        { nodes: balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['$40 ✓', '$40 ✓', '$70 ✓', '$70 ✓', '$70 ✓'], ['bad', 'bad', 'bad', 'bad', 'bad']), wall: 2, caption: 'The left saves $40. The right saves $70.' },
        { nodes: balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['$40 ✓', '$40 ✓', '$70 ✓', '$70 ✓', '$70 ✓'], ['bad', 'bad', 'bad', 'bad', 'bad']), alarm: 'Two “saved” balances', caption: 'The cable is fixed. Two saved balances disagree.' },
      ],
      fixed: [
        { nodes: R1_START, caption: 'Five servers agree the balance is $100. A leads.' },
        { nodes: R1_START, wall: 2, caption: 'The cable snaps. A and B on the left. C, D and E on the right.' },
        { nodes: balances(['stuck', 'stuck', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['$100', '$100', '$100', '$100', '$100']), wall: 2, caption: 'A leader now needs 3 of 5 votes. Only the right side has 3.' },
        { nodes: balances(['stuck', 'stuck', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['refused', 'refused', '$70 ✓', '$70 ✓', '$70 ✓'], ['muted', 'muted', 'ok', 'ok', 'ok']), wall: 2, caption: 'The left refuses $40. The right saves $70.' },
        { nodes: balances(['follower', 'follower', 'leader', 'follower', 'follower'], [2, 2, 2, 2, 2], ['$70 ✓', '$70 ✓', '$70 ✓', '$70 ✓', '$70 ✓'], ['ok', 'ok', 'ok', 'ok', 'ok']), witness: 'C', caption: 'Any two groups of 3 share a server. That witness blocks a second leader.' },
      ],
    },
  },
  2: {
    answer: 'tie',
    termWord: null,
    fixedVerdict: 'One server won the next election, so the tie never formed.',
    fixedWhy: 'The random extra wait spread the timers apart. B’s ran out first, so B asked for votes before anyone else became a candidate, collected all 3 votes and won.',
    feedback: {
      random: 'Nothing here is random yet. Identical timers run out at the same instant, so every server becomes a candidate together.',
      tie: 'Identical timers ring together. Each server votes for itself, nobody reaches a majority, and the same tie repeats every round.',
      oldest: 'Age plays no part in a Raft election. Identical timers ring together, so all three run at once and split the vote.',
    },
    code: {
      buggy: ['function electionTimeout() {', '  return 150; // same for all', '}'],
      fixed: ['function electionTimeout() {', '  return 150 + random(0, 150);', '}'],
    },
    frames: {
      buggy: [
        { nodes: [node('A', 'follower', 1, { timer: 1 }), node('B', 'follower', 1, { timer: 1 }), node('C', 'follower', 1, { timer: 1 })], caption: 'The leader crashed. Each follower waits on a timer.' },
        { nodes: [node('A', 'candidate', 2, { timer: 0 }), node('B', 'candidate', 2, { timer: 0 }), node('C', 'candidate', 2, { timer: 0 })], caption: 'Equal timers run out at the same instant.' },
        { nodes: [node('A', 'candidate', 2, { timer: 0, val: '1 vote', state: 'bad' }), node('B', 'candidate', 2, { timer: 0, val: '1 vote', state: 'bad' }), node('C', 'candidate', 2, { timer: 0, val: '1 vote', state: 'bad' })], caption: 'Each votes for itself. Nobody gets 2 of 3.' },
        { nodes: [node('A', 'candidate', 3, { timer: 1, val: '1 vote', state: 'bad' }), node('B', 'candidate', 3, { timer: 1, val: '1 vote', state: 'bad' }), node('C', 'candidate', 3, { timer: 1, val: '1 vote', state: 'bad' })], alarm: 'Tied again, forever', caption: 'They wait the same time again and tie again.' },
      ],
      fixed: [
        { nodes: [node('A', 'follower', 1, { timer: 0.9 }), node('B', 'follower', 1, { timer: 0.55 }), node('C', 'follower', 1, { timer: 1 })], caption: 'Each timer gets a small random extra wait.' },
        { nodes: [node('A', 'follower', 1, { timer: 0.35 }), node('B', 'candidate', 2, { timer: 0, val: '1 vote' }), node('C', 'follower', 1, { timer: 0.45 })], caption: 'B’s timer runs out first. B asks for votes.' },
        { nodes: [node('A', 'follower', 2, { timer: 0.3 }), node('B', 'candidate', 2, { timer: 0, val: '3 votes', state: 'ok' }), node('C', 'follower', 2, { timer: 0.4 })], arrows: [['A', 'B'], ['C', 'B']], caption: 'A and C have not voted in this election, so they vote for B.' },
        { nodes: [node('A', 'follower', 2, { timer: 1 }), node('B', 'leader', 2, { timer: 1, val: '3 votes', state: 'ok' }), node('C', 'follower', 2, { timer: 1 })], caption: 'B wins. Its heartbeats reset every timer.' },
      ],
    },
  },
  3: {
    answer: 'lost',
    termWord: 'term',
    fixedVerdict: 'The saved X=7 survived. Followers refused the old leader.',
    fixedWhy: 'Followers compared terms before obeying. Term 1 is older than term 2, so they refused A. A saw the higher term, stepped down and copied the saved X=7.',
    feedback: {
      survives: 'Ignoring A needs a term check, and this rule has none. Followers obeyed A’s term 1 orders and replaced X=7.',
      lost: 'Followers obeyed A without comparing terms, so A’s stale X=3 replaced the saved X=7.',
      halt: 'Nothing stopped. Followers obeyed A’s stale orders, so the cluster kept running with lost data.',
    },
    code: {
      buggy: ['function onLeaderMessage(message, server) {', '  obey(message);', '}'],
      fixed: ['function onLeaderMessage(message, server) {', '  if (message.term < server.currentTerm) return "refuse";', '  if (message.term > server.currentTerm) stepDown(message.term);', '  obey(message);', '}'],
    },
    frames: {
      buggy: [
        { nodes: R3_ISOLATED, wall: 1, caption: 'A was cut off. The rest elected C in term 2 and saved X=7.' },
        { nodes: R3_ISOLATED, arrows: [['A', 'B'], ['A', 'D'], ['A', 'E']], caption: 'A reconnects, still sure it leads, and sends term 1 orders.' },
        { nodes: balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 1, 1], ['X=3', 'X=3', 'X=7 ✓', 'X=3', 'X=3'], ['bad', 'bad', 'ok', 'bad', 'bad']), caption: 'B, D and E obey A and overwrite the saved X=7.' },
        { nodes: balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 1, 1], ['X=3', 'X=3', 'X=7 ✓', 'X=3', 'X=3'], ['bad', 'bad', 'ok', 'bad', 'bad']), alarm: 'Two leaders, saved value lost', caption: 'Two leaders now, and a saved value is gone.' },
      ],
      fixed: [
        { nodes: R3_ISOLATED, wall: 1, caption: 'A was cut off. The rest elected C in term 2 and saved X=7.' },
        { nodes: R3_ISOLATED, arrows: [['A', 'B'], ['A', 'D'], ['A', 'E']], caption: 'A reconnects, still sure it leads, and sends term 1 orders.' },
        { nodes: R3_ISOLATED, arrows: [['B', 'A'], ['D', 'A'], ['E', 'A']], caption: 'Followers see term 1 is older than term 2 and refuse.' },
        { nodes: balances(['follower', 'follower', 'leader', 'follower', 'follower'], [2, 2, 2, 2, 2], ['X=7 ✓', 'X=7 ✓', 'X=7 ✓', 'X=7 ✓', 'X=7 ✓'], ['ok', 'ok', 'ok', 'ok', 'ok']), caption: 'A sees the higher term, steps down at once and copies X=7.' },
      ],
    },
  },
  4: {
    answer: 'overwritten',
    termWord: 'term',
    fixedVerdict: 'Nothing was lost. S5 could not win the votes it needed.',
    fixedWhy: 'Only an entry from the leader’s current term can now be committed. Committing the term 4 entry also committed the term 2 entry before it. A majority now holds a newer entry than S5, so S5 cannot win their votes.',
    feedback: {
      safe: 'A majority of copies was not enough. S5 held a newer term 3 entry, won votes from servers with older entries and overwrote the “permanent” one.',
      overwritten: 'S5’s term 3 entry is newer than the term 2 copies, so S5 could still win and overwrite them. Counting copies of an old-term entry proves nothing.',
      wait: 'S1 never needed to return. S5 won without it and overwrote the entry S1 had called permanent.',
    },
    code: {
      buggy: ['function canCommit(entry, copies) {', '  return copies >= majorityCount;', '}'],
      fixed: ['function canCommit(entry, copies, server) {', '  if (copies < majorityCount) return false;', '  if (entry.term < server.currentTerm) return false;', '  return true;', '}'],
    },
    frames: {
      buggy: [
        { nodes: F8_A, caption: 'S1 leads in term 2 and copies a new entry to S2 only.' },
        { nodes: F8_B, caption: 'S1 crashes. S5 wins term 3 and writes an entry only it holds.' },
        { nodes: F8_C, caption: 'S1 returns, wins term 4, and its term 2 entry reaches 3 of 5.' },
        { nodes: logs(['leader', 'follower', 'follower', 'follower', 'down'], [4, 4, 4, 4, 3], [['1!', '2!'], ['1!', '2!'], ['1!', '2!'], ['1!'], ['1!', '3']]), caption: 'Three copies, so S1 calls the term 2 entry permanent.' },
        { nodes: logs(['down', 'follower', 'follower', 'follower', 'leader'], [4, 5, 5, 5, 5], [['1!', '2!'], ['1!', '3x'], ['1!', '3x'], ['1!', '3'], ['1!', '3']]), alarm: 'A “permanent” entry erased', caption: 'S1 crashes. S5 wins with its newer entry and overwrites it.' },
      ],
      fixed: [
        { nodes: F8_A, caption: 'S1 leads in term 2 and copies a new entry to S2 only.' },
        { nodes: F8_B, caption: 'S1 crashes. S5 wins term 3 and writes an entry only it holds.' },
        { nodes: F8_C, caption: 'S1 returns, wins term 4, and its term 2 entry reaches 3 of 5.' },
        { nodes: logs(['leader', 'follower', 'follower', 'follower', 'down'], [4, 4, 4, 4, 3], [['1!', '2!', '4!'], ['1!', '2!', '4!'], ['1!', '2!', '4!'], ['1!'], ['1!', '3']]), caption: 'S1 first seals a term 4 entry on 3 servers. That commits both.' },
        { nodes: logs(['down', 'follower', 'follower', 'follower', 'candidate'], [4, 4, 4, 5, 5], [['1!', '2!', '4!'], ['1!', '2!', '4!'], ['1!', '2!', '4!'], ['1!'], ['1!', '3']]), arrows: [['S5', 'S2', 'refused'], ['S5', 'S3', 'refused']], caption: 'S5 asks S2 and S3 for votes. They hold a newer term 4 entry, so they refuse. Nothing is lost.' },
      ],
    },
  },
  5: {
    answer: 'old',
    termWord: 'term',
    fixedVerdict: 'The client never got old data. A refused the read instead.',
    fixedWhy: 'A checked its heartbeats before answering. Only B answered, which is not a majority, so A refused instead of sending old X=1. C heard from a majority, so its X=2 was safe to send.',
    feedback: {
      new: 'A never heard about X=2. It answered from its own copy, which still says X=1.',
      old: 'A still believed it led and answered from its own copy. X=2 was saved on the other side, so the client got old data.',
      error: 'This rule never checks anything, so it never errors. A answered at once with its old X=1.',
    },
    code: {
      buggy: ['function readSavedValue(server) {', '  if (server.isLeader) return server.savedValue;', '}'],
      fixed: ['function readSavedValue(server) {', '  let replies = sendHeartbeatAndCountReplies(server);', '  if (replies < majorityCount) return "refuse: not leader";', '  return server.savedValue;', '}'],
    },
    frames: {
      buggy: [
        { nodes: R5_START, caption: 'A leads. Every server holds X=1.' },
        { nodes: R5_SPLIT, wall: 2, valDx: 12, caption: 'A cut leaves A with B. The right elects C and saves X=2.' },
        { nodes: R5_SPLIT, wall: 2, valDx: 12, ask: 'A', caption: 'A client asks A for X. A still believes it leads.' },
        { nodes: balances(['leader', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['X=1 sent', 'X=1', 'X=2 ✓', 'X=2 ✓', 'X=2 ✓'], ['bad', 'muted', 'ok', 'ok', 'ok']), wall: 2, valDx: 12, ask: 'A', alarm: 'Client got old X=1', caption: 'A answers at once. The client gets old X=1.' },
      ],
      fixed: [
        { nodes: R5_START, caption: 'A leads. Every server holds X=1.' },
        { nodes: R5_SPLIT, wall: 2, valDx: 12, caption: 'A cut leaves A with B. The right elects C and saves X=2.' },
        { nodes: R5_SPLIT, wall: 2, valDx: 12, ask: 'A', caption: 'A client asks A for X. A still believes it leads.' },
        { nodes: balances(['stuck', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['refused', 'X=1', 'X=2 ✓', 'X=2 ✓', 'X=2 ✓'], ['muted', 'muted', 'ok', 'ok', 'ok']), wall: 2, valDx: 12, arrows: [['B', 'A']], arrowLabel: 'replies', caption: 'A first checks heartbeats. Only B answers, so A refuses.' },
        { nodes: balances(['stuck', 'follower', 'leader', 'follower', 'follower'], [1, 1, 2, 2, 2], ['refused', 'X=1', 'X=2 sent', 'X=2 ✓', 'X=2 ✓'], ['muted', 'muted', 'ok', 'ok', 'ok']), wall: 2, valDx: 12, ask: 'C', arrows: [['D', 'C'], ['E', 'C']], arrowLabel: 'replies', caption: 'C hears from a majority, then answers X=2.' },
      ],
    },
  },
};

const ROLE_LABEL = { leader: 'Leader', follower: 'Follower', candidate: 'Candidate', down: 'Crashed', stuck: 'No leader' };

function el(name, attrs = {}, text) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}

function layout(count) {
  const gap = 520 / count;
  return Array.from({ length: count }, (_, i) => gap * i + gap / 2);
}

function drawNode(svg, n, x, frame, word, valDx = 0) {
  const g = el('g', { class: `node role-${n.role}` });
  const highlight = frame.witness === n.id ? ' witness' : '';
  g.append(el('text', { x, y: 40, class: 'role-label' }, ROLE_LABEL[n.role]));
  g.append(el('circle', { cx: x, cy: 104, r: 32, class: `disc${highlight}` }));
  g.append(el('text', { x, y: 114, class: 'node-id' }, n.id));
  if (word) g.append(el('text', { x, y: 160, class: 'term' }, `${word} ${n.term}`));
  if (n.val) g.append(el('text', { x: x + valDx, y: 192, class: `val ${n.state || ''}` }, n.val));
  if (n.timer !== undefined) drawTimer(g, n.timer, x);
  if (n.log) drawLog(g, n.log, x);
  svg.append(g);
}

function drawTimer(g, fraction, x) {
  g.append(el('rect', { x: x - 50, y: 212, width: 100, height: 14, rx: 7, class: 'timer-track' }));
  if (fraction > 0) g.append(el('rect', { x: x - 50, y: 212, width: 100 * fraction, height: 14, rx: 7, class: 'timer-fill' }));
  g.append(el('text', { x, y: 252, class: 'timer-label' }, fraction > 0 ? 'waiting' : 'ring!'));
}

// Term 3 is S5's rival history; a trailing '!' means committed (permanently sealed).
function entryKind(raw, term) {
  if (raw.includes('!')) return 'sealed';
  return term === '3' ? 'rival' : 'copied';
}

function drawLog(g, entries, x) {
  entries.forEach((raw, i) => {
    const term = raw.replace(/[!x]/g, '');
    const y = 178 + i * 36;
    const kind = entryKind(raw, term);
    g.append(el('rect', { x: x - 21, y, width: 42, height: 30, rx: 5, class: `entry ${kind}` }));
    g.append(el('text', { x, y: y + 21, class: `entry-label on-${kind}` }, kind === 'sealed' ? `${term}✓` : term));
  });
}

function drawWall(svg, index, xs) {
  const x = (xs[index - 1] + xs[index]) / 2;
  svg.append(el('line', { x1: x, y1: 14, x2: x, y2: 240, class: 'wall' }));
  svg.append(el('text', { x, y: 264, class: 'wall-label' }, 'cable cut'));
}

// Arcs start at y 4, 22 units above the role labels (text tops near y 26), and peak inside the viewBox top at y -60.
const ARC_BASE = 4;
function arcPeak(from, to) { return 2 - 0.12 * Math.abs(to - from); }
function drawArrow(svg, from, to, kind, key) {
  const end = to + (to > from ? -10 : 10);
  const peak = arcPeak(from, to);
  const mid = (from + end) / 2;
  const d = `M ${from} ${ARC_BASE} Q ${mid} ${2 * peak - ARC_BASE} ${end} ${ARC_BASE}`;
  const refused = kind === 'refused';
  svg.append(el('path', { d, class: refused ? 'arrow refused' : 'arrow', 'marker-end': `url(#poke-head${refused ? '-red' : ''}-${key})` }));
  if (!refused) return;
  svg.append(el('circle', { cx: mid, cy: peak, r: 14.5, class: 'refused-badge' }));
  for (const s of [1, -1]) svg.append(el('line', { x1: mid - 6, y1: peak - 6 * s, x2: mid + 6, y2: peak + 6 * s, class: 'refused-x' }));
}

// One label above the highest arc, such as "replies" for heartbeat answers.
function drawArrowLabel(svg, arrows, at, text) {
  const peaks = arrows.map(([a, b]) => ({ x: (at(a) + at(b)) / 2, y: arcPeak(at(a), at(b)) }));
  const top = peaks.reduce((best, p) => (p.y < best.y ? p : best));
  svg.append(el('text', { x: top.x, y: top.y - 9, class: 'arrow-label' }, text));
}

function arrowHead(id, cls) {
  const marker = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  marker.append(el('path', { d: 'M0 0 L10 5 L0 10 z', class: cls }));
  return marker;
}

function render(svg, frame, word) {
  svg.replaceChildren();
  const defs = el('defs');
  const key = svg.closest('section')?.dataset.rung || '0';
  defs.append(arrowHead(`poke-head-${key}`, 'arrow-head'), arrowHead(`poke-head-red-${key}`, 'arrow-head refused'));
  svg.append(defs);
  const xs = layout(frame.nodes.length);
  const at = id => xs[frame.nodes.findIndex(n => n.id === id)];
  if (frame.wall) drawWall(svg, frame.wall, xs);
  frame.nodes.forEach((n, i) => drawNode(svg, n, xs[i], frame, word, frame.wall === i ? frame.valDx || 0 : 0));
  for (const [a, b, kind] of frame.arrows || []) drawArrow(svg, at(a), at(b), kind, key);
  if (frame.arrowLabel && frame.arrows) drawArrowLabel(svg, frame.arrows, at, frame.arrowLabel);
  if (frame.ask) svg.append(el('text', { x: at(frame.ask), y: 228, class: 'ask' }, 'client ↑'));
  if (frame.alarm) svg.append(el('text', { x: 260, y: 292, class: 'alarm' }, frame.alarm));
}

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
    li.textContent = `Rung ${r.rung} · ${r.kind}: “${r.text}” — ${r.correct ? 'matched the buggy run' : 'did not match the buggy run'}`;
    list.append(li);
  }
}

function nextStepText(rule, atEnd) {
  if (rule === 'buggy') return 'Now switch to the fixed rule and step through again.';
  if (!atEnd) return 'Keep stepping through the fixed rule to watch it happen.';
  return 'Switch back to the buggy rule to compare, or open the next rung.';
}

// One block per source line, so a long line wraps under a hanging indent instead of hiding off-screen.
function codeLine(text) {
  const line = document.createElement('span');
  line.className = 'line';
  line.textContent = text;
  return line;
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
  const nextStep = section.querySelector('.next-step');
  const ruleButtons = [...section.querySelectorAll('[data-rule]')];
  const state = { rule: 'buggy', locked: false, revealed: false };

  const show = () => {
    const frames = data.frames[state.rule];
    slider.max = String(frames.length - 1);
    const step = Math.min(Number(slider.value), frames.length - 1);
    const frame = frames[step];
    render(svg, frame, data.termWord);
    caption.textContent = frame.caption;
    output.textContent = `${step + 1} of ${frames.length}`;
    showBanner(step === frames.length - 1);
    code.replaceChildren(...data.code[state.rule].map(codeLine));
    ruleButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rule === state.rule)));
    if (state.rule === 'buggy' && step === frames.length - 1) revealOutcome();
  };

  // The banner follows the rule on screen: red or green for the buggy run, green once the fixed rule runs.
  const showBanner = atEnd => {
    if (!state.revealed) return;
    const fixed = state.rule === 'fixed';
    reveal.querySelector('.reveal-title').textContent = fixed ? 'What the fixed rule did' : 'What happened';
    reveal.querySelector('.verdict').textContent = fixed ? data.fixedVerdict : state.buggyVerdict;
    reveal.querySelector('.why').textContent = fixed ? data.fixedWhy : state.buggyWhy;
    reveal.classList.toggle('is-right', fixed || state.buggyRight);
    reveal.classList.toggle('is-fixed', fixed);
    nextStep.textContent = nextStepText(state.rule, atEnd);
  };

  const revealOutcome = () => {
    if (state.revealed) return;
    state.revealed = true;
    const picked = section.querySelector('input[type=radio]:checked');
    const chosenVal = state.lockedChoice || (picked ? picked.value : '');
    const right = Boolean(chosenVal && chosenVal === data.answer);
    reveal.hidden = false;
    state.buggyRight = right;
    state.buggyVerdict = right ? 'Your prediction matched the run.' : 'The run did not match your prediction.';
    state.buggyWhy = data.feedback[chosenVal || data.answer];
    showBanner(true);
    radios.forEach(r => { r.disabled = false; });
    ruleButtons.forEach(b => { b.disabled = false; });
    lock.disabled = true;
    lock.textContent = 'Record a revised prediction';
    if (typeof window.siteAnalytics === 'function') {
      const act = 'rung-' + id;
      window.siteAnalytics('exercise_attempted', 'raft-consensus-lab', act);
      window.siteAnalytics(right ? 'exercise_passed' : 'exercise_failed', 'raft-consensus-lab', act);
    }
  };

  const radios = [...section.querySelectorAll('input[type=radio]')];
  radios.forEach(r => r.addEventListener('change', () => {
    lock.disabled = state.locked && !state.revealed;
    if (state.revealed) lock.disabled = false;
  }));

  lock.addEventListener('click', () => {
    const picked = section.querySelector('input[type=radio]:checked');
    if (!picked) return;
    const records = loadRecords();
    const kind = state.revealed ? 'revised' : 'first';
    records.push({ rung: id, kind, choice: picked.value, text: choiceText(section, picked.value), correct: picked.value === data.answer, at: new Date().toISOString() });
    const saved = saveRecords(records);
    record.textContent = saved ? `Recorded your ${kind} prediction. Now drag the Moment slider.` : 'Could not save in this browser, but you can still run the trace.';
    if (!state.revealed) {
      state.locked = true;
      state.lockedChoice = picked.value;
      radios.forEach(r => { r.disabled = true; });
      lock.disabled = true;
      slider.disabled = false;
      slider.focus();
    } else {
      lock.disabled = true;
      record.textContent = saved ? 'Recorded your revised prediction separately.' : 'Could not save in this browser.';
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
  const m = /^#rung-([1-5])$/.exec(location.hash);
  return m ? Number(m[1]) : 1;
}

document.querySelectorAll('section.rung').forEach(setupRung);
selectRung(rungFromHash());
window.addEventListener('hashchange', () => selectRung(rungFromHash()));
renderNotebook();
