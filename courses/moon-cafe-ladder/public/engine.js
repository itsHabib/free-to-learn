// Compiled from mastery_engine.mjs
const Mastery = (() => {
// Pure scheduling and evidence. The browser passes in time and saves the returned state.
// Practice, help, repair, and prior knowledge never stand in for a transfer observation.
const REVISIT_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'moon-cafe.ladder.v1';

function createProgress() {
  return {version: 1, mode: 'solo', sound: true, last: 'M1', skills: {}, drafts: {}};
}

function emptySkill() {
  return {turns: 0, practice: 0, transfer: 0, guided: 0, solo: 0, misses: 0, learned: false,
    wins: [], revisitAt: 0, masteredAt: 0, delayed: null, errors: {}, lastRound: null};
}

function skill(progress, id) {
  return progress.skills[id] || emptySkill();
}

function ownSkill(progress, id) {
  return progress.skills[id] ||= emptySkill();
}

function activeErrors(s) {
  return Object.keys(s.errors).filter(code => s.errors[code].active);
}

function phase(s, now) {
  if (activeErrors(s).length) return 'repair';
  if (s.masteredAt) return 'mastered';
  if (s.revisitAt) return now >= s.revisitAt ? 'revisit' : 'waiting';
  if (s.wins.length) return 'transfer';
  return s.turns ? 'practice' : 'new';
}

function ready(s) {
  return Boolean(s.revisitAt || s.masteredAt) && !activeErrors(s).length;
}

function nextRound(s, node, now, mode = 'solo') {
  const level = phase(s, now);
  const lessons = node.rounds.filter(r => !r.transfer);
  const independent = s.learned && !['repair', 'waiting'].includes(level);
  // A pending fourth task stays out of shared practice during the delay.
  const transfer = s.practice >= lessons.length &&
    (independent || (mode === 'adult' && !s.revisitAt));
  const pool = node.rounds.filter(r => r.transfer === transfer);
  const index = transfer ? s.transfer : s.practice;
  const rotated = pool.slice(index % pool.length).concat(pool.slice(0, index % pool.length));
  // Keep the fourth case out of the three qualifying wins even with many guided replays.
  const fresh = rotated.filter(r => !s.wins.includes(r.id));
  const options = fresh.length && !s.masteredAt ? fresh : rotated;
  return options.find(r => r.id !== s.lastRound) || options[0];
}

function begin(progress, node, now) {
  const id = node.id;
  progress.last = id;
  if (progress.drafts[id]) {
    const draft = progress.drafts[id];
    if (progress.mode === 'adult') draft.assisted = true;
    return draft;
  }
  const s = ownSkill(progress, id);
  const round = nextRound(s, node, now, progress.mode);
  return progress.drafts[id] = {
    round: round.id, started: now, assisted: progress.mode === 'adult', hinted: false,
    seed: s.turns + 1, contrast: null, state: {}, feedback: '', feedbackVoice: ''
  };
}

function setMode(progress, mode) {
  if (!['solo', 'adult'].includes(mode)) throw new Error('Unknown play mode');
  progress.mode = mode;
  if (mode === 'adult') {
    for (const draft of Object.values(progress.drafts)) draft.assisted = true;
  }
}

function mistake(progress, node, code, now) {
  if (!Object.hasOwn(node.errors, code)) throw new Error('Unmapped decision in ' + node.id + ': ' + code);
  const draft = progress.drafts[node.id];
  if (!draft) throw new Error('No current attempt');
  const independent = progress.mode === 'solo' && !draft.assisted;
  draft.assisted = true;
  draft.contrast = code;
  const s = ownSkill(progress, node.id);
  s.misses++;
  const error = s.errors[code] ||= {count: 0};
  error.count++;
  error.lastAt = now;
  error.active = true;
  // A failed prediction interrupts a run. Guided work is never a negative solo assessment.
  if (independent && !s.masteredAt) {
    s.wins = [];
    s.revisitAt = 0;
  }
}

function repair(progress, node) {
  const draft = progress.drafts[node.id];
  if (!draft?.contrast) throw new Error('Nothing to contrast');
  draft.contrast = null;
  draft.assisted = true;
}

function complete(progress, node, now) {
  const draft = progress.drafts[node.id];
  if (!draft || draft.contrast) throw new Error('Finish a single open decision before recording it');
  const round = node.rounds.find(r => r.id === draft.round);
  if (!round) throw new Error('Unknown round');
  const s = ownSkill(progress, node.id);
  delete progress.drafts[node.id];
  s.turns++;
  s.lastRound = round.id;
  s[round.transfer ? 'transfer' : 'practice']++;
  if (draft.assisted || progress.mode === 'adult') {
    s.guided++;
    // A helped delayed answer is now in working memory. Keep all three earlier
    // wins, but measure a new delay from this last exposure to the fourth task.
    if (s.revisitAt && !s.masteredAt && round.transfer && !s.wins.includes(round.id)) {
      s.revisitAt = Math.max(s.revisitAt, now + REVISIT_MS);
    }
    return 'guided';
  }
  s.solo++;
  s.learned = true;
  // A clean repair is evidence for this skill, but the corrected example itself never is.
  for (const code of activeErrors(s)) s.errors[code].active = false;
  if (!round.transfer || s.masteredAt || s.wins.includes(round.id)) return 'practice';
  if (s.revisitAt) {
    // An old tab left open across a day cannot turn an immediate answer into a delayed one.
    if (draft.started < s.revisitAt || now < s.revisitAt) return 'practice';
    s.delayed = round.id;
    s.masteredAt = now;
    return 'mastered';
  }
  s.wins.push(round.id);
  if (s.wins.length === 3) s.revisitAt = now + REVISIT_MS;
  return 'transfer';
}

function recommend(progress, nodes, now, track = '') {
  const candidates = nodes.filter(n => !track || n.id[0] === track);
  const state = n => skill(progress, n.id);
  const last = candidates.find(n => n.id === progress.last);
  const open = n => n.requires.every(k => ready(skill(progress, k)));
  const eligible = candidates.filter(open);
  // A family can start elsewhere. Keep the interrupted game ahead of newly available ones.
  return (last && progress.drafts[last.id] && last)
    || candidates.find(n => phase(state(n), now) === 'revisit')
    || candidates.find(n => phase(state(n), now) === 'repair')
    || (last && !ready(state(last)) && state(last).turns && last)
    || (last && eligible.find(n => n.id[0] === last.id[0] && !ready(state(n))))
    || eligible.find(n => !ready(state(n)))
    || candidates.find(n => !ready(state(n))) || last || candidates[0];
}

// A bad browser save must not silently replace the only copy of a family's work.
function readProgress(raw, nodes) {
  if (raw === null) return createProgress();
  const p = JSON.parse(raw);
  const ensure = ok => { if (!ok) throw new Error('Unrecognized Moon Café save'); };
  const isRecord = v => v && typeof v === 'object' && !Array.isArray(v);
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const byId = new Map(nodes.map(n => [n.id, n]));
  ensure(isRecord(p) && p.version === 1 && ['solo', 'adult'].includes(p.mode)
    && typeof p.sound === 'boolean' && byId.has(p.last) && isRecord(p.skills) && isRecord(p.drafts));
  for (const [id, s] of Object.entries(p.skills)) {
    const node = byId.get(id);
    ensure(node && isRecord(s) && typeof s.learned === 'boolean' && isRecord(s.errors));
    ensure(['turns','practice','transfer','guided','solo','misses','masteredAt','revisitAt'].every(k => count(s[k])));
    ensure(s.turns === s.practice + s.transfer && s.turns === s.solo + s.guided);
    const eligible = k => node.rounds.some(r => r.id === k && r.transfer);
    ensure(Array.isArray(s.wins) && s.wins.length <= 3 && s.wins.length === new Set(s.wins).size
      && s.wins.every(eligible) && Boolean(s.revisitAt) === (s.wins.length === 3));
    const credit = s.wins.length + Number(Boolean(s.masteredAt));
    ensure(credit <= s.transfer && credit <= s.solo && s.learned === Boolean(s.solo));
    ensure(s.turns ? node.rounds.some(r => r.id === s.lastRound) : s.lastRound === null);
    ensure(s.masteredAt || s.delayed === null);
    ensure(!s.masteredAt || (s.revisitAt && s.masteredAt >= s.revisitAt && eligible(s.delayed)
      && !s.wins.includes(s.delayed) && s.solo >= 4));
    ensure(Object.values(s.errors).reduce((sum,e) => sum + e?.count, 0) === s.misses);
    for (const [code, e] of Object.entries(s.errors)) {
      ensure(Object.hasOwn(node.errors, code) && isRecord(e) && count(e.count)
        && count(e.lastAt) && typeof e.active === 'boolean');
    }
  }
  for (const [id, d] of Object.entries(p.drafts)) {
    const node = byId.get(id);
    ensure(node && p.skills[id] && isRecord(d) && count(d.started) && count(d.seed)
      && typeof d.assisted === 'boolean' && typeof d.hinted === 'boolean'
      && typeof d.feedback === 'string' && typeof d.feedbackVoice === 'string'
      && node.rounds.some(r => r.id === d.round) && isRecord(d.state)
      && (d.assisted || (!d.hinted && p.mode === 'solo'))
      && (d.contrast === null || (d.assisted && p.skills[id].errors[d.contrast]?.active)));
    const r = node.rounds.find(row => row.id === d.round);
    const state = d.state;
    const list = (items, max, fits) => Array.isArray(items) && items.length <= max && items.every(fits);
    if (id === 'M2' && ('picked' in state || state.closed)) {
      ensure(list(state.picked, 6, x => count(x) && x < 6)
        && state.picked.length === new Set(state.picked).size && (!state.closed || state.picked.length));
    }
    if (id === 'M5' && 'kit' in state) ensure(count(state.kit) && state.kit <= r.kit + r.plum);
    if (id === 'M6' && ('counts' in state || state.packed)) {
      ensure(list(state.counts, r.groups, x => count(x) && x <= 5 && (!state.packed || x === r.each))
        && state.counts.length === r.groups);
    }
    if (id.startsWith('R')) {
      if ('chosen' in state) ensure(r.options?.includes(state.chosen));
      if ('model' in state) ensure(count(state.model) && state.model < node.sounds.length);
      if (state.guide) ensure(node.sounds.length);
      if ('position' in state) ensure(count(state.position) && state.position <= 300);
    }
    if (id === 'P4' || id === 'P5') {
      const destinations = r.homes || [r.start, r.other];
      const max = r.row.filter(x => x !== 'bell').length;
      if ('moves' in state) ensure(list(state.moves, max, x => destinations.includes(x)));
      if ('old' in state) ensure(destinations.includes(state.old));
    }
    if (id === 'P6' && ('row' in state || 'pin' in state || 'fix' in state)) {
      ensure(list(state.row, 3, x => r.kinds.includes(x)));
      if ('pin' in state) ensure(state.row.length === 3 && count(state.pin) && state.pin < 3);
      if ('fix' in state) ensure('pin' in state && list(state.fix, 2, x => r.homes.includes(x)));
    }
  }
  return p;
}
return {REVISIT_MS, STORAGE_KEY, createProgress, skill, activeErrors, phase, ready, nextRound, begin, setMode, mistake, repair, complete, recommend, readProgress};
})();
