# Zero-Day Lab: Signed Headers to Bounded Guards

Inspect real Apple Silicon C11 binaries, **arm64** processor flags, struct memory maps, step-by-step **lldb** instruction traces, and branch-coverage audits without risking memory corruption. Every binary and script in this course is diagnostic and memory-safe: it computes planned byte counts, steps recorded hardware registers and bounded 32-byte structs, and tests all 65,536 16-bit headers with zero out-of-bounds writes.

Build a receiver with your coding agent. Start with a short delivery, check the guard you wrote, then decide which reader may open the accepted bytes. [Five-rung receiver project](AGENT-TRACK.md)


## Three ways in

1. **5-Step Interactive Studio:** Open `/zero-day-lab.html` (powered by `watch-poke.mjs`) to predict signed-header wraparound, `arm64` `b.gt` vs. `b.hi` flags, adjacent struct corruption, and branch-coverage gaps.
2. **Interactive Lessons (5 lessons):** Run `node lab.mjs inspect -4 0 64 65`, `sh native-lab/verify.sh`, and serve the 5-lesson reader (`public/index.html`) + Step 0–5 `lldb` register scrub bar (`bench/index.html`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a bounded binary receiver with your coding agent (`cd agent-track && node --test test/*.test.mjs`).

## Lessons

1. **The Negative Packet Header** (`lessons/01.md`): Predict what `if (len > 64) return 0;` returns for wire bytes `fc ff` (`len = -4`), then run `packet_gate` and `node lab.mjs inspect -4`.
2. **One Instruction Flip on Apple Silicon** (`lessons/02.md`): Disassemble `buggy_plan_copy` and `fixed_plan_copy` in `lldb`, trace `cmp w0, #0x40` and `NZCV` flags, and compare `gt` against `hi`.
3. **Struct Offsets and Stack Frame Maps** (`lessons/03.md`): Map `packet_frame_t` (`payload[8]`, `role_tag`, `status`) with `offsetof()` beside saved caller registers `x29` and `x30`.
4. **Branch Coverage and the 65,536-Input Proof** (`lessons/04.md`): Measure why happy-path tests hit only 1 of 4 branch edges, run a boundary mutator to reach 4 of 4, and verify `0` unsafe plans across every 16-bit input.
5. **Step-by-Step Stack Arena Scrub** (`lessons/05.md`): Scrub Steps 0–4 of a recorded `arm64` trace (`bench/lldb-traces.json`) across `diag_arena_t` (`32` bytes) and watch `0xaa` fill bytes cross offset `+0x08` on `csel ... gt` while `csel ... hi` leaves every field intact.

## Prerequisites and Tools

- Node 22 or newer for `lab.mjs`, `tools/figures.mjs`, the 5-lesson browser reader (`public/index.html`), and the interactive hex + `NZCV` + scrub-bar workbench (`bench/index.html`, served locally via `python3 -m http.server`).
- macOS on Apple Silicon (`arm64`) with Xcode Command Line Tools (`xcrun clang` and `xcrun lldb`) for `native-lab/`.
- Compile and verify the native C11 pack anytime with `sh native-lab/verify.sh` and `node lab.mjs check`.

## Grounding

The five lessons draw their mental models from *From Day Zero to Zero Day* (sink-to-source dataflow and coverage-guided discovery), *The Art of ARM Assembly* (`cmp` and `NZCV` condition codes), *Heavy Wizardry 101* (adjacent struct fields and saved frame layout), and *Building a Debugger* (live `lldb` symbol and DWARF inspection).

Original code uses MIT and original lesson prose and illustrations use CC BY 4.0, with Free to Learn attribution. See [License](LICENSE.md) for details.
