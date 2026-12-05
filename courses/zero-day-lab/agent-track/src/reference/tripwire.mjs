import { randomBytes, timingSafeEqual } from 'node:crypto';
import { fits } from './frame.mjs';

const TAG_BYTES = 16;

export function openFrame(capacity) {
  if (!fits(64, 0, capacity)) throw new RangeError('capacity must be 0–64 bytes');
  const secret = randomBytes(TAG_BYTES);
  // The simulator models adjacent fields in a bounded array. The final byte
  // labels the return slot. It is data and is never executed.
  const memory = new Uint8Array(capacity + TAG_BYTES + 1);
  memory.set(secret, capacity);
  memory[memory.length - 1] = 1;

  function inspect(image) {
    if (!(image instanceof Uint8Array) || image.length !== memory.length
      || image.buffer instanceof SharedArrayBuffer) return 'invalid image';
    const tag = image.subarray(capacity, capacity + TAG_BYTES);
    return timingSafeEqual(secret, tag) ? 'seal intact' : 'seal changed';
  }
  return {
    write(offset, bytes) {
      if (!(bytes instanceof Uint8Array) || !fits(capacity, offset, bytes.length)) return false;
      memory.set(bytes, offset);
      return true;
    },
    // An inspector snapshot is privileged. The simulated sender only writes.
    snapshot: () => memory.slice(),
    inspect,
  };
}
