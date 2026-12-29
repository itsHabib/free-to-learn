package author

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

type CheckOptions struct {
	Dir        string
	StaticOnly bool
}

type CheckFinding struct {
	Gate     string `json:"gate"`
	RuleID   string `json:"rule_id"`
	Severity string `json:"severity"` // "error" or "warn"
	Location string `json:"location"`
	Message  string `json:"message"`
	Fix      string `json:"fix"`
}

type GateSummary struct {
	Gate   string `json:"gate"`
	Title  string `json:"title"`
	Passed bool   `json:"passed"`
	Detail string `json:"detail"`
}

type CheckReport struct {
	Dir           string         `json:"dir"`
	Slug          string         `json:"slug"`
	Passed        bool           `json:"passed"`
	StaticMs      int64          `json:"static_ms"`
	WorkerMs      int64          `json:"worker_ms"`
	Gates         []GateSummary  `json:"gates"`
	Findings      []CheckFinding `json:"findings"`
	WorkerChecked bool           `json:"worker_checked"`
}

var (
	parablePatterns = []*regexp.Regexp{
		regexp.MustCompile(`(?i)\bimagine\s+(?:a|an|you\s+own\s+a|running\s+a)\s+(?:pizza|bakery|coffee\s+shop|cafe|library|restaurant|chef|waiter|postal|post\s+office|hotel|train\s+station|bank\s+teller|kitchen)\b`),
		regexp.MustCompile(`(?i)\bpicture\s+(?:a|an)\s+(?:waiter|chef|librarian|cashier|clerk|baker|barista)\b`),
		regexp.MustCompile(`(?i)\b(?:once\s+upon\s+a\s+time|here\s+is\s+a\s+riddle|riddle:|suppose\s+you\s+own\s+a\s+(?:bakery|shop|cafe|restaurant))\b`),
		regexp.MustCompile(`(?i)\bin\s+modern\s+(?:software|computing|systems|engineering|world)\b`),
		regexp.MustCompile(`(?i)\bin\s+today['’]s\s+(?:fast-paced|digital|modern)\s+world\b`),
	}
	toyArithmeticRe = regexp.MustCompile(`(?i)(?:if\s+\d+\s*ms\s*=\s*\d+\s*frames|how\s+many\s+frames\s+is\s+\d+|what\s+is\s+\d+\s*[+\-*/x×]\s*\d+|select\s+all\s+that\s+apply|which\s+of\s+the\s+following\s+is\s+(?:true|false|correct))`)
	unsafeEvalRe    = regexp.MustCompile(`(?i)(?:'unsafe-eval'|"unsafe-eval"|\beval\s*\(|\bnew\s+Function\s*\()`)
	spokenFormulaRe = regexp.MustCompile(`(?i)(?:\b(?:multiply\s+by|divide\s+by|divided\s+by|mod\s+\d+|modulo\s+\d+|equals\s+\d+|plus\s+\d+|minus\s+\d+|times\s+[a-z0-9])\b|[=*/%<>]{1,2}\s*[0-9a-zA-Z]|\d+\s*[+\-*/%]\s*\d+)`)
	camelOrSnakeRe  = regexp.MustCompile(`\b(?:[a-z]+[A-Z][a-zA-Z0-9]*|[a-z]+_[a-z0-9_]+)\b`)
	scriptStyleRe   = regexp.MustCompile(`(?is)<(script|style|pre|code)\b[^>]*>.*?</(script|style|pre|code)>`)
	htmlTagRe       = regexp.MustCompile(`<[^>]+>`)
	tocListRe       = regexp.MustCompile(`<ol\b[^>]*class="[^"]*\bns-toc-list\b[^"]*"[^>]*>`)
	rawBacktickRe   = regexp.MustCompile("`[^`\n]{1,80}`")
)

func wordCount(s string) int {
	return len(strings.Fields(s))
}

func addFinding(findings *[]CheckFinding, gate, ruleID, loc, msg, fix string) {
	*findings = append(*findings, CheckFinding{
		Gate:     gate,
		RuleID:   ruleID,
		Severity: "error",
		Location: loc,
		Message:  msg,
		Fix:      fix,
	})
}

// Check runs the Direct-Teaching Anti-Slop Compiler Gate on a course directory.
func Check(opts CheckOptions) (*CheckReport, error) {
	startStatic := time.Now()
	lc, err := LoadCourse(opts.Dir)
	if err != nil {
		return nil, err
	}

	spec := lc.Spec
	var findings []CheckFinding

	// -------------------------------------------------------------------------
	// Gate 1: Course Front Door
	// -------------------------------------------------------------------------
	if err := ValidateSlug(spec.Slug); err != nil {
		addFinding(&findings, "front-door", "FD-00", "course.json", err.Error(), "Use a lowercase hyphenated slug like ring-buffer-lab.")
	}
	if strings.TrimSpace(spec.Title) == "" {
		addFinding(&findings, "front-door", "FD-01", "course.json:title", "Course title is missing.", "Add a concise, plain-English title.")
	}
	if wordCount(spec.FrontDoor.StakesPitch) < 18 {
		addFinding(&findings, "front-door", "FD-02", "front_door.stakes_pitch", fmt.Sprintf("Stakes pitch is too short (%d words; minimum 18).", wordCount(spec.FrontDoor.StakesPitch)), "Explain the real-world problem and why a naive first attempt breaks in plain English.")
	}
	for _, re := range parablePatterns {
		if m := re.FindString(spec.FrontDoor.StakesPitch); m != "" {
			addFinding(&findings, "front-door", "FD-03", "front_door.stakes_pitch", fmt.Sprintf("Opening stakes pitch uses throat-clearing or parable framing (%q).", m), "Open directly with real-world system failure and concrete stakes.")
			break
		}
	}
	if wordCount(spec.FrontDoor.WhatYouWillBuild) < 10 {
		addFinding(&findings, "front-door", "FD-04", "front_door.what_you_will_build", fmt.Sprintf("What You'll Build promise is too short (%d words; minimum 10).", wordCount(spec.FrontDoor.WhatYouWillBuild)), "Promise the concrete, working mechanism learners will assemble and verify.")
	}
	if len(spec.FrontDoor.TerritoryNodes) < 2 {
		addFinding(&findings, "front-door", "FD-05", "front_door.territory_nodes", fmt.Sprintf("System territory map has %d node(s); need at least 2.", len(spec.FrontDoor.TerritoryNodes)), "Add phone-legible architecture stages showing how the whole machine fits together.")
	}
	if len(spec.Chapters) == 0 {
		addFinding(&findings, "front-door", "FD-06", "chapters", "Course has 0 chapters.", "Add at least one chapter with opening hook, worked trace, prediction, and worker lab.")
	}

	// If a built HTML already exists in dist/index.html (or index.html), check it directly;
	// otherwise compile in memory to verify the emitted HTML satisfies TOC===1, 0 backticks, 0 unsafe-eval.
	var htmlToVerify string
	var htmlLoc string
	for _, cand := range []string{filepath.Join(lc.Dir, "dist", "index.html"), filepath.Join(lc.Dir, "index.html")} {
		if b, err := os.ReadFile(cand); err == nil {
			htmlToVerify = string(b)
			htmlLoc = filepath.Base(filepath.Dir(cand)) + "/" + filepath.Base(cand)
			break
		}
	}
	if htmlToVerify == "" && len(spec.Chapters) > 0 {
		if rendered, err := RenderStandaloneHTML(lc, false); err == nil {
			htmlToVerify = rendered
			htmlLoc = "compiled-preview.html"
		}
	}
	if htmlToVerify != "" {
		checkHTMLInvariants(htmlToVerify, htmlLoc, &findings)
	}

	// -------------------------------------------------------------------------
	// Gates 2, 3, 4 per chapter
	// -------------------------------------------------------------------------
	for _, ch := range spec.Chapters {
		chLoc := fmt.Sprintf("chapter[%s]", ch.ID)

		// Gate 2: Anti-Parable / Zero-Metaphor Opening & Prose Budgets
		hookWords := wordCount(ch.OpeningHook)
		if hookWords == 0 {
			addFinding(&findings, "opening-budget", "OB-01", chLoc+".opening_hook", "Chapter opening hook is empty.", "Open with real system state and a concrete failure before the prediction prompt.")
		}
		if hookWords > 120 {
			addFinding(&findings, "opening-budget", "OB-02", chLoc+".opening_hook", fmt.Sprintf("Opening hook before prediction is %d words (limit <= 120 words).", hookWords), "Cut pre-action prose to <= 120 words and move explanation into the diagram or worked trace.")
		}
		for _, re := range parablePatterns {
			if m := re.FindString(ch.OpeningHook); m != "" {
				addFinding(&findings, "opening-budget", "OB-03", chLoc+".opening_hook", fmt.Sprintf("Opening uses stand-in consumer parable/riddle (%q).", m), "Replace the stand-in parable with concrete system state and an immediate diagnostic prediction.")
				break
			}
		}
		for i, sec := range ch.ProseSections {
			if wc := wordCount(sec); wc > 180 {
				addFinding(&findings, "opening-budget", "OB-04", fmt.Sprintf("%s.prose_sections[%d]", chLoc, i), fmt.Sprintf("Continuous prose stretch is %d words (limit <= 180 words).", wc), "Split the prose with a visual state diagram, worked trace, or interactive check.")
			}
		}
		if len(ch.WorkedWalkthrough) == 0 {
			addFinding(&findings, "opening-budget", "OB-05", chLoc+".worked_walkthrough", "Chapter is missing a step-by-step worked walkthrough before the lab.", "Add at least 2 concrete worked trace steps showing values changing before the learner edits code.")
		}
		if len(ch.Diagram.Nodes) < 2 {
			addFinding(&findings, "opening-budget", "OB-06", chLoc+".diagram", "Chapter diagram needs at least 2 state nodes.", "Add concrete execution-locked state nodes to the chapter diagram.")
		}

		// Gate 3: Ban Toy Arithmetic, Trivia, Raw Backtick Leaks, CSP 'unsafe-eval', & Spoken Audio Slop
		if toyArithmeticRe.MatchString(ch.Prediction.Prompt) {
			addFinding(&findings, "anti-slop-csp-audio", "AS-01", chLoc+".prediction.prompt", "Prediction prompt resembles toy arithmetic or trivia MCQ.", "Ask the learner to predict a real data-structure or state-transition bug in the starter code.")
		}
		if len(ch.Prediction.Options) < 2 {
			addFinding(&findings, "anti-slop-csp-audio", "AS-02", chLoc+".prediction.options", "Prediction prompt needs at least 2 concrete options.", "Provide 3 realistic outcome choices grounded in the starter code's behavior.")
		} else {
			allNumeric := true
			for _, opt := range ch.Prediction.Options {
				t := strings.TrimSpace(opt.Text)
				if !regexp.MustCompile(`^-?\d+(?:\.\d+)?$`).MatchString(t) {
					allNumeric = false
					break
				}
			}
			if allNumeric {
				addFinding(&findings, "anti-slop-csp-audio", "AS-03", chLoc+".prediction.options", "Prediction options are bare numbers (toy arithmetic trivia).", "Explain the state consequence in each option rather than bare arithmetic numbers.")
			}
		}

		starter := lc.Starters[ch.ID]
		solution := lc.Solutions[ch.ID]
		if unsafeEvalRe.MatchString(starter) {
			addFinding(&findings, "anti-slop-csp-audio", "AS-04", chLoc+".lab.starter", "Starter code contains prohibited eval/Function/'unsafe-eval'.", "Execute learner code inside an isolated Blob Web Worker with zero eval or new Function.")
		}
		if unsafeEvalRe.MatchString(solution) {
			addFinding(&findings, "anti-slop-csp-audio", "AS-05", chLoc+".lab.solution", "Solution code contains prohibited eval/Function/'unsafe-eval'.", "Remove eval/new Function; keep reference solutions pure deterministic JavaScript.")
		}
		for i, line := range ch.AudioScript {
			if m := spokenFormulaRe.FindString(line); m != "" {
				addFinding(&findings, "anti-slop-csp-audio", "AS-06", fmt.Sprintf("%s.audio_script[%d]", chLoc, i), fmt.Sprintf("Spoken audio script reads arithmetic or formula notation aloud (%q).", m), "Teach visual intuition and stakes in audio; leave formulas and syntax to the interactive browser lab.")
			}
			if m := camelOrSnakeRe.FindString(line); m != "" {
				addFinding(&findings, "anti-slop-csp-audio", "AS-07", fmt.Sprintf("%s.audio_script[%d]", chLoc, i), fmt.Sprintf("Spoken audio script reads code identifier aloud (%q).", m), "Replace code variable names with plain-English concepts in narration.")
			}
		}

		// Gate 4: Guide-Question Answerability & Deterministic Worker Cases
		if len(ch.GuideQuestions) == 0 {
			addFinding(&findings, "answerability-and-cases", "AQ-01", chLoc+".guide_questions", "Chapter has 0 end-of-chapter guide questions.", "Add 1-3 engineering guide questions whose concepts are taught earlier in the chapter.")
		} else {
			taughtCorpus := buildTaughtCorpus(ch)
			for i, gq := range ch.GuideQuestions {
				if toyArithmeticRe.MatchString(gq.Question) {
					addFinding(&findings, "anti-slop-csp-audio", "AS-08", fmt.Sprintf("%s.guide_questions[%d]", chLoc, i), "Guide question looks like trivia/arithmetic MCQ.", "Ask an open-ended engineering invariant question tied to the chapter's mechanism.")
				}
				if len(gq.RequiredTerms) == 0 {
					addFinding(&findings, "answerability-and-cases", "AQ-02", fmt.Sprintf("%s.guide_questions[%d]", chLoc, i), "Guide question lists no required_terms for answerability verification.", "List the key concepts taught in this chapter that answer this guide question.")
				}
				for _, term := range gq.RequiredTerms {
					t := strings.ToLower(strings.TrimSpace(term))
					if t == "" {
						continue
					}
					if !strings.Contains(taughtCorpus, t) {
						addFinding(&findings, "answerability-and-cases", "AQ-03", fmt.Sprintf("%s.guide_questions[%d]", chLoc, i), fmt.Sprintf("Guide question requires %q, which is never taught earlier in chapter %s.", term, ch.ID), fmt.Sprintf("Explicitly introduce and demonstrate %q in the opening hook, worked walkthrough, diagram, or prose.", term))
					}
				}
			}
		}

		cases := lc.Cases[ch.ID]
		if len(cases) < 6 {
			addFinding(&findings, "answerability-and-cases", "AQ-04", chLoc+".lab.cases", fmt.Sprintf("Chapter has %d deterministic test cases (minimum 6).", len(cases)), "Add at least 6 deterministic test cases covering normal, boundary, and failure inputs.")
		}
		if strings.TrimSpace(ch.Lab.FunctionName) == "" {
			addFinding(&findings, "answerability-and-cases", "AQ-05", chLoc+".lab.function_name", "Lab function_name is empty.", "Specify the exported JS function name tested by the deterministic Blob Worker.")
		}
		if strings.TrimSpace(starter) == "" || strings.TrimSpace(solution) == "" {
			addFinding(&findings, "answerability-and-cases", "AQ-06", chLoc+".lab", "Starter or reference solution JS is empty.", "Provide both a broken starter (for productive failure) and a passing reference solution.")
		}
	}

	staticMs := time.Since(startStatic).Milliseconds()

	// Deterministic JS execution verification (starter MUST fail >= 1 case; solution MUST pass 100%).
	workerChecked := false
	var workerMs int64
	if !opts.StaticOnly {
		startWorker := time.Now()
		for _, ch := range spec.Chapters {
			cases := lc.Cases[ch.ID]
			starter := lc.Starters[ch.ID]
			solution := lc.Solutions[ch.ID]
			if len(cases) == 0 || strings.TrimSpace(starter) == "" || strings.TrimSpace(solution) == "" || strings.TrimSpace(ch.Lab.FunctionName) == "" {
				continue
			}
			chLoc := fmt.Sprintf("chapter[%s].lab", ch.ID)
			res, err := executeDeterministicCases(ch.Lab.FunctionName, starter, solution, cases)
			if err != nil {
				addFinding(&findings, "answerability-and-cases", "AQ-07", chLoc, fmt.Sprintf("Deterministic case verification error: %v", err), "Ensure Node.js 20+ is installed and starter/solution define the declared function cleanly.")
				continue
			}
			workerChecked = true
			if res.StarterPassed == res.Total {
				addFinding(&findings, "answerability-and-cases", "AQ-08", chLoc+".starter", fmt.Sprintf("Starter code passed all %d/%d test cases — zero productive failure!", res.StarterPassed, res.Total), "Introduce one realistic invariant bug in starter.js so at least 1 test case fails before repair.")
			}
			if res.SolutionPassed != res.Total {
				addFinding(&findings, "answerability-and-cases", "AQ-09", chLoc+".solution", fmt.Sprintf("Reference solution passed only %d/%d cases (%s).", res.SolutionPassed, res.Total, strings.Join(res.SolutionFailures, "; ")), "Fix solution.js so 100% of deterministic test cases pass.")
			}
		}
		workerMs = time.Since(startWorker).Milliseconds()
	}

	gates := summarizeGates(findings, workerChecked)
	passed := len(findings) == 0

	return &CheckReport{
		Dir:           lc.Dir,
		Slug:          spec.Slug,
		Passed:        passed,
		StaticMs:      staticMs,
		WorkerMs:      workerMs,
		Gates:         gates,
		Findings:      findings,
		WorkerChecked: workerChecked,
	}, nil
}

// CheckBuiltHTML validates an already-compiled HTML string against Front Door TOC,
// zero-backtick, and zero-'unsafe-eval' / Blob Worker invariants.
func CheckBuiltHTML(html, location string) []CheckFinding {
	var findings []CheckFinding
	checkHTMLInvariants(html, location, &findings)
	return findings
}

func checkHTMLInvariants(html, loc string, findings *[]CheckFinding) {
	tocCount := len(tocListRe.FindAllString(html, -1))
	if tocCount != 1 {
		addFinding(findings, "front-door", "FD-07", loc, fmt.Sprintf("Expected exactly 1 unified <ol class=\"ns-toc-list\"> TOC, found %d.", tocCount), "Render a single unified <ol class=\"ns-toc-list\"> Table of Contents on the Course Front Door.")
	}
	if unsafeEvalRe.MatchString(html) {
		addFinding(findings, "anti-slop-csp-audio", "AS-09", loc, "Compiled HTML contains prohibited 'unsafe-eval', eval(, or new Function(.", "Use an isolated Blob Web Worker (new Worker(URL.createObjectURL(new Blob(...)))) with zero unsafe-eval.")
	}
	if !strings.Contains(html, "new Blob(") || !strings.Contains(html, "new Worker(") {
		addFinding(findings, "anti-slop-csp-audio", "AS-10", loc, "Compiled HTML does not use an isolated Blob Web Worker for lab execution.", "Run learner code inside a Blob Worker with timeout termination.")
	}
	stripped := scriptStyleRe.ReplaceAllString(html, " ")
	visibleText := htmlTagRe.ReplaceAllString(stripped, " ")
	if m := rawBacktickRe.FindString(visibleText); m != "" {
		addFinding(findings, "anti-slop-csp-audio", "AS-11", loc, fmt.Sprintf("Raw unrendered Markdown backticks leaked into compiled HTML (%s).", m), "Render inline code with <code>...</code> tags rather than raw backticks.")
	}
}

func buildTaughtCorpus(ch ChapterSpec) string {
	var b strings.Builder
	b.WriteString(ch.Title)
	b.WriteByte(' ')
	b.WriteString(ch.Summary)
	b.WriteByte(' ')
	b.WriteString(ch.OpeningHook)
	b.WriteByte(' ')
	for _, st := range ch.WorkedWalkthrough {
		b.WriteString(st.Title)
		b.WriteByte(' ')
		b.WriteString(st.StateLabel)
		b.WriteByte(' ')
		b.WriteString(st.Detail)
		b.WriteByte(' ')
	}
	for _, p := range ch.ProseSections {
		b.WriteString(p)
		b.WriteByte(' ')
	}
	b.WriteString(ch.Diagram.Caption)
	b.WriteByte(' ')
	for _, n := range ch.Diagram.Nodes {
		b.WriteString(n.Label)
		b.WriteByte(' ')
		b.WriteString(n.Value)
		b.WriteByte(' ')
	}
	b.WriteString(ch.OneVariableFlip.Insight)
	return strings.ToLower(b.String())
}

type caseRunResult struct {
	Total            int      `json:"total"`
	StarterPassed    int      `json:"starter_passed"`
	SolutionPassed   int      `json:"solution_passed"`
	SolutionFailures []string `json:"solution_failures"`
}

func executeDeterministicCases(fnName, starterJS, solutionJS string, cases []TestCase) (*caseRunResult, error) {
	nodeBin, err := exec.LookPath("node")
	if err != nil {
		return nil, fmt.Errorf("node not found in PATH: %w", err)
	}
	payload, err := json.Marshal(map[string]any{
		"fn":       fnName,
		"starter":  starterJS,
		"solution": solutionJS,
		"cases":    cases,
	})
	if err != nil {
		return nil, err
	}

	runnerScript := `
const fs = require('node:fs');
const vm = require('node:vm');
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
function runSuite(source) {
  const ctx = vm.createContext({ Math, Number, String, Boolean, Array, Object, JSON });
  vm.runInContext(source + '\n;globalThis.__fn = ' + input.fn + ';', ctx, { timeout: 250 });
  if (typeof ctx.__fn !== 'function') throw new Error('function ' + input.fn + ' not defined');
  let passed = 0;
  const failures = [];
  for (const tc of input.cases) {
    let actual;
    try {
      actual = ctx.__fn(...tc.args);
    } catch (err) {
      failures.push(tc.id + ': threw ' + err.message);
      continue;
    }
    if (JSON.stringify(actual) === JSON.stringify(tc.expected)) {
      passed++;
    } else {
      failures.push(tc.id + ': got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(tc.expected));
    }
  }
  return { passed, failures };
}
const s = runSuite(input.starter);
const r = runSuite(input.solution);
process.stdout.write(JSON.stringify({
  total: input.cases.length,
  starter_passed: s.passed,
  solution_passed: r.passed,
  solution_failures: r.failures
}));
`

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, nodeBin, "-e", runnerScript)
	cmd.Stdin = bytes.NewReader(payload)
	var outBuf, errBuf bytes.Buffer
	cmd.Stdout = &outBuf
	cmd.Stderr = &errBuf
	if err := cmd.Run(); err != nil {
		return nil, fmt.Errorf("case runner failed: %v (%s)", err, strings.TrimSpace(errBuf.String()))
	}
	var res caseRunResult
	if err := json.Unmarshal(outBuf.Bytes(), &res); err != nil {
		return nil, fmt.Errorf("parse case runner output: %w", err)
	}
	return &res, nil
}

func summarizeGates(findings []CheckFinding, workerChecked bool) []GateSummary {
	defs := []struct {
		id    string
		title string
	}{
		{"front-door", "1. Course Front Door & Unified TOC"},
		{"opening-budget", "2. Zero-Parable Opening (<=120w) & Prose Stretch (<=180w)"},
		{"anti-slop-csp-audio", "3. Zero Toy Arithmetic, Raw Backticks, unsafe-eval & Spoken Formulas"},
		{"answerability-and-cases", "4. Guide-Question Answerability & Deterministic Worker Cases"},
	}
	counts := map[string]int{}
	for _, f := range findings {
		counts[f.Gate]++
	}
	out := make([]GateSummary, 0, len(defs))
	for _, d := range defs {
		n := counts[d.id]
		detail := "All checks passed"
		if d.id == "answerability-and-cases" && n == 0 && workerChecked {
			detail = "Starter fails >=1 case (productive failure) & solution passes 100%"
		}
		if n > 0 {
			detail = fmt.Sprintf("%d violation(s) found", n)
		}
		out = append(out, GateSummary{
			Gate:   d.id,
			Title:  d.title,
			Passed: n == 0,
			Detail: detail,
		})
	}
	return out
}

func FormatCheckHuman(rep *CheckReport) string {
	var b strings.Builder
	status := "PASS"
	if !rep.Passed {
		status = "FAIL"
	}
	fmt.Fprintf(&b, "=== FTL AUTHOR CHECK [%s] — %s ===\n", status, rep.Slug)
	fmt.Fprintf(&b, "Directory: %s · Static gate: %dms", rep.Dir, rep.StaticMs)
	if rep.WorkerChecked {
		fmt.Fprintf(&b, " · Worker cases: %dms", rep.WorkerMs)
	}
	b.WriteString("\n\n")
	for _, g := range rep.Gates {
		mark := "[PASS]"
		if !g.Passed {
			mark = "[FAIL]"
		}
		fmt.Fprintf(&b, "  %s %s — %s\n", mark, g.Title, g.Detail)
	}
	if len(rep.Findings) > 0 {
		b.WriteString("\nViolations:\n")
		for _, f := range rep.Findings {
			fmt.Fprintf(&b, "  - [%s] (%s) %s\n    Fix: %s\n", f.RuleID, f.Location, f.Message, f.Fix)
		}
	}
	return b.String()
}
