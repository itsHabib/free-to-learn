# `ftl` — Free to Learn Interactive Systems Studio & CLI (`v0.3.0`)

`ftl` is Free to Learn's single-binary, pure-stdlib Go 1.26 command-line studio (`CGO_ENABLED=0`, zero external dependencies, `< 6 MB` static binary, `< 5 ms` startup).

It ships **all 20 Free to Learn 3-part terminal certification packs** compiled directly inside the binary and indexes **all 43 Free to Learn courses** across <https://freetolearn.world>:

- **Truecolor Split-Pane Terminal Studio (`v0.3.0`):** `ftl` / `ftl dash`, `ftl viz <slug>` (live GPU, lattice/ML-KEM, Raft, 3D frustum, and lock-free ring visualizers), and `ftl watch <slug>` (`< 30 ms` on-save pixel & invariant diff loop).
- **`100` zero-jargon first-principles modules** (`ftl learn <slug>` — real-world stakes, ASCII state geometry, `<= 6`-line productive prediction failures, 1-variable flips, and cross-domain transfer checks).
- **`240` multi-constraint scenario & trade-off questions** (`ftl exam <slug> --part a` — `12` production scenario questions per course, deterministically graded via AES-256-GCM anti-spoiler envelopes).
- **`60` progressive SHA-256 tamper-locked practical labs** (`ftl exam <slug> --part b` / `ftl jam <slug> --case 1|2|3` + `ftl verify` — progressing from Core Mechanism to Fault Diagnosis to multi-function Application Capstone Labs).
- **`60` BYO-Agent open-ended design, incident-autopsy & transfer challenges** (`ftl exam <slug> --part c [--examiner-rubric]`).
- **`43-course` unified catalog & local repo discovery** (`ftl catalog` / `ftl list --all` / `ftl info <slug>`).
- **Local mastery tracking** (`~/.ftl/progress.json`, overridable via `FTL_HOME`) and **1-command agent skill installation** (`ftl skill install` for Claude Code, Codex, Antigravity, and Cursor).

Live interactive browser courses: <https://freetolearn.world>

## Install

### Homebrew (macOS & Linux)

```sh
brew install itsHabib/tap/ftl
ftl skill install
```

### Prebuilt Binary Installer (macOS & Linux)

```sh
curl -fsSL https://github.com/itsHabib/free-to-learn/releases/latest/download/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
ftl skill install
```

### Go 1.26+ (`CGO_ENABLED=0`, zero external dependencies)

```sh
go install github.com/itsHabib/free-to-learn/cli/cmd/ftl@latest
export PATH="$(go env GOPATH)/bin:$PATH"
ftl skill install
```

### Build From Local Checkout

```sh
cd cli
make build
./dist/ftl version
```

> **Note:** `ftl`, `ftl dash`, `ftl viz`, `ftl learn`, `ftl exam --part a|c`, and `ftl catalog` run with zero external runtimes. `ftl verify` and `ftl watch` execute `.mjs` Practical Lab verification suites using local Node.js 20+.

## Quickstart Commands

```sh
# 1. Launch the interactive Truecolor Split-Pane Studio (or render a snapshot)
ftl
ftl dash --select tiny-gpu
ftl viz post-quantum-cryptography
ftl watch tiny-gpu

# 2. Browse the 20 embedded 3-part certification packs or all 43 catalog courses
ftl list
ftl catalog
ftl info rule-lab-masterclass

# 3. Study guided zero-jargon first-principles modules (5 modules per course)
ftl learn one-file-world --module 1
ftl learn one-file-world --complete 1

# 4. Part A: 12-Question Scenario & Trade-Off Exam (>= 10/12 = >= 80% pass)
ftl exam rule-lab-masterclass --part a
ftl exam rule-lab-masterclass --part a --submit B,C,A,D,B,A,D,C,A,C,D,B

# 5. Part B: 3 Progressive Practical Application Labs (SHA-256 tamper-locked)
ftl jam raft-consensus-lab --case 1
ftl verify --dir ./ftl-jam-raft-consensus-lab-case-1

# 6. Part C: Open-Ended Design, Failure-Autopsy & Cross-Domain Transfer Exam
ftl exam tiny-gpu --part c
ftl exam tiny-gpu --part c --examiner-rubric
ftl exam tiny-gpu --part c --complete

# 7. Track certification progress, verify local environment & install BYO-Agent SKILL.md
ftl status
ftl doctor
ftl skill install
```

## Deterministic Anti-Spoiler & Tamper-Guard Architecture (`$0.00` Server Cost)

- **Anti-Spoiler Seal (`embed.go` + `part_a.sealed`):** Plaintext Part A grading keys (`part_a_grading.json`) and Part B reference solutions (`reference_solution.mjs`) are excluded from `//go:embed` globs so inspecting embedded assets or running `strings` on the compiled `ftl` binary never spoils answers during study.
- **Fail-Closed Verification (`ftl verify`):** Validates canonical SHA-256 digests from the binary against workspace test files (`exit 3` on tamper), stages `solution.mjs` into an isolated temporary workspace, blocks external/filesystem imports, freezes `node:assert` and `process.exit` via preload guard, and verifies exact `[INV-1..N]` invariant output in `< 250 ms`.

## Build, Test & Cross-Compile Release Archives

```sh
cd cli
make test
make build

# Cross-compile darwin/arm64, darwin/amd64, linux/amd64, linux/arm64, windows/amd64 + checksums.txt
make release
```

## License

CLI Go code is MIT — see [LICENSE](LICENSE). Embedded Free to Learn course modules, scenario exams, and lab prompts are licensed under CC BY 4.0 — see [CONTENT-LICENSE](../CONTENT-LICENSE).
