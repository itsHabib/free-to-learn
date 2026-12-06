import test from "node:test";
import assert from "node:assert/strict";
import { IncrementalHeap } from "./solution.mjs";

// Two roots hold an inbox and a delivery queue. Pause just after the
// collector scans the queue, while the inbox still holds the message.
function pauseDelivery() {
  const heap = new IncrementalHeap();
  const inbox = heap.allocate();
  const queue = heap.allocate(2);
  const message = heap.allocate();
  const body = heap.allocate();
  const trash = heap.allocate();
  heap.storeField(message, "body", body);
  heap.storeField(inbox, "pending", message);
  heap.start([inbox, queue]);
  assert.equal(heap.scanOne(), queue);
  return { heap, inbox, queue, message, body, trash };
}

test("[INV-1] A field-to-field handoff keeps the message and its body", () => {
  const { heap, inbox, queue, message, body, trash } = pauseDelivery();
  heap.storeField(queue, "ready", message);
  heap.storeField(inbox, "pending", null);
  assert.deepEqual(heap.finish(), [trash]);
  assert.ok(heap.alive(message));
  assert.ok(heap.alive(body));
});

test("[INV-2] A message published only to the second queue slot survives with its body", () => {
  const { heap, inbox, queue, message, body, trash } = pauseDelivery();
  heap.storeElement(queue, 1, message);
  heap.storeField(inbox, "pending", null);
  assert.deepEqual(heap.finish(), [trash]);
  assert.ok(heap.alive(message));
  assert.ok(heap.alive(body));
});

test("[INV-3] Sweep preserves every object reachable through a moved queue entry", () => {
  const { heap, inbox, queue, message, body, trash } = pauseDelivery();
  heap.storeElement(queue, 0, message);
  heap.storeField(inbox, "pending", null);
  assert.deepEqual(heap.finish(), [trash]);
  assert.ok(heap.alive(message));
  assert.ok(heap.alive(body));
});

test("[INV-4] Two aliases schedule one scan and dropping both allows reclamation", () => {
  const { heap, inbox, queue, message, body } = pauseDelivery();
  heap.storeElement(queue, 0, message);
  heap.storeElement(queue, 1, message);
  heap.storeField(inbox, "pending", null);
  const scanned = [];
  for (let id = heap.scanOne(); id !== null; id = heap.scanOne()) {
    scanned.push(id);
  }
  assert.equal(scanned.filter(id => id === message).length, 1);
  heap.finish();
  heap.storeElement(queue, 0, null);
  heap.storeElement(queue, 1, null);
  heap.start([inbox, queue]);
  assert.deepEqual(heap.finish(), [message, body]);
});

test("[INV-5] Dropping a queue entry between cycles lets the next sweep reclaim it", () => {
  const heap = new IncrementalHeap();
  const queue = heap.allocate(2);
  heap.start([queue]);
  heap.finish();
  const expired = heap.allocate();
  heap.storeElement(queue, 1, expired);
  heap.storeElement(queue, 1, null);
  heap.start([queue]);
  assert.deepEqual(heap.finish(), [expired]);
  assert.ok(heap.alive(queue));
  assert.equal(heap.alive(expired), false);
});
