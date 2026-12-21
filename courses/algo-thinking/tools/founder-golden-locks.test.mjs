// Golden Taste, Pedagogy, Schema-v2 CLI Pack, & Offline Strict-CSP Headless Chrome Playwright Locks
// for Milestone 3 (Rung 4 · Algorithmic Thinking Lab).

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  evaluateThinkingSuite,
  parseRungBridgeCode,
  traceDijkstraLab,
  traceDpLab,
  traceShrinkLab,
  traceSignatureLab,
  traceStateBfsLab,
  traceWindowLab,
} from "../public/engine.mjs";
import { CHAPTERS, SYSTEM_MAP_SVG, UI_STRINGS } from "../public/chapters.mjs";
import { buildFieldCardRows, exportFieldCardMarkdown } from "../public/app.mjs";
import { FIGURES, validateSvgPhoneLegibility } from "./figures.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const COURSE_ROOT = join(__dirname, "..");
const PUBLIC_DIR = join(COURSE_ROOT, "public");
const LESSONS_DIR = join(COURSE_ROOT, "lessons");
const PACK_DIR = join(COURSE_ROOT, "pack");
const PROOF_DIR = join(__dirname, "proof");
const TMP_ROOT = process.env.FTL_TMP_ROOT || tmpdir();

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

function countWords(text) {
  const cleaned = String(text)
    .replace(/`[^`]*`/g, (m) => m.slice(1, -1))
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function medianSentenceWords(paragraphs) {
  const lengths = [];
  for (const p of paragraphs) {
    const sentences = p
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const s of sentences) {
      lengths.push(countWords(s));
    }
  }
  lengths.sort((a, b) => a - b);
  if (lengths.length === 0) return 0;
  return lengths[Math.floor(lengths.length / 2)];
}

function sha256File(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex");
}

test("Lock 1: Cream-paper public assets contain 0 external URLs, 0 inline scripts, 0 eval, and 1 ns-toc-list", () => {
  const walk = (dir) => {
    const out = [];
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith("._")) continue;
      const full = join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walk(full));
      else out.push(full);
    }
    return out;
  };

  const files = walk(PUBLIC_DIR);
  assert.ok(files.length >= 5, "Expected index.html, style.css, engine.mjs, chapters.mjs, app.mjs");

  for (const f of files) {
    assert.equal(/\.test\./i.test(f), false, `Forbidden test file inside public/: ${f}`);
    if (/\.(html|css|mjs|js)$/i.test(f)) {
      const txt = readFileSync(f, "utf8");
      assert.equal(/https?:\/\//i.test(txt), false, `External URL forbidden in ${f}`);
      assert.equal(/\beval\s*\(/.test(txt), false, `eval() forbidden in ${f}`);
    }
  }

  const styleCss = readFileSync(join(PUBLIC_DIR, "style.css"), "utf8");
  assert.ok(/#FBF9F4/i.test(styleCss), "style.css must use #FBF9F4 cream paper");
  assert.ok(/#1F2328/i.test(styleCss), "style.css must use #1F2328 ink");

  const indexHtml = readFileSync(join(PUBLIC_DIR, "index.html"), "utf8");
  const scripts = [...indexHtml.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1, "Expected exactly 1 <script type='module'> tag");
  assert.equal(scripts[0][1].trim(), "", "Inline script body must be empty for strict script-src 'self' CSP");

  const tocMatches = [...indexHtml.matchAll(/<ol\b[^>]*class="[^"]*\bns-toc-list\b[^"]*"/gi)];
  assert.equal(tocMatches.length, 1, "index.html must contain exactly one <ol class='ns-toc-list'>");
});

test("Lock 2: All 6 browser chapters obey <=120w to first action, <=180w max stretch, worked SVG legibility, and 100% guide answerability", () => {
  assert.equal(CHAPTERS.length, 6);
  assert.deepEqual(validateSvgPhoneLegibility(SYSTEM_MAP_SVG, "front-door-system-map"), []);

  for (const ch of CHAPTERS) {
    const openingWords =
      countWords(ch.openingParagraphs.join(" ")) + countWords(ch.workedCaption);
    assert.ok(
      openingWords <= 120,
      `${ch.id}: words before interactive prediction (${openingWords}) exceeds 120-word budget`
    );

    const deepDiveWords = countWords(ch.deepDiveParagraphs.join(" "));
    assert.ok(
      deepDiveWords <= 180,
      `${ch.id}: deep-dive continuous prose (${deepDiveWords}) exceeds 180-word ceiling`
    );

    const med = medianSentenceWords([...ch.openingParagraphs, ...ch.deepDiveParagraphs]);
    assert.ok(med <= 19, `${ch.id}: median sentence length ${med} > 19 words`);

    assert.deepEqual(
      validateSvgPhoneLegibility(ch.workedFigureSvg, `${ch.id}-worked-svg`),
      [],
      `${ch.id} inline SVG failed phone legibility`
    );

    // Code snippets inside interactive lab must be <= 12 lines!
    for (const [k, code] of [
      ["jsOff", ch.lab.jsOff],
      ["jsOn", ch.lab.jsOn],
      ["pyOff", ch.lab.pyOff],
      ["pyOn", ch.lab.pyOn],
    ]) {
      const lineCount = code.trim().split("\n").length;
      assert.ok(lineCount <= 12, `${ch.id} ${k} has ${lineCount} lines (must be <= 12)`);
    }

    // 100% Guide-Question Answerability Lock: every conceptAnchor must be taught earlier in the chapter!
    assert.equal(ch.guideQuestions.length, 2, `${ch.id} must have 2 guiding engineering questions`);
    const earlierCorpus = [
      ...ch.openingParagraphs,
      ch.workedCaption,
      ch.workedFigureSvg,
      ch.lab.scenarioSummary,
      ch.lab.predictionPrompt,
      ch.lab.predictionWhy,
      ch.lab.jsOn,
      ...ch.deepDiveParagraphs,
      ch.fourRungAside,
    ]
      .join("\n")
      .toLowerCase();

    for (const gq of ch.guideQuestions) {
      assert.equal(/\bwhat is \d+\s*[+*/-]\s*\d+/i.test(gq.prompt), false, `Toy arithmetic forbidden in ${gq.id}`);
      for (const anchor of gq.conceptAnchors) {
        assert.ok(
          earlierCorpus.includes(anchor.toLowerCase()),
          `${ch.id} (${gq.id}) tests untaught concept "${anchor}" not found earlier in chapter`
        );
      }
      const gLengths = gq.options.map((o) => o.label.length);
      assert.equal(new Set(gLengths).size, 3, `${gq.id}: option lengths must be strictly distinct (${gLengths})`);
    }
  }

  // Uniform [4, 4, 4] length-rank balance across all 12 guideQuestions AND mismatched ranks per chapter (0/6 Field Card rows for ANY fixed rank!)
  const guideRankHits = [0, 0, 0];
  for (let rank = 0; rank < 3; rank++) {
    const sel = {};
    for (const ch of CHAPTERS) {
      for (const gq of ch.guideQuestions) {
        const ordered = [0, 1, 2].sort((a, b) => gq.options[b].label.length - gq.options[a].label.length);
        sel[gq.id] = ordered[rank];
        if (ordered[rank] === gq.bestIndex) guideRankHits[rank]++;
      }
    }
    const lockedCount = buildFieldCardRows(sel, "en").filter((r) => r.locked).length;
    assert.equal(lockedCount, 0, `Picking length-rank ${rank} locked ${lockedCount}/6 Field Card rows (must be 0/6)`);
  }
  assert.deepEqual(guideRankHits, [4, 4, 4], `Expected uniform [4,4,4] guide length-rank distribution, got ${guideRankHits}`);

  // Uniform [4, 4, 4] option-position balance AND all 6 distinct (pos1, pos2) non-diagonal pairs across chapters
  const posCounts = [0, 0, 0];
  const pairSet = new Set();
  for (const ch of CHAPTERS) {
    const [b1, b2] = [ch.guideQuestions[0].bestIndex, ch.guideQuestions[1].bestIndex];
    assert.notEqual(b1, b2, `${ch.id}: q1 and q2 bestIndex must differ`);
    posCounts[b1]++;
    posCounts[b2]++;
    pairSet.add(`${b1},${b2}`);
  }
  assert.deepEqual(posCounts, [4, 4, 4], `Expected uniform [4,4,4] guide bestIndex positions, got ${posCounts}`);
  assert.equal(pairSet.size, 6, "Expected all 6 distinct (b1,b2) pairs so any fixed two-click position rule locks <= 1/6 rows");
});

test("Lock 3: Markdown lessons 01.md..06.md + course.json + lessons/figures/*.svg obey prose budgets and SVG parity", () => {
  const courseJson = JSON.parse(readFileSync(join(COURSE_ROOT, "course.json"), "utf8"));
  assert.equal(courseJson.id, "algo-thinking");
  assert.equal(courseJson.lessons.length, 6);

  for (const lessonEntry of courseJson.lessons) {
    const mdPath = join(COURSE_ROOT, lessonEntry.lesson);
    assert.equal(existsSync(mdPath), true, `Missing lesson ${mdPath}`);
    const md = readFileSync(mdPath, "utf8");

    // Words before first fenced runnable/prediction block <= 120
    const beforeFirstFence = md.split("```")[0].replace(/^#[^\n]*\n+/, "");
    const openWords = countWords(beforeFirstFence);
    assert.ok(
      openWords <= 120,
      `${lessonEntry.lesson}: ${openWords} words before first action block (> 120)`
    );

    // Continuous prose blocks (separated by code fences, tables, figures, headings, or lists) <= 180 words
    const blocks = md.split(/```[\s\S]*?```|!\[[^\]]*\]\([^)]+\)|\n\|[^\n]+\|\n|^##?\s+[^\n]+/gm);
    for (const blk of blocks) {
      const w = countWords(blk);
      assert.ok(w <= 180, `${lessonEntry.lesson}: continuous prose stretch of ${w} words exceeds 180`);
    }

    for (const figRel of lessonEntry.figures) {
      const figPath = join(COURSE_ROOT, figRel);
      assert.equal(existsSync(figPath), true, `Missing SVG figure ${figRel}`);
      const svgText = readFileSync(figPath, "utf8");
      assert.deepEqual(validateSvgPhoneLegibility(svgText, figRel), []);
      const base = figRel.split("/").pop();
      assert.equal(svgText, FIGURES[base](), `${figRel} drifted from tools/figures.mjs`);
    }
  }
});

test("Lock 4: Engine tracers, Cross-Rung RIVER1 bridge, and 1-Page Field Card accumulation work deterministically", () => {
  // Verify all 6 interactive lab tracers align with evaluateThinkingSuite
  const s1 = traceSignatureLab(CHAPTERS[0].lab.rings, { allowReflection: true });
  assert.deepEqual(
    { duplicatePair: s1.duplicatePair, distinctBuckets: s1.distinctBuckets },
    evaluateThinkingSuite({ kind: "signature", rings: CHAPTERS[0].lab.rings })
  );

  const s2 = traceWindowLab(CHAPTERS[1].lab.nums, CHAPTERS[1].lab.target, { allowEqual: true });
  assert.deepEqual(
    s2.result,
    evaluateThinkingSuite({ kind: "window", nums: CHAPTERS[1].lab.nums, target: CHAPTERS[1].lab.target })
  );

  const s3 = traceDpLab(CHAPTERS[2].lab.budget, CHAPTERS[2].lab.items, { useMemo: true, lexTieBreak: true });
  assert.equal(s3.maxGain, 10);
  assert.deepEqual(s3.chosenIndices, [0, 1]);

  const s4 = traceStateBfsLab(CHAPTERS[3].lab.spec, { includeKeysInState: false });
  assert.equal(s4.stepsFound, null);
  const s4Fix = traceStateBfsLab(CHAPTERS[3].lab.spec, { includeKeysInState: true });
  assert.equal(s4Fix.stepsFound, 5);

  const s5Bug = traceDijkstraLab(CHAPTERS[4].lab.spec, { useWeights: false });
  assert.equal(s5Bug.chosenCost, 18);
  const s5Fix = traceDijkstraLab(CHAPTERS[4].lab.spec, { useWeights: true });
  assert.equal(s5Fix.chosenCost, 6);
  assert.equal(s5Fix.staleSkips, 3);

  const s6 = traceShrinkLab("lex_sort", [7, 10, 4, 2, 1], { enableShrink: true });
  assert.deepEqual(s6.shrunk, [10, 2]);
  assert.equal(s6.isOneMinimal, true);

  // Cross-Rung Counterexample Bridge: Tack's Visit-4 frog-island bug shrinks [W,W,I,B] -> [I,B]!
  const bridge = parseRungBridgeCode("RIVER1-WWIB-UdoLScV");
  assert.equal(bridge.valid, true);
  assert.equal(bridge.isCounterexample, true);
  assert.equal(bridge.outcome, "SERVED_TO_FROG");
  assert.equal(bridge.shrunkCode, "RIVER1-IB-UdoLScV");
  assert.deepEqual(bridge.shrunkMap, ["I", "B"]);
  assert.equal(bridge.shrunkOutcome, "SERVED_TO_FROG");

  // Exact failure-mode preservation: shrinking RIVER1-WIB-LSV must NOT morph SERVED_TO_FROG into BLOCKED_LAY_ON_LAND!
  const wibBridge = parseRungBridgeCode("RIVER1-WIB-LSV");
  assert.equal(wibBridge.valid, true);
  assert.equal(wibBridge.outcome, "SERVED_TO_FROG");
  assert.equal(wibBridge.shrunkOutcome, "SERVED_TO_FROG");
  assert.equal(wibBridge.shrunkCode, "RIVER1-WIB-LSV");

  // Valid general rule crosses cleanly without counterexample
  const cleanRiver = parseRungBridgeCode("RIVER1-WWIWWB-UboFwoLSeSccV");
  assert.equal(cleanRiver.valid, true);
  assert.equal(cleanRiver.isCounterexample, false);
  assert.equal(cleanRiver.outcome, "DELIVERED_TO_BELL");

  // Invalid share codes fail cleanly
  assert.equal(parseRungBridgeCode("BAD-WWB-LS").valid, false);
  assert.equal(parseRungBridgeCode("RIVER1-WW-LSV").valid, false);

  // Field Card accumulation & Markdown export: requires BOTH chapter guide questions answered with bestIndex!
  const selections = {
    "ch1-q1": 0,
    "ch1-q2": 1,
    "ch4-q1": 2,
    "ch4-q2": 1,
    "ch5-q1": 2, // wrong answer (push-time visited) must NEVER certify Row 5!
    "ch5-q2": 1,
    "ch6-q1": 1,
    "ch6-q2": 0,
  };
  const rows = buildFieldCardRows(selections, "en");
  assert.equal(rows.length, 6);
  assert.equal(rows[0].locked, true);
  assert.equal(rows[1].locked, false);
  assert.equal(rows[3].locked, true);
  assert.equal(rows[4].locked, false, "Wrong guide answers must never lock or certify a Field Card row");
  assert.equal(rows[4].invariantRule.includes("enqueue-time"), false);
  assert.equal(rows[5].locked, true);
  const md = exportFieldCardMarkdown(selections, "en");
  assert.ok(md.includes("# 1-Page Algorithmic Field Card"));
  assert.ok(md.includes("requires(cand)"));
});

test("Lock 5: Schema-v2 CLI Pack (pack.json, part_a_grading.json, cases/case-{1,2,3}) passes all Go CLI validator invariants", () => {
  const packRaw = readFileSync(join(PACK_DIR, "pack.json"), "utf8");
  const pack = JSON.parse(packRaw);
  const grading = JSON.parse(readFileSync(join(PACK_DIR, "part_a_grading.json"), "utf8"));

  assert.equal(pack.schema_version, 2);
  assert.equal(pack.slug, "algo-thinking");
  assert.equal(pack.order, 27);
  assert.equal(pack.title, "Algorithmic Thinking Lab: Signatures, State Graphs & Counterexamples");
  assert.equal(pack.url, "algo/thinking/index.html");

  // Prohibited answer-leaking keys & retired buzzwords
  for (const leakKey of ['"oral_exam"', '"option_explanations"', '"invariant_rationale"', '"correct_option"']) {
    assert.equal(packRaw.includes(leakKey), false, `pack.json leaked ${leakKey}`);
  }
  assert.equal(/\b(chaos\s+jam|oral\s+defense)\b/i.test(packRaw), false, "Retired buzzword found in pack.json");

  // 5 learn_modules with 1..6 line snippets
  assert.equal(pack.learn_modules.length, 5);
  pack.learn_modules.forEach((m, idx) => {
    assert.equal(m.number, idx + 1);
    const lines = m.prediction_challenge.snippet.trim().split("\n");
    assert.ok(lines.length >= 1 && lines.length <= 6, `Module ${m.number} snippet has ${lines.length} lines`);
    assert.ok(m.stakes_hook.trim().length > 20);
    assert.ok(m.diagram_ascii.trim().length > 10);
    assert.ok(m.prediction_challenge.why_intuition_fails.trim().length > 10);
    assert.ok(m.one_variable_flip.mental_model_check.trim().length > 10);
    assert.ok(m.transfer_check.prompt.trim().length > 10);
  });

  // Part A + part_a_grading.json exact balanced key CCADBBDAACDB
  assert.equal(pack.part_a.passing_score, 10);
  assert.equal(pack.part_a.total_questions, 12);
  assert.equal(pack.part_a.domains.length, 4);
  assert.equal(pack.part_a.questions.length, 12);
  assert.equal(grading.slug, "algo-thinking");
  assert.equal(grading.questions.length, 12);

  const keySeq = grading.questions.map((q) => q.correct).join("");
  assert.equal(keySeq, "CCADBBDAACDB");
  const dist = { A: 0, B: 0, C: 0, D: 0 };
  for (let i = 0; i < 12; i++) {
    const pq = pack.part_a.questions[i];
    const gq = grading.questions[i];
    assert.equal(pq.id, gq.id);
    dist[gq.correct]++;
    for (const opt of ["A", "B", "C", "D"]) {
      assert.ok(pq.options[opt].trim().length > 10);
      assert.ok(gq.option_explanations[opt].trim().length > 10);
    }
    assert.ok(gq.invariant_rationale.trim().length > 10);
  }
  assert.deepEqual(dist, { A: 3, B: 3, C: 3, D: 3 });

  // Uniform [3, 3, 3, 3] length-rank balance AND aperiodic order (no periodic rank pattern p in 1..6 scores > 7/12)
  const partARankHits = [0, 0, 0, 0];
  const partARankSeq = [];
  for (let i = 0; i < 12; i++) {
    const opts = pack.part_a.questions[i].options;
    const lengths = ["A", "B", "C", "D"].map((k) => opts[k].trim().length);
    assert.equal(new Set(lengths).size, 4, `Q${i + 1} option lengths must be strictly distinct: ${lengths}`);
    const ranked = ["A", "B", "C", "D"].sort((a, b) => opts[b].trim().length - opts[a].trim().length);
    const r = ranked.indexOf(grading.questions[i].correct);
    partARankHits[r]++;
    partARankSeq.push(r);
  }
  assert.deepEqual(partARankHits, [3, 3, 3, 3], `Expected uniform [3,3,3,3] length-rank distribution, got ${partARankHits}`);
  for (const period of [1, 2, 3, 4, 5, 6]) {
    let bestPeriodicHits = 0;
    for (let b = 0; b < period; b++) {
      const counts = [0, 0, 0, 0];
      for (let i = b; i < 12; i += period) counts[partARankSeq[i]]++;
      bestPeriodicHits += Math.max(...counts);
    }
    assert.ok(bestPeriodicHits <= 7, `Periodic length-rank predictor (period ${period}) scored ${bestPeriodicHits}/12`);
  }

  // Part C
  assert.equal(pack.part_c.challenges.length, 3);
  for (const ch of pack.part_c.challenges) {
    assert.ok(ch.required_insights.length >= 3);
    assert.ok(ch.common_handwaves_to_probe.length >= 3);
    assert.ok(ch.socratic_follow_up.trim().length > 10);
    assert.ok(ch.cross_domain_mapping.trim().length > 10);
    assert.ok(ch.passing_bar.trim().length > 10);
  }

  // Cases: SHA-256 locks, zero prohibited imports, zero cross-case repair leaks, buggy fail + ref pass
  assert.equal(pack.cases.length, 3);
  const caseIds = ["case-1", "case-2", "case-3"];
  const esmImportRe = /(?:^|[\s;])(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/m;

  for (let idx = 0; idx < 3; idx++) {
    const jc = pack.cases[idx];
    const caseDir = join(PACK_DIR, "cases", jc.id);
    const testPath = join(PACK_DIR, jc.test_file);
    assert.equal(sha256File(testPath), jc.test_sha256, `SHA-256 mismatch on ${jc.test_file}`);

    const buggySrc = readFileSync(join(caseDir, "buggy.mjs"), "utf8");
    const refSrc = readFileSync(join(caseDir, "reference_solution.mjs"), "utf8");
    assert.equal(esmImportRe.test(buggySrc), false, `Disallowed import in ${jc.id}/buggy.mjs`);
    assert.equal(esmImportRe.test(refSrc), false, `Disallowed import in ${jc.id}/reference_solution.mjs`);
    assert.equal(/\bimport\s*\(/.test(buggySrc), false);
    assert.equal(/\bimport\s*\(/.test(refSrc), false);

    const runCase = (implSrc) => {
      const ws = join(TMP_ROOT, `m3-lock-${jc.id}`);
      rmSync(ws, { recursive: true, force: true });
      mkdirSync(ws, { recursive: true });
      cpSync(testPath, join(ws, "verify.test.mjs"));
      cpSync(
        join(caseDir, implSrc),
        join(ws, "solution.mjs")
      );
      const childEnv = { ...process.env, TMPDIR: TMP_ROOT };
      delete childEnv.NODE_TEST_CONTEXT;
      const res = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "verify.test.mjs"], {
        cwd: ws,
        encoding: "utf8",
        env: childEnv,
      });
      rmSync(ws, { recursive: true, force: true });
      const tap = res.stdout || "";
      const passed = [...tap.matchAll(/^ok\s+\d+\s+-/gm)].length;
      const failed = [...tap.matchAll(/^not ok\s+\d+\s+-/gm)].length;
      return { status: res.status, passed, failed };
    };

    const buggyRun = runCase("buggy.mjs");
    assert.notEqual(buggyRun.status, 0, `${jc.id} buggy.mjs unexpectedly passed`);
    assert.ok(buggyRun.passed >= 1, `${jc.id} buggy.mjs must pass >= 1 baseline test`);
    assert.ok(buggyRun.failed >= (idx === 2 ? 2 : 1), `${jc.id} buggy.mjs failed=${buggyRun.failed}`);

    const refRun = runCase("reference_solution.mjs");
    assert.equal(refRun.status, 0, `${jc.id} reference_solution.mjs failed!`);
    assert.equal(refRun.failed, 0);
    assert.ok(refRun.passed >= (idx === 2 ? 5 : 4));
  }

  // Exact Go checkNoSiblingRepairLeak across all 6 ordered pairs
  for (const a of caseIds) {
    for (const b of caseIds) {
      if (a === b) continue;
      const buggyLines = new Set(
        readFileSync(join(PACK_DIR, "cases", a, "buggy.mjs"), "utf8")
          .split("\n")
          .map((l) => l.trim())
      );
      const refLines = readFileSync(join(PACK_DIR, "cases", a, "reference_solution.mjs"), "utf8").split("\n");
      const normSib = readFileSync(join(PACK_DIR, "cases", b, "buggy.mjs"), "utf8")
        .split("\n")
        .map((l) => l.trim())
        .join("\n");

      let repairRun = [];
      for (const ln of refLines) {
        const tr = ln.trim();
        if (tr.length >= 24 && !buggyLines.has(tr) && !tr.startsWith("//")) {
          repairRun.push(tr);
          if (repairRun.length >= 4) {
            const block = repairRun.slice(-4).join("\n");
            assert.equal(
              normSib.includes(block),
              false,
              `Cross-case 4-line repair leak from ${a}/reference_solution.mjs into ${b}/buggy.mjs`
            );
          }
        } else {
          repairRun = [];
        }
      }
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
        "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:",
      },
      body: readFileSync(safePath),
    });
  });
}

test("Lock 6: Headless Chrome 390x844 & 1280x900 offline strict-CSP, spaces-in-path, above-the-fold CTA, unaided prediction gate & PNG proofs", async (t) => {
  const pw = await loadPlaywrightIfAvailable();
  if (!pw || !existsSync(CHROME_BIN)) {
    t.skip("Headless Chrome / Playwright not installed in this environment");
    return;
  }
  mkdirSync(PROOF_DIR, { recursive: true });
  const spacedBase = join(TMP_ROOT, "Free to Learn M3 Test");
  const spacedDir = join(spacedBase, "algo thinking offline");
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
    await attachStrictCspOfflineRouter(context, spacedDir);
    const page = await context.newPage();
    const errors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
    });
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("requestfailed", (req) => errors.push(`reqfailed: ${req.url()}`));

    const auditViewport = async (tag) => {
      const m = await page.evaluate(() => {
        const doc = document.documentElement;
        const bg = getComputedStyle(document.body).backgroundColor;
        const tocCount = document.querySelectorAll("ol.ns-toc-list").length;
        const cta = document.getElementById("start-ch1-btn").getBoundingClientRect();
        const smallControls = [];
        for (const el of document.querySelectorAll("button, a.top-back-link, a.cta-primary, a.cta-secondary, a.toc-link, select, input")) {
          if (el.hidden || el.offsetParent === null) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 47.5 || r.height < 47.5) {
            smallControls.push(`${el.id || el.textContent.trim().slice(0, 18)}(${r.width.toFixed(1)}x${r.height.toFixed(1)})`);
          }
        }
        // Check rendered SVG text size >= 13px
        const tinySvgTexts = [];
        for (const svg of document.querySelectorAll("svg")) {
          const vb = svg.getAttribute("viewBox");
          if (!vb) continue;
          const vbW = Number(vb.split(/\s+/)[2]);
          const rectW = svg.getBoundingClientRect().width;
          if (rectW <= 0 || !vbW) continue;
          for (const t of svg.querySelectorAll("text")) {
            const fs = Number(t.getAttribute("font-size") || 0);
            const renderedPx = fs * (rectW / vbW);
            if (renderedPx < 13.0) {
              tinySvgTexts.push(`${t.textContent.slice(0, 18)}=${renderedPx.toFixed(2)}px`);
            }
          }
        }
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          bg,
          tocCount,
          ctaTop: cta.top,
          ctaBottom: cta.bottom,
          smallControls,
          tinySvgTexts,
        };
      });

      assert.ok(m.scrollWidth <= m.clientWidth, `Horizontal overflow on ${tag}: ${m.scrollWidth} > ${m.clientWidth}`);
      assert.equal(m.bg, "rgb(251, 249, 244)", `Expected #FBF9F4 cream paper on ${tag}, got ${m.bg}`);
      assert.equal(m.tocCount, 1, `Expected 1 ol.ns-toc-list on ${tag}, got ${m.tocCount}`);
      assert.deepEqual(m.smallControls, [], `Tap targets < 48px on ${tag}`);
      assert.deepEqual(m.tinySvgTexts, [], `SVG text < 13px on ${tag}`);
      return m;
    };

    // 1. Trilingual entry hashes & above-the-fold CTA check on 390x844 mobile
    await page.goto("http://ftl-studio.local/index.html#hi", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "hi");
    assert.equal(await page.getAttribute("#back-wing-link", "href"), "../index.html#hi");
    const mHi = await auditViewport("390-hi");
    assert.ok(mHi.ctaBottom <= 844, `Hindi Start Chapter 1 CTA below 844px fold: ${mHi.ctaBottom}`);

    await page.goto("http://ftl-studio.local/index.html#zh-Hans", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "zh-Hans");
    assert.equal(await page.getAttribute("#back-wing-link", "href"), "../index.html#zh-Hans");
    const mZh = await auditViewport("390-zh");
    assert.ok(mZh.ctaBottom <= 844, `Mandarin Start Chapter 1 CTA below 844px fold: ${mZh.ctaBottom}`);

    await page.goto("http://ftl-studio.local/index.html#en", { waitUntil: "load" });
    assert.equal(await page.getAttribute("html", "lang"), "en");
    assert.equal(await page.getAttribute("#back-wing-link", "href"), "../index.html#en");
    const mEn = await auditViewport("390-en");
    assert.ok(mEn.ctaTop >= 0 && mEn.ctaBottom <= 844, `English Start Chapter 1 CTA below 844px fold: ${mEn.ctaBottom}`);

    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-frontdoor-fold.png"),
      fullPage: false,
    });

    // 2. Mandatory Unaided Prediction Gate on Chapter 1 (and guide questions stay disabled before prediction!)
    assert.equal(await page.isHidden('[data-trace-panel="1"]'), true, "Ch 1 trace must stay locked before prediction");
    assert.equal(await page.isHidden('[data-locked-notice="1"]'), false);
    assert.equal(
      await page.isDisabled('[data-action="guide-pick"][data-guide="ch1-q1"][data-opt-index="0"]'),
      true,
      "Guiding questions must stay disabled until Step 1 prediction is submitted"
    );

    // Commit prediction C on Chapter 1 -> unlocks trace & divergence replay, freezes prediction choices, and moves focus to flip-invariant!
    await page.click('[data-action="predict"][data-chapter="1"][data-choice="C"]');
    assert.equal(
      await page.isDisabled('[data-action="predict"][data-chapter="1"][data-choice="A"]'),
      true,
      "Revealed prediction buttons must lock so learners cannot rewrite predictions retroactively"
    );
    const activeAfterPredict = await page.evaluate(() => document.activeElement?.getAttribute("data-action"));
    assert.equal(activeAfterPredict, "flip-invariant", "Focus must advance to flip-invariant rather than dropping to BODY");
    assert.equal(await page.isHidden('[data-trace-panel="1"]'), false, "Ch 1 trace must unlock after prediction");
    const beforeFlip = await page.textContent('[data-trace-readout="1"]');
    assert.ok(beforeFlip.includes("distinctBuckets: 4"), `Expected rotation-only 4 buckets, got: ${beforeFlip}`);

    // Pre-populating saved guide selections in localStorage (unpredicted chapters OR invalid/out-of-bounds indices on predicted Ch 1) must be purged to "{}" on reload and expose 0 syntheses!
    await page.evaluate(() => {
      window.localStorage.setItem(
        "ftl.algo.v1.thinking.card",
        JSON.stringify({
          "ch1-q1": -1,
          "ch1-q2": 3,
          "ch1-q99": 1,
          "ch4-q1": 2,
          "ch4-q2": 1,
          "ch6-q1": 1,
          "ch6-q2": 0,
        })
      );
    });
    await page.reload({ waitUntil: "load" });
    assert.equal(
      await page.evaluate(() => window.localStorage.getItem("ftl.algo.v1.thinking.card")),
      "{}",
      "Invalid and unpredicted guide selections must be persisted as '{}' immediately on boot"
    );
    assert.equal((await page.textContent('[data-field-row="4"]')).includes("Verified ✓"), false);
    assert.equal(await page.isHidden('[data-guide-id="ch1-q1"] .guide-synthesis'), true);
    assert.equal(await page.isHidden('[data-guide-id="ch1-q2"] .guide-synthesis'), true);
    assert.equal(await page.isHidden('[data-guide-id="ch4-q1"] .guide-synthesis'), true);
    assert.equal(
      await page.isDisabled('[data-action="predict"][data-chapter="1"][data-choice="A"]'),
      true,
      "Reloading must preserve locked prediction state"
    );

    // Flip live invariant variable (allowReflection = true) and verify pair [0, 2] locks!
    await page.click('[data-action="flip-invariant"][data-chapter="1"]');
    const afterFlip = await page.textContent('[data-trace-readout="1"]');
    assert.ok(afterFlip.includes("[0,2]"), `Expected canonical pair [0,2], got: ${afterFlip}`);
    await auditViewport("390-ch1-unlocked");

    await page.locator("#chapter-1 .invariant-lab").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-ch1-lab-unlocked.png"),
      fullPage: false,
    });

    // 3. Chapter 6 Cross-Rung Bridge from localStorage ftl.algo.v1.river + 1-Page Field Card accumulation
    await page.evaluate(() => {
      window.localStorage.setItem("ftl.algo.v1.river", "RIVER1-WWIB-UdoLScV");
    });
    // Wrong guide option must NOT verify Row 1; answering both Ch 1 guide questions with bestIndex verifies Row 1!
    await page.click('[data-action="guide-pick"][data-guide="ch1-q1"][data-opt-index="1"]');
    assert.equal((await page.textContent('[data-field-row="1"]')).includes("Verified ✓"), false);
    await page.click('[data-action="guide-pick"][data-guide="ch1-q1"][data-opt-index="0"]');
    await page.click('[data-action="guide-pick"][data-guide="ch1-q2"][data-opt-index="1"]');
    assert.equal(
      await page.isDisabled('[data-action="guide-pick"][data-guide="ch4-q1"][data-opt-index="0"]'),
      true,
      "Unpredicted Ch 4 guide buttons must remain disabled"
    );

    await page.click("#bridge-load-saved-btn");
    const shrunkRiverText = await page.textContent("#bridge-shrunk-code");
    assert.equal(shrunkRiverText, "RIVER1-IB-UdoLScV");

    const row1Text = await page.textContent('[data-field-row="1"]');
    assert.ok(row1Text.includes("Verified ✓"), `Expected Row 1 Verified in Field Card, got: ${row1Text}`);

    await page.locator("#field-card").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: join(PROOF_DIR, "phone-390-field-card.png"),
      fullPage: false,
    });

    // 4. Desktop 1280x900 layout & proof screenshots
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await auditViewport("1280-frontdoor-en");
    const leakedBackticks = await page.evaluate(() => {
      const proseText = [...document.querySelectorAll(".chapter-prose, .field-row, .guide-prompt")]
        .map((el) => el.textContent)
        .join(" ");
      return proseText.includes("`");
    });
    assert.equal(leakedBackticks, false, "Raw markdown backticks must render as <code> elements");
    await page.screenshot({
      path: join(PROOF_DIR, "desktop-1280-frontdoor.png"),
      fullPage: false,
    });

    await page.click('[data-action="predict"][data-chapter="4"][data-choice="A"]');
    // Even after predicting Ch 4 and reloading, earlier unpredicted localStorage card entries must stay purged (not resurrect!)
    await page.reload({ waitUntil: "load" });
    assert.equal((await page.textContent('[data-field-row="4"]')).includes("Verified ✓"), false, "Stale unpredicted card answers must not resurrect after predicting and reloading");
    await page.click('[data-action="flip-invariant"][data-chapter="4"]');
    await page.locator("#chapter-4").scrollIntoViewIfNeeded();
    await auditViewport("1280-ch4-product-bfs");
    await page.screenshot({
      path: join(PROOF_DIR, "desktop-1280-ch4-product-bfs.png"),
      fullPage: false,
    });

    assert.deepEqual(errors, [], `Console/page/CSP errors detected: ${errors.join("; ")}`);
    await context.close();
  } finally {
    await browser.close();
    rmSync(spacedBase, { recursive: true, force: true });
  }
});
