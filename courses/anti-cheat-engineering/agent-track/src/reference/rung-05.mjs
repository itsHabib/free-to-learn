import { createHmac, timingSafeEqual } from 'node:crypto';

function checkKey(key, matchId) {
  if (!(key instanceof Uint8Array) || key.byteLength < 32) throw new TypeError('expected a key of at least 32 bytes');
  if (typeof matchId !== 'string' || !matchId) throw new TypeError('expected a match ID');
}

function tag(key, fields) {
  return createHmac('sha256', key).update(JSON.stringify(fields)).digest('hex');
}

function sameTag(expected, supplied) {
  return typeof supplied === 'string' && /^[0-9a-f]{64}$/.test(supplied) &&
    timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(supplied, 'hex'));
}

function valid(event) {
  return event && Object.keys(event).length === 2 && Object.hasOwn(event, 'tick') && Object.hasOwn(event, 'kind') &&
    Number.isSafeInteger(event.tick) && event.tick >= 0 && typeof event.kind === 'string' && event.kind.length > 0;
}

const root = (key, matchId) => tag(key, ['match-start-v1', matchId]);
const link = (key, matchId, i, prior, event) => tag(key, ['match-event-v1', matchId, i, prior, event.tick, event.kind]);

export function seal(key, matchId, events) {
  checkKey(key, matchId);
  let prior = root(key, matchId);
  let tick = -1;
  const entries = [];
  for (const event of events) {
    if (!valid(event) || event.tick < tick) throw new TypeError('invalid event or order');
    tick = event.tick;
    const index = entries.length;
    const hash = link(key, matchId, index, prior, event);
    entries.push({ matchId, index, prevHash: prior, event: { tick, kind: event.kind }, hash });
    prior = hash;
  }
  return { entries, checkpoint: { matchId, count: entries.length, head: prior } };
}

// The caller reads the final checkpoint from a separate trusted match record.
export function verify(key, matchId, entries, checkpoint) {
  checkKey(key, matchId);
  if (!Array.isArray(entries) || !checkpoint || checkpoint.count !== entries.length || checkpoint.matchId !== matchId) return false;
  let prior = root(key, matchId);
  let tick = -1;
  for (const [i, entry] of entries.entries()) {
    if (!entry || entry.matchId !== matchId || entry.index !== i || !sameTag(prior, entry.prevHash)) return false;
    if (!valid(entry.event) || entry.event.tick < tick) return false;
    tick = entry.event.tick;
    prior = link(key, matchId, i, prior, entry.event);
    if (!sameTag(prior, entry.hash)) return false;
  }
  return sameTag(prior, checkpoint.head);
}
