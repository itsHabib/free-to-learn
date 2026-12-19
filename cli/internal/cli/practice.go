package cli

import (
	"flag"
	"fmt"
	"io"
	"io/fs"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/learn"
)

const practiceUsage = "ftl practice <slug> [--question N] [--answer A|B|C] [--assisted] [--json]"

func runPractice(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	flags := flag.NewFlagSet("practice", flag.ContinueOnError)
	flags.SetOutput(stderr)
	flags.Usage = func() { fmt.Fprintln(stderr, "usage:", practiceUsage) }
	question := flags.Int("question", 1, "practice question number")
	answer := flags.String("answer", "", "submit one letter (A, B or C)")
	assisted := flags.Bool("assisted", false, "record that you used help")
	asJSON := flags.Bool("json", false, "output JSON")
	help := flags.Bool("help", false, "show examples")
	flags.BoolVar(help, "h", false, "show examples")
	bools := map[string]bool{"assisted": true, "json": true, "help": true, "h": true}
	if err := validateNoFlagSwallow(args, bools); err != nil {
		fmt.Fprintf(stderr, "ftl practice: %v\n", err)
		return 2
	}
	if err := flags.Parse(reorderFlagsFirst(args, bools)); err != nil {
		return 2
	}
	if *help {
		fmt.Fprintln(stdout, practiceUsage)
		fmt.Fprintln(stdout, `
Read one question and choose A, B or C.
  ftl practice agent-team --question 1
  ftl practice interface-studio --question 1 --json

Add --answer with your letter to save your choice and see feedback.
Add --assisted if you had help. Practice is separate from the exam.
Run ftl status <slug> to see your count and find the next unanswered question.`)
		return 0
	}
	submitted := false
	flags.Visit(func(f *flag.Flag) {
		if f.Name == "answer" {
			submitted = true
		}
	})
	if flags.NArg() != 1 || (*assisted || submitted) && *answer == "" {
		flags.Usage()
		return 2
	}
	pack, err := catalog.BySlug(assets, flags.Arg(0))
	if err != nil {
		fmt.Fprintf(stderr, "ftl practice: %v\n", err)
		return 1
	}
	view, err := learn.Practice(pack, *question, *answer, *assisted)
	if err != nil {
		fmt.Fprintf(stderr, "ftl practice: %v\n", err)
		return 2
	}
	if submitted {
		if err := view.Save(); err != nil {
			fmt.Fprintf(stderr, "ftl practice: answer was not saved: %v\n", err)
			return 1
		}
	}
	if *asJSON {
		err = writeJSON(stdout, view)
	} else {
		_, err = fmt.Fprint(stdout, view.FormatHuman())
	}
	if err != nil {
		fmt.Fprintf(stderr, "ftl practice: cannot display result: %v\n", err)
		return 1
	}
	if view.Correct != nil && !*view.Correct {
		return 1
	}
	return 0
}
