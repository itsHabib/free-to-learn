# Specialist Cascade Lab Act II Shorts (`ep1`, `ep2`, `ep3`)

Human-paced (`1080x1920`, `36s–42.5s`, `<= 16` non-caption words per frame, `>= 32%` silence, `<= 135` WPM speaking rate) portrait Shorts matching `courses/specialist-cascade-lab/` (Lessons 06–11 / Act II).

## Source Files

- `cascade2-snippets.mjs`: Compact 8-line runnable snippet file verified directly against `../model.mjs` (`committeeGate`, `scoreMultiScaleSpecialist`, `draftBusPlan`, `verifyPlanParallel`).
- `build_cascade2_shorts.py`: Sandbox-safe `2x` supersampled Pillow (`2160x3840 -> 1080x1920` LANCZOS on `#FAF8F4` cream) + Kokoro `af_heart` (`speed=0.95`, `trim_padding=True`) + serialized `ffmpeg` builder.

## Cut Inventory

1. `cascade2-ep1-human` (`ep1`): Why `94%` Confidence Still Crashes — shows board `c-201` crashing (`ERR_SIGNAL_RINGING`) despite `94%` single-router confidence, then catches `8/8` shifted crashes (`0` false alarms on `c-101`) in `0.2 ms` via a 3-view `2-to-1` vote gate (`variance >= 0.12`).
2. `cascade2-ep2-human` (`ep2`): Zoomed In & Blind — shows `16x16` zoom on `64x64` board `p-402` missing a column `44` wall `28` cells away while coarse pooling alone blurs `1`-cell pin gaps; pairing both `16x16` grids (`512` values, `8x` smaller) hits `12/12` (`100%`) in `0.15 ms`.
3. `cascade2-ep3-human` (`ep3`): `3.2` Seconds to `0.45` Seconds — compares sequential `8 x 400 ms` planning (`3,200 ms`) against `2 ms` speculative drafting + `1.5 ms` parallel verification on `plan-801`, keeping prefix `0..5` and repairing only step `6` (`445 ms`, `7.2x` faster).
