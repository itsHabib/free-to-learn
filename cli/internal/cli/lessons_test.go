package cli

import (
	"bytes"
	"encoding/json"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
)

func TestStatusPracticeOnly(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "Class progress")
	t.Setenv("FTL_HOME", dir)
	run := func(args ...string) string {
		t.Helper()
		var out, errs bytes.Buffer
		if rc := Run(ftl.Assets, args, &out, &errs); rc != 0 {
			t.Fatalf("%v returned %d: %s %s", args, rc, &errs, &out)
		}
		return out.String()
	}
	run("practice", "agent-team", "--answer", "A")
	var paths struct {
		Practice string `json:"practice_path"`
		Progress string `json:"progress_path"`
	}
	if err := json.Unmarshal([]byte(run("status", "agent-team", "--json")), &paths); err != nil {
		t.Fatal(err)
	}
	if paths.Practice != filepath.Join(dir, "practice.json") || paths.Progress != filepath.Join(dir, "progress.json") {
		t.Fatalf("unexpected status paths: %+v", paths)
	}
	if _, err := os.Stat(paths.Practice); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(paths.Progress); !os.IsNotExist(err) {
		t.Fatalf("practice alone should leave progress.json absent: %v", err)
	}
	for _, out := range []string{run("status", "agent-team"), run("status")} {
		if !strings.Contains(out, paths.Practice) {
			t.Fatalf("missing practice file in status: %s", out)
		}
	}
}

func TestAgentLessonLinks(t *testing.T) {
	const base = "https://freetolearn.world/agent-team.html"
	// A file in the current directory must never override the public lesson.
	dir := filepath.Join(t.TempDir(), "Class #1 50%")
	school := filepath.Join(dir, "School")
	if err := os.MkdirAll(school, 0755); err != nil {
		t.Fatal(err)
	}
	start := filepath.Join(school, "Start.html")
	if err := os.WriteFile(start, []byte("<h1>Start</h1>"), 0644); err != nil {
		t.Fatal(err)
	}
	t.Chdir(dir)
	for lesson, hash := range map[string]string{"agent-team": "", "git": "#git", "jobs": "#jobs"} {
		for _, args := range [][]string{{"play", lesson, "--no-open"}, {"play", "--no-open", lesson}} {
			var out, errs bytes.Buffer
			if rc := Run(ftl.Assets, args, &out, &errs); rc != 0 || out.String() != base+hash+"\n" || errs.Len() != 0 {
				t.Fatalf("%v returned %d %q %q", args, rc, &out, &errs)
			}
		}
		local := agentLessonURL(filepath.Join(dir, "ftl"), lesson)
		u, err := url.Parse(local)
		if err != nil || u.Scheme != "file" || u.Host != "" || u.Fragment != strings.TrimPrefix(hash, "#") ||
			!strings.HasSuffix(u.Path, "/Class #1 50%/School/Start.html") || strings.ContainsAny(local, " ") {
			t.Fatalf("unusable portable URL %q (%v)", local, err)
		}
	}
	for _, args := range [][]string{{"play", "git", "--once", "--no-open"}, {"play", "tiny-gpu", "--no-open"}, {"play", "--no-open"}, {"play", "jobs", "extra", "--no-open"}} {
		var out, errs bytes.Buffer
		if rc := Run(ftl.Assets, args, &out, &errs); rc != 2 || out.Len() != 0 || errs.Len() == 0 {
			t.Fatalf("%v returned %d %q %q", args, rc, &out, &errs)
		}
	}
	if err := os.Remove(start); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(filepath.Join(dir, "something-else.html"), start); err == nil {
		if got := agentLessonURL(filepath.Join(dir, "ftl"), "jobs"); got != base+"#jobs" {
			t.Fatalf("symlink should fall back to public link, got %s", got)
		}
	}
}

func TestDashboardAndVizShowLesson(t *testing.T) {
	t.Setenv("FTL_HOME", t.TempDir())
	for slug, title := range map[string]string{"agent-team": "two branches, one merge", "interface-studio": "shoulder at 960"} {
		for _, args := range [][]string{{"dash", "--select", slug, "--snapshot"}, {"viz", slug, "--once"}} {
			var out, errs bytes.Buffer
			if rc := Run(ftl.Assets, args, &out, &errs); rc != 0 || !strings.Contains(out.String(), title) || strings.Contains(out.String(), "QUORUM") {
				t.Fatalf("missing preview in %v: %s %s", args, out.String(), errs.String())
			}
		}
	}
}
