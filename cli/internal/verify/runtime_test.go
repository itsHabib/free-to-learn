package verify

import (
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"testing/fstest"
)

func TestMissingRuntimeHelp(t *testing.T) {
	t.Setenv("PATH", t.TempDir())
	report := Doctor(fstest.MapFS{})
	if len(report.Runtimes) != 3 || report.Healthy {
		t.Fatal(report)
	}
	for _, rt := range report.Runtimes {
		_, _, hint, err := resolveRunnerCommand(rt.Name, "case.mjs", "/tmp/import.mjs", "report.tap")
		if err != nil || rt.Available || !strings.Contains(hint, "https://") || hint != rt.InstallHint {
			t.Fatalf("doctor and verify disagree for %s: %#v, %q, %v", rt.Name, rt, hint, err)
		}
	}
	out := FormatDoctorHuman(report)
	if strings.Contains(out, "brew install") || !strings.Contains(out, "nodejs.org") || !strings.Contains(out, "open a new terminal") {
		t.Fatal(out)
	}
}

func TestRunnerImportURL(t *testing.T) {
	for path, want := range map[string]string{
		"C:/Users/Jo #1/guard.mjs":     "file:///C:/Users/Jo%20%231/guard.mjs",
		"//files/share/T%mp/guard.mjs": "file://files/share/T%25mp/guard.mjs",
		"/tmp/a?b/guard.mjs":           "file:///tmp/a%3Fb/guard.mjs",
	} {
		_, args, _, err := resolveRunnerCommand("node", "case.mjs", filepath.FromSlash(path), "report.tap")
		if err != nil || args[0] != "--import="+want {
			t.Fatalf("%s: %v, %v", path, args, err)
		}
	}
}

func TestWindowsRunnerEnvironment(t *testing.T) {
	keys := []string{"SystemRoot", "WINDIR", "TEMP", "TMP", "USERPROFILE", "LOCALAPPDATA", "APPDATA", "PATHEXT", "COMSPEC"}
	for _, key := range keys {
		t.Setenv(key, "folders with spaces #1")
	}
	t.Setenv("FTL_UNRELATED", "unrelated")
	t.Setenv("NODE_OPTIONS", "unexpected")
	win, other := sanitizedEnv("windows"), sanitizedEnv("linux")
	for _, key := range keys {
		entry := key + "=folders with spaces #1"
		if !slices.Contains(win, entry) || slices.Contains(other, entry) {
			t.Errorf("wrong platform for %s", key)
		}
	}
	for _, env := range [][]string{win, other} {
		if slices.Contains(env, "FTL_UNRELATED=unrelated") || slices.Contains(env, "NODE_OPTIONS=unexpected") || !slices.Contains(env, "NODE_OPTIONS=") {
			t.Fatal("unexpected environment passed to the runner")
		}
	}
}
