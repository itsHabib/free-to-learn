# Five decisions at a parcel desk

Four domestic parcels and one customs parcel need stamps. The Fast sorter handles a domestic parcel in one second. The Senior planner takes three seconds to review a parcel and can check customs paperwork. Which parcels need that review? Each film runs 38 seconds. Its title links to a transcript that describes the pictures as well as the spoken words.

| Part | Film | Decision |
| --- | --- | --- |
| 1 | [Who needs a review?](part-01-giant-brain-bottleneck/transcript.md) | Which of five parcels needs a planner review? |
| 2 | [Would you stamp this return?](part-02-overconfident-small-specialist/transcript.md) | Should a 99% domestic guess go onto an overseas return? |
| 3 | [Can the desk afford the stamp?](part-03-hard-invariant-guardrails/transcript.md) | When must the wallet be checked again? |
| 4 | [Has the Fast sorter seen this parcel?](part-04-data-leakage-mirage/transcript.md) | Can remembering a parcel number pass tomorrow's test? |
| 5 | [Which sorter keeps the belt running?](part-05-end-to-end-replay-bakeoff/transcript.md) | How many deliveries does each method actually finish? |

Change an input in the [local browser studio](../../../../sites/free-to-learn/live/specialist-cascade-lab.html) or follow the [coding project guide](../../AGENT-TRACK.md) to build a cascade and check a fresh replay.

## Play and rebuild

The H.264/AAC masters for Parts 1–4 live under `/Volumes/SANDISK-APFS/door-scratch/c6-cascade-renders/rev2/`. The revised Part 5 master lives under `/Users/mh/dev/handoffs/slot61-c6-rev5/`. Each part's `metrics.json` gives the path within its render directory and the SHA-256 of the exact cut. Each `short.vtt` matches the English captions burned into that master.

From this directory, run the following with Python 3.12, Pillow, FFmpeg, ffprobe and Node available. On the production Mac, the Python with Pillow is `~/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3`. The builder opens a new timestamped scratch directory on every run. On the shared Mac, acquire the fleet render lock at `/Volumes/CLAUDE-WORK/.locks/headless-chrome` before running the builder and release it when the builder exits.

```sh
python3 build.py --scratch /path/to/render-directory 5
python3 examples.py
```

`PIP_PYTHON` selects the local Kokoro interpreter. `KOKORO_TOOLING` selects its directory containing `lib/`, `kokoro.onnx` and `voices.bin`. The renderer uses Ivy's local `pip_speech.py`, Pip's synthetic `af_heart` voice and original illustrations. The [Barlow fonts](../../../tiny-gpu/films/fonts/barlow-license.txt) are licensed under the SIL Open Font License. No music or external footage is used.

## What the figures measure

The [parcel simulation](examples.py) uses synthetic cases. In Part 1, five reviews occupy the Senior planner for fifteen seconds. Sending four domestic parcels to the Fast sorter leaves a single three-second customs review. In Part 2 the intentionally faulty Fast sorter always stamps a return domestic with 99% confidence. In Part 3 the check runs before the guess and again against the total price. The metrics include the local runtime of the latter check.

Part 4 runs the same memory rule on two different splits of the same scans. In Part 5, training fixes each policy before the six-parcel replay. A zone lookup picks the most common route in the zone, a one-question tree examines parcel size, and a trained sorter checks size and glass together. A wrong chute choice jams that policy's belt and stops its later deliveries. The three totals describe this batch.

Each build probes both stream durations, fully decodes each master and extracts the opening and a phone-width frame from each of the eight spoken cues. Part 2 also keeps the frame at 22 seconds. Part 5 keeps the last frame before 19 seconds and the comparison at 19.8 seconds. It records both the time deliberately left between lines and time measured from the encoded audio below −40 dB for at least 300 ms.

## Review evidence

Each part’s `metrics.json` identifies the master and caption track by SHA-256. In the render folder, `phone-frames/` contains images decoded from the master and `cold/reader/` contains the blind reader packet. The [parcel desk verification record](../../course-qa/parcel-desk/verification.md) covers the Studio, project and films.

A blind reader's observations apply to the exact cut they saw. Compare hashes before using a recorded verdict. To meter a revised cut, use its master together with the corresponding captions and transcript.

```sh
python3 ../../../../scripts/course-video/cutmeter.py \
  part-01-giant-brain-bottleneck/short.vtt \
  part-01-giant-brain-bottleneck/transcript.md \
  --video "$MASTER" --short
```

The original opening observations, whole-film answers and held-back cases are under `rev2/readers/`. Each part’s `cold-read.json` and `cutmeter.json` name the cut that reader saw.
