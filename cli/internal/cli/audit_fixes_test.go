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

	// 2. Tamper recovery message includes `--dir <customDir>`.
	customDir := filepath.Join(t.TempDir(), "my-custom-gpu-lab")
	out.Reset()
	errBuf.Reset()
	if rc := cliRunner.Run(ftl.Assets, []string{"jam", "tiny-gpu", "--case", "1", "--dir", customDir}, &out, &errBuf); rc != 0 {
		t.Fatalf("jam failed: %s", errBuf.String())
	}
	entries, err := os.ReadDir(customDir)
	if err != nil {
		t.Fatal(err)
	}
	var testFile string
	for _, e := range entries {
		if strings.HasSuffix(e.Name(), ".test.mjs") {
			testFile = e.Name()
			break
		}
	}
	if testFile == "" {
		t.Fatalf("no .test.mjs file found in %s", customDir)
	}
	if err := os.WriteFile(filepath.Join(customDir, testFile), []byte("// tampered\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	out.Reset()
	errBuf.Reset()
	rc := cliRunner.Run(ftl.Assets, []string{"verify", "--dir", customDir}, &out, &errBuf)
	if rc != 3 {
		t.Fatalf("expected tamper exit code 3, got %d", rc)
	}
	combined := out.String() + errBuf.String()
	if !strings.Contains(combined, "--dir "+customDir+" --force") {
		t.Fatalf("expected tamper hint to include --dir %s --force, got:\n%s", customDir, combined)
	}
}

func TestV040CLIFlagSafetyAndConflictGuards(t *testing.T) {
	badCases := [][]string{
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
