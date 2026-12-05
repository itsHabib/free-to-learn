import assert from 'node:assert/strict'
import { verifyRung } from './contracts.mjs'

await verifyRung('02', 'compressed ACKs', ({ DeliveryEstimator }) => {
  const filter = new DeliveryEstimator(3)
  const sample = (round, packets, sendMs, ackMs, appLimited = false) =>
    filter.observe({ round, packets, sendMs, ackMs, appLimited })
  assert.deepEqual(sample(0, 20, 20, 20), { rate: 1, best: 1 })
  assert.deepEqual(sample(1, 10, 100, 1, true), { rate: 0.1, best: 1 },
    'compressed ACKs cannot hide a long send interval')
  assert.deepEqual(sample(5, 5, 5, 100, true), { rate: 0.05, best: 1 }, 'chatty intervals do not evict a proven peak')
  assert.deepEqual(sample(6, 10, 20, 20), { rate: 0.5, best: 0.5 }, 'loaded observation ages out the old link')
  assert.equal(sample(7, 20, 20, 20, true).best, 1, 'even a short transfer can prove a new high')
  assert.equal(sample(7, 3, 10, 10).best, 1, 'multiple ACKs in one round keep its peak')
  assert.equal(sample(8, 0, 0, 0).rate, 0)
})
