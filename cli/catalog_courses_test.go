package ftl_test

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/cli"
)

func TestCatalogAllCoursesAndSeamlessRepoDiscovery(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	entries := catalog.AllCatalogCourses()
	if len(entries) != 46 {
		t.Fatalf("expected 46 Free to Learn catalog courses, got %d", len(entries))
	}

	embeddedCount := 0
	for i, c := range entries {
		if c.Order != i+1 {
			t.Errorf("catalog entry[%d] order = %d, want %d", i, c.Order, i+1)
		}
		if c.EmbeddedPack {
			embeddedCount++
			if _, err := catalog.BySlug(ftl.Assets, c.Slug); err != nil {
				t.Errorf("embedded catalog course %q failed BySlug: %v", c.Slug, err)
			}
		} else {
			_, err := catalog.BySlug(ftl.Assets, c.Slug)
			if err == nil || !strings.Contains(err.Error(), "ftl info "+c.Slug) {
				t.Errorf("non-pack catalog course %q expected helpful ftl info redirect error, got %v", c.Slug, err)
			}
		}

		// Verify `ftl info <slug>` and alias resolution
		var out, errBuf bytes.Buffer
		if rc := cli.Run(ftl.Assets, []string{"info", c.Slug, "--json"}, &out, &errBuf); rc != 0 {
			t.Fatalf("ftl info %s --json failed: %s", c.Slug, errBuf.String())
		}
		for _, al := range c.Aliases {
			out.Reset()
			errBuf.Reset()
			if rc := cli.Run(ftl.Assets, []string{"info", al, "--json"}, &out, &errBuf); rc != 0 {
				t.Fatalf("ftl info alias %s (for %s) failed: %s", al, c.Slug, errBuf.String())
			}
		}
	}
	if embeddedCount != 22 {
		t.Fatalf("expected 22 embedded packs in 46-course catalog, got %d", embeddedCount)
	}

	// Verify `ftl catalog --json` and `ftl list --all --json`
	var catOut, catErr bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"list", "--all", "--json"}, &catOut, &catErr); rc != 0 {
		t.Fatalf("ftl list --all --json failed: %s", catErr.String())
	}
	var payload struct {
		CatalogCourseCount  int `json:"catalog_course_count"`
		EmbeddedPackCount   int `json:"embedded_pack_count"`
		BrowserProjectCount int `json:"browser_project_count"`
		LocalCoursesFound   int `json:"local_courses_found"`
		Courses             []struct {
			Order       int    `json:"order"`
			Slug        string `json:"slug"`
			LocalPath   string `json:"local_path"`
			URL         string `json:"url"`
			PlayCommand string `json:"play_command"`
		} `json:"courses"`
	}
	if err := json.Unmarshal(catOut.Bytes(), &payload); err != nil {
		t.Fatalf("parse ftl list --all --json: %v", err)
	}
	if payload.CatalogCourseCount != 46 || payload.EmbeddedPackCount != 22 || payload.BrowserProjectCount != 24 || len(payload.Courses) != 46 {
		t.Fatalf("unexpected catalog counts: %+v", payload)
	}
	if payload.Courses[43].Slug != "agent-team" || payload.Courses[44].Slug != "interface-studio" ||
		payload.Courses[45].Slug != "git-github" || payload.Courses[45].PlayCommand != "ftl play git" {
		t.Fatalf("unexpected catalog tail: %+v", payload.Courses[43:])
	}

	// When located inside the unified Free to Learn site/course repository, verify exact parity for the 43 existing courses. A new browser course can also be listed.
	indexHTMLPath := filepath.Join("..", "sites", "free-to-learn", "live", "index.html")
	if rawHTML, err := os.ReadFile(indexHTMLPath); err == nil {
		cardRe := regexp.MustCompile(`<a class="course" href="/([^"]+)\.html"`)
		matches := cardRe.FindAllSubmatch(rawHTML, -1)
		if len(matches) != 43 && len(matches) != 44 {
			t.Fatalf("expected 43 or 44 course cards in %s, found %d", indexHTMLPath, len(matches))
		}
		for i, m := range matches {
			siteSlug := string(m[1])
			if payload.Courses[i].Slug != siteSlug {
				t.Errorf("catalog order mismatch at #%d: CLI has %q, index.html has %q", i+1, payload.Courses[i].Slug, siteSlug)
			}
			if payload.Courses[i].LocalPath == "" {
				t.Errorf("course #%d (%s) did not resolve a local path in parent repository", i+1, siteSlug)
			}
		}
		if payload.LocalCoursesFound < len(matches) {
			t.Fatalf("expected all listed courses to resolve locally in parent repository, got %d", payload.LocalCoursesFound)
		}
	}
}

func TestBrowserCourseInfo(t *testing.T) {
	for _, tc := range []struct{ query, slug, command, activity, scope string }{
		{"git", "git-github", "ftl play git", "ftl play git-lab", "draft translation"},
		{"github", "git-github", "ftl play git", "ftl play git-lab", "draft translation"},
		{"agent-team", "agent-team", "ftl play agent-team", "ftl play jobs", "exercise guide"},
	} {
		raw := practiceCLI(t, ftl.Assets, 0, "info", tc.query, "--json")
		var course catalog.CatalogCourse
		if err := json.Unmarshal([]byte(raw), &course); err != nil ||
			course.Slug != tc.slug || course.PlayCommand != tc.command || course.ActivityCommand != tc.activity ||
			len(course.LanguageTags) != 11 || course.EmbeddedPack != (tc.slug == "agent-team") {
			t.Fatalf("incorrect browser commands for %q: %s", tc.query, raw)
		}
		human := practiceCLI(t, ftl.Assets, 0, "info", tc.query)
		for _, want := range []string{tc.command, tc.activity, tc.scope, "--lang en", "zh-Hant", "ftl play git-lab"} {
			if !strings.Contains(human, want) {
				t.Fatalf("missing %q for %s: %s", want, tc.query, human)
			}
		}
	}
}
