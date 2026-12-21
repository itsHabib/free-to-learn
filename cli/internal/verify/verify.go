package verify

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

const (
	ExitPassed          = 0
	ExitFailed          = 1
	ExitUsageOrRuntime  = 2
	ExitTamperDetected  = 3
	maxCapturedOutBytes = 256 * 1024
)

type Options struct {
	Dir      string
	StateDir string
	Timeout  time.Duration
	// Watch may request a particular course or case in an existing directory.
	ExpectedSlug string
	ExpectedCase string
}

type InvariantResult struct {
	Index      int    `json:"index"`
	ID         string `json:"id,omitempty"`
	Name       string `json:"name"`
	Passed     bool   `json:"passed"`
	Skipped    bool   `json:"skipped,omitempty"`
	Diagnostic string `json:"diagnostic,omitempty"`
}

type Report struct {
	Passed              bool              `json:"passed"`
	Status              string            `json:"status"`
	ExitCode            int               `json:"exit_code"`
	TamperVerified      bool              `json:"tamper_verified"`
	Slug                string            `json:"slug"`
	CourseTitle         string            `json:"course_title"`
	CaseID              string            `json:"case_id"`
	CaseTier            string            `json:"case_tier,omitempty"`
	CaseTitle           string            `json:"case_title"`
	Dir                 string            `json:"dir"`
	Runner              string            `json:"runner"`
	RuntimePath         string            `json:"runtime_path,omitempty"`
	WorkspaceFile       string            `json:"workspace_file"`
	TestFile            string            `json:"test_file"`
	ExpectedSHA256      string            `json:"expected_test_sha256"`
	ActualSHA256        string            `json:"actual_test_sha256,omitempty"`
	Invariants          []InvariantResult `json:"invariants"`
	PassedCount         int               `json:"passed_count"`
	FailedCount         int               `json:"failed_count"`
	DurationMs          int64             `json:"duration_ms"`
	ProgressRecorded    bool              `json:"progress_recorded,omitempty"`
	ProgressSaveWarning string            `json:"progress_save_warning,omitempty"`
	PartBCompleted      bool              `json:"part_b_completed,omitempty"`
	Message             string            `json:"message"`
	RawOutputExcerpt    string            `json:"raw_output_excerpt,omitempty"`
}

var (
	tapLineRe      = regexp.MustCompile(`^(ok|not ok)\s+(\d+)\s+-\s+(.*)$`)
	tapDirectiveRe = regexp.MustCompile(`(?i)\s+#\s*(SKIP|TODO)\b`)
	invTagRe       = regexp.MustCompile(`^\[(INV-[A-Za-z0-9_-]+)\]\s*(.*)$`)
	esmSpecRe      = regexp.MustCompile(`(?m)(?:^|[\s;])(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']`)
	dynImportRe    = regexp.MustCompile(`\bimport\s*\(`)
)

func checkSafeLearnerImports(code []byte) error {
	src := string(code)
	if dynImportRe.MatchString(src) {
		return errors.New("dynamic import() is prohibited in solution.mjs (keep implementation self-contained)")
	}
	for _, m := range esmSpecRe.FindAllStringSubmatch(src, -1) {
		spec := strings.TrimSpace(m[1])
		switch spec {
		case "node:crypto", "node:buffer", "node:util":
			continue
		default:
			return fmt.Errorf("disallowed import %q in solution.mjs (only self-contained ES module code and node:crypto, node:buffer, or node:util are permitted)", spec)
		}
	}
	return nil
}

type limitedBuffer struct {
	buf       bytes.Buffer
	max       int
	truncated bool
}

func (l *limitedBuffer) Write(p []byte) (int, error) {
	origLen := len(p)
	rem := l.max - l.buf.Len()
	if rem <= 0 {
		l.truncated = true
		return origLen, nil
	}
	if len(p) > rem {
		p = p[:rem]
		l.truncated = true
	}
	_, _ = l.buf.Write(p)
	return origLen, nil
}

func (l *limitedBuffer) String() string {
	if l.truncated {
		return l.buf.String() + "\n...[runner output capped at 256 KiB]"
	}
	return l.buf.String()
}

func readRegularFileNoSymlink(p string) ([]byte, string, error) {
	st, err := os.Lstat(p)
	if err != nil {
		return nil, "", err
	}
	if st.Mode()&os.ModeSymlink != 0 {
		return nil, "", fmt.Errorf("symlink not permitted for %s", filepath.Base(p))
	}
	if !st.Mode().IsRegular() {
		return nil, "", fmt.Errorf("non-regular file %s", filepath.Base(p))
	}
	if st.Size() > 2<<20 {
		return nil, "", fmt.Errorf("file %s exceeds 2 MiB safety limit (%d bytes)", filepath.Base(p), st.Size())
	}
	b, err := os.ReadFile(p)
	if err != nil {
		return nil, "", err
	}
	sum := sha256.Sum256(b)
	return b, hex.EncodeToString(sum[:]), nil
}

func Run(assets fs.FS, opts Options) (*Report, error) {
	start := time.Now()
	if assets == nil {
		return nil, errors.New("embedded course assets are required")
	}

	dir := strings.TrimSpace(opts.Dir)
	if dir == "" {
		dir = "."
	}
	absDir, err := filepath.Abs(dir)
	if err != nil {
		return nil, fmt.Errorf("resolve workspace %q: %w", dir, err)
	}

	const recovery = "Keep this folder. Use ftl jam for the same course and case in a new --dir, then copy only your solution.mjs into it."
	metaPath := filepath.Join(absDir, jam.MetadataFilename)
	metaBytes, _, err := readRegularFileNoSymlink(metaPath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil, fmt.Errorf("no %s found in %s. Check --dir. %s", jam.MetadataFilename, absDir, recovery)
		}
		return &Report{
			Status:         "TAMPER_DETECTED",
			ExitCode:       ExitTamperDetected,
			TamperVerified: false,
			Dir:            absDir,
			DurationMs:     time.Since(start).Milliseconds(),
			Message:        fmt.Sprintf("TAMPER_DETECTED: invalid %s (%v)\n%s", jam.MetadataFilename, err, recovery),
		}, nil
	}

	var meta jam.WorkspaceMetadata
	if err := json.Unmarshal(metaBytes, &meta); err != nil {
		return nil, fmt.Errorf("invalid %s: %w. %s", metaPath, err, recovery)
	}

	rep := &Report{
		Slug:           meta.Slug,
		CourseTitle:    meta.CourseTitle,
		CaseID:         meta.CaseID,
		CaseTier:       meta.CaseTier,
		CaseTitle:      meta.CaseTitle,
		Dir:            absDir,
		ExpectedSHA256: strings.ToLower(strings.TrimSpace(meta.TestSHA256)),
	}

	hint := recovery
	tamperFail := func(msg string) *Report {
		rep.Passed = false
		rep.Status = "TAMPER_DETECTED"
		rep.ExitCode = ExitTamperDetected
		rep.TamperVerified = false
		rep.DurationMs = time.Since(start).Milliseconds()
		rep.Message = "TAMPER_DETECTED: " + msg + "\n" + hint
		return rep
	}

	// 1. Fail-closed canonical embedded pack & case lookup:
	if strings.TrimSpace(meta.Slug) == "" {
		return tamperFail(jam.MetadataFilename + " missing course slug"), nil
	}
	pack, pkErr := catalog.BySlug(assets, meta.Slug)
	if pkErr != nil || pack.Slug != strings.TrimSpace(meta.Slug) {
		return tamperFail(fmt.Sprintf("%s references unknown embedded course %q", jam.MetadataFilename, meta.Slug)), nil
	}
	if strings.TrimSpace(meta.CaseID) == "" {
		return tamperFail(jam.MetadataFilename + " missing case_id"), nil
	}
	canonCase, _, cErr := catalog.ResolveCase(pack, meta.CaseID)
	if cErr != nil || !strings.EqualFold(canonCase.ID, strings.TrimSpace(meta.CaseID)) {
		return tamperFail(fmt.Sprintf("%s references unknown case %q for %s", jam.MetadataFilename, meta.CaseID, pack.Slug)), nil
	}
	if opts.ExpectedSlug != "" && opts.ExpectedSlug != pack.Slug {
		want, err := catalog.BySlug(assets, opts.ExpectedSlug)
		if err != nil {
			return nil, err
		}
		if want.Slug != pack.Slug {
			return nil, fmt.Errorf("%s contains %s. Choose the %s workspace with --dir", absDir, pack.Slug, want.Slug)
		}
	}
	if opts.ExpectedCase != "" {
		want, _, err := catalog.ResolveCase(pack, opts.ExpectedCase)
		if err != nil {
			return nil, err
		}
		if want.ID != canonCase.ID {
			return nil, fmt.Errorf("%s contains %s. Choose the %s workspace with --dir", absDir, canonCase.ID, want.ID)
		}
	}

	canonicalTestBytes, embDigest, embErr := catalog.ReadEmbeddedTest(assets, pack.Slug, canonCase)
	if embErr != nil {
		return nil, embErr
	}
	canonicalTestSHA := strings.ToLower(embDigest)

	rep.Slug = pack.Slug
	rep.CourseTitle = pack.Title
	rep.CaseID = canonCase.ID
	rep.CaseTier = canonCase.Tier
	rep.CaseTitle = canonCase.Title
	rep.Runner = canonCase.Runner
	rep.WorkspaceFile = filepath.Base(canonCase.WorkspaceFile)
	rep.TestFile = filepath.Base(canonCase.TestFile)
	hint = fmt.Sprintf("Keep this folder. Make a fresh copy in a new directory.\nftl jam %s --case %s --dir %s\nCopy only your %s into the fresh copy.", pack.Slug, canonCase.ID, jam.QuoteDir(absDir+"-recovered"), rep.WorkspaceFile)

	if meta.Runner != "" && !strings.EqualFold(meta.Runner, canonCase.Runner) {
		return tamperFail(fmt.Sprintf("metadata runner %q does not match canonical runner %q", meta.Runner, canonCase.Runner)), nil
	}
	if meta.WorkspaceFile != "" && filepath.Base(meta.WorkspaceFile) != rep.WorkspaceFile {
		return tamperFail(fmt.Sprintf("metadata workspace_file %q does not match canonical %q", meta.WorkspaceFile, rep.WorkspaceFile)), nil
	}
	if meta.TestFile != "" && filepath.Base(meta.TestFile) != rep.TestFile {
		return tamperFail(fmt.Sprintf("metadata test_file %q does not match canonical %q", meta.TestFile, rep.TestFile)), nil
	}
	if rep.ExpectedSHA256 == "" || !strings.EqualFold(rep.ExpectedSHA256, canonicalTestSHA) {
		rep.ExpectedSHA256 = canonicalTestSHA
		return tamperFail(fmt.Sprintf("%s test_sha256 (%s) does not match canonical embedded digest (%s)", jam.MetadataFilename, meta.TestSHA256, canonicalTestSHA)), nil
	}
	rep.ExpectedSHA256 = canonicalTestSHA

	// 2. Verify test file on disk is a regular non-symlink file matching canonical SHA-256
	testPath := filepath.Join(absDir, rep.TestFile)
	_, actualTestSHA, err := readRegularFileNoSymlink(testPath)
	if err != nil {
		return tamperFail(fmt.Sprintf("protected test file %q missing, symlinked, or unreadable (%v)", rep.TestFile, err)), nil
	}
	rep.ActualSHA256 = actualTestSHA
	if !strings.EqualFold(actualTestSHA, canonicalTestSHA) {
		return tamperFail(fmt.Sprintf("%s was modified. Expected sha256=%s actual=%s", rep.TestFile, canonicalTestSHA, actualTestSHA)), nil
	}

	// 3. Verify package.json integrity for Node workspaces
	if rep.Runner == "" || rep.Runner == "node" {
		pkgPath := filepath.Join(absDir, "package.json")
		_, actualPkgSHA, pkgErr := readRegularFileNoSymlink(pkgPath)
		canonPkgSHA := jam.CanonicalPackageJSONSHA256()
		if pkgErr != nil || !strings.EqualFold(actualPkgSHA, canonPkgSHA) || (meta.PackageJSONSHA256 != "" && !strings.EqualFold(meta.PackageJSONSHA256, canonPkgSHA)) {
			return tamperFail("package.json was altered, symlinked, or removed (module resolution hijack protection)"), nil
		}
	}

	// 4. Snapshot learner implementation once as a regular non-symlink file (eliminates TOCTOU)
	wsPath := filepath.Join(absDir, rep.WorkspaceFile)
	solutionBytes, _, wsErr := readRegularFileNoSymlink(wsPath)
	if wsErr != nil {
		if errors.Is(wsErr, os.ErrNotExist) {
			rep.TamperVerified = true
			rep.Status = "FAILED"
			rep.ExitCode = ExitFailed
			rep.DurationMs = time.Since(start).Milliseconds()
			rep.Message = fmt.Sprintf("missing target implementation file %s", rep.WorkspaceFile)
			return rep, nil
		}
		return tamperFail(fmt.Sprintf("invalid target file %s (%v)", rep.WorkspaceFile, wsErr)), nil
	}

	rep.TamperVerified = true

	if rep.Runner == "" || rep.Runner == "node" {
		if impErr := checkSafeLearnerImports(solutionBytes); impErr != nil {
			rep.Passed = false
			rep.Status = "FAILED"
			rep.ExitCode = ExitFailed
			rep.DurationMs = time.Since(start).Milliseconds()
			rep.Message = "IMPORT POLICY VIOLATION: " + impErr.Error()
			rep.RawOutputExcerpt = impErr.Error()
			return rep, nil
		}
	}

	// 5. Stage immutable execution directory + separate private guard/report directory outside learner workspace
	stageRoot, err := os.MkdirTemp("", "ftl-verify-")
	if err != nil {
		return nil, fmt.Errorf("create isolated verification sandbox: %w", err)
	}
	defer os.RemoveAll(stageRoot)

	execDir := filepath.Join(stageRoot, "run")
	ctlDir := filepath.Join(stageRoot, "ctl")
	if err := os.MkdirAll(execDir, 0o700); err != nil {
		return nil, err
	}
	if err := os.MkdirAll(ctlDir, 0o700); err != nil {
		return nil, err
	}

	if err := os.WriteFile(filepath.Join(execDir, rep.TestFile), canonicalTestBytes, 0o400); err != nil {
		return nil, err
	}
	if err := os.WriteFile(filepath.Join(execDir, rep.WorkspaceFile), solutionBytes, 0o400); err != nil {
		return nil, err
	}
	if rep.Runner == "" || rep.Runner == "node" {
		if err := os.WriteFile(filepath.Join(execDir, "package.json"), []byte(jam.PackageJSONContents), 0o400); err != nil {
			return nil, err
		}
	}

	tapReportPath := filepath.Join(ctlDir, "report.tap")
	guardPath := filepath.Join(ctlDir, "guard.mjs")
	if rep.Runner == "" || rep.Runner == "node" {
		if err := os.WriteFile(guardPath, []byte(nodeGuardSource), 0o400); err != nil {
			return nil, err
		}
	}

	// 6. Execute deterministic runner
	timeout := opts.Timeout
	if timeout <= 0 {
		timeout = 20 * time.Second
	}
	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()

	cmdName, cmdArgs, installHint, err := resolveRunnerCommand(rep.Runner, rep.TestFile, guardPath, tapReportPath)
	if err != nil {
		return nil, err
	}
	binPath, lookErr := exec.LookPath(cmdName)
	if lookErr != nil {
		rep.Status = "RUNTIME_MISSING"
		rep.ExitCode = ExitUsageOrRuntime
		rep.DurationMs = time.Since(start).Milliseconds()
		rep.Message = fmt.Sprintf("required test runtime %q not found on PATH (%s; run `ftl doctor` for environment diagnostics)", cmdName, installHint)
		return rep, nil
	}
	rep.RuntimePath = binPath

	cmd := exec.CommandContext(ctx, binPath, cmdArgs...)
	cmd.Dir = execDir
	cmd.Env = sanitizedEnv()
	cmd.WaitDelay = 2 * time.Second

	combined := &limitedBuffer{max: maxCapturedOutBytes}
	cmd.Stdout = combined
	cmd.Stderr = combined

	runErr := cmd.Run()
	rep.DurationMs = time.Since(start).Milliseconds()

	tapRaw := combined.String()
	if rep.Runner == "" || rep.Runner == "node" {
		if f, rErr := os.Open(tapReportPath); rErr == nil {
			tapBytes, readErr := io.ReadAll(io.LimitReader(f, maxCapturedOutBytes))
			_ = f.Close()
			if readErr == nil && len(tapBytes) > 0 {
				tapRaw = string(tapBytes)
			} else {
				tapRaw = ""
			}
		} else {
			tapRaw = ""
		}
	}

	invs, hasSkippedOrCancelled := parseRunnerOutput(rep.Runner, tapRaw)
	rep.Invariants = invs
	for _, inv := range invs {
		if inv.Passed && !inv.Skipped {
			rep.PassedCount++
		} else {
			rep.FailedCount++
		}
	}

	expectedIDs := extractExpectedInvariantIDs(canonCase)
	exactIDMatch := matchExpectedInvariantSequence(invs, expectedIDs)

	if runErr == nil && len(invs) > 0 && rep.FailedCount == 0 && !hasSkippedOrCancelled && exactIDMatch {
		rep.Passed = true
		rep.Status = "PASSED"
		rep.ExitCode = ExitPassed
		if cp, _, pErr := progress.RecordPartBCaseVerified(opts.StateDir, pack.Slug, canonCase.ID, len(pack.Cases)); pErr == nil {
			rep.ProgressRecorded = true
			rep.PartBCompleted = cp.PartB.Completed
		} else {
			rep.ProgressSaveWarning = pErr.Error()
		}
		rep.Message = fmt.Sprintf("VERIFIED PASS: %d/%d invariants satisfied (Tamper Guard: INTACT)", rep.PassedCount, len(invs))
		return rep, nil
	}

	rep.Passed = false
	rep.Status = "FAILED"
	rep.ExitCode = ExitFailed
	if ctx.Err() == context.DeadlineExceeded {
		rep.Message = fmt.Sprintf("VERIFICATION TIMED OUT after %s (possible infinite loop in %s)", timeout, rep.WorkspaceFile)
	} else if runErr == nil && (!exactIDMatch || hasSkippedOrCancelled) {
		rep.Message = fmt.Sprintf("INVARIANT SEQUENCE MISMATCH: runner did not execute all %d canonical invariants (%s) without skips or early exit", len(expectedIDs), strings.Join(expectedIDs, ", "))
	} else if len(invs) > 0 && rep.FailedCount > 0 {
		rep.Message = fmt.Sprintf("INVARIANT FAILURE: %d/%d passed, %d failed — inspect diagnostics and refine %s", rep.PassedCount, len(invs), rep.FailedCount, rep.WorkspaceFile)
	} else {
		rep.Message = fmt.Sprintf("EXECUTION ERROR in %s — inspect output excerpt", rep.WorkspaceFile)
	}

	diagSource := strings.TrimSpace(combined.String())
	if diagSource == "" {
		diagSource = strings.TrimSpace(tapRaw)
	}
	rep.RawOutputExcerpt = truncateString(diagSource, 1600)
	return rep, nil
}

func extractExpectedInvariantIDs(c *catalog.JamCase) []string {
	ids := make([]string, 0, len(c.Invariants))
	for _, s := range c.Invariants {
		if m := invTagRe.FindStringSubmatch(strings.TrimSpace(s)); m != nil {
			ids = append(ids, m[1])
		}
	}
	return ids
}

func matchExpectedInvariantSequence(got []InvariantResult, want []string) bool {
	if len(want) == 0 || len(got) != len(want) {
		return false
	}
	for i := range want {
		if got[i].ID != want[i] || got[i].Skipped {
			return false
		}
	}
	return true
}

// Node --import takes a URL. Spaces and # in a user profile or temporary
// directory must survive URL parsing, including on Windows drive and UNC paths.
func fileURL(path string) string {
	u := url.URL{Scheme: "file", Path: path}
	if strings.HasPrefix(path, "//") {
		host, rest, _ := strings.Cut(path[2:], "/")
		u.Host, u.Path = host, "/"+rest
	} else if len(path) > 2 && path[1:3] == ":/" {
		u.Path = "/" + path
	}
	return u.String()
}

func resolveRunnerCommand(runner, testFile, guardPath, tapReportPath string) (bin string, args []string, hint string, err error) {
	switch strings.ToLower(strings.TrimSpace(runner)) {
	case "", "node":
		return "node", []string{
			"--import=" + fileURL(filepath.ToSlash(guardPath)),
			"--test",
			"--test-reporter=tap",
			"--test-reporter-destination=" + tapReportPath,
			testFile,
		}, nodeHint, nil
	case "python", "python3":
		return "python3", []string{testFile}, pythonHint, nil
	case "go":
		return "go", []string{"test", "-v", "./..."}, goHint, nil
	default:
		return "", nil, "", fmt.Errorf("unsupported runner %q", runner)
	}
}

func sanitizedEnv() []string {
	keep := []string{"PATH", "HOME", "TMPDIR", "USER", "LANG", "LC_ALL", "GOCACHE", "GOPATH"}
	env := make([]string, 0, len(keep)+4)
	for _, k := range keep {
		if v, ok := os.LookupEnv(k); ok {
			env = append(env, k+"="+v)
		}
	}
	env = append(env,
		"NODE_OPTIONS=",
		"NODE_PATH=",
		"PYTHONSTARTUP=",
		"PYTHONPATH=",
	)
	return env
}

func parseRunnerOutput(runner, raw string) ([]InvariantResult, bool) {
	lines := strings.Split(raw, "\n")
	var results []InvariantResult
	hasSkipOrCancel := false

	for i := 0; i < len(lines); i++ {
		line := strings.TrimRight(lines[i], "\r")
		trimmedTop := strings.TrimSpace(line)
		if strings.HasPrefix(trimmedTop, "# cancelled ") && trimmedTop != "# cancelled 0" {
			hasSkipOrCancel = true
		}
		if strings.HasPrefix(trimmedTop, "# skipped ") && trimmedTop != "# skipped 0" {
			hasSkipOrCancel = true
		}
		if strings.HasPrefix(trimmedTop, "# todo ") && trimmedTop != "# todo 0" {
			hasSkipOrCancel = true
		}

		m := tapLineRe.FindStringSubmatch(line)
		if m != nil {
			passed := m[1] == "ok"
			var idx int
			fmt.Sscanf(m[2], "%d", &idx)
			desc := strings.TrimSpace(m[3])
			skipped := false
			if tapDirectiveRe.MatchString(desc) {
				skipped = true
				hasSkipOrCancel = true
			}
			id := ""
			if tag := invTagRe.FindStringSubmatch(desc); tag != nil {
				id = tag[1]
				desc = strings.TrimSpace(tag[2])
			}
			var diagLines []string
			for j := i + 1; j < len(lines); j++ {
				nxt := strings.TrimRight(lines[j], "\r")
				if strings.HasPrefix(nxt, "  ") || strings.HasPrefix(nxt, "\t") {
					trimmed := strings.TrimSpace(nxt)
					for _, pfx := range []string{"error:", "message:", "expected:", "actual:", "operator:"} {
						if strings.HasPrefix(trimmed, pfx) {
							val := strings.TrimSpace(strings.TrimPrefix(trimmed, pfx))
							if val == "|-" || val == "|" || val == "" {
								if j+1 < len(lines) && (strings.HasPrefix(lines[j+1], "    ") || strings.HasPrefix(lines[j+1], "\t\t")) {
									val = strings.TrimSpace(lines[j+1])
								}
							}
							if val != "" && val != "|-" && val != "|" {
								diagLines = append(diagLines, pfx+" "+val)
							}
						}
					}
					i = j
				} else {
					break
				}
			}
			results = append(results, InvariantResult{
				Index:      idx,
				ID:         id,
				Name:       desc,
				Passed:     passed && !skipped,
				Skipped:    skipped,
				Diagnostic: strings.Join(diagLines, " | "),
			})
			continue
		}
		if runner == "go" && (strings.HasPrefix(line, "--- PASS: ") || strings.HasPrefix(line, "--- FAIL: ")) {
			passed := strings.HasPrefix(line, "--- PASS: ")
			name := strings.TrimSpace(line[10:])
			results = append(results, InvariantResult{
				Index:  len(results) + 1,
				Name:   name,
				Passed: passed,
			})
		}
	}
	return results, hasSkipOrCancel
}

func truncateString(s string, max int) string {
	if len(s) <= max {
		return s
	}
	return s[:max] + "\n...[truncated]"
}

func FormatHuman(rep *Report) string {
	var b strings.Builder
	fmt.Fprintf(&b, "=== FTL VERIFY · %s (%s) ===\n", rep.Slug, strings.ToUpper(rep.CaseID))
	if rep.CaseTier != "" {
		fmt.Fprintf(&b, "Lab Tier:       %s\n", rep.CaseTier)
	}
	fmt.Fprintf(&b, "Workspace:      %s\n", rep.Dir)
	if rep.TamperVerified {
		fmt.Fprintf(&b, "Tamper Guard:   INTACT (sha256=%s...)\n", shortHex(rep.ActualSHA256))
	} else {
		fmt.Fprintf(&b, "Tamper Guard:   VIOLATION DETECTED\n")
	}
	if rep.RuntimePath != "" {
		fmt.Fprintf(&b, "Runner:         %s (%s)\n", rep.Runner, rep.RuntimePath)
	}
	fmt.Fprintf(&b, "Status:         %s (%d ms)\n\n", rep.Status, rep.DurationMs)

	if len(rep.Invariants) > 0 {
		b.WriteString("INVARIANTS:\n")
		for _, inv := range rep.Invariants {
			mark := "PASS"
			if !inv.Passed {
				mark = "FAIL"
			}
			label := inv.Name
			if inv.ID != "" {
				label = fmt.Sprintf("[%s] %s", inv.ID, inv.Name)
			}
			fmt.Fprintf(&b, "  [%s] %s\n", mark, label)
			if !inv.Passed && inv.Diagnostic != "" {
				fmt.Fprintf(&b, "         -> %s\n", inv.Diagnostic)
			}
		}
		b.WriteString("\n")
	} else if !rep.Passed && rep.RawOutputExcerpt != "" {
		b.WriteString("OUTPUT EXCERPT:\n")
		for _, ln := range strings.Split(rep.RawOutputExcerpt, "\n") {
			fmt.Fprintf(&b, "  %s\n", ln)
		}
		b.WriteString("\n")
	}

	fmt.Fprintf(&b, "Verdict: %s\n", rep.Message)
	if rep.ProgressSaveWarning != "" {
		fmt.Fprintf(&b, "Warning: could not persist progress (%s)\n", rep.ProgressSaveWarning)
	}
	if rep.PartBCompleted {
		fmt.Fprintf(&b, "Part B Status: ALL 3 PRACTICAL LABS VERIFIED FOR %s!\n", rep.Slug)
	}
	return b.String()
}

func shortHex(h string) string {
	if len(h) <= 12 {
		return h
	}
	return h[:12]
}

const nodeGuardSource = `import assert from "node:assert";
import strictAssert from "node:assert/strict";
import testMod from "node:test";
import process from "node:process";
import moduleMod from "node:module";

const ALLOWED_SOLUTION_BUILTINS = new Set(["node:crypto", "node:buffer", "node:util"]);
if (typeof moduleMod.registerHooks === "function") {
  moduleMod.registerHooks({
    resolve(specifier, context, nextResolve) {
      const parent = String(context && context.parentURL ? context.parentURL : "");
      if (parent.endsWith("/solution.mjs")) {
        if (!ALLOWED_SOLUTION_BUILTINS.has(specifier)) {
          throw new Error("Import \"" + specifier + "\" is prohibited inside solution.mjs");
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

const deepFreezeFunctions = (obj) => {
  if (!obj || (typeof obj !== "object" && typeof obj !== "function")) return;
  for (const key of Reflect.ownKeys(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (desc && "value" in desc) {
      const v = desc.value;
      if (typeof v === "function" || (v && typeof v === "object")) {
        try { Object.freeze(v); } catch {}
      }
    }
  }
  try { Object.freeze(obj); } catch {}
};

deepFreezeFunctions(strictAssert);
deepFreezeFunctions(assert);
deepFreezeFunctions(testMod);

for (const fnName of ["exit", "reallyExit", "abort", "kill"]) {
  if (fnName in process) {
    Object.defineProperty(process, fnName, {
      value(..._args) {
        throw new Error("process." + fnName + "() is prohibited inside ftl verify");
      },
      writable: false,
      configurable: false,
    });
  }
}
`
