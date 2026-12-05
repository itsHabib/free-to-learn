import assert from 'node:assert/strict'
import { Bottleneck } from '../src/reference/rung-01.mjs'
import { verifyRung } from './contracts.mjs'

await verifyRung('04', 'spread the full window', ({ Pacer }) => {
  const pacer = new Pacer()
  // 20 packets per 10 ms round trip, one packet every half millisecond.
  const window = { now: 0, untilMs: 10, cwnd: 20, inflight: 0, packetsPerMs: 2 }
  const times = pacer.release(window)
  const drops = schedule => {
    const wire = new Bottleneck({ packetMs: 0.5, slots: 2 })
    return schedule.filter(t => wire.arrive(t).dropped).length
  }
  assert.equal(times.length, 20)
  assert.equal(drops(Array(20).fill(0)), 18)
  assert.equal(drops(times), 0, 'spread the full window across the round trip')
  assert.equal(times.at(-1), 9.5)
  assert.deepEqual(pacer.release({ ...window, now: 9.75, untilMs: 11, inflight: 19 }), [10])
  assert.deepEqual(pacer.release({ ...window, now: 10, untilMs: 12, inflight: 20 }), [])
  assert.deepEqual(pacer.release({ ...window, now: 50, untilMs: 51 }), [50, 50.5], 'idle time stores no burst credit')
})
