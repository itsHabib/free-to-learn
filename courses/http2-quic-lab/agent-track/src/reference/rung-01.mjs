// Write the fixed-size header separately so even the largest legal DATA payload
// is copied directly from one typed array to another.
export function dataFrame(id, final, payload) {
  const frame = new Uint8Array(9 + payload.length);
  const header = new DataView(frame.buffer);
  header.setUint32(0, payload.length * 256); // 24-bit length followed by the DATA type (0)
  frame[4] = Number(final);
  header.setUint32(5, id);
  frame.set(payload, 9);
  return frame;
}

// Each turn costs one frame. A full round gives each active stream its weight in turns.
export function schedule(streams, maxFrameSize = 16384) {
  if (!Number.isInteger(maxFrameSize) || maxFrameSize < 1 || maxFrameSize > 0xffffff) {
    throw new RangeError('frame size');
  }
  const ids = new Set();
  const active = streams.map(({ id, bytes, weight = 1 }) => {
    if (!Number.isInteger(id) || id < 1 || id > 0x7fffffff) throw new RangeError('stream id');
    if (!Number.isInteger(weight) || weight < 1 || weight > 256) throw new RangeError('weight');
    if (ids.has(id)) throw new RangeError('duplicate stream');
    if (!(bytes instanceof Uint8Array)) throw new TypeError('stream bytes');
    ids.add(id);
    return { id, bytes, weight, offset: 0 };
  }).filter(stream => stream.bytes.length);
  const frames = [];
  while (active.length) {
    const stream = active.shift();
    for (let turn = 0; turn < stream.weight && stream.offset < stream.bytes.length; turn++) {
      const payload = stream.bytes.subarray(stream.offset, stream.offset + maxFrameSize);
      stream.offset += payload.length;
      frames.push(dataFrame(stream.id, stream.offset === stream.bytes.length, payload));
    }
    if (stream.offset < stream.bytes.length) active.push(stream);
  }
  return frames;
}
