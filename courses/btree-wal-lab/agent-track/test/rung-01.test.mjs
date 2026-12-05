// Rung 1: slotted 4 KB page, stable slot numbers across delete and compaction, torn-write detection.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-01-slotted-page.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);
const enc = new TextEncoder();
const dec = new TextDecoder();

function record(i) {
  return enc.encode(`row-${i}:${'x'.repeat(10 + (i * 7) % 40)}`);
}

/** Fill a page, delete a seeded third of the rows, insert more until compaction must run. */
function churn(m) {
  const page = m.createPage();
  const expected = new Map();
  for (let i = 0; i < 60; i++) {
    const slot = m.insert(page, record(i));
    assert.ok(slot >= 0, `insert ${i} failed on a page with room`);
    expected.set(slot, dec.decode(record(i)));
  }
  const rand = seededRandom(1);
  for (const slot of [...expected.keys()]) {
    if (rand() >= 0.35) continue;
    assert.equal(m.remove(page, slot), true);
    expected.delete(slot);
  }
  for (let i = 60; i < 400; i++) {
    const slot = m.insert(page, record(i));
    if (slot < 0) break;
    expected.set(slot, dec.decode(record(i)));
  }
  return { page, expected };
}

function checkLayout(m) {
  const page = m.createPage();
  assert.equal(page.length, 4096, 'a page is exactly 4096 bytes');
  const a = m.insert(page, enc.encode('alpha'));
  const b = m.insert(page, enc.encode('bravo!'));
  assert.equal(m.readSlot(page, a).offset, 4096 - 5, 'the first record sits against the end of the page');
  assert.equal(m.readSlot(page, b).offset, 4096 - 11, 'records pack toward the start');
  assert.equal(m.freeBytes(page), 4096 - m.HEADER_SIZE - 2 * m.SLOT_SIZE - 11);
}

function checkSlotsSurviveDeleteAndCompaction(m) {
  const { page, expected } = churn(m);
  m.compact(page);
  for (const [slot, text] of expected) {
    const got = m.read(page, slot);
    assert.ok(got, `slot ${slot} vanished`);
    assert.equal(dec.decode(got), text, `slot ${slot} reads the wrong record after delete and compaction`);
  }
}

function checkDeletedSlotsStayDead(m) {
  const page = m.createPage();
  const slots = [0, 1, 2, 3].map((i) => m.insert(page, record(i)));
  m.remove(page, slots[1]);
  assert.equal(m.read(page, slots[1]), null, 'a deleted slot reads as null');
  assert.equal(dec.decode(m.read(page, slots[2])), dec.decode(record(2)), 'slot 2 reads its own record after slot 1 is deleted');
  assert.equal(dec.decode(m.read(page, slots[3])), dec.decode(record(3)), 'slot 3 reads its own record after slot 1 is deleted');
}

/** The disk landed the first `sectors` sectors of the new page and kept the rest of the old one. */
function tear(oldPage, newPage, sectors, sectorSize) {
  const torn = oldPage.slice();
  torn.set(newPage.subarray(0, sectors * sectorSize), 0);
  return torn;
}

function checkTornWriteDetected(m) {
  const before = m.createPage();
  for (let i = 0; i < 20; i++) m.insert(before, record(i));
  m.setPageLSN(before, 41);
  m.seal(before);
  const after = before.slice();
  m.remove(after, 3);
  m.compact(after); // slides rows that live in the last sector
  m.insert(after, enc.encode('a new row'));
  m.setPageLSN(after, 42);
  m.seal(after);
  assert.equal(m.verify(before), true, 'an intact old page verifies');
  assert.equal(m.verify(after), true, 'an intact new page verifies');
  let tornChecked = 0;
  for (let sectors = 1; sectors < 8; sectors++) {
    const torn = tear(before, after, sectors, m.SECTOR_SIZE);
    if (torn.every((byte, i) => byte === after[i])) continue; // the missing sectors were unchanged
    tornChecked++;
    assert.equal(m.pageLSN(torn), 42, 'the torn page carries the new header LSN');
    assert.equal(m.verify(torn), false, `torn write with ${sectors} of 8 sectors new verified as intact`);
  }
  assert.equal(tornChecked, 7, 'every partial write differs from the new page in its last sector');
}

describe(`rung 1 properties: ${label}`, () => {
  test('layout: records pack from the end, slot directory grows from the header', () => checkLayout(impl));
  test('deleted slots read null and neighbours keep their records', () => checkDeletedSlotsStayDead(impl));
  test('every live slot reads its own record after deletes and compaction', () => checkSlotsSurviveDeleteAndCompaction(impl));
  test('a torn write (new header sector, old tail) fails verification', () => checkTornWriteDetected(impl));
});

describe('rung 1 trap is caught (src/traps/rung-01-slotted-page.mjs)', () => {
  test('trap still lays out a fresh page correctly (the bugs are elsewhere)', () => checkLayout(trap));
  test('delete that slides records without fixing slots is caught', () => {
    expectCaught(checkDeletedSlotsStayDead, trap, /reads its own record after slot 1 is deleted/);
    expectCaught(checkSlotsSurviveDeleteAndCompaction, trap, /reads the wrong record|vanished/);
  });
  test('header-only checksum is caught by the torn-write check', () => {
    expectCaught(checkTornWriteDetected, trap, /torn write with 1 of 8 sectors new verified as intact/);
  });
});
