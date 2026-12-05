export const PAYLOAD_LIMIT = 64;

// Use subtraction after checking the offset. No sum or bitwise conversion
// of caller-supplied numbers is needed.
export function fits(total, offset, length) {
  return [total, offset, length].every(Number.isSafeInteger)
    && total >= 0 && offset >= 0 && offset <= total
    && length >= 0 && length <= total - offset;
}

// One frame per private view: two little-endian count bytes, then payload.
export function parseFrame(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.buffer instanceof SharedArrayBuffer) {
    return { reason: 'private bytes required' };
  }
  if (bytes.length < 2) return { reason: 'short header' };
  const count = bytes[0] + 256 * bytes[1];
  if (count > PAYLOAD_LIMIT) return { reason: 'over capacity' };
  if (!fits(bytes.length, 2, count)) return { reason: 'short payload' };
  if (bytes.length - 2 !== count) return { reason: 'trailing bytes' };
  return { reason: 'accepted', payload: new Uint8Array(bytes.subarray(2)) };
}

export function triage(records) {
  return records.map(({ id, bytes }) => ({ id, reason: parseFrame(bytes).reason }));
}
