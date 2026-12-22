# Slot 61 revision 5

In Part 5 and the studio, the learner can follow parcel #2, the large carton, and parcel #4, the fragile glass, from the belt into the same columns on the scorecard (visuals-14). The filmed batch delivers 1 parcel by zone, 3 by size and all 6 with the trained sorter. The glass marker in the studio moves with the position the learner selects.

The 38-second Part 5 master has SHA-256 `e5033b7330630f899eb66a592f9a2e5785a5274f4ff68d2ae4a369d0c6882164`. At 6.869 seconds the opening numbers the cartons left to right. At 15.691 seconds the big-box leader meets the carton's top edge and the wineglass marks only #4. At 19.800 seconds the failure marks sit under those same two columns. The cut peaks at 18 non-caption words per frame. Its 55-word narration and caption timings match the earlier cut, with no spoken formulas. The three revised site previews come from the decoded master. [Render details](../../films/shorts-ladder/part-05-end-to-end-replay-bakeoff/metrics.json) · [Film standards](../../films/shorts-ladder/part-05-end-to-end-replay-bakeoff/cutmeter.json)

A fresh AI reader saw only the opening at phone width. “Same batch,” the repeated rows and “Which belt keeps moving?” led them to watch for the first stop. The first whole-cut reader counted the deliveries but initially took “Fast” to mean speed. The revised comparison names the trained sorter's size and glass checks. A second fresh AI reader counted 1, 3 and 6, explained the empty slots, caught the control and reached the end with zero undefined terms. They wanted to see how the trained sorter routes a fragile parcel. Both reads used captions and decoded frames. The encoded audio matched the prior master. [Final cold read](../../films/shorts-ladder/part-05-end-to-end-replay-bakeoff/cold-read.json)

Native Chrome displayed a local preview made from the site HTML, JavaScript and CSS. At 390 × 844, each of the six result boxes was 52 CSS pixels wide. At 1440 × 900 each was about 76.3 pixels wide. At both sizes the three headings sat above their own rows, the smallest label was 14 pixels, the gap below the callouts measured 16.5 pixels and box centers matched the parcel centers within 0.01 pixels. Selecting three parcels revealed the 1/3/6 result. In Step 3, paying five coins from a five-coin wallet showed “0 coins left” (prose-04). The preview checked layout and interaction using local assets and a hash-based content security policy.

Course standards passed all 13 lessons. The agent-track tests passed 18/18 and site configuration passed 44/44. The default milestone check reported the 13 learner TODOs in the untouched starter. The reference solution passed all 13 milestones and the course self-test passed 9/9.

# Slot 42 revision 3 source checks

The four-coin wallet now shows the three-coin basic stamp and the two-coin fee that blocks the purchase. The scan cards identify the shared tracking ID. The belt comparison names the zone rule, size rule and Fast sorter, and marks fragile parcels with a gold wineglass. The Studio tabs now read “1 Lanes”, “2 Unseen”, “3 Budget”, “4 Fair Test” and “5 Belt Run”. Step 1 opens its batch editor with “Try other counts”.

| Short | Spoken words | Voice track | Deliberate silence | Detected audio silence¹ | Peak non-caption words | Smallest label |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 03 | 54 | 38 s | 25.41% | 28.09% | 18 | 40 px |
| 04 | 55 | 38 s | 26.17% | 28.95% | 15 | 40 px |
| 05 | 55 | 38 s | 25.18% | 29.70% | 17 | 40 px |

¹ FFmpeg measured the regenerated PCM narration below −40 dB for at least 300 ms. The VTT matches the regenerated cues byte for byte. Frame counts cover 21 positions in each scene. Each clip's four phone previews and timed captions are under [the site Shorts directory](../../../../sites/free-to-learn/shorts/specialist-cascade-lab/). A fresh AI reader looking only at the captioned storyboards explained the five-coin refusal, the 12/12 to 6/12 test change, the wineglass sticker and all three delivery counts. The reader hesitated over which box caused the illustrated jam, so the stopped belt now says “Glass jams the belt” (visuals-01, prose-03).

The course passed all 13 lesson standards, 18 project tests, 44 live configuration tests and 9 course self-checks. A jsdom run mounted the live page's Studio module, exercised all five predictions, rejected an invalid edit, and retained six submissions across a remount. Source and site Studio modules match byte for byte.

The shared render/browser lock was outside the session's writable directories. Rev3 encoded masters, decoded metrics and the ten viewport/step checks remain pending. The media hashes and full-cut reviews below belong to rev2. The Studio's browser verifier captures all five mobile steps and checks each tab's actual text bounds, overflow, inline styles and CSP events when run with the lock.

# Slot 21 revision 2 verification

A first-time viewer can now follow the Fast sorter and the Senior planner from the five parcel films into the Studio. The labels give their rates of one and three seconds per parcel. The Studio puts the prediction before the rule editor. This local revision starts at `7ee43dad09fbe72ae5a7932179e5954accf328c5`.

## The rendered Shorts

All five masters are under `/Volumes/SANDISK-APFS/door-scratch/c6-cascade-renders/rev2/`. The top-level MP4s match the full SHA-256 values in each part's [metrics and review files](../../films/shorts-ladder/). The shared headless-chrome directory lock serialized each render. FFmpeg fully decoded both streams of each 1080 × 1920 master. Every cut runs 38 seconds, starts the voice at one second, and has a minimum label size of 40 pixels. The narration uses ordinary words for quantities and contains no formulas or variable names.

| Part | Master SHA-256 prefix | Spoken words | Planned silence | Decoded quiet¹ | Maximum non-caption words/frame |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | `e834e0f47509` | 51 | 26.19% | 28.02% | 16 |
| 2 | `60a8c7dc4869` | 52 | 25.31% | 29.38% | 11 |
| 3 | `d8135ed52dda` | 54 | 25.41% | 28.11% | 18 |
| 4 | `e887105f5972` | 55 | 26.17% | 28.95% | 15 |
| 5 | `3e86c31cccc5` | 55 | 25.18% | 29.70% | 18 |

¹ Below −40 dB for at least 300 ms in the encoded audio. The word and label bounds cover every generated frame.

Part 2 shows all three crosses at 22.000 seconds. Part 4 opens with “12 test scans scored.” In Part 5, three copies of the same batch appear first. At 18.960 seconds the conveyor still shows its travel arrow and parcel four’s Fragile badge. At 19.800 seconds the three rows show a jam at parcel two, broken glass at parcel four, and six completed deliveries. The final 1/3/6 scoreboard matches the simulation.

## Independent audience reads

Each fresh AI reader saw the opening as three decoded phone frames before receiving the whole cut’s timed captions and frames. The readers got no prior lessons or brief. All five final whole-film reads caught their planted controls, reported zero undefined terms in the films, and reached the end. All five exact-master cutmeter records pass. The original opening accounts, whole-film reports and transfer answers are in `rev2/readers/1` through `5` beside the renders. The local reviews exercise prose-04 and visuals-13. Human listening and learner transfer remain unmeasured. Offline Whisper transcriptions of the encoded sound recovered the teaching lines, with occasional word errors.

| Opening decision the reader identified | Answer on a fresh case |
| --- | --- |
| Set the customs parcel aside for planner review. | Eight ordinary parcels take the Fast sorter eight seconds. Two customs parcels take the Senior planner six. |
| Hold a domestic stamp proposed for an overseas return. | Even at 98% confidence, send the unfamiliar return for review and check predictions against comparable labeled returns. |
| Start pricing when the wallet covers the minimum. | Four plus a three-coin fee exceeds five. Keep all five coins. With three coins, hold the parcel before pricing. |
| Ask whether the test includes familiar parcels. | Keep all three scans of each library book together so test books are new. |
| Compare the three belts on the same unopened batch. | Keep the simple rule that ties the trained sorter at seven deliveries. Parcels behind a jam remain undelivered. |

An initial Part 3 reader wondered where two of the four coins went. The recut marks the alternate wallet and the return to four coins. A new reader applied both budget checks to a fresh case. The first read remains in `rev2/readers/3-initial`.

## Studio and project verification

The course standards passed all 13 lessons. The coding project passed 18/18 reference and trap tests, the site configuration passed 44/44, the course self-test passed 9/9, and the downloadable ZIP matched all 31 project files. The live Studio JS and CSS are byte-identical to their course sources. The live HTML, JS and CSS SHA-256 prefixes are `a7d7edbf9fb5`, `3e68b65c8c46` and `7400d38fb56b`.

Connected Chromium rendered all five activities at 390 × 844 and 1440 × 900 with zero horizontal overflow and zero inline styles. The [phone](studio-final-390.png) and [desktop](studio-final-1440.png) openings show the control order. The browser preview exercised prediction gating and storage refusal. A separate jsdom run of the live Studio code checked all five feedback states, an invalid edit, a revised tie and retention of six journal entries on remount.

The first Studio reader could predict the opening from the phone screenshot but had to guess whether shipping used another turn in Replay. The revised setup states the per-parcel turn budget, the cost of shipping and review, and what happens when time runs out. A fresh reader of the revised Studio correctly predicted all five results, including 2/4 deliveries for each simple rule and 3/4 for the trained Fast sorter. Initial and revised packets are in `rev2/readers/studio` and `rev2/readers/studio-final`. These are local AI diagnostics. The named Carbon reviewer has not issued a revision 2 verdict here.

The full strict-HTTP-policy and browser-reload run of `tools/verify-studio.mjs` is still open. The verifier now checks the exact actor names and rates, coding project download and editor position. macOS denied the native Chromium launch, loopback binding returned EPERM, and the connected browser’s route-fixture tool required approval unavailable in this session. The remaining check is to run `node courses/specialist-cascade-lab/tools/verify-studio.mjs` with Playwright and Chromium in a browser-capable checkout.

## Historical Slot 10 verification

The five Shorts follow a parcel through sorting, confidence checks, postage rules, a leaked test and a sealed replay. The studio lets a learner predict a result and change one condition. The downloadable coding project turns those decisions into executable tests. Its final replay serves all 150 parcels under all three policies. The lookup table and decision stump each incur 406 units of waiting work. The trained specialist incurs 300. These are synthetic work units.

## Reproduce the checks

Run from the Ivy checkout. To try the learner page locally, serve `sites/free-to-learn/live` with `python3 -m http.server 8080 --bind 127.0.0.1 --directory sites/free-to-learn/live` and open `http://127.0.0.1:8080/specialist-cascade-lab.html`.

```sh
node scripts/course-standards.mjs specialist-cascade-lab
node courses/specialist-cascade-lab/tools/selftest.mjs
node --test sites/free-to-learn/live-config.test.mjs
node --test courses/specialist-cascade-lab/agent-track/test/*.test.mjs
node courses/specialist-cascade-lab/tools/pack-agent-track.mjs --check
node courses/specialist-cascade-lab/tools/verify-studio.mjs
```

The standards CLI takes the course slug and supplies the `courses/` prefix. All 13 lessons passed the standards. The course self-test passed 9/9, the live configuration passed 44/44 checks and the project passed 18/18 reference tests. The starter deliberately fails ten tests spanning all five rungs. A fresh extraction of the downloadable ZIP reproduced the passing tests and the dispatch totals. A byte comparison verified its 31 members against the project source.

## Browser evidence

The production page specifies self-only script and style sources in HTML and the site response configuration. The site inventory includes both external studio assets and the ZIP. The shared Chrome lock serialized browser work.

The connected Playwright browser rendered the course at [390 × 844](studio-final-390.png) and [1440 × 900](studio-final-1440.png). All five rungs at both sizes measured zero horizontal overflow and zero inline style attributes before a prediction. Each withheld its answer and disabled the check button until a choice was made. On a storage refusal the page displayed its error and retained the question. All ten refused-submission states also had zero horizontal overflow.

The captured layout used a self-contained preview of the page. The preview authorized copies of its scripts and styles by exact content hash. Its opaque origin refused local storage. It therefore exercises layout, gating and refusal. The native Playwright run against the unchanged HTTP response policy and persistent predictions remains pending. macOS denied the browser's Mach-port registration, loopback binding returned EPERM, and the connected browser's route-fixture action required unavailable approval. The last command above runs the unchanged-file browser test with installed Playwright and Chromium. It checks all five reveals, an invalid edit, a revised prediction, and the journal after reload.

## Independent learner reads

A fresh AI reader could predict which desk would finish last from the phone opening. A whole-studio read identified a counting error in the scan illustration. The repaired experiment uses one eight-scan log for both splits. Each of the four parcels has two scans. Splitting by scan shares four IDs and yields four correct answers. Splitting by whole parcel tests four scans of two new parcels and yields two correct answers.

The first project reader stopped at the conversion from a signed score to a probability. The revised prompt gives a numerical example and the stable loss expression. A fresh reader reached the end and explained why fewer dispatched parcels can make a waiting total misleading. The [project read](project-cold-read.json) identifies the reviewed guide and prompts.

The [Shorts review](../../films/shorts-ladder/README.md) links to each cut's timing, exact master identity and blind frame-and-caption review. The [landscape episode](../../films/synthesis/README.md) replays the coding project's actual queues. The last Short's reviewer understood the comparison and wanted its end card to say what happens at the linked studio. Human listening and a human learner trial remain open. Fleet's named Carbon reviewer has not signed this local change.
