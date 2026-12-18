package progress_test

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"testing"

	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

func TestPracticePreservesExistingRecordsAndOtherHomes(t *testing.T) {
	home := t.TempDir()
	t.Setenv("FTL_HOME", home)
	path := filepath.Join(home, progress.Filename)
	const existing = `{
		"schema_version":1, "source":{"revision":9007199254740993},
		"courses":{
			"agent-team":{
				"notebook":"kept",
				"practice":[{"id":"q1","prompt":"Earlier wording","options":["A","B","C"],"answer":"B",
					"correct_answer":"C","feedback":"Try again","assisted":true,"at":"2025-02-03T08:00:00Z","notes":["first go"]}],
				"part_a":{"attempts":2,"best_score":11,"passed":true}
			},
			"interface-studio":{"learn":{"completed_modules":[1,3],"last_module":3}}
		}
	}`
	if err := os.WriteFile(path, []byte(existing), 0600); err != nil {
		t.Fatal(err)
	}
	attempt := progress.PracticeAttempt{ID: "q1", Prompt: "Revised wording", Answer: "A"}
	practicePath, err := progress.RecordPractice("agent-team", attempt)
	if err != nil || practicePath != filepath.Join(home, progress.PracticeFilename) {
		t.Fatalf("practice path %q: %v", practicePath, err)
	}
	if _, _, err := progress.RecordLearnCompleted("", "interface-studio", 2, 5); err != nil {
		t.Fatal(err)
	}
	if _, _, err := progress.ResetLearn("", "agent-team"); err != nil {
		t.Fatal(err)
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	var saved struct {
		Source  struct{ Revision int64 }
		Courses map[string]struct {
			Notebook string
			Practice json.RawMessage
			Learn    progress.LearnProgress
			PartA    progress.PartAProgress `json:"part_a"`
		}
	}
	if err := json.Unmarshal(raw, &saved); err != nil {
		t.Fatal(err)
	}
	practiceRaw, err := os.ReadFile(practicePath)
	if err != nil {
		t.Fatal(err)
	}
	var history map[string][]struct {
		Prompt         string
		Options, Notes []string
		Assisted       bool
	}
	if err := json.Unmarshal(practiceRaw, &history); err != nil {
		t.Fatal(err)
	}
	answers := history["agent-team"]
	if len(answers) != 2 || answers[0].Prompt != "Earlier wording" || !answers[0].Assisted ||
		!slices.Equal(answers[0].Options, []string{"A", "B", "C"}) || !slices.Equal(answers[0].Notes, []string{"first go"}) ||
		answers[1].Prompt != attempt.Prompt || answers[1].Assisted {
		t.Fatalf("lost earlier attempts: %s", practiceRaw)
	}
	c := saved.Courses["agent-team"]
	if saved.Source.Revision != 9007199254740993 || c.Notebook != "kept" || c.Practice != nil ||
		c.PartA.Attempts != 2 || c.PartA.BestScore != 11 || !c.PartA.Passed || len(saved.Courses["interface-studio"].Learn.CompletedModules) != 3 {
		t.Fatalf("lost earlier progress: %s", raw)
	}
	t.Setenv("FTL_HOME", t.TempDir())
	if _, err := progress.RecordPractice("agent-team", attempt); err != nil {
		t.Fatal(err)
	}
	other, _, err := progress.Load("")
	if err != nil || len(other.Courses) != 1 || len(other.Courses["agent-team"].Practice) != 1 {
		t.Fatalf("mixed records across homes: %+v %v", other, err)
	}
	for name, want := range map[string][]byte{path: raw, practicePath: practiceRaw} {
		if got, err := os.ReadFile(name); err != nil || string(got) != string(want) {
			t.Fatalf("other home changed %s: %v", name, err)
		}
	}
}

func TestSingleCourseResetPreservesOtherRecords(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "Practice progress")
	for _, slug := range []string{"interface-studio", "tiny-gpu"} {
		if _, _, err := progress.RecordLearnCompleted(dir, slug, 2, 5); err != nil {
			t.Fatal(err)
		}
	}
	path, err := progress.ResetCourseOrAll(dir, "interface-studio")
	if err != nil {
		t.Fatal(err)
	}
	store, _, err := progress.Load(dir)
	if err != nil || len(store.Courses) != 1 || store.Courses["tiny-gpu"] == nil || store.Courses["tiny-gpu"].Learn.LastModule != 2 {
		t.Fatalf("unrelated progress lost: %#v %v", store, err)
	}
	for _, input := range []string{"{truncated", "", "null", `{"notes":"keep me"}`, "\ufeff{\"courses\":{}}"} {
		if err := os.WriteFile(path, []byte(input), 0o600); err != nil {
			t.Fatal(err)
		}
		if _, err := progress.ResetCourseOrAll(dir, "interface-studio"); err == nil || !strings.Contains(err.Error(), "FTL_HOME") {
			t.Errorf("expected recovery guidance for %q, got %v", input, err)
		}
		if got, err := os.ReadFile(path); err != nil || string(got) != input {
			t.Errorf("reset changed damaged record %q: %q %v", input, got, err)
		}
	}
}

func TestProgressHermeticFTLHomeAndCertificationLifecycle(t *testing.T) {
	ftlHome := filepath.Join(t.TempDir(), "custom-ftl-home")
	t.Setenv("FTL_HOME", ftlHome)

	slug := "post-quantum-cryptography"
	for m := 1; m <= 5; m++ {
		cp, p, err := progress.RecordLearnCompleted("", slug, m, 5)
		if err != nil {
			t.Fatalf("RecordLearnCompleted(%d): %v", m, err)
		}
		if p != filepath.Join(ftlHome, "progress.json") {
			t.Fatalf("expected progress path in FTL_HOME, got %s", p)
		}
		if m < 5 && cp.Learn.Completed {
			t.Fatalf("expected learn incomplete at module %d", m)
		}
		if m == 5 && !cp.Learn.Completed {
			t.Fatalf("expected learn completed at module 5")
		}
	}

	cp, _, err := progress.RecordPartASubmission("", slug, 8, 12, false)
	if err != nil {
		t.Fatal(err)
	}
	if cp.PartA.Passed || cp.PartA.BestScore != 8 {
		t.Fatalf("unexpected Part A state after failed attempt: %+v", cp.PartA)
	}

	cp, _, err = progress.RecordPartASubmission("", slug, 11, 12, true)
	if err != nil {
		t.Fatal(err)
	}
	if !cp.PartA.Passed || cp.PartA.BestScore != 11 {
		t.Fatalf("expected Part A passed with best=11: %+v", cp.PartA)
	}

	cp, _, err = progress.RecordPartASubmission("", slug, 9, 12, false)
	if err != nil {
		t.Fatal(err)
	}
	if !cp.PartA.Passed || cp.PartA.BestScore != 11 || cp.PartA.LastScore != 9 {
		t.Fatalf("expected sticky pass and best=11 after practice retry: %+v", cp.PartA)
	}

	for _, cid := range []string{"case-1", "case-2", "case-3"} {
		cp, _, err = progress.RecordPartBCaseVerified("", slug, cid, 3)
		if err != nil {
			t.Fatal(err)
		}
	}
	if !cp.PartB.Completed || cp.Certified {
		t.Fatalf("expected Part B complete and Certified=false before Part C: %+v", cp)
	}

	cp, _, err = progress.RecordPartCCompleted("", slug, []string{"c1", "c2", "c3"}, 3)
	if err != nil {
		t.Fatal(err)
	}
	if !cp.PartC.Completed || !cp.Certified {
		t.Fatalf("expected Certified=true once Learn + Part A + Part B + Part C complete: %+v", cp)
	}

	if _, err := os.Stat(filepath.Join(ftlHome, "progress.json")); err != nil {
		t.Fatalf("expected progress.json on disk: %v", err)
	}
}

func TestProgressConcurrent50WritersZeroLostUpdatesAndDamagedJSONSafety(t *testing.T) {
	stateDir := filepath.Join(t.TempDir(), "concurrent-ftl-home")

	var wg sync.WaitGroup
	errs := make(chan error, 50)
	for c := 1; c <= 10; c++ {
		slug := fmt.Sprintf("course-%02d", c)
		for m := 1; m <= 5; m++ {
			wg.Add(1)
			go func(s string, mod int) {
				defer wg.Done()
				if _, _, err := progress.RecordLearnCompleted(stateDir, s, mod, 5); err != nil {
					errs <- err
				}
			}(slug, m)
		}
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		t.Fatalf("concurrent RecordLearnCompleted failed: %v", err)
	}

	store, _, err := progress.Load(stateDir)
	if err != nil {
		t.Fatalf("Load after 50 concurrent writes: %v", err)
	}
	totalPersisted := 0
	for c := 1; c <= 10; c++ {
		slug := fmt.Sprintf("course-%02d", c)
		cp := store.EnsureCourse(slug)
		totalPersisted += len(cp.Learn.CompletedModules)
		if len(cp.Learn.CompletedModules) != 5 || !cp.Learn.Completed {
			t.Fatalf("%s lost concurrent module updates: got %v", slug, cp.Learn.CompletedModules)
		}
	}
	if totalPersisted != 50 {
		t.Fatalf("expected 50/50 concurrent updates persisted, got %d", totalPersisted)
	}

	// Damaged progress.json must return a non-nil Store AND an explicit parse error (never panic, never silently overwrite)
	brokenDir := filepath.Join(t.TempDir(), "broken")
	_ = os.MkdirAll(brokenDir, 0o700)
	_ = os.WriteFile(filepath.Join(brokenDir, "progress.json"), []byte("{truncated-json"), 0o600)
	st, _, bErr := progress.Load(brokenDir)
	if bErr == nil {
		t.Fatalf("expected parse error on damaged progress.json")
	}
	if st == nil {
		t.Fatalf("expected Load to return non-nil fallback Store even on error")
	}
	if _, _, wErr := progress.RecordLearnCompleted(brokenDir, "tiny-gpu", 1, 5); wErr == nil {
		t.Fatalf("expected updateLocked to refuse clobbering damaged progress.json")
	}
}

func TestPracticeImportOnceAcrossLegacyWritesAndReset(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	path := filepath.Join(dir, progress.Filename)
	writeMastery := func(raw string) {
		t.Helper()
		if err := os.WriteFile(path, []byte(raw), 0600); err != nil {
			t.Fatal(err)
		}
	}
	load := func() *progress.Store {
		t.Helper()
		store, _, err := progress.Load(dir)
		if err != nil {
			t.Fatal(err)
		}
		return store
	}
	// Identical retries are distinct. Merely reading a preview-era home should
	// protect both of them from a subsequent legacy writer.
	writeMastery(`{"courses":{"agent-team":{"practice":[{"id":"first"},{"id":"first"}]},"interface-studio":{"practice":[{"id":"other"}]}}}`)
	for range 2 {
		if got := len(load().Courses["agent-team"].Practice); got != 2 {
			t.Fatalf("imported %d answers, want 2", got)
		}
	}
	// A pre-practice binary rewrites only the fields it understands.
	const legacy = `{"courses":{"interface-studio":{"learn":{"completed_modules":[1]}}}}`
	writeMastery(legacy)
	if _, err := progress.RecordPractice("agent-team", progress.PracticeAttempt{ID: "retry", Assisted: true}); err != nil {
		t.Fatal(err)
	}
	if b, err := os.ReadFile(path); err != nil || string(b) != legacy {
		t.Fatalf("practice changed mastery: %q %v", b, err)
	}
	h := load().Courses["agent-team"].Practice
	if len(h) != 3 || h[0].ID != "first" || h[1].ID != "first" || h[2].ID != "retry" || !h[2].Assisted {
		t.Fatalf("legacy save changed history: %+v", h)
	}
	if _, err := progress.ResetCourseOrAll(dir, "agent-team"); err != nil {
		t.Fatal(err)
	}
	remaining := load().Courses
	tracker := remaining["interface-studio"]
	if len(remaining) != 1 || tracker == nil || len(tracker.Practice) != 1 || tracker.Practice[0].ID != "other" || !slices.Equal(tracker.Learn.CompletedModules, []int{1}) {
		t.Fatalf("single-course reset changed another course: %+v", remaining)
	}
	if _, err := progress.ResetCourseOrAll(dir, ""); err != nil {
		t.Fatal(err)
	}
	if got := len(load().Courses); got != 0 {
		t.Fatalf("full reset left %d courses", got)
	}
}

func TestPracticeRefusesDamagedHistoryAndSymlinks(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	_, path, err := progress.RecordLearnCompleted(dir, "interface-studio", 1, 5)
	if err != nil {
		t.Fatal(err)
	}
	before, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	history := filepath.Join(dir, progress.PracticeFilename)
	for _, raw := range []string{"", "{broken", "null", "[]", `{"agent-team":null}`, `{"agent-team":[null]}`, `{"agent-team":"lost"}`} {
		if err := os.WriteFile(history, []byte(raw), 0600); err != nil {
			t.Fatal(err)
		}
		if _, err := progress.RecordPractice("agent-team", progress.PracticeAttempt{}); err == nil || !strings.Contains(err.Error(), "FTL_HOME") {
			t.Fatalf("expected recovery advice for %q: %v", raw, err)
		}
		if _, err := progress.ResetCourseOrAll(dir, "interface-studio"); err == nil {
			t.Fatalf("single reset ignored damaged practice file %q", raw)
		}
		if got, err := os.ReadFile(history); err != nil || string(got) != raw {
			t.Fatalf("changed damaged history: %q %v", got, err)
		}
	}
	if got, err := os.ReadFile(path); err != nil || string(got) != string(before) {
		t.Fatalf("changed mastery: %q %v", got, err)
	}
	if _, err := progress.ResetCourseOrAll(dir, ""); err != nil {
		t.Fatal(err)
	}
	if store, _, err := progress.Load(dir); err != nil || len(store.Courses) != 0 {
		t.Fatalf("full reset failed: %+v %v", store, err)
	}
	if err := os.Remove(history); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(path, history); err != nil {
		t.Skipf("cannot create symlink: %v", err)
	}
	if _, err := progress.RecordPractice("agent-team", progress.PracticeAttempt{}); err == nil || !strings.Contains(err.Error(), "symlink") {
		t.Fatalf("expected symlink refusal: %v", err)
	}
	if _, err := progress.ResetCourseOrAll(dir, ""); err == nil {
		t.Fatal("full reset accepted a symlink")
	}
}

func TestPracticeConcurrentWithMastery(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	var wg sync.WaitGroup
	for i := 1; i <= 16; i++ {
		wg.Go(func() {
			if _, err := progress.RecordPractice("agent-team", progress.PracticeAttempt{ID: fmt.Sprint(i)}); err != nil {
				t.Error(err)
			}
		})
		wg.Go(func() {
			if _, _, err := progress.RecordLearnCompleted(dir, "agent-team", i, 16); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	store, _, err := progress.Load(dir)
	if err != nil {
		t.Fatal(err)
	}
	cp := store.EnsureCourse("agent-team")
	ids := map[string]bool{}
	for _, attempt := range cp.Practice {
		ids[attempt.ID] = true
	}
	if len(ids) != 16 || len(cp.Practice) != 16 || !cp.Learn.Completed || cp.Certified {
		t.Fatalf("concurrent updates changed history or mastery: %+v", cp)
	}
}

func TestPracticePreviewAppendsAfterImport(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	path := filepath.Join(dir, progress.Filename)
	history := filepath.Join(dir, progress.PracticeFilename)
	first := `{"id":"one","extra":9007199254740995}`
	write := func(attempts ...string) {
		t.Helper()
		if err := os.WriteFile(path, []byte(`{"courses":{"agent-team":{"practice":[`+strings.Join(attempts, ",")+`]}}}`), 0600); err != nil {
			t.Fatal(err)
		}
	}
	count := func(n int) {
		t.Helper()
		s, _, err := progress.Load(dir)
		if err != nil {
			t.Fatal(err)
		}
		if got := len(s.Courses["agent-team"].Practice); got != n {
			t.Fatalf("got %d answers, expected %d", got, n)
		}
	}
	write(first)
	count(1)
	write(first, first)
	count(2)
	if _, err := progress.RecordPractice("agent-team", progress.PracticeAttempt{ID: "three"}); err != nil {
		t.Fatal(err)
	}
	count(3)

	// Both players have since answered a different third question.
	write(first, first, `{"id":"different"}`)
	read := func(file string) string {
		t.Helper()
		b, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		return string(b)
	}
	beforeA, beforeB := read(path), read(history)
	if _, err := progress.RecordPractice("other", progress.PracticeAttempt{ID: "four"}); err == nil || !strings.Contains(err.Error(), "different practice histories") {
		t.Fatalf("expected a conflict, got %v", err)
	}
	if read(path) != beforeA || read(history) != beforeB {
		t.Fatal("conflict overwrote a learner record")
	}
}
