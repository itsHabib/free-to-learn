package jam

import (
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

func TestVerifyCommand(t *testing.T) {
	for _, tc := range []struct{ os, path, want string }{
		{"windows", `C:\Users\Jane Doe\Sam's lab #2`, `ftl verify --dir 'C:\Users\Jane Doe\Sam''s lab #2'`},
		{"windows", `C:\Users\A $B\FTL lab`, `ftl verify --dir 'C:\Users\A $B\FTL lab'`},
		{"darwin", `/Users/Andy/Max's $1 task`, `ftl verify --dir '/Users/Andy/Max'\''s $1 task'`},
	} {
		if got := verifyCommand(tc.path, tc.os); got != tc.want {
			t.Errorf("got %q, want %q", got, tc.want)
		}
	}
}

func TestWorkspaceInstructionsAgree(t *testing.T) {
	path := "My Lab #2"
	command := "ftl verify --dir 'My Lab #2'"
	terminal := FormatHuman(&Result{Dir: path})
	guide := renderLabMarkdown(&catalog.Pack{}, &catalog.JamCase{}, 1, "solution.mjs", "verify.test.mjs", path)
	for _, text := range []string{terminal, guide} {
		if !strings.Contains(text, command) {
			t.Errorf("instructions lost command: %s", text)
		}
	}
}
