package watch

import (
	"bytes"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/verify"
)

func TestWatchUsesExistingJamWorkspace(t *testing.T) {
	t.Chdir(t.TempDir())
	t.Setenv("FTL_HOME", t.TempDir())
	for _, slug := range []string{"ocean", "workshop"} {
		ws, err := jam.Materialize(ftl.Assets, jam.Options{Slug: slug, Case: "2"})
		if err != nil {
			t.Fatal(err)
		}
		for _, once := range []bool{false, true} {
			dir, cleanup, err := resolveOrCreateWorkspace(ftl.Assets, Options{Slug: slug, Case: "case-2", Once: once})
			if cleanup != nil {
				defer cleanup()
			}
			abs, _ := filepath.Abs(dir)
			if err != nil || abs != ws.Dir {
				t.Errorf("watch %s --once=%t selected %q instead of %q: %v", slug, once, abs, ws.Dir, err)
			}
		}
		if _, err := os.Stat("ftl-jam-" + slug + "-case-2"); !os.IsNotExist(err) {
			t.Errorf("watch created a second workspace for %s", slug)
		}
		legacy := "ftl-jam-" + slug + "-case-2"
		if err := os.Rename(ws.Dir, legacy); err != nil {
			t.Fatal(err)
		}
		dir, _, err := resolveOrCreateWorkspace(ftl.Assets, Options{Slug: slug, Case: "2"})
		if err != nil || filepath.Clean(dir) != legacy {
			t.Errorf("old watch folder should remain usable: %q %v", dir, err)
		}
	}
}

func TestWatchRefusesMismatchedCase(t *testing.T) {
	t.Chdir(t.TempDir())
	t.Setenv("FTL_HOME", t.TempDir())
	ws, err := jam.Materialize(ftl.Assets, jam.Options{Slug: "ocean", Case: "2", Dir: "Ride edits"})
	if err != nil {
		t.Fatal(err)
	}
	for _, opts := range []Options{{Slug: "workshop", Dir: ws.Dir}, {Case: "1", Dir: ws.Dir}} {
		var out, problems bytes.Buffer
		if code := Run(ftl.Assets, opts, &out, &problems); code == 0 || !strings.Contains(problems.String(), "--dir") {
			t.Fatalf("wrong workspace should point to --dir: %d, %s", code, problems.String())
		}
	}
}

func checkPanel(t *testing.T, panel string, width int, want ...string) {
	t.Helper()
	for _, line := range strings.Split(panel, "\n") {
		if ansi.VisibleWidth(line) > width {
			t.Fatalf("line wider than %d cells: %q", width, line)
		}
	}
	for _, text := range []string{"SEAM", "PIXEL", "FRAMEBUFFER", "ORACLE", "30ms", "0/0", "\x1b", "\r", "\u202e"} {
		if strings.Contains(panel, text) {
			t.Fatalf("unexpected %q in %q", text, panel)
		}
	}
	for _, text := range want {
		if !strings.Contains(panel, text) {
			t.Fatalf("missing %q in\n%s", text, panel)
		}
	}
}

func TestPracticalSnapshots(t *testing.T) {
	if _, err := exec.LookPath("node"); err != nil {
		t.Skip("requires Node.js")
	}
	t.Setenv("FTL_HOME", t.TempDir())
	t.Setenv("FTL_COLS", "88")
	for _, sample := range []struct{ slug, score, detail string }{
		{"ocean-lab", "1/5", "changeCm("},
		{"living-coast", "2/6", "isNeighbour("},
		{"replay-booth", "1/5", "waiting("},
		{"specialist-cascade-lab", "3/5", "A revised load above nine"},
	} {
		t.Run(sample.slug, func(t *testing.T) {
			var out, problems bytes.Buffer
			if code := Run(ftl.Assets, Options{Slug: sample.slug, Once: true}, &out, &problems); code != 0 {
				t.Fatalf("exit %d: %s", code, problems.String())
			}
			checkPanel(t, out.String(), 88, sample.slug+" / case-1", sample.score+" checks passed",
				"First failure", "INV-2", sample.detail, "solution.mjs", "ftl jam "+sample.slug+" --case 1")
		})
	}
}

func TestPracticalMissingRuntime(t *testing.T) {
	t.Setenv("FTL_HOME", t.TempDir())
	t.Setenv("FTL_COLS", "44")
	t.Setenv("PATH", t.TempDir())
	var out, problems bytes.Buffer
	if code := Run(ftl.Assets, Options{Slug: "ocean-lab", Once: true}, &out, &problems); code != verify.ExitUsageOrRuntime {
		t.Fatalf("exit %d: %s %s", code, out.String(), problems.String())
	}
	checkPanel(t, out.String(), 44, "Node.js 20+", "ftl doctor")
	if strings.Contains(out.String(), "First failure") {
		t.Fatal("missing runtime shown as a learner failure")
	}
}

func TestPracticalSignErrorAndRetry(t *testing.T) {
	rep := &verify.Report{
		Slug: "ocean-lab", CaseID: "case-1", CaseTitle: "Gap", TamperVerified: true,
		WorkspaceFile: "solution.mjs", PassedCount: 1, FailedCount: 4, DurationMs: 611,
		Invariants: []verify.InvariantResult{
			{ID: "INV-1", Passed: true},
			{ID: "INV-2", Name: "Signed change", Diagnostic: "error: 'changeCm({\"before\":18,\"now\":10}) expected -8, received 8' | expected: true | actual: false | operator: '=='"},
			{ID: "INV-3", Name: "Later failure"},
		},
	}
	panel := RenderWatchDashboardForCols(rep, FrameDiff{}, nil, 44)
	checkPanel(t, panel, 44, "611 ms", "Signed change", "changeCm(", "Expected   -8", "Received   8")
	if strings.Contains(panel, "true") || strings.Contains(panel, "false") || strings.Contains(panel, "Later failure") {
		t.Fatal(panel)
	}
	passed := &verify.Report{Slug: rep.Slug, CaseID: rep.CaseID, WorkspaceFile: rep.WorkspaceFile,
		TamperVerified: true, Passed: true, PassedCount: 5, ProgressRecorded: true}
	panel = renderPractical(passed, rep, 44)
	checkPanel(t, panel, 44, "5/5 checks passed", "Verified", "Progress saved", "Now passing", "INV-2")
	if strings.Contains(panel, "Received") {
		t.Fatal("stale failure visible after correction")
	}
}

func TestPracticalTypeFailures(t *testing.T) {
	for _, sample := range []struct{ message, detail string }{
		{"expected a result object or array", "a result object or array"},
		{"check the result type", "Expected   array\nReceived   non-array object"},
	} {
		check := verify.InvariantResult{Diagnostic: "error: 'replayInputs({}) " + sample.message + "' | expected: true | actual: false"}
		details := strings.Join(failureDetails(check, ""), "\n")
		if !strings.Contains(details, sample.detail) || strings.Contains(details, "true") || strings.Contains(details, "false") {
			t.Fatal(details)
		}
	}
}

func TestPracticalNestedValuesAndPlainText(t *testing.T) {
	for _, dir := range []string{"/projects/ftl/", "C:\\projects\\ftl\\"} {
		if text := wrapText(dir+"specialist-cascade-lab", 24); text != dir+"\nspecialist-cascade-lab" {
			t.Fatalf("expected a wrap before the last path component, got %q", text)
		}
	}
	failed := verify.InvariantResult{Index: 2, ID: "INV-2", Name: "Previous ticket",
		Diagnostic: "error: Expected values to be strictly deep-equal: | expected: 0: | actual: 0: | operator: 'deepStrictEqual'"}
	rep := &verify.Report{
		Slug: "specialist-cascade-lab", CaseID: "case-2", WorkspaceFile: "solution.mjs", TamperVerified: true,
		PassedCount: 2, FailedCount: 3, Invariants: []verify.InvariantResult{failed},
		RawOutputExcerpt: "TAP version 13\nnot ok 2 - [INV-2] Previous ticket\n  error: |-\n    + actual - expected\n    +   0\n    -   3\n  code: 'ERR_ASSERTION'\n  stack: private-path\nnot ok 3 - [INV-3] Later\n    + unrelated\n",
	}
	panel := renderPractical(rep, nil, 44)
	checkPanel(t, panel, 44, "+ received", "- expected", "+   0", "-   3")
	if strings.Contains(panel, "private-path") || strings.Contains(panel, "unrelated") {
		t.Fatal(panel)
	}
	rep.Invariants[0].Diagnostic = "error: bad\x1b[2J\r\n\u202e" + strings.Repeat("角", 2000)
	rep.RawOutputExcerpt = ""
	panel = renderPractical(rep, nil, 44)
	checkPanel(t, panel, 44, "bad", "…")
	if len(panel) > 1400 {
		t.Fatal("diagnostic should be bounded")
	}
}
