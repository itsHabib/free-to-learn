// Consumer thread for the rung 3 worker test. Pops `count` records from the
// shared ring and reports the first record that breaks the expected pattern.
import { parentPort, workerData } from 'node:worker_threads';

const { modulePath, capacity, buffer, count } = workerData;
const { SpscRing } = await import(modulePath);
const ring = new SpscRing(capacity, { buffer });
let received = 0;
let bad = null;
while (received < count) {
  const record = ring.tryPop();
  if (!record) continue;
  const ok = record.id === received && record.side === received % 2 && record.price === 1000 + received && record.qty === received * 3 + 1;
  if (!ok && !bad) bad = { at: received, record };
  received += 1;
}
parentPort.postMessage({ received, bad });
