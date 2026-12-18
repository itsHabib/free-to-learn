package ftl_test

import (
	"bytes"
	"encoding/json"
	"io/fs"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"testing"
	"testing/fstest"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/learn"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

func practiceCLI(t *testing.T, assets fs.FS, want int, args ...string) string {
	t.Helper()
	var out, errs bytes.Buffer
	if got := cli.Run(assets, args, &out, &errs); got != want || (want == 0 && errs.Len() != 0) {
		t.Fatalf("%v got %d, want %d: %s %s", args, got, want, &errs, &out)
	}
	return out.String()
}

func TestPracticeEmbeddedChoicesAndHistory(t *testing.T) {
	packs, err := catalog.LoadAll(ftl.Assets)
	if err != nil {
		t.Fatal(err)
	}
	for _, pack := range packs {
		if len(pack.Practice) == 0 {
			if pack.Slug == "agent-team" || pack.Slug == "interface-studio" {
				t.Errorf("missing practice in %s", pack.Slug)
			}
			continue
		}
		t.Run(pack.Slug, func(t *testing.T) {
			t.Setenv("FTL_HOME", t.TempDir())
			for i, q := range pack.Practice {
				number := strconv.Itoa(i + 1)
				prompt := practiceCLI(t, ftl.Assets, 0, "practice", pack.Slug, "--question", number, "--json")
				for _, secret := range []string{`"answer"`, `"correct"`, `"feedback"`, `"explanation"`, `"correct_answer"`} {
					if strings.Contains(prompt, secret) {
						t.Fatalf("question %d leaked %q", i+1, secret)
					}
				}
				for choice, letter := range "ABC" {
					want := 1
					if choice == q.Answer {
						want = 0
					}
					out := practiceCLI(t, ftl.Assets, want, "practice", pack.Slug, "--question", number, "--answer", string(letter), "--json")
					var v learn.PracticeView
					if err := json.Unmarshal([]byte(out), &v); err != nil || v.Correct == nil || *v.Correct != (want == 0) ||
						v.Feedback != q.Feedback[choice] || v.Explanation != q.Feedback[q.Answer] ||
						v.Prompt != q.Prompt || !slices.Equal(v.Options, q.Options) || !strings.Contains(v.Reading, q.Section) ||
						v.Total != len(pack.Practice) || v.Question != i+1 {
						t.Fatal(out)
					}
				}
			}
			practiceCLI(t, ftl.Assets, 0, "learn", "one-file-world", "--complete", "1")
			store, _, err := progress.Load("")
			if err != nil {
				t.Fatal(err)
			}
			course := store.Courses[pack.Slug]
			history := course.Practice
			if len(history) != 3*len(pack.Practice) || history[0].Prompt != pack.Practice[0].Prompt || history[0].Assisted ||
				history[1].Answer != "B" || history[1].At == "" || course.PartA.Attempts != 0 || course.Certified {
				t.Fatalf("practice history changed, %d saved", len(history))
			}
			status := practiceCLI(t, ftl.Assets, 0, "status", pack.Slug, "--json")
			if strings.Contains(status, "practice_next_command") || strings.Contains(status, "correct_answer") {
				t.Fatal(status)
			}
		})
	}
}

// Test practice on an embedded pack without requiring a particular pack size.
func TestPracticeDiscoveryRetryAndResume(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	const manifest = `{"slug":"agent-team","practice":[
		{"id":"q1","prompt":"First?","options":["one","two","three"],"answer":1,"feedback":["Try two","Yes","Other option"]},
		{"id":"q2","prompt":"Second?","options":["up","down","still"],"answer":0,"feedback":["Right","No","Look again"]}
	]}`
	assets := fstest.MapFS{"packs/agent-team/pack.json": {Data: []byte(manifest)}}
	run := func(want int, args ...string) string {
		t.Helper()
		return practiceCLI(t, assets, want, args...)
	}
	info := run(0, "info", "agent-team", "--json")
	if !strings.Contains(info, "ftl play agent-team") || !strings.Contains(info, "ftl practice agent-team") || !strings.Contains(info, `"practice_questions": 2`) {
		t.Fatal(info)
	}
	prompt := run(0, "practice", "agent-team")
	if !strings.Contains(prompt, "Practice 1/2") || !strings.Contains(prompt, "--answer LETTER") || strings.Contains(prompt, "Try two") {
		t.Fatal(prompt)
	}
	for _, args := range [][]string{{"--answer", "D"}, {"--answer", "AB"}, {"--answer="}, {"--assisted"}, {"--answer", "--json"}, {"--question", "0"}, {"--question", "3"}, {"--answer", "B", "extra"}} {
		run(2, append([]string{"practice", "agent-team"}, args...)...)
	}
	for _, name := range []string{progress.Filename, progress.PracticeFilename} {
		if _, err := os.Stat(filepath.Join(dir, name)); !os.IsNotExist(err) {
			t.Fatal("viewing a prompt or a usage error wrote progress")
		}
	}
	wrong := run(1, "practice", "agent-team", "--answer", "a")
	if !strings.Contains(wrong, "Try two") || !strings.Contains(wrong, "B is correct. Yes") || strings.Contains(wrong, "Other option") {
		t.Fatal(wrong)
	}
	run(0, "practice", "--answer=b", "agent-team", "--assisted")
	status := run(0, "status", "agent-team")
	if !strings.Contains(status, "IN PROGRESS") || !strings.Contains(status, "Practice answers saved: 2") ||
		!strings.Contains(status, "ftl practice agent-team --question 2") {
		t.Fatal(status)
	}
	store, _, err := progress.Load("")
	if err != nil {
		t.Fatal(err)
	}
	history := store.Courses["agent-team"].Practice
	if len(history) != 2 || history[0].Answer != "A" || history[0].Assisted || history[1].Answer != "B" || !history[1].Assisted {
		t.Fatal(history)
	}
	last := run(0, "practice", "agent-team", "--question", "2", "--answer", "A")
	if !strings.Contains(last, "ftl status agent-team") {
		t.Fatal(last)
	}
	// A new question with an old ID is still unanswered.
	assets["packs/agent-team/pack.json"].Data = []byte(strings.Replace(manifest, "First?", "Revised?", 1))
	if status := run(0, "status", "agent-team"); !strings.Contains(status, "ftl practice agent-team --question 1") {
		t.Fatal(status)
	}
}

func TestPracticeRejectsMissingOrInvalidAnswers(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	for _, field := range []string{"", `"answer":null,`, `"answer":-1,`, `"answer":3,`, `"answer":0,"unknown":true,`} {
		raw := `{"slug":"sample","practice":[{"id":"q1","prompt":"Choose","options":["a","b","c"],` +
			field + `"feedback":["yes","no","no"]}]}`
		assets := fstest.MapFS{"packs/sample/pack.json": {Data: []byte(raw)}}
		var out, errs bytes.Buffer
		if rc := cli.Run(assets, []string{"practice", "sample", "--answer", "A"}, &out, &errs); rc == 0 || out.Len() > 0 || errs.Len() == 0 {
			t.Fatalf("accepted malformed practice item %s: rc=%d %s %s", field, rc, &out, &errs)
		}
	}
	for _, name := range []string{progress.Filename, progress.PracticeFilename} {
		if _, err := os.Stat(filepath.Join(dir, name)); !os.IsNotExist(err) {
			t.Fatal("malformed practice item was recorded")
		}
	}
}

func TestPracticeRefusesUnsavableSubmission(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("FTL_HOME", dir)
	path := filepath.Join(dir, progress.Filename)
	if err := os.WriteFile(path, []byte("damaged"), 0600); err != nil {
		t.Fatal(err)
	}
	assets := fstest.MapFS{"packs/sample/pack.json": {Data: []byte(`{"slug":"sample","practice":[
		{"id":"q1","prompt":"Choose","options":["a","b","c"],"answer":0,"feedback":["yes","no","no"]}
	]}`)}}
	var out, errs bytes.Buffer
	if got := cli.Run(assets, []string{"practice", "sample", "--answer", "A", "--json"}, &out, &errs); got != 1 ||
		out.Len() != 0 || !strings.Contains(errs.String(), "not saved") || !strings.Contains(errs.String(), "FTL_HOME") {
		t.Fatalf("expected explicit save error, got %d %s %s", got, &out, &errs)
	}
	if b, err := os.ReadFile(path); err != nil || string(b) != "damaged" {
		t.Fatal("prior data changed")
	}
}

func TestLearnPauseWithholdsWalkthrough(t *testing.T) {
	t.Setenv("FTL_HOME", t.TempDir())
	hidden := practiceCLI(t, ftl.Assets, 0, "learn", "agent-team", "--socratic", "--json")
	revealed := practiceCLI(t, ftl.Assets, 0, "learn", "agent-team", "--json")
	for _, key := range []string{"why_intuition_fails", "one_variable_flip", "transfer_check", "takeaways"} {
		if strings.Contains(hidden, key) || !strings.Contains(revealed, key) {
			t.Errorf("incorrect disclosure of %q", key)
		}
	}
	if !strings.Contains(hidden, "prediction_challenge") || !strings.Contains(hidden, "ftl learn agent-team --module 1") {
		t.Fatal(hidden)
	}
}
