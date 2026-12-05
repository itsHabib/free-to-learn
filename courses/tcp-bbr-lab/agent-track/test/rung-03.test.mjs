import assert from 'node:assert/strict'
import { verifyRung } from './contracts.mjs'

await verifyRung('03', 'empty queue after each cycle', ({ Model }) => {
  const model = new Model()
  const states = [model.state]
  let now = 0
  function ack(inflight, rttMs = 80, rate = 1) {
    now += 80
    model.step({ now, rttMs, rate, inflight })
    states.push(model.state)
  }
  for (let i = 0; i < 5; i++) ack(120)
  assert.equal(model.state, 'Drain')
  ack(79)
  assert.deepEqual([...new Set(states)], ['Startup', 'Drain', 'ProbeBW'])
  const gains = []
  let waiting = 0
  // 80 packets drain in each fixed 80 ms observation round.
  for (let cycle = 0; cycle < 3; cycle++) {
    for (let i = 0; i < 8; i++) {
      gains.push(model.gain)
      waiting = Math.max(0, waiting + 80 * model.gain - 80)
      ack(80 + waiting, 80 + waiting)
    }
    assert.equal(waiting, 0, 'empty queue after each cycle')
  }
  assert.deepEqual(gains.slice(0, 8), [1.25, 0.75, 1, 1, 1, 1, 1, 1])
  for (let i = 0; i < 11; i++) ack(50, 110, 0.5)
  assert.equal(model.bandwidth, 0.5)
  while (now < 10500 && model.state !== 'ProbeRTT') ack(80, 110)
  assert.equal(model.state, 'ProbeRTT')
  assert.equal(model.cwnd, 4)
  for (let i = 0; i < 4; i++) ack(30, 130)
  assert.equal(model.state, 'ProbeRTT', 'hold starts only after draining')
  for (let i = 0; i < 4; i++) ack(3, 110)
  assert.equal(model.state, 'ProbeBW')
  assert.equal(model.baseMs, 110, 'a new path may have a higher propagation floor')
})
