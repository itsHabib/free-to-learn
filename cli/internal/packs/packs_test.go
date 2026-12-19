package packs

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
)

func runJSON[T any](t *testing.T, opts Options) (T, int, string) {
	t.Helper()
	opts.AsJSON = true
	var out, errBuf bytes.Buffer
	rc := Run(ftl.Assets, opts, &out, &errBuf)
	var v T
	if rc == 0 {
		if err := json.Unmarshal(out.Bytes(), &v); err != nil {
			t.Fatalf("decode %q output: %v\n%s", opts.Action, err, out.String())
		}
	}
	return v, rc, errBuf.String()
}

func listFiles(t *testing.T, root string) []string {
	t.Helper()
	var files []string
	_ = filepath.Walk(root, func(p string, info os.FileInfo, err error) error {
		if err == nil && p != root {
			files = append(files, p)
		}
		return nil
	})
	return files
}

func TestStatusJSONByteMetrics(t *testing.T) {
	home := t.TempDir()
	st, rc, stderr := runJSON[StatusReport](t, Options{HomeDir: home})
	if rc != 0 {
		t.Fatalf("rc=%d stderr=%s", rc, stderr)
	}
	if st.EmbeddedPackCount != 22 || st.CatalogTotalCourses != 46 || st.OptInCatalogCourses != 24 {
		t.Fatalf("counts = %d/%d/%d", st.EmbeddedPackCount, st.CatalogTotalCourses, st.OptInCatalogCourses)
	}
	if st.EmbeddedRawBytes <= 1_000_000 || st.EmbeddedGzipBytes <= 0 || st.EmbeddedGzipBytes >= st.EmbeddedRawBytes {
		t.Fatalf("bytes raw=%d gzip=%d", st.EmbeddedRawBytes, st.EmbeddedGzipBytes)
	}
	if st.ProjectedAllRawBytes <= st.EmbeddedRawBytes || st.ProjectedAllGzipBytes <= st.EmbeddedGzipBytes {
		t.Fatalf("projection raw=%d gzip=%d", st.ProjectedAllRawBytes, st.ProjectedAllGzipBytes)
	}
	if st.ProjectedAllRawBytes != st.EmbeddedRawBytes*46/22 || st.ProjectedAllGzipBytes != st.EmbeddedGzipBytes*46/22 ||
		st.ProjectedAll43RawBytes != st.EmbeddedRawBytes*43/22 || st.ProjectedAll43GzipBytes != st.EmbeddedGzipBytes*43/22 {
		t.Fatal("unexpected catalog or compatibility projection")
	}
	if len(st.PerPack) != 22 {
		t.Fatalf("per_pack = %d entries", len(st.PerPack))
	}
	var sum int64
	for _, p := range st.PerPack {
		sum += p.RawBytes
	}
	if sum != st.EmbeddedRawBytes {
		t.Fatalf("per-pack sum %d != total %d", sum, st.EmbeddedRawBytes)
	}
	t.Logf("embedded: %d files, raw %s, gzip %s; projected all: raw %s, gzip %s",
		st.EmbeddedFileCount, HumanBytes(st.EmbeddedRawBytes), HumanBytes(st.EmbeddedGzipBytes),
		HumanBytes(st.ProjectedAllRawBytes), HumanBytes(st.ProjectedAllGzipBytes))
	if st.CacheDir != filepath.Join(home, "packs") {
		t.Fatalf("cache_dir = %s", st.CacheDir)
	}
	if st.BinaryBytes != 0 || st.BinaryNote == "" {
		t.Fatalf("under go test binary_bytes should fall back cleanly: %d %q", st.BinaryBytes, st.BinaryNote)
	}
	if len(st.InstalledOptInPacks) != 0 {
		t.Fatalf("fresh home should have no installed packs: %v", st.InstalledOptInPacks)
	}

	var out, errBuf bytes.Buffer
	if rc := Run(ftl.Assets, Options{Action: "status", HomeDir: home}, &out, &errBuf); rc != 0 {
		t.Fatalf("human rc=%d", rc)
	}
	for _, want := range []string{"22 of 46", "MiB raw", "gzipped", "Why are some courses opt-in?", "ftl packs pull", "0 B"} {
		if !strings.Contains(out.String(), want) {
			t.Fatalf("human status missing %q:\n%s", want, out.String())
		}
	}
}

func TestPullEmbeddedSlugIsAlreadyEmbedded(t *testing.T) {
	home := t.TempDir()
	for _, slug := range []string{"tiny-gpu", "TINY-GPU", "raft-consensus-lab"} {
		rep, rc, stderr := runJSON[PullReport](t, Options{Action: "pull", Slug: slug, HomeDir: home})
		if rc != 0 {
			t.Fatalf("%s rc=%d stderr=%s", slug, rc, stderr)
		}
		if len(rep.Results) != 1 || rep.Results[0].Status != StatusAlreadyEmbedded || rep.Results[0].DownloadBytes != 0 {
			t.Fatalf("%s pull = %+v", slug, rep.Results)
		}
	}
	// Even with --from, an embedded slug is never staged.
	from := t.TempDir()
	_ = os.WriteFile(filepath.Join(from, "pack.json"), []byte(`{"slug":"tiny-gpu"}`), 0o600)
	rep, rc, _ := runJSON[PullReport](t, Options{Action: "pull", Slug: "tiny-gpu", FromDir: from, HomeDir: home})
	if rc != 0 || rep.Results[0].Status != StatusAlreadyEmbedded {
		t.Fatalf("--from embedded = rc %d %+v", rc, rep.Results)
	}
	var human, humanErr bytes.Buffer
	if rc := Run(ftl.Assets, Options{Action: "pull", Slug: "tiny-gpu", HomeDir: home}, &human, &humanErr); rc != 0 || !strings.Contains(human.String(), StatusAlreadyEmbedded) {
		t.Fatalf("human pull = rc %d %q %q", rc, human.String(), humanErr.String())
	}
	if files := listFiles(t, home); len(files) != 0 {
		t.Fatalf("embedded pull wrote files: %v", files)
	}

	// A hand-made shadow directory is ignored by status and list.
	shadow := filepath.Join(home, "packs", "tiny-gpu")
	if err := os.MkdirAll(shadow, 0o700); err != nil {
		t.Fatal(err)
	}
	_ = os.WriteFile(filepath.Join(shadow, ManifestFilename), []byte(`{"slug":"tiny-gpu"}`), 0o600)
	st, _, _ := runJSON[StatusReport](t, Options{HomeDir: home})
	if len(st.InstalledOptInPacks) != 0 || len(st.IgnoredShadowDirectories) != 1 {
		t.Fatalf("shadow dir handling = installed %v ignored %v", st.InstalledOptInPacks, st.IgnoredShadowDirectories)
	}
	ls, _, _ := runJSON[ListReport](t, Options{Action: "list", HomeDir: home})
	for _, c := range ls.Courses {
		if c.Slug == "tiny-gpu" && c.Tag != TagEmbedded {
			t.Fatalf("tiny-gpu tag = %s", c.Tag)
		}
	}
}

func TestPullDryRunWritesNothing(t *testing.T) {
	home := t.TempDir()
	rep, rc, stderr := runJSON[PullReport](t, Options{Action: "pull", Slug: "jit-compiler", DryRun: true, HomeDir: home, RepoDir: t.TempDir()})
	if rc != 0 {
		t.Fatalf("rc=%d stderr=%s", rc, stderr)
	}
	r := rep.Results[0]
	if !rep.DryRun || r.Status != StatusDryRun || r.Manifest == nil || r.Manifest.Slug != "jit-compiler" {
		t.Fatalf("dry run = %+v", r)
	}
	if r.ManifestPath != filepath.Join(home, "packs", "jit-compiler", ManifestFilename) {
		t.Fatalf("manifest path = %s", r.ManifestPath)
	}
	if files := listFiles(t, home); len(files) != 0 {
		t.Fatalf("dry run wrote files: %v", files)
	}

	all, rc, _ := runJSON[PullReport](t, Options{Action: "pull", All: true, DryRun: true, HomeDir: home, RepoDir: t.TempDir()})
	if rc != 0 || len(all.Results) != 24 {
		t.Fatalf("--all dry run = rc %d, %d results", rc, len(all.Results))
	}
	if files := listFiles(t, home); len(files) != 0 {
		t.Fatalf("--all dry run wrote files: %v", files)
	}
}

func TestPullInstallsManifestAndShowsInstalled(t *testing.T) {
	home := t.TempDir()
	rep, rc, stderr := runJSON[PullReport](t, Options{Action: "pull", Slug: "tiny-browser-engine", HomeDir: home, RepoDir: t.TempDir()})
	if rc != 0 {
		t.Fatalf("rc=%d stderr=%s", rc, stderr)
	}
	r := rep.Results[0]
	if r.Slug != "tiny-browser" || r.Status != StatusInstalled {
		t.Fatalf("pull alias = %+v", r)
	}
	mp := filepath.Join(home, "packs", "tiny-browser", ManifestFilename)
	fst, err := os.Stat(mp)
	if err != nil {
		t.Fatal(err)
	}
	if fst.Mode().Perm() != 0o600 {
		t.Fatalf("manifest perm = %o", fst.Mode().Perm())
	}
	dst, _ := os.Stat(filepath.Dir(mp))
	if dst.Mode().Perm() != 0o700 {
		t.Fatalf("pack dir perm = %o", dst.Mode().Perm())
	}
	var m Manifest
	raw, _ := os.ReadFile(mp)
	if err := json.Unmarshal(raw, &m); err != nil {
		t.Fatal(err)
	}
	if m.Slug != "tiny-browser" || m.URL != "https://freetolearn.world/tiny-browser.html" || m.InstalledAt == "" || m.Format == "" {
		t.Fatalf("manifest = %+v", m)
	}

	st, _, _ := runJSON[StatusReport](t, Options{HomeDir: home})
	if len(st.InstalledOptInPacks) != 1 || st.InstalledOptInPacks[0].Slug != "tiny-browser" {
		t.Fatalf("status installed = %+v", st.InstalledOptInPacks)
	}
	ls, _, _ := runJSON[ListReport](t, Options{Action: "list", HomeDir: home})
	if ls.CatalogTotalCourses != 46 || ls.EmbeddedCount != 22 || ls.InstalledCount != 1 || ls.OptInCount != 24 {
		t.Fatalf("list counts = %+v", ls)
	}
	for _, c := range ls.Courses {
		if c.Slug == "tiny-browser" && c.Tag != TagInstalled {
			t.Fatalf("tiny-browser tag = %s", c.Tag)
		}
	}

	again, rc, _ := runJSON[PullReport](t, Options{Action: "pull", Slug: "tiny-browser", HomeDir: home, RepoDir: t.TempDir()})
	if rc != 0 || again.Results[0].Status != StatusUpdated {
		t.Fatalf("re-pull = %+v", again.Results)
	}

	var out, errBuf bytes.Buffer
	if rc := Run(ftl.Assets, Options{Action: "list", HomeDir: home}, &out, &errBuf); rc != 0 {
		t.Fatal(errBuf.String())
	}
	for _, want := range []string{TagEmbedded, TagInstalled, TagOptIn} {
		if !strings.Contains(out.String(), want) {
			t.Fatalf("human list missing %q", want)
		}
	}
}

func TestPullRejectsBadSlugs(t *testing.T) {
	home := t.TempDir()
	for _, slug := range []string{"../../etc", "..", "a/b", `a\b`, "no-such-course", "tiny gpu"} {
		_, rc, stderr := runJSON[PullReport](t, Options{Action: "pull", Slug: slug, HomeDir: home})
		if rc == 0 || stderr == "" {
			t.Fatalf("slug %q accepted (rc=%d)", slug, rc)
		}
	}
	if _, rc, _ := runJSON[PullReport](t, Options{Action: "pull", HomeDir: home}); rc != 2 {
		t.Fatalf("missing slug rc = %d, want 2", rc)
	}
	if _, rc, _ := runJSON[PullReport](t, Options{Action: "explode", HomeDir: home}); rc != 2 {
		t.Fatalf("unknown action rc = %d, want 2", rc)
	}
	if files := listFiles(t, home); len(files) != 0 {
		t.Fatalf("rejected pulls wrote files: %v", files)
	}
}

func TestPullFromDirCopiesOnlyLearnerSafeFiles(t *testing.T) {
	home := t.TempDir()
	from := t.TempDir()
	lesson := []byte("# Lesson 1\n")
	sum := sha256.Sum256(lesson)
	mustWrite := func(rel string, data []byte) {
		p := filepath.Join(from, rel)
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, data, 0o644); err != nil {
			t.Fatal(err)
		}
	}
	mustWrite("lessons/01.md", lesson)
	mustWrite("cases/case-1/reference_solution.mjs", []byte("export const answer = 42;\n"))
	mustWrite("part_a_grading.json", []byte(`{"correct":"B"}`))
	secret := filepath.Join(t.TempDir(), "secret.txt")
	_ = os.WriteFile(secret, []byte("do not copy"), 0o600)
	if err := os.Symlink(secret, filepath.Join(from, "link.txt")); err != nil {
		t.Fatal(err)
	}
	pj, _ := json.Marshal(map[string]any{
		"slug":  "jit-compiler",
		"files": []map[string]string{{"path": "lessons/01.md", "sha256": hex.EncodeToString(sum[:])}},
	})
	mustWrite("pack.json", pj)

	rep, rc, stderr := runJSON[PullReport](t, Options{Action: "pull", Slug: "jit-compiler", FromDir: from, HomeDir: home, RepoDir: t.TempDir()})
	if rc != 0 {
		t.Fatalf("rc=%d stderr=%s", rc, stderr)
	}
	res := rep.Results[0]
	if res.Status != StatusInstalled || !strings.HasPrefix(res.Manifest.Source, "local:") {
		t.Fatalf("import = %+v", res)
	}
	dest := filepath.Join(home, "packs", "jit-compiler", "pack")
	if got, err := os.ReadFile(filepath.Join(dest, "lessons", "01.md")); err != nil || !bytes.Equal(got, lesson) {
		t.Fatalf("lesson not copied: %v", err)
	}
	for _, blocked := range []string{"cases/case-1/reference_solution.mjs", "part_a_grading.json", "link.txt"} {
		if _, err := os.Lstat(filepath.Join(dest, blocked)); err == nil {
			t.Fatalf("%s must not be copied", blocked)
		}
	}
	reasons := map[string]string{}
	for _, rj := range res.RejectedFiles {
		reasons[rj.Path] = rj.Reason
	}
	if reasons["link.txt"] != "symlink" || reasons["part_a_grading.json"] == "" || reasons["cases/case-1/reference_solution.mjs"] == "" {
		t.Fatalf("rejected = %v", reasons)
	}

	// A digest mismatch refuses the whole import.
	mustWrite("lessons/01.md", []byte("# tampered\n"))
	if _, rc, _ := runJSON[PullReport](t, Options{Action: "pull", Slug: "jit-compiler", FromDir: from, HomeDir: home, RepoDir: t.TempDir()}); rc == 0 {
		t.Fatal("sha256 mismatch should fail the import")
	}
	// pack.json for a different slug is refused.
	mustWrite("pack.json", []byte(`{"slug":"sightline"}`))
	if _, rc, _ := runJSON[PullReport](t, Options{Action: "pull", Slug: "jit-compiler", FromDir: from, HomeDir: home, RepoDir: t.TempDir()}); rc == 0 {
		t.Fatal("slug mismatch should fail the import")
	}
}
