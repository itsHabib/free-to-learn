// Stripe format: k data slots followed by one bytewise XOR parity slot.
// The caller supplies the trusted frame length and the CRCs saved at write time.
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function xorInto(result, bytes) {
  for (let i = 0; i < result.length; i++) result[i] ^= bytes[i];
}

export function seal(payload, k) {
  if (!(payload instanceof Uint8Array)) throw new TypeError("expected payload bytes");
  if (!Number.isInteger(k) || k < 1 || k > 255) throw new RangeError("expected 1 to 255 data slots");
  const width = Math.max(1, Math.ceil(payload.length / k));
  const parity = new Uint8Array(width);
  const shards = [];
  for (let slot = 0; slot < k; slot++) {
    const bytes = new Uint8Array(width);
    bytes.set(payload.subarray(slot * width, (slot + 1) * width));
    xorInto(parity, bytes);
    shards.push(bytes);
  }
  shards.push(parity);
  return { length: payload.length, shards, checksums: shards.map(crc32) };
}

// A failed drive is recorded as null. A readable shard can still fail the
// size or checksum recorded for it. Report both so the operator knows which.
export function scrub({ length, shards, checksums }) {
  if (!Array.isArray(shards) || shards.length < 2 || shards.length > 256 ||
      !Array.isArray(checksums) || checksums.length !== shards.length ||
      !Number.isSafeInteger(length) || length < 0) {
    throw new RangeError("invalid stripe frame");
  }
  const width = Math.max(1, Math.ceil(length / (shards.length - 1)));
  const absent = [];
  const damaged = [];
  for (const [i, bytes] of shards.entries()) {
    if (bytes === null) absent.push(i);
    else if (!(bytes instanceof Uint8Array) || bytes.length !== width || crc32(bytes) !== checksums[i]) {
      damaged.push(i);
    }
  }
  return { absent, damaged };
}

function join(data, length) {
  const width = data[0].length;
  const result = new Uint8Array(length);
  for (const [i, bytes] of data.entries()) {
    const offset = i * width;
    if (offset >= length) break;
    result.set(bytes.subarray(0, length - offset), offset);
  }
  return result;
}

export function readStripe(frame) {
  const { absent, damaged } = scrub(frame);
  const unavailable = [...absent, ...damaged];
  const data = frame.shards.slice(0, -1);
  const k = data.length;
  if (unavailable.every(slot => slot >= k)) return join(data, frame.length);
  if (unavailable.length > 1) throw new Error("damage exceeds single-parity budget");
  const missing = unavailable[0];
  const rebuilt = Uint8Array.from(frame.shards[k]);
  for (const [slot, bytes] of data.entries()) {
    if (slot !== missing) xorInto(rebuilt, bytes);
  }
  data[missing] = rebuilt;
  return join(data, frame.length);
}
