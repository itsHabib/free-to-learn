import assert from 'node:assert/strict';
import { checkRung } from './check.mjs';

await checkRung('04', {
  'two streams compete for connection credit': ({ Credit }) => {
    const book = new Credit(8, 10);
    assert.equal(book.accept('image', 0, 8), true);
    assert.equal(book.accept('text', 0, 3), false, 'connection limit crossed');
    assert.equal(book.accept('text', 0, 2), true, 'rejected reservation charged credit');
    assert.equal(book.accept('image', 8, 1), false);
    assert.equal(book.consume('image', 3), true);
    assert.deepEqual(book.limits('image'), { stream: 11, connection: 13 });
    assert.deepEqual(book.limits('text'), { stream: 8, connection: 13 });
    assert.equal(book.accept('text', 2, 3), true);
  },
  'gaps count toward credit but cannot be consumed': ({ Credit }) => {
    const book = new Credit(5, 6);
    assert.equal(book.accept('A', 3, 2), true);
    assert.equal(book.accept('B', 0, 2), false);
    assert.equal(book.consume('A', 2), false);
    assert.deepEqual(book.limits('A'), { stream: 5, connection: 6 });
    assert.equal(book.accept('A', 0, 4), true);
    assert.equal(book.accept('A', 1, 3), true);
    assert.deepEqual(book.limits('A'), { stream: 5, connection: 6 });
    assert.equal(book.consume('A', 5), true);
    assert.equal(book.accept('A', 0, 5), true);
    assert.equal(book.consume('A', 1), false);
    assert.deepEqual(book.limits('A'), { stream: 10, connection: 11 });
  },
  'invalid counts cannot change a read cursor or advertised limit': ({ Credit }) => {
    const book = new Credit(4, 10);
    assert.equal(book.accept('A', 0, 3), true);
    for (const count of [-1, 0.5, Infinity, 65537]) {
      assert.throws(() => book.consume('A', count), RangeError);
      assert.throws(() => book.accept('A', 0, count), RangeError);
    }
    for (const offset of [-1, 0.5, Infinity, Number.MAX_SAFE_INTEGER]) {
      assert.throws(() => book.accept('A', offset, 1), RangeError);
    }
    assert.deepEqual(book.limits('A'), { stream: 4, connection: 10 });
    assert.equal(book.consume('A', 3), true);
  },
  'stream credit binds even with ample connection room': ({ Credit }) => {
    const book = new Credit(3, 20);
    assert.equal(book.accept('A', 0, 4), false);
    assert.equal(book.accept('A', 0, 3), true);
    assert.equal(book.consume('A', 4), false);
    assert.equal(book.consume('A', 3), true);
    assert.deepEqual(book.limits('A'), {stream: 6, connection: 23});
  }
}, { 'two streams compete for connection credit': 'connection limit crossed' });
