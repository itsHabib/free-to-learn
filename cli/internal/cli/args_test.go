package cli

import (
	"reflect"
	"testing"
)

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
