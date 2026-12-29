package ftl_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/author"
	cliRunner "github.com/itsHabib/free-to-learn/cli/internal/cli"
)

func TestV040AuthorEndToEndBookLabAndChalkboard(t *testing.T) {
	for _, tmpl := range []string{"book-lab", "chalkboard-seminar"} {
		t.Run(tmpl, func(t *testing.T) {
			root := t.TempDir()
			courseDir := filepath.Join(root, "demo-"+tmpl)

			// 1. ftl author init
			var out, errBuf bytes.Buffer
			rc := cliRunner.Run(ftl.Assets, []string{"author", "init", "demo-" + tmpl, "--template", tmpl, "--dir", courseDir, "--locales", "--json"}, &out, &errBuf)
			if rc != 0 {
				t.Fatalf("author init (%s) rc=%d stderr=%s", tmpl, rc, errBuf.String())
			}
			var initRes author.InitResult
			if err := json.Unmarshal(out.Bytes(), &initRes); err != nil {
				t.Fatalf("parse init json: %v", err)
			}
			if initRes.Template != tmpl || len(initRes.Files) < 6 {
				t.Fatalf("unexpected init result: %+v", initRes)
			}

			// 2. ftl author check (must pass all 4 gates, including worker starter-fail / solution-pass)
			out.Reset()
			errBuf.Reset()
			rc = cliRunner.Run(ftl.Assets, []string{"author", "check", courseDir, "--json"}, &out, &errBuf)
			if rc != 0 {
				t.Fatalf("author check (%s) failed rc=%d out=%s err=%s", tmpl, rc, out.String(), errBuf.String())
			}
			var checkRep author.CheckReport
			if err := json.Unmarshal(out.Bytes(), &checkRep); err != nil {
				t.Fatalf("parse check json: %v", err)
			}
			if !checkRep.Passed || !checkRep.WorkerChecked || len(checkRep.Findings) != 0 {
				t.Fatalf("expected clean check report, got: %+v", checkRep)
			}
			if checkRep.StaticMs > 100 {
				t.Errorf("static gate took %dms (expected < 100ms)", checkRep.StaticMs)
			}

			// 3. ftl author build
			distDir := filepath.Join(courseDir, "dist")
			out.Reset()
			errBuf.Reset()
			rc = cliRunner.Run(ftl.Assets, []string{"author", "build", courseDir, "--out", distDir, "--locales", "--json"}, &out, &errBuf)
			if rc != 0 {
				t.Fatalf("author build (%s) failed rc=%d err=%s", tmpl, rc, errBuf.String())
			}
			var buildRes author.BuildResult
			if err := json.Unmarshal(out.Bytes(), &buildRes); err != nil {
				t.Fatalf("parse build json: %v", err)
			}
			if !buildRes.CheckClean || len(buildRes.Locales) != 9 {
				t.Fatalf("unexpected build result: %+v", buildRes)
			}
			htmlBytes, err := os.ReadFile(buildRes.IndexHTML)
			if err != nil {
				t.Fatalf("read built index.html: %v", err)
			}
			htmlStr := string(htmlBytes)
			if !strings.Contains(htmlStr, "#FAF8F4") {
				t.Errorf("built HTML missing #FAF8F4 light theme paper color")
			}
			if strings.Count(htmlStr, `<ol class="ns-toc-list">`) != 1 {
				t.Errorf("expected exactly 1 unified ns-toc-list, got %d", strings.Count(htmlStr, `<ol class="ns-toc-list">`))
			}
			if strings.Contains(htmlStr, "unsafe-eval") || strings.Contains(htmlStr, "eval(") || strings.Contains(htmlStr, "new Function(") {
				t.Errorf("built HTML contains prohibited eval/unsafe-eval")
			}
			if !strings.Contains(htmlStr, "new Blob(") || !strings.Contains(htmlStr, "new Worker(") {
				t.Errorf("built HTML missing isolated Blob Worker runner")
			}
			if tmpl == "chalkboard-seminar" && !strings.Contains(htmlStr, `role="tablist"`) {
				t.Errorf("chalkboard-seminar build missing 3-tab role=tablist")
			}

			// 4. ftl author cold-read
			crDir := filepath.Join(courseDir, "cold-read")
			out.Reset()
			errBuf.Reset()
			rc = cliRunner.Run(ftl.Assets, []string{"author", "cold-read", courseDir, "--out", crDir, "--json"}, &out, &errBuf)
			if rc != 0 {
				t.Fatalf("author cold-read (%s) failed rc=%d err=%s", tmpl, rc, errBuf.String())
			}
			var crRes author.ColdReadResult
			if err := json.Unmarshal(out.Bytes(), &crRes); err != nil {
				t.Fatalf("parse cold-read json: %v", err)
			}
			packetBytes, err := os.ReadFile(crRes.PacketPath)
			if err != nil {
				t.Fatalf("read cold-read-packet.md: %v", err)
			}
			packetStr := string(packetBytes)
			if !strings.Contains(packetStr, crRes.ControlWord) {
				t.Errorf("cold-read packet missing planted control word %q", crRes.ControlWord)
			}
			if strings.Contains(packetStr, "AUTHOR-ONLY VERIFICATION KEY") {
				t.Errorf("cold-read packet leaked private author key")
			}
			// Verify solution code is NOT leaked inside cold-read-packet.md
			solBytes, _ := os.ReadFile(filepath.Join(courseDir, "chapters", "01", "solution.js"))
			if strings.Contains(packetStr, strings.TrimSpace(string(solBytes))) {
				t.Errorf("cold-read packet leaked reference solution!")
			}
			schemaBytes, err := os.ReadFile(crRes.SchemaPath)
			if err != nil {
				t.Fatalf("read report.schema.json: %v", err)
			}
			var schemaObj map[string]any
			if err := json.Unmarshal(schemaBytes, &schemaObj); err != nil {
				t.Fatalf("report.schema.json invalid JSON: %v", err)
			}
		})
	}
}

func TestV040AuthorServeLivePreview(t *testing.T) {
	courseDir := filepath.Join(t.TempDir(), "serve-demo")
	if _, err := author.Init(author.InitOptions{Slug: "serve-demo", Template: "book-lab", Dir: courseDir}); err != nil {
		t.Fatalf("init: %v", err)
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	var logBuf bytes.Buffer
	done := make(chan error, 1)
	go func() {
		done <- author.Serve(ctx, author.ServeOptions{Dir: courseDir, Port: 0, Host: "127.0.0.1"}, &logBuf)
	}()

	// Wait briefly for server line with actual bound address
	var url string
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		line := logBuf.String()
		if idx := strings.Index(line, "http://127.0.0.1:"); idx >= 0 {
			rest := line[idx:]
			url = strings.Fields(rest)[0]
			break
		}
		time.Sleep(20 * time.Millisecond)
	}
	if url == "" {
		t.Fatalf("server did not report bound URL; log=%q", logBuf.String())
	}

	resp, err := http.Get(url)
	if err != nil {
		t.Fatalf("GET %s: %v", url, err)
	}
	body, _ := io.ReadAll(resp.Body)
	resp.Body.Close()
	if resp.StatusCode != 200 || !strings.Contains(string(body), "Serve Demo") || !strings.Contains(string(body), "/__ftl_reload") {
		t.Fatalf("unexpected preview response status=%d", resp.StatusCode)
	}

	cancel()
	if err := <-done; err != nil {
		t.Fatalf("Serve shutdown error: %v", err)
	}
}

func TestV040AuthorCheckRejectsAllAntiSlopViolations(t *testing.T) {
	// Helper to scaffold a fresh passing course and apply a mutation, then assert check fails with expected rule ID.
	mutateAndExpectFail := func(t *testing.T, name, wantRule string, mutate func(dir string, spec *author.CourseSpec)) {
		t.Helper()
		t.Run(name, func(t *testing.T) {
			dir := filepath.Join(t.TempDir(), "neg-course")
			if _, err := author.Init(author.InitOptions{Slug: "neg-course", Template: "book-lab", Dir: dir}); err != nil {
				t.Fatalf("init: %v", err)
			}
			raw, err := os.ReadFile(filepath.Join(dir, "course.json"))
			if err != nil {
				t.Fatal(err)
			}
			var spec author.CourseSpec
			if err := json.Unmarshal(raw, &spec); err != nil {
				t.Fatal(err)
			}
			mutate(dir, &spec)
			updated, err := json.MarshalIndent(spec, "", "  ")
			if err != nil {
				t.Fatal(err)
			}
			if err := os.WriteFile(filepath.Join(dir, "course.json"), updated, 0o644); err != nil {
				t.Fatal(err)
			}

			var out, errBuf bytes.Buffer
			rc := cliRunner.Run(ftl.Assets, []string{"author", "check", dir, "--json"}, &out, &errBuf)
			if rc == 0 {
				t.Fatalf("expected ftl author check to FAIL with %s, but it PASSED!\n%s", wantRule, out.String())
			}
			var rep author.CheckReport
			if err := json.Unmarshal(out.Bytes(), &rep); err != nil {
				t.Fatalf("parse check json: %v (raw=%s stderr=%s)", err, out.String(), errBuf.String())
			}
			found := false
			for _, f := range rep.Findings {
				if f.RuleID == wantRule {
					found = true
					break
				}
			}
			if !found {
				t.Fatalf("expected rule %s in findings, got: %+v", wantRule, rep.Findings)
			}
		})
	}

	mutateAndExpectFail(t, "rejects_consumer_parable_opening", "OB-03", func(dir string, spec *author.CourseSpec) {
		spec.Chapters[0].OpeningHook = "Imagine a coffee shop where baristas stack four cups on a circular tray and overwrite the oldest order."
	})

	mutateAndExpectFail(t, "rejects_over_120w_pre_action_wall", "OB-02", func(dir string, spec *author.CourseSpec) {
		words := make([]string, 135)
		for i := range words {
			words[i] = fmt.Sprintf("word%d", i)
		}
		spec.Chapters[0].OpeningHook = strings.Join(words, " ")
	})

	mutateAndExpectFail(t, "rejects_over_180w_prose_stretch", "OB-04", func(dir string, spec *author.CourseSpec) {
		words := make([]string, 195)
		for i := range words {
			words[i] = "buffer"
		}
		spec.Chapters[0].ProseSections[0] = strings.Join(words, " ")
	})

	mutateAndExpectFail(t, "rejects_unsafe_eval_in_starter", "AS-04", func(dir string, spec *author.CourseSpec) {
		_ = os.WriteFile(filepath.Join(dir, "chapters", "01", "starter.js"), []byte("function nextWriteSlot(c, r, w) { return eval('w % c'); }\n"), 0o644)
	})

	mutateAndExpectFail(t, "rejects_raw_backtick_leak_in_built_html", "AS-11", func(dir string, spec *author.CourseSpec) {
		_ = os.MkdirAll(filepath.Join(dir, "dist"), 0o755)
		badHTML := `<!doctype html><html><body><ol class="ns-toc-list"><li>Ch1</li></ol><p>Call ` + "`nextWriteSlot()`" + ` now.</p><script>new Worker(URL.createObjectURL(new Blob([])));</script></body></html>`
		_ = os.WriteFile(filepath.Join(dir, "dist", "index.html"), []byte(badHTML), 0o644)
	})

	mutateAndExpectFail(t, "rejects_duplicate_toc_in_built_html", "FD-07", func(dir string, spec *author.CourseSpec) {
		_ = os.MkdirAll(filepath.Join(dir, "dist"), 0o755)
		badHTML := `<!doctype html><html><body><ol class="ns-toc-list"><li>A</li></ol><ol class="ns-toc-list"><li>B</li></ol><script>new Worker(URL.createObjectURL(new Blob([])));</script></body></html>`
		_ = os.WriteFile(filepath.Join(dir, "dist", "index.html"), []byte(badHTML), 0o644)
	})

	mutateAndExpectFail(t, "rejects_toy_arithmetic_mcq", "AS-01", func(dir string, spec *author.CourseSpec) {
		spec.Chapters[0].Prediction.Prompt = "If 50 ms = 2 frames, how many frames is 100 ms?"
	})

	mutateAndExpectFail(t, "rejects_spoken_formula_in_audio_script", "AS-06", func(dir string, spec *author.CourseSpec) {
		spec.Chapters[0].AudioScript = []string{"First multiply by 2 and divide by 4 to find the slot."}
	})

	mutateAndExpectFail(t, "rejects_camelCase_identifier_in_audio_script", "AS-07", func(dir string, spec *author.CourseSpec) {
		spec.Chapters[0].AudioScript = []string{"Then check writeSeq before updating the buffer."}
	})

	mutateAndExpectFail(t, "rejects_unanswerable_guide_question_term", "AQ-03", func(dir string, spec *author.CourseSpec) {
		spec.Chapters[0].GuideQuestions[0].RequiredTerms = []string{"quorum-epoch-fencing-unintroduced"}
	})

	mutateAndExpectFail(t, "rejects_passing_by_default_starter_zero_productive_failure", "AQ-08", func(dir string, spec *author.CourseSpec) {
		solBytes, _ := os.ReadFile(filepath.Join(dir, "chapters", "01", "solution.js"))
		_ = os.WriteFile(filepath.Join(dir, "chapters", "01", "starter.js"), solBytes, 0o644)
	})
}

func TestV040SkillInstallIncludesCourseCreatorSkill(t *testing.T) {
	fakeHome := t.TempDir()
	var out, errBuf bytes.Buffer
	rc := cliRunner.Run(ftl.Assets, []string{"skill", "install", "--target", "codex", "--home", fakeHome, "--json"}, &out, &errBuf)
	if rc != 0 {
		t.Fatalf("skill install rc=%d stderr=%s", rc, errBuf.String())
	}
	for _, skillName := range []string{"ftl", "ftl-course-creator"} {
		p := filepath.Join(fakeHome, ".codex", "skills", skillName, "SKILL.md")
		b, err := os.ReadFile(p)
		if err != nil {
			t.Fatalf("expected installed %s at %s: %v", skillName, p, err)
		}
		if !strings.Contains(string(b), "ftl author") {
			t.Errorf("%s SKILL.md missing ftl author workflow", skillName)
		}
	}

	out.Reset()
	errBuf.Reset()
	rc = cliRunner.Run(ftl.Assets, []string{"skill", "print", "--skill", "ftl-course-creator"}, &out, &errBuf)
	if rc != 0 || !strings.Contains(out.String(), "ftl-course-creator") {
		t.Fatalf("skill print --skill ftl-course-creator failed rc=%d err=%s", rc, errBuf.String())
	}
}
