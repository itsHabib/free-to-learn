// Rung 2: arena slots, one-step cancel and the modify priority rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as reference from '../src/reference/rung-02-arena-book.mjs';
import * as trap from '../src/traps/rung-02-arena-book.mjs';

function seed(impl) {
  const book = impl.createArenaBook(8);
  for (const id of ['A', 'B', 'C']) book.add({ id, side: 'buy', price: 100, qty: 10 });
  return book;
}

function checkCancelAnywhere(impl) {
  const book = seed(impl);
  assert.equal(book.cancel('B'), true);
  assert.deepEqual(book.queue('buy', 100), ['A', 'C']);
  assert.equal(book.cancel('A'), true);
  assert.equal(book.cancel('C'), true);
  assert.deepEqual(book.queue('buy', 100), []);
  assert.equal(book.cancel('C'), false);
  assert.equal(book.freeCount, 8);
}

function checkSlotsAreReused(impl) {
  const book = impl.createArenaBook(2);
  book.add({ id: 1, side: 'sell', price: 5, qty: 1 });
  book.add({ id: 2, side: 'sell', price: 5, qty: 1 });
  assert.throws(() => book.add({ id: 3, side: 'sell', price: 5, qty: 1 }), /full/);
  book.cancel(1);
  book.add({ id: 3, side: 'sell', price: 5, qty: 1 });
  assert.deepEqual(book.queue('sell', 5), [2, 3]);
}

function checkCancelDoesNotWalk(impl) {
  const size = 20000;
  const book = impl.createArenaBook(size);
  for (let id = 0; id < size; id++) book.add({ id, side: 'sell', price: 7, qty: 1 });
  let touched = 0;
  const next = book.next;
  book.next = new Proxy(next, {
    get(target, key) {
      if (typeof key === 'string' && /^\d+$/.test(key)) touched += 1;
      const value = Reflect.get(target, key);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  book.cancel(size - 2);
  book.next = next;
  assert.ok(touched <= 4, `cancel read ${touched} links; it should not scan the queue`);
}

function checkReduceKeepsPlace(impl) {
  const book = seed(impl);
  book.modify('A', { qty: 4 });
  assert.deepEqual(book.queue('buy', 100), ['A', 'B', 'C']);
  assert.equal(book.quantity('A'), 4);
}

function checkIncreaseGoesToTail(impl) {
  const book = seed(impl);
  book.modify('A', { qty: 25 });
  assert.deepEqual(book.queue('buy', 100), ['B', 'C', 'A']);
  assert.equal(book.quantity('A'), 25);
}

function checkPriceChangeGoesToTail(impl) {
  const book = seed(impl);
  book.add({ id: 'D', side: 'buy', price: 101, qty: 10 });
  book.modify('A', { price: 101 });
  assert.deepEqual(book.queue('buy', 100), ['B', 'C']);
  assert.deepEqual(book.queue('buy', 101), ['D', 'A']);
}

function checkModifyToZeroCancels(impl) {
  const book = seed(impl);
  assert.equal(book.modify('B', { qty: 0 }), true);
  assert.deepEqual(book.queue('buy', 100), ['A', 'C']);
  assert.equal(book.modify('missing', { qty: 1 }), false);
}

const checks = {
  'cancel unlinks any position and frees the slot': checkCancelAnywhere,
  'freed slots are reused and the arena never grows': checkSlotsAreReused,
  'cancel reads neighbour links, not the whole queue': checkCancelDoesNotWalk,
  'reducing size keeps queue priority': checkReduceKeepsPlace,
  'increasing size moves the order to the back': checkIncreaseGoesToTail,
  'changing price moves the order to the back of the new level': checkPriceChangeGoesToTail,
  'modify to zero cancels; unknown ids are refused': checkModifyToZeroCancels,
};

for (const [name, check] of Object.entries(checks)) {
  test(`reference: ${name}`, () => check(reference));
}

test('trap: keeping priority on a size increase is caught', () => {
  assert.throws(() => checkIncreaseGoesToTail(trap), assert.AssertionError);
});

test('trap: jumping the queue on a price change is caught', () => {
  assert.throws(() => checkPriceChangeGoesToTail(trap), assert.AssertionError);
});
