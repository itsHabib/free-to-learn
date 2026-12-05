import { receive } from './snapshot.mjs';

// Keys live in a flat in-memory catalog. A decoded path must already be
// canonical; downstream consumers never decode or normalize it again.
function resourceKey(label) {
  if (typeof label !== 'string' || label.length > 128) return null;
  let decoded;
  try { decoded = decodeURIComponent(label); } catch { return null; }
  const segments = decoded.split('/');
  return segments.every(segment => /^[A-Za-z0-9_-]+$/.test(segment)) ? decoded : null;
}

export function createCatalog(entries) {
  const catalog = new Map();
  const grants = new WeakMap();
  for (const [key, bytes] of entries) {
    if (resourceKey(key) !== key || typeof key !== 'string' || catalog.has(key)) {
      throw new TypeError('unique canonical catalog key required');
    }
    const result = receive(bytes);
    if (result.reason !== 'accepted') throw new TypeError('invalid stored frame');
    catalog.set(key, result.payload);
  }
  return {
    issue(key) {
      if (!catalog.has(key)) throw new RangeError('unknown catalog key');
      const token = Object.freeze({});
      grants.set(token, key);
      return token;
    },
    read(token, label) {
      const key = resourceKey(label);
      if (key === null || !grants.has(token) || grants.get(token) !== key) return { reason: 'denied' };
      return { reason: 'accepted', payload: catalog.get(key).slice() };
    },
  };
}
