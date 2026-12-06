import test from 'node:test'
import assert from 'node:assert/strict'
import { randomInt } from 'node:crypto'
import { parseArchiveHeader, readBoundedEntry, extractSafeEntries } from './solution.mjs'

// A producer lays out real records, recording addresses as it writes them.
// Directory order can then be chosen independently of physical record order.
function bundle(rows, order = rows.map((_, i) => i)) {
  const head = Buffer.alloc(8 + 12 * rows.length)
  head.write('PIC1')
  head.writeUInt32LE(rows.length, 4)
  const chunks = [head]
  const descriptors = []
  let address = head.length
  for (const [name, data, tag = 0] of rows) {
    const label = Buffer.from(name, 'latin1')
    const payload = Buffer.from(data)
    descriptors.push([address, payload.length, label.length, tag])
    chunks.push(label, payload)
    address += label.length + payload.length
  }
  order.forEach((id, i) => {
    const [start, bytes, nameBytes, tag] = descriptors[id]
    const pos = 8 + i * 12
    head.writeUInt32LE(start, pos)
    head.writeUInt32LE(bytes, pos + 4)
    head.writeUInt16LE(nameBytes, pos + 8)
    head[pos + 10] = tag
  })
  return Buffer.concat(chunks)
}

test('[INV-1] Independent producer records survive mixed literal and run decoding', () => {
  for (let n = 1; n <= 17; n++) {
    const raw = [n, n + 2]
    const width = 1 + n % 5
    const second = 'tiles/row-' + n
    const bytes = bundle([['palette', raw], [second, [width, n, 1, 9], 1]])
    assert.deepEqual(parseArchiveHeader(bytes), { count: 2, dataStart: 32 })
    const literal = readBoundedEntry(bytes, 0)
    assert.deepEqual([literal.name, literal.tag, literal.start, literal.end], ['palette', 0, 32, 41])
    assert.equal(literal.stored.byteOffset, bytes.byteOffset + 39)
    assert.equal(literal.stored.buffer, bytes.buffer)
    const catalog = extractSafeEntries(bytes)
    assert.deepEqual([...catalog.keys()], ['palette', second])
    assert.equal(catalog.get('palette').buffer, bytes.buffer)
    assert.equal(catalog.get('palette').byteOffset, bytes.byteOffset + 39)
    assert.deepEqual([...catalog.get('palette')], raw)
    assert.deepEqual([...catalog.get(second)], [...Array(width).fill(n), 9])
  }
})

test('[INV-2] Empty files, an empty catalog and exact directory capacity are legal', () => {
  for (const count of [0, 1, 8, 256]) {
    const rows = Array.from({ length: count }, (_, i) => ['f' + i, [], i % 2])
    const bytes = bundle(rows)
    assert.deepEqual(parseArchiveHeader(bytes), { count, dataStart: 8 + 12 * count })
    assert.deepEqual([...extractSafeEntries(bytes)].map(([name, v]) => [name, v.length]),
      rows.map(([name]) => [name, 0]))
  }
})

test('[INV-3] Directory order controls listing independently of slice addresses', () => {
  const rows = [['left', [4, 3]], ['mid', [7]], ['right', [9, 6, 2]]]
  for (const order of [[2, 0, 1], [1, 2, 0], [2, 1, 0]]) {
    const b = bundle(rows, order)
    const view = Buffer.concat([Buffer.alloc(7), b, Buffer.alloc(3)]).subarray(7, 7 + b.length)
    const expected = order.map(i => rows[i])
    assert.deepEqual([...extractSafeEntries(view)].map(([k, v]) => [k, [...v]]), expected)
    expected.forEach(([name, data], i) => {
      const entry = readBoundedEntry(view, i)
      assert.deepEqual([entry.name, [...entry.stored]], [name, data])
    })
  }
})

test('[INV-4] Only the published directory and disjoint covered body are admitted', () => {
  for (const count of [1, 400, 0xffffffff]) {
    const bytes = bundle([])
    bytes.writeUInt32LE(count, 4)
    assert.throws(() => parseArchiveHeader(bytes), /short directory/)
  }
  const tooMany = bundle(Array.from({ length: 257 }, (_, i) => ['k' + i, [8]]))
  assert.throws(() => parseArchiveHeader(tooMany), /directory limit/)
  const large = Buffer.alloc(65537)
  bundle([]).copy(large)
  assert.deepEqual(parseArchiveHeader(large.subarray(0, 65536)), { count: 0, dataStart: 8 })
  assert.throws(() => parseArchiveHeader(large), /input limit/)
  const b = bundle([['a', [1]], ['b', [2]]])
  assert.throws(() => readBoundedEntry(b.subarray(0, -1), 1), /range/)
  assert.throws(() => readBoundedEntry(b, 2), /index/)
  assert.throws(() => extractSafeEntries(Buffer.concat([b, Buffer.alloc(1)])), /body layout/)
  const firstOffset = b.readUInt32LE(8)
  b.writeUInt32LE(firstOffset, 20)
  assert.throws(() => extractSafeEntries(b), /body layout/)

  // The body is "axby". Moving b's start back one makes "x" its legal name.
  // The two 2-byte records now share x and leave y unclaimed.
  const overlap = bundle([['a', [120]], ['b', [121]]])
  overlap.writeUInt32LE(overlap.readUInt32LE(20) - 1, 20)
  assert.throws(() => extractSafeEntries(overlap), /body layout/)

  const badTag = bundle([['a', [1], 2]])
  assert.throws(() => readBoundedEntry(badTag, 0), /tag/)
  const reserved = bundle([['a', [1]]])
  reserved[8 + 11] = 1
  assert.throws(() => readBoundedEntry(reserved, 0), /tag/)
})

test('[INV-5] Catalog names stay relative, unique and separate from folders', () => {
  const longest = 'a'.repeat(64)
  assert.equal(readBoundedEntry(bundle([[longest, [1]]]), 0).name, longest)
  assert.throws(() => readBoundedEntry(bundle([[longest + 'b', [1]]]), 0), /name length/)
  for (const name of ['/map', '../map', 'a/../map', 'a//map', 'a\\b', 'c:pic', 'a\0b']) {
    assert.throws(() => extractSafeEntries(bundle([['ok', [1]], [name, [2]]])), /name/)
  }
  for (const names of [['a', 'a/b'], ['a/b', 'a'], ['s/e/t', 's']]) {
    assert.throws(() => extractSafeEntries(bundle(names.map(n => [n, [3]]))), /file as folder/)
  }
  assert.throws(() => extractSafeEntries(bundle([['one', [1]], ['one', [2]]])), /duplicate name/)
})

test('[INV-6] Actual expanded length observes an inclusive ratio and two size limits', () => {
  const exact = bundle([['wide', [32, 6], 1]])
  assert.deepEqual([...extractSafeEntries(exact).get('wide')], Array(32).fill(6))
  const twoRuns = bundle([['stripe', [24, 5, 40, 8], 1]])
  assert.deepEqual([...extractSafeEntries(twoRuns).get('stripe')], [...Array(24).fill(5), ...Array(40).fill(8)])
  assert.throws(() => extractSafeEntries(bundle([['stripe', [24, 5, 41, 8], 1]])), /expansion ratio/)
  for (const [data, reason] of [[[33, 6], /expansion ratio/], [[1], /incomplete pair/],
    [[0, 9], /empty run/]]) {
    assert.throws(() => extractSafeEntries(bundle([['x', data, 1]])), reason)
  }
  const full = Array(4096).fill(7)
  const rows = [['a', full], ['b', full]]
  assert.equal(extractSafeEntries(bundle(rows)).get('b').length, 4096)
  assert.throws(() => extractSafeEntries(bundle([['big', [...full, 1]]])), /entry limit/)
  assert.throws(() => extractSafeEntries(bundle([...rows, ['c', [1]]])), /bundle limit/)
})

test('[INV-7] Generated pictures round-trip in directory order and incomplete headers are refused', t => {
  const seed = randomInt(0x100000000)
  t.diagnostic(`archive seed=${seed}`)
  let state = seed
  function pick(limit) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor(state / 0x100000000 * limit)
  }

  for (let trial = 0; trial < 10; trial++) {
    const count = 2 + pick(6)
    const rows = []
    const pictures = []
    for (let i = 0; i < count; i++) {
      const name = `tile-${i}-${pick(1000000)}`
      const pixels = []
      const pairs = []
      const runs = 1 + pick(4)
      for (let run = 0; run < runs; run++) {
        const length = 1 + pick(32)
        const color = pick(256)
        pixels.push(...Array(length).fill(color))
        pairs.push(length, color)
      }
      const tag = i % 2
      rows.push([name, tag === 1 ? pairs : pixels, tag])
      pictures.push([name, pixels])
    }
    const first = 1 + pick(count - 1)
    const order = rows.map((_, i) => (first + i) % count)
    const bytes = bundle(rows, order)
    const dataStart = 8 + 12 * count
    assert.deepEqual(parseArchiveHeader(bytes), { count, dataStart })
    order.forEach((id, index) => {
      const entry = readBoundedEntry(bytes, index)
      assert.deepEqual([entry.name, [...entry.stored], entry.tag], rows[id])
    })
    const catalog = extractSafeEntries(bytes)
    assert.deepEqual([...catalog].map(([name, pixels]) => [name, [...pixels]]), order.map(i => pictures[i]))

    const shortDirectory = bytes.subarray(0, dataStart - 1 - pick(12))
    assert.throws(() => parseArchiveHeader(shortDirectory), /short directory/)
    assert.throws(() => extractSafeEntries(shortDirectory), /short directory/)
  }
})
