// Package packs implements `ftl packs`: it explains what the core binary
// embeds (3-part packs) and stages the remaining 23 catalog
// courses as opt-in local packs under $FTL_HOME/packs/<slug>.
//
// Security invariant: the embedded packs are immutable. Nothing under
// $FTL_HOME/packs may shadow or replace an embedded slug.
package packs

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

// Options configures `ftl packs`.
type Options struct {
	Action  string // "status" (default), "pull", "list"
	Slug    string // optional slug for pull
	All     bool   // --all for pull
	DryRun  bool
	FromDir string // optional local pack directory to import into $FTL_HOME/packs/<slug>
	RepoDir string // optional local free-to-learn repo path
	HomeDir string // optional FTL_HOME override
	AsJSON  bool
}

const (
	ManifestFilename = "manifest.json"
	PackFilename     = "pack.json"
	importedSubdir   = "pack"

	maxImportFiles = 2000
	maxImportBytes = 64 << 20

	StatusAlreadyEmbedded = "ALREADY_EMBEDDED"
	StatusDryRun          = "DRY_RUN"
	StatusInstalled       = "INSTALLED"
	StatusUpdated         = "UPDATED"

	TagEmbedded  = "[EMBEDDED · 3-Part CLI]"
	TagInstalled = "[OPT-IN · Installed]"
	TagOptIn     = "[OPT-IN · Browser/Project]"
)

// Run is the `ftl packs` command body. It returns a process exit code
// (0 success, 1 runtime error, 2 usage error).
func Run(assets fs.FS, opts Options, stdout, stderr io.Writer) int {
	action := strings.ToLower(strings.TrimSpace(opts.Action))
	var (
		v   any
		h   string
		err error
	)
	switch action {
	case "", "status":
		var st *StatusReport
		st, err = BuildStatus(assets, opts)
		if err == nil {
			v, h = st, FormatStatusHuman(st)
		}
	case "list":
		var ls *ListReport
		ls, err = BuildList(assets, opts)
		if err == nil {
			v, h = ls, FormatListHuman(ls)
		}
	case "pull":
		var pr *PullReport
		pr, err = Pull(assets, opts)
		if err == nil {
			v, h = pr, FormatPullHuman(pr)
		}
	default:
		fmt.Fprintf(stderr, "ftl packs: unknown action %q (use status, list, or pull)\n", opts.Action)
		return 2
	}
	if err != nil {
		var ue *usageError
		fmt.Fprintf(stderr, "ftl packs: %v\n", err)
		if errors.As(err, &ue) {
			return 2
		}
		return 1
	}
	if opts.AsJSON {
		b, mErr := json.MarshalIndent(v, "", "  ")
		if mErr != nil {
			fmt.Fprintf(stderr, "ftl packs: %v\n", mErr)
			return 1
		}
		fmt.Fprintln(stdout, string(b))
		return 0
	}
	fmt.Fprint(stdout, h)
	return 0
}

type usageError struct{ msg string }

func (e *usageError) Error() string { return e.msg }

// =========================================================================
// Shared helpers
// =========================================================================

func resolveCacheDir(homeDir string) (string, error) {
	dir, err := progress.ResolveDir(homeDir)
	if err != nil {
		return "", err
	}
	return filepath.Join(dir, "packs"), nil
}

func embeddedSlugs(assets fs.FS) (map[string]bool, error) {
	matches, err := fs.Glob(assets, "packs/*/pack.json")
	if err != nil {
		return nil, err
	}
	out := make(map[string]bool, len(matches))
	for _, m := range matches {
		out[path.Base(path.Dir(m))] = true
	}
	return out, nil
}

// InstalledPack is one opt-in pack staged under the cache directory.
type InstalledPack struct {
	Slug        string `json:"slug"`
	Title       string `json:"title"`
	Format      string `json:"format"`
	InstalledAt string `json:"installed_at"`
	Source      string `json:"source"`
	FileCount   int    `json:"file_count"`
	Path        string `json:"path"`
}

// Manifest is written to $FTL_HOME/packs/<slug>/manifest.json.
type Manifest struct {
	SchemaVersion int            `json:"schema_version"`
	Slug          string         `json:"slug"`
	Title         string         `json:"title"`
	Format        string         `json:"format"`
	URL           string         `json:"url"`
	LocalRepoPath string         `json:"local_repo_path,omitempty"`
	InstalledAt   string         `json:"installed_at"`
	Source        string         `json:"source"`
	Files         []ImportedFile `json:"files,omitempty"`
	RejectedFiles []RejectedFile `json:"rejected_files,omitempty"`
}

// ImportedFile records one learner-safe file copied by `--from`.
type ImportedFile struct {
	Path   string `json:"path"`
	Bytes  int64  `json:"bytes"`
	SHA256 string `json:"sha256"`
}

// RejectedFile records a file `--from` refused to copy.
type RejectedFile struct {
	Path   string `json:"path"`
	Reason string `json:"reason"`
}

// scanInstalled lists valid opt-in manifests. Directories named after an
// embedded slug are reported separately and never treated as installed.
func scanInstalled(cacheDir string, embedded map[string]bool) (installed []InstalledPack, ignored []string) {
	entries, err := os.ReadDir(cacheDir)
	if err != nil {
		return nil, nil
	}
	for _, e := range entries {
		name := e.Name()
		if e.Type()&os.ModeSymlink != 0 || !e.IsDir() {
			continue
		}
		if embedded[name] {
			ignored = append(ignored, name)
			continue
		}
		entry, ok := catalog.LookupCatalogCourse(name)
		if !ok || entry.Slug != name || entry.EmbeddedPack {
			continue
		}
		mp := filepath.Join(cacheDir, name, ManifestFilename)
		st, err := os.Lstat(mp)
		if err != nil || !st.Mode().IsRegular() {
			continue
		}
		raw, err := os.ReadFile(mp)
		if err != nil {
			continue
		}
		var m Manifest
		if json.Unmarshal(raw, &m) != nil || m.Slug != name {
			continue
		}
		installed = append(installed, InstalledPack{
			Slug: m.Slug, Title: m.Title, Format: m.Format, InstalledAt: m.InstalledAt,
			Source: m.Source, FileCount: len(m.Files), Path: filepath.Join(cacheDir, name),
		})
	}
	sort.Slice(installed, func(i, j int) bool { return installed[i].Slug < installed[j].Slug })
	return installed, ignored
}

// =========================================================================
// status
// =========================================================================

// PackSize is the embedded footprint of one pack.
type PackSize struct {
	Slug     string `json:"slug"`
	Files    int    `json:"files"`
	RawBytes int64  `json:"raw_bytes"`
}

// StatusReport answers "what does the binary carry, and what is opt-in?".
type StatusReport struct {
	EmbeddedPackCount     int    `json:"embedded_pack_count"`
	CatalogTotalCourses   int    `json:"catalog_total_courses"`
	OptInCatalogCourses   int    `json:"opt_in_catalog_courses"`
	EmbeddedFileCount     int    `json:"embedded_file_count"`
	EmbeddedRawBytes      int64  `json:"embedded_raw_bytes"`
	EmbeddedGzipBytes     int64  `json:"embedded_gzip_bytes"`
	BinaryBytes           int64  `json:"binary_bytes"`
	BinaryPath            string `json:"binary_path,omitempty"`
	BinaryNote            string `json:"binary_note,omitempty"`
	ProjectedAllRawBytes  int64  `json:"projected_all_raw_bytes"`
	ProjectedAllGzipBytes int64  `json:"projected_all_gzip_bytes"`
	// Compatibility estimates for clients that ask about the original 43 public courses.
	ProjectedAll43RawBytes   int64           `json:"projected_all_43_raw_bytes"`
	ProjectedAll43GzipBytes  int64           `json:"projected_all_43_gzip_bytes"`
	ProjectionMethod         string          `json:"projection_method"`
	CacheDir                 string          `json:"cache_dir"`
	InstalledOptInPacks      []InstalledPack `json:"installed_opt_in_packs"`
	IgnoredShadowDirectories []string        `json:"ignored_shadow_directories,omitempty"`
	PerPack                  []PackSize      `json:"per_pack"`
}

// MeasureEmbedded walks packs/ in assets and returns raw and gzip byte totals.
func MeasureEmbedded(assets fs.FS) (raw, gz int64, files int, perPack []PackSize, err error) {
	var buf bytes.Buffer
	zw, err := gzip.NewWriterLevel(&buf, gzip.BestCompression)
	if err != nil {
		return 0, 0, 0, nil, err
	}
	sizes := map[string]*PackSize{}
	walkErr := fs.WalkDir(assets, "packs", func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			return nil
		}
		b, err := fs.ReadFile(assets, p)
		if err != nil {
			return err
		}
		if _, err := zw.Write(b); err != nil {
			return err
		}
		raw += int64(len(b))
		files++
		parts := strings.SplitN(p, "/", 3)
		if len(parts) >= 2 {
			ps := sizes[parts[1]]
			if ps == nil {
				ps = &PackSize{Slug: parts[1]}
				sizes[parts[1]] = ps
			}
			ps.Files++
			ps.RawBytes += int64(len(b))
		}
		return nil
	})
	if walkErr != nil {
		return 0, 0, 0, nil, fmt.Errorf("walk embedded packs: %w", walkErr)
	}
	if err := zw.Close(); err != nil {
		return 0, 0, 0, nil, err
	}
	for _, ps := range sizes {
		perPack = append(perPack, *ps)
	}
	sort.Slice(perPack, func(i, j int) bool { return perPack[i].Slug < perPack[j].Slug })
	return raw, int64(buf.Len()), files, perPack, nil
}

// BuildStatus computes the sizing report.
func BuildStatus(assets fs.FS, opts Options) (*StatusReport, error) {
	embedded, err := embeddedSlugs(assets)
	if err != nil {
		return nil, err
	}
	raw, gz, files, perPack, err := MeasureEmbedded(assets)
	if err != nil {
		return nil, err
	}
	all := catalog.AllCatalogCourses()
	optIn := 0
	for _, c := range all {
		if !embedded[c.Slug] {
			optIn++
		}
	}
	cacheDir, err := resolveCacheDir(opts.HomeDir)
	if err != nil {
		return nil, err
	}
	installed, ignored := scanInstalled(cacheDir, embedded)
	if installed == nil {
		installed = []InstalledPack{}
	}

	rep := &StatusReport{
		EmbeddedPackCount:        len(embedded),
		CatalogTotalCourses:      len(all),
		OptInCatalogCourses:      optIn,
		EmbeddedFileCount:        files,
		EmbeddedRawBytes:         raw,
		EmbeddedGzipBytes:        gz,
		ProjectionMethod:         fmt.Sprintf("average embedded pack size × %d catalog courses", len(all)),
		CacheDir:                 cacheDir,
		InstalledOptInPacks:      installed,
		IgnoredShadowDirectories: ignored,
		PerPack:                  perPack,
	}
	if n := int64(len(embedded)); n > 0 {
		total := int64(len(all))
		rep.ProjectedAllRawBytes = raw * total / n
		rep.ProjectedAll43RawBytes = raw * 43 / n
		rep.ProjectedAllGzipBytes = gz * total / n
		rep.ProjectedAll43GzipBytes = gz * 43 / n
	}
	if exe, exeErr := os.Executable(); exeErr == nil {
		base := filepath.Base(exe)
		if strings.HasSuffix(base, ".test") || strings.HasSuffix(base, ".test.exe") {
			rep.BinaryNote = "running under `go test`; build ftl (make build) to measure the shipped binary"
		} else if st, stErr := os.Stat(exe); stErr == nil {
			rep.BinaryBytes = st.Size()
			rep.BinaryPath = exe
		}
	} else {
		rep.BinaryNote = "executable path unavailable: " + exeErr.Error()
	}
	return rep, nil
}

// HumanBytes renders n as B / KiB / MiB.
func HumanBytes(n int64) string {
	switch {
	case n >= 1<<20:
		return fmt.Sprintf("%.2f MiB", float64(n)/float64(1<<20))
	case n >= 1<<10:
		return fmt.Sprintf("%.1f KiB", float64(n)/float64(1<<10))
	default:
		return fmt.Sprintf("%d B", n)
	}
}

// FormatStatusHuman explains the sizing trade-off in plain language.
func FormatStatusHuman(r *StatusReport) string {
	var b strings.Builder
	b.WriteString("=== FTL PACKS · WHAT THE BINARY CARRIES ===\n")
	binary := "not measured (" + r.BinaryNote + ")"
	if r.BinaryBytes > 0 {
		binary = fmt.Sprintf("%s (%s)", HumanBytes(r.BinaryBytes), r.BinaryPath)
	}
	fmt.Fprintf(&b, "Binary:            %s\n", binary)
	fmt.Fprintf(&b, "Embedded packs:    %d of %d catalog courses · %d files\n", r.EmbeddedPackCount, r.CatalogTotalCourses, r.EmbeddedFileCount)
	fmt.Fprintf(&b, "Pack assets:       %s raw · %s gzipped\n", HumanBytes(r.EmbeddedRawBytes), HumanBytes(r.EmbeddedGzipBytes))
	fmt.Fprintf(&b, "If all %d embedded: ~%s raw · ~%s gzipped\n\n", r.CatalogTotalCourses,
		HumanBytes(r.ProjectedAllRawBytes), HumanBytes(r.ProjectedAllGzipBytes))

	b.WriteString("Why are some courses opt-in?\n")
	fmt.Fprintf(&b, "  The %d embedded courses are full 3-part offline terminal packs\n", r.EmbeddedPackCount)
	b.WriteString("  (learn modules, Part A exam, locked Part B labs, Part C design).\n")
	fmt.Fprintf(&b, "  The other %d are browser or GitHub-project courses, so they stay\n", r.OptInCatalogCourses)
	b.WriteString("  opt-in: `ftl packs pull <slug>` stages them locally and adds\n")
	b.WriteString("  0 B to the core static binary.\n\n")

	fmt.Fprintf(&b, "Cache directory:   %s\n", r.CacheDir)
	if len(r.InstalledOptInPacks) == 0 {
		b.WriteString("Installed opt-in:  none (try `ftl packs list`, then `ftl packs pull <slug>`)\n")
	} else {
		fmt.Fprintf(&b, "Installed opt-in:  %d\n", len(r.InstalledOptInPacks))
		for _, p := range r.InstalledOptInPacks {
			fmt.Fprintf(&b, "  - %-28s %s (installed %s)\n", p.Slug, p.Title, p.InstalledAt)
		}
	}
	if len(r.IgnoredShadowDirectories) > 0 {
		fmt.Fprintf(&b, "Ignored:           %s (embedded packs cannot be overridden from the cache)\n", strings.Join(r.IgnoredShadowDirectories, ", "))
	}
	return b.String()
}

// =========================================================================
// list
// =========================================================================

// ListEntry is one catalog course in `ftl packs list`.
type ListEntry struct {
	Order     int    `json:"order"`
	Slug      string `json:"slug"`
	Title     string `json:"title"`
	Format    string `json:"format"`
	URL       string `json:"url"`
	Tag       string `json:"tag"`
	Embedded  bool   `json:"embedded"`
	Installed bool   `json:"installed"`
}

// ListReport groups all courses by availability.
type ListReport struct {
	CatalogTotalCourses int         `json:"catalog_total_courses"`
	EmbeddedCount       int         `json:"embedded_count"`
	InstalledCount      int         `json:"installed_count"`
	OptInCount          int         `json:"opt_in_count"`
	CacheDir            string      `json:"cache_dir"`
	Courses             []ListEntry `json:"courses"`
}

// BuildList tags every catalog course as embedded, installed opt-in, or available opt-in.
func BuildList(assets fs.FS, opts Options) (*ListReport, error) {
	embedded, err := embeddedSlugs(assets)
	if err != nil {
		return nil, err
	}
	cacheDir, err := resolveCacheDir(opts.HomeDir)
	if err != nil {
		return nil, err
	}
	installed, _ := scanInstalled(cacheDir, embedded)
	isInstalled := make(map[string]bool, len(installed))
	for _, p := range installed {
		isInstalled[p.Slug] = true
	}
	rep := &ListReport{CacheDir: cacheDir}
	for _, c := range catalog.AllCatalogCourses() {
		e := ListEntry{Order: c.Order, Slug: c.Slug, Title: c.Title, Format: c.Format, URL: c.URL}
		switch {
		case embedded[c.Slug]:
			e.Embedded, e.Tag = true, TagEmbedded
			rep.EmbeddedCount++
		case isInstalled[c.Slug]:
			e.Installed, e.Tag = true, TagInstalled
			rep.InstalledCount++
			rep.OptInCount++
		default:
			e.Tag = TagOptIn
			rep.OptInCount++
		}
		rep.Courses = append(rep.Courses, e)
	}
	rep.CatalogTotalCourses = len(rep.Courses)
	return rep, nil
}

// FormatListHuman prints the grouped catalog.
func FormatListHuman(r *ListReport) string {
	var b strings.Builder
	fmt.Fprintf(&b, "=== FTL PACKS · %d COURSES ===\n", r.CatalogTotalCourses)
	groups := []struct {
		tag   string
		title string
	}{
		{TagEmbedded, fmt.Sprintf("Embedded in the binary (%d)", r.EmbeddedCount)},
		{TagInstalled, fmt.Sprintf("Opt-in, installed locally (%d)", r.InstalledCount)},
		{TagOptIn, fmt.Sprintf("Opt-in, available via `ftl packs pull <slug>` (%d)", r.OptInCount-r.InstalledCount)},
	}
	for _, g := range groups {
		fmt.Fprintf(&b, "\n%s\n", g.title)
		n := 0
		for _, c := range r.Courses {
			if c.Tag != g.tag {
				continue
			}
			n++
			fmt.Fprintf(&b, "  %2d. %-27s %s %s\n", c.Order, c.Slug, c.Tag, c.Title)
		}
		if n == 0 {
			b.WriteString("  (none)\n")
		}
	}
	return b.String()
}

// =========================================================================
// pull
// =========================================================================

// PullResult is the outcome for one slug.
type PullResult struct {
	Slug          string         `json:"slug"`
	Title         string         `json:"title"`
	Status        string         `json:"status"`
	DownloadBytes int64          `json:"download_bytes"`
	TargetDir     string         `json:"target_dir,omitempty"`
	ManifestPath  string         `json:"manifest_path,omitempty"`
	Manifest      *Manifest      `json:"manifest,omitempty"`
	Message       string         `json:"message"`
	RejectedFiles []RejectedFile `json:"rejected_files,omitempty"`
}

// PullReport aggregates one or many pull results.
type PullReport struct {
	DryRun   bool         `json:"dry_run"`
	CacheDir string       `json:"cache_dir"`
	Results  []PullResult `json:"results"`
}

var slugRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,63}$`)

// ValidateSlug rejects traversal and anything that is not a plain catalog slug.
func ValidateSlug(raw string) (string, error) {
	s := strings.ToLower(strings.TrimSpace(raw))
	if s == "" {
		return "", &usageError{"a course slug or --all is required (see `ftl packs list`)"}
	}
	if strings.Contains(s, "..") || strings.ContainsAny(s, `/\`) || !slugRe.MatchString(s) {
		return "", fmt.Errorf("invalid course slug %q (letters, digits and dashes only)", raw)
	}
	return s, nil
}

// Pull stages opt-in packs. Embedded slugs always report ALREADY_EMBEDDED and are never written.
func Pull(assets fs.FS, opts Options) (*PullReport, error) {
	embedded, err := embeddedSlugs(assets)
	if err != nil {
		return nil, err
	}
	cacheDir, err := resolveCacheDir(opts.HomeDir)
	if err != nil {
		return nil, err
	}
	rep := &PullReport{DryRun: opts.DryRun, CacheDir: cacheDir}

	var targets []catalog.CatalogCourse
	if opts.All {
		if strings.TrimSpace(opts.Slug) != "" {
			return nil, &usageError{"pass either a slug or --all, not both"}
		}
		if strings.TrimSpace(opts.FromDir) != "" {
			return nil, &usageError{"--from imports one pack; it cannot be combined with --all"}
		}
		for _, c := range catalog.AllCatalogCourses() {
			if !embedded[c.Slug] && !c.EmbeddedPack {
				targets = append(targets, c)
			}
		}
	} else {
		slug, err := ValidateSlug(opts.Slug)
		if err != nil {
			return nil, err
		}
		entry, ok := catalog.LookupCatalogCourse(slug)
		if !ok {
			return nil, fmt.Errorf("unknown course %q (see `ftl packs list` for all courses)", slug)
		}
		targets = []catalog.CatalogCourse{*entry}
	}

	repoRoot := catalog.ResolveRepoRoot(opts.RepoDir)
	for _, c := range targets {
		if embedded[c.Slug] || c.EmbeddedPack {
			rep.Results = append(rep.Results, PullResult{
				Slug: c.Slug, Title: c.Title, Status: StatusAlreadyEmbedded,
				Message: "embedded and tamper-locked inside the ftl binary; 0 B to download and it cannot be overridden from " + cacheDir,
			})
			continue
		}
		res, err := pullOne(c, cacheDir, repoRoot, opts)
		if err != nil {
			return nil, fmt.Errorf("%s: %w", c.Slug, err)
		}
		rep.Results = append(rep.Results, *res)
	}
	return rep, nil
}

func pullOne(c catalog.CatalogCourse, cacheDir, repoRoot string, opts Options) (*PullResult, error) {
	target := filepath.Join(cacheDir, c.Slug)
	m := &Manifest{
		SchemaVersion: 1,
		Slug:          c.Slug,
		Title:         c.Title,
		Format:        c.Format,
		URL:           c.URL,
		LocalRepoPath: catalog.ResolveLocalCoursePath(repoRoot, c),
		InstalledAt:   time.Now().UTC().Format(time.RFC3339),
		Source:        "catalog",
	}
	res := &PullResult{
		Slug: c.Slug, Title: c.Title, TargetDir: target,
		ManifestPath: filepath.Join(target, ManifestFilename), Manifest: m,
	}

	var plan *importPlan
	if from := strings.TrimSpace(opts.FromDir); from != "" {
		p, err := planImport(from, c.Slug, cacheDir, target)
		if err != nil {
			return nil, err
		}
		plan = p
		m.Source = "local:" + p.root
		m.Files = p.files
		m.RejectedFiles = p.rejected
		res.RejectedFiles = p.rejected
		for _, f := range p.files {
			res.DownloadBytes += f.Bytes
		}
	}

	if opts.DryRun {
		res.Status = StatusDryRun
		res.Message = fmt.Sprintf("would stage %s (nothing written)", res.ManifestPath)
		return res, nil
	}

	existed, err := ensurePrivateDir(cacheDir, target)
	if err != nil {
		return nil, err
	}
	if plan != nil {
		if err := plan.copyInto(filepath.Join(target, importedSubdir)); err != nil {
			return nil, err
		}
	}
	b, err := json.MarshalIndent(m, "", "  ")
	if err != nil {
		return nil, err
	}
	if err := writeFileAtomic(res.ManifestPath, append(b, '\n')); err != nil {
		return nil, err
	}
	res.Status = StatusInstalled
	res.Message = "staged " + res.ManifestPath
	if existed {
		res.Status = StatusUpdated
		res.Message = "refreshed " + res.ManifestPath
	}
	return res, nil
}

// ensurePrivateDir creates cacheDir and target with 0700, refusing symlinks.
func ensurePrivateDir(cacheDir, target string) (existed bool, err error) {
	for _, d := range []string{filepath.Dir(cacheDir), cacheDir, target} {
		st, lerr := os.Lstat(d)
		if lerr == nil {
			if st.Mode()&os.ModeSymlink != 0 || !st.IsDir() {
				return false, fmt.Errorf("refusing symlinked or non-directory path %s", d)
			}
			if d == target {
				existed = true
			}
			continue
		}
		if !errors.Is(lerr, os.ErrNotExist) {
			return false, lerr
		}
		if err := os.MkdirAll(d, 0o700); err != nil {
			return false, err
		}
	}
	return existed, nil
}

func writeFileAtomic(dest string, data []byte) error {
	if st, err := os.Lstat(dest); err == nil && !st.Mode().IsRegular() {
		return fmt.Errorf("refusing to overwrite non-regular file %s", dest)
	}
	tmp, err := os.CreateTemp(filepath.Dir(dest), ".manifest-*.tmp")
	if err != nil {
		return err
	}
	tmpName := tmp.Name()
	defer os.Remove(tmpName)
	if err := tmp.Chmod(0o600); err != nil {
		tmp.Close()
		return err
	}
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return os.Rename(tmpName, dest)
}

// ---- --from <dir> import ------------------------------------------------

type importPlan struct {
	root     string
	files    []ImportedFile
	rejected []RejectedFile
}

// localPackJSON is the opt-in pack descriptor expected at <from>/pack.json.
type localPackJSON struct {
	Slug  string `json:"slug"`
	Title string `json:"title"`
	Files []struct {
		Path   string `json:"path"`
		SHA256 string `json:"sha256"`
	} `json:"files"`
	Cases []struct {
		TestFile   string `json:"test_file"`
		TestSHA256 string `json:"test_sha256"`
	} `json:"cases"`
}

func blockedName(rel string) string {
	lower := strings.ToLower(rel)
	for _, seg := range strings.Split(filepath.ToSlash(lower), "/") {
		if strings.HasPrefix(seg, ".") {
			return "dotfiles and hidden configuration files are never copied into learner packs"
		}
	}
	switch {
	case strings.Contains(lower, "reference_solution"):
		return "reference solutions are never copied into learner packs"
	case strings.Contains(lower, "part_a_grading"), strings.Contains(lower, "answer_key"):
		return "answer keys are never copied into learner packs"
	case strings.HasSuffix(lower, ".pem"), strings.HasSuffix(lower, ".key"):
		return "private keys are never copied into learner packs"
	}
	return ""
}

func safeRel(rel string) bool {
	if rel == "" || filepath.IsAbs(rel) || strings.HasPrefix(rel, "/") {
		return false
	}
	for _, seg := range strings.Split(filepath.ToSlash(rel), "/") {
		if seg == ".." || seg == "" {
			return false
		}
	}
	return true
}

func digestFile(p string) (string, int64, error) {
	f, err := os.Open(p)
	if err != nil {
		return "", 0, err
	}
	defer f.Close()
	h := sha256.New()
	n, err := io.Copy(h, f)
	if err != nil {
		return "", 0, err
	}
	return hex.EncodeToString(h.Sum(nil)), n, nil
}

func pathsOverlap(a, b string) bool {
	ca, cb := filepath.Clean(a), filepath.Clean(b)
	if ca == cb {
		return true
	}
	sep := string(filepath.Separator)
	return strings.HasPrefix(ca, cb+sep) || strings.HasPrefix(cb, ca+sep)
}

func planImport(from, slug, cacheDir, target string) (*importPlan, error) {
	root, err := filepath.Abs(from)
	if err != nil {
		return nil, err
	}
	if absCache, cErr := filepath.Abs(cacheDir); cErr == nil && pathsOverlap(root, absCache) {
		return nil, fmt.Errorf("--from %s overlaps pack cache directory %s", from, absCache)
	}
	if absTarget, tErr := filepath.Abs(target); tErr == nil && pathsOverlap(root, absTarget) {
		return nil, fmt.Errorf("--from %s overlaps destination directory %s", from, absTarget)
	}
	st, err := os.Lstat(root)
	if err != nil {
		return nil, fmt.Errorf("--from %s: %w", from, err)
	}
	if st.Mode()&os.ModeSymlink != 0 || !st.IsDir() {
		return nil, fmt.Errorf("--from %s must be a real directory (symlinks refused)", from)
	}
	packPath := filepath.Join(root, PackFilename)
	pst, err := os.Lstat(packPath)
	if err != nil || !pst.Mode().IsRegular() {
		return nil, fmt.Errorf("--from %s has no regular %s", from, PackFilename)
	}
	raw, err := os.ReadFile(packPath)
	if err != nil {
		return nil, err
	}
	var pj localPackJSON
	if err := json.Unmarshal(raw, &pj); err != nil {
		return nil, fmt.Errorf("invalid %s: %w", PackFilename, err)
	}
	if strings.TrimSpace(pj.Slug) != slug {
		return nil, fmt.Errorf("%s slug %q does not match requested %q", PackFilename, pj.Slug, slug)
	}

	expected := map[string]string{}
	addDigest := func(rel, sum string) error {
		if rel == "" {
			return nil
		}
		if !safeRel(rel) {
			return fmt.Errorf("%s lists unsafe path %q", PackFilename, rel)
		}
		if sum == "" {
			return fmt.Errorf("%s lists %q without a sha256 digest", PackFilename, rel)
		}
		expected[filepath.ToSlash(filepath.Clean(rel))] = strings.ToLower(sum)
		return nil
	}
	for _, f := range pj.Files {
		if err := addDigest(f.Path, f.SHA256); err != nil {
			return nil, err
		}
	}
	for _, c := range pj.Cases {
		if c.TestFile != "" {
			if err := addDigest(c.TestFile, c.TestSHA256); err != nil {
				return nil, err
			}
		}
	}

	plan := &importPlan{root: root}
	var total int64
	walkErr := filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if p == root {
			return nil
		}
		rel, err := filepath.Rel(root, p)
		if err != nil {
			return err
		}
		rel = filepath.ToSlash(rel)
		if d.IsDir() {
			if d.Name() == ".git" || d.Name() == "node_modules" {
				return filepath.SkipDir
			}
			if d.Type()&os.ModeSymlink != 0 {
				plan.rejected = append(plan.rejected, RejectedFile{Path: rel, Reason: "symlink"})
				return filepath.SkipDir
			}
			return nil
		}
		if d.Type()&os.ModeSymlink != 0 {
			plan.rejected = append(plan.rejected, RejectedFile{Path: rel, Reason: "symlink"})
			return nil
		}
		if !d.Type().IsRegular() {
			plan.rejected = append(plan.rejected, RejectedFile{Path: rel, Reason: "not a regular file"})
			return nil
		}
		if reason := blockedName(rel); reason != "" {
			plan.rejected = append(plan.rejected, RejectedFile{Path: rel, Reason: reason})
			return nil
		}
		if rel == ManifestFilename {
			plan.rejected = append(plan.rejected, RejectedFile{Path: rel, Reason: "reserved file name"})
			return nil
		}
		sum, n, err := digestFile(p)
		if err != nil {
			return err
		}
		if want, ok := expected[rel]; ok && want != sum {
			return fmt.Errorf("sha256 mismatch for %s: %s lists %s, file is %s", rel, PackFilename, want, sum)
		}
		total += n
		if len(plan.files)+1 > maxImportFiles || total > maxImportBytes {
			return fmt.Errorf("--from pack exceeds import limits (%d files / %s)", maxImportFiles, HumanBytes(maxImportBytes))
		}
		plan.files = append(plan.files, ImportedFile{Path: rel, Bytes: n, SHA256: sum})
		return nil
	})
	if walkErr != nil {
		return nil, walkErr
	}
	seen := make(map[string]bool, len(plan.files))
	for _, f := range plan.files {
		seen[f.Path] = true
	}
	for rel := range expected {
		if !seen[rel] {
			return nil, fmt.Errorf("%s lists %s but it is missing, blocked, or a symlink", PackFilename, rel)
		}
	}
	return plan, nil
}

// copyInto stages the planned files into a temporary directory first, re-checking
// digests so a file swapped after planning is refused, then atomically swaps it in.
func (p *importPlan) copyInto(dest string) error {
	parent := filepath.Dir(dest)
	stageDir, err := os.MkdirTemp(parent, ".import-stage-*")
	if err != nil {
		return err
	}
	defer os.RemoveAll(stageDir)
	if err := os.Chmod(stageDir, 0o700); err != nil {
		return err
	}
	for _, f := range p.files {
		src := filepath.Join(p.root, filepath.FromSlash(f.Path))
		st, err := os.Lstat(src)
		if err != nil || !st.Mode().IsRegular() {
			return fmt.Errorf("source file %s changed during import", f.Path)
		}
		data, err := os.ReadFile(src)
		if err != nil {
			return err
		}
		sum := sha256.Sum256(data)
		if hex.EncodeToString(sum[:]) != f.SHA256 {
			return fmt.Errorf("source file %s changed during import", f.Path)
		}
		out := filepath.Join(stageDir, filepath.FromSlash(f.Path))
		if err := os.MkdirAll(filepath.Dir(out), 0o700); err != nil {
			return err
		}
		if err := os.WriteFile(out, data, 0o600); err != nil {
			return err
		}
	}
	backupDir := dest + ".old"
	_ = os.RemoveAll(backupDir)
	hadDest := false
	if _, err := os.Lstat(dest); err == nil {
		if err := os.Rename(dest, backupDir); err != nil {
			return err
		}
		hadDest = true
	}
	if err := os.Rename(stageDir, dest); err != nil {
		if hadDest {
			_ = os.Rename(backupDir, dest)
		}
		return err
	}
	if hadDest {
		_ = os.RemoveAll(backupDir)
	}
	return nil
}

// FormatPullHuman prints one line per pulled slug.
func FormatPullHuman(r *PullReport) string {
	var b strings.Builder
	title := "=== FTL PACKS PULL ==="
	if r.DryRun {
		title = "=== FTL PACKS PULL (dry run: nothing written) ==="
	}
	b.WriteString(title + "\n")
	for _, res := range r.Results {
		fmt.Fprintf(&b, "  %-18s %-27s %s\n", res.Status, res.Slug, res.Message)
		if res.Manifest != nil && res.Manifest.LocalRepoPath != "" {
			fmt.Fprintf(&b, "  %-18s %-27s local course: %s\n", "", "", res.Manifest.LocalRepoPath)
		}
		if n := len(res.Manifest.filesOrNil()); n > 0 {
			fmt.Fprintf(&b, "  %-18s %-27s %d learner-safe files (%s)\n", "", "", n, HumanBytes(res.DownloadBytes))
		}
		for _, rj := range res.RejectedFiles {
			fmt.Fprintf(&b, "  %-18s %-27s skipped %s: %s\n", "", "", rj.Path, rj.Reason)
		}
	}
	return b.String()
}

func (m *Manifest) filesOrNil() []ImportedFile {
	if m == nil {
		return nil
	}
	return m.Files
}
