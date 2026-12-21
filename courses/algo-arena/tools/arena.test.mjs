// End-to-end deterministic unit tests, CLI pack verifier, and offline strict-CSP headless Chrome tests
// across Worlds 1-3 at 390x844 and 1280x900 in English, Hindi, and Simplified Chinese.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  getCrystalCodeLines,
  getMazeCodeLines,
  getPizzaCodeLines,
  UI_COPY,
} from "../public/labels.mjs";
import { parseAndReplayRiver1 } from "../public/app.mjs";
import {
  decodeArenaCode,
  DEFAULT_CRYSTAL_GRID,
  encodeArenaCode,
  evaluateArenaSuite,
  PRESET_MAZE_GREEDY_POCKET,
  PRESET_MAZE_LAVA_BAIT,
  PRESET_MAZE_VOLCANO_7X7,
  traceCrystalArena,
  tracePizzaCounter,
  traceTollMazeRace,
} from "../public/rules.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ARENA_ROOT = join(__dirname, "..");
const PUBLIC_DIR = join(ARENA_ROOT, "public");
const PACK_DIR = join(ARENA_ROOT, "pack");
const PROOF_DIR = join(__dirname, "proof");
const PW_SPEC = process.env.PLAYWRIGHT_MODULE || "playwright";
const CHROME_BIN =
  process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function loadPlaywrightIfAvailable() {
  try {
    if (PW_SPEC.startsWith("/") || PW_SPEC.startsWith(".")) {
      if (!existsSync(PW_SPEC)) return null;
      return await import(pathToFileURL(PW_SPEC).href);
    }
    return await import(PW_SPEC);
  } catch {
    return null;
  }
}

test("World 1 Core: traceCrystalArena standing farm, return trip break, 2-pad pacing, and fair excursion parity", () => {
  // 1. 5 crystals in 1 move by standing still on Pad A
  const stand = traceCrystalArena(DEFAULT_CRYSTAL_GRID, ["RIGHT", "STAY", "STAY", "STAY", "STAY"], {
    mode: "level",
  });
  assert.equal(stand.moveCount, 1);
  assert.equal(stand.beats.length, 5);
  assert.equal(stand.buggyScore, 5);
  assert.equal(stand.fairScore, 1);
  assert.equal(stand.standingExploitTriggered, true);

  // 2. Naive "pay once ever" breaks legitimate return A -> . -> A
  const retOnce = traceCrystalArena(DEFAULT_CRYSTAL_GRID, ["RIGHT", "LEFT", "RIGHT"], {
    mode: "once_ever",
  });
  assert.deepEqual(retOnce.route, ["A", ".", "A"]);
  assert.equal(retOnce.patchedScore, 1);
  assert.equal(retOnce.fairScore, 2);
  assert.equal(retOnce.disagreesWithFair, true);

  // 3. Edge trigger (here !== prev) farms infinite crystals on adjacent A <-> B without touching "."
  const paceEdge = traceCrystalArena(
    DEFAULT_CRYSTAL_GRID,
    ["RIGHT", "RIGHT", "LEFT", "RIGHT", "LEFT", "RIGHT"],
    { mode: "edge" }
  );
  assert.deepEqual(paceEdge.route, ["A", "B", "A", "B", "A", "B"]);
  assert.equal(paceEdge.patchedScore, 6);
  assert.equal(paceEdge.fairScore, 2);
  assert.equal(paceEdge.disagreesWithFair, true);

  // 4. Fair Excursion Set matches evaluateArenaSuite across all 3 scores
  const lapTrace = traceCrystalArena(
    DEFAULT_CRYSTAL_GRID,
    ["RIGHT", "STAY", "RIGHT", "LEFT", "RIGHT", "DOWN", "UP"],
    { mode: "lap" }
  );
  const suite = evaluateArenaSuite({ kind: "crystal", route: lapTrace.route });
  assert.equal(lapTrace.buggyScore, suite.buggyLevel);
  assert.equal(lapTrace.allScores.edgeEnter, suite.edgeEnter);
  assert.equal(lapTrace.patchedScore, suite.fairLap);
});

test("World 2 Core: tracePizzaCounter exposes -1 air-slices and queue jumping, and matches Fair FIFO", () => {
  const underflow = tracePizzaCounter(
    2,
    [{ type: "ORDER", guest: "Mia", slices: 3 }],
    { guardStock: false, guardFifo: false }
  );
  assert.equal(underflow.patchedFinal.stock, -1);
  assert.equal(underflow.patchedUnderflow, true);
  assert.equal(underflow.matchesFair, false);

  const events = [
    { type: "ORDER", guest: "Mia", slices: 3 },
    { type: "ORDER", guest: "Leo", slices: 1 },
    { type: "BAKE", slices: 2 },
  ];
  const jump = tracePizzaCounter(2, events, { guardStock: true, guardFifo: false });
  assert.deepEqual(jump.patchedFinal.served, ["Leo", "Mia"]);
  assert.equal(jump.patchedJumped, true);
  assert.equal(jump.matchesFair, false);

  const fair = tracePizzaCounter(2, events, { guardStock: true, guardFifo: true });
  const suite = evaluateArenaSuite({ kind: "pizza", initialSlices: 2, events });
  assert.deepEqual(fair.patchedFinal.served, suite.served);
  assert.equal(fair.patchedFinal.stock, suite.stock);
  assert.deepEqual(fair.patchedFinal.waiting, suite.waiting);
  assert.equal(fair.matchesFair, true);
});

test("World 3 Core: traceTollMazeRace pits Greedy, BFS, and Dijkstra with PQ frontier & 3x toll proofs", () => {
  const baitRace = traceTollMazeRace(PRESET_MAZE_LAVA_BAIT);
  assert.equal(baitRace.reachable, true);
  assert.equal(baitRace.bots.greedy.steps, 8);
  assert.equal(baitRace.bots.greedy.totalCost, 22);
  assert.equal(baitRace.bots.bfs.steps, 8);
  assert.equal(baitRace.bots.bfs.totalCost, 22);
  assert.equal(baitRace.bots.dijkstra.steps, 12);
  assert.equal(baitRace.bots.dijkstra.totalCost, 4);
  assert.equal(baitRace.challenges.greedyBroken, true);
  assert.equal(baitRace.challenges.bfsPays3x, true);
  assert.equal(baitRace.challenges.doubleBreak, true);
  assert.ok(baitRace.bots.dijkstra.pqSnapshots.length >= 5);

  const pocketRace = traceTollMazeRace(PRESET_MAZE_GREEDY_POCKET);
  assert.equal(pocketRace.bots.greedy.reached, false);
  assert.equal(pocketRace.bots.greedy.trapped, true);
  assert.equal(pocketRace.bots.bfs.reached, true);
  assert.equal(pocketRace.bots.dijkstra.reached, true);

  const volcano = traceTollMazeRace(PRESET_MAZE_VOLCANO_7X7);
  const suite = evaluateArenaSuite({ kind: "maze", grid: PRESET_MAZE_VOLCANO_7X7 });
  assert.equal(volcano.minSteps, suite.minSteps);
  assert.equal(volcano.minCost, suite.minCost);
});

test("ARENA1 Share Code Codec round-trips all 3 worlds losslessly and rejects tampered strings", () => {
  const cState = {
    world: "crystal",
    grid: DEFAULT_CRYSTAL_GRID,
    startRow: 2,
    startCol: 1,
    mode: "edge",
    moves: ["RIGHT", "RIGHT", "LEFT", "RIGHT"],
  };
  const cCode = encodeArenaCode(cState);
  assert.ok(cCode.startsWith("ARENA1-C-"));
  assert.deepEqual(decodeArenaCode(cCode), cState);

  const pState = {
    world: "pizza",
    initialSlices: 2,
    guardStock: true,
    guardFifo: false,
    events: [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 2 },
    ],
  };
  const pCode = encodeArenaCode(pState);
  assert.ok(pCode.startsWith("ARENA1-P-"));
  assert.deepEqual(decodeArenaCode(pCode), pState);

  const mState = { world: "maze", grid: PRESET_MAZE_LAVA_BAIT };
  const mCode = encodeArenaCode(mState);
  assert.ok(mCode.startsWith("ARENA1-M-5X5-"));
  assert.deepEqual(decodeArenaCode(mCode), mState);

  assert.equal(decodeArenaCode(`${mCode.slice(0, -1)}Z`), null);
  assert.equal(decodeArenaCode("ARENA1-M-9X9-00-AA"), null);
  assert.equal(decodeArenaCode("RIVER1-WB-LS"), null);
});

test("Packaging Hygiene, Strict CSP Static Scan, 12-Line Code Parity & Trilingual Golden Locks", () => {
  const walk = (dir) => {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else out.push(full);
    }
    return out;
  };

  const pubFiles = walk(PUBLIC_DIR).filter((f) => !f.split("/").pop().startsWith("._"));
  for (const f of pubFiles) {
    const base = f.split("/").pop();
    assert.equal(/(\.test\.|contract|reference_solution|part_a)/i.test(base), false, `Forbidden file in public/: ${f}`);
    if (f.endsWith(".html") || f.endsWith(".mjs") || f.endsWith(".css")) {
      const txt = readFileSync(f, "utf8");
      assert.equal(/https?:\/\//i.test(txt), false, `External URL in ${f}`);
      assert.equal(/\beval\s*\(|new\s+Function\s*\(/.test(txt), false, `Dynamic code eval in ${f}`);
    }
  }

  const html = readFileSync(join(PUBLIC_DIR, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0][1].trim(), "");
  assert.equal([...html.matchAll(/class="[^"]*\bns-toc-list\b[^"]*"/g)].length, 1, "Must have single unified ns-toc-list TOC");
  assert.ok(html.includes('href="../index.html"'), "Missing <- Algorithmic Thinking breadcrumb");

  // Exact 12-line code panels in both JS and Python
  for (const syntax of ["js", "py"]) {
    for (const mode of ["level", "once_ever", "edge", "lap"]) {
      assert.equal(getCrystalCodeLines(mode, syntax).length, 12);
    }
    for (const [gs, gf] of [[false, false], [true, false], [false, true], [true, true]]) {
      assert.equal(getPizzaCodeLines(gs, gf, syntax).length, 12);
    }
    for (const algo of ["dijkstra", "bfs"]) {
      assert.equal(getMazeCodeLines(algo, syntax).length, 12);
    }
  }

  // Trilingual precision locks
  assert.ok(UI_COPY.hi.eyebrow.includes("पायदान 3 · गेम और नियम हैकर"));
  assert.equal(readFileSync(join(PUBLIC_DIR, "labels.mjs"), "utf8").includes("रंग 3"), false);
  assert.ok(UI_COPY["zh-Hans"].eyebrow.includes("第 3 阶 · 游戏规则黑客"));

  // Self-contained executable Cross-Rung RIVER1 JS & Python emission parity (including water faults & 32-pass LOOP_LIMIT)
  for (const [code, expectedOutcome] of [
    ["RIVER1-WB-SV", "STEPPED_IN_WATER"],
    ["RIVER1-WB-UbocV", "LOOP_LIMIT"],
    ["RIVER1-WWIWWB-UdoLScV", "SERVED_TO_FROG"],
    ["RIVER1-IWWB-LSUboFwoLSeSccV", "BLOCKED_LAY_ON_LAND"],
    ["RIVER1-WWIWWB-UboFwoLSeSccV", "DELIVERED_TO_BELL"],
  ]) {
    const jsRep = parseAndReplayRiver1(code, "js");
    assert.equal(jsRep.outcome, expectedOutcome, `${code} simulator mismatch`);
    const jsRunner = new Function(`${jsRep.lines.join("\n")}\nreturn out;`);
    assert.equal(jsRunner(), expectedOutcome, `${code} emitted JS execution mismatch`);

    const pyRep = parseAndReplayRiver1(code, "py");
    assert.equal(pyRep.outcome, expectedOutcome);
    const pyRun = spawnSync("python3", ["-c", `${pyRep.lines.join("\n")}\nprint(out)`], { encoding: "utf8" });
    assert.equal(pyRun.status, 0, `${code} emitted Python failed: ${pyRun.stderr}`);
    assert.equal(pyRun.stdout.trim(), expectedOutcome, `${code} emitted Python execution mismatch`);
  }
});

test("CLI Pack Verification: schema_version 2, 5 modules, 12 Part A questions, SHA-256 locks, buggy vs. reference runs", async () => {
  const pack = JSON.parse(readFileSync(join(PACK_DIR, "pack.json"), "utf8"));
  const grade = JSON.parse(readFileSync(join(PACK_DIR, "part_a_grading.json"), "utf8"));

  assert.equal(pack.schema_version, 2);
  assert.equal(pack.slug, "algo-arena");
  assert.equal(pack.title, "Crystal Arena & Graph Rule Hacker");
  assert.equal(pack.learn_modules.length, 5);
  assert.equal(new Set(pack.learn_modules.map((m) => m.id)).size, 5);

  pack.learn_modules.forEach((mod, idx) => {
    assert.equal(mod.number, idx + 1);
    const diagLines = mod.diagram_ascii.trimEnd().split("\n");
    assert.ok(diagLines.length >= 2 && diagLines.every((l) => [...l].length <= 74), `Diagram width overflow in ${mod.id}`);
    assert.ok(mod.mental_model.length >= 3);
    assert.ok(mod.prediction_challenge.snippet.split("\n").length <= 6);
    assert.ok(mod.one_variable_flip.change && mod.transfer_check.answer_key && mod.takeaways.length >= 3);
  });

  // Part A checks matching studio-packs/check.mjs
  assert.equal(pack.part_a.passing_score, 10);
  assert.equal(pack.part_a.total_questions, 12);
  assert.equal(pack.part_a.questions.length, 12);
  assert.equal(grade.slug, "algo-arena");
  assert.equal(grade.questions.length, 12);
  const seq = grade.questions.map((q) => q.correct).join("");
  for (const letter of "ABCD") {
    assert.equal(seq.split(letter).length - 1, 3, `Balanced answer distribution failed for ${letter}`);
  }
  assert.ok([0, 4, 8].some((i) => new Set(seq.slice(i, i + 4)).size < 4));

  // Uniform [3, 3, 3, 3] length-rank balance AND aperiodic order (no periodic rank pattern p in 1..6 scores > 7/12)
  const arenaRankHits = [0, 0, 0, 0];
  const arenaRankSeq = [];
  for (let i = 0; i < 12; i++) {
    const opts = pack.part_a.questions[i].options;
    const lengths = ["A", "B", "C", "D"].map((k) => opts[k].trim().length);
    assert.equal(new Set(lengths).size, 4, `Q${i + 1} option lengths must be strictly distinct: ${lengths}`);
    const ranked = ["A", "B", "C", "D"].sort((a, b) => opts[b].trim().length - opts[a].trim().length);
    const r = ranked.indexOf(grade.questions[i].correct);
    arenaRankHits[r]++;
    arenaRankSeq.push(r);
  }
  assert.deepEqual(arenaRankHits, [3, 3, 3, 3], `Expected uniform [3,3,3,3] length-rank distribution, got ${arenaRankHits}`);
  for (const period of [1, 2, 3, 4, 5, 6]) {
    let bestPeriodicHits = 0;
    for (let b = 0; b < period; b++) {
      const counts = [0, 0, 0, 0];
      for (let i = b; i < 12; i += period) counts[arenaRankSeq[i]]++;
      bestPeriodicHits += Math.max(...counts);
    }
    assert.ok(bestPeriodicHits <= 7, `Periodic length-rank predictor (period ${period}) scored ${bestPeriodicHits}/12`);
  }

  // Part C checks
  assert.equal(pack.part_c.challenges.length, 3);
  for (const ch of pack.part_c.challenges) {
    assert.ok(ch.required_insights.length >= 3 && ch.common_handwaves_to_probe.length >= 3);
  }

  // Part B Cases 1..3: SHA-256 parity, cases.mjs alignment, self-contained imports, buggy fails >= 2, reference passes 100%
  assert.equal(pack.cases.length, 3);
  for (const [idx, c] of pack.cases.entries()) {
    const id = `case-${idx + 1}`;
    assert.equal(c.id, id);
    const verifyPath = join(PACK_DIR, c.test_file);
    const casesPath = join(PACK_DIR, "cases", id, "cases.mjs");
    const buggyPath = join(PACK_DIR, c.buggy_file);
    const refPath = join(PACK_DIR, "cases", id, "reference_solution.mjs");

    const verifyBytes = readFileSync(verifyPath);
    const actualSha = createHash("sha256").update(verifyBytes).digest("hex");
    assert.equal(actualSha, c.test_sha256, `SHA-256 mismatch on ${id}`);
    assert.ok(verifyBytes.toString("utf8").startsWith(readFileSync(casesPath, "utf8") + "\n"), `${id} cases.mjs prefix mismatch`);

    const { cases } = await import(pathToFileURL(casesPath).href);
    assert.deepEqual(cases.map((item) => item.title), c.invariants);

    for (const learnerSrcPath of [buggyPath, refPath]) {
      const code = readFileSync(learnerSrcPath, "utf8");
      assert.equal(/\bimport\s/.test(code), false, `Disallowed import in ${learnerSrcPath}`);
    }

    const childEnv = { ...process.env };
    delete childEnv.NODE_TEST_CONTEXT;
    const tmp = mkdtempSync(join(tmpdir(), `arena-pack-${id}-`));
    try {
      copyFileSync(verifyPath, join(tmp, "verify.test.mjs"));

      copyFileSync(buggyPath, join(tmp, "solution.mjs"));
      const buggyRun = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "verify.test.mjs"], {
        cwd: tmp,
        env: childEnv,
        encoding: "utf8",
      });
      const bPass = (buggyRun.stdout.match(/^ok \d+ - \[INV-/gm) || []).length;
      const bFail = (buggyRun.stdout.match(/^not ok \d+ - \[INV-/gm) || []).length;
      assert.equal(bPass + bFail, c.invariants.length);
      assert.ok(bPass >= 1, `${id} buggy starter must pass baseline invariants`);
      assert.ok(bFail >= 2, `${id} buggy starter must fail >= 2 invariants, failed ${bFail}`);

      copyFileSync(refPath, join(tmp, "solution.mjs"));
      const refRun = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "verify.test.mjs"], {
        cwd: tmp,
        env: childEnv,
        encoding: "utf8",
      });
      const rPass = (refRun.stdout.match(/^ok \d+ - \[INV-/gm) || []).length;
      assert.equal(refRun.status, 0, `${id} reference_solution failed:\n${refRun.stdout}\n${refRun.stderr}`);
      assert.equal(rPass, c.invariants.length);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
});

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

async function attachStrictCspRouter(context, rootDir) {
  await context.route("**/*", async (route) => {
    const rawUrl = route.request().url();
    if (!rawUrl.startsWith("http://ftl-studio.local/")) {
      await route.abort("blockedbyclient");
      return;
    }
    const parsed = new URL(rawUrl);
    const urlPath = decodeURIComponent(parsed.pathname);
    const rel = urlPath === "/" ? "/index.html" : urlPath;
    const safePath = normalize(join(rootDir, rel));
    if (!safePath.startsWith(rootDir) || !existsSync(safePath)) {
      await route.fulfill({ status: 404, body: "Not found" });
      return;
    }
    await route.fulfill({
      status: 200,
      headers: {
        "Content-Type": MIME[extname(safePath)] || "application/octet-stream",
        "Content-Security-Policy":
          "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'",
      },
      body: readFileSync(safePath),
    });
  });
}

test("Browser Verification: 390x844 & 1280x900 across EN / HI / ZH-Hans under strict CSP with 0 errors & >=44px targets", async (t) => {
  const pw = await loadPlaywrightIfAvailable();
  if (!pw || !existsSync(CHROME_BIN)) {
    t.skip("Headless Chrome / Playwright not installed in this environment");
    return;
  }
  mkdirSync(PROOF_DIR, { recursive: true });
  const spacedBase = "/tmp/Free to Learn Arena Test";
  const spacedDir = join(spacedBase, "crystal arena offline");
  rmSync(spacedBase, { recursive: true, force: true });
  mkdirSync(spacedDir, { recursive: true });
  cpSync(PUBLIC_DIR, spacedDir, { recursive: true });

  const browser = await pw.chromium.launch({
    executablePath: CHROME_BIN,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await attachStrictCspRouter(context, spacedDir);
    const page = await context.newPage();
    const errors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
    });
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("requestfailed", (req) => errors.push(`reqfailed: ${req.url()}`));
    page.on("securitypolicyviolation", (v) => errors.push(`csp: ${v.violatedDirective}`));

    await page.goto("http://ftl-studio.local/index.html", { waitUntil: "load" });

    const checkLayout = async (tag) => {
      const m = await page.evaluate(() => {
        const doc = document.documentElement;
        const small = [];
        for (const el of document.querySelectorAll("button, a.top-link")) {
          if (el.hidden || el.offsetParent === null) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 44 || r.height < 44) {
            small.push(`${el.id || el.textContent.trim().slice(0, 18)}(${r.width.toFixed(1)}x${r.height.toFixed(1)})`);
          }
        }
        const rawBackticks = [];
        for (const el of document.querySelectorAll("h1, h2, h3, p, button, aside, li, figcaption")) {
          if (el.closest(".code-block") || el.hidden || el.offsetParent === null) continue;
          if (el.textContent.includes("`")) {
            rawBackticks.push(el.textContent.trim().slice(0, 32));
          }
        }
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          small,
          rawBackticks,
        };
      });
      assert.ok(m.scrollWidth <= m.clientWidth, `Overflow on ${tag}: ${m.scrollWidth} > ${m.clientWidth}`);
      assert.deepEqual(m.small, [], `Sub-44px targets on ${tag}: ${m.small.join(", ")}`);
      assert.deepEqual(m.rawBackticks, [], `Unparsed backticks in prose/UI on ${tag}: ${m.rawBackticks.join(" | ")}`);
    };

    // Verify #hi and #zh-Hans entry hashes from Wing!
    await page.goto("http://ftl-studio.local/index.html#hi", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "hi");
    await page.goto("http://ftl-studio.local/index.html#zh-Hans", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "zh-Hans");
    await page.goto("http://ftl-studio.local/index.html#en", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "en");

    // 1. Mobile 390x844 World 1 (EN): Stand still 5-crystal exploit + Prediction Lock post-run + Rule 4 flip + Cross-Rung RIVER1 Bridge!
    await checkLayout("390-w1-en-initial");
    await page.click("#dpad-right");
    await page.click("#dpad-stay");
    await page.click("#dpad-stay");
    await page.click("#dpad-stay");
    await page.click("#dpad-stay");
    // Prediction options must freeze once moves > 0 until Clear Route!
    assert.equal(await page.isDisabled("#crystal-predict-opts button"), true, "Prediction buttons must lock during active run");
    const bannerEn = await page.textContent("#crystal-exploit-banner");
    assert.ok(bannerEn.includes("Exploit Unlocked"), `Expected standing exploit unlock, got: ${bannerEn}`);
    // Verify Cross-Rung RIVER1 Counterexample Replay Bridge!
    assert.ok((await page.textContent("#bridge-verdict")).includes("SERVED_TO_FROG"));
    await page.click("#bridge-island0-btn");
    assert.ok((await page.textContent("#bridge-verdict")).includes("BLOCKED_LAY_ON_LAND"));
    await page.click('[data-rule-mode="once_ever"]');
    // Presets must NOT auto-solve Step 4; learner must craft their own route!
    await page.click("#crystal-preset-return");
    assert.equal(await page.isDisabled("#crystal-predict-opts button"), true, "Preset run must lock prediction");
    assert.equal((await page.textContent("#crystal-counter-status")).includes("Minimal Counterexample Found"), false);
    await page.click("#crystal-clear-btn");
    await page.click("#dpad-right");
    await page.click("#dpad-left");
    await page.click("#dpad-right");
    const cCounterText = await page.textContent("#crystal-counter-status");
    assert.ok(cCounterText.includes("Minimal Counterexample Found"));
    await page.screenshot({ path: join(PROOF_DIR, "phone-390-world1-crystal-en.png"), fullPage: false });

    // Switch to Hindi mid-session on World 1 & World 2
    await page.click('[data-lang="hi"]');
    await checkLayout("390-w1-hi");
    assert.ok((await page.textContent("#eyebrow")).includes("पायदान 3"));

    // World 2 (HI -> EN): Initial load must NOT pre-solve Step 4; verify Underflow ARENA1 bookmark save/restore & prediction lock!
    await page.click('.world-tab-btn[data-world="pizza"]');
    await checkLayout("390-w2-hi");
    assert.equal(await page.locator("#pizza-counter-status").evaluate((n) => n.classList.contains("is-win")), false);
    await page.screenshot({ path: join(PROOF_DIR, "phone-390-world2-pizza-hi.png"), fullPage: false });

    await page.click('[data-lang="en"]');
    await page.click("#pizza-preset-underflow");
    assert.equal(await page.isDisabled("#pizza-predict-opts button"), true, "Pizza preset must lock prediction");
    assert.ok((await page.textContent("#pizza-counters-mount")).includes("-1 AIR!"));
    // Toggle Guard 1 ON while Underflow baseline is active, save, switch to Jump, and restore: must keep -2 buggy stock!
    await page.click("#pizza-guard-stock-btn");
    await page.click("#share-save-btn");
    await page.click("#pizza-preset-jump");
    await page.click("#share-restore-btn");
    assert.ok((await page.textContent("#pizza-counters-mount")).includes("-1 AIR!"), "Restoring Underflow+Guard1 after Jump must preserve -2 buggy stock");
    await page.click("#pizza-preset-jump");
    await page.click("#pizza-init-plus");
    await page.click("#pizza-init-minus");
    assert.equal(
      await page.locator("#pizza-counter-status").evaluate((n) => n.classList.contains("is-win")),
      false,
      "Stock +1 then -1 returning to Jump preset must NOT award Step-4 custom credit (.is-win)"
    );
    await page.click("#pizza-guard-fifo-btn");
    await checkLayout("390-w2-en-fixed");

    // World 3 (ZH-Hans) on 7x7 grid at 390x844 — verify Step 0 & presets do not auto-solve Step 4 until learner paints!
    await page.click('[data-lang="zh-Hans"]');
    await page.click('.world-tab-btn[data-world="maze"]');
    await checkLayout("390-w3-zh-5x5");
    assert.equal(await page.textContent("#maze-double-status"), "", "Step 0 must not spoil double-break verdict before race!");
    await page.click("#maze-race-end");
    assert.equal(await page.textContent("#maze-double-status"), "", "Preset without learner painting must not auto-solve Step 4");
    await page.click("#brush-mud");
    await page.click('#maze-grid button[aria-label*="Row 5 Col 4"]');
    assert.ok((await page.textContent("#maze-double-status")).includes("双杀反例达成"));
    await page.click("#maze-preset-volcano");
    assert.equal(await page.isDisabled("#maze-predict-opts button"), true, "Maze preset must lock prediction");
    await checkLayout("390-w3-zh-7x7");
    await page.screenshot({ path: join(PROOF_DIR, "phone-390-world3-maze-zh.png"), fullPage: false });

    // Desktop 1280x900 across all 3 worlds + ARENA1 round-trip
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.click('[data-lang="en"]');
    await page.click('.world-tab-btn[data-world="crystal"]');
    await page.click('[data-syntax="py"]');
    await page.click('[data-rule-mode="lap"]');
    await page.click("#crystal-preset-pace");
    await checkLayout("1280-w1-en-py");
    await page.screenshot({ path: join(PROOF_DIR, "desktop-1280-world1-crystal-en.png"), fullPage: false });

    await page.click('.world-tab-btn[data-world="pizza"]');
    await checkLayout("1280-w2-en");
    await page.screenshot({ path: join(PROOF_DIR, "desktop-1280-world2-pizza-en.png"), fullPage: false });

    await page.click('.world-tab-btn[data-world="maze"]');
    await page.click("#maze-preset-bait");
    // Loading an untouched preset code via Load Code must NOT spoof Step 4 userCrafted!
    await page.click("#share-load-btn");
    assert.equal(await page.textContent("#maze-double-status"), "");
    // Paint one cell with mud (Row 5 Col 3 -> mud=2) to craft a genuine custom map, then save & restore!
    await page.click("#brush-mud");
    await page.click('#maze-grid button[aria-label*="Row 5 Col 3"]');
    await checkLayout("1280-w3-en");
    const savedMazeCode = await page.inputValue("#share-input");
    assert.ok(savedMazeCode.startsWith("ARENA1-M-"));
    await page.click("#share-save-btn");
    assert.equal(await page.isDisabled("#share-restore-btn"), false);
    await page.click("#maze-preset-pocket");
    await page.click("#share-restore-btn");
    assert.ok((await page.textContent("#maze-double-status")).includes("Double Bot-Breaker"));
    await page.screenshot({ path: join(PROOF_DIR, "desktop-1280-world3-maze-en.png"), fullPage: false });

    assert.deepEqual(errors, [], `Browser/CSP errors detected: ${errors.join("; ")}`);
    await context.close();
  } finally {
    await browser.close();
    rmSync(spacedBase, { recursive: true, force: true });
  }
});
