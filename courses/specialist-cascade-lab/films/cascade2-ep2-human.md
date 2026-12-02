# Zoomed In & Blind (16x16 + 64x64 Pyramid)

Narration and on-screen text of `cascade2-ep2-human.mp4`, built by `films/build_cascade2_shorts.py`. The course files it shows are `films/cascade2-snippets.mjs` (SHA-256 fe09869d99de) and `model.mjs` (SHA-256 afdb0cff2c72).

**00:00**

Board p-402: 16x16 zoom sees zero.

Route hits a wall at column 44, 28 cells away.

*On screen [output]: Board p-402 (64x64) output: 16x16 zoom sees 0 hits and hits Wall at col 44 (28 cells away) -> CRASH.*

**00:11**

Coarse view blurs adjacent pin obstacles.

Pair both grids: 512 numbers, 8x smaller.

*On screen [code, answer]: Line 5 of films/cascade2-snippets.mjs (if (pinGap < 2 || wallAtCol44) detourSouth()) pairing Pin Zoom and Coarse View (256+256=512 vs 4,096, 8x smaller).*

**00:21**

Zoom catches pin gaps; coarse view catches column 44.

*On screen [output]: Split pyramid output: Pin Zoom 16x16 (Catches 1-cell pin gap) beside Coarse View 16x16 (Catches col 44 wall (28 away)).*

**00:29**

Fine: 6. Coarse: 7. Paired solves 12 in 0.15 ms.

*On screen [code+output]: 12-board suite result matching line 5 of films/cascade2-snippets.mjs: Fine only 6/12, Coarse only 7/12, Both grids 12/12 (100%) in 0.15 ms.*
