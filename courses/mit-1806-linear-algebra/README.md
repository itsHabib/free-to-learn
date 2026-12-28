# MIT 18.06 Linear Algebra · Class 01: The Geometry of Linear Equations

Reusable compiler and Google AI Studio voice mastering pipeline for **Free to Learn: The University of the Future** (`#FAF8F4` 60 fps Living Chalkboard seminars with Pause-and-Touch-Anywhere geometry, Socratic spoken cold-call branches, live Board TA, 250 ms isolated Blob Web Worker problem sets, and CSPRNG + SHA-256-CTR sealed Oral Vivas).

## Architecture

- `specs/seminar_spec_1806_01.json` — Declarative course & chalkboard choreography spec for **MIT 18.06 Linear Algebra · Class 01** (*"The Geometry of Linear Equations: Matrices as Space Transformers & When Dimensions Collapse"*). Add new specs (e.g. `seminar_spec_1806_02.json`, `seminar_spec_1802_01.json`, `seminar_spec_65840_01.json`) to compile future classes declaratively.
- `voice_studio.py` — Synthesizes 100% genuine Google AI Studio (`gemini-3.8-flash-tts`) professor voice clips, enforces the Teaching-Craft Spoken Audio Law (zero equations, digits, subscripts, brackets, or code identifiers read aloud), shapes 18 ms raised-cosine onset/release edges, masters `.m4a` clips to `-16.0 ± 0.18 LUFS`, and emits synchronized `.vtt` caption tracks.
- `templates/seminar.css` & `templates/seminar_runtime.js` — Responsive `#FAF8F4` paper chalkboard UI (`>= 44x44px` touch targets, `0px` overflow at `390x844` and `1440x900`), 60 fps 2D/3D canvas engine, Socratic TA drawer, 250 ms Blob Worker runner, and pure-JS FIPS 180-4 SHA-256-CTR sealed Viva decryptor.
- `compile_seminar.py` — Compiles spec + audio manifest into `dist/<slug>/` and stages byte-for-byte identically to `sites/free-to-learn/live/courses/mit-1806-linear-algebra`.

## Build & Verify

```bash
export COPYFILE_DISABLE=1
python3 voice_studio.py --spec specs/seminar_spec_1806_01.json --out-dir dist/university-1806-class1 --cache-dir cache/stems
python3 compile_seminar.py --spec specs/seminar_spec_1806_01.json --dist dist/university-1806-class1 --stage sites/free-to-learn/live/courses/mit-1806-linear-algebra
python3 -m unittest tests/test_seminar_gates.py -v
node tests/verify_webkit_1806.mjs
```
