import assert from 'node:assert/strict';
import { checkRung } from './check.mjs';

function inspect(frame) {
  assert.ok(frame instanceof Uint8Array);
  const length = frame[0] * 65536 + frame[1] * 256 + frame[2];
  assert.equal(frame.length, length + 9, 'header length must match this frame');
  assert.equal(frame[3], 0, 'expected DATA');
  return { id: new DataView(frame.buffer, frame.byteOffset).getUint32(5), flags: frame[4],
    bytes: [...frame.slice(9)] };
}

const image = { id: 1, bytes: Uint8Array.from({ length: 16385 }, (_, i) => i % 251) };
const text = { id: 3, bytes: Uint8Array.of(65) };
await checkRung('01', {
  'banner sliced at the default limit': ({ schedule }) => {
    const frames = schedule([image, text]).map(inspect);
    assert.ok(frames.every(f => f.bytes.length <= 16384), 'oversized DATA frame');
    assert.deepEqual(frames.map(f => f.id), [1, 3, 1], 'short response waits behind banner');
    assert.deepEqual(frames.map(f => f.flags), [0, 1, 1]);
    assert.deepEqual(frames.filter(f => f.id === 1).flatMap(f => f.bytes), [...image.bytes]);
  },
  'weighted turns preserve the final partial frame': ({ schedule }) => {
    const make = (id, size, weight) => ({ id, bytes: Uint8Array.from({length: size}, (_, i) => i), weight });
    const frames = schedule([make(1, 7, 2), make(257, 6, 1), make(9, 0, 1)], 2).map(inspect);
    assert.deepEqual(frames.map(f => f.id), [1, 1, 257, 1, 1, 257, 257]);
    assert.deepEqual(frames.filter(f => f.id === 1).at(-1), { id: 1, flags: 1, bytes: [6] });
    assert.deepEqual(frames.filter(f => f.id === 257).flatMap(f => f.bytes), [0, 1, 2, 3, 4, 5]);
  },
  'three-byte payload lengths survive binary framing': ({ schedule }) => {
    const bytes = new Uint8Array(0xffffff);
    bytes[bytes.length - 1] = 214;
    const [frame] = schedule([{ id: 0x7fffffff, bytes }], 0xffffff);
    assert.equal(frame.length, 9 + bytes.length);
    assert.deepEqual([...frame.slice(0, 9)], [255,255,255,0,1,127,255,255,255]);
    assert.equal(frame.at(-1), 214);
  },
  'invalid turn sizes fail explicitly': ({ schedule }) => {
    assert.throws(() => schedule([image], 0), RangeError);
    assert.throws(() => schedule([{ ...image, weight: 0 }]), RangeError);
  }
}, { 'banner sliced at the default limit': 'oversized DATA frame' });
