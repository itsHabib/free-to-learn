---
name: ftl-course-creator
description: Turn any technical paper, open-source codebase, RFC, or university lecture into a verified, offline-ready Free to Learn interactive course using `ftl author init -> check -> build -> cold-read -> serve`. Enforces the Crafting Interpreters Front Door, zero-parable openings (<=120w), <=180w prose stretches, productive prediction failure, isolated Blob Web Worker labs (zero unsafe-eval), guide-question answerability, and blind cold-reader transfer verification.
---

# Free to Learn Course Creator (`ftl-course-creator`)

Use this skill whenever someone asks you to turn a technical paper, codebase, protocol RFC, or university lecture into a standalone interactive `#FAF8F4` Free to Learn course using `ftl v0.7.0`.

## The 5-Step Course Compiler Loop

```sh
# 1. Scaffold a declarative course (book-lab or 3-Tab chalkboard-seminar)
ftl author init <slug> --template book-lab          # or --template chalkboard-seminar [--locales]

# 2. Author course.json + chapters/01/{lesson.md,starter.js,solution.js,cases.json}

# 3. Run the Direct-Teaching Anti-Slop Compiler Gate (< 20 ms static + deterministic worker check)
ftl author check <dir>

# 4. Compile into a 100% standalone, offline-ready #FAF8F4 interactive browser course
ftl author build <dir> --out <dir>/dist

# 5. Emit a zero-rationale Blind Cold-Reader & Held-Back Transfer-Test Packet
ftl author cold-read <dir> --out <dir>/cold-read

# 6. Live-reload local preview in browser
ftl author serve <dir> --port 8765
```

## Non-Negotiable Direct-Teaching Craft Bar

1. **Mandatory 3-Part Course Front Door (Zero Cold-Drops):**
   - **Why Build This (`stakes_pitch` + `production_context`):** Open directly with the real-world failure and where this machine runs in production. Never open with throat-clearing (*"In modern systems..."*).
   - **What You Will Build (`what_you_will_build`):** Name the exact working mechanism the learner will assemble and verify.
   - **System Territory Map + Unified TOC:** Provide `>= 2` concrete pipeline nodes so `ftl author build` renders one phone-legible architecture SVG and **exactly one** unified `<ol class="ns-toc-list">` Table of Contents.
2. **Zero-Parable Opening (`<= 120` Words) & Short Prose Stretches (`<= 180` Words):**
   - Never open with consumer stand-in parables or riddles (*"Imagine a coffee shop..."*, *"Picture a waiter..."*).
   - Drop straight into concrete system state and a diagnostic failure within **`<= 120` words** before the learner predicts or interacts.
   - Keep every continuous prose section **`<= 180` words** and walk through one concrete worked state trace before asking the learner to edit code.
3. **Productive Prediction Failure & Isolated `Blob` Worker Labs (Zero `'unsafe-eval'`):**
   - Never write toy arithmetic MCQs (*"If 50 ms = 2 frames, how many frames is 100 ms?"*).
   - Every lab must ship a realistic **`<= 6–12`-line** buggy `starter.js` that **fails at least 1 of `>= 6` deterministic test cases** and a pure `solution.js` that **passes 100% of cases**.
   - Never use `eval(`, `new Function(`, or `'unsafe-eval'`. `ftl author build` executes learner code exclusively inside an isolated `Blob` Web Worker with a `250 ms` timeout.
   - Never leak raw Markdown backticks (`` `...` ``) into compiled HTML text.
4. **Spoken Audio Hygiene (Optional Narration Scripts):**
   - If you include `audio_script` lines for companion videos or voiceovers, **never read arithmetic, formulas, equations, or `camelCase` / `snake_case` code identifiers aloud**. Audio delivers stakes, visual intuition, and engineering takeaways; leave syntax to the interactive browser lab.
5. **100% Guide-Question Answerability & Independent Blind Cold-Read:**
   - Every `required_terms` entry in `guide_questions` must be explicitly taught and demonstrated earlier in that chapter.
   - **Never self-grade your own lesson.** Run `ftl author cold-read <dir>`, hand **ONLY** `cold-read-packet.md` and `report.schema.json` (never `author-key.private.json` or `solution.js`) to a fresh-context subagent or colleague, and verify:
     - `0` undefined terms (excluding the planted control word, which proves careful reading),
     - accurate plain-English mechanism explanation, AND
     - correct prediction of BOTH the buggy and fixed outcomes on the held-back transfer input!
   - If the blind reader misses the transfer prediction or flags an undefined term, revise the chapter, re-run `ftl author check` + `ftl author build`, and re-test with a fresh reader.
