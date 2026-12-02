# Why 94% Confidence Still Crashes

Narration and on-screen text of `cascade2-ep1-human.mp4`, built by `films/build_cascade2_shorts.py`. The course files it shows are `films/cascade2-snippets.mjs` (SHA-256 fe09869d99de) and `model.mjs` (SHA-256 afdb0cff2c72).

**00:00**

On a circuit board, glare shifts 3 cells.

One wire router claims 94% confidence — and shorts out.

*On screen [output]: Circuit board c-201 output from model.mjs: Wire Router: 94% -> SHORTS OUT (wire short).*

**00:10**

Three views split 2 to 1.

Variance 0.224 hits 0.12, escalating to backup.

*On screen [code, answer]: Line 3 of films/cascade2-snippets.mjs (variance >= 0.12 -> ESCALATE TO BACKUP) with 3-view vote (Row/Col: North, Gap Check: North, Symmetry: South) and 2-to-1 split (0.224).*

**00:21**

Clean c-101 votes 3-to-0: 0.002.

*On screen [output]: Vote comparison output: c-101 Clean (3-to-0, 0.002) vs c-201 Shifted (2-to-1, 0.224).*

**00:29**

That 0.2 ms check catches 8 of 8 crashes, zero false alarms.

*On screen [code+output]: Line 3 of films/cascade2-snippets.mjs (if (variance >= 0.12) escalate()) with result: 8/8 caught, 0 false alarms in 0.2 ms.*
