// Rung 1 TRAP: two bugs an unguided agent tends to write on this rung.
//   1. remove() closes the hole at once by sliding the records below it, but leaves the
//      slot directory pointing at the old offsets. Every moved record now reads wrong bytes.
//   2. The checksum covers only the first 512-byte sector (where the header lives), so a torn
//      write that landed the new header but kept the old tail sectors still verifies.
//
// Layout (byte offsets):
//   0  checksum u32   covers bytes 4..4095, so a torn write anywhere is visible
//   4  pageLSN  u32   the log position of the last change to this page
//   8  slotCount u16  number of slot directory entries (live or dead)
//  10  recordStart u16  lowest byte used by a record; free space ends here
//  12  slot directory: slotCount entries of { offset u16, length u16 }
//  ... free space ...
//  recordStart..4095  record bytes, packed from the end of the page toward the start
//
// A slot number is the record's permanent name. Deleting a record marks its slot dead.
// Compaction may move record bytes, but it must rewrite each moved record's slot offset.

export const PAGE_SIZE = 4096;
export const SECTOR_SIZE = 512;
export const HEADER_SIZE = 12;
export const SLOT_SIZE = 4;

const view = (page) => new DataView(page.buffer, page.byteOffset, page.byteLength);

export function createPage() {
  const page = new Uint8Array(PAGE_SIZE);
  view(page).setUint16(10, PAGE_SIZE);
  return seal(page);
}

export const pageLSN = (page) => view(page).getUint32(4);
export const slotCount = (page) => view(page).getUint16(8);
export const recordStart = (page) => view(page).getUint16(10);
const slotAt = (i) => HEADER_SIZE + i * SLOT_SIZE;
const slotEnd = (page) => slotAt(slotCount(page));
export const freeBytes = (page) => recordStart(page) - slotEnd(page);

export function readSlot(page, slot) {
  const v = view(page);
  return { offset: v.getUint16(slotAt(slot)), length: v.getUint16(slotAt(slot) + 2) };
}

function writeSlot(page, slot, offset, length) {
  view(page).setUint16(slotAt(slot), offset);
  view(page).setUint16(slotAt(slot) + 2, length);
}

export function setPageLSN(page, lsn) {
  view(page).setUint32(4, lsn);
}

/** Store bytes; returns the new slot number, or -1 when even a compacted page cannot hold them. */
export function insert(page, bytes) {
  const need = bytes.length + SLOT_SIZE;
  if (freeBytes(page) < need) compact(page);
  if (freeBytes(page) < need) return -1;
  const offset = recordStart(page) - bytes.length;
  page.set(bytes, offset);
  const slot = slotCount(page);
  view(page).setUint16(8, slot + 1);
  view(page).setUint16(10, offset);
  writeSlot(page, slot, offset, bytes.length);
  return slot;
}

/** The record stored under slot, or null when the slot is dead or out of range. */
export function read(page, slot) {
  if (slot < 0 || slot >= slotCount(page)) return null;
  const { offset, length } = readSlot(page, slot);
  if (length === 0) return null;
  return page.slice(offset, offset + length);
}

/** Delete and reclaim the space at once: slide every record stored below the hole up by its length. */
export function remove(page, slot) {
  if (slot < 0 || slot >= slotCount(page)) return false;
  const { offset, length } = readSlot(page, slot);
  const start = recordStart(page);
  page.copyWithin(start + length, start, offset);
  page.fill(0, start, start + length);
  view(page).setUint16(10, start + length);
  writeSlot(page, slot, 0, 0);
  // BUG: the records that just moved still have their old offsets in the slot directory.
  return true;
}

/** Pack live records against the end of the page and point every live slot at its new home. */
export function compact(page) {
  const live = [];
  for (let slot = 0; slot < slotCount(page); slot++) {
    const bytes = read(page, slot);
    if (bytes) live.push({ slot, bytes });
  }
  let cursor = PAGE_SIZE;
  for (const { slot, bytes } of live) {
    cursor -= bytes.length;
    page.set(bytes, cursor);
    writeSlot(page, slot, cursor, bytes.length);
  }
  page.fill(0, slotEnd(page), cursor);
  view(page).setUint16(10, cursor);
}

/** FNV-1a over a byte range. */
export function fnv1a(page, from, to) {
  let h = 0x811c9dc5;
  for (let i = from; i < to; i++) {
    h ^= page[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Recompute the checksum over every byte after the checksum field, then store it. */
export function seal(page) {
  // BUG: only the header sector is hashed, to make checksums cheap.
  view(page).setUint32(0, fnv1a(page, 4, SECTOR_SIZE));
  return page;
}

/** True when the stored checksum matches the page bytes. A torn write must return false. */
export function verify(page) {
  return view(page).getUint32(0) === fnv1a(page, 4, SECTOR_SIZE);
}
