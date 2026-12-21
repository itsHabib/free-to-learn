# Executable course contract — version 1

This is the shared seam for the course reader, local exercises and authored checks.
Module order remains 01 → 02 → 03 → 04 → 06 → 05 → 08, then 07.

## Scheduler (06) and independent capstone (08)

The learner writes `func Collect(h *Heap)` in Go package `exercise`. The supplied
heap owns storage and observations; it never chooses what to scan next. Methods:

- `Roots() []int`, `IDs() []int`, `Pages() []int`: copies of original roots, initially allocated IDs, initially occupied model pages.
- `Page(id int) int`: model address divided by `page_bytes`.
- `Discover(id int) bool`: marks an object discovered; true only on its first discovery.
- `Discovered(id int) bool`, `Pending(page int) []int`: inspect metadata. Pending means discovered but unscanned, including work found during a page visit.
- `BeginPage(page int)`, `EndPage()`: bracket a visit to an initially occupied page listed by `Pages()`. No nested visits. Empty visits to listed pages are legal. Pages may and sometimes must be revisited.
- `Scan(id int) []int`: scan exactly once, inside its page visit, after discovery. Returns a copy of outgoing IDs. Learner decides when to discover these children.
- `Reclaim(id int)`: clear an undiscovered allocated object, after traversal.

Correctness is reachability from the original roots, independently calculated by
checks. Every reachable object must be discovered and scanned exactly once;
every unreachable allocated object must be reclaimed, no other object may be
reclaimed. A completed visit does not mean a page can never gain pending work.
No exact traversal order, queue type or universal speedup is required. Full page
sweeps and explicit page queues are both legal. Metadata calls are observable;
the model counts only instrumented operations, not all CPU/memory activity.

06 starts with a compiling incomplete function. 08 supplies the same API and
new scenario families, but no `solution.go`: reuse/adapt your own previous code
or create the function yourself. Public tests are local checks, not a secret exam.

## Trace format and browser seam

`trace.mjs` exports `validateTrace(value)` (returns the validated value or throws)
and `parseTrace(text)` (bounded JSON parse followed by validation). Browser route:
`./trace.mjs`. Maximum UTF-8 input 2 MB; 256 objects; 20,000 events; 32 edges/object.
Each object occupies max(8, 8 × outgoing pointer count) modeled bytes; address intervals must not overlap. This footprint includes pointer slots only, not Go object headers. Only data is accepted, no fetches or code. Invalid import must retain prior state.
A hand-edited JSON file is an inspectable claim, not a signed check attestation.

```json
{
  "format":"ivy-memory-gc-trace", "version":1, "exercise":"06",
  "contract":"page-scheduler-v1", "source_sha256":"64 lowercase hex digits",
  "scenario":{"id":"late-page", "seed":1},
  "model":{"page_bytes":128,"line_bytes":64,"cache_lines":2},
  "heap":[{"id":0,"address":0,"edges":[1]},{"id":1,"address":128,"edges":[2]},{"id":2,"address":16,"edges":[]}],
  "roots":[0],
  "events":[
    {"step":0,"kind":"discover","id":0},
    {"step":1,"kind":"page_start","page":0},
    {"step":2,"kind":"scan","id":0},
    {"step":3,"kind":"access","id":0,"address":0},
    {"step":4,"kind":"discover","id":1},
    {"step":5,"kind":"page_end","page":0}
  ],
  "result":{"live":[0,1],"freed":[],"complete":false,"check":"fail","errors":["unscanned reachable objects"]},
  "counters":{"discoveries":2,"scans":1,"pointer_slots":1,"page_visits":1,"metadata_reads":0,"line_misses":1}
}
```

Event kinds are `discover`, `scan`, `access`, `page_start`, `page_end`, `reclaim`,
`metadata`. `metadata` has `op` from `roots|ids|pages|page|discovered|pending`;
`id` or `page` is optional for it. `access` records one outgoing pointer slot,
with address `object.address + slot*8`. A scan of a leaf has no pointer access.
Events have contiguous zero-based steps. `scan` changes discovered → scanned;
`reclaim` changes undiscovered → reclaimed. `live` means actually scanned IDs;
`freed` means reclaimed IDs. `complete` requires reachability agreement, no open
visit and no pending discovered object. `check` is `pass` iff complete. A bounded
failed run remains inspectable and can export `complete:false`; truncation can
never become success. A terminal runtime error keeps `complete:false` and a
nonempty error even if the final heap happens to satisfy reachability. Each
heap operation reserves its whole event sequence before changing state, so
reaching the event limit cannot leave half a scan. `counters` are independently
rederived by the validator.

A canonical `late-page` input uses 0@0 → 1@128 → 2@16. Discovering 2 after
leaving page 0 exposes a scheduler that considers visited pages finished.

## Concurrent marking (07) and trace version 2

Module 07 has its own contract, `concurrent-mark-v1`, and does not change anything above. The supplied
`domain.go` holds the model: objects with pointer fields and a colour, the program's stack slots as roots,
five program operations (`load`, `store`, `delete`, `drop`, `new`), `Mutate` (runs one operation, calls the
barrier before every pointer write, heap or stack, and allocates black while marking), `Clone`, `Start`
and `Lost` (freed objects still reachable from the stack). The learner writes, in package `exercise`:

- `Step(s *State) bool`: the first step shades every object a stack slot points to; each later step scans the
  grey object with the lowest index (shades its fields' objects, then blackens it); when none is grey, one
  sweep frees every white object and clears its fields. After the sweep it changes nothing and returns false.
- `Invariant(s *State) error`: nil while every white object that a black object, or a stack slot once the
  stack is scanned, points to is reachable through white objects only from a grey object or, before the stack
  scan, from a stack slot (the stack is grey until scanned); otherwise an error naming that white object. A freed
  object never counts as white. Nothing is checked after the sweep.
- `InsertionBarrier(s *State, w Write)`: shades the new value of every write. `HybridBarrier`: shades the old
  and the new value of a heap write and does nothing on a stack write. Neither does anything after the sweep.
- `Explore(sc Scenario, b Barrier) Report`: every interleaving of the program's operations with the collector's
  steps. A schedule ends when the program has run every operation and the collector has swept, or at an
  operation that uses a freed object (`ErrFreed`). It is bad if `Lost` is not empty right after the sweep, or
  if it ended on `ErrFreed`. `Report` counts the schedules and the bad ones, and `Shortest` is the bad schedule
  with the fewest moves, the first in `P`-before-`C` order among those, as moves `P` and `C`. A breadth-first
  search that judges every schedule when it takes it off the queue meets them in that order.

The checks use `scenarios.json` (eight scenarios; the lesson walks through two; every operation names an
object the program can reach when it runs) and pinned counts recomputed by an independent author enumerator. `lab.mjs explore 07 SCENARIO|PROGRAM.json` prints the learner's own counts for
four barriers (none, insertion, insertion with stack writes skipped, hybrid) and for a supplied barrier that shades
only the old value of heap writes; a `.json` file holds one well-formed scenario of the learner's own (at most 8
objects, 6 stack slots, 6 operations).

Trace version 2 is for exercise 07 only. `validateTrace` treats any trace with `version:2` as this format and
leaves version 1 unchanged. Limits: 32 objects, 8 fields per object, 8 stack slots, 32 program operations, 200
moves per run, 2 runs. A trace holds the scenario (`heap` as lists of fields, `stack`, `program`) and `runs`,
each with `barrier`, its own `schedule`, one event per move and a `result` of `lost` (judged right after the
sweep), `used_freed` and `bad`. A run that uses a freed object ends at that move, with nothing shaded there.
An event names its `step`, `move` and `kind` (`stack_scan`, `scan` with the object `id`, `sweep` with `freed`,
or the program operation with its `obj`, `field`, `slot`, and `id` for `new`), the objects `shaded` at that
move, and the learner's `invariant` text. The validator replays every run from the starting heap: collector
events must be exactly what the model's step does, a scan listing what it shaded in index order; objects
shaded at a program move must have been white, and
none may be shaded when the barrier is `none`; the result must agree with the replay. The barrier's own choice
of objects is recorded, not judged, so a wrong barrier still exports an inspectable run.

`lab.mjs trace 07 SCENARIO OUT.json` writes the shortest bad schedule the learner's `Explore` finds with no
barrier, replayed with no barrier and with the learner's `HybridBarrier`; the second run then finishes the
program and continues with collector moves until it sweeps, because a barrier that shades an object gives the
collector more to scan.

## A real heap (09, 10, 11)

Three contracts, each in its own exercise folder, none changing anything above.

**09, `byte-heap-v1`.** `domain.go` supplies one byte array of pages of 1 KiB: page 0 holds the magic number,
the page count and the page table (0 free, 1 + i a span of `Classes[i]` = 16, 32, 64, 128, 256 or 512 bytes,
0xFF the header page); an object is a slot with an 8-byte header (size uint16, pointer-slot count, flags
allocated and marked, four spare bytes), 4-byte little-endian pointer slots and data. `Check` is the invariant
checker. The learner writes `Alloc(h, size, ptrs) (int, error)` (the lowest free slot of the lowest span of the
smallest class that holds `size`, else a zeroed new span on the lowest free page, else `ErrFull`; `ErrSize` when no
class fits or the size cannot hold the header and pointer slots), `Mark(h, roots)` and `Sweep(h) int` (frees
unmarked objects, clears marks, returns empty spans, returns the count freed). `Run` plays `Workload(seed, 5000)`
(mulberry32): it collects when `Alloc` reports `ErrFull`, checks the heap after every operation and every
reachable object's address, pointers and data after every collection. The checks pin seeds 1 to 3.

**10, `hardened-allocator-v1`.** The same layout with no pointer slots and slot states in the flags byte
(allocated, quarantined, guard, poisoned). The learner writes `Malloc(al, size)`, `Free(al, a)` and `Audit(al)`
under `Config`: `Quarantine` (poison freed slots with 0xDE and hold them for that many later frees; check the
poison on release and on reuse), `Canary` (4 bytes of 0xCA after each object, checked on free; objects need 4
more bytes), `Guards` (odd-numbered slots of each span hold 0xA5 and are never handed out; checked on the
lower neighbour's free and by `Audit`), `Random` (free usable slot number k, from 0, of the lowest span with
one, k drawn once per allocation). A free of an unallocated slot is always `ErrDoubleFree`. `Audit` reports the
first problem in page and slot order. Poison, canary and guard bytes go through `Fill` and `Verify`, which count
them. `Execute` runs a program from `programs.json` (or `Churn`) with no bounds checks, recovers a panic as
"crashed", and reports the first outcome that happened, in this order: crashed, caught (at audit), silent:
corrupted another, silent: freed a live object, silent: read another's data, silent: read freed memory, read
poison, no effect. The checks pin every program's outcome under each of six configurations, the cost table on
`Churn(1, 2000)` and Random's outcomes over seeds 1 to 100.

**11, `heap-inspector-v1`.** Two dumps (`ivy-memory-heap-dump` version 1: page count, roots, the heap's bytes in
base64) of a service run on 09's layout; the header's spare bytes hold each object's allocation number. The
learner writes `Objects(d)` (every allocated object in address order), `Dominators(objs, roots)` (immediate
dominators under a virtual root 0; unreachable objects left out), `Retained(objs, idom)` (own size plus what each
object dominates) and `Leak(before, after) (id, growth)`: match objects by allocation number; descend the after
dump's dominator tree from the virtual root, into the child that grew most among those reachable in both dumps
and holding at least 90% of the total growth (reachable bytes after minus before); return the allocation number
and growth of the object where it stops, or 0 and the total growth if it never leaves the virtual root or the
heap did not grow.
`dumps/sites.json` is the allocation log the checks use to confirm the leak.

## Local commands and evidence

From the repository root:

```sh
node courses/memory-to-gc/lab.mjs start 06
node courses/memory-to-gc/lab.mjs check 06
node courses/memory-to-gc/lab.mjs trace 06 late-page my-trace.json
node courses/memory-to-gc/lab.mjs start 05
node courses/memory-to-gc/lab.mjs bench 05
node courses/memory-to-gc/lab.mjs start 08
node courses/memory-to-gc/lab.mjs check 08
```

`start` never overwrites an existing work folder. Each check creates an immutable
attempt directory containing original question/contract identity, source bytes
and hash, assistance text and result. Later repairs append; `.ivy-check.json`
remains only a latest-result convenience. CLI `--help-used TEXT` records declared
assistance. Benchmarks preserve configuration and raw samples; wall-time results
from ordinary Go arrays/indices remain separate from trace counters. Neither a
benchmark nor code-check pass assesses the learner's written explanation.
