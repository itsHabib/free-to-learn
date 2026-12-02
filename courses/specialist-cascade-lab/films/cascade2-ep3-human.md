# 3.2 Seconds to 0.45 Seconds (Speculative Verify)

Narration and on-screen text of `cascade2-ep3-human.mp4`, built by `films/build_cascade2_shorts.py`. The course files it shows are `films/cascade2-snippets.mjs` (SHA-256 fe09869d99de) and `model.mjs` (SHA-256 afdb0cff2c72).

**00:00**

Planning 8 wires one by one takes 3.2 seconds.

*On screen [output]: plan-801 sequential output: 8 bus wires at 400 ms each = 3,200 ms (3.2 s).*

**00:07**

A fast model drafts all 8 in 2 ms.

Verify all 8 at once in 1.5 ms.

*On screen [code, answer]: Lines 6 to 7 of films/cascade2-snippets.mjs: Fast 2 ms model draftBusPlan(job) and verifyPlanParallel(draft) (1.5 ms) checking all 8 at once.*

**00:18**

Steps 0..5 pass; step 6 flags a crossing.

*On screen [output]: 8-step verification output: steps 0..5 green (Prefix 0..5 pass), step 6 red (Step 6: wire crossing).*

**00:25**

Keep 0..5, fix 6, keep 7: 445 ms, 7.2x faster.

*On screen [code+output]: Lines 6 to 7 of films/cascade2-snippets.mjs spliced result: steps 0..5 green, step 6 repaired, step 7 Checked OK; 2 ms draft + 400 ms fix + 43 ms check = 445 ms (7.2x faster).*
