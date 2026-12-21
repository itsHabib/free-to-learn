// Unit + Exhaustive 511-Map + 0-Drift Scrubbing + Strict-CSP Offline Headless Browser Tests
// (390x844 mobile & 1280x900 desktop, spaces-in-path extraction, Pass-2 deepening locks).

import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  decodeShareCode,
  encodeShareCode,
  evaluateRiver,
  resumeFromSnapshot,
  riverFromIndex,
  sweepAll511Rivers,
  toPythonLines,
  traceRiver,
  verifyRiverRun,
} from "../rules.mjs";
import { GROWNUP_CHALLENGES, OUTCOME_COPY, UI_TEXT, VISITS } from "../public/labels.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RIVER_ROOT = join(__dirname, "..");
const PUBLIC_DIR = join(RIVER_ROOT, "public");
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

const GENERAL_TWO_STEPS = [
  {
    op: "UNTIL",
    cond: "BELL_AHEAD",
    body: [
      {
        op: "IF",
        cond: "WATER_AHEAD",
        yes: [{ op: "LAY" }, { op: "STEP" }],
        no: [{ op: "STEP" }],
      },
    ],
  },
  { op: "SERVE" },
];

const GENERAL_SHARED_STEP = [
  {
    op: "UNTIL",
    cond: "BELL_AHEAD",
    body: [
      {
        op: "IF",
        cond: "WATER_AHEAD",
        yes: [{ op: "LAY" }],
        no: [],
      },
      { op: "STEP" },
    ],
  },
  { op: "SERVE" },
];

test("Layer 1: Both canonical general rules cross all 511 legal short rivers", () => {
  const s1 = sweepAll511Rivers(GENERAL_TWO_STEPS);
  const s2 = sweepAll511Rivers(GENERAL_SHARED_STEP);
  assert.equal(s1.total, 511);
  assert.equal(s1.passedCount, 511);
  assert.equal(s1.allPassed, true);
  assert.equal(s2.passedCount, 511);
  assert.equal(s2.allPassed, true);
});

test("Layer 1: Pass-2 engine locks (>512-step nested REPEAT, per-loop rivets, 32-pass UNTIL, non-spoiler Python)", () => {
  // 1. High-step nested REPEAT(8, [REPEAT(8, [IF...])]) > 512 trace events
  const deepProg = [
    {
      op: "REPEAT",
      count: 8,
      body: [
        {
          op: "REPEAT",
          count: 8,
          body: [{ op: "IF", cond: "WATER_AHEAD", yes: [], no: [] }],
        },
      ],
    },
    { op: "SERVE" },
  ];
  const deepMap = ["W", "W", "W", "W", "W", "W", "W", "W", "B"];
  const deepTrace = traceRiver(deepMap, deepProg);
  assert.ok(deepTrace.length > 140, `Expected multi-hundred trace, got ${deepTrace.length}`);
  assert.equal(deepTrace[deepTrace.length - 1].phase, "finish");

  const biggerProg = [
    {
      op: "REPEAT",
      count: 8,
      body: [
        {
          op: "REPEAT",
          count: 8,
          body: [
            { op: "IF", cond: "WATER_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "ISLAND_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "WATER_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "ISLAND_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "WATER_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "ISLAND_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "WATER_AHEAD", yes: [], no: [] },
            { op: "IF", cond: "ISLAND_AHEAD", yes: [], no: [] },
          ],
        },
      ],
    },
    { op: "SERVE" },
  ];
  const biggerTrace = traceRiver(deepMap, biggerProg);
  assert.ok(biggerTrace.length > 512, `Expected >512 steps, got ${biggerTrace.length}`);
  assert.equal(biggerTrace[biggerTrace.length - 1].phase, "finish");
  const vr = verifyRiverRun(deepMap, biggerProg);
  assert.equal(vr.scrubMatches, true);
  assert.equal(vr.traceMatchesEval, true);

  // 2. Sequential REPEAT(3) + REPEAT(2) per-loop rivet tracking (never 5 / 3!)
  const seqLoops = [
    { op: "REPEAT", count: 3, body: [{ op: "LAY" }, { op: "STEP" }] },
    { op: "REPEAT", count: 2, body: [{ op: "LAY" }, { op: "STEP" }] },
    { op: "SERVE" },
  ];
  const seqTrace = traceRiver(["W", "W", "W", "W", "W", "B"], seqLoops);
  const endSnap = seqTrace[seqTrace.length - 1];
  assert.equal(endSnap.outcome, "DELIVERED_TO_BELL");
  assert.equal(endSnap.rivetsByPath["0"], 3);
  assert.equal(endSnap.rivetsByPath["1"], 2);
  assert.equal(endSnap.rivetsFilled, 2);
  assert.equal(endSnap.rivetTotal, 2);
  for (const s of seqTrace) {
    assert.ok(s.rivetsFilled <= s.rivetTotal, `Rivet overflow: ${s.rivetsFilled} > ${s.rivetTotal}`);
  }

  // 3. MAX_UNTIL_PASSES === 32
  const spinRes = verifyRiverRun(["W", "B"], [{ op: "UNTIL", cond: "BELL_AHEAD", body: [] }, { op: "SERVE" }]);
  assert.equal(spinRes.outcome, "LOOP_LIMIT");
  assert.equal(spinRes.passes, 32);
  assert.equal(spinRes.scrubMatches, true);
  assert.equal(spinRes.traceMatchesEval, true);

  // 4. Non-spoiler Python output for DRY_AHEAD (no "ISLAND" leak!)
  const pyDry = toPythonLines([{ op: "UNTIL", cond: "DRY_AHEAD", body: [{ op: "LAY" }, { op: "STEP" }] }, { op: "SERVE" }]);
  const pyJoined = pyDry.map((l) => l.text).join("\n");
  assert.ok(pyJoined.includes("while not is_dry(ahead(pos)):"), `Unexpected Python: ${pyJoined}`);
  assert.equal(pyJoined.includes("ISLAND"), false, "DRY_AHEAD Python must not leak ISLAND spoiler");
});

test("Layer 1: traceRiver matches evaluateRiver and proves 0-drift resumeFromSnapshot scrubbing", () => {
  const samplePrograms = [
    GENERAL_TWO_STEPS,
    GENERAL_SHARED_STEP,
    ...VISITS.map((v) => v.starterProgram),
    ...GROWNUP_CHALLENGES.map((c) => c.program),
    [{ op: "REPEAT", count: 0, body: [{ op: "LAY" }] }, { op: "SERVE" }],
    [{ op: "REPEAT", count: 3, body: [] }],
    [{ op: "UNTIL", cond: "BELL_AHEAD", body: [] }, { op: "SERVE" }],
    [{ op: "LAY" }, { op: "LAY" }, { op: "SERVE" }],
    [{ op: "STEP" }],
  ];

  for (let idx = 0; idx < 511; idx++) {
    const map = riverFromIndex(idx);
    const prog = samplePrograms[idx % samplePrograms.length];
    const v = verifyRiverRun(map, prog);
    assert.equal(v.scrubMatches, true);
    assert.equal(v.traceMatchesEval, true);
  }

  for (let k = 0; k < 40; k++) {
    const map = riverFromIndex((k * 13) % 511);
    const prog = samplePrograms[k % samplePrograms.length];
    const full = traceRiver(map, prog);
    const py = toPythonLines(prog);
    assert.ok(py.length >= 2 && py.length <= 16);

    for (let step = 0; step < full.length; step++) {
      assert.equal(full[step].stepIndex, step);
      assert.ok(full[step].pythonLine >= 1 && full[step].pythonLine <= py.length);
      const clonedSnap = JSON.parse(JSON.stringify(full[step]));
      const resumed = resumeFromSnapshot(clonedSnap, prog);
      assert.deepEqual(resumed, full.slice(step));
    }
  }
});

test("Layer 1: RIVER1 share-code codec round-trips losslessly and rejects invalid codes", () => {
  for (const v of VISITS) {
    const code = encodeShareCode(v.defaultMap, v.starterProgram);
    assert.ok(code && code.startsWith("RIVER1-"));
    assert.deepEqual(decodeShareCode(code), {
      map: v.defaultMap,
      program: v.starterProgram,
    });
  }
  const zeroCode = encodeShareCode(["B"], GENERAL_TWO_STEPS);
  assert.deepEqual(decodeShareCode(zeroCode), {
    map: ["B"],
    program: GENERAL_TWO_STEPS,
  });
  assert.equal(decodeShareCode("BAD-WB-LS"), null);
  assert.equal(decodeShareCode("RIVER1-WW-LSV"), null);
  assert.equal(decodeShareCode("RIVER1-WB-R9oLSc"), null);
});

test("Packaging, CSP, & Trilingual Precision Locks (पायदान 2, ठीक आगे, 下一格, 铜铃, zero Space-1 spoilers)", () => {
  const walk = (dir) => {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else out.push(full);
    }
    return out;
  };

  const publicFiles = walk(PUBLIC_DIR);
  for (const f of publicFiles) {
    assert.equal(/\.test\./i.test(f), false, `Forbidden test file in public/: ${f}`);
    if (f.endsWith(".html") || f.endsWith(".mjs") || f.endsWith(".css")) {
      const txt = readFileSync(f, "utf8");
      assert.equal(/https?:\/\//i.test(txt), false, `External URL found in ${f}`);
      assert.equal(/\beval\s*\(/.test(txt), false, `eval() found in ${f}`);
    }
  }

  const indexHtml = readFileSync(join(PUBLIC_DIR, "index.html"), "utf8");
  const scriptTags = [...indexHtml.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(scriptTags.length, 1);
  assert.equal(scriptTags[0][1].trim(), "");

  // English pitch <= 18 words & trimmed Dizzy key
  const enPitchWords = UI_TEXT.en.frontPitch.trim().split(/\s+/).length;
  assert.ok(enPitchWords <= 18, `English frontPitch has ${enPitchWords} words (>18)`);
  assert.equal(OUTCOME_COPY.LOOP_LIMIT.en.title.startsWith("Dizzy key!"), true);

  // Hindi precision locks
  const labelsSrc = readFileSync(join(PUBLIC_DIR, "labels.mjs"), "utf8");
  const printSrc = readFileSync(join(RIVER_ROOT, "tools", "build-printables.mjs"), "utf8");
  assert.ok(UI_TEXT.hi.badge.includes("पायदान 2"));
  assert.equal(labelsSrc.includes("रंग 2"), false, "Mistranslation रंग 2 must not appear");
  assert.equal(printSrc.includes("रंग 2"), false, "Mistranslation रंग 2 must not appear in printables");
  assert.equal(UI_TEXT.hi.nextBadge, "ठीक आगे");
  assert.equal(UI_TEXT.hi.untilBell, "ठीक आगे घंटी आने तक");
  assert.equal(UI_TEXT.hi.untilDry, "ठीक आगे सूखी ज़मीन आने तक");
  assert.equal(UI_TEXT.hi.ifWater, "अगर ठीक आगे पानी है");

  // Chinese precision locks
  assert.equal(UI_TEXT.zh.nextBadge, "下一格");
  assert.equal(UI_TEXT.zh.untilBell, "直到下一格是铜铃");
  assert.equal(UI_TEXT.zh.ifWater, "如果下一格是水");
  assert.equal(labelsSrc.includes("铃铛"), false, "Must unify Chinese bell term to 铜铃");
  assert.equal(printSrc.includes("铃铛"), false, "Must unify Chinese bell term to 铜铃 in printables");

  // Zero Space-1 hint spoilers in Visit 6 or printables
  assert.equal(/Space 1|जगह 1|第 1 格/.test(UI_TEXT.en.foolSurvivedBanner), false);
  assert.equal(/Space 1|जगह 1|第 1 格/.test(UI_TEXT.hi.foolSurvivedBanner), false);
  assert.equal(/Space 1|जगह 1|第 1 格/.test(UI_TEXT.zh.foolSurvivedBanner), false);
  assert.equal(/Space 1|जगह 1 पर मेंढक|放在第 1 格/.test(printSrc), false);

  // Neutralized Grown-Up titles
  assert.equal(GROWNUP_CHALLENGES[0].label.en, "Grown-Up Rule A · Morning Express");
  assert.equal(GROWNUP_CHALLENGES[1].label.en, "Grown-Up Rule B · Dry-Land Stopper");
  assert.equal(GROWNUP_CHALLENGES[2].label.en, "Grown-Up Rule C · Water-Only Planker");

  for (const pdfName of ["river-paper-en.pdf", "river-paper-hi.pdf", "river-paper-zh-Hans.pdf"]) {
    const p = join(PUBLIC_DIR, "printables", pdfName);
    assert.equal(existsSync(p), true, `Missing printable ${pdfName}`);
    const head = readFileSync(p).subarray(0, 5).toString("ascii");
    assert.equal(head, "%PDF-");
  }
});

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
};

async function attachStrictCspOfflineRouter(context, rootDir) {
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
          "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:",
      },
      body: readFileSync(safePath),
    });
  });
}

test("Layer 2 & 3: Headless Chrome 390x844 & 1280x900 offline strict-CSP, calm-focus & unfoolable-rule verification", async (t) => {
  const pw = await loadPlaywrightIfAvailable();
  if (!pw || !existsSync(CHROME_BIN)) {
    t.skip("Headless Chrome / Playwright not installed in this environment");
    return;
  }
  mkdirSync(PROOF_DIR, { recursive: true });
  const spacedDir = "/tmp/Free to Learn Family Test/tack river offline";
  rmSync("/tmp/Free to Learn Family Test", { recursive: true, force: true });
  mkdirSync(spacedDir, { recursive: true });
  cpSync(PUBLIC_DIR, spacedDir, { recursive: true });

  const browser = await pw.chromium.launch({
    executablePath: CHROME_BIN,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await attachStrictCspOfflineRouter(context, spacedDir);
    const page = await context.newPage();
    const errors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
    });
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("requestfailed", (req) => errors.push(`reqfailed: ${req.url()}`));

    await page.goto("http://ftl-studio.local/index.html", { waitUntil: "load" });

    const checkLayoutAndTargets = async (tag) => {
      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const smallBtns = [];
        for (const el of document.querySelectorAll("button, a.top-link, a.btn-link, summary.share-summary")) {
          if (el.hidden || el.offsetParent === null) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 47.5 || r.height < 47.5) {
            smallBtns.push(`${el.id || el.textContent.trim().slice(0, 20)}(${r.width.toFixed(1)}x${r.height.toFixed(1)})`);
          }
        }
        const stageRect = document.getElementById("river-stage").getBoundingClientRect();
        const windRect = document.getElementById("wind-run-btn").getBoundingClientRect();
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          smallBtns,
          stageTop: stageRect.top,
          windTop: windRect.top,
          windBottom: windRect.bottom,
        };
      });
      assert.ok(
        metrics.scrollWidth <= metrics.clientWidth,
        `Horizontal overflow on ${tag}: ${metrics.scrollWidth} > ${metrics.clientWidth}`
      );
      assert.deepEqual(metrics.smallBtns, [], `Controls smaller than 48x48px on ${tag}`);
      return metrics;
    };

    // Fable P2 #2: Entry hash #hi and #zh-Hans from Wing/Kids must set initial language!
    await page.goto("http://ftl-studio.local/index.html#hi", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "hi");
    const mHiFold = await checkLayoutAndTargets("390-visit1-hi-fold");
    assert.ok(mHiFold.windBottom <= 844, `Hindi #wind-run-btn below 844px fold: bottom=${mHiFold.windBottom}`);

    await page.goto("http://ftl-studio.local/index.html#zh-Hans", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "zh-Hans");
    const mZhFold = await checkLayoutAndTargets("390-visit1-zh-fold");
    assert.ok(mZhFold.windBottom <= 844, `Mandarin #wind-run-btn below 844px fold: bottom=${mZhFold.windBottom}`);

    await page.goto("http://ftl-studio.local/index.html#en", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "en");
    const m1 = await checkLayoutAndTargets("390-visit1-en");
    // Verify First-15-Seconds Calm Focus + Skeptic Fold Gate: river stage AND #wind-run-btn above 844px fold!
    assert.ok(m1.stageTop < 640, `River stage should start above the fold on 390x844, got top=${m1.stageTop}`);
    assert.ok(m1.windTop >= 0 && m1.windBottom <= 844, `English #wind-run-btn below 844px fold: bottom=${m1.windBottom}`);
    assert.equal(await page.isHidden("#palette-box"), true);
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-visit1-first15s.png"),
      fullPage: false,
    });

    // Visit 2: High Water (8 spaces) -> rescue boat catches pancakes!
    await page.click('[data-visit-id="2"]');
    await page.click('[data-preset-id="v2-8w"]');
    for (let i = 0; i < 20; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    const v2Outcome = await page.textContent("#outcome-title");
    assert.ok(v2Outcome.includes("rescue boat"), `Expected rescue boat outcome, got: ${v2Outcome}`);
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-visit2-highwater-boat.png"),
      fullPage: false,
    });

    // Visit 4: Frog gets breakfast + Mid-turn trilingual switch preserving state!
    await page.click('[data-visit-id="4"]');
    await page.click("#step-fwd-btn");
    await page.click("#step-fwd-btn");
    await page.click("#step-fwd-btn");
    await page.click('[data-lang="hi"]');
    await checkLayoutAndTargets("390-visit4-hi");
    assert.equal(await page.getAttribute("#printable-link", "href"), "./printables/river-paper-hi.pdf");
    assert.equal(await page.isDisabled("#step-back-btn"), false);

    await page.click('[data-lang="en"]');
    for (let i = 0; i < 12; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    const v4Outcome = await page.textContent("#outcome-title");
    assert.ok(v4Outcome.includes("Frog got all six pancakes"), `Unexpected Visit 4 outcome: ${v4Outcome}`);
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-visit4-frog-feast.png"),
      fullPage: false,
    });

    // Visit 5: Verify retroactive post-answer prediction bypass is BLOCKED (Astra Recheck P1)!
    await page.click('[data-visit-id="5"]');
    assert.equal(await page.isHidden("#palette-box"), false, "Palette should auto-open on Visit 5");
    for (let i = 0; i < 15; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    // Attempt retroactive click on Space 2 after outcome is already visible: must NOT award Spot on or unlock solver!
    await page.click('[data-cell-index="1"]');
    const postRunPrompt = await page.textContent("#predict-prompt");
    assert.equal(postRunPrompt.includes("Spot on"), false, "Retroactive prediction after run must not award Spot on!");
    assert.equal(await page.isHidden("#sweep-511-btn"), true, "Retroactive click after run must NOT unlock 511 solver!");
    // Also verify Step -> Back to Step 0 keeps prediction frozen until explicit Reset River!
    await page.click("#reset-run-btn");
    await page.click("#step-fwd-btn");
    await page.click("#step-back-btn");
    await page.click('[data-cell-index="1"]');
    assert.ok((await page.textContent("#predict-prompt")).includes("First:"), "Rewinding via Back to Step 0 must keep prediction frozen until Reset River!");
    await page.click("#reset-run-btn");

    // Now build If/Otherwise general rule, predict BEFORE running (step 0), then run to completion!
    await page.click('[data-card-path="0.body.0"] .card-select-btn');
    await page.click("#card-del-btn");
    await page.click('[data-card-path="0.body.0"] .card-select-btn');
    await page.click("#card-del-btn");
    await page.click("#pal-if");
    assert.equal(await page.isHidden("#sweep-511-btn"), true, "511 solver must stay hidden before prediction + run");
    // Tap last travel tile (index 4) at step 0 to predict, then step to completion
    await page.click('[data-cell-index="4"]');
    await page.evaluate(() => {
      const btn = document.getElementById("step-fwd-btn");
      for (let i = 0; i < 40 && !btn.disabled; i++) btn.click();
    });
    assert.equal(await page.isHidden("#sweep-511-btn"), false, "511 solver unlocks after pre-run prediction + completed run");
    await page.click("#look-inside-btn");
    await page.click("#sweep-511-btn");
    const sweepEn = await page.textContent("#sweep-text");
    assert.ok(sweepEn.includes("511 / 511"), `Expected 511 / 511 pass, got: ${sweepEn}`);

    await page.click('[data-lang="hi"]');
    await checkLayoutAndTargets("390-visit5-hi-lookinside");
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-visit5-hi-lookinside.png"),
      fullPage: true,
    });

    // Astra P1 #1 + Fable P2 #3: Bookmark save/load round-trip AND loading a STEP-only share code invalidates 511/511 sweepReport!
    await page.click('[data-lang="en"]');
    await page.click("#share-heading");
    await page.click("#share-save-btn");
    assert.equal(await page.isDisabled("#share-load-btn"), false);
    await page.fill("#share-code-input", "RIVER1-WWB-S");
    await page.click("#share-apply-btn");
    assert.equal(await page.isHidden("#sweep-result"), true, "Loading STEP-only share code must invalidate 511/511 sweepReport!");
    await page.click("#share-load-btn");
    const restoredCode = await page.inputValue("#share-code-input");
    assert.equal(restoredCode, "RIVER1-WWIWWB-UboFwoLSeSccV", `Expected saved If/Otherwise program restored, got ${restoredCode}`);

    // Visit 6: Fool the Grown-Up in Simplified Chinese — test prediction gate, zero 511 solver leak, counterexample win, AND Unfoolable Rule D!
    await page.click('[data-lang="zh"]');
    assert.equal(await page.getAttribute("#printable-link", "href"), "./printables/river-paper-zh-Hans.pdf");
    await page.click('[data-visit-id="6"]');
    await checkLayoutAndTargets("390-visit6-zh-locked");
    assert.equal(await page.isHidden("#outcome-banner"), true);
    assert.equal(await page.isHidden("#sweep-511-btn"), true, "Locked Visit 6 must never expose 511 solver");
    await page.click("#tile-toggle-btn");
    // Attempting to step BEFORE predicting must refuse to advance and keep outcome hidden!
    await page.click("#step-fwd-btn");
    assert.equal(await page.isDisabled("#step-back-btn"), true, "Must not advance before prediction in locked Visit 6");
    assert.equal(await page.isHidden("#outcome-banner"), true);
    // Now predict and step: Step 1 (if non-terminal) keeps outcome hidden until terminal step!
    await page.click("#tile-predict-btn");
    assert.equal(await page.isHidden("#outcome-banner"), true);
    for (let i = 0; i < 6; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    assert.equal(await page.isHidden("#outcome-banner"), false);
    assert.equal(await page.isHidden("#sweep-511-btn"), true, "Locked Visit 6 must still hide 511 solver after run");
    const v6Win = await page.textContent("#outcome-title");
    assert.ok(v6Win.includes("反例"), `Expected Chinese counterexample celebration, got: ${v6Win}`);
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-visit6-zh-counterexample.png"),
      fullPage: false,
    });

    // Select Unfoolable Rule D ("grownup-rule-d"), predict, and verify celebratory 511-river unbreakable message!
    // Then switch back to Rule A and confirm 0 false certification carry-over!
    await page.click('[data-challenge-id="grownup-rule-d"]');
    assert.equal(await page.isHidden("#outcome-banner"), true);
    await page.click("#tile-predict-btn");
    for (let i = 0; i < 30; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    const unbreakableText = await page.textContent("#outcome-title");
    assert.ok(unbreakableText.includes("511"), `Expected 511 unbreakable celebration, got: ${unbreakableText}`);
    await page.click('[data-challenge-id="grownup-rule-a"]');
    assert.equal(await page.isHidden("#outcome-banner"), true);
    assert.equal(await page.isHidden("#sweep-result"), true);

    // Locked Visit 6 retroactive prediction lock: predict Space 2 (wrong spot), break at Space 1, verify #tile-predict-btn disabled post-run!
    await page.click("#tile-toggle-btn"); // Space 1 = Island
    await page.click("#tile-next-btn"); // Select Space 2
    await page.click("#tile-predict-btn"); // Predict Space 2 (wrong: fault is Space 1)
    for (let i = 0; i < 6; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    assert.equal(await page.isDisabled("#tile-predict-btn"), true, "Prediction button must freeze after execution leaves step 0");
    const nonMatchedWin = await page.textContent("#outcome-title");
    assert.equal(nonMatchedWin.includes("分毫不差"), false, "Must not award exact-spot match when predicted Space 2 != fault Space 1");

    // Unlocked Visit 6 retroactive solver lock: unlock, run without predicting -> solver must stay hidden even if Bell clicked post-run!
    await page.click("#reset-run-btn");
    await page.click("#tile-predict-btn"); // toggle off prediction at step 0
    await page.click("#fool-lock-btn"); // unlock Visit 6
    for (let i = 0; i < 6; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    assert.equal(await page.isDisabled("#tile-predict-btn"), true);
    assert.equal(await page.isHidden("#sweep-511-btn"), true, "Unlocked Visit 6 must not expose solver without pre-run prediction");

    // Desktop 1280x900 verification + screenshots
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.click('[data-lang="en"]');
    await page.click('[data-visit-id="1"]');
    await checkLayoutAndTargets("1280-visit1-first15s");
    await page.screenshot({
      path: join(PROOF_DIR, "desktop-1280-visit1-first15s.png"),
      fullPage: false,
    });

    await page.click('[data-visit-id="5"]');
    await page.click('[data-card-path="0.body.0"] .card-select-btn');
    await page.click("#card-del-btn");
    await page.click('[data-card-path="0.body.0"] .card-select-btn');
    await page.click("#card-del-btn");
    await page.click("#pal-if");
    for (let i = 0; i < 30; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    await checkLayoutAndTargets("1280-visit5-en");
    await page.screenshot({
      path: join(PROOF_DIR, "desktop-1280-visit5-complete.png"),
      fullPage: true,
    });

    await page.click('[data-visit-id="4"]');
    for (let i = 0; i < 16; i++) {
      if (await page.isDisabled("#step-fwd-btn")) break;
      await page.click("#step-fwd-btn");
    }
    await page.screenshot({
      path: join(PROOF_DIR, "desktop-1280-visit4-frog-feast.png"),
      fullPage: false,
    });

    assert.deepEqual(errors, [], `Console/page/CSP errors detected: ${errors.join("; ")}`);
    await context.close();
  } finally {
    await browser.close();
    rmSync("/tmp/Free to Learn Family Test", { recursive: true, force: true });
  }
});
