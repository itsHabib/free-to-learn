# Create a Course Like Free to Learn (Teach to Fish)

Every interactive course on [freetolearn.world](https://freetolearn.world) is built with the same open-source direct-teaching loop: **concrete real-world stakes, zero stand-in parables, execution-locked state diagrams, productive prediction failure, and isolated `Blob` Web Worker labs**.

You can create, verify, cold-read, and ship your own offline-ready `#FAF8F4` interactive course in **two ways**:

1. **In your browser (zero install):** Open the interactive **Teach to Fish — Course Creator Studio** ([freetolearn.world/teach-to-fish.html](https://freetolearn.world/teach-to-fish.html), source in [`courses/teach-to-fish-studio/`](courses/teach-to-fish-studio)), pick a working preset (*Systems Ring Buffer*, *Consensus Quorum*, or *Blank Starter*), edit the hook, SVG diagram, and 6-line worker lab, watch the Live Anti-Slop Scorecard grade your draft in real time, and export a standalone `.html` or `.zip` bundle.
2. **In your terminal or coding agent (`ftl v0.7.0`):** Use our single-binary, pure-stdlib Go CLI (`CGO_ENABLED=0`, zero external dependencies) and the bundled `ftl-course-creator` agent skill.

---

## 5-Minute Terminal Quickstart (`ftl v0.7.0`)

Install `ftl` and wire the `ftl` + `ftl-course-creator` skills into Claude Code, Codex, Antigravity, or Cursor:

```sh
brew install itsHabib/tap/ftl
ftl skill install
```

Create, verify, compile, cold-read, and live-preview your first course:

```sh
# 1. Scaffold a declarative course (book-lab or 3-Tab chalkboard-seminar)
ftl author init ring-buffer-lab --template book-lab
# Or a 3-Tab Living-Chalkboard seminar with 9-language localization scaffold:
# ftl author init linear-collapse --template chalkboard-seminar --locales

# 2. Run the Direct-Teaching Anti-Slop Compiler Gate (< 20 ms static + worker check)
ftl author check ring-buffer-lab

# 3. Compile into a 100% standalone, offline-ready #FAF8F4 interactive HTML course
ftl author build ring-buffer-lab --out ring-buffer-lab/dist --locales

# 4. Emit a zero-rationale Blind Cold-Reader & Held-Back Transfer-Test Packet
ftl author cold-read ring-buffer-lab --out ring-buffer-lab/cold-read

# 5. Live-reload local preview in your browser
ftl author serve ring-buffer-lab --port 8765
```

---

## What `ftl author check` Enforces Automatically

Every Free to Learn course clears four non-negotiable engineering craft gates before anyone publishes it:

| Gate | What It Checks | Why It Matters |
| --- | --- | --- |
| **1. Course Front Door** | Plain-English stakes pitch, concrete *"What You Will Build"*, architecture territory map (`>= 2` nodes), and **exactly one** unified `<ol class="ns-toc-list">` TOC. | Learners never get cold-dropped into an unexplained widget without knowing what machine they are building. |
| **2. Anti-Parable & Prose Budget** | Flags consumer parables/riddles (*"Imagine a coffee shop..."*, *"In modern systems..."*); requires concrete system state + prediction within **`<= 120` words** (`<= 180` words max continuous stretch). | Visuals, state traces, and runnable invariants beat walls of prose every time. |
| **3. Zero Slop, Zero `'unsafe-eval'`, Clean Audio** | Bans elementary arithmetic MCQs, raw leaked Markdown backticks in HTML, `eval(` / `new Function(` / `'unsafe-eval'` (enforces isolated `Blob` Web Worker execution), and spoken formulas or `camelCase` / `snake_case` code identifiers in optional audio scripts. | Keeps browser labs safe offline under strict CSP and keeps narration focused on human intuition instead of reading syntax aloud. |
| **4. Answerability & Deterministic Worker Cases** | Verifies **100%** of end-of-chapter guide-question concepts were taught earlier in the chapter, requires `>= 6` deterministic test cases, and executes both `starter.js` (must **fail `>= 1` case** for productive failure) and `solution.js` (must **pass 100%**). | Prevents broken starters that pass by accident and guarantees every guide question is earnable from the chapter itself. |

---

## Never Self-Grade: Run a Blind Cold-Read & Transfer Check

Passing the compiler gate is the mechanical floor, not the finish line. Before sharing a course:

1. Run `ftl author cold-read <dir>`.
2. Hand **only** `cold-read/cold-read-packet.md` and `cold-read/report.schema.json` to a fresh AI agent session or a colleague who has never seen your notes. Keep `cold-read/author-key.private.json` private.
3. Verify three things in their returned report:
   - They caught the planted control word (proving they read carefully, not skimming),
   - They hit **`0` undefined terms** across your actual lesson, and
   - They accurately predicted **both the buggy and fixed outcomes** on the held-back transfer input.

If the blind reader misses the transfer prediction, tighten your worked trace or diagram, re-run `ftl author check` and `ftl author build`, and test again with a fresh reader.

---

## Turn Any Paper, Codebase, or Lecture Into a Course With Your Coding Agent

Once you run `ftl skill install`, your coding agent (Codex, Claude Code, Antigravity, or Cursor) automatically receives `ftl-course-creator/SKILL.md`. Point it at any RFC, paper, or GitHub repo and ask:

> *"Use `ftl-course-creator` to turn this protocol/module into a 3-chapter interactive Free to Learn course, verify it with `ftl author check`, build the offline HTML, and run a blind cold-read transfer check in a fresh subagent."*

## License

- Course compiler & studio code: MIT (`cli/LICENSE`).
- Published Free to Learn course content: CC BY 4.0 (`LICENSE.md`).
