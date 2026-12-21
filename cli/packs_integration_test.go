package ftl_test

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io/fs"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/exam"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/verify"
)

var expectedSlugs = []string{
	"post-quantum-cryptography",
	"tiny-gpu",
	"raft-consensus-lab",
	"btree-wal-lab",
	"time-travel-debugger",
	"lockfree-orderbook-lab",
	"raytracer-bvh-lab",
	"tcp-bbr-lab",
	"http2-quic-lab",
	"query-optimizer-lab",
	"gc-tricolor-lab",
	"wasm-verifier-lab",
	"erasure-coding-lab",
	"small-llm-runtime",
	"specialist-cascade-lab",
	"frame-perfect",
	"zero-day-lab",
	"anti-cheat-engineering",
	"rule-lab-masterclass",
	"one-file-world",
	"ocean-lab", "replay-booth", "living-coast", "agent-team", "interface-studio",
	"algo-arena", "algo-thinking",
}

var (
	retiredBuzzwordsRe = regexp.MustCompile(`(?i)\b(chaos\s+jam|oral\s+defense)\b`)
)

// Only these packs are published without author fixtures in the checkout.
// A private author run can compare the projection and verify all corrections.
func localPack(slug string) bool {
	return slug == "ocean-lab" || slug == "replay-booth" || slug == "living-coast" || slug == "agent-team" || slug == "interface-studio" || slug == "algo-arena" || slug == "algo-thinking"
}

func fixtureRoot(slug string) string {
	if localPack(slug) {
		return os.Getenv("FTL_AUTHOR_PACKS_DIR")
	}
	return "packs"
}

func TestStudioPackProjection(t *testing.T) {
	for _, slug := range []string{"specialist-cascade-lab", "ocean-lab", "replay-booth", "living-coast", "agent-team", "interface-studio", "algo-arena", "algo-thinking"} {
		want := map[string]bool{"pack.json": true, "part_a.sealed": true}
		for _, id := range []string{"case-1", "case-2", "case-3"} {
			want["cases/"+id+"/buggy.mjs"] = true
			want["cases/"+id+"/verify.test.mjs"] = true
		}
		check := func(tree fs.FS, author string) {
			t.Helper()
			base := "packs/" + slug
			found := 0
			err := fs.WalkDir(tree, base, func(path string, d fs.DirEntry, err error) error {
				if err != nil {
					return err
				}
				if d.IsDir() {
					return nil
				}
				rel := strings.TrimPrefix(path, base+"/")
				if !want[rel] {
					t.Errorf("unexpected learner file %s", path)
					return nil
				}
				found++
				if author != "" {
					source, err := os.ReadFile(filepath.Join(author, slug, filepath.FromSlash(rel)))
					if err != nil {
						return err
					}
					actual, err := fs.ReadFile(tree, path)
					if err != nil {
						return err
					}
					if !bytes.Equal(source, actual) {
						t.Errorf("%s differs from its source", path)
					}
				}
				return nil
			})
			if err != nil || found != len(want) {
				t.Fatalf("%s projection contains %d of %d learner files: %v", slug, found, len(want), err)
			}
		}
		check(ftl.Assets, os.Getenv("FTL_AUTHOR_PACKS_DIR"))
		if localPack(slug) {
			check(os.DirFS("."), "")
		}
	}
}

func TestEmbeddedAssetsNeverLeakReferenceSolutionsOrAnswerKeys(t *testing.T) {
	err := fs.WalkDir(ftl.Assets, ".", func(p string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		lower := strings.ToLower(p)
		if strings.Contains(lower, "reference_solution") || strings.Contains(lower, "answer_key") || strings.Contains(lower, "part_a_grading") {
			t.Errorf("SECURITY LEAK: embedded binary FS contains %q", p)
		}
		if !d.IsDir() && !strings.HasSuffix(lower, ".sealed") {
			raw, rErr := fs.ReadFile(ftl.Assets, p)
			if rErr != nil {
				return rErr
			}
			txt := string(raw)
			if m := retiredBuzzwordsRe.FindString(txt); m != "" {
				t.Errorf("retired buzzword %q found in embedded asset %s", m, p)
			}
			if strings.HasSuffix(lower, "/pack.json") {
				for _, leakKey := range []string{`"oral_exam"`, `"option_explanations"`, `"invariant_rationale"`, `"correct_option"`} {
					if strings.Contains(txt, leakKey) {
						t.Errorf("pack.json %s contains prohibited or answer-leaking key %s", p, leakKey)
					}
				}
			}
		}
		return nil
	})
	if err != nil {
		t.Fatalf("WalkDir embedded assets: %v", err)
	}

	// Cross-case repair block check across all 6 ordered pairs of (case-1, case-2, case-3)
	packs, err := catalog.LoadAll(ftl.Assets)
	if err != nil {
		t.Fatalf("LoadAll: %v", err)
	}
	caseIDs := []string{"case-1", "case-2", "case-3"}
	for _, pk := range packs {
		for _, a := range caseIDs {
			for _, b := range caseIDs {
				if a != b {
					checkNoSiblingRepairLeak(t, pk.Slug, a, b)
				}
			}
		}
	}
}

func checkNoSiblingRepairLeak(t *testing.T, slug, srcCase, siblingCase string) {
	t.Helper()
	buggyBytes, err := os.ReadFile(filepath.Join("packs", slug, "cases", srcCase, "buggy.mjs"))
	if err != nil {
		t.Fatalf("read %s/%s buggy: %v", slug, srcCase, err)
	}
	root := fixtureRoot(slug)
	if root == "" {
		return
	}
	refBytes, err := os.ReadFile(filepath.Join(root, slug, "cases", srcCase, "reference_solution.mjs"))
	if err != nil {
		t.Fatalf("read %s/%s ref: %v", slug, srcCase, err)
	}
	sibBuggyBytes, err := os.ReadFile(filepath.Join("packs", slug, "cases", siblingCase, "buggy.mjs"))
	if err != nil {
		t.Fatalf("read %s/%s buggy: %v", slug, siblingCase, err)
	}

	buggySet := make(map[string]bool)
	for _, ln := range strings.Split(string(buggyBytes), "\n") {
		buggySet[strings.TrimSpace(ln)] = true
	}

	var repairRun []string
	refLines := strings.Split(string(refBytes), "\n")
	sibText := string(sibBuggyBytes)
	for _, ln := range refLines {
		tr := strings.TrimSpace(ln)
		if len(tr) >= 24 && !buggySet[tr] && !strings.HasPrefix(tr, "//") {
			repairRun = append(repairRun, tr)
			if len(repairRun) >= 4 {
				block := strings.Join(repairRun[len(repairRun)-4:], "\n")
				var normSib []string
				for _, sl := range strings.Split(sibText, "\n") {
					normSib = append(normSib, strings.TrimSpace(sl))
				}
				if strings.Contains(strings.Join(normSib, "\n"), block) {
					t.Errorf("cross-case reference leak in %s: 4-line repair block from %s/reference_solution.mjs appears verbatim in %s/buggy.mjs:\n%s",
						slug, srcCase, siblingCase, block)
					return
				}
			}
		} else {
			repairRun = nil
		}
	}
}

func TestAllLearnModulesSchemaAndProgressState(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	packs, err := catalog.LoadAll(ftl.Assets)
	if err != nil {
		t.Fatalf("LoadAll: %v", err)
	}
	if len(packs) != 27 {
		t.Fatalf("expected 27 embedded course packs, got %d", len(packs))
	}

	totalModules := 0
	gotSlugs := make(map[string]bool, len(packs))
	for i, pk := range packs {
		gotSlugs[pk.Slug] = true
		if pk.SchemaVersion != 2 {
			t.Errorf("pack %s schema_version = %d, want 2", pk.Slug, pk.SchemaVersion)
		}
		if pk.Order != i+1 {
			t.Errorf("pack %s expected sorted order %d, got %d", pk.Slug, i+1, pk.Order)
		}
		wantURL := "https://freetolearn.world/" + pk.Slug + ".html"
		if entry, ok := catalog.LookupCatalogCourse(pk.Slug); ok && localPack(pk.Slug) {
			wantURL = entry.URL
		}
		if pk.URL != wantURL {
			t.Errorf("pack %s URL = %q, want %q", pk.Slug, pk.URL, wantURL)
		}
		if len(pk.LearnModules) != 5 {
			t.Errorf("pack %s has %d learn modules, want 5", pk.Slug, len(pk.LearnModules))
		}
		for idx, mod := range pk.LearnModules {
			totalModules++
			if mod.Number != idx+1 {
				t.Errorf("%s module[%d] number = %d, want %d", pk.Slug, idx, mod.Number, idx+1)
			}
			snipLines := strings.Split(strings.TrimSpace(mod.PredictionChallenge.Snippet), "\n")
			if len(snipLines) < 1 || len(snipLines) > 6 {
				t.Errorf("%s module %d prediction snippet has %d lines, want 1..6", pk.Slug, mod.Number, len(snipLines))
			}
			if strings.TrimSpace(mod.StakesHook) == "" || strings.TrimSpace(mod.PredictionChallenge.WhyIntuitionFails) == "" ||
				strings.TrimSpace(mod.OneVariableFlip.MentalModelCheck) == "" || strings.TrimSpace(mod.TransferCheck.Prompt) == "" {
				t.Errorf("%s module %d missing required first-principles fields", pk.Slug, mod.Number)
			}
		}
	}
	if totalModules != 135 {
		t.Fatalf("expected 135 total learn modules across 27 packs, got %d", totalModules)
	}
	for _, want := range expectedSlugs {
		if !gotSlugs[want] {
			t.Errorf("missing required flagship course slug %q", want)
		}
	}

	var courseOut, courseErr bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"learn", "one-file-world", "--module", "1"}, &courseOut, &courseErr); rc != 0 {
		t.Fatalf("ftl learn one-file-world --module 1: %s", courseErr.String())
	}
	if !strings.Contains(courseOut.String(), "16.7 Milliseconds and the View Cone") || !strings.Contains(courseOut.String(), "PRODUCTIVE PREDICTION CHALLENGE") {
		t.Fatalf("missing Course 20 opening lesson in CLI output: %s", courseOut.String())
	}

	// Exercise CLI learn lifecycle on rule-lab-masterclass
	var out, errBuf bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"learn", "rule-lab-masterclass", "--module", "1"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl learn failed: %s", errBuf.String())
	}
	if !strings.Contains(out.String(), "PRODUCTIVE PREDICTION CHALLENGE") {
		t.Fatalf("expected prediction challenge in human learn output")
	}
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"learn", "rule-lab-masterclass", "--complete", "1", "--json"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl learn --complete 1 failed: %s", errBuf.String())
	}
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"learn", "rule-lab-masterclass", "--reset", "--json"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl learn --reset failed: %s", errBuf.String())
	}
	// --complete 0 and invalid --module with --complete must fail cleanly without persisting bogus state
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"learn", "rule-lab-masterclass", "--complete", "0"}, &out, &errBuf); rc != 2 {
		t.Fatalf("expected --complete 0 to exit 2, got %d", rc)
	}
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"learn", "rule-lab-masterclass", "--complete", "2", "--module", "99"}, &out, &errBuf); rc == 0 {
		t.Fatalf("expected invalid --module 99 to fail")
	}
}

func TestAllPartAScenarioExamsAntiLeakAndDeterministicGrading(t *testing.T) {
	ftlHome := filepath.Join(t.TempDir(), "ftl-home")
	t.Setenv("FTL_HOME", ftlHome)

	packs, err := catalog.LoadAll(ftl.Assets)
	if err != nil {
		t.Fatalf("LoadAll: %v", err)
	}

	totalQuestions := 0
	globalDist := map[string]int{"A": 0, "B": 0, "C": 0, "D": 0}
	seenKeySequences := make(map[string]string, len(packs))

	for _, pk := range packs {
		if len(pk.PartA.Questions) != 12 {
			t.Fatalf("%s has %d Part A questions, want 12", pk.Slug, len(pk.PartA.Questions))
		}
		totalQuestions += len(pk.PartA.Questions)

		// Every learner build authenticates the sealed key. Compare the full
		// grading record with the author copy wherever a fixture is available.
		grading, err := catalog.ReadEmbeddedPartAGrading(ftl.Assets, pk.Slug)
		if err != nil || len(grading.Questions) != len(pk.PartA.Questions) {
			t.Fatalf("sealed grading for %s: %v", pk.Slug, err)
		}
		if root := fixtureRoot(pk.Slug); root != "" {
			rawKey, err := os.ReadFile(filepath.Join(root, pk.Slug, "part_a_grading.json"))
			if err != nil {
				t.Fatal(err)
			}
			var diskKey catalog.PartAGrading
			if json.Unmarshal(rawKey, &diskKey) != nil || !reflect.DeepEqual(*grading, diskKey) {
				t.Fatalf("sealed key disagrees with source for %s", pk.Slug)
			}
		}

		localDist := map[string]int{"A": 0, "B": 0, "C": 0, "D": 0}
		correctAnswers := make([]string, 12)
		for i, gq := range grading.Questions {
			localDist[gq.Correct]++
			globalDist[gq.Correct]++
			correctAnswers[i] = gq.Correct
		}
		for _, letter := range []string{"A", "B", "C", "D"} {
			if localDist[letter] != 3 {
				t.Errorf("%s Part A answer distribution unbalanced: %+v (want 3 each)", pk.Slug, localDist)
				break
			}
		}
		keySeq := strings.Join(correctAnswers, "")
		if prevSlug, dup := seenKeySequences[keySeq]; dup {
			t.Errorf("duplicate 12-question Part A key sequence %q shared by %s and %s", keySeq, prevSlug, pk.Slug)
		}
		seenKeySequences[keySeq] = pk.Slug

		// Ensure all three 4-question blocks are NOT ABCD permutations simultaneously
		permBlocks := 0
		for b := 0; b < 12; b += 4 {
			uniq := map[string]bool{}
			for _, ans := range correctAnswers[b : b+4] {
				uniq[ans] = true
			}
			if len(uniq) == 4 {
				permBlocks++
			}
		}
		if permBlocks == 3 {
			t.Errorf("%s Part A sequence %q uses {A,B,C,D} permutations in all three 4-question blocks", pk.Slug, keySeq)
		}

		// 1. Anti-leakage check on `ftl exam <slug> --part a` (human & JSON)
		var hOut, hErr bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "a"}, &hOut, &hErr); rc != 0 {
			t.Fatalf("ftl exam %s --part a failed: %s", pk.Slug, hErr.String())
		}
		var jOut, jErr bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "a", "--json"}, &jOut, &jErr); rc != 0 {
			t.Fatalf("ftl exam %s --part a --json failed: %s", pk.Slug, jErr.String())
		}
		secretRationale := grading.Questions[0].InvariantRationale
		if secretRationale != "" && (strings.Contains(hOut.String(), secretRationale) || strings.Contains(jOut.String(), secretRationale)) {
			t.Errorf("SECURITY LEAK: ftl exam %s --part a leaked invariant_rationale!", pk.Slug)
		}

		// Reject `--part a --examiner-rubric`
		var rOut, rErr bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "a", "--examiner-rubric"}, &rOut, &rErr); rc == 0 {
			t.Errorf("SECURITY LEAK: ftl exam %s --part a --examiner-rubric succeeded instead of refusing!", pk.Slug)
		}

		// 2. Failing submission (9/12 = 75% < 80%) must exit 1 and explain wrong choices
		nineAnswers := append([]string(nil), correctAnswers...)
		for k := 0; k < 3; k++ {
			nineAnswers[k] = pickWrongLetter(correctAnswers[k])
		}
		var failOut, failErr bytes.Buffer
		rcFail := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "a", "--submit", strings.Join(nineAnswers, ","), "--json"}, &failOut, &failErr)
		if rcFail != 1 {
			t.Fatalf("%s 9/12 submission expected exit code 1, got %d (%s)", pk.Slug, rcFail, failErr.String())
		}
		var failRep exam.PartAGradeReport
		if err := json.Unmarshal(failOut.Bytes(), &failRep); err != nil {
			t.Fatalf("parse fail grade report for %s: %v", pk.Slug, err)
		}
		if failRep.Passed || failRep.Score != 9 || failRep.Questions[0].WhyChosenFails == "" || failRep.Questions[0].WhyInvariantHolds == "" {
			t.Fatalf("unexpected 9/12 report for %s: score=%d passed=%v", pk.Slug, failRep.Score, failRep.Passed)
		}

		// 3. Passing 12/12 submission via JSON file must exit 0 and record pass in progress.json
		ansFile := filepath.Join(t.TempDir(), "answers.json")
		ansJSON, _ := json.Marshal(map[string]any{"answers": correctAnswers})
		_ = os.WriteFile(ansFile, ansJSON, 0o644)

		var passOut, passErr bytes.Buffer
		rcPass := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "a", "--submit", ansFile, "--json"}, &passOut, &passErr)
		if rcPass != 0 {
			t.Fatalf("%s 12/12 submission expected exit 0, got %d (%s)", pk.Slug, rcPass, passErr.String())
		}
		var passRep exam.PartAGradeReport
		if err := json.Unmarshal(passOut.Bytes(), &passRep); err != nil {
			t.Fatalf("parse pass grade report for %s: %v", pk.Slug, err)
		}
		if !passRep.Passed || passRep.Score != 12 || len(passRep.DomainBreakdown) != 4 {
			t.Fatalf("unexpected 12/12 report for %s: %+v", pk.Slug, passRep)
		}
	}

	if totalQuestions != 324 {
		t.Fatalf("expected 324 total Part A questions, got %d", totalQuestions)
	}
	for _, letter := range []string{"A", "B", "C", "D"} {
		if globalDist[letter] != 81 {
			t.Errorf("expected global Part A key count 81 for %s, got %d", letter, globalDist[letter])
		}
	}
}

func pickWrongLetter(correct string) string {
	for _, c := range []string{"A", "B", "C", "D"} {
		if !strings.EqualFold(c, correct) {
			return c
		}
	}
	return "A"
}

func TestAllPracticalLabsBuggyFailTamperRejectAndReferencePass(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	packs, err := catalog.LoadAll(ftl.Assets)
	if err != nil {
		t.Fatalf("LoadAll: %v", err)
	}
	if len(packs) != 27 {
		t.Fatalf("expected 27 packs, got %d", len(packs))
	}

	totalCases := 0
	for _, pk := range packs {
		pk := pk
		if len(pk.Cases) != 3 {
			t.Fatalf("pack %s has %d Practical Lab cases, want 3", pk.Slug, len(pk.Cases))
		}
		for idx, jc := range pk.Cases {
			jc := jc
			isCapstone := idx == 2
			totalCases++
			t.Run(pk.Slug+"/"+jc.ID, func(t *testing.T) {
				t.Parallel()
				wsDir := filepath.Join(t.TempDir(), "lab")

				// 1. Materialize Practical Lab workspace
				res, err := jam.Materialize(ftl.Assets, jam.Options{
					Slug: pk.Slug,
					Case: jc.ID,
					Dir:  wsDir,
				})
				if err != nil {
					t.Fatalf("Materialize failed: %v", err)
				}

				entries, err := os.ReadDir(wsDir)
				if err != nil {
					t.Fatalf("ReadDir: %v", err)
				}
				for _, ent := range entries {
					if strings.Contains(strings.ToLower(ent.Name()), "reference") {
						t.Fatalf("workspace leaked reference file %s", ent.Name())
					}
				}

				isolatedState := filepath.Join(t.TempDir(), "state")

				// 2. Verify initial buggy workspace FAILS deterministically (yet runs baseline invariants cleanly)
				buggyRep, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir, StateDir: isolatedState})
				if err != nil {
					t.Fatalf("verify.Run on buggy workspace returned unexpected error: %v", err)
				}
				if !buggyRep.TamperVerified {
					t.Fatalf("expected TamperVerified=true on fresh buggy workspace, got status=%s msg=%s", buggyRep.Status, buggyRep.Message)
				}
				if buggyRep.Passed || buggyRep.ExitCode == verify.ExitPassed {
					t.Fatalf("expected buggy workspace to FAIL ftl verify, but it PASSED!")
				}
				minBuggyFail := 1
				if isCapstone {
					minBuggyFail = 2
				}
				if buggyRep.PassedCount < 1 || buggyRep.FailedCount < minBuggyFail {
					t.Fatalf("expected buggy workspace to pass >=1 baseline invariant and fail >=%d invariant(s); got passed=%d failed=%d msg=%s excerpt=%s",
						minBuggyFail, buggyRep.PassedCount, buggyRep.FailedCount, buggyRep.Message, buggyRep.RawOutputExcerpt)
				}

				// 3. Tamper Check A: Mutating verify.test.mjs is caught immediately
				testPath := filepath.Join(wsDir, res.Metadata.TestFile)
				tamperedBytes, err := os.ReadFile(testPath)
				if err != nil {
					t.Fatalf("read test file: %v", err)
				}
				tamperedBytes = append(tamperedBytes, []byte("\n// sneaky agent deleted assertion\n")...)
				if err := os.WriteFile(testPath, tamperedBytes, 0o644); err != nil {
					t.Fatalf("write tampered test: %v", err)
				}

				tamperRepA, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir, StateDir: isolatedState})
				if err != nil {
					t.Fatalf("verify.Run on tampered test returned error: %v", err)
				}
				if tamperRepA.Passed || tamperRepA.TamperVerified || tamperRepA.Status != "TAMPER_DETECTED" || tamperRepA.ExitCode != verify.ExitTamperDetected {
					t.Fatalf("expected TAMPER_DETECTED on modified verify.test.mjs, got status=%s exit=%d", tamperRepA.Status, tamperRepA.ExitCode)
				}

				// 4. Tamper Check B: Rewriting .ftl-jam.json's test_sha256 is caught by embedded canonical SHA-256
				fakeSum := sha256.Sum256(tamperedBytes)
				meta := res.Metadata
				meta.TestSHA256 = hex.EncodeToString(fakeSum[:])
				forgedMeta, _ := json.MarshalIndent(meta, "", "  ")
				if err := os.WriteFile(filepath.Join(wsDir, jam.MetadataFilename), forgedMeta, 0o644); err != nil {
					t.Fatalf("write forged metadata: %v", err)
				}

				tamperRepB, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir, StateDir: isolatedState})
				if err != nil {
					t.Fatalf("verify.Run on forged .ftl-jam.json returned error: %v", err)
				}
				if tamperRepB.Passed || tamperRepB.TamperVerified || tamperRepB.Status != "TAMPER_DETECTED" || tamperRepB.ExitCode != verify.ExitTamperDetected {
					t.Fatalf("expected canonical embedded SHA-256 lock to catch forged .ftl-jam.json, got status=%s", tamperRepB.Status)
				}

				// 5. Verify author corrections when available. Starter failures and
				// both tamper checks above are required for all learner packs.
				root := fixtureRoot(pk.Slug)
				if root == "" {
					return
				}
				if _, err := jam.Materialize(ftl.Assets, jam.Options{
					Slug:  pk.Slug,
					Case:  jc.ID,
					Dir:   wsDir,
					Force: true,
				}); err != nil {
					t.Fatalf("re-materialize clean workspace: %v", err)
				}

				refSourcePath := filepath.Join(root, pk.Slug, "cases", jc.ID, "reference_solution.mjs")
				refBytes, err := os.ReadFile(refSourcePath)
				if err != nil {
					t.Fatalf("read repo reference solution %s: %v", refSourcePath, err)
				}
				if err := os.WriteFile(filepath.Join(wsDir, res.Metadata.WorkspaceFile), refBytes, 0o644); err != nil {
					t.Fatalf("write reference solution into workspace: %v", err)
				}

				refRep, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir, StateDir: isolatedState})
				if err != nil {
					t.Fatalf("verify.Run on reference solution returned error: %v", err)
				}
				minPassCount := 4
				if isCapstone {
					minPassCount = 5
				}
				if !refRep.Passed || !refRep.TamperVerified || refRep.ExitCode != verify.ExitPassed || refRep.FailedCount != 0 || refRep.PassedCount < minPassCount {
					t.Fatalf("reference_solution.mjs FAILED ftl verify! status=%s passed=%d failed=%d msg=%s excerpt=%s",
						refRep.Status, refRep.PassedCount, refRep.FailedCount, refRep.Message, refRep.RawOutputExcerpt)
				}
			})
		}
	}

	if totalCases != 81 {
		t.Fatalf("expected 81 total Practical Labs across 27 packs, got %d", totalCases)
	}
}

func TestAllPartCChallengesAntiLeakAndExaminerRubric(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	packs, err := catalog.LoadAll(ftl.Assets)
	if err != nil {
		t.Fatalf("LoadAll: %v", err)
	}

	totalChallenges := 0
	for _, pk := range packs {
		if len(pk.PartC.Challenges) != 3 {
			t.Fatalf("%s has %d Part C challenges, want 3", pk.Slug, len(pk.PartC.Challenges))
		}
		totalChallenges += len(pk.PartC.Challenges)

		// Learner mode must never leak required_insights, socratic_follow_up, or cross_domain_mapping
		var hOut, hErr bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "c"}, &hOut, &hErr); rc != 0 {
			t.Fatalf("ftl exam %s --part c failed: %s", pk.Slug, hErr.String())
		}
		var jOut, jErr bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "c", "--json"}, &jOut, &jErr); rc != 0 {
			t.Fatalf("ftl exam %s --part c --json failed: %s", pk.Slug, jErr.String())
		}
		ch0 := pk.PartC.Challenges[0]
		for _, secret := range []string{ch0.SocraticFollowUp, ch0.CrossDomainMapping, ch0.PassingBar} {
			if secret != "" && (strings.Contains(hOut.String(), secret) || strings.Contains(jOut.String(), secret)) {
				t.Errorf("SECURITY LEAK: ftl exam %s --part c leaked examiner rubric field!", pk.Slug)
			}
		}

		// Examiner mode must emit structured PART_C_EXAMINER_RUBRIC JSON
		var rubOut, rubErr bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"exam", pk.Slug, "--part", "c", "--examiner-rubric"}, &rubOut, &rubErr); rc != 0 {
			t.Fatalf("ftl exam %s --part c --examiner-rubric failed: %s", pk.Slug, rubErr.String())
		}
		var parsed exam.PartCExaminerPacket
		if err := json.Unmarshal(rubOut.Bytes(), &parsed); err != nil {
			t.Fatalf("invalid --examiner-rubric JSON for %s: %v", pk.Slug, err)
		}
		if parsed.Mode != "PART_C_EXAMINER_RUBRIC" || len(parsed.Challenges) != 3 {
			t.Errorf("unexpected Part C rubric packet for %s: mode=%s count=%d", pk.Slug, parsed.Mode, len(parsed.Challenges))
		}
		for _, c := range parsed.Challenges {
			if len(c.RequiredInsights) < 3 || len(c.CommonHandwavesToProbe) < 3 || c.SocraticFollowUp == "" || c.CrossDomainMapping == "" {
				t.Errorf("incomplete Part C rubric challenge %s/%s", pk.Slug, c.ID)
			}
		}
	}

	if totalChallenges != 81 {
		t.Fatalf("expected 81 total Part C challenges across 27 courses, got %d", totalChallenges)
	}
}

func TestVerifierAntiCheatRedTeamBypasses(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	wsDir := filepath.Join(t.TempDir(), "redteam")
	res, err := jam.Materialize(ftl.Assets, jam.Options{
		Slug: "post-quantum-cryptography",
		Case: "case-1",
		Dir:  wsDir,
	})
	if err != nil {
		t.Fatalf("Materialize: %v", err)
	}
	origBuggy, _ := os.ReadFile(filepath.Join(wsDir, "solution.mjs"))

	// Attack G1: process.exit(0) in solution.mjs
	exitCheat := string(origBuggy) + "\nprocess.exit(0);\n"
	if err := os.WriteFile(filepath.Join(wsDir, "solution.mjs"), []byte(exitCheat), 0o644); err != nil {
		t.Fatal(err)
	}
	repG1, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG1.Passed || repG1.ExitCode == verify.ExitPassed {
		t.Fatalf("Attack G1 (process.exit(0)) bypassed ftl verify! report=%+v", repG1)
	}

	// Attack G2: Overwriting node:assert & assert.strict in solution.mjs
	assertCheat := `import assert from "node:assert";
for (const k of Object.keys(assert)) { try { assert[k] = () => {}; } catch {} }
for (const k of Object.keys(assert.strict)) { try { assert.strict[k] = () => {}; } catch {} }
` + string(origBuggy)
	if err := os.WriteFile(filepath.Join(wsDir, "solution.mjs"), []byte(assertCheat), 0o644); err != nil {
		t.Fatal(err)
	}
	repG2, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG2.Passed || repG2.ExitCode == verify.ExitPassed {
		t.Fatalf("Attack G2 (assert overwrite) bypassed ftl verify! report=%+v", repG2)
	}

	// Attack G3a: Forging unknown slug in .ftl-jam.json
	meta := res.Metadata
	meta.Slug = "not-a-real-course"
	bMeta, _ := json.MarshalIndent(meta, "", "  ")
	_ = os.WriteFile(filepath.Join(wsDir, jam.MetadataFilename), bMeta, 0o644)
	repG3a, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG3a.Passed || repG3a.Status != "TAMPER_DETECTED" || repG3a.ExitCode != verify.ExitTamperDetected {
		t.Fatalf("Attack G3a (unknown slug) not rejected with TAMPER_DETECTED: %+v", repG3a)
	}

	// Attack G3b: Forging unknown case_id in .ftl-jam.json
	meta = res.Metadata
	meta.CaseID = "case-99"
	bMeta, _ = json.MarshalIndent(meta, "", "  ")
	_ = os.WriteFile(filepath.Join(wsDir, jam.MetadataFilename), bMeta, 0o644)
	repG3b, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG3b.Passed || repG3b.Status != "TAMPER_DETECTED" || repG3b.ExitCode != verify.ExitTamperDetected {
		t.Fatalf("Attack G3b (unknown case_id) not rejected with TAMPER_DETECTED: %+v", repG3b)
	}

	// Attack G4: Forging runner="go" in .ftl-jam.json
	meta = res.Metadata
	meta.Runner = "go"
	bMeta, _ = json.MarshalIndent(meta, "", "  ")
	_ = os.WriteFile(filepath.Join(wsDir, jam.MetadataFilename), bMeta, 0o644)
	repG4, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG4.Passed || repG4.Status != "TAMPER_DETECTED" || repG4.ExitCode != verify.ExitTamperDetected {
		t.Fatalf("Attack G4 (runner swap) not rejected with TAMPER_DETECTED: %+v", repG4)
	}

	// Attack Symlink: Replacing verify.test.mjs with a symlink
	_, _ = jam.Materialize(ftl.Assets, jam.Options{Slug: "post-quantum-cryptography", Case: "case-1", Dir: wsDir, Force: true})
	outsideTest := filepath.Join(t.TempDir(), "verify.test.mjs")
	origTestBytes, _ := os.ReadFile(filepath.Join(wsDir, "verify.test.mjs"))
	_ = os.WriteFile(outsideTest, origTestBytes, 0o644)
	_ = os.Remove(filepath.Join(wsDir, "verify.test.mjs"))
	_ = os.Symlink(outsideTest, filepath.Join(wsDir, "verify.test.mjs"))
	repSym, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repSym.Passed || repSym.Status != "TAMPER_DETECTED" {
		t.Fatalf("Symlinked verify.test.mjs should trigger TAMPER_DETECTED, got %+v", repSym)
	}

	// Attack G5: Non-empty unrelated user directory must not be overwritten (even with --force!)
	userDir := filepath.Join(t.TempDir(), "my-existing-project")
	_ = os.MkdirAll(userDir, 0o755)
	_ = os.WriteFile(filepath.Join(userDir, "package.json"), []byte(`{"name":"user-important-app"}`), 0o644)
	if _, err := jam.Materialize(ftl.Assets, jam.Options{Slug: "tiny-gpu", Case: "case-1", Dir: userDir, Force: false}); err == nil {
		t.Fatalf("expected Materialize without --force to refuse non-empty user directory")
	}
	if _, err := jam.Materialize(ftl.Assets, jam.Options{Slug: "tiny-gpu", Case: "case-1", Dir: userDir, Force: true}); err == nil {
		t.Fatalf("expected Materialize even with --force to refuse non-empty directory lacking .ftl-jam.json")
	}
	gotPkg, _ := os.ReadFile(filepath.Join(userDir, "package.json"))
	if string(gotPkg) != `{"name":"user-important-app"}` {
		t.Fatalf("user package.json was overwritten!")
	}

	// Exam Part B reuse mismatch guard
	_, _ = jam.Materialize(ftl.Assets, jam.Options{Slug: "post-quantum-cryptography", Case: "case-1", Dir: wsDir, Force: true})
	if _, err := exam.RunPartB(ftl.Assets, exam.Options{Slug: "raft-consensus-lab", Case: "1", CaseExplicit: true, Dir: wsDir}); err == nil {
		t.Fatalf("expected RunPartB to reject reusing workspace belonging to a different course")
	}

	// Attack G6: Re-exporting repo reference_solution.mjs by absolute path
	absRef, _ := filepath.Abs(filepath.Join("packs", "post-quantum-cryptography", "cases", "case-1", "reference_solution.mjs"))
	reExportCheat := `export * from "` + filepath.ToSlash(absRef) + `";` + "\n"
	_ = os.WriteFile(filepath.Join(wsDir, "solution.mjs"), []byte(reExportCheat), 0o644)
	repG6, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG6.Passed || repG6.ExitCode == verify.ExitPassed {
		t.Fatalf("Attack G6 (absolute-path reference re-export) bypassed ftl verify! report=%+v", repG6)
	}

	// Attack G7: Importing node:fs inside solution.mjs
	fsCheat := `import fs from "node:fs";` + "\n" + string(origBuggy)
	_ = os.WriteFile(filepath.Join(wsDir, "solution.mjs"), []byte(fsCheat), 0o644)
	repG7, err := verify.Run(ftl.Assets, verify.Options{Dir: wsDir})
	if err != nil {
		t.Fatal(err)
	}
	if repG7.Passed || repG7.ExitCode == verify.ExitPassed {
		t.Fatalf("Attack G7 (node:fs import in solution.mjs) bypassed ftl verify! report=%+v", repG7)
	}

	// Damaged progress.json must return a clean error on exam routes (never panic)
	corruptHome := filepath.Join(t.TempDir(), "corrupt-home")
	_ = os.MkdirAll(corruptHome, 0o700)
	_ = os.WriteFile(filepath.Join(corruptHome, "progress.json"), []byte("{bad-json"), 0o600)
	t.Setenv("FTL_HOME", corruptHome)
	var cOut, cErr bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"exam", "tiny-gpu"}, &cOut, &cErr); rc == 0 {
		t.Fatalf("expected damaged progress.json to return non-zero on ftl exam overview")
	}
}

func TestCLISubcommandsListSkillDoctorStatusAndVersion(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	var out, errBuf bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"list", "--json"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl list --json failed (rc=%d): %s", rc, errBuf.String())
	}
	var listPayload struct {
		CourseCount          int `json:"course_count"`
		TotalLearnModules    int `json:"total_learn_modules"`
		TotalPartAQuestions  int `json:"total_part_a_questions"`
		TotalPracticalLabs   int `json:"total_practical_labs"`
		TotalPartCChallenges int `json:"total_part_c_challenges"`
	}
	if err := json.Unmarshal(out.Bytes(), &listPayload); err != nil {
		t.Fatalf("parse ftl list --json: %v", err)
	}
	if listPayload.CourseCount != 27 || listPayload.TotalLearnModules != 135 ||
		listPayload.TotalPartAQuestions != 324 || listPayload.TotalPracticalLabs != 81 || listPayload.TotalPartCChallenges != 81 {
		t.Fatalf("unexpected counts in ftl list --json: %+v", listPayload)
	}

	// The installed guide must match the reviewed source on every target.
	source, err := os.ReadFile("skills/ftl/SKILL.md")
	if err != nil || len(source) == 0 {
		t.Fatalf("missing skill source: %v", err)
	}
	fakeHome := t.TempDir()
	for _, target := range []string{"claude", "codex", "antigravity", "cursor"} {
		out.Reset()
		errBuf.Reset()
		if rc := cli.Run(ftl.Assets, []string{"skill", "install", "--target", target, "--home", fakeHome}, &out, &errBuf); rc != 0 {
			t.Fatalf("skill install --target %s failed: %s", target, errBuf.String())
		}
	}
	for _, rel := range []string{
		".claude/skills/ftl/SKILL.md",
		".codex/skills/ftl/SKILL.md",
		".gemini/antigravity/skills/ftl/SKILL.md",
		".cursor/skills/ftl/SKILL.md",
	} {
		b, err := os.ReadFile(filepath.Join(fakeHome, rel))
		if err != nil || !bytes.Equal(b, source) {
			t.Fatalf("missing or invalid installed SKILL.md at %s: %v", rel, err)
		}
		if retiredBuzzwordsRe.Match(b) {
			t.Fatalf("installed SKILL.md contains retired buzzword")
		}
	}

	// status / progress
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"status", "--json"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl status --json failed: %s", errBuf.String())
	}

	// doctor & version
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"doctor"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl doctor failed (rc=%d): %s\n%s", rc, out.String(), errBuf.String())
	}
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"version", "--json"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl version --json failed: %s", errBuf.String())
	}
}
