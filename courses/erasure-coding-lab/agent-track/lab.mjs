// Prints one small experiment per rung so you can compare modules by eye.
//   node agent-track/lab.mjs 01                      worked modules
//   node agent-track/lab.mjs 01 agent-track/src/traps deliberate faults
//   node agent-track/lab.mjs 01 agent-track/src/mine  your modules
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [rung = '01', folder] = process.argv.slice(2)
const base = folder ? resolve(folder) : new URL('./src/reference/', import.meta.url).pathname
const load = async number => import(pathToFileURL(resolve(base, `rung-${number}.mjs`)))
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(' ')
const show = (label, value) => console.log(label.padEnd(26), value)

const experiments = {
  async '01'() {
    const { encodeStripe, decodeStripe } = await load('01')
    const payload = Uint8Array.from([0x47, 0x50, 0x53, 0x00, 0x00])
    const stripe = encodeStripe(payload, 4)
    stripe.shards[2] = null
    show('stored payload', hex(payload))
    show('rebuilt after losing 2', hex(decodeStripe(stripe)))
  },
  async '02'() {
    const { mul, div } = await load('02')
    for (const [a, b] of [[3, 7], [0x80, 2], [0xb6, 0x53], [0, 9]]) show(`${a} times ${b}`, mul(a, b))
    show('183 / 83, then times 83', mul(div(183, 83), 83))
  },
  async '03'() {
    const { encodingMatrix } = await load('03')
    const { invert } = await import('./src/reference/rung-04.mjs')
    for (const [k, m] of [[4, 2], [4, 3], [6, 3]]) {
      const rows = encodingMatrix(k, m)
      let singular = 0
      for (const keep of subsets(k + m, k)) {
        try { invert(keep.map(i => rows[i])) } catch { singular += 1 }
      }
      show(`k=${k}, m=${m}`, `${singular} survivor sets cannot be rebuilt`)
    }
  },
  async '04'() {
    const { decode } = await load('04')
    const { encode } = await import('./src/reference/rung-03.mjs')
    const data = [0x31, 0x52, 0x63, 0x74].map(n => Uint8Array.of(n))
    const stored = encode(data, 2)
    let failures = 0
    for (const keep of subsets(6, 4)) {
      try {
        const out = decode(stored.map((s, i) => (keep.includes(i) ? s : null)), 4, 2)
        if (hex(out.flatMap(s => [...s])) !== hex(data.flatMap(s => [...s]))) failures += 1
      } catch { failures += 1 }
    }
    show('survivor sets tried', 15)
    show('sets that failed', failures)
  },
  async '05'() {
    const { seal, readStripe } = await load('05')
    const data = [0x31, 0x52, 0x63, 0x74].map(n => Uint8Array.of(n))
    const stored = seal(data, 2)
    stored[0].bytes[0] ^= 0x08
    const { data: out, corrupt } = readStripe(stored, 4, 2)
    show('original bytes', hex(data.flatMap(s => [...s])))
    show('read after one bit flip', hex(out.flatMap(s => [...s])))
    show('shards flagged corrupt', corrupt.join(',') || 'none')
  },
}

function* subsets(n, k, start = 0, picked = []) {
  if (picked.length === k) return yield picked
  for (let i = start; i < n; i += 1) yield* subsets(n, k, i + 1, [...picked, i])
}

if (!experiments[rung]) throw new Error(`choose a rung from 01 to 05, not ${rung}`)
await experiments[rung]()
