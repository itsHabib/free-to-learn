package cli

import (
	"context"
	"flag"
	"fmt"
	"io"
	"os/signal"
	"strings"
	"syscall"

	"github.com/itsHabib/free-to-learn/cli/internal/author"
)

func runAuthor(args []string, stdout, stderr io.Writer) int {
	if len(args) == 0 || args[0] == "help" || args[0] == "-h" || args[0] == "--help" {
		printAuthorUsage(stdout)
		return 0
	}
	sub := args[0]
	rest := args[1:]
	switch sub {
	case "init":
		return runAuthorInit(rest, stdout, stderr)
	case "check":
		return runAuthorCheck(rest, stdout, stderr)
	case "build":
		return runAuthorBuild(rest, stdout, stderr)
	case "cold-read":
		return runAuthorColdRead(rest, stdout, stderr)
	case "serve":
		return runAuthorServe(rest, stdout, stderr)
	default:
		fmt.Fprintf(stderr, "ftl author: unknown subcommand %q\n\n", sub)
		printAuthorUsage(stderr)
		return 2
	}
}

func runAuthorInit(args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("author init", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	tmplFlag := fsSet.String("template", "book-lab", "course template (book-lab|chalkboard-seminar)")
	dirFlag := fsSet.String("dir", "", "target output directory (defaults to ./<slug>)")
	localesFlag := fsSet.Bool("locales", false, "include 9-language localization scaffold")
	forceFlag := fsSet.Bool("force", false, "overwrite non-empty target directory")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"locales": true, "force": true, "json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() < 1 {
		fmt.Fprintln(stderr, "usage: ftl author init <slug> [--template book-lab|chalkboard-seminar] [--dir <path>] [--locales] [--force] [--json]")
		return 2
	}

	res, err := author.Init(author.InitOptions{
		Slug:     fsSet.Arg(0),
		Template: *tmplFlag,
		Dir:      *dirFlag,
		Locales:  *localesFlag,
		Force:    *forceFlag,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl author init: %v\n", err)
		return 1
	}

	if *asJSON {
		_ = writeJSON(stdout, res)
		return 0
	}
	fmt.Fprintf(stdout, "Scaffolded %s (%s) -> %s\n", res.Slug, res.Template, res.Dir)
	for _, f := range res.Files {
		fmt.Fprintf(stdout, "  + %s\n", f)
	}
	fmt.Fprintf(stdout, "\nNext steps:\n  ftl author check %s\n  ftl author build %s --out %s/dist\n  ftl author cold-read %s\n  ftl author serve %s --port 8765\n",
		res.Dir, res.Dir, res.Dir, res.Dir, res.Dir)
	return 0
}

func runAuthorCheck(args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("author check", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	staticOnly := fsSet.Bool("static", false, "skip Node.js worker case execution check")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"static": true, "json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	dir := "."
	if fsSet.NArg() > 0 {
		dir = fsSet.Arg(0)
	}

	rep, err := author.Check(author.CheckOptions{
		Dir:        dir,
		StaticOnly: *staticOnly,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl author check: %v\n", err)
		return 2
	}

	if *asJSON {
		_ = writeJSON(stdout, rep)
	} else {
		fmt.Fprint(stdout, author.FormatCheckHuman(rep))
	}
	if !rep.Passed {
		return 1
	}
	return 0
}

func runAuthorBuild(args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("author build", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	outFlag := fsSet.String("out", "", "output directory (defaults to <dir>/dist)")
	localesFlag := fsSet.Bool("locales", false, "emit 9-language localization scaffold alongside dist/index.html")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"locales": true, "json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	dir := "."
	if fsSet.NArg() > 0 {
		dir = fsSet.Arg(0)
	}

	res, err := author.Build(author.BuildOptions{
		Dir:     dir,
		OutDir:  *outFlag,
		Locales: *localesFlag,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl author build: %v\n", err)
		return 1
	}

	if *asJSON {
		_ = writeJSON(stdout, res)
		return 0
	}
	fmt.Fprintf(stdout, "Built standalone offline course %s (%s)\n", res.Slug, res.Template)
	fmt.Fprintf(stdout, "  HTML: %s (%d bytes, zero unsafe-eval, Blob Worker enabled)\n", res.IndexHTML, res.Bytes)
	if len(res.Locales) > 0 {
		fmt.Fprintf(stdout, "  Locales (%d): %s\n", len(res.Locales), strings.Join(res.Locales, ", "))
	}
	return 0
}

func runAuthorColdRead(args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("author cold-read", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	outFlag := fsSet.String("out", "", "output directory (defaults to <dir>/cold-read)")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	dir := "."
	if fsSet.NArg() > 0 {
		dir = fsSet.Arg(0)
	}

	res, err := author.ColdRead(author.ColdReadOptions{
		Dir:    dir,
		OutDir: *outFlag,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl author cold-read: %v\n", err)
		return 1
	}

	if *asJSON {
		_ = writeJSON(stdout, res)
		return 0
	}
	fmt.Fprintf(stdout, "Emitted zero-rationale Blind Cold-Reader Packet for %s\n", res.Slug)
	fmt.Fprintf(stdout, "  Hand to blind reader: %s\n", res.PacketPath)
	fmt.Fprintf(stdout, "  Report JSON Schema:   %s\n", res.SchemaPath)
	fmt.Fprintf(stdout, "  Keep private (key):   %s\n", res.AuthorKey)
	fmt.Fprintf(stdout, "  Packet SHA-256:       %s\n", res.PacketSHA256[:16])
	return 0
}

func runAuthorServe(args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("author serve", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	portFlag := fsSet.Int("port", 8765, "local preview HTTP port")
	hostFlag := fsSet.String("host", "127.0.0.1", "bind host")

	ordered := reorderFlagsFirst(args, map[string]bool{})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	dir := "."
	if fsSet.NArg() > 0 {
		dir = fsSet.Arg(0)
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := author.Serve(ctx, author.ServeOptions{
		Dir:  dir,
		Port: *portFlag,
		Host: *hostFlag,
	}, stdout); err != nil {
		fmt.Fprintf(stderr, "ftl author serve: %v\n", err)
		return 1
	}
	return 0
}

func printAuthorUsage(w io.Writer) {
	fmt.Fprint(w, `ftl author — Open-Source Direct-Teaching Course Creator Engine (v0.4.0)

Usage:
  ftl author init <slug> [--template book-lab|chalkboard-seminar] [--dir <path>] [--locales] [--force]
  ftl author check <dir> [--static] [--json]
  ftl author build <dir> [--out dist/] [--locales] [--json]
  ftl author cold-read <dir> [--out cold-read/] [--json]
  ftl author serve <dir> [--port 8765]

Workflow:
  1. ftl author init ring-buffer-lab --template book-lab
  2. ftl author check ring-buffer-lab
  3. ftl author build ring-buffer-lab --out ring-buffer-lab/dist
  4. ftl author cold-read ring-buffer-lab
  5. ftl author serve ring-buffer-lab --port 8765
`)
}
