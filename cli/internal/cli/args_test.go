package cli

import (
	"bytes"
	"os"
	"reflect"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
)

func TestLabCommandsRejectSplitPaths(t *testing.T) {
	dir := t.TempDir()
	t.Chdir(dir)
	t.Setenv("FTL_HOME", t.TempDir())
	for _, args := range [][]string{
		{"jam", "agent-team", "--dir", "First", "lab"},
		{"jam", "--dir=First", "lab", "agent-team", "--force"},
		{"verify", "--dir", "First", "lab"},
		{"verify", "First", "lab"},
		{"verify", "--dir=.", "extra", "--json"},
	} {
		var out, errs bytes.Buffer
		if rc := Run(ftl.Assets, args, &out, &errs); rc != 2 || out.Len() != 0 || !strings.Contains(errs.String(), `--dir "First lab"`) {
			t.Fatalf("%v returned %d %q %q", args, rc, &out, &errs)
		}
		if files, err := os.ReadDir(dir); err != nil || len(files) != 0 {
			t.Fatalf("%v left unexpected files: %v (%v)", args, files, err)
		}
	}
}

func TestReorderFlagsFirst(t *testing.T) {
	bools := map[string]bool{
		"examiner-rubric": true,
		"force":           true,
		"json":            true,
	}
	got := reorderFlagsFirst([]string{"rule-lab-masterclass", "--case", "2", "--examiner-rubric"}, bools)
	want := []string{"--case", "2", "--examiner-rubric", "rule-lab-masterclass"}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("got %v, want %v", got, want)
	}

	gotEq := reorderFlagsFirst([]string{"post-quantum-cryptography", "--case=1", "--dir", "/tmp/jam", "--force"}, bools)
	wantEq := []string{"--case=1", "--dir", "/tmp/jam", "--force", "post-quantum-cryptography"}
	if !reflect.DeepEqual(gotEq, wantEq) {
		t.Fatalf("got %v, want %v", gotEq, wantEq)
	}
}
