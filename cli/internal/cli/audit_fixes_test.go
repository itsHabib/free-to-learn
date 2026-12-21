package cli_test

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	cliRunner "github.com/itsHabib/free-to-learn/cli/internal/cli"
)

func TestAuditFixesSkillPrintAndOverwriteGuard(t *testing.T) {
	fakeHome := t.TempDir()

	// 1. `ftl skill print --target cursor` must be strictly read-only and never write to disk.
	var out, errBuf bytes.Buffer
	rc := cliRunner.Run(ftl.Assets, []string{"skill", "print", "--target", "cursor", "--home", fakeHome}, &out, &errBuf)
	if rc != 0 {
		t.Fatalf("skill print rc=%d stderr=%s", rc, errBuf.String())
	}
	cursorSkill := filepath.Join(fakeHome, ".cursor", "skills", "ftl", "SKILL.md")
	if _, err := os.Stat(cursorSkill); !os.IsNotExist(err) {
		t.Fatalf("skill print unexpectedly created %s", cursorSkill)
	}
	if !strings.Contains(out.String(), "ftl") {
		t.Fatalf("skill print produced unexpected output")
	}

	// 2. First install writes SKILL.md; re-running unmodified install is idempotent.
	out.Reset()
	errBuf.Reset()
	if rc := cliRunner.Run(ftl.Assets, []string{"skill", "install", "--target", "cursor", "--home", fakeHome}, &out, &errBuf); rc != 0 {
		t.Fatalf("initial skill install failed: %s", errBuf.String())
	}
	if rc := cliRunner.Run(ftl.Assets, []string{"skill", "install", "--target", "cursor", "--home", fakeHome}, &out, &errBuf); rc != 0 {
		t.Fatalf("idempotent skill install failed: %s", errBuf.String())
	}

	// 3. User customizes SKILL.md -> install without --force refuses to clobber; --force succeeds.
	if err := os.WriteFile(cursorSkill, []byte("# Custom user skill\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	out.Reset()
	errBuf.Reset()
	if rc := cliRunner.Run(ftl.Assets, []string{"skill", "install", "--target", "cursor", "--home", fakeHome}, &out, &errBuf); rc == 0 {
		t.Fatalf("expected skill install without --force to refuse overwriting customized SKILL.md")
	}
	out.Reset()
	errBuf.Reset()
	if rc := cliRunner.Run(ftl.Assets, []string{"skill", "install", "--target", "cursor", "--home", fakeHome, "--force"}, &out, &errBuf); rc != 0 {
		t.Fatalf("expected skill install --force to succeed, got stderr=%s", errBuf.String())
	}
}

func TestAuditFixesCorruptProgressResetAndVerifyDirHint(t *testing.T) {
	// 1. Corrupt progress.json recovers cleanly via `ftl progress --reset`.
	stateDir := t.TempDir()
	t.Setenv("FTL_HOME", stateDir)
	if err := os.WriteFile(filepath.Join(stateDir, "progress.json"), []byte("{corrupt-json!!!"), 0o600); err != nil {
		t.Fatal(err)
	}
	var out, errBuf bytes.Buffer
	if rc := cliRunner.Run(ftl.Assets, []string{"progress", "--reset"}, &out, &errBuf); rc != 0 {
		t.Fatalf("progress --reset failed on corrupt progress.json: rc=%d stderr=%s", rc, errBuf.String())
	}

	// A repair must leave the original solution and test in place.
	customDir := filepath.Join(t.TempDir(), "My custom lab")
	out.Reset()
	errBuf.Reset()
	if rc := cliRunner.Run(ftl.Assets, []string{"jam", "ocean", "--case", "2", "--dir", customDir}, &out, &errBuf); rc != 0 {
		t.Fatalf("jam failed: %s", errBuf.String())
	}
	if !strings.Contains(out.String(), "verify --dir '"+customDir+"'") {
		t.Fatalf("expected quoted workspace path: %s", out.String())
	}
	files := map[string]string{"solution.mjs": "// learner edits\n", "verify.test.mjs": "// changed by an editor\n"}
	for file, content := range files {
		if err := os.WriteFile(filepath.Join(customDir, file), []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	out.Reset()
	errBuf.Reset()
	rc := cliRunner.Run(ftl.Assets, []string{"verify", "--dir", customDir}, &out, &errBuf)
	if rc != 3 {
		t.Fatalf("expected tamper exit code 3, got %d", rc)
	}
	combined := out.String() + errBuf.String()
	recovery := customDir + "-recovered"
	if strings.Contains(combined, "--force") || !strings.Contains(combined, "jam ocean-lab --case case-2 --dir '"+recovery+"'") || !strings.Contains(combined, "solution.mjs") {
		t.Fatalf("expected a new workspace and instructions to keep the solution, got:\n%s", combined)
	}
	args := []string{"jam", "ocean-lab", "--case", "case-2", "--dir", recovery}
	if rc := cliRunner.Run(ftl.Assets, args, &out, &errBuf); rc != 0 {
		t.Fatal(errBuf.String())
	}
	if rc := cliRunner.Run(ftl.Assets, args, &out, &errBuf); rc == 0 || strings.Contains(errBuf.String(), "--force") {
		t.Fatalf("an existing recovery workspace must be preserved: %s", errBuf.String())
	}
	for file, content := range files {
		got, err := os.ReadFile(filepath.Join(customDir, file))
		if err != nil || string(got) != content {
			t.Fatalf("%s changed during recovery: %q %v", file, got, err)
		}
	}
	if err := os.WriteFile(filepath.Join(customDir, ".ftl-jam.json"), []byte("{"), 0o600); err != nil {
		t.Fatal(err)
	}
	errBuf.Reset()
	if rc := cliRunner.Run(ftl.Assets, []string{"verify", "--dir", customDir}, &out, &errBuf); rc != 2 || !strings.Contains(errBuf.String(), "Keep this folder") {
		t.Fatalf("expected guidance for unreadable metadata: rc=%d %s", rc, errBuf.String())
	}
}

func TestV040CLIFlagSafetyAndConflictGuards(t *testing.T) {
	t.Chdir(t.TempDir())
	badCases := [][]string{
		{"verify", "--dir", "Ride", "edits"},
		{"jam", "ocean", "--dir", "Ride", "edits"},
		{"watch", "ocean", "--dir", "Ride", "edits"},
		{"packs", "pull", "jit-compiler", "--home", "--dry-run"},
		{"packs", "pull", "--status"},
		{"packs", "status", "--all"},
		{"packs", "list", "--dry-run"},
		{"skill", "install", "--target", "--mcp"},
		{"skill", "install", "--mcp", "codex"},
		{"mcp", "--json"},
		{"mcp", "--setup="},
		{"mcp", "unexpected-arg"},
	}
	for _, args := range badCases {
		var out, errBuf bytes.Buffer
		rc := cliRunner.Run(ftl.Assets, args, &out, &errBuf)
		if rc != 2 {
			t.Fatalf("expected usage exit 2 for %v, got rc=%d (stdout=%s stderr=%s)", args, rc, out.String(), errBuf.String())
		}
	}

	// Single-hyphen `--keys -` (decrease noise / bandwidth) must not swallow `--json`!
	var out, errBuf bytes.Buffer
	if rc := cliRunner.Run(ftl.Assets, []string{"play", "post-quantum-cryptography", "--keys", "-", "--json", "--once"}, &out, &errBuf); rc != 0 {
		t.Fatalf("expected --keys - --json --once to succeed, got rc=%d stderr=%s", rc, errBuf.String())
	}
	if !strings.Contains(out.String(), `"noise":80`) {
		t.Fatalf("expected --keys - to reduce PQC noise from 160 to 80 in JSON output, got: %s", out.String())
	}
}
