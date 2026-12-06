// A publication contains one frame. The producer holds the bytes stable
// until captureFrame returns, then may immediately reuse the storage.
const HEADER_BYTES = 2;
const MAX_PAYLOAD_BYTES = 64;
const MAX_FRAME_BYTES = HEADER_BYTES + MAX_PAYLOAD_BYTES;

export function captureFrame(published) {
  if (!(published instanceof Uint8Array)) {
    return { reason: "bytes required" };
  }

  if (published.buffer.byteLength > MAX_FRAME_BYTES) {
    return { reason: "over capacity" };
  }

  if (published.byteLength < HEADER_BYTES) {
    return { reason: "short header" };
  }

  const captured = new Uint8Array(published);
  const declared = captured[0] + 256 * captured[1];
  const arrived = captured.byteLength - HEADER_BYTES;

  if (declared > MAX_PAYLOAD_BYTES) {
    return { reason: "over capacity" };
  }
  if (declared > arrived) {
    return { reason: "short payload" };
  }
  if (declared < arrived) {
    return { reason: "trailing bytes" };
  }

  return { reason: "accepted", payload: captured.subarray(HEADER_BYTES) };
}

// The audit keeps input order, including a receipt for each refusal.
export function captureBatch(publications) {
  const receipts = [];
  const totals = { accepted: 0, refused: 0, payloadBytes: 0 };

  for (const { id, frame } of publications) {
    const receipt = captureFrame(frame);
    receipts.push({ id, ...receipt });

    if (receipt.reason === "accepted") {
      totals.accepted += 1;
      totals.payloadBytes += receipt.payload.byteLength;
    } else {
      totals.refused += 1;
    }
  }

  return { receipts, totals };
}
