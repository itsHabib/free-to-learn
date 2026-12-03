import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import '../cache-sim.js';
import '../ring-buffer.js';
import '../orderbook.js';

const { CacheSim, sameCacheLine, lineOf, queueTrial, tailTrial, percentile, SpscRing,
  publicationTrace, contentionTrace, EpochGuard, reclamationTrace } = globalThis.LockfreeLab;

test('aligned 8-byte counters share line zero until the 56-byte gap crosses its boundary', () => {
  assert.equal(lineOf(0), 0);
  assert.equal(lineOf(63), 0);
  assert.equal(lineOf(64), 1);
  assert.equal(sameCacheLine(0, 8), true);
  assert.equal(sameCacheLine(0, 8 + 56), false);
  assert.equal(sameCacheLine(72, 80), true);
  assert.throws(() => lineOf(-1), RangeError);
  assert.throws(() => new CacheSim(48), RangeError);
});

test('a first read enters E, a peer read yields S/S, and a write invalidates the peer', () => {
  const cache = new CacheSim(0);
  assert.deepEqual(cache.states(0), ['I', 'I']);
  const cold = cache.access(0, 'read', 'head');
  assert.deepEqual(cold.states, ['E', 'I']);
  assert.equal(cold.source, 'L3');
  assert.equal(cold.cycles, 36);
  assert.deepEqual(cache.access(1, 'read', 'tail').states, ['S', 'S']);
  assert.equal(cache.bounces, 0);
  const upgrade = cache.access(1, 'write', 'tail');
  assert.deepEqual(upgrade.states, ['I', 'M']);
  assert.equal(upgrade.bounces, 1);
  const local = cache.access(1, 'write', 'tail');
  assert.equal(local.source, 'L1');
  assert.equal(local.cycles, 4);
  assert.equal(local.bounces, 1);
  assert.deepEqual(cache.access(0, 'read', 'head').states, ['S', 'S']);
  assert.deepEqual(cold.states, ['E', 'I']);
});

test('alternating stores transfer a dirty line only when fields share it', () => {
  const packed = new CacheSim(0);
  packed.access(0, 'write', 'head');
  const crossed = packed.access(1, 'write', 'tail');
  assert.deepEqual(crossed.states, ['I', 'M']);
  assert.equal(crossed.cycles, 42);
  assert.equal(crossed.bounces, 1);
  assert.deepEqual(packed.access(0, 'write', 'head').states, ['M', 'I']);
  const padded = new CacheSim(56);
  padded.access(0, 'write', 'head');
  padded.access(1, 'write', 'tail');
  assert.deepEqual(padded.states(0), ['M', 'I']);
  assert.deepEqual(padded.states(1), ['I', 'M']);
  assert.equal(padded.bounces, 0);
  assert.equal(padded.access(0, 'write', 'head').source, 'L1');
});

test('warmed cost model and request tail measure distinct workloads', () => {
  assert.deepEqual(queueTrial(0), { writes: 100, cycles: 4800, multiplier: 1, bounces: 100 });
  assert.deepEqual(queueTrial(56), { writes: 100, cycles: 1000, multiplier: 4.8, bounces: 0 });
  const packed = tailTrial(0), padded = tailTrial(56);
  assert.equal(packed.samples.length, 100);
  assert.equal(packed.samples.filter(v => v === 48).length, 4);
  assert.equal(packed.samples[24], 48);
  assert.equal(packed.p50, 10);
  assert.equal(packed.p99, 48);
  assert.equal(packed.bounces, 8);
  assert.equal(packed.slowCount, 4);
  assert.equal(padded.p99, 10);
  assert.equal(padded.slowCount, 0);
  assert.equal(percentile([10, 10, 48, 10], 0.75), 10);
  assert.throws(() => percentile([], 0.99), RangeError);
});

test('ring uses exactly its declared power-of-two capacity, including one slot', () => {
  for (const size of [0, -2, 1.5, 3, 6, 2 ** 31]) assert.throws(() => new SpscRing(size), RangeError);
  const ring = new SpscRing(1);
  assert.equal(ring.mask, 0);
  assert.equal(ring.size, 0);
  assert.equal(ring.pop(), null);
  assert.equal(ring.push(0), true);
  assert.equal(ring.push(1), false);
  assert.equal(ring.peek(), 0);
  assert.equal(ring.size, 1);
  assert.equal(ring.pop(), 0);
  assert.equal(ring.peek(), null);
  assert.equal(ring.push(-17), true);
  assert.equal(ring.pop(), -17);
  assert.throws(() => ring.push(2 ** 31), RangeError);
});

test('full, partial drain and wrap preserve payload order and preallocated storage', () => {
  const ring = new SpscRing(4);
  const slots = ring.slots;
  assert.equal(ring.mask, 3);
  assert.deepEqual([10, 11, 12, 13].map(n => ring.push(n)), [true, true, true, true]);
  assert.equal(ring.push(14), false);
  assert.equal(ring.pop(), 10);
  assert.equal(ring.pop(), 11);
  assert.ok(ring.push(14));
  assert.ok(ring.push(15));
  assert.equal(ring.head & ring.mask, 2);
  assert.equal(ring.tail & ring.mask, 2);
  assert.equal(ring.size, 4);
  assert.deepEqual(Array.from(slots), [14, 15, 12, 13]);
  assert.deepEqual([ring.pop(), ring.pop(), ring.pop(), ring.pop()], [12, 13, 14, 15]);
  assert.equal(ring.pop(), null);
  assert.strictEqual(ring.slots, slots);
});

test('counter rollover and private backing give the same bounded FIFO', () => {
  const privateBuffer = new ArrayBuffer(128 + 4 * 4);
  const ring = new SpscRing(4, privateBuffer);
  ring.counters[0] = 0xfffffffe;
  ring.counters[16] = 0xfffffffe;
  assert.equal(ring.shared, false);
  assert.ok(ring.push(90));
  assert.ok(ring.push(91));
  assert.equal(ring.head, 0);
  assert.equal(ring.size, 2);
  assert.equal(ring.pop(), 90);
  assert.equal(ring.pop(), 91);
  assert.equal(ring.tail, 0);
  assert.throws(() => new SpscRing(8, privateBuffer), RangeError);
});

test('native SPSC delivers an ordered stream between independent JS agents', { timeout: 10000 }, async t => {
  const ring = new SpscRing(8);
  const count = 1024;
  const workerSource = `
    const { parentPort, workerData } = require('node:worker_threads');
    import(workerData.url).then(() => {
      const queue = new globalThis.LockfreeLab.SpscRing(8, workerData.buffer);
      let i = 1;
      function produce() {
        while (i <= workerData.count && queue.push(i)) i++;
        if (i > workerData.count) parentPort.postMessage('published');
        else setImmediate(produce);
      }
      produce();
    });
  `;
  const worker = new Worker(workerSource, { eval: true, workerData: {
    buffer: ring.buffer, count, url: new URL('../ring-buffer.js', import.meta.url).href
  } });
  t.after(() => worker.terminate());
  const published = new Promise((resolve, reject) => worker.once('message', resolve).once('error', reject));
  async function consume() {
    const received = [];
    while (received.length < count && !t.signal.aborted) {
      const item = ring.pop();
      if (item === null) await new Promise(resolve => setImmediate(resolve));
      else received.push(item);
    }
    return received;
  }
  const [result, values] = await Promise.all([published, consume()]);
  assert.equal(result, 'published');
  assert.deepEqual(values, Array.from({ length: count }, (_, i) => i + 1));
  assert.equal(ring.size, 0);
});

test('publication witness allows stale atomic data only in the relaxed trace', () => {
  const relaxed = publicationTrace('relaxed').at(-1);
  const ordered = publicationTrace('release-acquire').at(-1);
  assert.equal(relaxed.flag, 1);
  assert.equal(ordered.flag, 1);
  assert.equal(relaxed.value, 0);
  assert.equal(ordered.value, 42);
  assert.throws(() => publicationTrace('guess'), RangeError);
});

test('backoff trades idle retries for fewer unsuccessful CAS attempts in this schedule', () => {
  const tight = contentionTrace(false), paused = contentionTrace(true);
  assert.equal(tight.head, 6);
  assert.equal(paused.head, 6);
  assert.equal(tight.attempts, 9);
  assert.equal(tight.failures, 3);
  assert.equal(paused.attempts, 7);
  assert.equal(paused.failures, 1);
  assert.equal(tight.attempts - tight.failures, paused.attempts - paused.failures);
});

test('the epoch of a retired node waits for every pre-existing reader', () => {
  const guard = new EpochGuard();
  guard.enter('A');
  guard.enter('B');
  const retiredAt = guard.retire();
  guard.enter('C');
  assert.equal(guard.canReuse(retiredAt), false);
  guard.leave('A');
  assert.equal(guard.canReuse(retiredAt), false);
  guard.leave('B');
  assert.equal(guard.canReuse(retiredAt), true);
  assert.throws(() => guard.enter('C'));
  assert.throws(() => guard.leave('unknown'));
});

test('a repeated address fools CAS, a changed tag rejects it, and an epoch delays reuse', () => {
  const bad = reclamationTrace('unsafe'), tagged = reclamationTrace('tag'), epoch = reclamationTrace('epoch');
  assert.equal(bad.steps[1].head, bad.steps[4].head);
  assert.notEqual(bad.steps[1].tag, bad.steps[4].tag);
  assert.deepEqual([bad.reused, bad.accepted, bad.safe], [true, true, false]);
  assert.equal(bad.steps.at(-1).head, 'B');
  assert.deepEqual([tagged.reused, tagged.accepted, tagged.safe], [true, false, true]);
  assert.deepEqual([epoch.reused, epoch.accepted, epoch.safe], [false, false, true]);
  assert.equal(epoch.steps[4].pinned, true);
  assert.equal(epoch.steps[4].retired, true);
  assert.equal(epoch.steps.at(-1).pinned, false);
  assert.equal(epoch.steps.at(-1).head, 'A');
});

const { OrderBook, MatchingPipeline } = globalThis.LockfreeLab;

test('empty pool exposes every free slot and its links', () => {
  for (const n of [0, -1, 1.5, NaN]) assert.throws(() => new OrderBook(n), RangeError);
  const book = new OrderBook(3);
  assert.equal(book.freeCount, 3);
  assert.deepEqual(book.slots().map(s => s.next), [1, 2, -1]);
  assert.deepEqual(book.slots().map(s => s.active), [false, false, false]);
  assert.deepEqual(book.depth(), { bids: [], asks: [] });
  assert.deepEqual(book.fills(), []);
});

test('pool exhaustion rejects intact, cancel unlinks the middle, and reuse increments its generation', () => {
  const book = new OrderBook(3);
  for (const id of [10, 11, 12]) assert.equal(book.submit('limit', 'buy', id, 100, 2), 'rested');
  assert.equal(book.freeCount, 0);
  assert.deepEqual(book.slots().map(s => s.prev), [-1, 0, 1]);
  const before = book.slots();
  assert.equal(book.submit('limit', 'buy', 13, 101, 2), 'full');
  assert.deepEqual(book.slots(), before);
  assert.equal(book.submit('cancel', null, 11), 'canceled');
  assert.equal(book.freeCount, 1);
  assert.equal(book.slots()[0].next, 2);
  assert.equal(book.slots()[2].prev, 0);
  assert.equal(book.slots()[1].active, false);
  assert.equal(book.submit('limit', 'buy', 13, 100, 3), 'rested');
  assert.deepEqual(book.slots().map(s => s.generation), [1, 2, 1]);
  assert.equal(book.slots()[2].next, 1);
  assert.equal(book.slots()[1].prev, 2);
  assert.equal(book.freeCount, 0);
});

test('better offers precede older dearer offers; equal-price makers keep FIFO through a partial fill', () => {
  const book = new OrderBook(4);
  book.submit('limit', 'sell', 1, 102, 8);
  book.submit('limit', 'sell', 2, 100, 4);
  book.submit('limit', 'sell', 3, 100, 3);
  assert.deepEqual(book.depth().asks, [{ price: 100, qty: 7 }, { price: 102, qty: 8 }]);
  assert.equal(book.submit('limit', 'buy', 4, 101, 5), 'filled');
  assert.deepEqual(book.fills(), [
    { makerId: 2, takerId: 4, price: 100, qty: 4 },
    { makerId: 3, takerId: 4, price: 100, qty: 1 }
  ]);
  assert.deepEqual(book.depth().asks, [{ price: 100, qty: 2 }, { price: 102, qty: 8 }]);
  book.submit('limit', 'sell', 5, 100, 2);
  book.submit('market', 'buy', 6, 0, 3);
  assert.deepEqual(book.fills().map(f => [f.makerId, f.qty]), [[3, 2], [5, 1]]);
  assert.equal(book.freeCount, 2);
});

test('incoming seller sweeps the highest bids, stopping at its limit', () => {
  const book = new OrderBook(3);
  book.submit('limit', 'buy', 8, 99, 1);
  book.submit('limit', 'buy', 9, 102, 3);
  book.submit('limit', 'buy', 10, 101, 2);
  assert.deepEqual(book.depth().bids.map(l => l.price), [102, 101, 99]);
  assert.equal(book.submit('limit', 'sell', 11, 101, 9), 'partial');
  assert.deepEqual(book.fills().map(f => [f.makerId, f.price]), [[9, 102], [10, 101]]);
  assert.deepEqual(book.depth(), { bids: [{ price: 99, qty: 1 }], asks: [{ price: 101, qty: 4 }] });
  assert.equal(book.freeCount, 1);
});

test('a market order can expire empty or after a partial fill; it never rests', () => {
  const book = new OrderBook(1);
  assert.equal(book.submit('market', 'buy', 1, 0, 9), 'expired');
  assert.deepEqual(book.depth(), { bids: [], asks: [] });
  book.submit('limit', 'buy', 2, 55, 2);
  assert.equal(book.submit('market', 'sell', 3, 0, 3), 'partial');
  assert.deepEqual(book.fills(), [{ makerId: 2, takerId: 3, price: 55, qty: 2 }]);
  assert.equal(book.freeCount, 1);
  assert.deepEqual(book.depth(), { bids: [], asks: [] });
  assert.equal(book.submit('cancel', null, 3), 'unknown');
});

test('invalid fields and active duplicate IDs cannot trade or disturb the pool', () => {
  const book = new OrderBook(3);
  book.submit('limit', 'sell', 3, 50, 2);
  const snapshot = book.slots();
  const invalid = [
    ['stop', 'buy', 4, 50, 1], ['limit', 'none', 4, 50, 1],
    ['limit', 'buy', 0, 50, 1], ['limit', 'buy', 4, 50.25, 1],
    ['limit', 'buy', 4, 50, -1], ['market', 'buy', 4, 0, NaN],
    ['limit', 'buy', 4, 0, 2], ['market', 'buy', 4, 0, 2 ** 31]
  ];
  for (const args of invalid) assert.equal(book.submit(...args), 'invalid');
  assert.equal(book.submit('limit', 'buy', 3, 50, 1), 'duplicate');
  assert.equal(book.submit('cancel', null, 99), 'unknown');
  assert.deepEqual(book.fills(), []);
  assert.deepEqual(book.slots(), snapshot);
  assert.equal(book.submit('cancel', null, 3), 'canceled');
  assert.equal(book.submit('cancel', null, 3), 'unknown');
  assert.equal(book.submit('limit', 'buy', 3, 50, 2), 'rested');
});

test('the hot path keeps pool nodes and fill records; inspector snapshots are detached', () => {
  const book = new OrderBook(2);
  const pool = book.pool.slice();
  const reports = book.lastFills.records.slice();
  for (let id = 1; id <= 20; id += 2) {
    book.submit('limit', 'sell', id, 7, 1);
    book.submit('market', 'buy', id + 1, 0, 1);
  }
  assert.strictEqual(book.pool[0], pool[0]);
  assert.strictEqual(book.pool[1], pool[1]);
  assert.strictEqual(book.lastFills.records[0], reports[0]);
  assert.strictEqual(book.lastFills.records[1], reports[1]);
  book.fills()[0].qty = 88;
  book.slots()[0].active = true;
  assert.equal(book.fills()[0].qty, 1);
  assert.equal(book.slots()[0].active, false);
});

test('a full outbound ring holds the input and book intact, then resumes exactly once', () => {
  const book = new OrderBook(4);
  const pipe = new MatchingPipeline(book, 2, 2);
  assert.equal(pipe.step(), 'idle');
  assert.equal(pipe.receive(), null);
  assert.equal(pipe.enqueue('limit', 'sell', 11, 55, 4), true);
  assert.equal(pipe.enqueue('limit', 'sell', 12, 55, 5), true);
  assert.equal(pipe.enqueue('market', 'buy', 13, 0, 6), false);
  assert.equal(pipe.ingressSize, 2);
  assert.equal(pipe.step(), 'matched');
  assert.equal(pipe.step(), 'matched');
  assert.equal(pipe.outboundSize, 2);
  assert.equal(pipe.enqueue('market', 'buy', 13, 0, 6), true);
  const before = book.slots();
  assert.equal(pipe.step(), 'blocked');
  assert.equal(pipe.step(), 'blocked');
  assert.equal(pipe.ingressSize, 1);
  assert.deepEqual(book.slots(), before);
  assert.deepEqual(pipe.receive(), { id: 11, status: 'rested', fills: [] });
  assert.equal(pipe.step(), 'matched');
  assert.equal(pipe.ingressSize, 0);
  assert.deepEqual(pipe.receive(), { id: 12, status: 'rested', fills: [] });
  assert.deepEqual(pipe.receive(), { id: 13, status: 'filled', fills: [
    { makerId: 11, takerId: 13, price: 55, qty: 4 },
    { makerId: 12, takerId: 13, price: 55, qty: 2 }
  ] });
  assert.deepEqual(book.depth().asks, [{ price: 55, qty: 3 }]);
  assert.equal(pipe.receive(), null);
});

test('identical ingress replay produces identical fill reports and book state', () => {
  function replay() {
    const book = new OrderBook(3);
    const pipe = new MatchingPipeline(book, 4, 4);
    const events = [];
    for (const cmd of [
      ['limit', 'sell', 1, 100, 1], ['limit', 'sell', 2, 101, 3],
      ['market', 'buy', 3, 0, 3], ['cancel', null, 2], ['cancel', null, 2]
    ]) {
      pipe.enqueue(...cmd);
      pipe.step();
      events.push(pipe.receive());
    }
    return { events, slots: book.slots(), depth: book.depth() };
  }
  const first = replay();
  assert.deepEqual(replay(), first);
  assert.deepEqual(first.events.map(e => e.status), ['rested', 'rested', 'filled', 'canceled', 'unknown']);
  assert.deepEqual(first.events[2].fills.map(f => [f.price, f.qty]), [[100, 1], [101, 2]]);
  assert.deepEqual(first.depth, { bids: [], asks: [] });
});
