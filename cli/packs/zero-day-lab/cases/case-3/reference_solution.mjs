// Picture bundle v1. All offsets are relative to the published Buffer view.
// The caller owns the input and keeps it immutable while any returned view lives.
const HEADER = 8
const STRIDE = 12
const MAX_ENTRIES = 256
const MAX_INPUT = 65536
const MAX_ENTRY = 4096
const MAX_OUTPUT = 8192
const MAX_RATIO = 16

function requireField(ok, reason) {
  if (!ok) throw new RangeError(reason)
}

// "PIC1", count:u32le, followed by count fixed-width directory records.
export function parseArchiveHeader(bytes) {
  requireField(Buffer.isBuffer(bytes) && bytes.length >= HEADER, 'header')
  requireField(bytes.length <= MAX_INPUT, 'input limit')
  requireField(bytes.toString('latin1', 0, 4) === 'PIC1', 'version')
  const count = bytes.readUInt32LE(4)
  const available = bytes.length - HEADER
  requireField(count <= Math.floor(available / STRIDE), 'short directory')
  requireField(count <= MAX_ENTRIES, 'directory limit')
  return { count, dataStart: HEADER + count * STRIDE }
}

function safeName(bytes) {
  // Lowercase ASCII path components in a private, case-sensitive catalog.
  const name = bytes.toString('latin1')
  for (const component of name.split('/')) {
    requireField(component.length > 0 && !/[^a-z0-9._-]/.test(component), 'name')
    requireField(/^[a-z0-9]/.test(component) && !component.endsWith('.'), 'name')
  }
  return name
}

// Record: offset:u32le, storedLength:u32le, nameLength:u16le, tag:u8, zero:u8.
// At offset: name bytes followed by storedLength bytes. Tag 0 is literal data.
// Tag 1 stores (positive repeat count, byte value) pairs. No nested records.
export function readBoundedEntry(bytes, index) {
  const { count, dataStart } = parseArchiveHeader(bytes)
  requireField(Number.isInteger(index) && index >= 0 && index < count, 'index')
  const record = HEADER + index * STRIDE
  const start = bytes.readUInt32LE(record)
  const storedLength = bytes.readUInt32LE(record + 4)
  const nameLength = bytes.readUInt16LE(record + 8)
  const tag = bytes[record + 10]
  requireField(bytes[record + 11] === 0 && (tag === 0 || tag === 1), 'tag')
  requireField(nameLength > 0 && nameLength <= 64, 'name length')
  requireField(start >= dataStart && start <= bytes.length, 'range')
  requireField(nameLength <= bytes.length - start, 'range')
  const payloadStart = start + nameLength
  requireField(storedLength <= bytes.length - payloadStart, 'range')
  const end = payloadStart + storedLength
  const name = safeName(bytes.subarray(start, payloadStart))
  const stored = bytes.subarray(payloadStart, end)
  return { name, tag, start, end, stored }
}

function outputLength({ stored, tag }) {
  let length = stored.length
  if (tag === 1) {
    requireField(stored.length % 2 === 0, 'incomplete pair')
    length = 0
    for (let i = 0; i < stored.length; i += 2) {
      requireField(stored[i] > 0, 'empty run')
      length += stored[i]
    }
    requireField(length <= stored.length * MAX_RATIO, 'expansion ratio')
  }
  requireField(length <= MAX_ENTRY, 'entry limit')
  return length
}

function unpack(entry) {
  if (entry.tag === 0) return entry.stored
  const out = Buffer.alloc(entry.length)
  let next = 0
  for (let i = 0; i < entry.stored.length; i += 2) {
    const end = next + entry.stored[i]
    out.fill(entry.stored[i + 1], next, end)
    next = end
  }
  return out
}

// Seal a private, in-memory catalog only after the entire directory passes.
// The body must be fully claimed. Adjacent ranges may meet at an endpoint.
export function extractSafeEntries(bytes) {
  const { count, dataStart } = parseArchiveHeader(bytes)
  const entries = Array.from({ length: count }, (_, i) => readBoundedEntry(bytes, i))
  const physical = [...entries].sort((a, b) => a.start - b.start)
  let cursor = dataStart
  for (const entry of physical) {
    requireField(entry.start === cursor, 'body layout')
    cursor = entry.end
  }
  requireField(cursor === bytes.length, 'body layout')

  const files = new Set(entries.map(entry => entry.name))
  requireField(files.size === entries.length, 'duplicate name')
  let total = 0
  for (const entry of entries) {
    let slash = entry.name.indexOf('/')
    while (slash !== -1) {
      requireField(!files.has(entry.name.slice(0, slash)), 'file as folder')
      slash = entry.name.indexOf('/', slash + 1)
    }
    entry.length = outputLength(entry)
    requireField(entry.length <= MAX_OUTPUT - total, 'bundle limit')
    total += entry.length
  }
  return new Map(entries.map(entry => [entry.name, unpack(entry)]))
}
