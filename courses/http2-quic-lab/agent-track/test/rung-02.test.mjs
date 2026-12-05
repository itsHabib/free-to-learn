import assert from 'node:assert/strict';
import { checkRung } from './check.mjs';

const bytes = text => [...Buffer.from(text)];
const items = (stream, text) => bytes(text).map(byte => ({ stream, byte }));
await checkRung('02', {
  'a TCP gap holds both files': ({ Receiver }) => {
    const rx = new Receiver('tcp');
    assert.deepEqual(rx.arrive('image', 0, bytes('a')), items('image', 'a'));
    assert.deepEqual(rx.arrive('text', 2, bytes('X')), [], 'released across a TCP gap');
    assert.deepEqual(rx.arrive('image', 1, bytes('b')), [...items('image','b'), ...items('text','X')]);
  },
  'the text stream has its own offset zero': ({ Receiver }) => {
    const rx = new Receiver('quic');
    assert.deepEqual(rx.arrive('image', 2, bytes('cd')), []);
    assert.deepEqual(rx.arrive('text', 0, bytes('X')), items('text','X'));
    assert.deepEqual(rx.arrive('image', 0, bytes('abc')), items('image','abcd'));
    assert.deepEqual(rx.arrive('image', 1, bytes('bcde')), items('image','e'));
  },
  'invalid offsets and byte ranges fail before delivery': ({ Receiver }) => {
    const rx = new Receiver('quic');
    for (const offset of [-1, 0.5, Infinity, Number.MAX_SAFE_INTEGER]) {
      assert.throws(() => rx.arrive('file', offset, [1]), RangeError);
    }
    assert.throws(() => rx.arrive('file', 0, new Uint8Array(65537)), RangeError);
    assert.throws(() => rx.arrive('file', 0, [65, 256]), RangeError);
    assert.deepEqual(rx.arrive('file', 0, [66]), [{ stream: 'file', byte: 66 }]);
  },
  'every arrival order delivers the same bytes exactly once': ({ Receiver }) => {
    const parts = [[0,'AB'], [1,'BC'], [3,'DE']];
    for (const first of [0,1,2]) {
      for (const next of [0,1,2].filter(i => i !== first)) {
        const order = [first, next, first, 3-first-next, next];
        const rx = new Receiver('quic');
        const seen = order.flatMap(i => rx.arrive('file', parts[i][0], bytes(parts[i][1])));
        assert.deepEqual(seen, items('file','ABCDE'), 'arrival order ' + order);
      }
    }
  }
}, { 'a TCP gap holds both files': 'released across a TCP gap' });
