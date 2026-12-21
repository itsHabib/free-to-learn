package jam

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

const (
	MetadataFilename    = ".ftl-jam.json"
	PackageJSONContents = "{\"name\":\"ftl-jam-workspace\",\"private\":true,\"type\":\"module\"}\n"
)

type WorkspaceMetadata struct {
	SchemaVersion     int    `json:"schema_version"`
	Slug              string `json:"slug"`
	CourseTitle       string `json:"course_title"`
	CourseURL         string `json:"course_url"`
	CaseID            string `json:"case_id"`
	CaseNumber        int    `json:"case_number"`
	CaseTier          string `json:"case_tier,omitempty"`
	CaseTitle         string `json:"case_title"`
	Runner            string `json:"runner"`
	WorkspaceFile     string `json:"workspace_file"`
	TestFile          string `json:"test_file"`
	TestSHA256        string `json:"test_sha256"`
	PackageJSONSHA256 string `json:"package_json_sha256"`
	CreatedAt         string `json:"created_at"`
}

type Options struct {
	Slug  string
	Case  string
	Dir   string
	Force bool
}

type Result struct {
	Dir               string            `json:"dir"`
	ReusedExisting    bool              `json:"reused_existing,omitempty"`
	Metadata          WorkspaceMetadata `json:"metadata"`
	PagerAlert        string            `json:"pager_alert"`
	ObservableSymptom string            `json:"observable_symptom"`
	SocraticRules     []string          `json:"socratic_rules"`
	Invariants        []string          `json:"invariants"`
}

func CanonicalPackageJSONSHA256() string {
	sum := sha256.Sum256([]byte(PackageJSONContents))
	return hex.EncodeToString(sum[:])
}

// DefaultDir uses the resolved pack and case IDs, even when the CLI received an alias.
func DefaultDir(slug, caseID string) string {
	return fmt.Sprintf("./ftl-jam-%s-%s", slug, caseID)
}

// QuoteDir formats a literal directory for PowerShell on Windows or a POSIX shell.
func QuoteDir(dir string) string {
	escaped := "'\\''"
	if runtime.GOOS == "windows" {
		escaped = "''"
	}
	return "'" + strings.ReplaceAll(dir, "'", escaped) + "'"
}

func Materialize(assets fs.FS, opts Options) (*Result, error) {
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	jamCase, caseNum, err := catalog.ResolveCase(pack, opts.Case)
	if err != nil {
		return nil, err
	}

	buggyBytes, err := catalog.ReadEmbeddedBuggy(assets, pack.Slug, jamCase)
	if err != nil {
		return nil, err
	}
	testBytes, testDigest, err := catalog.ReadEmbeddedTest(assets, pack.Slug, jamCase)
	if err != nil {
		return nil, err
	}

	targetDir := strings.TrimSpace(opts.Dir)
	if targetDir == "" {
		targetDir = DefaultDir(pack.Slug, jamCase.ID)
	}
	absDir, err := filepath.Abs(targetDir)
	if err != nil {
		return nil, fmt.Errorf("resolve workspace path %q: %w", targetDir, err)
	}

	if st, lstatErr := os.Lstat(absDir); lstatErr == nil {
		if st.Mode()&os.ModeSymlink != 0 || !st.IsDir() {
			return nil, fmt.Errorf("refusing non-directory or symlink workspace target %s", absDir)
		}
		entries, rdErr := os.ReadDir(absDir)
		if rdErr != nil {
			return nil, fmt.Errorf("inspect target directory %s: %w", absDir, rdErr)
		}
		if len(entries) > 0 {
			metaPath := filepath.Join(absDir, MetadataFilename)
			metaSt, metaErr := os.Lstat(metaPath)
			hasValidMeta := metaErr == nil && metaSt.Mode().IsRegular()
			if !opts.Force {
				if hasValidMeta {
					return nil, fmt.Errorf("practical lab workspace already exists at %s. Resume with ftl watch --dir %s or choose a new --dir for a fresh copy", absDir, QuoteDir(absDir))
				}
				return nil, fmt.Errorf("target directory %s is not empty and is not an ftl workspace (choose a new --dir to avoid overwriting files)", absDir)
			}
			if !hasValidMeta {
				return nil, fmt.Errorf("refusing --force in non-empty directory %s without %s (safety guard against overwriting unrelated files)", absDir, MetadataFilename)
			}
		}
	} else if !errors.Is(lstatErr, os.ErrNotExist) {
		return nil, fmt.Errorf("stat workspace %s: %w", absDir, lstatErr)
	}

	if err := os.MkdirAll(absDir, 0o755); err != nil {
		return nil, fmt.Errorf("create workspace %s: %w", absDir, err)
	}

	wsFile := filepath.Base(jamCase.WorkspaceFile)
	if wsFile == "" || wsFile == "." {
		wsFile = "solution.mjs"
	}
	if strings.Contains(strings.ToLower(wsFile), "reference") {
		return nil, fmt.Errorf("refusing unsafe workspace filename %q", wsFile)
	}
	testFile := filepath.Base(jamCase.TestFile)
	if testFile == "" || testFile == "." {
		testFile = "verify.test.mjs"
	}

	pkgSHA := CanonicalPackageJSONSHA256()
	meta := WorkspaceMetadata{
		SchemaVersion:     2,
		Slug:              pack.Slug,
		CourseTitle:       pack.Title,
		CourseURL:         pack.URL,
		CaseID:            jamCase.ID,
		CaseNumber:        caseNum,
		CaseTier:          jamCase.Tier,
		CaseTitle:         jamCase.Title,
		Runner:            jamCase.Runner,
		WorkspaceFile:     wsFile,
		TestFile:          testFile,
		TestSHA256:        testDigest,
		PackageJSONSHA256: pkgSHA,
		CreatedAt:         time.Now().UTC().Format(time.RFC3339),
	}

	jamDoc := renderLabMarkdown(pack, jamCase, caseNum, wsFile, testFile, absDir)
	metaBytes, err := json.MarshalIndent(meta, "", "  ")
	if err != nil {
		return nil, err
	}
	metaBytes = append(metaBytes, '\n')

	filesToWrite := []struct {
		name string
		data []byte
	}{
		{wsFile, buggyBytes},
		{testFile, testBytes},
		{"package.json", []byte(PackageJSONContents)},
		{"JAM.md", []byte(jamDoc)},
		{MetadataFilename, metaBytes},
	}

	for _, f := range filesToWrite {
		dest := filepath.Join(absDir, f.name)
		if err := writeRegularFileNoFollow(dest, f.data, 0o644); err != nil {
			return nil, fmt.Errorf("write %s: %w", f.name, err)
		}
	}

	return &Result{
		Dir:               absDir,
		Metadata:          meta,
		PagerAlert:        jamCase.PagerAlert,
		ObservableSymptom: jamCase.ObservableSymptom,
		SocraticRules:     jamCase.SocraticRules,
		Invariants:        jamCase.Invariants,
	}, nil
}

func writeRegularFileNoFollow(dest string, data []byte, perm os.FileMode) error {
	if st, err := os.Lstat(dest); err == nil {
		if st.IsDir() {
			return fmt.Errorf("cannot overwrite directory %s", dest)
		}
		if rmErr := os.Remove(dest); rmErr != nil {
			return rmErr
		}
	} else if !errors.Is(err, os.ErrNotExist) {
		return err
	}
	f, err := os.OpenFile(dest, os.O_WRONLY|os.O_CREATE|os.O_EXCL, perm)
	if err != nil {
		return err
	}
	_, wErr := f.Write(data)
	cErr := f.Close()
	if wErr != nil {
		return wErr
	}
	return cErr
}

func renderLabMarkdown(pack *catalog.Pack, c *catalog.JamCase, caseNum int, wsFile, testFile, absDir string) string {
	var b strings.Builder
	fmt.Fprintf(&b, "# FTL Practical Lab · %s (Case %d · %s: %s)\n\n", pack.Title, caseNum, c.Tier, c.Title)
	fmt.Fprintf(&b, "- **Course Lab:** %s\n", pack.URL)
	fmt.Fprintf(&b, "- **Tier:** %s (`%s`)\n", c.Tier, c.ID)
	fmt.Fprintf(&b, "- **Implementation Target:** `%s`\n", wsFile)
	fmt.Fprintf(&b, "- **Check file** `%s`. Leave it as supplied so `ftl verify` can compare it with the original.\n\n", testFile)
	b.WriteString("## Production Scenario\n\n")
	b.WriteString(strings.TrimSpace(c.PagerAlert) + "\n\n")
	b.WriteString("## Observable Symptom\n\n")
	b.WriteString(strings.TrimSpace(c.ObservableSymptom) + "\n\n")
	b.WriteString("## Invariants Checked by `ftl verify`\n\n")
	for _, inv := range c.Invariants {
		fmt.Fprintf(&b, "- %s\n", inv)
	}
	b.WriteString("\n## Lab Rules\n\n")
	for i, r := range c.SocraticRules {
		fmt.Fprintf(&b, "%d. %s\n", i+1, r)
	}
	b.WriteString("\n## Verify Your Implementation\n\n```sh\n")
	fmt.Fprintf(&b, "ftl verify --dir %s\n```\n", QuoteDir(absDir))
	return b.String()
}

func FormatHuman(res *Result) string {
	var b strings.Builder
	fmt.Fprintf(&b, "=== FTL PRACTICAL LAB · %s (%s · %s) ===\n",
		res.Metadata.CourseTitle, strings.ToUpper(res.Metadata.CaseID), res.Metadata.CaseTier)
	fmt.Fprintf(&b, "Lab Title: %s\n", res.Metadata.CaseTitle)
	fmt.Fprintf(&b, "Course:    %s\n", res.Metadata.CourseURL)
	fmt.Fprintf(&b, "Workspace: %s\n\n", res.Dir)
	b.WriteString("SCENARIO BRIEF:\n")
	fmt.Fprintf(&b, "  %s\n\n", strings.TrimSpace(res.PagerAlert))
	b.WriteString("OBSERVABLE SYMPTOM:\n")
	fmt.Fprintf(&b, "  %s\n\n", strings.TrimSpace(res.ObservableSymptom))
	b.WriteString("LAB RULES:\n")
	for i, r := range res.SocraticRules {
		fmt.Fprintf(&b, "  %d. %s\n", i+1, r)
	}
	fmt.Fprintf(&b, "\nFiles materialized: %s (edit this), %s (SHA-256 locked), JAM.md\n", res.Metadata.WorkspaceFile, res.Metadata.TestFile)
	fmt.Fprintf(&b, "Next step:          ftl verify --dir %s\n", QuoteDir(res.Dir))
	return b.String()
}
