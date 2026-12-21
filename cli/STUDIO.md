# Start FTL Studio

Two boards sit 10 cm above the water. One is rising and the other is falling. Which one will hit the water first? In **Ocean**, make a prediction, rewind one step and see which observation changes your answer. The browser shows the jump while the terminal shows the measurements.

In **Workshop**, three notes have the same edit totals. Can you notify the right person on each note? Decide which detail to keep and what an extra question costs. **Replay Booth** puts you in charge of a disputed finish. **Living Coast** asks why two replays of the same school of fish disagree.

| To open | Run in Studio | Start the terminal exercises |
| --- | --- | --- |
| Ocean Lab | `ftl play ocean` | `ftl learn ocean-lab` |
| Workshop | `ftl play workshop` | `ftl learn specialist-cascade-lab` |
| Replay Booth | `ftl play replay-booth` | `ftl learn replay-booth` |
| Living Coast | `ftl play living-coast` | `ftl learn living-coast` |

Replace `ftl` with `.\ftl.exe` in PowerShell or `./ftl` on macOS and Linux. The browser lessons and the five terminal modules per course keep progress separately.

## Combined school

If the program comes with `School`, keep that folder beside the executable. Use `ftl play school` for the collection and `ftl play spotlight` to compare the concert repairs. Run `ftl play midnight` for the mail train game and the two-helper repair. Run `ftl play parade` to compare two lighting rules on a 3D festival mask. Set the main lamp to 40 and turn left three times. Could the main lamp alone light the star? The one-file version at `School/parade/Night-Parade.html` works on its own. Use `ftl play cinema` for the movie club. Try the first AI reply with two seats and then one. After the repair, check the time on each ticket. The school copy has `School/labs` in place of `labs` in the four-lab paths below. For the local agent guide, open `School/tools.html`. Earlier Studio ZIPs with a top-level `labs` folder still use the four commands above.

Try `ftl play git` to combine changes on an illustrated movie poster. Switch between a stack and a split, then resolve a conflict. Use `ftl play jobs` to apply the same decision to a different poster with a small model. In a second terminal `ftl example branch-posters --file HANDOFF.md` prints the exact job. Each of the 42 examples also has `--pattern` for a short working reference.

Use `ftl play updraft` for a design workshop. Compare two versions of a balloon festival pass. Rebuild it. Try the longer show with 200% type and read the closing time next to the button. Open `School/updraft/Updraft.html` for the portable lesson. For a helper, extract `School/updraft/direct-a-screen.zip` and give it that folder and `brief.txt`. The same row calculation is in `ftl example night-bloom --file rule.js`. An independent helper applied the guide in `School/updraft/orchestra/index.html`.

Save any notebooks before changing versions. Earlier browser data belongs to the original address. To recover it, stop the older player. In this version, use `ftl play workshop --previous` in the original browser profile. Substitute `ocean`, `replay-booth` or `living-coast` for the other addresses. Download your notes or save your project from the earlier address. The school uses a separate address. A file you opened directly has its own browser storage.

## One race through three projects

In the extracted **Studio** folder, open [The Lantern Cup](labs/replay-booth/relay.html) or choose **Judge the Lantern Cup** at the end of Replay Booth. The two players see different winners. Switch screens at one clock, give the trophy to the first rider with a qualifying jump, then find which fish notices a missing input.

Choose **Races & files** to bring a full race from Replay Booth or a jump from Ocean Lab lesson 6 or 8. **Save for Living Coast** carries the selected recording into the fish lab. **Save cup** keeps both jumps, all three events and your calls in one file. To study the implementation, extract [the project](labs/replay-booth/lantern-cup.zip) and read `replay-booth/relay/SKILL.md`. Editing `compare.js` in that folder changes the measurement when you refresh the extracted `replay-booth/relay.html`.

## Give an agent a separate practice record

Opening a terminal lesson records a view. For a separate Studio history, set `FTL_HOME` in the shell running the agent before its first command. Use a separate browser profile for its browser exercises. The following settings apply to the current shell and its child processes.

**PowerShell**

```powershell
$env:FTL_HOME = Join-Path $env:LOCALAPPDATA 'FreeToLearn\StudioAgent'
```

**macOS and Linux**

```sh
export FTL_HOME="$HOME/.ftl-studio-agent"
```

## Windows

Use the Windows Studio ZIP for your PC. In Settings → System → About, an x64 processor takes `windows_amd64` and an ARM-based processor takes `windows_arm64`. For a managed PC, follow your organization's software rules. These local builds are unsigned. If running them is blocked, use the approved browser preview or ask IT for an approved copy.

### Start from the ZIP

1. Compare the ZIP's SHA-256 hash with the trusted entry for that filename in `checksums.txt`. In PowerShell, type `Get-FileHash -Algorithm SHA256`, a space and the path to the ZIP. Stop if they differ.
2. Select **Extract All** in File Explorer. Keep `ftl.exe` next to the entire `School` or `labs` folder. Open that folder, type `powershell` in the address bar and press Enter.
3. Run these commands. The first should print **studio edition** and the architecture you selected.

```powershell
.\ftl.exe version
.\ftl.exe play ocean
```

Keep the terminal open. If the browser does not appear, paste the printed `http://127.0.0.1:…` address into Edge. To open that address yourself every time, add `--no-open`. Press **Ctrl+C** in the terminal to stop. Then try `.\ftl.exe play workshop`.

### Build from a local example

In the extracted folder, ask an agent to add a “Shortest first” option to a copy of the concert player. The goal is to keep the encore paused at 0:04 as the two songs with matching titles move. Run these commands from a writable folder with a fresh destination.

```powershell
.\ftl.exe tips 'sort song'
.\ftl.exe example setlist
.\ftl.exe example setlist --file setlist.js
.\ftl.exe example setlist --out encore-demo
```

Open `encore-demo\index.html`, read `SKILL.md` in the same folder and try the change. For the other examples, run `.\ftl.exe tips`. These commands work offline without marking lessons as viewed.

### Optional install for your account

The portable folder works on its own. If your organization permits local PowerShell scripts, you can also keep one installed copy under `%LOCALAPPDATA%\Programs\FTL Studio`. This requires no administrator privileges or PATH changes.

Use the `Install-FTL.ps1` alongside the ZIP. Compare the script's hash with its own trusted checksum **before** running it. Open PowerShell in the folder containing both files. Supply the ZIP path and its 64-character SHA-256 hash at the prompts.

```powershell
Get-FileHash -Algorithm SHA256 .\Install-FTL.ps1
```

```powershell
.\Install-FTL.ps1
$ftl = Join-Path $env:LOCALAPPDATA 'Programs\FTL Studio\ftl.exe'
& $ftl version
& $ftl play ocean
```

To update, stop Studio and repeat the install with the new ZIP and checksum. To uninstall the managed copy, run `.\Install-FTL.ps1 -Remove` from the download folder. Keep the helper script for this purpose. Update and removal stop if they find edits or extra files inside the installation. Copy your work elsewhere before restoring those files to their original state.

### Optional Windows rehearsal

To rehearse a school or four-lab installation, keep the ZIP, `Install-FTL.ps1` and `Smoke-FTL.ps1` together. Run this only if local scripts are allowed. Compare both script hashes with their trusted entries in `checksums.txt` first.

```powershell
Get-FileHash -Algorithm SHA256 .\Install-FTL.ps1, .\Smoke-FTL.ps1
```

Run `.\Smoke-FTL.ps1` from that folder. At the prompts, enter the local ZIP path and its trusted 64-character SHA-256 hash. The script verifies the archive and runs its executable. It opens each lesson on loopback without opening a browser, checks one Ocean measurement, marks a practice module complete, repeats the installation and checks that removal leaves the practice record and project intact. The rehearsal uses a temporary folder and removes it when finished. It needs no admin rights.

Look for **Passed Windows Studio** in the output. To check the actual browser, open Ocean from the portable folder, make a prediction and change the replay step. Check that the terminal follows the change. Press **Ctrl+C** and reopen the same lesson in the same browser profile to check progress.

## macOS and Linux

Select `darwin_arm64` for Apple silicon or `darwin_amd64` for an Intel Mac. On Linux choose `linux_amd64` for x86-64 or `linux_arm64` for aarch64. Use `shasum -a 256` on macOS or `sha256sum` on Linux to compare the archive with a trusted checksum. Extract it in a new folder and open a terminal there.

```sh
./ftl version
./ftl play ocean
```

Check for **studio edition**. Use the printed address in your browser if necessary. Press **Ctrl+C** to stop and run `./ftl play workshop` to try the second lab.

## Edit the recorded pair

After the first prediction, stop the player. In the extracted Studio folder, copy the example into a separate project. The following commands create a new folder, leaving earlier projects alone.

**Windows PowerShell**

```powershell
$project = New-Item -ItemType Directory -Path (Join-Path $HOME 'Ocean project') -ErrorAction Stop
Copy-Item .\labs\ocean\starter\experiment.json $project.FullName
.\ftl.exe play ocean --experiment "$HOME\Ocean project\experiment.json"
```

**macOS and Linux**

```sh
mkdir "$HOME/Ocean project" &&
  cp labs/ocean/starter/experiment.json "$HOME/Ocean project/" &&
  ./ftl play ocean --experiment "$HOME/Ocean project/experiment.json"
```

Open the new `experiment.json` in a text editor. Each pair gives the **previous** and **current** gap above the water in centimetres.

```json
{"A":[18,10],"B":[2,10]}
```

Change A to `[16,10]` and save as UTF-8. Wait about a second, then use the back arrow in the lesson to inspect the changed step. Both boards still have a current gap of 10 cm. What changed about A's motion? Run without `--experiment` to return to the recorded jump.

## Try a different launch

Ocean introduces a jump in lesson 6. The jump file opens lesson 8, where you can try different lanes. Stop the player and copy `labs/ocean/starter/jump/experiment.json` to a new project folder. Start Ocean with `--experiment` and the path to this new copy. It contains the following values.

```json
{"launch":2.45,"lane":0,"point":"base"}
```

With the experiment player running, save the edit and inspect the jump. The board reaches the lip after 400 milliseconds. The terminal shows the board position at the cursor, the gap at the lip, the return distance and the verdict. A negative gap means the selected point is below the lip.

Change only `point` to `"eye"` and save. The reading changes. Should the board's verdict change too? Switch back to `"base"`, then try `launch` of `3.2` at `lane` 0 and 1. Launch ranges from 2.10 to 3.80 and lane from 0 to 1, both in steps of 0.05. Keep the jump and the recorded pair in separate experiments.

## What stays on your computer

- The player serves one lesson at a time on this machine. Ocean reads only the selected experiment outside that lesson. Save one JSON object up to 64 KiB. The server never writes to your project.
- The lesson sends numbers and fixed Ocean track and viewpoint labels to the local terminal. The player stores no measurements. Use a non-sensitive experiment file and keep the printed address local.
- Use the same browser profile to resume browser progress. If the normal port is busy, the player prints a warning and chooses a temporary address with separate browser storage. Close the earlier session to reuse the normal address.
- Terminal course progress stays under `~/.ftl` or `FTL_HOME`. The installer leaves it, your separate project and browser data in place.
- Browser lessons need a modern browser. Node.js 20+ is required for the separate JavaScript verification and watch commands. A missing-Node message from `ftl doctor` does not block Ocean or Workshop.

For terminal lessons and other commands, see [README.md](README.md).
