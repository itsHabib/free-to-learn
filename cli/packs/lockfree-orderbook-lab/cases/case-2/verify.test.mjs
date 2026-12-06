import test from "node:test";
import assert from "node:assert/strict";
import { createArenaBook, handleSlot, handleGeneration, MAX_ORDER_VALUE } from "./solution.mjs";

const limit = (id, side, price, qty) => ({ id, side, price, qty });

// Deterministic PRNG so the churn test replays the same 3,000 commands every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Plain-array model of the same book: sorted by price, then arrival.
function modelSubmit(model, o, capacity) {
  const opposite = o.side === "buy" ? model.sell : model.buy;
  const fills = [];
  let remaining = o.qty;
  while (remaining > 0 && opposite.length > 0) {
    const maker = opposite[0];
    if (o.side === "buy" ? maker.price > o.price : maker.price < o.price) break;
    const traded = Math.min(remaining, maker.qty);
    fills.push({ taker: o.id, maker: maker.id, price: maker.price, qty: traded });
    maker.qty -= traded;
    remaining -= traded;
    if (maker.qty === 0) opposite.shift();
  }
  if (remaining > 0 && model.buy.length + model.sell.length < capacity) {
    const own = model[o.side];
    let at = own.findIndex((r) => (o.side === "buy" ? o.price > r.price : o.price < r.price));
    if (at === -1) at = own.length;
    own.splice(at, 0, { id: o.id, price: o.price, qty: remaining });
  }
  return fills;
}

function modelDepth(queue) {
  const levels = [];
  for (const o of queue) {
    const last = levels[levels.length - 1];
    if (last && last.price === o.price) {
      last.qty += o.qty;
      last.ids.push(o.id);
    } else levels.push({ price: o.price, qty: o.qty, ids: [o.id] });
  }
  return levels;
}

test("[INV-1] price-time priority: best price first, oldest first within a price, every fill at the maker's price", () => {
  const book = createArenaBook(16);
  book.submit(limit("s1", "sell", 102, 5));
  book.submit(limit("s2", "sell", 101, 4));
  book.submit(limit("s3", "sell", 101, 6));
  book.submit(limit("b1", "buy", 99, 7));
  const taker = book.submit(limit("t1", "buy", 103, 12));
  assert.deepEqual(taker.fills, [
    { taker: "t1", maker: "s2", price: 101, qty: 4 },
    { taker: "t1", maker: "s3", price: 101, qty: 6 },
    { taker: "t1", maker: "s1", price: 102, qty: 2 },
  ]);
  assert.equal(taker.rested, 0);
  assert.deepEqual(book.depth("sell"), [{ price: 102, qty: 3, ids: ["s1"] }]);
  const rester = book.submit(limit("t2", "sell", 100, 3));
  assert.deepEqual(rester.fills, []);
  assert.deepEqual(book.get(rester.handle), { id: "t2", side: "sell", price: 100, qty: 3 });
  assert.deepEqual(book.depth("buy"), [{ price: 99, qty: 7, ids: ["b1"] }]);
});

test("[INV-2] cancel unlinks one order in place, a second cancel is refused, and a cancelled handle stays dead after slot reuse", () => {
  const book = createArenaBook(4);
  const a = book.submit(limit("a", "buy", 50, 1)).handle;
  const b = book.submit(limit("b", "buy", 50, 2)).handle;
  const c = book.submit(limit("c", "buy", 50, 3)).handle;
  assert.equal(book.cancel(b), true);
  assert.deepEqual(book.queue("buy", 50), ["a", "c"]);
  assert.equal(book.cancel(b), false);
  assert.equal(book.get(b), null);
  const d = book.submit(limit("d", "buy", 50, 4)).handle;
  assert.equal(handleSlot(d), handleSlot(b), "the freed slot is recycled");
  assert.equal(book.cancel(b), false, "duplicate cancel must not reach the new tenant");
  assert.deepEqual(book.queue("buy", 50), ["a", "c", "d"]);
  assert.equal(book.cancel(a), true);
  assert.equal(book.cancel(c), true);
  assert.equal(book.cancel(987654321), false);
  assert.deepEqual(book.depth("buy"), [{ price: 50, qty: 4, ids: ["d"] }]);
});

test("[INV-3] a late cancel for an order that traded out in full cannot remove the order now resting in its slot", () => {
  const book = createArenaBook(1);
  const filled = book.submit(limit("maker", "sell", 100, 5)).handle;
  const hit = book.submit(limit("taker", "buy", 100, 5));
  assert.deepEqual(hit.fills, [{ taker: "taker", maker: "maker", price: 100, qty: 5 }]);
  assert.equal(book.get(filled), null);
  const stranger = book.submit(limit("stranger", "buy", 98, 7)).handle;
  assert.equal(handleSlot(stranger), handleSlot(filled), "the filled order's slot was recycled");
  assert.notEqual(handleGeneration(stranger), handleGeneration(filled), "the new tenancy must be distinguishable from the old one");
  assert.equal(book.cancel(filled), false, "a cancel retry for the filled order must be refused");
  assert.deepEqual(book.get(stranger), { id: "stranger", side: "buy", price: 98, qty: 7 });
  assert.deepEqual(book.depth("buy"), [{ price: 98, qty: 7, ids: ["stranger"] }]);
});

test("[INV-4] 3,000 seeded commands with replayed stale cancels: no retired handle ever resolves and depth matches a plain-array model", () => {
  const capacity = 48;
  const rand = mulberry32(0x0b00c5);
  const book = createArenaBook(capacity);
  const model = { buy: [], sell: [] };
  const liveHandles = new Map();
  const retired = [];
  let nextId = 1;
  let staleAttempts = 0;
  for (let step = 0; step < 3000; step++) {
    const roll = rand();
    if (roll < 0.55) {
      const o = limit(`o${nextId++}`, rand() < 0.5 ? "buy" : "sell", 95 + Math.floor(rand() * 11), 1 + Math.floor(rand() * 9));
      const expected = modelSubmit(model, o, capacity);
      const result = book.submit(o);
      assert.deepEqual(result.fills, expected, `fills diverged at step ${step}`);
      if (result.handle !== -1) liveHandles.set(o.id, result.handle);
    } else if (roll < 0.75 && liveHandles.size > 0) {
      const ids = [...liveHandles.keys()];
      const id = ids[Math.floor(rand() * ids.length)];
      for (const queue of [model.buy, model.sell]) {
        const at = queue.findIndex((r) => r.id === id);
        if (at !== -1) queue.splice(at, 1);
      }
      assert.equal(book.cancel(liveHandles.get(id)), true, `live cancel refused at step ${step}`);
    } else if (retired.length > 0) {
      staleAttempts += 1;
      const stale = retired[Math.floor(rand() * retired.length)];
      assert.equal(book.cancel(stale), false, `stale handle ${stale} cancelled a live order at step ${step}`);
      assert.equal(book.get(stale), null);
    }
    const resting = new Set([...model.buy, ...model.sell].map((r) => r.id));
    for (const [id, handle] of liveHandles) {
      if (resting.has(id)) continue;
      liveHandles.delete(id);
      retired.push(handle);
    }
    assert.deepEqual(book.depth("buy"), modelDepth(model.buy), `bid depth diverged at step ${step}`);
    assert.deepEqual(book.depth("sell"), modelDepth(model.sell), `ask depth diverged at step ${step}`);
    assert.equal(book.freeCount, capacity - resting.size);
  }
  assert.ok(staleAttempts > 300 && retired.length > 500, "the churn must actually exercise slot reuse");
});

test("[INV-5] the arena is bounded: a full pool expires the remainder, and freed slots are reused without growth", () => {
  const book = createArenaBook(2);
  const h1 = book.submit(limit("x", "buy", 10, 1)).handle;
  book.submit(limit("y", "buy", 11, 1));
  assert.equal(book.freeCount, 0);
  const overflow = book.submit(limit("z", "buy", 12, 4));
  assert.deepEqual(overflow, { fills: [], handle: -1, rested: 0, expired: 4 });
  assert.equal(book.cancel(h1), true);
  assert.equal(book.freeCount, 1);
  const again = book.submit(limit("w", "buy", 12, 4));
  assert.equal(again.rested, 4);
  assert.equal(handleSlot(again.handle), handleSlot(h1));
  assert.throws(() => createArenaBook(0), /capacity/);
  assert.throws(() => book.submit(limit("q", "hold", 10, 1)), /side/);
});

const snapshot = (book) => ({ buy: book.depth("buy"), sell: book.depth("sell"), free: book.freeCount });

test("[INV-6] price and quantity are exact from 1 to 2,147,483,647; a value outside that range is refused with RangeError before any matching and changes nothing", () => {
  const MAX = 2147483647;
  assert.equal(MAX_ORDER_VALUE, MAX);
  const book = createArenaBook(4);
  const big = book.submit(limit("big", "sell", MAX, MAX));
  assert.deepEqual(book.get(big.handle), { id: "big", side: "sell", price: MAX, qty: MAX });
  const twin = book.submit(limit("twin", "sell", MAX, MAX));
  assert.deepEqual(book.depth("sell"), [{ price: MAX, qty: 4294967294, ids: ["big", "twin"] }], "a level total above 32 bits stays exact");
  const hit = book.submit(limit("hit", "buy", MAX, MAX - 1));
  assert.deepEqual(hit.fills, [{ taker: "hit", maker: "big", price: MAX, qty: MAX - 1 }]);
  assert.deepEqual(book.get(big.handle), { id: "big", side: "sell", price: MAX, qty: 1 });
  const sweep = book.submit(limit("sweep", "buy", MAX, MAX));
  assert.deepEqual(sweep.fills, [
    { taker: "sweep", maker: "big", price: MAX, qty: 1 },
    { taker: "sweep", maker: "twin", price: MAX, qty: MAX - 1 },
  ]);
  assert.equal(sweep.rested, 0);
  assert.deepEqual(book.get(twin.handle), { id: "twin", side: "sell", price: MAX, qty: 1 });
  const one = book.submit(limit("one", "buy", 1, 1));
  assert.deepEqual(book.get(one.handle), { id: "one", side: "buy", price: 1, qty: 1 });
  const before = snapshot(book);
  // 2^31 would read back negative and 2^32 + 5 would read back as 5 in a signed 32-bit column.
  for (const bad of [MAX + 1, 2 ** 32, 2 ** 32 + 5, 2 ** 53, 0, -1, 1.5, NaN, Infinity, "7"]) {
    assert.throws(() => book.submit(limit("bad", "buy", MAX, bad)), RangeError, `qty ${bad} must be refused before it trades with twin`);
    assert.throws(() => book.submit(limit("bad", "sell", 1, bad)), RangeError, `qty ${bad} must be refused before it trades with one`);
    assert.throws(() => book.submit(limit("bad", "buy", bad, 1)), RangeError, `price ${bad} must be refused`);
    assert.throws(() => book.submit(limit("bad", "sell", bad, 1)), RangeError, `price ${bad} must be refused`);
    assert.deepEqual(snapshot(book), before, `a refused order with value ${bad} changed the book`);
  }
  assert.deepEqual(book.get(twin.handle), { id: "twin", side: "sell", price: MAX, qty: 1 });
});

test("[INV-7] a slot is parked once its generation counter reaches the limit: it is never handed out again and every handle it issued stays dead", () => {
  const generationLimit = 3;
  const book = createArenaBook(1, { generationLimit });
  const issued = [];
  for (let tenancy = 0; tenancy < generationLimit; tenancy++) {
    assert.equal(book.freeCount, 1, `the slot must still be usable for tenancy ${tenancy}`);
    const handle = book.submit(limit(`o${tenancy}`, "buy", 10 + tenancy, 1)).handle;
    assert.notEqual(handle, -1);
    assert.ok(handleGeneration(handle) < generationLimit, "a handle must not carry a generation at or past the limit");
    assert.ok(!issued.includes(handle), "a handle value was issued twice");
    issued.push(handle);
    assert.equal(book.cancel(handle), true);
  }
  assert.equal(book.freeCount, 0, "the spent slot must not return to the free stack");
  assert.deepEqual(book.submit(limit("late", "buy", 10, 5)), { fills: [], handle: -1, rested: 0, expired: 5 });
  for (const handle of issued) {
    assert.equal(book.cancel(handle), false);
    assert.equal(book.get(handle), null);
  }
  assert.deepEqual(book.depth("buy"), []);
  assert.throws(() => createArenaBook(2, { generationLimit: 0 }), RangeError);
  assert.throws(() => createArenaBook(2, { generationLimit: 2 ** 32 }), RangeError, "a limit the 32-bit counter cannot reach would let it wrap");
});

test("[INV-8] churn to exhaustion with a small generation limit: cancels and full fills together never reissue a handle or let a dead one resolve", () => {
  const capacity = 4;
  const generationLimit = 5;
  const rand = mulberry32(0x5107);
  const book = createArenaBook(capacity, { generationLimit });
  const resting = []; // ascending price, so resting[0] is the best ask
  const dead = [];
  const issued = new Set();
  let serial = 0;
  let tenancies = 0;
  for (let step = 0; step < 1000; step++) {
    if (book.freeCount > 0 && (resting.length === 0 || rand() < 0.6)) {
      const o = limit(`s${serial}`, "sell", 1000 + serial, 1 + Math.floor(rand() * 9));
      serial += 1;
      const result = book.submit(o);
      assert.deepEqual(result.fills, []);
      assert.equal(result.rested, o.qty);
      assert.ok(!issued.has(result.handle), `handle ${result.handle} was issued twice (step ${step})`);
      assert.ok(handleGeneration(result.handle) < generationLimit, "generation at or past the limit was issued");
      issued.add(result.handle);
      resting.push({ ...o, handle: result.handle });
      tenancies += 1;
    } else if (resting.length > 0 && rand() < 0.5) {
      const [gone] = resting.splice(Math.floor(rand() * resting.length), 1);
      assert.equal(book.cancel(gone.handle), true);
      dead.push(gone.handle);
    } else if (resting.length > 0) {
      const gone = resting.shift();
      const taker = `t${serial++}`;
      const hit = book.submit(limit(taker, "buy", gone.price, gone.qty));
      assert.deepEqual(hit.fills, [{ taker, maker: gone.id, price: gone.price, qty: gone.qty }]);
      assert.equal(hit.handle, -1);
      dead.push(gone.handle);
    } else break; // nothing resting and nothing free: every slot is spent
    for (const handle of dead) {
      assert.equal(book.get(handle), null, `dead handle ${handle} resolved at step ${step}`);
      assert.equal(book.cancel(handle), false, `dead handle ${handle} cancelled a live order at step ${step}`);
    }
    for (const o of resting) assert.deepEqual(book.get(o.handle), { id: o.id, side: "sell", price: o.price, qty: o.qty });
  }
  assert.equal(tenancies, capacity * generationLimit, "each slot serves exactly generationLimit tenancies");
  assert.equal(book.freeCount, 0);
  assert.deepEqual(snapshot(book), { buy: [], sell: [], free: 0 });
  assert.deepEqual(book.submit(limit("late", "sell", 5, 3)), { fills: [], handle: -1, rested: 0, expired: 3 });
});
