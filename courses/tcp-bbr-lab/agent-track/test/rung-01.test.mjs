import assert from 'node:assert/strict'
import { lossExperiment } from '../src/experiments.mjs'
import { verifyRung } from './contracts.mjs'

await verifyRung('01', 'one outbound wire', ({ Bottleneck }) => {
  const wire = new Bottleneck({ packetMs: 2, slots: 3 })
  const arrivals = [0, 0, 1].map(time => wire.arrive(time))
  assert.deepEqual(arrivals.map(p => p.finishMs), [2, 4, 6], 'one outbound wire serializes overlapping arrivals')
  assert.deepEqual(arrivals.map(p => p.waitMs), [0, 2, 3])
  assert.equal(wire.arrive(1).dropped, true)
  assert.equal(wire.arrive(2).finishMs, 8, 'departure at the same instant frees a slot')
  assert.equal(wire.arrive(20).finishMs, 22, 'an idle link starts fresh')
  for (const name of ['reno', 'cubic']) {
    const shallow = lossExperiment(Bottleneck, { name, slots: 5 })
    const deep = lossExperiment(Bottleneck, { name, slots: 180 })
    assert.ok(deep.medianWaitMs > shallow.medianWaitMs + 50, name + ' builds a sustained queue')
    assert.ok(deep.drops > 0 && deep.reductions.length > 0)
    assert.ok(deep.delivered > 14000 && deep.delivered <= 16000, '16 seconds on a one-packet/ms wire')
  }
})
