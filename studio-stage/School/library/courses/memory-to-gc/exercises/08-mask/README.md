# Optional: select the pointer words

This is an extension inside lesson 08. Completing the collector capstone does
not depend on this exercise. Use ordinary Go integers; no unsafe code, SIMD or
new runtime is required.

Implement in package `exercise`:

```go
func PointerLoads(objectCount, wordsPerObject int, seen, scanned, pointerWords uint64) (uint64, error)
```

A page contains `objectCount` consecutive, equally sized objects. Each object
occupies `wordsPerObject` words. Object 0 owns the first group of words, object 1
the next group, and so on. In this model a word is eight bytes. Bit 0 is the
lowest numbered object or word, at the right of a binary literal.

`seen` and `scanned` each have one bit per object. `pointerWords` has one bit per
word; set bits identify pointers and clear bits identify scalar data. Return a
mask with a bit set exactly when that word is a pointer in a seen, unscanned
object. Do not load a pointer or mutate any input. The returned mask describes
which loads a later operation could perform.

## Valid inputs and errors

- `objectCount` is between 0 and 64, inclusive.
- `wordsPerObject` is between 1 and 64, inclusive.
- `objectCount * wordsPerObject` is at most 64. Validate before multiplying if
  multiplication could overflow an `int`.
- `seen` and `scanned` contain no bits at or above `objectCount`.
- `pointerWords` contains no bits at or above the total word count.
- Every scanned object is also seen.

Return zero and a non-nil error on any invalid input. Error wording is not
graded. All valid inputs return a nil error, including an empty page with zero
masks and a valid `wordsPerObject`. A 64-bit mask can use bit 63; do not discard
it or create a 64-bit mask by overflowing a signed integer.

## Work and check

From the project root (the directory containing `courses/`):

```sh
node courses/memory-to-gc/lab.mjs start 08-mask
node courses/memory-to-gc/lab.mjs check 08-mask
```

Edit `work/memory-to-gc/08-mask/solution.go`. The compiling starter intentionally
fails the valid-input contract. The public tests include hand-derived masks,
word 63, invalid dimensions, mask bounds and inconsistent object states.
Read the named case and its input before repairing one rule. Keep the first
attempt; record assistance through the lab's `--help-used` option.

Before running, predict the selected words for three two-word objects with
`seen = 0b111`, `scanned = 0b010` and `pointerWords = 0b100111`. After checking,
design one case where the pointer mask is nonempty but the result is empty.
Explain which object-state rule suppresses those loads.

The function is a model of selection, not a Go garbage collector or a hardware
instruction. A code pass checks these finite cases. Your explanation should
separately connect object selection, word positions and pointer metadata. If
you try a second implementation, compare correctness before timing it and keep
raw results. A packed representation need not be faster on your machine.
