package cli_test

import (
	"bytes"
	"encoding/json"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	runner "github.com/itsHabib/free-to-learn/cli/internal/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/studio"
)

func TestEditionAndBrowserFlags(t *testing.T) {
	var out, stderr bytes.Buffer
	for _, args := range [][]string{
		{"play", "ocean", "--once"},
		{"play", "ocean", "--previous", "--experiment", "./experiment.json"},
		{"play", "school", "--previous"},
		{"play", "dispatch", "--previous"},
		{"play", "git", "--previous"},
		{"play", "jobs", "--previous"},
		{"play", "tiny-gpu", "--previous"},
		{"play", "workshop", "--experiment", "./experiment.json"},
		{"play", "ocean", "--experiment", "--no-open"},
		{"play", "ocean", "--experiment="},
		{"play", "living-coast", "--json"},
		{"play", "tiny-gpu", "--no-open"},
		{"play", "tiny-gpu", "--experiment="},
		{"play", "--experiment", "./experiment.json"},
	} {
		stderr.Reset()
		if rc := runner.Run(ftl.Assets, args, &out, &stderr); rc != 2 || stderr.Len() == 0 {
			t.Fatalf("args %q: rc=%d stderr=%q", args, rc, &stderr)
		}
	}
	out.Reset()
	if rc := runner.Run(ftl.Assets, []string{"version", "--json"}, &out, &stderr); rc != 0 {
		t.Fatal(&stderr)
	}
	var info struct{ Edition string }
	if json.Unmarshal(out.Bytes(), &info) != nil || info.Edition != studio.Edition {
		t.Fatal(&out)
	}
	if studio.Edition == "core" {
		for _, lab := range []string{"ocean", "git", "jobs"} {
			stderr.Reset()
			if rc := runner.Run(ftl.Assets, []string{"play", lab, "--no-open"}, &out, &stderr); rc != 1 || !strings.Contains(stderr.String(), "Studio bundle") {
				t.Fatalf("play %s: rc=%d %s", lab, rc, &stderr)
			}
		}
	}
}

func TestAgentTeamShortcuts(t *testing.T) {
	var help bytes.Buffer
	if rc := runner.Run(ftl.Assets, []string{"help"}, &help, &help); rc != 0 {
		t.Fatal(&help)
	}
	for _, lab := range []string{"git", "jobs"} {
		if !strings.Contains(help.String(), "ftl play "+lab+" ") {
			t.Errorf("missing ftl play %s in help", lab)
		}
	}
}
