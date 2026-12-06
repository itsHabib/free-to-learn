package progress_test

import (
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"testing"

	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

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
