import assert from 'node:assert/strict'
import { lossExperiment } from '../src/experiments.mjs'
import { Bottleneck } from '../src/reference/rung-01.mjs'
import { verifyRung } from './contracts.mjs'

await verifyRung('05', 'late sender must remeasure', ({ share }) => {
  const options = { seed: 19, loss: 0.01, starts: [0, 650] }
  const run = share(options)
  const late = run.flows[1].history
  assert.ok(late[0].baseMs > 75, 'the late sender joins a real standing queue')
  assert.ok(Math.abs(late.at(-1).baseMs - 50) < 0.01, 'late sender must remeasure its stale base delay')
  assert.ok(late.some(r => r.state === 'ProbeRTT'), 'round history records the attempt to drain')
  assert.ok(run.meanWait < 50, 'standing queue in the common observation window')
  assert.ok(run.fairness > 0.94 && run.rates.every(r => r > 0.3), 'both uploads deliver on this fixture')
  assert.deepEqual(run.rates, share(options).rates, 'the seed reproduces delivery shares')
  const sum = xs => xs.reduce((a, b) => a + b, 0)
  const wireLoss = sum(run.flows.map(f => f.wireLoss)) / sum(run.flows.map(f => f.sent))
  assert.ok(wireLoss > 0.008 && wireLoss < 0.013)
  assert.equal(sum(run.flows.map(f => f.tailLoss)), 0, 'deep fixture separates wireless loss from overflow')
  const clean = share({ ...options, starts: [0], loss: 0 }).rates[0]
  const noisy = share({ ...options, starts: [0] }).rates[0]
  assert.ok(noisy > 0.9 * clean && noisy <= 1, 'isolated erasures preserve most goodput on the solo path')
  const reno = loss => lossExperiment(Bottleneck, { name: 'reno', slots: 300, baseMs: 49, seed: 19, loss })
  assert.ok(reno(0.01).delivered < 0.8 * reno(0).delivered, 'loss-triggered backoffs slow the solo Reno upload')
})
