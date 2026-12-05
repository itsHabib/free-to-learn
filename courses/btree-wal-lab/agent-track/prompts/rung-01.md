# Rung 1: a 4 KB slotted page that notices a torn write

## Goal

Build `rung-01-slotted-page.mjs`: one 4096-byte database page that stores variable-length records.

A *slotted page* keeps a small directory near the start of the page. Each directory entry, a *slot*, holds the byte offset and length of one record. Records are packed from the end of the page toward the start; the directory grecords from the header toward the end. Free space is the gap in the middle. Other code names a record by its slot number, so a slot number must never change meaning while the record lives.

A disk writes a page in 512-byte *sectors*. If the power fails part way, the disk can hold the first sectors of the new page and the remaining sectors of the old one. That is a *torn write*. A checksum over the whole page lets the reader notice.

Exports: `PAGE_SIZE = 4096, SECTOR_SIZE = 512, HEADER_SIZE = 12, SLOT_SIZE = 4, createPage(), insert(page, bytes) -> slot or -1, read(page, slot) -> bytes or null, remove(page, slot), compact(page), readSlot(page, slot) -> { offset, length }, freeBytes(page), pageLSN(page), setPageLSN(page, lsn), seal(page), verify(page)`.

Header layout: checksum `u32` at 0, page LSN `u32` at 4, slot count `u16` at 8, start of the record area `u16` at 10. The page LSN is the log position of the last change to the page; later rungs use it.

## Invariants to state to the agent before any code

1. After any mix of inserts, deletes and compaction, `read(page, s)` returns exactly the bytes inserted under `s`, or `null` if `s` was deleted.
2. Deleting a record never changes what any other slot reads.
3. Compaction may move record bytes, but it rewrites the offset of every record it moves.
4. `verify` is false for any page whose bytes differ from the bytes that were sealed, including a page whose first sector is new and whose last sector is old.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-01-slotted-page.mjs`, a 4096-byte slotted page in a `Uint8Array`.
>
> Before writing code, answer in two sentences: when I delete the record in slot 1 and the record in slot 2 sits next to it, what must happen to slot 2's directory entry, and when? Then state these invariants back to me: (1) every live slot reads its own bytes after any sequence of inserts, deletes and compaction; (2) deleting a record never changes what another slot reads; (3) compaction rewrites the offset of every record it moves; (4) the checksum covers every byte after the checksum field, so a page with a new first sector and an old last sector fails `verify`.
>
> Layout: checksum u32 at 0, pageLSN u32 at 4, slotCount u16 at 8, recordStart u16 at 10, then slots of { offset u16, length u16 }. Records pack from byte 4096 toward the start. Delete marks the slot dead (offset 0, length 0) and moves nothing. `insert` compacts only when the free gap is too small. Use FNV-1a for the checksum. Export the functions listed in the goal. Keep functions small with early returns.
>
> Then run `IMPL=work node --test test/rung-01.test.mjs` and show me the output.

## Trap

Two mistakes are common here, and the planted version in `src/traps/rung-01-slotted-page.mjs` makes both.

- *Reclaim on delete:* `remove` slides every record below the hole up to close it at once, but forgets the directory. Records that moved are still listed at their old offsets, so slot 2 now reads the tail of one record and the head of another.
- *Cheap checksum:* the checksum covers only the first 512-byte sector, where the header lives. A torn write that landed the new header, including the new page LSN, but kept the old tail still verifies.

## Review gate

- `deleted slots read null and neighbours keep their records` fails on the trap's first delete.
- `every live slot reads its own record after deletes and compaction` churns 60 records, deletes a seeded third and refills the page.
- `a torn write ... fails verification` builds every split from 1 to 7 new sectors. The trap fails at once with `torn write with 1 of 8 sectors new verified as intact`.
- Read your `compact` and `remove` yourself. Point to the line that updates the slot of a record that moved.

## Done when

`IMPL=work node --test test/rung-01.test.mjs` passes every `rung 1 properties` test, and you can explain why a slot number is a promise.
