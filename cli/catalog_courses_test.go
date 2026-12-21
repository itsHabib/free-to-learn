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

func TestCatalogCoursesAndRepoDiscovery(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	entries := catalog.AllCatalogCourses()
	if len(entries) != 50 {
		t.Fatalf("expected 50 Free to Learn catalog courses, got %d", len(entries))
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
	if embeddedCount != 27 {
		t.Fatalf("expected 27 embedded packs in 50-course catalog, got %d", embeddedCount)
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
			Order     int    `json:"order"`
			Slug      string `json:"slug"`
			LocalPath string `json:"local_path"`
			URL       string `json:"url"`
		} `json:"courses"`
	}
	if err := json.Unmarshal(catOut.Bytes(), &payload); err != nil {
		t.Fatalf("parse ftl list --all --json: %v", err)
	}
	if payload.CatalogCourseCount != 50 || payload.EmbeddedPackCount != 27 || payload.BrowserProjectCount != 23 || len(payload.Courses) != 50 {
		t.Fatalf("unexpected catalog counts: %+v", payload)
	}

	// When located inside the unified Free to Learn site/course repository, verify exact 43-card parity with index.html!
	indexHTMLPath := filepath.Join("..", "sites", "free-to-learn", "live", "index.html")
	if rawHTML, err := os.ReadFile(indexHTMLPath); err == nil {
		cardRe := regexp.MustCompile(`<a class="course" href="/([^"]+)\.html"`)
		matches := cardRe.FindAllSubmatch(rawHTML, -1)
		if len(matches) != 43 {
			t.Fatalf("expected 43 course cards in %s, found %d", indexHTMLPath, len(matches))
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
		if payload.LocalCoursesFound < 43 {
			t.Fatalf("expected all 43 public courses to resolve locally in parent repository, got %d", payload.LocalCoursesFound)
		}
	}
}

func TestStudioCatalogCommands(t *testing.T) {
	for lab, slug := range map[string]string{"ocean": "ocean-lab", "workshop": "specialist-cascade-lab", "living-coast": "living-coast", "replay-booth": "replay-booth", "agent-team": "agent-team", "interface-studio": "interface-studio", "arena": "algo-arena", "algo-thinking": "algo-thinking"} {
		var out, stderr bytes.Buffer
		if cli.Run(ftl.Assets, []string{"info", lab, "--json"}, &out, &stderr) != 0 {
			t.Fatal(stderr.String())
		}
		var info struct {
			Slug    string
			URL     string
			Command string `json:"studio_command"`
		}
		if err := json.Unmarshal(out.Bytes(), &info); err != nil {
			t.Fatal(err)
		}
		if info.Slug != slug || info.Command != "ftl play "+lab {
			t.Errorf("%s missing launcher %+v", slug, info)
		}
		expected := "labs/" + lab + "/index.html"
		if lab == "agent-team" {
			expected = "Start.html"
		} else if lab == "interface-studio" {
			expected = "interface-studio/index.html"
		} else if lab == "arena" {
			expected = "algo/arena/index.html"
		} else if lab == "algo-thinking" {
			expected = "algo/thinking/index.html"
		} else if lab == "workshop" {
			expected = "https://freetolearn.world/specialist-cascade-lab.html"
		}
		if info.URL != expected {
			t.Errorf("%s url %q, want %q", slug, info.URL, expected)
		}
	}
}
