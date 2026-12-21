// Trilingual copy (English · हिन्दी · 简体中文) and 12-line JS / Python code templates for Rung 3.
// Preserves exact code tokens (here, prev, queue, stock, cost, pq) across all languages.

export function normalizeLang(raw) {
  if (raw === "hi") return "hi";
  if (raw === "zh" || raw === "zh-Hans") return "zh-Hans";
  return "en";
}

export const UI_COPY = {
  en: {
    breadcrumb: "← Algorithmic Thinking",
    eyebrow: "Rung 3 · Game & Rule Hackers · Ages 10–14",
    title: "Crystal Arena, Pizza Queue & Lava-Toll Bot Race",
    pitch:
      "Every multiplayer game, ticket counter, and alert pager runs on tiny state rules. Break three real game engines by playing inside their blind spots—then flip the 12-line code so no player can exploit them.",
    rosettaNote:
      "Remember Tack’s frog island and Kit’s missing drum? Checking whether Kit AND his drum boarded, stopping Tack before feeding the frog, and patching a crystal-pad farm are the exact same habit: guard the state transition before acting.",
    buildPromise:
      "What you’ll build & break: (1) an excursion-set pad scorer that also deduplicates work outage alerts, (2) a non-negative FIFO pizza queue that blocks -1 air-slices and line-jumpers, and (3) a weighted Dijkstra bot + minimal counterexample map.",
    mapCaption: "One 4-Step Loop Across All Three Worlds: Predict → Exploit → Flip 12-Line Code → Shrink a Counterexample",
    mapStage1: "1. Crystal Arena · State & Excursion Sets",
    mapStage2: "2. Pizza Counter · FIFO Queue & stock >= 0",
    mapStage3: "3. Lava-Toll Maze · BFS Steps vs. Dijkstra Cost",
    tocHeading: "Three Playable Rule-Hacking Worlds",
    worlds: [
      {
        id: "crystal",
        tocLine: "World 1 — Crystal Arena: The glowing pad scoreboard (Level vs. Edge vs. Excursion Set)",
        shortTab: "1 · Crystal Arena",
      },
      {
        id: "pizza",
        tocLine: "World 2 — Runaway Pizza Counter: Rush-hour slice queue (Conservation & FIFO Invariants)",
        shortTab: "2 · Pizza Queue",
      },
      {
        id: "maze",
        tocLine: "World 3 — Lava-Toll Bot Race: Three-bot canyon paths (Greedy vs. BFS vs. Dijkstra)",
        shortTab: "3 · Lava-Toll Race",
      },
    ],
    soundOn: "Sound: On",
    soundOff: "Sound: Muted",
    syntaxJs: "JavaScript",
    syntaxPy: "Python",
    step1Badge: "Step 1 · Predict First",
    step2Badge: "Step 2 · Exploit / Run",
    step3Badge: "Step 3 · Flip the 12-Line Rule",
    step4Badge: "Step 4 · Craft a Smaller Counterexample",
    shareTitle: "Offline Level & Counterexample Code (ARENA1)",
    shareLoad: "Load Code",
    shareSave: "Save Bookmark",
    shareRestore: "Load Saved",
    shareCopy: "Copy Code",
    shareReset: "Reset World",
    shareLoadedOk: "Loaded ARENA1 challenge state!",
    shareSavedOk: "Saved ARENA1 bookmark locally on this device!",
    shareRestoredOk: "Restored saved ARENA1 bookmark!",
    shareNoSaved: "No saved ARENA1 bookmark on this device yet.",
    shareInvalid: "Invalid ARENA1 code — check letters and 2-character checksum.",
    shareCopied: "Copied ARENA1 code!",
    predictLockedNote: "Prediction locked while trace is active — click Reset / Clear to make a fresh pre-run prediction.",
    mazeReadyAtStart: "Ready at Start (0,0) — predict in Step 1, then run or step the race!",
    bridgeTitle: "Cross-Rung Bridge · Replay a Rung-2 Tack’s River (RIVER1) Counterexample as Code",
    bridgeDesc:
      "Built a frog-island or Space-1 counterexample in Tack’s River? Paste or load any `RIVER1-...` code to compile Tack’s picture cards into live JavaScript or Python and pinpoint the exact failing array index.",
    bridgeRunBtn: "Replay RIVER1 as Code",
    bridgeFrogBtn: "Frog-Island Trap",
    bridgeIsland0Btn: "Island-at-0 Trap",
    bridgeBadMsg: "Enter a valid RIVER1-<map>-<cards> code from Tack’s River.",
    bridgeBreakFmt: (out, idx, pos, steps, mapStr) =>
      `Counterexample Triggered: ${out} at cell index ${idx} (pos=${pos}, actions=${steps}) on [${mapStr}]`,
    bridgeOkFmt: (out, pos, steps, mapStr) =>
      `Delivered cleanly: ${out} (pos=${pos}, actions=${steps}) on [${mapStr}]`,
    fieldCardTitle: "Your Accumulating Rule-Hacker Field Card",
    fieldCardItems: [
      "Transition vs. State: Checking `here !== '.'` rewards standing still; `here !== prev` catches entry; resetting a `seen` set on `'.'` prevents 2-pad pacing AND repeated server outage alerts.",
      "Conservation & FIFO Fairness: Guard `stock >= slices` so inventory never drops to `-1`, AND require `queue.length === 0` so small orders never starve waiting families.",
      "Hops vs. Weighted Cost: Greedy chases Manhattan distance into pockets; BFS (`queue.shift()`) minimizes steps blind to tolls; Dijkstra (`pq.popMin()`) settles lowest cumulative cost first.",
    ],

    crystal: {
      heading: "World 1 — Crystal Arena: The Glowing Pad Scoreboard",
      workedIntro:
        "Worked trace before you move: Start on ordinary ground (`.`) left of glowing Pad `A`. Every beat the buggy loop checks `if (here !== '.') score += 1`. Step right onto `A` on Beat 1 (`1` move), then press Stay (`●`) four times: `A, A, A, A, A` pays 5 crystals in 1 move!",
      predictQ:
        "Before pressing move: Under the naive fix \"Pay at most once per pad for the entire match\", what score does a fair return trip `A → . → A` earn?",
      predictOpts: [
        { id: "p1", text: "2 crystals — leaving to ground resets the pad", ok: false },
        { id: "p2", text: "1 crystal — 'pay once ever' breaks legitimate return trips!", ok: true },
        { id: "p3", text: "3 crystals — ground also pays 1 crystal", ok: false },
      ],
      predictRight:
        "Spot on! Remembering `A` forever stops standing-farming, yet punishes a player who leaves to `.` and fights their way back to `A`.",
      predictWrong:
        "Test it in Rule 2 right after exploiting Rule 1: an all-match `ever` set never forgets `A` on `.`—so `A → . → A` only pays 1 crystal!",
      exploitQuest: "Exploit Goal: Earn 5+ crystals on the Buggy Scoreboard using at most 1 move!",
      exploitDone: "Exploit Unlocked! 5+ crystals farmed in 1 move by standing still on a level-triggered pad.",
      dpadUp: "↑ Up",
      dpadLeft: "← Left",
      dpadStay: "● Stay (1 Beat)",
      dpadRight: "→ Right",
      dpadDown: "↓ Down",
      presetStand: "Run: Stand on A (1 move, 5 beats)",
      presetReturn: "Run: Return Trip (A → . → A)",
      presetPace: "Run: 2-Pad Pace (A ↔ B)",
      clearMoves: "Clear Route",
      statsMoves: "Moves",
      statsBeats: "Beats",
      buggyBoard: "Buggy Engine (Rule 1)",
      yourBoard: "Your Active Rule",
      fairBoard: "Fair Lap Target",
      rulePickerLabel: "Flip the scoring guard inside the 12-line loop:",
      rules: [
        {
          id: "level",
          label: "Rule 1 · Buggy Level (`here !== '.'`)",
          summary: "Checks position instead of transition—standing on A farms 1 crystal every beat.",
        },
        {
          id: "once_ever",
          label: "Rule 2 · Naive 'Pay Once Ever'",
          summary: "Blocks standing farm, but breaks legitimate return `A → . → A` (pays 1 instead of 2!).",
        },
        {
          id: "edge",
          label: "Rule 3 · Edge Trigger (`here !== prev`)",
          summary: "Fixes standing & returns, but `A → B → A → B` adjacent pacing farms crystals without touching `.`!",
        },
        {
          id: "lap",
          label: "Rule 4 · Fair Excursion Set (Reset on `.`)",
          summary: "Pays once per pad per excursion off ground—and deduplicates repeated work outage alerts!",
        },
      ],
      timelineTitle: "Dual Beat-by-Beat Timeline (Buggy vs. Your Rule)",
      timelineEmpty: "Tap → Right or a preset route above to record beats.",
      outageAside:
        "Production connection: Staying on Pad A is identical to a printer reporting 'out of paper' every 60 seconds. You want one alert when the outage starts, zero duplicates while it stays broken, and a new alert only after recovery (`.`).",
      counterTitle:
        "Select Rule 2 ('Pay Once Ever') or Rule 3 ('Edge Trigger'), then drive or paint a <= 4-beat route where Your Rule disagrees with Fair Lap!",
      painterToggleOff: "Edit Arena Pads: Off (Move Mode)",
      painterToggleOn: "Edit Arena Pads: On (Tap Grid to Cycle . → A → B → C)",
      counterPending: "Current route matches Fair Lap (or exceeds 4 beats). Try breaking Rule 2 or Rule 3 in <= 4 beats!",
      counterSolved: "Minimal Counterexample Found! In <= 4 beats you proved why that tempting fix diverges from Fair Lap.",
      guideQ:
        "Guiding check: Why does `here !== prev` stop standing-farming on one pad, yet still lose to two adjacent pads `A` and `B`?",
    },

    pizza: {
      heading: "World 2 — Runaway Pizza Counter: FIFO Queues & Non-Negative Stock",
      workedIntro:
        "Worked trace: 2 slices sit on the warming rack. Mia arrives first and orders 3 slices (`2 < 3`, so Mia must wait). Leo arrives second and orders 1 slice. If your code only checks `stock >= order.slices` without checking `queue.length === 0`, Leo jumps ahead of Mia and grabs a slice while Mia waits!",
      predictQ:
        "Start with 2 slices. Event 1: Mia orders 3. Event 2: Leo orders 1. Event 3: Oven bakes +2 slices. Under strict Fair FIFO, who gets served and how many slices remain?",
      predictOpts: [
        { id: "q1", text: "Only Leo is served; 3 slices remain while Mia still waits", ok: false },
        { id: "q2", text: "Mia is served first (3), then Leo (1); 0 slices remain", ok: true },
        { id: "q3", text: "Stock drops to -1 when Mia orders 3", ok: false },
      ],
      predictRight:
        "Exact! Nobody jumps Mia: stock stays at 2 until +2 bakes (total 4), then the `while` loop drains Mia (4 -> 1) AND Leo (1 -> 0) in arrival order!",
      predictWrong:
        "Trace the FIFO invariant: Leo must join the queue behind Mia (`stock` stays 2). When +2 slices finish baking, `stock` hits 4—serving Mia (3) and then Leo (1)!",
      guardStockBtnOn: "Guard 1 (`stock >= slices`): ON (No -1 Air Slices)",
      guardStockBtnOff: "Guard 1 (`stock >= slices`): OFF (Bug: Allows -1 Stock!)",
      guardFifoBtnOn: "Guard 2 (`queue.length === 0` + FIFO Drain): ON",
      guardFifoBtnOff: "Guard 2 (`queue.length === 0` + FIFO Drain): OFF (Bug: Queue Jumping!)",
      presetUnderflow: "Scenario 1: -1 Air-Slice Underflow",
      presetJump: "Scenario 2: Mia (3) vs. Leo (1) Queue Jump",
      presetRush: "Scenario 3: Big Oven Batch Drain",
      rackLabel: "Warming Rack Stock",
      waitingLabel: "FIFO Waiting Line",
      servedLabel: "Served Order",
      emptyLine: "No guests waiting",
      noneServed: "None yet",
      buggyCol: "Buggy Counter",
      yourCol: "Your Guarded Counter",
      fairCol: "Fair FIFO Target",
      tickPrev: "◀ Prev Tick",
      tickNext: "Next Tick ▶",
      tickAll: "Jump to Final Tick",
      builderLabel: "Craft Custom Arrival & Bake Sequence:",
      initMinus: "Start Slices -",
      initPlus: "Start Slices +",
      addMia3: "+ Mia (3)",
      addLeo1: "+ Leo (1)",
      addZoe2: "+ Zoe (2)",
      addSam4: "+ Sam (4)",
      addBake1: "+ Bake +1",
      addBake2: "+ Bake +2",
      addBake4: "+ Bake +4",
      popEvent: "Undo Event",
      clearEvents: "Clear Events",
      counterTitle:
        "Counterexample Goal: Craft a <= 3-event sequence where Queue-Jumping (`Guard 1 ON, Guard 2 OFF`) produces a different served list than Fair FIFO!",
      counterSolved:
        "FIFO Counterexample Locked! In <= 3 events you exposed head-of-line queue jumping without ever going below 0 slices.",
      counterPending:
        "Add or edit events (`<= 3` events total) so a small order arrives while a larger order is waiting.",
      guideQ:
        "Guiding check: Why does a single `if (queue.length > 0 && stock >= queue[0].slices)` on `BAKE` fail when an 8-slice tray comes out of the oven?",
    },

    maze: {
      heading: "World 3 — Lava-Toll Bot Race: Greedy vs. BFS vs. Weighted Dijkstra",
      workedIntro:
        "Worked trace: Three bots race from `S (0,0)` to `G`. Bot 1 (Greedy) steps toward smaller Manhattan distance and walks into wall pockets or free-tile lava traps. Bot 2 (BFS) uses a FIFO queue to guarantee the fewest steps—even across `9`-damage lava! Bot 3 (Dijkstra) pops the lowest cumulative `[cost, cell]` from a Priority Queue.",
      predictQ:
        "A top corridor reaches Goal in 4 steps across two `9`-lava tiles (cost 19). A winding road takes 8 steps across `0`-cost stone and one `2`-mud tile (cost 3). Who wins fewest steps, and who takes least damage?",
      predictOpts: [
        { id: "m1", text: "BFS takes fewest steps (4); Dijkstra takes least damage (cost 3)", ok: true },
        { id: "m2", text: "BFS automatically avoids lava because 9 > 0", ok: false },
        { id: "m3", text: "Dijkstra always takes fewer steps than BFS", ok: false },
      ],
      predictRight:
        "Exactly! Unweighted BFS treats every passable step as 1 hop, while Dijkstra gladly spends 4 extra steps on free stone to save 16 lava damage.",
      predictWrong:
        "Remember: unweighted BFS never looks at tile numbers `0..9`—it only counts hops! Dijkstra orders its Priority Queue by total toll paid so far.",
      brushLabel: "Paint Terrain on the Grid (Tap any square except Start S):",
      brushWall: "Wall # (-1)",
      brushRoad: "Free Road (0)",
      brushMud: "Mud (+2)",
      brushLava: "Lava (+9)",
      size4: "4×4 Compact",
      size5: "5×5 Arena",
      size7: "7×7 Gauntlet",
      presetBait: "Preset: Lava Bait Shortcut",
      presetPocket: "Preset: Greedy Wall Pocket",
      presetVolcano: "Preset: 7×7 Volcano",
      raceRun: "▶ Race All 3 Bots",
      racePrev: "◀ Step",
      raceNext: "Step ▶",
      raceEnd: "Finish ⏭",
      codeToggleDijkstra: "12-Line Code: Weighted Dijkstra (`pq.popMin`)",
      codeToggleBfs: "12-Line Code: Unweighted BFS (`queue.shift`)",
      pqTitle: "Live Dijkstra Priority Queue Readout `[cost, (r,c)]`",
      botGreedy: "Bot 1 · Greedy Manhattan",
      botBfs: "Bot 2 · Fewest-Steps BFS",
      botDijkstra: "Bot 3 · Lowest-Toll Dijkstra",
      statusReached: "Reached Goal",
      statusTrapped: "Trapped / Blocked!",
      colSteps: "Steps",
      colWave: "Visited",
      colCost: "Lava Toll",
      breakTitle:
        "Break Greedy & BFS Mode: Paint a map where (A) Greedy gets trapped or overpays, AND (B) BFS pays at least 3× more toll than Dijkstra!",
      badgeGreedyOk: "✓ Target A: Greedy Broken!",
      badgeGreedyWait: "○ Target A: Trap Greedy or beat Greedy's toll",
      badgeBfsOk: "✓ Target B: BFS Pays >= 3× Dijkstra's Toll!",
      badgeBfsWait: "○ Target B: Make BFS pay >= 3× Dijkstra's toll",
      doubleWin: "Double Bot-Breaker Unlocked! One map defeated both local Greedy blinders and unweighted BFS.",
      guideQ:
        "Guiding check: Why must Dijkstra allow updating a neighbor’s cost (`cost + toll < best[nr][nc]`) instead of locking a cell the very first time it enters the queue?",
    },
  },

  hi: {
    breadcrumb: "← एल्गोरिदमिक सोच (Algorithmic Thinking)",
    eyebrow: "पायदान 3 · गेम और नियम हैकर · उम्र 10–14",
    title: "क्रिस्टल एरीना, पिज़्ज़ा क्यू और लावा-टोल बॉट रेस",
    pitch:
      "हर मल्टीप्लेयर गेम, टिकट काउंटर और सर्वर अलर्ट छोटे स्टेट नियमों पर चलता है। पहले तीन असली गेम इंजनों की कमज़ोरी पकड़कर उन्हें हैक करें—फिर बगल का 12-लाइन कोड बदलकर नियम पक्का करें।",
    rosettaNote:
      "याद है टैक का मेंढक वाला टापू और किट का छूटा हुआ ढोल? बस चलाने से पहले किट और ढोल दोनों को जाँचना, मेंढक को पैनकेक खिलाने से पहले रुकना, और क्रिस्टल पैड का बग ठीक करना—तीनों एक ही आदत हैं: कदम उठाने से पहले स्टेट ट्रांज़िशन जाँचो।",
    buildPromise:
      "यहाँ आप बनाएँगे और तोड़ेंगे: (1) एक्सकर्शन-सेट पैड स्कोरर (जो बार-बार बजने वाले सर्वर आउटेज अलर्ट भी रोकता है), (2) नॉन-नेगेटिव FIFO पिज़्ज़ा क्यू, और (3) वेटेड Dijkstra बॉट + सबसे छोटा काउंटर-एग्ज़ाम्पल मैप।",
    mapCaption: "तीनों दुनियाओं का 4-कदम नियम: अनुमान लगाएँ → बग एक्सप्लॉइट करें → 12-लाइन कोड पलटें → छोटा काउंटर-एग्ज़ाम्पल बनाएँ",
    mapStage1: "1. क्रिस्टल एरीना · State व Excursion Set",
    mapStage2: "2. पिज़्ज़ा काउंटर · FIFO Queue व stock >= 0",
    mapStage3: "3. लावा-टोल रेस · BFS कदम बनाम Dijkstra खर्च",
    tocHeading: "नियम हैकिंग की तीन इंटरैक्टिव दुनियाएँ",
    worlds: [
      {
        id: "crystal",
        tocLine: "दुनिया 1 — क्रिस्टल एरीना: चमकते पैड का स्कोरबोर्ड (Level बनाम Edge बनाम Excursion Set)",
        shortTab: "1 · क्रिस्टल एरीना",
      },
      {
        id: "pizza",
        tocLine: "दुनिया 2 — पिज़्ज़ा काउंटर: भीड़-भरी स्लाइस कतार (स्टॉक सुरक्षा व FIFO नियम)",
        shortTab: "2 · पिज़्ज़ा क्यू",
      },
      {
        id: "maze",
        tocLine: "दुनिया 3 — लावा-टोल बॉट रेस: तीन बॉट की घाटी दौड़ (Greedy बनाम BFS बनाम Dijkstra)",
        shortTab: "3 · लावा-टोल रेस",
      },
    ],
    soundOn: "आवाज़: चालू",
    soundOff: "आवाज़: बंद",
    syntaxJs: "JavaScript",
    syntaxPy: "Python",
    step1Badge: "कदम 1 · पहले अनुमान लगाएँ",
    step2Badge: "कदम 2 · चलाएँ और बग पकड़ें",
    step3Badge: "कदम 3 · 12-लाइन कोड पलटें",
    step4Badge: "कदम 4 · छोटा काउंटर-एग्ज़ाम्पल बनाएँ",
    shareTitle: "ऑफ़लाइन लेवल और चैलेंज कोड (ARENA1)",
    shareLoad: "कोड लोड करें",
    shareSave: "बुकमार्क सहेजें",
    shareRestore: "सहेजा खोलें",
    shareCopy: "कोड कॉपी करें",
    shareReset: "रीसेट करें",
    shareLoadedOk: "ARENA1 चैलेंज लोड हो गया!",
    shareSavedOk: "ARENA1 बुकमार्क इस डिवाइस पर सहेजा गया!",
    shareRestoredOk: "सहेजा गया ARENA1 बुकमार्क खोल दिया गया!",
    shareNoSaved: "अभी कोई सहेजा गया ARENA1 बुकमार्क नहीं है।",
    shareInvalid: "अमान्य ARENA1 कोड — अक्षर और अंतिम 2 चेकसम जाँचें।",
    shareCopied: "ARENA1 कोड कॉपी हो गया!",
    predictLockedNote: "रन चलते समय अनुमान लॉक रहता है — नया अनुमान लगाने के लिए रीसेट करें।",
    mazeReadyAtStart: "शुरुआत (0,0) पर तैयार — कदम 1 में अनुमान लगाएँ, फिर रेस चलाएँ!",
    bridgeTitle: "क्रॉस-पायदान पुल · पायदान-2 टैक की नदी (RIVER1) को असली कोड में चलाएँ",
    bridgeDesc:
      "टैक की नदी से कोई भी `RIVER1-...` काउंटर-एग्ज़ाम्पल कोड यहाँ चलाएँ और देखें कि चित्र-कार्ड असली JavaScript / Python लूप में किस इंडेक्स पर टूटते हैं।",
    bridgeRunBtn: "RIVER1 कोड चलाएँ",
    bridgeFrogBtn: "मेंढक-टापू जाल",
    bridgeIsland0Btn: "जगह-1 टापू जाल",
    bridgeBadMsg: "सही RIVER1-<map>-<cards> कोड दर्ज करें।",
    bridgeBreakFmt: (out, idx, pos, steps, mapStr) =>
      `काउंटर-एग्ज़ाम्पल पकड़ा गया: ${out} — सेल इंडेक्स ${idx} पर (pos=${pos}, कदम=${steps}) [${mapStr}]`,
    bridgeOkFmt: (out, pos, steps, mapStr) =>
      `सफल डिलीवरी: ${out} (pos=${pos}, कदम=${steps}) [${mapStr}]`,
    fieldCardTitle: "आपका नियम-हैकर फ़ील्ड कार्ड",
    fieldCardItems: [
      "स्थिति बनाम बदलाव: `here !== '.'` खड़े रहने पर भी इनाम देता है; `here !== prev` प्रवेश पकड़ता है; `'.'` पर `seen` सेट साफ़ करने से 2-पैड फ़ार्मिंग और डुप्लिकेट आउटेज अलर्ट दोनों रुकते हैं।",
      "स्टॉक सुरक्षा और FIFO न्याय: `stock >= slices` से स्टॉक कभी `-1` नहीं होता, और `queue.length === 0` से छोटा ऑर्डर इंतज़ार करते परिवार से आगे नहीं कूदता।",
      "कदम बनाम कुल खर्च: Greedy नज़दीकी दूरी देखकर जेब में फँसता है; BFS (`queue.shift()`) टोल अनदेखा कर कदम गिनता है; Dijkstra (`pq.popMin()`) सबसे कम कुल टोल वाला रास्ता चुनता है।",
    ],

    crystal: {
      heading: "दुनिया 1 — क्रिस्टल एरीना: चमकते पैड का स्कोरबोर्ड",
      workedIntro:
        "चाल चलने से पहले ट्रेस देखें: खिलाड़ी साधारण ज़मीन (`.`) पर चमकते पैड `A` के बाईं ओर खड़ा है। बगी इंजन हर बीट पर `if (here !== '.') score += 1` जाँचता है। बीट 1 पर दाएँ `A` पर जाएँ (`1` चाल) और चार बार Stay (`●`) दबाएँ: `A, A, A, A, A` से 1 चाल में 5 क्रिस्टल मिल जाते हैं!",
      predictQ:
        "अनुमान लगाएँ: अगर कोई जल्दबाज़ी में नियम लगाए \"पूरे मैच में हर पैड सिर्फ़ एक बार क्रिस्टल देगा\", तो `A → . → A` (वापस ज़मीन पर जाकर दोबारा आने) पर कितने क्रिस्टल मिलेंगे?",
      predictOpts: [
        { id: "p1", text: "2 क्रिस्टल — ज़मीन पर जाने से पैड रीसेट होगा", ok: false },
        { id: "p2", text: "सिर्फ़ 1 क्रिस्टल — 'पूरे मैच में एक बार' असली वापसी को तोड़ देता है!", ok: true },
        { id: "p3", text: "3 क्रिस्टल — ज़मीन भी 1 क्रिस्टल देगी", ok: false },
      ],
      predictRight:
        "बिल्कुल सही! `ever` सेट `A` को कभी नहीं भूलता—इसलिए ईमानदारी से `.` पर लौटकर दोबारा `A` पर आने वाले खिलाड़ी को भी दूसरा क्रिस्टल नहीं मिलता।",
      predictWrong:
        "नियम 2 चुनकर `A → . → A` चलाकर देखें: बिना रीसेट वाला सेट कभी साफ़ नहीं होता, इसलिए वापसी पर सिर्फ़ 1 क्रिस्टल मिलता है!",
      exploitQuest: "एक्सप्लॉइट लक्ष्य: ज़्यादा से ज़्यादा 1 चाल चलकर बगी स्कोरबोर्ड पर 5+ क्रिस्टल कमाएँ!",
      exploitDone: "एक्सप्लॉइट सफल! सिर्फ़ 1 चाल में पैड पर खड़े रहकर आपने 5+ क्रिस्टल कमा लिए।",
      dpadUp: "↑ ऊपर",
      dpadLeft: "← बाएँ",
      dpadStay: "● रुकें (1 बीट)",
      dpadRight: "→ दाएँ",
      dpadDown: "↓ नीचे",
      presetStand: "चलाएँ: A पर खड़े रहें (1 चाल, 5 बीट)",
      presetReturn: "चलाएँ: वापसी यात्रा (A → . → A)",
      presetPace: "चलाएँ: 2-पैड चहलकदमी (A ↔ B)",
      clearMoves: "चालें साफ़ करें",
      statsMoves: "चालें",
      statsBeats: "बीट्स",
      buggyBoard: "बगी इंजन (नियम 1)",
      yourBoard: "आपका चुना नियम",
      fairBoard: "निष्पक्ष लैप स्कोर",
      rulePickerLabel: "12-लाइन लूप के अंदर स्कोरिंग नियम बदलें:",
      rules: [
        {
          id: "level",
          label: "नियम 1 · बगी लेवल जाँच (`here !== '.'`)",
          summary: "बदलाव नहीं, जगह देखता है—पैड A पर खड़े रहने से हर बीट क्रिस्टल मिलता है।",
        },
        {
          id: "once_ever",
          label: "नियम 2 · भोला सुधार 'पूरे मैच में एक बार'",
          summary: "खड़े रहने की चीटिंग रोकता है, पर `A → . → A` असली वापसी तोड़ देता है (2 की जगह 1)!",
        },
        {
          id: "edge",
          label: "नियम 3 · एज ट्रिगर (`here !== prev`)",
          summary: "खड़े रहना और वापसी ठीक, पर सटे पैड `A → B → A → B` पर बिना `.` छुए अनंत क्रिस्टल!",
        },
        {
          id: "lap",
          label: "नियम 4 · निष्पक्ष एक्सकर्शन सेट (`.` पर रीसेट)",
          summary: "ज़मीन छोड़ने के प्रति दौरे हर पैड पर एक क्रिस्टल—और आउटेज अलर्ट डी-डुप्लिकेशन जैसा सटीक!",
        },
      ],
      timelineTitle: "हर बीट की दोहरी टाइमलाइन (बगी बनाम आपका नियम)",
      timelineEmpty: "बीट्स रिकॉर्ड करने के लिए ऊपर → दाएँ या कोई प्रीसेट दबाएँ।",
      outageAside:
        "असली इंजीनियरिंग जुड़ाव: पैड A पर खड़े रहना बिल्कुल वैसा है जैसे कागज़ खत्म होने पर प्रिंटर हर मिनट 'Out of Paper' भेजे। हमें खराबी शुरू होने पर 1 अलर्ट चाहिए, ठीक होने (`.`) के बाद ही नया अलर्ट।",
      counterTitle:
        "नियम 2 या नियम 3 चुनें और <= 4 बीट का सबसे छोटा रास्ता बनाएँ जहाँ आपका नियम निष्पक्ष लैप स्कोर से अलग उत्तर दे!",
      painterToggleOff: "पैड पेंटर: बंद (खिलाड़ी चलाएँ)",
      painterToggleOn: "पैड पेंटर: चालू (ग्रिड टैप कर . → A → B → C बदलें)",
      counterPending: "अभी रास्ता निष्पक्ष स्कोर से मेल खाता है (या 4 बीट से लंबा है)। <= 4 बीट में नियम 2 या 3 तोड़ें!",
      counterSolved: "सबसे छोटा काउंटर-एग्ज़ाम्पल मिल गया! <= 4 बीट में आपने अधूरे नियम की गलती साबित कर दी।",
      guideQ:
        "सोचने का सवाल: `here !== prev` एक पैड पर खड़े रहने की चीटिंग रोक देता है, फिर भी दो सटे पैड `A` और `B` के बीच क्यों हार जाता है?",
    },

    pizza: {
      heading: "दुनिया 2 — पिज़्ज़ा काउंटर: FIFO कतार और `stock >= 0` नियम",
      workedIntro:
        "ट्रेस समझें: रैक पर 2 स्लाइस हैं। मिया पहले आकर 3 स्लाइस माँगती है (`2 < 3`, इसलिए मिया लाइन में लगती है)। लियो बाद में आकर 1 स्लाइस माँगता है। अगर कोड `queue.length === 0` जाँचे बिना सिर्फ़ `stock >= order.slices` देखे, तो लियो लाइन कूदकर स्लाइस ले जाता है!",
      predictQ:
        "शुरुआत: 2 स्लाइस। घटना 1: मिया 3 माँगती है। घटना 2: लियो 1 माँगता है। घटना 3: ओवन से +2 स्लाइस आते हैं। निष्पक्ष FIFO में किसको पिज़्ज़ा मिलेगा और कितने स्लाइस बचेंगे?",
      predictOpts: [
        { id: "q1", text: "सिर्फ़ लियो को मिलेगा; 3 स्लाइस बचेंगे और मिया इंतज़ार करेगी", ok: false },
        { id: "q2", text: "पहले मिया (3), फिर लियो (1); अंत में 0 स्लाइस बचेंगे", ok: true },
        { id: "q3", text: "मिया के माँगते ही स्टॉक -1 हो जाएगा", ok: false },
      ],
      predictRight:
        "एकदम सटीक! लियो मिया के पीछे लाइन में लगता है (`stock` 2 रहता है)। +2 बेक होते ही `stock` 4 होता है, और `while` लूप क्रम से मिया (3) व लियो (1) दोनों को परोस देता है!",
      predictWrong:
        "FIFO नियम याद रखें: जब कोई लाइन में हो तो नया ग्राहक सीधे काउंटर से नहीं ले सकता। `2 + 2 = 4` स्लाइस होने पर पहले मिया (3) और तुरंत बाद लियो (1) को स्लाइस मिलते हैं!",
      guardStockBtnOn: "गार्ड 1 (`stock >= slices`): चालू (-1 हवा-स्लाइस बंद)",
      guardStockBtnOff: "गार्ड 1 (`stock >= slices`): बंद (बग: -1 स्टॉक संभव!)",
      guardFifoBtnOn: "गार्ड 2 (`queue.length === 0` + FIFO निकासी): चालू",
      guardFifoBtnOff: "गार्ड 2 (`queue.length === 0` + FIFO निकासी): बंद (बग: लाइन कूदना!)",
      presetUnderflow: "परिदृश्य 1: -1 हवा-स्लाइस बग",
      presetJump: "परिदृश्य 2: मिया (3) बनाम लियो (1) लाइन-जम्प",
      presetRush: "परिदृश्य 3: बड़ा ओवन बैच निकासी",
      rackLabel: "काउंटर पर उपलब्ध स्लाइस",
      waitingLabel: "FIFO प्रतीक्षा लाइन",
      servedLabel: "परोसे गए ग्राहक",
      emptyLine: "कोई कतार में नहीं",
      noneServed: "अभी कोई नहीं",
      buggyCol: "बगी काउंटर",
      yourCol: "आपका काउंटर",
      fairCol: "निष्पक्ष FIFO लक्ष्य",
      tickPrev: "◀ पिछला टिक",
      tickNext: "अगला टिक ▶",
      tickAll: "अंतिम टिक पर जाएँ",
      builderLabel: "अपना ऑर्डर और बेक क्रम बनाएँ:",
      initMinus: "शुरुआती स्लाइस -",
      initPlus: "शुरुआती स्लाइस +",
      addMia3: "+ Mia (3)",
      addLeo1: "+ Leo (1)",
      addZoe2: "+ Zoe (2)",
      addSam4: "+ Sam (4)",
      addBake1: "+ बेक +1",
      addBake2: "+ बेक +2",
      addBake4: "+ बेक +4",
      popEvent: "आख़िरी हटाएँ",
      clearEvents: "सब साफ़ करें",
      counterTitle:
        "काउंटर-एग्ज़ाम्पल लक्ष्य: <= 3 घटनाओं का क्रम बनाएँ जहाँ लाइन-जम्प (`गार्ड 1 चालू, गार्ड 2 बंद`) निष्पक्ष FIFO से अलग क्रम में परोसे!",
      counterSolved:
        "FIFO काउंटर-एग्ज़ाम्पल तैयार! <= 3 घटनाओं में आपने दिखा दिया कि बिना `queue.length === 0` के लाइन टूटती है।",
      counterPending:
        "<= 3 घटनाएँ जोड़ें जहाँ बड़े ऑर्डर के इंतज़ार के दौरान छोटा ऑर्डर आ जाए।",
      guideQ:
        "सोचने का सवाल: ओवन से 8 स्लाइस आने पर `while` की जगह सिर्फ़ एक `if (queue.length > 0 && stock >= queue[0].slices)` लिखने से क्या गड़बड़ होगी?",
    },

    maze: {
      heading: "दुनिया 3 — लावा-टोल बॉट रेस: Greedy बनाम BFS बनाम Dijkstra",
      workedIntro:
        "ट्रेस समझें: `S (0,0)` से `G` तक तीन बॉट दौड़ते हैं। बॉट 1 (Greedy) सिर्फ़ मंज़िल की सीधी दूरी घटाता है और दीवार की जेब या लावा जाल में फँस जाता है। बॉट 2 (BFS) सबसे कम कदम गिनता है—चाहे `9` टोल वाले लावा से गुज़रना पड़े! बॉट 3 (Dijkstra) Priority Queue से हमेशा सबसे कम कुल `[cost, cell]` निकालता है।",
      predictQ:
        "सीधा रास्ता 4 कदमों में दो `9`-लावा टाइलों से गुज़रता है (खर्च 19)। घूमकर जाने वाली मुफ़्त सड़क 8 कदमों में एक `2`-कीचड़ टाइल से जाती है (खर्च 3)। सबसे कम कदम कौन लेगा और सबसे कम नुकसान किसका होगा?",
      predictOpts: [
        { id: "m1", text: "BFS सबसे कम कदम (4) लेगा; Dijkstra सबसे कम टोल खर्च (3) करेगा", ok: true },
        { id: "m2", text: "BFS अपने आप लावा से बचेगा क्योंकि 9 > 0", ok: false },
        { id: "m3", text: "Dijkstra हमेशा BFS से कम कदम चलता है", ok: false },
      ],
      predictRight:
        "शानदार! अनवेटेड BFS हर कदम को 1 मानता है, जबकि Dijkstra 16 लावा डैमेज बचाने के लिए खुशी-खुशी 4 मुफ़्त कदम ज़्यादा चलता है।",
      predictWrong:
        "ध्यान दें: अनवेटेड BFS टाइल का टोल `0..9` नहीं देखता, सिर्फ़ कदम गिनता है! कुल टोल बचाने का काम Dijkstra की Priority Queue करती है।",
      brushLabel: "ग्रिड पर ज़मीन पेंट करें (Start S को छोड़कर किसी भी खाने को टैप करें):",
      brushWall: "दीवार # (-1)",
      brushRoad: "मुफ़्त सड़क (0)",
      brushMud: "कीचड़ (+2)",
      brushLava: "लावा (+9)",
      size4: "4×4 छोटा",
      size5: "5×5 एरीना",
      size7: "7×7 विशाल",
      presetBait: "प्रीसेट: लावा शॉर्टकट जाल",
      presetPocket: "प्रीसेट: Greedy बंद गली",
      presetVolcano: "प्रीसेट: 7×7 ज्वालामुखी",
      raceRun: "▶ तीनों बॉट दौड़ाएँ",
      racePrev: "◀ कदम",
      raceNext: "कदम ▶",
      raceEnd: "अंत ⏭",
      codeToggleDijkstra: "12-लाइन कोड: वेटेड Dijkstra (`pq.popMin`)",
      codeToggleBfs: "12-लाइन कोड: अनवेटेड BFS (`queue.shift`)",
      pqTitle: "लाइव Dijkstra Priority Queue फ्रंटियर `[cost, (r,c)]`",
      botGreedy: "बॉट 1 · Greedy मैनहट्टन",
      botBfs: "बॉट 2 · कम-कदम BFS",
      botDijkstra: "बॉट 3 · कम-टोल Dijkstra",
      statusReached: "मंज़िल पर पहुँचा",
      statusTrapped: "फँस गया / रास्ता बंद!",
      colSteps: "कदम",
      colWave: "जाँचे खाने",
      colCost: "लावा टोल",
      breakTitle:
        "Greedy और BFS दोनों को हराएँ: ऐसा मैप पेंट करें जहाँ (A) Greedy फँस जाए या ज़्यादा टोल दे, और (B) BFS, Dijkstra से कम-से-कम 3× ज़्यादा टोल भरे!",
      badgeGreedyOk: "✓ लक्ष्य A: Greedy हार गया!",
      badgeGreedyWait: "○ लक्ष्य A: Greedy को फँसाएँ या महँगे रास्ते भेजें",
      badgeBfsOk: "✓ लक्ष्य B: BFS ने >= 3× टोल भरा!",
      badgeBfsWait: "○ लक्ष्य B: BFS को Dijkstra से >= 3× टोल भरवाएँ",
      doubleWin: "डबल बॉट-ब्रेकर! आपके एक ही मैप ने Greedy और BFS दोनों की कमज़ोरी साबित कर दी।",
      guideQ:
        "सोचने का सवाल: पहली बार क्यू में आते ही सेल को लॉक करने के बजाय Dijkstra को पड़ोसी का खर्च दोबारा अपडेट (`cost + toll < best[nr][nc]`) क्यों करना पड़ता है?",
    },
  },

  "zh-Hans": {
    breadcrumb: "← 算法思维 (Algorithmic Thinking)",
    eyebrow: "第 3 阶 · 游戏规则黑客 · 10–14 岁",
    title: "水晶竞技场、披萨队列与熔岩过路费竞速",
    pitch:
      "每一款联机游戏、售票队列和故障报警器都由十几行状态规则驱动。先在三个可玩的小游戏里利用漏洞刷分，再亲手翻转旁边的 12 行代码堵住漏洞。",
    rosettaNote:
      "还记得塔克的小岛青蛙和吉特落下的小鼓吗？发车前确认吉特和鼓都上车、在喂青蛙前停住木板循环、以及修复水晶踏板刷分漏洞，背后是同一个思维习惯：行动前先守住状态转移不变量。",
    buildPromise:
      "你将亲手攻破并修复：(1) 离地巡回集合计分器（同样用于服务器故障报警去重），(2) 杜绝 -1 空气披萨与插队的 FIFO 队列，以及 (3) 加权 Dijkstra 寻路机器人与极小反例地图。",
    mapCaption: "贯穿三个世界的四步循环：先预测 → 玩出漏洞 → 翻转 12 行代码 → 构造极小反例",
    mapStage1: "1. 水晶竞技场 · 状态转移与巡回集",
    mapStage2: "2. 披萨柜台 · FIFO 队列与 stock >= 0",
    mapStage3: "3. 熔岩竞速 · BFS 步数 vs Dijkstra 代价",
    tocHeading: "三个可玩可改的规则黑客世界",
    worlds: [
      {
        id: "crystal",
        tocLine: "世界 1 — 水晶竞技场：发光踏板计分之谜（位置检查 vs 边沿触发 vs 巡回集合）",
        shortTab: "1 · 水晶竞技场",
      },
      {
        id: "pizza",
        tocLine: "世界 2 — 失控披萨柜台：高峰期切片等候线（FIFO 与非负库存守恒）",
        shortTab: "2 · 披萨队列",
      },
      {
        id: "maze",
        tocLine: "世界 3 — 熔岩过路费竞速：三机器人峡谷寻路（贪心 vs BFS vs Dijkstra）",
        shortTab: "3 · 熔岩竞速",
      },
    ],
    soundOn: "音效：开启",
    soundOff: "音效：静音",
    syntaxJs: "JavaScript",
    syntaxPy: "Python",
    step1Badge: "第 1 步 · 先做预测",
    step2Badge: "第 2 步 · 触发漏洞",
    step3Badge: "第 3 步 · 翻转 12 行规则",
    step4Badge: "第 4 步 · 构造更小的反例",
    shareTitle: "离线关卡与反例挑战码 (ARENA1)",
    shareLoad: "加载挑战码",
    shareSave: "保存书签",
    shareRestore: "读取书签",
    shareCopy: "复制挑战码",
    shareReset: "重置当前世界",
    shareLoadedOk: "已加载 ARENA1 挑战状态！",
    shareSavedOk: "已在本机离线保存 ARENA1 书签！",
    shareRestoredOk: "已读取本机保存的 ARENA1 书签！",
    shareNoSaved: "本机还没有已保存的 ARENA1 书签。",
    shareInvalid: "无效的 ARENA1 挑战码 — 请检查字符与末尾两位校验码。",
    shareCopied: "已复制 ARENA1 挑战码！",
    predictLockedNote: "运行已开始，预测已锁定——点击重置回到第 0 步即可重新预测。",
    mazeReadyAtStart: "起点 (0,0) 就绪 —— 请先在第 1 步预测，再启动竞速！",
    bridgeTitle: "跨阶桥梁 · 把第 2 阶《塔克的河》(RIVER1) 反例编译成真实代码回放",
    bridgeDesc:
      "粘贴或加载你在《塔克的河》设计的 `RIVER1-...` 反例小河，把发条海狸的指令卡实时编译成 JavaScript / Python 代码并定位出错下标。",
    bridgeRunBtn: "回放 RIVER1 代码",
    bridgeFrogBtn: "青蛙小岛陷阱",
    bridgeIsland0Btn: "第 1 格小岛陷阱",
    bridgeBadMsg: "请输入有效的 RIVER1-<地图>-<卡片> 代码。",
    bridgeBreakFmt: (out, idx, pos, steps, mapStr) =>
      `触发反例：${out} —— 位于第 ${idx} 格（pos=${pos}, 步数=${steps}）[${mapStr}]`,
    bridgeOkFmt: (out, pos, steps, mapStr) =>
      `顺利送达：${out}（pos=${pos}, 步数=${steps}）[${mapStr}]`,
    fieldCardTitle: "你的规则黑客随身卡片",
    fieldCardItems: [
      "位置与状态转移：`here !== '.'` 会奖励原地挂机；`here !== prev` 捕捉跨格进入；回到 `'.'` 才清空 `seen` 集合，既防双踏板刷分，也防故障重复报警。",
      "守恒与 FIFO 公平：`stock >= slices` 保证库存绝不跌到 `-1`；`queue.length === 0` 保证新来的小订单绝不插队饿死排队的家庭。",
      "步数与加权代价：贪心只看曼哈顿距离容易钻死胡同；BFS（`queue.shift()`）只算最少步数无视熔岩；Dijkstra（`pq.popMin()`）按累计最低代价出队。",
    ],

    crystal: {
      heading: "世界 1 — 水晶竞技场：发光踏板计分板",
      workedIntro:
        "先看一步步推演：角色从普通地面（`.`）出发，右侧紧挨发光踏板 `A`。漏洞引擎每拍都执行 `if (here !== '.') score += 1`。第 1 拍向右踏上 `A`（仅 `1` 次移动），接着连按四次原地等待（`●`）：路线 `A, A, A, A, A` 只移动 1 步就白拿 5 颗水晶！",
      predictQ:
        "动手前先预测：如果改成看似聪明的“整局游戏每块踏板最多只给 1 颗水晶”，那么合法往返路线 `A → . → A` 会得几分？",
      predictOpts: [
        { id: "p1", text: "2 颗水晶 —— 退回普通地面会重置踏板", ok: false },
        { id: "p2", text: "只有 1 颗水晶 ——“整局只给一次”误伤了合法折返！", ok: true },
        { id: "p3", text: "3 颗水晶 —— 普通地面也会给 1 颗", ok: false },
      ],
      predictRight:
        "完全正确！整局不清空的集合虽然堵住了原地挂机，却让真正退回 `.` 再重新杀回 `A` 的玩家拿不到第二次奖励。",
      predictWrong:
        "切换到规则 2 跑一次 `A → . → A` 就能看到：因为回到 `.` 时没有清空记录，合法的第二次登板也被吞掉了！",
      exploitQuest: "刷分目标：最多移动 1 步，在漏洞计分板上刷出 5 颗以上水晶！",
      exploitDone: "成功攻破！只移动 1 步站在原地，就在电平触发踏板上刷出了 5+ 颗水晶。",
      dpadUp: "↑ 上移",
      dpadLeft: "← 左移",
      dpadStay: "● 原地等待 (1 拍)",
      dpadRight: "→ 右移",
      dpadDown: "↓ 下移",
      presetStand: "演示：站在 A 不动 (1 步 5 拍)",
      presetReturn: "演示：合法往返 (A → . → A)",
      presetPace: "演示：双踏板横跳 (A ↔ B)",
      clearMoves: "清空路线",
      statsMoves: "移动次数",
      statsBeats: "总拍数",
      buggyBoard: "漏洞引擎 (规则 1)",
      yourBoard: "当前所选规则",
      fairBoard: "公平巡回基准",
      rulePickerLabel: "点击切换 12 行循环中的计分守卫：",
      rules: [
        {
          id: "level",
          label: "规则 1 · 漏洞位置检查 (`here !== '.'`)",
          summary: "只看当前站在哪，不看有没有跨格——站在 A 不动每拍白拿 1 分。",
        },
        {
          id: "once_ever",
          label: "规则 2 · 天真补丁“整局只发一次”",
          summary: "挡住了原地挂机，但误伤合法折返 `A → . → A`（应得 2 分却只得 1 分）！",
        },
        {
          id: "edge",
          label: "规则 3 · 边沿触发 (`here !== prev`)",
          summary: "原地与折返都对了，但在相邻 `A → B → A → B` 来回横跳仍能不踩 `.` 无限刷分！",
        },
        {
          id: "lap",
          label: "规则 4 · 公平巡回集合 (踩回 `.` 重置)",
          summary: "每次离开地面每块踏板记 1 分——与服务器故障恢复前不重复报警完全同构！",
        },
      ],
      timelineTitle: "逐拍双轨对比时间线（漏洞引擎 vs 你的规则）",
      timelineEmpty: "点击上方“→ 右移”或演示路线开始记录节拍。",
      outageAside:
        "工程同构：站在踏板 A 不动，就像打印机缺纸时每分钟上报一次“缺纸”。我们希望故障开始时只发 1 条报警，恢复正常（`.`）后若再次故障才发新报警。",
      counterTitle:
        "选择规则 2 或规则 3，走出一条 <= 4 拍的极小路线，使当前规则得分与“公平巡回基准”产生分歧！",
      painterToggleOff: "编辑竞技场踏板：关（移动模式）",
      painterToggleOn: "编辑竞技场踏板：开（点击格子切换 . → A → B → C）",
      counterPending: "当前路线与公平基准一致（或超过 4 拍）。试试在 4 拍以内攻破规则 2 或规则 3！",
      counterSolved: "极小反例构造成功！你只用 <= 4 拍就证明了该补丁与公平规则的分歧。",
      guideQ:
        "思考题：为什么 `here !== prev` 能挡住单块踏板原地刷分，却挡不住两块相邻踏板 `A` 和 `B` 之间的来回横跳？",
    },

    pizza: {
      heading: "世界 2 — 失控披萨柜台：FIFO 队列与非负库存守卫",
      workedIntro:
        "先看推演：保温架上剩 2 片披萨。Mia 先到，点 3 片（`2 < 3`，Mia 只能排队）。Leo 后到，点 1 片。如果代码只检查 `stock >= order.slices` 而不检查 `queue.length === 0`，Leo 就会直接插队买走 1 片，把排在前面的 Mia 晾在一边！",
      predictQ:
        "初始 2 片。事件 1：Mia 点 3 片。事件 2：Leo 点 1 片。事件 3：烤箱出炉 +2 片。在严格公平的 FIFO 队列下，出餐顺序和剩余库存是多少？",
      predictOpts: [
        { id: "q1", text: "只有 Leo 拿到；剩 3 片，Mia 继续干等", ok: false },
        { id: "q2", text: "Mia 先拿 (3)，接着 Leo 拿 (1)；最后剩 0 片", ok: true },
        { id: "q3", text: "Mia 点 3 片时库存立刻变成 -1", ok: false },
      ],
      predictRight:
        "算得精准！Leo 排在 Mia 身后（库存保持 2）。出炉 +2 后库存变为 4，`while` 循环按先后顺序依次满足 Mia (3) 和 Leo (1)，剩余 0 片！",
      predictWrong:
        "顺着 FIFO 规则走一遍：只要前面有人排队，新顾客就必须入队等待。等 +2 出炉凑够 4 片时，队首 Mia (3) 和队尾 Leo (1) 会一并出餐！",
      guardStockBtnOn: "守卫 1 (`stock >= slices`)：开启（禁止 -1 空气披萨）",
      guardStockBtnOff: "守卫 1 (`stock >= slices`)：关闭（漏洞：库存跌成 -1！）",
      guardFifoBtnOn: "守卫 2 (`queue.length === 0` + FIFO 出队)：开启",
      guardFifoBtnOff: "守卫 2 (`queue.length === 0` + FIFO 出队)：关闭（漏洞：允许小单插队！）",
      presetUnderflow: "场景 1：-1 空气切片下溢",
      presetJump: "场景 2：Mia (3) vs Leo (1) 插队漏洞",
      presetRush: "场景 3：大盘出炉连续出队",
      rackLabel: "保温架当前切片",
      waitingLabel: "FIFO 等候队列",
      servedLabel: "已出餐顾客顺序",
      emptyLine: "当前无人排队",
      noneServed: "暂无出餐",
      buggyCol: "漏洞柜台",
      yourCol: "你的当前柜台",
      fairCol: "公平 FIFO 基准",
      tickPrev: "◀ 上一拍",
      tickNext: "下一拍 ▶",
      tickAll: "跳到最终拍",
      builderLabel: "自制点单与出炉序列：",
      initMinus: "初始切片 -",
      initPlus: "初始切片 +",
      addMia3: "+ Mia (3)",
      addLeo1: "+ Leo (1)",
      addZoe2: "+ Zoe (2)",
      addSam4: "+ Sam (4)",
      addBake1: "+ 出炉 +1",
      addBake2: "+ 出炉 +2",
      addBake4: "+ 出炉 +4",
      popEvent: "撤销末尾",
      clearEvents: "清空序列",
      counterTitle:
        "反例目标：构造不超过 3 个事件的序列，让“允许插队”（守卫 1 开、守卫 2 关）与公平 FIFO 产生不同的出餐名单！",
      counterSolved:
        "FIFO 反例锁定！仅用 <= 3 个事件，你就在不产生负数库存的前提下抓住了小单插队漏洞。",
      counterPending:
        "添加或调整事件（总计 <= 3 步），让大单排队等待时来一张能被现存切片满足的小单。",
      guideQ:
        "思考题：当烤箱一次出炉 8 片披萨时，如果把出炉后的 `while` 循环写成单次 `if`，队列会发生什么停滞？",
    },

    maze: {
      heading: "世界 3 — 熔岩过路费竞速：贪心 vs BFS vs 加权 Dijkstra",
      workedIntro:
        "先看推演：三个机器人从 `S (0,0)` 竞速前往 `G`。1 号贪心机器人只顾缩短曼哈顿距离，极易钻进死胡同或被免费诱饵骗进熔岩；2 号 BFS 用普通队列保证步数最少，却对 `9` 点熔岩伤害视而不见；3 号 Dijkstra 用优先队列每次弹出累计代价最小的 `[cost, cell]`。",
      predictQ:
        "上方捷径 4 步到终点，但要踩两格 `9` 点熔岩（总代价 19）；下方石板路绕行 8 步，只踩一格 `2` 点泥地（总代价 3）。谁的步数最少？谁受的熔岩伤害最低？",
      predictOpts: [
        { id: "m1", text: "BFS 步数最少 (4 步)；Dijkstra 总伤害最低 (代价 3)", ok: true },
        { id: "m2", text: "BFS 会自动绕开熔岩，因为 9 > 0", ok: false },
        { id: "m3", text: "Dijkstra 走的步数永远比 BFS 少", ok: false },
      ],
      predictRight:
        "一针见血！无权 BFS 把每一步都当成 1 跳，而 Dijkstra 宁可多走 4 步免费石板路，也要省下 16 点熔岩伤害。",
      predictWrong:
        "记住：无权 BFS 根本不读格子上的 `0..9` 过路费，它只数跳数！按累计过路费排序出队是 Dijkstra 优先队列的专长。",
      brushLabel: "在网格上绘制地形（点击除起点 S 外的任意格子）：",
      brushWall: "墙壁 # (-1)",
      brushRoad: "免费石路 (0)",
      brushMud: "泥地 (+2)",
      brushLava: "熔岩 (+9)",
      size4: "4×4 紧凑",
      size5: "5×5 标准",
      size7: "7×7 火山",
      presetBait: "预设：免费诱饵熔岩捷径",
      presetPocket: "预设：贪心死胡同陷阱",
      presetVolcano: "预设：7×7 火山迷宫",
      raceRun: "▶ 三机器人同场竞速",
      racePrev: "◀ 上一步",
      raceNext: "下一步 ▶",
      raceEnd: "直达终点 ⏭",
      codeToggleDijkstra: "12 行代码：加权 Dijkstra (`pq.popMin`)",
      codeToggleBfs: "12 行代码：无权 BFS (`queue.shift`)",
      pqTitle: "实时 Dijkstra 优先队列前沿 `[cost, (r,c)]`",
      botGreedy: "1 号 · 贪心曼哈顿",
      botBfs: "2 号 · 最少步数 BFS",
      botDijkstra: "3 号 · 最低过路费 Dijkstra",
      statusReached: "抵达终点",
      statusTrapped: "困入死角 / 阻断！",
      colSteps: "步数",
      colWave: "探索格数",
      colCost: "熔岩代价",
      breakTitle:
        "双杀挑战模式：绘制一张地图，同时满足 (A) 贪心被困住或代价更高，且 (B) BFS 支付的过路费至少是 Dijkstra 的 3 倍！",
      badgeGreedyOk: "✓ 目标 A：已击败贪心！",
      badgeGreedyWait: "○ 目标 A：困住贪心或诱使其多交过路费",
      badgeBfsOk: "✓ 目标 B：BFS 过路费 >= Dijkstra 的 3 倍！",
      badgeBfsWait: "○ 目标 B：让 BFS 支付 >= 3 倍过路费",
      doubleWin: "双杀反例达成！你用同一张地图同时击穿了贪心短视与无权 BFS 的盲区。",
      guideQ:
        "思考题：为什么 Dijkstra 不能在邻居第一次入队时就锁死它的答案，而必须允许更便宜的绕行路径更新 `cost + toll < best[nr][nc]`？",
    },
  },
};

export function getCrystalCodeLines(mode, syntax) {
  if (syntax === "py") {
    if (mode === "level") {
      return [
        "def score_arena(route):",
        "    score = 0",
        "    prev = '.'",
        "    for here in route:",
        "        if here == '.':",
        "            prev = '.'",
        "        # BUG: checks position, not entry!",
        "        elif here != '.':",
        "            score += 1",
        "            prev = here",
        "        # standing on 'A' farms every beat",
        "    return score",
      ];
    }
    if (mode === "once_ever") {
      return [
        "def score_arena(route):",
        "    score = 0",
        "    ever = set()",
        "    for here in route:",
        "        if here == '.':",
        "            pass_ground = True  # BUG: never resets!",
        "        elif here not in ever:",
        "            score += 1",
        "            ever.add(here)",
        "        # 'A -> . -> A' only scores 1!",
        "        last = here",
        "    return score",
      ];
    }
    if (mode === "edge") {
      return [
        "def score_arena(route):",
        "    score = 0",
        "    prev = '.'",
        "    for here in route:",
        "        if here == '.':",
        "            prev = '.'",
        "        elif here != prev:",
        "            score += 1",
        "            prev = here",
        "        # watch 'A -> B -> A -> B' adjacent pads!",
        "        else: prev = here",
        "    return score",
      ];
    }
    return [
      "def score_arena(route):",
      "    score = 0",
      "    lap_seen = set()",
      "    for here in route:",
      "        if here == '.':",
      "            lap_seen.clear()  # reset on ground!",
      "        elif here not in lap_seen:",
      "            score += 1",
      "            lap_seen.add(here)",
      "        # 1 crystal per pad per excursion",
      "        active = len(lap_seen)",
      "    return score",
    ];
  }

  if (mode === "level") {
    return [
      "export function scoreArena(route) {",
      "  let score = 0, prev = '.';",
      "  for (const here of route) {",
      "    if (here === '.') {",
      "      prev = '.';",
      "    } else if (here !== '.') {",
      "      // BUG: level check pays while standing!",
      "      score += 1;",
      "      prev = here;",
      "    }",
      "  }",
      "  return score; }",
    ];
  }
  if (mode === "once_ever") {
    return [
      "export function scoreArena(route) {",
      "  let score = 0; const ever = new Set();",
      "  for (const here of route) {",
      "    if (here === '.') {",
      "      // BUG: forgot to clear on ground!",
      "    } else if (!ever.has(here)) {",
      "      ever.add(here);",
      "      score += 1;",
      "    }",
      "    // breaks 'A -> . -> A' return trip!",
      "  }",
      "  return score; }",
    ];
  }
  if (mode === "edge") {
    return [
      "export function scoreArena(route) {",
      "  let score = 0, prev = '.';",
      "  for (const here of route) {",
      "    if (here === '.') {",
      "      prev = '.';",
      "    } else if (here !== prev) {",
      "      // Edge trigger: pays on pad change",
      "      score += 1;",
      "    }",
      "    prev = here; // test A -> B -> A -> B!",
      "  }",
      "  return score; }",
    ];
  }
  return [
    "export function scoreArena(route) {",
    "  let score = 0; const lap = new Set();",
    "  for (const here of route) {",
    "    if (here === '.') {",
    "      lap.clear(); // reset excursion on '.'",
    "    } else if (!lap.has(here)) {",
    "      lap.add(here);",
    "      score += 1;",
    "    }",
    "    // fair lap + outage alert dedup!",
    "  }",
    "  return score; }",
  ];
}

export function getPizzaCodeLines(guardStock, guardFifo, syntax) {
  if (syntax === "py") {
    const condOrder =
      guardFifo && guardStock
        ? "if not queue and stock >= ev.slices:"
        : guardFifo
          ? "if not queue:  # BUG: -1 stock!"
          : guardStock
            ? "if stock >= ev.slices:  # BUG: jump!"
            : "if True:  # BUG: -1 & queue jump!";
    const drainLoop = guardFifo
      ? "while queue and stock >= queue[0].slices:"
      : "for x in list(queue):  # BUG: skips!";
    const drainTake = guardFifo
      ? "    h = queue.pop(0); stock -= h.slices; served.append(h.guest)"
      : "    if stock >= x.slices: queue.remove(x); stock -= x.slices; served.append(x.guest)";
    return [
      "def run_pizza(stock, events):",
      "    queue, served = [], []",
      "    for ev in events:",
      "        if ev.type == 'ORDER':",
      `            ${condOrder}`,
      "                stock -= ev.slices; served.append(ev.guest)",
      "            else: queue.append(ev)",
      "        else:  # BAKE",
      "            stock += ev.slices",
      `            ${drainLoop}`,
      `            ${drainTake}`,
      "    return stock, served",
    ];
  }

  const condJs =
    guardFifo && guardStock
      ? "if (queue.length === 0 && stock >= ev.slices) {"
      : guardFifo
        ? "if (queue.length === 0) { // BUG: -1 stock!"
        : guardStock
          ? "if (stock >= ev.slices) { // BUG: jumps!"
          : "if (true) { // BUG: -1 & queue jump!";
  const drainJs = guardFifo
    ? "while (queue.length && stock >= queue[0].slices) {"
    : "for (const x of [...queue]) { // BUG: skips!";
  const bodyJs = guardFifo
    ? "  const h = queue.shift(); stock -= h.slices; served.push(h.guest); }"
    : "  if (stock >= x.slices) { queue.splice(queue.indexOf(x), 1); stock -= x.slices; served.push(x.guest); } }";

  return [
    "export function runPizza(stock, events) {",
    "  const queue = [], served = [];",
    "  for (const ev of events) {",
    "    if (ev.type === 'ORDER') {",
    `      ${condJs}`,
    "        stock -= ev.slices;",
    "        served.push(ev.guest);",
    "      } else { queue.push(ev); }",
    "    } else { stock += ev.slices;",
    `      ${drainJs}`,
    `      ${bodyJs}`,
    "    } } return { stock, served }; }",
  ];
}

export function getMazeCodeLines(algoMode, syntax) {
  if (syntax === "py") {
    if (algoMode === "bfs") {
      return [
        "def bfs_fewest_steps(grid):",
        "    q = [(0, 0, 0)]  # FIFO ignores tolls!",
        "    seen = {(0, 0)}",
        "    while q:",
        "        steps, r, c = q.pop(0)",
        "        if (r, c) == (R - 1, C - 1):",
        "            return steps  # walks into lava",
        "        for nr, nc in neighbors(r, c):",
        "            if grid[nr][nc] >= 0 and (nr, nc) not in seen:",
        "                seen.add((nr, nc))",
        "                q.append((steps + 1, nr, nc))",
        "    return None",
      ];
    }
    return [
      "def dijkstra_min_toll(grid):",
      "    pq = [(0, 0, 0)]  # (cost, r, c) min-heap",
      "    best = {(0, 0): 0}",
      "    while pq:",
      "        cost, r, c = heappop(pq)",
      "        if (r, c) == (R - 1, C - 1): return cost",
      "        if cost > best.get((r, c), 999): continue",
      "        for nr, nc in neighbors(r, c):",
      "            if grid[nr][nc] < 0: continue",
      "            nd = cost + grid[nr][nc]",
      "            if nd < best.get((nr, nc), 999):",
      "                best[(nr, nc)] = nd; heappush(pq, (nd, nr, nc))",
    ];
  }

  if (algoMode === "bfs") {
    return [
      "export function bfsFewestSteps(grid) {",
      "  const queue = [[0, 0, 0]]; // FIFO unit hops",
      "  const seen = new Set(['0,0']);",
      "  while (queue.length > 0) {",
      "    const [steps, r, c] = queue.shift();",
      "    if (r === R - 1 && c === C - 1) return steps;",
      "    for (const [nr, nc] of neighbors(r, c)) {",
      "      if (grid[nr][nc] >= 0 && !seen.has(`${nr},${nc}`)) {",
      "        seen.add(`${nr},${nc}`); // ignores toll!",
      "        queue.push([steps + 1, nr, nc]);",
      "      }",
      "    } } return null; }",
    ];
  }
  return [
    "export function dijkstraMinToll(grid) {",
    "  const pq = [{ cost: 0, r: 0, c: 0 }]; // min-heap",
    "  const best = makeGrid(Infinity); best[0][0] = 0;",
    "  while (pq.length > 0) {",
    "    const { cost, r, c } = popMinCost(pq);",
    "    if (r === R - 1 && c === C - 1) return cost;",
    "    if (cost > best[r][c]) continue;",
    "    for (const [nr, nc] of neighbors(r, c)) {",
    "      if (grid[nr][nc] < 0) continue;",
    "      const next = cost + grid[nr][nc];",
    "      if (next < best[nr][nc]) {",
    "        best[nr][nc] = next; pq.push({ cost: next, r: nr, c: nc }); } } } }",
  ];
}
