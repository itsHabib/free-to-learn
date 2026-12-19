# Free to Learn for coding agents

A tab underline jumps when you tap a second time. Where should the next slide start? FTL gives you a working animation, the few lines that keep it smooth and a way to try the change with your agent.

**[Windows](#windows)** · [macOS and Linux](#macos-and-linux) · [Agent tools](#agent-tools) · [First course](#first-course) · [Browse examples](https://freetolearn.world/courses/agent-team/examples/index.html)

Use the **[0.5.0-agents.1 preview](https://github.com/itsHabib/free-to-learn/releases/tag/v0.5.0-agents.1)** for all 42 examples and 22 offline course packs. Use `ftl tips` to search and `ftl example` to read or copy one result. The stable 0.4.1 release predates those commands. One program includes the code, worked edits, guides and terminal practice. A connected coding agent is optional.

## Windows

If you want just the examples, [download ftl_0.5.0-agents.1_examples.zip](https://github.com/itsHabib/free-to-learn/releases/download/v0.5.0-agents.1/ftl_0.5.0-agents.1_examples.zip).
Extract it and open `index.html` in a browser. Search for **radio** and choose **The jumping dial**. At **400 ms**, choose **Old target** and **Show the tap**. The needle reached 98 but the new slide starts at the old destination, 106. Look for an 8 MHz jump. Switch to **Live needle**. The jump should drop to zero. A sliding tab underline can use the same trick, starting its next move where it is right now. This route works on computers that restrict unsigned programs.

### Install once with PowerShell

Paste the whole block into PowerShell. It selects the x64 or ARM64 ZIP, checks
the file’s digital fingerprint (SHA-256) against the published list and extracts it under your user account.
It leaves earlier installs and the folders Windows searches for commands (PATH) alone. If you already installed this version,
go to [using it in a new shell](#use-it-in-a-new-shell).

```powershell
. {
    $version = '0.5.0-agents.1'
    $cpu = $env:PROCESSOR_ARCHITEW6432
    if (-not $cpu) { $cpu = $env:PROCESSOR_ARCHITECTURE }
    if ($cpu -notin 'AMD64','ARM64') { throw "Expected Windows x64 or ARM64. Found $cpu." }
    $name = 'ftl_{0}_windows_{1}.zip' -f $version, $cpu.ToLowerInvariant()
    $base = "https://github.com/itsHabib/free-to-learn/releases/download/v$version"
    $folder = Join-Path $env:LOCALAPPDATA "Programs\FreeToLearn\$version"
    $ftl = Join-Path $folder 'ftl.exe'
    if (Test-Path -LiteralPath $folder) { throw "Already present. Check $folder before continuing." }
    $tmp = Join-Path $env:TEMP ("ftl-" + [guid]::NewGuid().ToString())
    $stage = "$folder-" + [guid]::NewGuid().ToString()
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
        Expand-Archive -LiteralPath $zip -DestinationPath $stage -ErrorAction Stop
        if (!(Test-Path -LiteralPath (Join-Path $stage 'ftl.exe') -PathType Leaf)) { throw 'Missing ftl.exe.' }
        [System.IO.Directory]::Move($stage, $folder)
    } finally {
        Remove-Item -LiteralPath $zip,$checks -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
    }
    Set-Alias -Name ftl -Value $ftl
    & $ftl version
    & $ftl tips 'sort song'
}
```

Look for `0.5.0-agents.1` and `windows/amd64` or `windows/arm64`, then
**Keep the encore selected while sorting**. Its last line, `ftl example setlist`, gives you the example ID, `setlist`. The program is portable.
In this PowerShell window, `ftl version` and `& $ftl version` run the same file. The alias `ftl` is a shortcut to the path in `$ftl`. It takes precedence over other copies of FTL only in this session. The examples below use the shortcut.

### Use it in a new shell

For your **own lessons**, use the first two lines below to find the program. For an **agent demonstration**, open a separate PowerShell window and run the whole block. The third line puts that window’s progress in a separate folder. Close it to return to your usual profile. Looking up examples leaves course progress alone. Add `--json` for results an agent can read as data.

```powershell
$ftl = Join-Path $env:LOCALAPPDATA 'Programs\FreeToLearn\0.5.0-agents.1\ftl.exe'
Set-Alias -Name ftl -Value $ftl
$env:FTL_HOME = Join-Path $env:LOCALAPPDATA 'FreeToLearn\Agent'
ftl tips 'sort song' --json
ftl example setlist
ftl example setlist --file setlist.js
```

To play, run this once in a writable directory. Choose a fresh folder name
if `Encore demo` already exists. The last line opens the page.

```powershell
ftl example setlist --out 'Encore demo'
if ($LASTEXITCODE -eq 0) { Start-Process '.\Encore demo\index.html' }
```

Choose **Honeybee · Encore**, move to **0:04**, then change **Show order** to
**Title A–Z**. The check mark moves to row two. The moon stays on the cover
and the cursor stays halfway across the track. You can do this in silence.

### Give your agent its first task

Paste this message into a coding assistant with access to PowerShell and a fresh working folder. A new PowerShell window needs the three setup lines above.

> Follow the Windows steps at https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md#windows
> to install or reuse the FTL preview. In a separate PowerShell window run all three setup lines under “Use it in a new shell” so the demo has its own progress folder. Work in a new copy of the setlist
> example. Read the guide in SKILL.md and the player code in setlist.js. Add “Shortest first” to the
> sort menu. Check that the encore stays paused at 0:04. Report the new order with durations and tell me which value holds the selection.

The new order should be **Honeybee · Encore** (8 seconds), **Marigold · Duet** (12), **Honeybee · Opener** (16), **Sun Tea · Solo** (20). The moon should still be on the cover.

## Agent tools

Any agent that can run commands can use the examples. In a new PowerShell window, [set up the shortcut](#use-it-in-a-new-shell) first. Ask for the guide, then read one small file.

| Task | Command |
| --- | --- |
| Find a relevant example | `ftl tips "3d label" --json` |
| Read the guide and file list | `ftl example orrery` |
| Read the camera code | `ftl example orrery --file optics.js` |
| Copy a complete working example | `ftl example orrery --out moon-demo` |
| Find the shortest relevant example | `ftl tips "animation jump" --pattern` |
| Get the interruption rule by name | `ftl example radio-dial --pattern` |
| Compare a worked edit in a new folder | `ftl example radio-dial --edited --out dial-edit` |
| Give the agent just one function to write | `ftl example radio-dial --file HANDOFF.md` |
| Try a different project with the same rule | `ftl example radio-dial --file NEXT.md` |
| List all 42 examples | `ftl tips` |
| Find courses and read a lesson | `ftl list` then `ftl learn frame-perfect --module 1 --json` |
| Read the agent guide | `ftl skill print` |
| List the seven tools an assistant can connect to and which can write files | `ftl mcp --inspect` |

`--out` creates a new folder, copies the listed files and stops. For the optional `node check.mjs` checks across all 42 examples, use [Node.js 22 or newer](https://nodejs.org/). Open
`index.html` as well to check the interaction. Checks describe the original. A deliberate edit can change their expected results.

In a new folder from `ftl example radio-dial --out dial-study`, open `workshop.html`. Give your agent just `HANDOFF.md`. Replace `tabStart`, the function in `job.js` that decides where the second slide starts, with the answer. Reload the page, choose **Your file**, and compare with **Worked version**. Here `node check.mjs` tests the original dial in `rule.js`. To check your new function, use the workshop. A line moving from 10 to 110 should start its next move at 50 after 40% and 80 after 70%. The other three workshops are `branch-posters`, `night-tram` and `moonrise` (a concert timing exercise called Encore, separate from the song player).

<details>
<summary>Check your tab repair from the terminal</summary>

In `dial-study`, save the following as `check-tab.mjs`. It runs `rule.js` and `job.js`, so read both first. Run `node check-tab.mjs` before and after replacing `tabStart`.

```js
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = ['rule.js', 'job.js'].map(file => readFileSync(file, 'utf8')).join('\n')
const tabStart = runInNewContext(source + '\ntabStart')
const right = { from: 10, to: 110, start: 0, duration: 1000 }
const left = { from: 210, to: 10, start: 300, duration: 800 }
assert.equal(tabStart(right, 400), 50)
assert.equal(tabStart(right, 700), 80)
assert.equal(tabStart(left, 500), 160)
assert.equal(tabStart(left, 100), 210)
assert.equal(tabStart(left, 1200), 10)
console.log('All five positions match.')
```

The starter returns 110 on the first tap. That would jump 60 pixels past the current position. A repair should print `All five positions match.` Check the movement in the browser too.

</details>

The optional teaching skill is a set of instructions for an assistant. Read it with `ftl skill print`. To install it for a specific assistant, run `ftl skill install --target codex`, replacing `codex` with `claude`, `cursor` or `antigravity` as needed. Check existing local changes if the installer stops.

### Connect Claude Code on Windows

This is optional. An assistant with terminal access can use the commands above directly. The Model Context Protocol (MCP) lets an assistant call FTL tools by name. The program starts that connection when called with the argument `mcp`. It uses standard input and output (`stdio`) to talk to a local program.

With Claude Code already installed, open PowerShell in the project where you want FTL. Use the Windows setup above to set `$ftl`. Run these lines once. They register the tools for you in this project. That setting controls where the connection appears. Check the assistant’s file access and permissions separately.

```powershell
$agentHistory = Join-Path $env:LOCALAPPDATA 'FreeToLearn\Agent'
claude mcp add --env "FTL_HOME=$agentHistory" --transport stdio --scope local ftl -- "$ftl" mcp
claude mcp get ftl
```

Look for **Connected**. If the name already exists, inspect it with the last line before making any changes. See [Claude Code’s MCP guide](https://code.claude.com/docs/en/mcp) for connection settings.

In a new chat for this project, try this request.

> Use the read-only `ftl_examples` tool with `{"query":"animation jump","file":"PATTERN.md"}`. Tell me where the needle should start after a second tap. Leave the project files alone.

Expect `radio-dial` and the rule to start from the current position. Try `{"id":"radio-dial","file":"HANDOFF.md"}` for a single function to write. The other tools include actions that can write files or progress. Use `ftl mcp --inspect` to see which ones.

In another MCP client use the full executable path as the program, `mcp` as its only argument and `stdio` as the connection type. Set its `FTL_HOME` environment variable to a separate folder for agent demonstrations.

## First course

[Your first AI agent team](https://freetolearn.world/agent-team.html) includes 12 browser chapters. The shorter terminal pack has five modules and 24 practice questions. Browser progress and terminal progress are separate.

```sh
ftl play agent-team
ftl learn agent-team --module 1 --socratic
ftl practice agent-team --question 1
ftl status agent-team
```

Use `ftl play jobs` for the four workshops. For a local copy of the English browser course, [download the course](https://freetolearn.world/courses/agent-team/Agent-team-and-Night-Owl.zip), extract the whole folder and open `Start.html`.

For the terminal lesson, make your prediction and then omit `--socratic` to see the explanation. For a practice question, choose a letter and follow the printed answer command. Add `--assisted` if you had help. A wrong answer gives feedback and exit code 1. Use `ftl status agent-team` to find the next unanswered question. FTL saves practice answers in `practice.json` and lesson and exam progress in `progress.json`. Use `ftl status agent-team --json` for both paths. Each file appears when you first save that kind of progress. For 12 more questions about framing an image on different screens, try `ftl practice interface-studio`.

### Open a course in your language

A concert time is wrong. [Git & GitHub](https://freetolearn.world/git-github.html) lets you stage the correction, see which branch changed and review a teammate’s proposal. This is a separate online course. The visual lab lets you merge a new time and a balloon onto one poster.

```sh
ftl play git
ftl play git-lab
ftl play git --lang hi
ftl play agent-team --lang zh-Hans --no-open
```

Add `--no-open` to print the link without opening a browser. An agent can share the exact link with the learner. `--lang en` opens the English course. For a translated link, choose a tag below.

| Tag | Language |
| --- | --- |
| `hi` · `bn` · `ta` · `te` · `ur` | हिन्दी · বাংলা · தமிழ் · తెలుగు · اردو |
| `zh-Hans` · `zh-Hant` | 简体中文 · 繁體中文 |
| `es` · `ar` · `pt-BR` | Español · العربية · Português do Brasil |

These ten AI drafts await fluent review. For Git they cover eight chapters, seven practice cases and the final ticket review. For Agent Team the link opens the first of 12 interactive guides. The full Agent Team classroom, poster lab and terminal packs are in English. Use the globe on the website to see other available material.

## macOS and Linux

For the same preview, install into a separate folder. The installer checks
the archive against the release checksums. The PATH change lasts for this shell.

```sh
base=https://github.com/itsHabib/free-to-learn/releases/download/v0.5.0-agents.1
dir="$HOME/.local/ftl/0.5.0-agents.1"
mkdir -p "$HOME/.local/ftl" && (
  installer=$(mktemp) || exit 1
  trap 'rm -f "$installer"' EXIT
  curl -fsSL "$base/install.sh" -o "$installer" || exit 1
  mkdir "$dir" || exit 1
  trap 'rm -f "$installer"; rmdir "$dir" 2>/dev/null || :' EXIT
  trap 'exit 1' HUP INT TERM
  FTL_INSTALL_DIR="$dir" sh "$installer" || exit 1
) && export PATH="$dir:$PATH" && ftl version && ftl tips "3d label"
```

The install stops if that version folder already exists. To use an existing
copy in a new shell, run `export PATH="$HOME/.local/ftl/0.5.0-agents.1:$PATH"`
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

## More terminal practice

Use `ftl list` for the 22 embedded course packs and `ftl catalog` for all 46 entries, including browser resources. Use `ftl info agent-team` to compare the two formats. `ftl viz agent-team` draws the branch graph in your terminal.

Run `ftl dash` to see course progress. On Windows it prints a snapshot and exits. Use the commands below for practice.

The examples and guided reading need only FTL. For the code labs, use a fresh folder and [Node.js 22 or newer](https://nodejs.org/). After installing Node, open a new terminal, repeat the shell setup and run `ftl doctor`. Each pack has three cases. The starter intentionally fails. Read the failure, change `solution.mjs`, then repeat the last command. Leave the tests intact.

```sh
ftl jam agent-team --case 1 --dir first-lab
ftl verify --dir first-lab
```

For an optional assessment, run `ftl exam agent-team --part a` and submit your own 12 choices as prompted. Part B uses the three coding labs. Use `ftl exam agent-team --part c` for the open questions and `ftl status agent-team` to see your progress. Practice answers and exam results are tracked separately.

Check the embedded packs and your local setup with `ftl packs --status` and `ftl doctor`. The program checks its own expected files and test hashes. Progress is saved under your chosen `FTL_HOME` or in the default user profile.

## Build, Test & Cross-Compile Release Archives

For maintainers building from source, `RELEASE_DIST` sets the new output folder for the archives.

```sh
cd cli
make test
make build

# Cross-compile darwin/arm64, darwin/amd64, linux/amd64, linux/arm64, windows/amd64, windows/arm64 + checksums.txt
make release  # use a new RELEASE_DIST directory each time
```

## License

Original code is [MIT](LICENSE). Free to Learn lesson text and illustrations use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [repository license guide](https://github.com/itsHabib/free-to-learn/blob/main/LICENSE.md) for attribution and exceptions.
