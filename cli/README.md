# Free to Learn for coding agents

A band plays “Honeybee” twice. How does a player keep the right take when
you sort the list? This one keeps the encore paused at **0:04**. Give the
working player to your agent and ask it to preserve that behavior when it
adds a new sort.

[Windows setup](#windows) · [macOS and Linux](#macos-and-linux) · [Four examples](https://github.com/itsHabib/free-to-learn/tree/main/cli/examples) · [Agent tools](#agent-tools)

FTL is a single program. The **[0.4.2-ui.1 preview](https://github.com/itsHabib/free-to-learn/releases/tag/v0.4.2-ui.1)**
includes four runnable examples and 20 courses with five short lessons each.
After the download, searching, reading source and opening examples work offline.
The stable 0.4.1 download predates `tips` and `example`.

## Windows

If you want just the examples, [download the examples ZIP](https://github.com/itsHabib/free-to-learn/releases/download/v0.4.2-ui.1/ftl_0.4.2-ui.1_examples.zip).
Extract it, then open `index.html` in a browser. In the player, pick **Honeybee
· Encore**, seek to **0:04** and sort by **Title A–Z**. Look for a check mark
on row two and the clock still at **0:04**. This route works on computers
that restrict unsigned programs.

### Install once with PowerShell

Paste the whole block into PowerShell. It selects the x64 or ARM64 ZIP, checks
its SHA-256 against the published list and extracts it under your user account.
It leaves PATH and earlier installs alone. If you already installed this version,
go to [using it in a new shell](#use-it-in-a-new-shell).

```powershell
. {
    $version = '0.4.2-ui.1'
    $cpu = $env:PROCESSOR_ARCHITEW6432
    if (-not $cpu) { $cpu = $env:PROCESSOR_ARCHITECTURE }
    if ($cpu -notin 'AMD64','ARM64') { throw "Expected Windows x64 or ARM64. Found $cpu." }
    $name = 'ftl_{0}_windows_{1}.zip' -f $version, $cpu.ToLowerInvariant()
    $base = "https://github.com/itsHabib/free-to-learn/releases/download/v$version"
    $folder = Join-Path $env:LOCALAPPDATA "Programs\FreeToLearn\$version"
    $ftl = Join-Path $folder 'ftl.exe'
    if (Test-Path -LiteralPath $folder) { throw "Already present. Check $folder before continuing." }
    $tmp = Join-Path $env:TEMP ("ftl-" + [guid]::NewGuid().ToString())
    $zip = "$tmp.zip"
    $checks = "$tmp.txt"
    try {
        Invoke-WebRequest -UseBasicParsing -Uri "$base/$name" -OutFile $zip -ErrorAction Stop
        Invoke-WebRequest -UseBasicParsing -Uri "$base/checksums.txt" -OutFile $checks -ErrorAction Stop
        $expected = @(Get-Content -LiteralPath $checks -ErrorAction Stop | ForEach-Object {
            $pair = $_ -split '\s+'
            if ($pair[1] -ceq $name) { $pair[0] }
        })
        $actual = (Get-FileHash -LiteralPath $zip -Algorithm SHA256 -ErrorAction Stop).Hash
        if ($expected.Count -ne 1 -or $actual -ne $expected[0]) { throw "Checksum failed for $name." }
        Expand-Archive -LiteralPath $zip -DestinationPath $folder -ErrorAction Stop
    } finally {
        Remove-Item -LiteralPath $zip,$checks -ErrorAction SilentlyContinue
    }
    $env:FTL_HOME = Join-Path $env:LOCALAPPDATA 'FreeToLearn\Agent'
    & $ftl version
    & $ftl tips 'sort song'
}
```

Look for `0.4.2-ui.1` and `windows/amd64` or `windows/arm64`, then
**Keep the encore selected while sorting**. The program is portable.
The shell variable `$ftl` holds its path.

### Use it in a new shell

Start every new PowerShell session with the first two lines. The second gives
the agent its own lesson history. Opening a lesson records a view. Looking up
examples leaves your course progress alone.

```powershell
$ftl = Join-Path $env:LOCALAPPDATA 'Programs\FreeToLearn\0.4.2-ui.1\ftl.exe'
$env:FTL_HOME = Join-Path $env:LOCALAPPDATA 'FreeToLearn\Agent'
& $ftl tips 'sort song' --json
& $ftl example setlist
& $ftl example setlist --file setlist.js
```

To play, run this once in a writable directory. Choose a fresh folder name
if `Encore demo` already exists. The last line opens the page.

```powershell
& $ftl example setlist --out 'Encore demo'
if ($LASTEXITCODE -eq 0) { Start-Process '.\Encore demo\index.html' }
```

Choose **Honeybee · Encore**, move to **0:04**, then change **Show order** to
**Title A–Z**. The check mark moves to row two. The moon stays on the cover
and the cursor stays halfway across the track. You can do this in silence.

### Give your agent its first task

> Follow the Windows steps at https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md#windows
> to install or reuse the FTL preview. Work in a new copy of the setlist
> example. Read its SKILL.md and setlist.js. Add “Shortest first” to the
> sort menu. Show me that the encore moves to row one and stays paused at
> 0:04. Tell me which value holds the selection and what you actually checked.

## Agent tools

Any agent that can run commands can use the examples. In PowerShell replace
`ftl` below with `& $ftl`. Ask for the guide first, then read one small file.

| Task | Command |
| --- | --- |
| Find a relevant example | `ftl tips "3d label" --json` |
| Read the guide and file list | `ftl example orrery` |
| Read the camera code | `ftl example orrery --file optics.js` |
| Copy a complete working example | `ftl example orrery --out moon-demo` |
| List all four examples | `ftl tips` |
| Find courses and read a lesson | `ftl list` then `ftl learn frame-perfect --module 1 --json` |
| Read the agent guide | `ftl skill print` |
| Inspect the seven built-in tools | `ftl mcp --inspect` |

`--out` creates a new folder, copies the listed files and stops. Each example
includes an optional `node check.mjs` command for Node.js 20 or newer. Open
`index.html` as well to check the interaction. A coding task needs no exam
or completion mark.

If your agent uses the Model Context Protocol (MCP), set its program to the
absolute path of the FTL executable (print `$ftl` in PowerShell), with `mcp`
as its only argument and `stdio` as the transport. Set `FTL_HOME` for that
process separately. The read-only `ftl_examples` tool accepts these requests
in sequence.

```json
{"query":"3d label"}
```
```json
{"id":"orrery"}
```
```json
{"id":"orrery","file":"optics.js"}
```

## macOS and Linux

For the same preview, install into a separate folder. The installer checks
the archive against the release checksums. The PATH change lasts for this shell.

```sh
base=https://github.com/itsHabib/free-to-learn/releases/download/v0.4.2-ui.1
dir="$HOME/.local/ftl/0.4.2-ui.1"
mkdir -p "$HOME/.local/ftl" && mkdir "$dir" &&
  curl -fsSL "$base/install.sh" -o "$dir/install.sh" &&
  FTL_INSTALL_DIR="$dir" sh "$dir/install.sh" &&
  export PATH="$dir:$PATH" &&
  ftl version && ftl tips "3d label"
```

The install stops if that version folder already exists. To use an existing
copy in a new shell, run `export PATH="$HOME/.local/ftl/0.4.2-ui.1:$PATH"`
and check `ftl version`.

## Other install options

The stable downloads below can have different commands. Use the preview
above or build from this checkout for `ftl tips` and `ftl example`.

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

# 4. Browse the 20 embedded 3-part certification packs or all 43 catalog courses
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

```sh
cd cli
make test
make build

# Cross-compile darwin/arm64, darwin/amd64, linux/amd64, linux/arm64, windows/amd64, windows/arm64 + checksums.txt
make release  # use a new RELEASE_DIST directory each time
```

## License

Original code is [MIT](LICENSE). Free to Learn lesson text and illustrations use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [repository license guide](https://github.com/itsHabib/free-to-learn/blob/main/LICENSE.md) for attribution and exceptions.
