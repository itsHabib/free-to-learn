// Rung 1: price-time priority, order types, partial fills and maker price.
// Each check runs on the reference (must pass) and the trap (key check must fail).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as reference from '../src/reference/rung-01-price-time-book.mjs';
import * as trap from '../src/traps/rung-01-price-time-book.mjs';

const sell = (id, price, qty, type = 'limit') => ({ id, side: 'sell', type, price, qty });
const buy = (id, price, qty, type = 'limit') => ({ id, side: 'buy', type, price, qty });

function checkPricePriority(impl) {
  const book = impl.createBook();
  book.submit(sell('a101', 101, 1));
  book.submit(sell('a100', 100, 1));
  const { fills } = book.submit(buy('t', 101, 1));
  assert.deepEqual(fills, [{ taker: 't', maker: 'a100', price: 100, qty: 1 }]);
}

function checkTimePriority(impl) {
  const book = impl.createBook();
  book.submit(sell('first', 100, 2));
  book.submit(sell('second', 100, 2));
  const { fills } = book.submit(buy('t', 100, 3));
  assert.deepEqual(fills.map((f) => [f.maker, f.qty]), [['first', 2], ['second', 1]]);
  assert.deepEqual(book.depth('sell'), [{ price: 100, qty: 1, ids: ['second'] }]);
}

function checkMakerPriceImprovement(impl) {
  const book = impl.createBook();
  book.submit(sell('ask', 100, 5));
  const up = book.submit(buy('bigbid', 105, 2));
  assert.deepEqual(up.fills, [{ taker: 'bigbid', maker: 'ask', price: 100, qty: 2 }], 'buyer pays the resting ask');
  book.submit(buy('bid', 90, 5));
  book.submit(sell('rest', 200, 1));
  const down = book.submit({ id: 'lowask', side: 'sell', type: 'ioc', price: 80, qty: 1 });
  assert.deepEqual(down.fills, [{ taker: 'lowask', maker: 'bid', price: 90, qty: 1 }], 'seller receives the resting bid');
}

function checkPartialFillRests(impl) {
  const book = impl.createBook();
  book.submit(sell('ask', 100, 5));
  const first = book.submit(buy('b1', 100, 3));
  assert.equal(first.remaining, 0);
  const second = book.submit(buy('b2', 100, 4));
  assert.deepEqual(second.fills.map((f) => f.qty), [2]);
  assert.equal(second.rested, 2);
  assert.deepEqual(book.depth('buy'), [{ price: 100, qty: 2, ids: ['b2'] }]);
  assert.deepEqual(book.depth('sell'), []);
}

function checkMarketNeverRests(impl) {
  const book = impl.createBook();
  book.submit(sell('a', 100, 2));
  book.submit(sell('b', 103, 1));
  const result = book.submit({ id: 'm', side: 'buy', type: 'market', qty: 5 });
  assert.deepEqual(result.fills.map((f) => [f.maker, f.price, f.qty]), [['a', 100, 2], ['b', 103, 1]]);
  assert.equal(result.expired, 2);
  assert.deepEqual(book.depth('buy'), []);
  const empty = impl.createBook().submit({ id: 'm2', side: 'sell', type: 'market', qty: 3 });
  assert.deepEqual([empty.fills.length, empty.expired], [0, 3]);
}

function checkIocRespectsLimit(impl) {
  const book = impl.createBook();
  book.submit(sell('a', 100, 1));
  book.submit(sell('b', 102, 5));
  const result = book.submit({ id: 'i', side: 'buy', type: 'ioc', price: 101, qty: 4 });
  assert.deepEqual(result.fills.map((f) => [f.maker, f.qty]), [['a', 1]]);
  assert.deepEqual([result.rested, result.expired], [0, 3]);
  assert.deepEqual(book.depth('buy'), []);
  assert.deepEqual(book.depth('sell'), [{ price: 102, qty: 5, ids: ['b'] }]);
}

function checkCancelAndValidation(impl) {
  const book = impl.createBook();
  book.submit(buy('x', 99, 1));
  assert.equal(book.cancel('x'), true);
  assert.equal(book.cancel('x'), false);
  assert.throws(() => book.submit(buy('bad', 99, 0)));
  assert.throws(() => book.submit(buy('bad', 99.5, 1)));
}

const checks = {
  'best price trades first': checkPricePriority,
  'equal price: earliest arrival trades first': checkTimePriority,
  'trades execute at the resting maker price': checkMakerPriceImprovement,
  'partial fills update the maker and rest the limit remainder': checkPartialFillRests,
  'market orders fill what they can and expire the rest': checkMarketNeverRests,
  'IOC fills within its limit and never rests': checkIocRespectsLimit,
  'cancel and input validation': checkCancelAndValidation,
};

for (const [name, check] of Object.entries(checks)) {
  test(`reference: ${name}`, () => check(reference));
}

test('trap: executing at the incoming limit price is caught', () => {
  assert.throws(() => checkMakerPriceImprovement(trap), assert.AssertionError);
});
