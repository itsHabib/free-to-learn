// Run from any directory. The optional folder argument is relative to your shell.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { lossExperiment } from './src/experiments.mjs'
import { Bottleneck as TestWire } from './src/reference/rung-01.mjs'

const [rung, folder] = process.argv.slice(2)
if (!['01', '02', '03', '04', '05'].includes(rung)) {
  throw new Error('Use node agent-track/trace.mjs 01|02|03|04|05 [implementation-directory]')
}
const source = folder ? pathToFileURL(resolve(folder, `rung-${rung}.mjs`))
  : new URL(`./src/reference/rung-${rung}.mjs`, import.meta.url)
const mod = await import(source)
if (rung === '01') {
  const link = new mod.Bottleneck({ packetMs: 2, slots: 3 })
  console.table([0, 0, 1, 1, 2].map(arrival => ({ arrival, ...link.arrive(arrival) })))
  const rows = []
  for (const name of ['reno', 'cubic']) for (const slots of [5, 180]) {
    const { delivered, drops, medianWaitMs } = lossExperiment(mod.Bottleneck, { name, slots })
    rows.push({ name, slots, delivered, drops, medianWaitMs })
  }
  console.table(rows)
}
if (rung === '02') {
  const estimator = new mod.DeliveryEstimator(3)
  const samples = [
    { round: 0, packets: 20, sendMs: 20, ackMs: 20, appLimited: false },
    { round: 1, packets: 10, sendMs: 100, ackMs: 1, appLimited: true },
    { round: 5, packets: 5, sendMs: 5, ackMs: 100, appLimited: true },
    { round: 6, packets: 10, sendMs: 20, ackMs: 20, appLimited: false },
  ]
  console.table(samples.map(sample => ({ ...sample, ...estimator.observe(sample) })))
}
if (rung === '03') {
  const model = new mod.Model()
  model.step({ now: 0, rttMs: 80, rate: 1, inflight: 80 })
  let waiting = 0
  const rows = []
  for (let now = 0; now < 2400; now += 80) {
    const gain = model.gain
    const state = model.state
    waiting = Math.max(0, waiting + 80 * gain - 80)
    model.step({ now: now + 80, rttMs: 80 + waiting, rate: 1, inflight: 80 + waiting })
    rows.push({ now, state, gain: +gain.toFixed(3), waiting: +waiting.toFixed(1) })
  }
  console.table(rows)
}
if (rung === '04') {
  const times = new mod.Pacer().release({ now: 0, untilMs: 10, cwnd: 20, inflight: 0, packetsPerMs: 2 })
  for (const [mode, schedule] of [['burst', Array(20).fill(0)], ['pacer', times]]) {
    const wire = new TestWire({ packetMs: 0.5, slots: 2 })
    const drops = schedule.filter(ms => wire.arrive(ms).dropped).length
    console.log(mode, { departuresMs: schedule, drops })
  }
}
if (rung === '05') {
  const result = mod.share({ seed: 19, starts: [0, 650], loss: 0.01 })
  console.table(result.flows.map((f, i) => ({
    flow: i + 1, firstRttMs: +f.history[0].baseMs.toFixed(2), lastFloorMs: +f.history.at(-1).baseMs.toFixed(2),
    firstProbeMs: f.history.find(r => r.state === 'ProbeRTT')?.now.toFixed(0) ?? 'none',
    packetsPerMs: +result.rates[i].toFixed(3), wirelessDrops: f.wireLoss, overflowDrops: f.tailLoss,
  })))
  console.log({ fairness: +result.fairness.toFixed(3), meanWaitMs: +result.meanWait.toFixed(1) })
}
