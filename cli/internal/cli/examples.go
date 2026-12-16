package cli

import (
	"flag"
	"fmt"
	"io"
	"io/fs"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/examples"
)

func runExamples(assets fs.FS, cmd string, args []string, stdout, stderr io.Writer) int {
	flags := flag.NewFlagSet(cmd, flag.ContinueOnError)
	flags.SetOutput(stderr)
	asJSON := flags.Bool("json", false, "output JSON")
	usage := "ftl tips [words] [--json]"
	var file, out string
	if cmd == "example" {
		usage = "ftl example <id> [--file <path> | --out <new-folder>] [--json]"
		flags.StringVar(&file, "file", "", "print a listed text file verbatim")
		flags.StringVar(&out, "out", "", "copy files to a new folder without running them")
	}
	flags.Usage = func() {
		fmt.Fprintln(stderr, "usage:", usage)
		flags.PrintDefaults()
	}
	bools := map[string]bool{"json": true}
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
		err = printTips(assets, strings.Join(flags.Args(), " "), *asJSON, stdout)
	} else {
		empty := false
		flags.Visit(func(f *flag.Flag) { empty = empty || strings.TrimSpace(f.Value.String()) == "" })
		if flags.NArg() != 1 || empty || file != "" && out != "" {
			fmt.Fprintln(stderr, "usage:", usage)
			return 2
		}
		err = printExample(assets, flags.Arg(0), file, out, *asJSON, stdout)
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
		fmt.Fprintf(w, "%s\n  %s\n  ftl example %s\n", tip.Title, tip.Tip, tip.ID)
	}
	return nil
}

func printExample(assets fs.FS, id, file, out string, asJSON bool, w io.Writer) error {
	item, err := examples.Get(assets, id)
	if err != nil {
		return err
	}
	switch {
	case file != "":
		source, err := item.Text(assets, file)
		if err != nil {
			return err
		}
		if asJSON {
			return writeJSON(w, source)
		}
		_, err = io.WriteString(w, source.Content)
		return err
	case out != "":
		if err := item.Copy(assets, out); err != nil {
			return err
		}
		if asJSON {
			return writeJSON(w, map[string]any{"id": id, "out": out, "files": item.Files, "entry": item.Entry, "check": item.Check})
		}
		fmt.Fprintf(w, "Copied %s to %q.\n", id, out)
	default:
		if asJSON {
			return writeJSON(w, item)
		}
		fmt.Fprintf(w, "%s\n\nFiles in %s\n  %s\n", strings.TrimRight(item.Skill, "\n"), id, strings.Join(item.Files, "\n  "))
		fmt.Fprintf(w, "To read the entry file, run ftl example %s --file %s\n", id, item.Entry)
		fmt.Fprintf(w, "To copy this example, run ftl example %s --out %s\n", id, id)
	}
	fmt.Fprintf(w, "Start with %s. Inside the new folder, run %s\n", item.Entry, item.Check)
	fmt.Fprintf(w, "Learn more with ftl learn %s --module %d\n", item.Course, item.Module)
	return nil
}
