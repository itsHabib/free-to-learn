import test from "node:test";
import assert from "node:assert/strict";
import { PagePool } from "./solution.mjs";

const prompt = [11, 12, 13, 14, 15, 16];

function start(pool, id, tokens) {
  pool.open(id);
  for (const token of tokens) pool.append(id, token);
}

test("[INV-1] A six-token sequence spans two four-slot pages and releases both", () => {
  const pool = new PagePool(4, 4);
  start(pool, "message", prompt);
  assert.deepEqual(pool.read("message"), prompt);
  assert.equal(new Set(pool.pageIds("message")).size, 2);
  assert.equal(pool.available, 2);
  pool.close("message");
  assert.equal(pool.available, 4);
});

test("[INV-2] Forked replies retain their own seventh token under interleaved appends", () => {
  const pool = new PagePool(5, 4);
  start(pool, "first", prompt);
  pool.fork("first", "second");
  pool.fork("first", "third");
  pool.append("first", 71);
  pool.append("second", 82);
  pool.append("third", 93);
  assert.deepEqual(pool.read("first"), [...prompt, 71]);
  assert.deepEqual(pool.read("second"), [...prompt, 82]);
  assert.deepEqual(pool.read("third"), [...prompt, 93]);
  pool.append("second", 83);
  pool.append("first", 72);
  assert.deepEqual(pool.read("second"), [...prompt, 82, 83]);
  assert.deepEqual(pool.read("first"), [...prompt, 71, 72]);
  assert.deepEqual(pool.read("third"), [...prompt, 93]);
});

test("[INV-3] Forks share full pages and spend exactly one page to isolate a shared tail", () => {
  const pool = new PagePool(3, 4);
  start(pool, "first", prompt);
  pool.fork("first", "second");
  const original = pool.pageIds("first");
  assert.deepEqual(pool.pageIds("second"), original);
  assert.equal(pool.available, 1);
  pool.append("second", 82);
  const [prefix, tail] = pool.pageIds("second");
  assert.equal(prefix, original[0]);
  assert.notEqual(tail, original[1]);
  assert.equal(pool.available, 0);
  pool.append("first", 71);
  assert.deepEqual(pool.pageIds("first"), original);
  pool.close("second");
  assert.equal(pool.available, 1);
  assert.deepEqual(pool.read("first"), [...prompt, 71]);
  pool.close("first");
  assert.equal(pool.available, 3);
});

test("[INV-4] A failed shared-tail append leaves both replies intact and can be retried", () => {
  const pool = new PagePool(3, 4);
  start(pool, "first", prompt);
  pool.fork("first", "second");
  start(pool, "temporary", [99]);
  assert.equal(pool.available, 0);
  const pages = pool.pageIds("second");
  assert.throws(() => pool.append("second", 82), /no free KV pages/);
  for (const id of ["first", "second"]) {
    assert.deepEqual(pool.pageIds(id), pages);
    assert.deepEqual(pool.read(id), prompt);
  }
  pool.close("temporary");
  pool.append("second", 82);
  assert.deepEqual(pool.read("first"), prompt);
  assert.deepEqual(pool.read("second"), [...prompt, 82]);
  assert.equal(pool.available, 0);
  pool.close("first");
  pool.close("second");
  assert.equal(pool.available, 3);
});

test("[INV-5] Forking at a full page preserves the prefix and allocates one new page per writer", () => {
  const pool = new PagePool(3, 4);
  const full = prompt.slice(0, 4);
  start(pool, "parent", full);
  pool.fork("parent", "child");
  const [prefix] = pool.pageIds("parent");
  assert.deepEqual(pool.pageIds("child"), [prefix]);
  assert.equal(pool.available, 2);
  pool.append("child", 50);
  pool.append("parent", 60);
  const parentPages = pool.pageIds("parent");
  const childPages = pool.pageIds("child");
  assert.deepEqual(parentPages.slice(0, -1), [prefix]);
  assert.deepEqual(childPages.slice(0, -1), [prefix]);
  assert.equal(new Set([prefix, parentPages[1], childPages[1]]).size, 3);
  assert.deepEqual(pool.read("parent"), [...full, 60]);
  assert.deepEqual(pool.read("child"), [...full, 50]);
  assert.equal(pool.available, 0);
  pool.close("child");
  assert.equal(pool.available, 1);
  pool.close("parent");
  assert.equal(pool.available, 3);
});
