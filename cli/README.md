# Free to Learn for Windows and Mac

You tap twice before a radio needle stops moving. It jumps to a station you never reached. In the local school you can pause the dial, inspect one JavaScript function, and see what happens when two small AI models try the same idea on a concert spotlight.

## Open this edition

Use the local Studio archive with the `School` folder for the full collection. An older installed program can have different commands. Check the ZIP against the supplied checksum, extract the whole folder and use the executable beside `School`. The builds are unsigned. Only run them where permitted.

For Windows, use Settings → System → About. Choose `windows_amd64` for x64 or `windows_arm64` for a 64-bit ARM processor. In File Explorer, open the folder with `ftl.exe`, type `powershell` in its address bar and press Enter.

```powershell
.\ftl.exe version
.\ftl.exe play school
```

On Mac, choose About This Mac. Use `darwin_arm64` for an Apple chip or `darwin_amd64` for an Intel processor. In Terminal, type `cd` followed by a space, drag the extracted folder in, then press Return.

```sh
./ftl version
./ftl play school
```

Keep the player open. Ctrl+C stops it. The printed address opens in your browser. For a quick look you can also open `School/index.html` directly. A few code checkers require the player. Direct files and the local address can keep different browser notebooks.

## A first job for a small model

You want a tab to change direction without jumping. The model only needs to decide where the next slide starts. At 40% of a move from 10 to 110 px the line has reached 50. Starting at 110 would skip 60 px.

In the extracted Studio folder, open PowerShell on Windows. On Mac replace `.\ftl.exe` with `./ftl` in Terminal.

```powershell
.\ftl.exe tips "switch tabs mid slide" --pattern
.\ftl.exe example radio-dial --file HANDOFF.md
.\ftl.exe play jobs
```

`tips "switch tabs mid slide" --pattern` finds one example and prints the rule, working code, expected output and a different use. If several lessons tie, describe what went wrong more precisely or pick an ID with `example radio-dial --pattern`. Add `--json` for the ID and the exact example text. `HANDOFF.md` includes the task and that rule in one message. Paste just that message into a fresh chat. In the concert guide, use **Give one job to an agent** to get a practice ZIP and see which lines to keep. Check both 40% and 70%. The jumps should be zero.

Use `branch-posters` to combine edits and `night-tram` to make a game move consistently at different frame rates. For a cluttered app, use `moonrise` to decide which time a singer needs first. These four examples include `HANDOFF.md` and `workshop.html`. To see what two branches mean, stop the player with Ctrl+C, then run `.\ftl.exe play git`.

For an existing project, choose **Agent guide → Use in my project** on any example. Describe one change and one check. Copy the preview into the chat you chose. Keep private code out of it.

## Borrow one of 42 examples

Open `School/tools.html` for a task you can copy into an agent chat. In a second terminal in the same folder, use `.\ftl.exe` in PowerShell or `./ftl` on Mac in place of `ftl` below.

```sh
ftl tips "animation jump"
ftl example radio-dial --pattern
ftl example radio-dial --file SKILL.md
ftl example radio-dial --file rule.js
ftl example radio-dial --file NEXT.md
ftl example radio-dial --out "$HOME/first-dial"
ftl example radio-dial --edited --out "$HOME/changed-dial"
```

Choose fresh folder names outside a managed installation. Open the copies’ `index.html` files. In the changed version, the needle reaches 100 MHz at 400 milliseconds. **Old target** jumps 6 MHz and **Live needle** jumps zero. To try the same idea on stage, open **Follow the solo** in the school or stop your player and run `ftl play spotlight`. One direction can pass while the other fails.

When a page feels cluttered, try `ftl tips "visual hierarchy" --pattern`. The photographer needs to leave by 7:42 pm. At the lookout, the same information should draw their eye to setup at 8:06 pm. `ftl example moonrise --file NEXT.md` applies the idea to a concert.

Describe a symptom in your own words. Try `ftl tips "my camera lags behind when i turn"` or `ftl tips "soft shadows"`. Each of the 42 examples has a `NEXT.md` assignment. After trying the radio, borrow its rule for a concert guide. The underline should stay at 50 pixels when a tap interrupts the first slide at 40%. Try 70% as well.

Run `ftl play cinema` to use the radio rule on a real day selector. Book one of the last two tickets for your friends. Try a real AI reply and split the count, sign, selected time and moving underline between writers. Open **Get project** for a complete practice folder and the six jobs, including the lead and reviewer.

For a game, use `ftl play midnight`. Watch two taps and compare the courier’s catch with the displayed score. **Get project** includes the starter files and separate instructions for two helpers. Try `ftl example lantern-hop --file rule.js` to see how one earlier game saved a jump. Keep the folder for your own copy outside the installation.

`ftl mcp --inspect` lists the local tools and what they can change. For read-only example lookup, call `ftl_examples` once with `{"query":"animation jump","file":"PATTERN.md"}`. For a known example use `{"id":"radio-dial","file":"PATTERN.md"}`. A listed `HANDOFF.md` gives a complete small job through the same tool. A one-off lookup needs no agent configuration. See [the agent guide](skills/ftl/SKILL.md) for optional setup and the teaching commands.

## Inside the program

The core terminal app and Studio share a 48-course catalog. 25 packs include five guided modules each, 300 Part A questions in total, 75 Part B labs, and 75 Part C challenges. The school browser and terminal exercises have different scopes. Use `ftl list` for embedded packs, `ftl catalog` for all entries and `ftl packs --status` for sizes. `ftl dash`, `ftl viz` and `ftl watch` show terminal diagrams and changes as you edit.

Use `ftl practice agent-team --question 1` to try the first of 24 decisions. Interface Studio has 12. Practice keeps tries and help separate from mastery. `ftl status agent-team` reports practice after the first submission.

This edition uses `practice.json` for attempts and `progress.json` for mastery under `~/.ftl` or `FTL_HOME`. With preview records, run this edition's `ftl status` before an earlier player uses the same folder. Use this edition alone to record practice after the switch. If both copies have different new answers, keep both files. Use separate `FTL_HOME` folders for the two editions. Stop the programs before backing up the whole folder. Reset commands can remove data. Use this edition for resets so both files are covered. A reset interrupted between writes may leave one file unchanged.

## Pair a browser lab with a terminal lesson

Use the Studio archive for the browser commands. Both local builds include the terminal lessons. A previously released binary can have an earlier catalog. Run `ftl list` to check yours.

| Start here | Browser | Terminal |
| --- | --- | --- |
| Lead two agents on a ticket problem | `ftl play agent-team` | `ftl learn agent-team` |
| Follow a fox across screens | `ftl play interface-studio` | `ftl learn interface-studio` |
| Predict which board will touch the water first | `ftl play ocean` | `ftl learn ocean-lab` |
| Decide when to pay for another clue | `ftl play workshop` | `ftl learn specialist-cascade-lab` |
| Settle a photo finish when the screens disagree | `ftl play replay-booth` | `ftl learn replay-booth` |
| Explain why a school of fish changed course | `ftl play living-coast` | `ftl learn living-coast` |

Use `--socratic` with `ftl learn` to pause before the explanation.

## Install the core CLI

The following routes are for the public core program. Use the local ZIP above for this school preview.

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

## Create Your Own Course (`ftl author`)

Scaffold, verify, compile, blind cold-read, and preview your own offline-ready `#FAF8F4` interactive course (isolated `Blob` Web Worker, zero `'unsafe-eval'`) with the built-in Teach to Fish authoring engine:

```sh
ftl author init ring-buffer-lab --template book-lab
ftl author check ring-buffer-lab
ftl author build ring-buffer-lab --out ring-buffer-lab/dist --locales
ftl author cold-read ring-buffer-lab
ftl author serve ring-buffer-lab --port 8765
```

`ftl skill install` installs both `ftl` and `ftl-course-creator` skills into Claude Code, Codex, Antigravity, or Cursor. See [CREATE-A-COURSE.md](../CREATE-A-COURSE.md) and the zero-install browser studio at <https://freetolearn.world/teach-to-fish.html>.

## Quickstart Commands

```sh
# 0. Create, check, build, cold-read, and preview your own interactive course
ftl author init ring-buffer-lab --template book-lab
ftl author check ring-buffer-lab
ftl author build ring-buffer-lab --out ring-buffer-lab/dist --locales
ftl author cold-read ring-buffer-lab
ftl author serve ring-buffer-lab --port 8765

# 1. Launch 60fps interactive Truecolor physics playgrounds (v0.4.1)
ftl play decision-cascades
ftl play tiny-gpu
ftl play raft-consensus-lab
ftl play tcp-bbr-lab
ftl play post-quantum-cryptography

# 2. Connect the zero-config built-in MCP server to your coding agent (v0.4.0)
claude mcp add ftl -- ftl mcp
ftl skill install --mcp
ftl mcp --inspect

# 3. Launch the interactive Truecolor Split-Pane Studio & inspect binary/pack sizing
ftl
ftl dash --select tiny-gpu
ftl packs --status
ftl watch tiny-gpu

# 4. Browse 25 embedded packs or all 48 catalog courses
ftl list
ftl catalog
ftl info rule-lab-masterclass

# 5. Study guided zero-jargon first-principles modules (5 modules per course)
ftl learn one-file-world --module 1
ftl learn one-file-world --complete 1

# 6. Part A: 12-Question Scenario & Trade-Off Exam (>= 10/12 = >= 80% pass)
ftl exam rule-lab-masterclass --part a
ftl exam rule-lab-masterclass --part a --submit B,C,A,D,B,A,D,C,A,C,D,B

# 7. Part B: 3 Progressive Practical Application Labs (SHA-256 tamper-locked)
ftl jam raft-consensus-lab --case 1
ftl verify --dir ./ftl-jam-raft-consensus-lab-case-1

# 8. Part C: Open-Ended Design, Failure-Autopsy & Cross-Domain Transfer Exam
ftl exam tiny-gpu --part c
ftl exam tiny-gpu --part c --examiner-rubric
ftl exam tiny-gpu --part c --complete

# 9. Track certification progress, verify local environment & install BYO-Agent SKILL.md
ftl status
ftl doctor
ftl skill install
```

## Deterministic Anti-Spoiler & Tamper-Guard Architecture (`$0.00` Server Cost)

- **Anti-Spoiler Seal (`embed.go` + `part_a.sealed`):** Plaintext Part A grading keys (`part_a_grading.json`) and Part B reference solutions (`reference_solution.mjs`) are excluded from `//go:embed` globs so inspecting embedded assets or running `strings` on the compiled `ftl` binary never spoils answers during study.
- **Fail-Closed Verification (`ftl verify`):** Validates canonical SHA-256 digests from the binary against workspace test files (`exit 3` on tamper), stages `solution.mjs` into an isolated temporary workspace, blocks external/filesystem imports, freezes `node:assert` and `process.exit` via preload guard, and verifies exact `[INV-1..N]` invariant output in `< 250 ms`.

## Build, Test & Cross-Compile Release Archives

With the prepared school folder, run `python3 packaging/release/studio.py --school /path/to/School /path/to/new-output` from the checkout root. This creates Studio ZIP files for the selected platforms. The older four-lab profile uses the command below.

### Studio

From the checkout root, use Go 1.26 and Python 3.9+ with a prepared directory of course files. Include `ocean/index.html` and `workshop/index.html` with their assets. The optional `replay-booth` and `living-coast` folders follow the same convention. Review those directories before packaging. Use an empty or new output folder.

```sh
packaging/release/build-studio.sh "/path/to/labs" "/path/to/archives"
```

The builder uses `CGO_ENABLED=0 go build -tags studio` for x64 and ARM64 on Windows, macOS and Linux. It produces ZIPs for Windows, tarballs for macOS and Linux, a local PowerShell installer, a Windows rehearsal script and SHA-256 checksums. Set `FTL_TARGETS='windows_amd64 windows_arm64'` to build just the Windows pair. Use `FTL_VERSION`, `FTL_COMMIT` and `FTL_BUILD_DATE` to pin build metadata. These are local, unsigned artifacts.

```sh
cd cli
go test -tags studio ./...
go vet -tags studio ./...
# Set GOOS to windows, darwin or linux and GOARCH to amd64 or arm64.
GOOS=windows GOARCH=arm64 CGO_ENABLED=0 go build -tags studio -o ./dist/ftl.exe ./cmd/ftl
```

For a full rehearsal with a four-lab ZIP, see [Optional Windows rehearsal](STUDIO.md#optional-windows-rehearsal). For the installer checks alone, run `.\packaging\windows\installer.test.ps1 -Archive 'path to the matching Studio ZIP'` from the checkout root. The test uses a temporary profile directory and never runs the packaged executable. Separately, confirm that the edition, browser, terminal controls, replay updates and progress work on the target PC.

### Core

Run `go test ./...` and `go test -tags studio ./...` from `cli/`. The learner tree verifies every sealed key, starter and locked suite. The new packs keep author corrections and grading notes outside this repository. To run their additional checks, set `FTL_AUTHOR_PACKS_DIR` to the matching trusted author pack directory before testing. The tests compare the learner files byte for byte and execute the reference solutions in temporary workspaces.

```sh
cd cli
make test
make build

# Cross-compile darwin/arm64, darwin/amd64, linux/amd64, linux/arm64, windows/amd64 + checksums.txt
make release
```

## License

CLI Go code uses [MIT](LICENSE). Original course prose, questions and illustrations use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the repository's LICENSE.md and THIRD-PARTY-NOTICES.md for scope and exceptions.
