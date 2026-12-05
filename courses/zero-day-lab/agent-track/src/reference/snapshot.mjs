import { parseFrame, PAYLOAD_LIMIT } from './frame.mjs';

// The producer has handed this region to the reader for the duration of
// capture. A concurrently writing producer requires its own handoff protocol.
export function receive(published) {
  if (!(published instanceof Uint8Array)) return { reason: 'bytes required' };
  if (published.length > PAYLOAD_LIMIT + 2) return { reason: 'over capacity' };
  const owned = new Uint8Array(published);
  return parseFrame(owned);
}
