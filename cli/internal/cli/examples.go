package cli

import (
	"flag"
	"fmt"
	"io"
	"io/fs"
	"slices"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/examples"
)

const patternFile = "PATTERN.md"

func runExamples(assets fs.FS, cmd string, args []string, stdout, stderr io.Writer) int {
	flags := flag.NewFlagSet(cmd, flag.ContinueOnError)
	flags.SetOutput(stderr)
	asJSON := flags.Bool("json", false, "output JSON")
	usage := "ftl tips [words] [--json]\n       ftl tips <symptom> --pattern [--json]"
	var file, out string
	var edited, pattern bool
	flags.BoolVar(&pattern, "pattern", false, "read one matching PATTERN.md with code and an expected result")
	bools := map[string]bool{"json": true, "pattern": true}
	if cmd == "example" {
		usage = "ftl example <id> [--file <path> | --out <new-folder>] [--edited] [--json]\n       ftl example <id> --pattern [--json]"
		flags.StringVar(&file, "file", "", "print a listed text file verbatim")
		flags.StringVar(&out, "out", "", "copy files to a new folder without running them")
		flags.BoolVar(&edited, "edited", false, "apply the guided edit to --file or --out")
		bools["edited"] = true
	}
	flags.Usage = func() {
		fmt.Fprintln(stderr, "usage:", usage)
		flags.PrintDefaults()
	}
	if err := validateNoFlagSwallow(args, bools); err != nil {
		fmt.Fprintf(stderr, "ftl %s: %v\n", cmd, err)
		return 2
	}
	if err := flags.Parse(reorderFlagsFirst(args, bools)); err != nil {
		if err == flag.ErrHelp {
			return 0
		}
		return 2
	}
	var err error
	if cmd != "example" {
		query := strings.Join(flags.Args(), " ")
		if pattern {
			var match examples.File
			match, err = examples.FindPattern(assets, query)
			if err == nil {
				err = writeExampleFile(stdout, match, *asJSON)
			}
		} else {
			err = printTips(assets, query, *asJSON, stdout)
		}
	} else {
		empty := false
		flags.Visit(func(f *flag.Flag) { empty = empty || strings.TrimSpace(f.Value.String()) == "" })
		if flags.NArg() != 1 || empty || file != "" && out != "" {
			fmt.Fprintln(stderr, "usage:", usage)
			return 2
		}
		if pattern {
			if edited || file != "" || out != "" {
				fmt.Fprintln(stderr, "ftl example: --pattern cannot be combined with --edited, --file or --out")
				return 2
			}
			file = patternFile
		}
		if edited && file == "" && out == "" {
			fmt.Fprintln(stderr, "ftl example: --edited requires --file or --out")
			return 2
		}
		err = printExample(assets, flags.Arg(0), file, out, edited, *asJSON, stdout)
	}
	if err != nil {
		fmt.Fprintf(stderr, "ftl %s: %v\n", cmd, err)
		return 1
	}
	return 0
}

func printTips(assets fs.FS, query string, asJSON bool, w io.Writer) error {
	tips, err := examples.Search(assets, query)
	if err != nil {
		return err
	}
	if asJSON {
		return writeJSON(w, tips)
	}
	if len(tips) == 0 {
		fmt.Fprintf(w, "No tips match %q. Run ftl tips to list all examples.\n", query)
	}
	for _, tip := range tips {
		printTip(w, tip)
		fmt.Fprintf(w, "  ftl example %s\n", tip.ID)
	}
	return nil
}

func printTip(w io.Writer, tip examples.Summary) {
	fmt.Fprint(w, tip.Title)
	if tip.Category != "" {
		fmt.Fprintf(w, "  [%s]", tip.Category)
	}
	if tip.Problem != "" {
		fmt.Fprintf(w, "\n  %s", tip.Problem)
	}
	fmt.Fprintf(w, "\n  %s\n", tip.Tip)
}

func writeExampleFile(w io.Writer, source examples.File, asJSON bool) error {
	if asJSON {
		return writeJSON(w, source)
	}
	_, err := io.WriteString(w, source.Content)
	return err
}

func printExample(assets fs.FS, id, file, out string, edited, asJSON bool, w io.Writer) error {
	item, err := examples.Get(assets, id)
	if err != nil {
		return err
	}
	if edited {
		item, err = item.WithEdit(assets)
		if err != nil {
			return err
		}
	}
	switch {
	case file != "":
		source, err := item.Text(assets, file)
		if err != nil {
			return err
		}
		return writeExampleFile(w, source, asJSON)
	case out != "":
		if err := item.Copy(assets, out); err != nil {
			return err
		}
		if asJSON {
			return writeCopyResult(w, item, out, edited)
		}
		if edited {
			fmt.Fprintf(w, "Copied %s with the guided edit to %q.\n", id, out)
		} else {
			fmt.Fprintf(w, "Copied %s to %q.\n", id, out)
		}
	default:
		if asJSON {
			return writeJSON(w, item)
		}
		if item.Starting != "" {
			printTip(w, item.Summary)
			fmt.Fprintf(w, "\nRead first   ftl example %s --file %s\n", id, item.Starting)
			fmt.Fprintf(w, "Full guide   ftl example %s --file SKILL.md\n", id)
		} else {
			fmt.Fprintln(w, strings.TrimRight(item.Skill, "\n"))
			if item.Entry != "" {
				fmt.Fprintf(w, "Entry file   ftl example %s --file %s\n", id, item.Entry)
			}
		}
		if slices.Contains(item.Files, patternFile) {
			fmt.Fprintf(w, "Pattern      ftl example %s --pattern\n", id)
		}
		fmt.Fprintf(w, "Original     ftl example %s --out %s\n", id, id)
		fmt.Fprintf(w, "Files        %s\n\n", strings.Join(item.Files, "  "))
	}
	printExampleSteps(w, item, out == "", edited)
	return nil
}

func writeCopyResult(w io.Writer, item examples.Example, out string, edited bool) error {
	result := map[string]any{"id": item.ID, "out": out, "files": item.Files}
	for name, value := range map[string]string{
		"entry": item.Entry, "starting": item.Starting, "challenge": item.Challenge, "verify": item.Verify,
	} {
		if value != "" {
			result[name] = value
		}
	}
	if item.Workshop != nil {
		result["workshop"] = item.Workshop
	}
	if edited {
		result["edited"] = true
	} else if item.Check != "" {
		result["check"], result["check_scope"] = item.Check, item.CheckScope
	}
	return writeJSON(w, result)
}

func printExampleSteps(w io.Writer, item examples.Example, showCommands, edited bool) {
	if item.Entry != "" {
		fmt.Fprintf(w, "Open %s in the new folder.\n", item.Entry)
	}
	if item.Check != "" {
		fmt.Fprintf(w, "%s tests the original and may fail after editing.\n", item.Check)
	}
	if !edited && item.Challenge != "" {
		fmt.Fprintf(w, "\nTry this edit\n  %s\n", item.Challenge)
	}
	if item.Verify != "" {
		fmt.Fprintf(w, "Check the edit in the browser\n  %s\n", item.Verify)
	}
	if showCommands && len(item.Edit) > 0 {
		fmt.Fprintln(w, "\nCompare with the guided edit")
		shown := make(map[string]bool)
		for _, step := range item.Edit {
			if len(step) == 3 && !shown[step[0]] {
				fmt.Fprintf(w, "  ftl example %s --edited --file %s\n", item.ID, step[0])
				shown[step[0]] = true
			}
		}
		fmt.Fprintf(w, "  ftl example %s --edited --out %s-edited\n", item.ID, item.ID)
	}
	if slices.Contains(item.Files, "HANDOFF.md") {
		if showCommands {
			fmt.Fprintf(w, "\nGet a ready-to-paste one-function job for an agent\n  ftl example %s --file HANDOFF.md\n", item.ID)
		} else {
			fmt.Fprintln(w, "\nOpen HANDOFF.md for a ready-to-paste one-function job.")
		}
		if job := item.Workshop; job != nil {
			fmt.Fprintf(w, "\n%s · Edit only %s in %s.\n", job.Title, job.Function, job.File)
			fmt.Fprintf(w, "Open %s in the copied folder and choose “%s”.\n", job.Entry, job.Mode)
		} else if slices.Contains(item.Files, "workshop.html") {
			fmt.Fprintln(w, "To play, open workshop.html in the new folder.")
		}
	}
	if slices.Contains(item.Files, "NEXT.md") {
		if showCommands {
			fmt.Fprintf(w, "\nUse this technique in a new project\n  ftl example %s --file NEXT.md\n", item.ID)
		} else {
			fmt.Fprintln(w, "\nOpen NEXT.md for a different project using the same rule.")
		}
	}
	if item.Course != "" && item.Module > 0 {
		fmt.Fprintf(w, "Learn more with ftl learn %s --module %d\n", item.Course, item.Module)
	}
}
