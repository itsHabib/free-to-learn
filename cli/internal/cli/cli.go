package cli

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"os"
	"runtime"
	"strings"
	"text/tabwriter"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/exam"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/learn"
	"github.com/itsHabib/free-to-learn/cli/internal/mcp"
	"github.com/itsHabib/free-to-learn/cli/internal/packs"
	"github.com/itsHabib/free-to-learn/cli/internal/play"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
	"github.com/itsHabib/free-to-learn/cli/internal/skill"
	"github.com/itsHabib/free-to-learn/cli/internal/studio"
	"github.com/itsHabib/free-to-learn/cli/internal/tui"
	"github.com/itsHabib/free-to-learn/cli/internal/verify"
	"github.com/itsHabib/free-to-learn/cli/internal/viz"
	"github.com/itsHabib/free-to-learn/cli/internal/watch"
)

func Run(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	return RunWithStdin(assets, args, os.Stdin, stdout, stderr)
}

func RunWithStdin(assets fs.FS, args []string, stdin io.Reader, stdout, stderr io.Writer) int {
	if stdin == nil {
		stdin = os.Stdin
	}
	if len(args) == 0 {
		if ansi.IsTTY(stdout) {
			return tui.Run(assets, tui.Options{}, stdout, stderr)
		}
		printUsage(stdout)
		return 0
	}

	sub := args[0]
	rest := args[1:]

	switch sub {
	case "help", "-h", "--help":
		printUsage(stdout)
		return 0
	case "dash", "studio", "tui":
		return runDash(assets, rest, stdout, stderr)
	case "play", "playground":
		return runPlay(assets, rest, stdin, stdout, stderr)
	case "mcp":
		return runMCP(assets, rest, stdin, stdout, stderr)
	case "packs", "pack":
		return runPacks(assets, rest, stdout, stderr)
	case "watch":
		return runWatch(assets, rest, stdout, stderr)
	case "viz":
		return runViz(assets, rest, stdout, stderr)
	case "version", "-v", "--version":
		return runVersion(rest, stdout, stderr)
	case "list", "ls":
		return runList(assets, rest, stdout, stderr)
	case "catalog", "courses":
		return runCatalog(assets, rest, stdout, stderr)
	case "info", "show":
		return runInfo(assets, rest, stdout, stderr)
	case "practice":
		return runPractice(assets, rest, stdout, stderr)
	case "learn":
		return runLearn(assets, rest, stdout, stderr)
	case "jam", "lab":
		return runJam(assets, rest, stdout, stderr)
	case "verify":
		return runVerify(assets, rest, stdout, stderr)
	case "exam":
		return runExam(assets, rest, stdout, stderr)
	case "status", "progress":
		return runStatus(assets, sub, rest, stdout, stderr)
	case "tips", "tip", "examples", "example":
		return runExamples(assets, sub, rest, stdout, stderr)
	case "skill":
		return runSkill(assets, rest, stdout, stderr)
	case "author":
		return runAuthor(rest, stdout, stderr)
	case "doctor":
		return runDoctor(assets, rest, stdout, stderr)
	default:
		fmt.Fprintf(stderr, "ftl: unknown command %q\n\n", sub)
		printUsage(stderr)
		return 2
	}
}

func validateNoFlagSwallow(args []string, boolFlags map[string]bool) error {
	for i := 0; i < len(args); i++ {
		tok := args[i]
		if tok == "--" {
			break
		}
		if strings.HasPrefix(tok, "-") && len(tok) > 1 && !strings.Contains(tok, "=") {
			name := strings.TrimLeft(tok, "-")
			if name == "h" || name == "help" || boolFlags[name] {
				continue
			}
			if i+1 >= len(args) {
				return fmt.Errorf("flag needs an argument: %s", tok)
			}
			if strings.HasPrefix(args[i+1], "-") && len(args[i+1]) > 1 {
				return fmt.Errorf("flag %s requires a value (got flag %q; pass %s=<value> if intentional)", tok, args[i+1], tok)
			}
			i++
		}
	}
	return nil
}

func reorderFlagsFirst(args []string, boolFlags map[string]bool) []string {
	var flagsPart []string
	var posPart []string
	for i := 0; i < len(args); i++ {
		tok := args[i]
		if tok == "--" {
			posPart = append(posPart, args[i+1:]...)
			break
		}
		if strings.HasPrefix(tok, "-") && len(tok) > 1 {
			flagsPart = append(flagsPart, tok)
			if !strings.Contains(tok, "=") {
				name := strings.TrimLeft(tok, "-")
				if !boolFlags[name] && i+1 < len(args) && !(strings.HasPrefix(args[i+1], "-") && len(args[i+1]) > 1) {
					flagsPart = append(flagsPart, args[i+1])
					i++
				}
			}
		} else {
			posPart = append(posPart, tok)
		}
	}
	if len(posPart) > 0 {
		if strings.HasPrefix(posPart[0], "-") {
			flagsPart = append(flagsPart, "--")
		}
		flagsPart = append(flagsPart, posPart...)
	}
	return flagsPart
}

func writeJSON(w io.Writer, v any) error {
	enc := json.NewEncoder(w)
	enc.SetEscapeHTML(false)
	enc.SetIndent("", "  ")
	return enc.Encode(v)
}

func runVersion(args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("version", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	asJSON := fsSet.Bool("json", false, "output JSON")
	if err := fsSet.Parse(reorderFlagsFirst(args, map[string]bool{"json": true})); err != nil {
		return 2
	}
	if *asJSON {
		_ = writeJSON(stdout, map[string]string{
			"name":       "ftl",
			"edition":    studio.Edition,
			"version":    ftl.Version,
			"commit":     ftl.Commit,
			"build_date": ftl.BuildDate,
			"go":         runtime.Version(),
			"platform":   runtime.GOOS + "/" + runtime.GOARCH,
		})
		return 0
	}
	fmt.Fprintf(stdout, "ftl %s (%s/%s, %s, commit %s, %s edition)\n", ftl.Version, runtime.GOOS, runtime.GOARCH, runtime.Version(), ftl.Commit, studio.Edition)
	return 0
}

type listCourseItem struct {
	Order       int    `json:"order"`
	Slug        string `json:"slug"`
	Title       string `json:"title"`
	URL         string `json:"url"`
	ModuleCount int    `json:"learn_module_count"`
	PartACount  int    `json:"part_a_question_count"`
	PartBLabCnt int    `json:"part_b_lab_count"`
	PartCCount  int    `json:"part_c_challenge_count"`
}

func runList(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("list", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	asJSON := fsSet.Bool("json", false, "output JSON")
	allFlag := fsSet.Bool("all", false, "list all Free to Learn catalog courses")
	catalogFlag := fsSet.Bool("catalog", false, "list all Free to Learn catalog courses")
	repoFlag := fsSet.String("repo", "", "optional path to local Free to Learn repository")
	if err := fsSet.Parse(reorderFlagsFirst(args, map[string]bool{"json": true, "all": true, "catalog": true})); err != nil {
		return 2
	}
	if *allFlag || *catalogFlag {
		catArgs := []string{}
		if *asJSON {
			catArgs = append(catArgs, "--json")
		}
		if *repoFlag != "" {
			catArgs = append(catArgs, "--repo", *repoFlag)
		}
		return runCatalog(assets, catArgs, stdout, stderr)
	}

	packs, err := catalog.LoadAll(assets)
	if err != nil {
		fmt.Fprintf(stderr, "ftl list: %v\n", err)
		return 1
	}

	items := make([]listCourseItem, 0, len(packs))
	totalModules := 0
	totalPartA := 0
	totalLabs := 0
	totalPartC := 0
	for _, pk := range packs {
		mc := len(pk.LearnModules)
		ac := len(pk.PartA.Questions)
		bc := len(pk.Cases)
		cc := len(pk.PartC.Challenges)
		totalModules += mc
		totalPartA += ac
		totalLabs += bc
		totalPartC += cc
		items = append(items, listCourseItem{
			Order:       pk.Order,
			Slug:        pk.Slug,
			Title:       pk.Title,
			URL:         pk.URL,
			ModuleCount: mc,
			PartACount:  ac,
			PartBLabCnt: bc,
			PartCCount:  cc,
		})
	}

	if *asJSON {
		_ = writeJSON(stdout, map[string]any{
			"course_count":            len(items),
			"total_learn_modules":     totalModules,
			"total_part_a_questions":  totalPartA,
			"total_practical_labs":    totalLabs,
			"total_part_c_challenges": totalPartC,
			"courses":                 items,
		})
		return 0
	}

	tw := tabwriter.NewWriter(stdout, 0, 2, 2, ' ', 0)
	fmt.Fprintf(tw, "#\tSLUG\tTITLE\tMODULES\tPART A\tLABS\tPART C\tLIVE COURSE URL\n")
	fmt.Fprintf(tw, "--\t----\t-----\t-------\t------\t----\t------\t---------------\n")
	for _, it := range items {
		fmt.Fprintf(tw, "%02d\t%s\t%s\t%d\t%d\t%d\t%d\t%s\n",
			it.Order, it.Slug, it.Title, it.ModuleCount, it.PartACount, it.PartBLabCnt, it.PartCCount, it.URL)
	}
	_ = tw.Flush()
	fmt.Fprintf(stdout, "\n%d courses · %d guided modules · %d scenario questions · %d practical labs · %d design & transfer challenges (100%% embedded)\n",
		len(items), totalModules, totalPartA, totalLabs, totalPartC)
	fmt.Fprintln(stdout, "Tip: run `ftl catalog` (or `ftl list --all`) to browse all Free to Learn courses.")
	return 0
}

type catalogCourseItem struct {
	Order         int    `json:"order"`
	Slug          string `json:"slug"`
	RepoDir       string `json:"repo_dir,omitempty"`
	Title         string `json:"title"`
	Format        string `json:"format"`
	EmbeddedPack  bool   `json:"embedded_pack"`
	StudioCommand string `json:"studio_command,omitempty"`
	LocalPath     string `json:"local_path,omitempty"`
	URL           string `json:"url"`
}

func runCatalog(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("catalog", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	repoFlag := fsSet.String("repo", "", "optional path to local Free to Learn repository")
	asJSON := fsSet.Bool("json", false, "output JSON")
	if err := fsSet.Parse(reorderFlagsFirst(args, map[string]bool{"json": true})); err != nil {
		return 2
	}

	repoRoot := catalog.ResolveRepoRoot(*repoFlag)
	entries := catalog.AllCatalogCourses()
	items := make([]catalogCourseItem, 0, len(entries))
	embeddedCnt := 0
	localCnt := 0
	for _, c := range entries {
		if c.EmbeddedPack {
			embeddedCnt++
		}
		loc := catalog.ResolveLocalCoursePath(repoRoot, c)
		if loc != "" {
			localCnt++
		}
		items = append(items, catalogCourseItem{
			Order:         c.Order,
			Slug:          c.Slug,
			RepoDir:       c.RepoDir,
			Title:         c.Title,
			Format:        c.Format,
			EmbeddedPack:  c.EmbeddedPack,
			LocalPath:     loc,
			StudioCommand: c.StudioCommand(),
			URL:           c.URL,
		})
	}

	if *asJSON {
		_ = writeJSON(stdout, map[string]any{
			"catalog_course_count":  len(items),
			"embedded_pack_count":   embeddedCnt,
			"browser_project_count": len(items) - embeddedCnt,
			"local_courses_found":   localCnt,
			"courses":               items,
		})
		return 0
	}

	tw := tabwriter.NewWriter(stdout, 0, 2, 2, ' ', 0)
	if repoRoot != "" {
		fmt.Fprintf(tw, "#\tSLUG\tCLI PACK\tFORMAT\tLOCAL PATH\tTITLE\n")
		fmt.Fprintf(tw, "--\t----\t--------\t------\t----------\t-----\n")
		for _, it := range items {
			packTag := "-"
			if it.EmbeddedPack {
				packTag = "3-part CLI"
			}
			loc := it.LocalPath
			if loc == "" {
				loc = "-"
			}
			fmt.Fprintf(tw, "%02d\t%s\t%s\t%s\t%s\t%s\n", it.Order, it.Slug, packTag, it.Format, loc, it.Title)
		}
	} else {
		fmt.Fprintf(tw, "#\tSLUG\tCLI PACK\tFORMAT\tTITLE\tURL\n")
		fmt.Fprintf(tw, "--\t----\t--------\t------\t-----\t---\n")
		for _, it := range items {
			packTag := "-"
			if it.EmbeddedPack {
				packTag = "3-part CLI"
			}
			fmt.Fprintf(tw, "%02d\t%s\t%s\t%s\t%s\t%s\n", it.Order, it.Slug, packTag, it.Format, it.Title, it.URL)
		}
	}
	_ = tw.Flush()
	fmt.Fprintf(stdout, "\n%d total Free to Learn courses (%d embedded 3-part terminal studio packs + %d browser/project courses)\n",
		len(items), embeddedCnt, len(items)-embeddedCnt)
	return 0
}

func runInfo(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("info", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	repoFlag := fsSet.String("repo", "", "optional path to local Free to Learn repository")
	asJSON := fsSet.Bool("json", false, "output JSON")
	if err := fsSet.Parse(reorderFlagsFirst(args, map[string]bool{"json": true})); err != nil {
		return 2
	}
	if fsSet.NArg() < 1 {
		fmt.Fprintln(stderr, "usage: ftl info <slug> [--repo <dir>] [--json]")
		return 2
	}

	entry, ok := catalog.LookupCatalogCourse(fsSet.Arg(0))
	if !ok {
		fmt.Fprintf(stderr, "ftl info: unknown course %q (run `ftl catalog` to list all Free to Learn courses)\n", fsSet.Arg(0))
		return 1
	}

	repoRoot := catalog.ResolveRepoRoot(*repoFlag)
	localPath := catalog.ResolveLocalCoursePath(repoRoot, *entry)

	payload := map[string]any{
		"order":         entry.Order,
		"slug":          entry.Slug,
		"repo_dir":      entry.RepoDir,
		"title":         entry.Title,
		"format":        entry.Format,
		"url":           entry.URL,
		"embedded_pack": entry.EmbeddedPack,
	}
	if cmd := entry.StudioCommand(); cmd != "" {
		payload["studio_command"] = cmd
	}
	if localPath != "" {
		payload["local_path"] = localPath
	}
	if entry.EmbeddedPack {
		if pk, err := catalog.BySlug(assets, entry.Slug); err == nil {
			payload["summary"] = pk.Summary
			if len(pk.Practice) > 0 {
				payload["practice_questions"] = len(pk.Practice)
				payload["practice_command"] = "ftl practice " + pk.Slug
			}
			payload["learn_modules"] = len(pk.LearnModules)
			payload["part_a_questions"] = len(pk.PartA.Questions)
			payload["part_b_labs"] = len(pk.Cases)
			payload["part_c_challenges"] = len(pk.PartC.Challenges)
		}
	}

	if *asJSON {
		_ = writeJSON(stdout, payload)
		return 0
	}

	fmt.Fprintf(stdout, "#%02d · %s (%s)\n", entry.Order, entry.Title, entry.Format)
	fmt.Fprintf(stdout, "Slug:      %s\n", entry.Slug)
	if strings.HasPrefix(entry.URL, "https://") {
		fmt.Fprintf(stdout, "Live Lab:  %s\n", entry.URL)
	}
	if cmd := entry.StudioCommand(); cmd != "" {
		fmt.Fprintf(stdout, "Studio:    %s (requires Studio edition)\n", cmd)
	}
	if localPath != "" {
		fmt.Fprintf(stdout, "Repo Path: %s\n", localPath)
	}
	if entry.EmbeddedPack {
		fmt.Fprintf(stdout, "CLI Pack:  Embedded (5 learn modules · 12 Part A scenarios · 3 Part B labs · 3 Part C challenges)\n")
		if cmd, ok := payload["practice_command"]; ok {
			fmt.Fprintln(stdout, payload["summary"])
			fmt.Fprintf(stdout, "Start:     ftl learn %s --module 1 --socratic\n", entry.Slug)
			fmt.Fprintf(stdout, "Practice:  %s (%d questions with feedback)\n", cmd, payload["practice_questions"])
		} else {
			fmt.Fprintf(stdout, "Start:     ftl learn %s\n", entry.Slug)
		}
	} else {
		fmt.Fprintf(stdout, "CLI Pack:  Browser / GitHub project course (open %s)\n", entry.URL)
	}
	return 0
}

func runLearn(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("learn", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	modFlag := fsSet.Int("module", 0, "module number (1..5)")
	compFlag := fsSet.Int("complete", 0, "mark module N completed in progress.json (1..5)")
	resetFlag := fsSet.Bool("reset", false, "reset learn module progress for this course")
	socraticFlag := fsSet.Bool("socratic", false, "pause before revealing prediction & transfer walkthrough")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"reset": true, "socratic": true, "json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() < 1 {
		fmt.Fprintln(stderr, "usage: ftl learn <slug> [--module 1..5] [--complete 1..5] [--reset] [--socratic] [--json]")
		return 2
	}
	modVisited := false
	compVisited := false
	fsSet.Visit(func(f *flag.Flag) {
		if f.Name == "module" {
			modVisited = true
		}
		if f.Name == "complete" {
			compVisited = true
		}
	})
	if (modVisited && *modFlag < 1) || (compVisited && *compFlag < 1) {
		fmt.Fprintln(stderr, "ftl learn: module number must be >= 1")
		return 2
	}

	view, err := learn.Run(assets, learn.Options{
		Slug:      fsSet.Arg(0),
		ModuleNum: *modFlag,
		CompleteN: *compFlag,
		Reset:     *resetFlag,
		Socratic:  *socraticFlag,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl learn: %v\n", err)
		return 1
	}

	if *asJSON {
		_ = writeJSON(stdout, view)
		return 0
	}
	fmt.Fprint(stdout, learn.FormatHuman(view, *socraticFlag))
	return 0
}

func runJam(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("jam", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	caseFlag := fsSet.String("case", "1", "Practical Lab case (1, 2, or 3)")
	dirFlag := fsSet.String("dir", "", "target workspace directory")
	forceFlag := fsSet.Bool("force", false, "overwrite existing ftl workspace")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"force": true, "json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() != 1 {
		fmt.Fprintln(stderr, "usage: ftl jam <slug> [--case 1|2|3] [--dir <target-dir>] [--force] [--json]")
		return 2
	}

	res, err := jam.Materialize(assets, jam.Options{
		Slug:  fsSet.Arg(0),
		Case:  *caseFlag,
		Dir:   *dirFlag,
		Force: *forceFlag,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl jam: %v\n", err)
		return 1
	}

	if *asJSON {
		_ = writeJSON(stdout, res)
		return 0
	}
	fmt.Fprint(stdout, jam.FormatHuman(res))
	return 0
}

func runVerify(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("verify", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	dirFlag := fsSet.String("dir", "", "Practical Lab workspace directory containing .ftl-jam.json")
	asJSON := fsSet.Bool("json", false, "output structured JSON report")

	ordered := reorderFlagsFirst(args, map[string]bool{"json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	targetDir := *dirFlag
	if fsSet.NArg() > 1 || (targetDir != "" && fsSet.NArg() > 0) {
		fmt.Fprintln(stderr, "ftl verify: provide one workspace directory. Quote paths containing spaces.")
		return 2
	}
	if fsSet.NArg() == 1 {
		targetDir = fsSet.Arg(0)
	}

	rep, err := verify.Run(assets, verify.Options{Dir: targetDir})
	if err != nil {
		fmt.Fprintf(stderr, "ftl verify: %v\n", err)
		return verify.ExitUsageOrRuntime
	}

	if *asJSON {
		_ = writeJSON(stdout, rep)
	} else {
		fmt.Fprint(stdout, verify.FormatHuman(rep))
	}
	return rep.ExitCode
}

func runExam(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("exam", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	partFlag := fsSet.String("part", "", "exam part: a (Scenario Exam), b (Practical Labs), or c (Design & Transfer Exam)")
	submitFlag := fsSet.String("submit", "", "submit Part A answers (e.g. A,C,B,... or path.json)")
	caseFlag := fsSet.String("case", "1", "Part B Practical Lab case (1, 2, or 3)")
	dirFlag := fsSet.String("dir", "", "Part B workspace directory")
	forceFlag := fsSet.Bool("force", false, "reset existing Part B workspace")
	rubricFlag := fsSet.Bool("examiner-rubric", false, "show the Part C review guide or hints for Part B")
	agentAlias := fsSet.Bool("agent-rubric", false, "alias for --examiner-rubric")
	completeFlag := fsSet.Bool("complete", false, "mark Part C complete in progress.json after Socratic defense")
	asJSON := fsSet.Bool("json", false, "output JSON")

	bools := map[string]bool{
		"force":           true,
		"examiner-rubric": true,
		"agent-rubric":    true,
		"complete":        true,
		"json":            true,
	}
	ordered := reorderFlagsFirst(args, bools)
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() < 1 {
		fmt.Fprintln(stderr, "usage: ftl exam <slug> [--part a|b|c] [--submit <A,C,B,...|path.json>] [--case 1|2|3] [--examiner-rubric] [--json]")
		return 2
	}

	caseExplicit := false
	fsSet.Visit(func(f *flag.Flag) {
		if f.Name == "case" {
			caseExplicit = true
		}
	})

	opts := exam.Options{
		Slug:           fsSet.Arg(0),
		Part:           strings.ToLower(strings.TrimSpace(*partFlag)),
		Submit:         *submitFlag,
		Case:           *caseFlag,
		CaseExplicit:   caseExplicit,
		Dir:            *dirFlag,
		Force:          *forceFlag,
		ExaminerRubric: *rubricFlag || *agentAlias,
		Complete:       *completeFlag,
	}

	// Default part selection when unambiguous flags are supplied
	if opts.Part == "" {
		if strings.TrimSpace(opts.Submit) != "" {
			opts.Part = "a"
		} else if opts.ExaminerRubric {
			opts.Part = "c"
		} else if caseExplicit || strings.TrimSpace(opts.Dir) != "" {
			opts.Part = "b"
		}
	}

	switch opts.Part {
	case "":
		ov, err := exam.BuildSuiteOverview(assets, opts)
		if err != nil {
			fmt.Fprintf(stderr, "ftl exam: %v\n", err)
			return 1
		}
		if *asJSON {
			_ = writeJSON(stdout, ov)
		} else {
			fmt.Fprint(stdout, exam.FormatSuiteOverviewHuman(ov))
		}
		return 0

	case "a", "9a":
		if opts.ExaminerRubric {
			fmt.Fprintln(stderr, "ftl exam: --examiner-rubric is prohibited on Part A to prevent answer-key leakage (submit answers via --submit)")
			return 2
		}
		if strings.TrimSpace(opts.Submit) != "" {
			rep, err := exam.GradePartA(assets, opts)
			if err != nil {
				fmt.Fprintf(stderr, "ftl exam --part a --submit: %v\n", err)
				return 2
			}
			if *asJSON {
				_ = writeJSON(stdout, rep)
			} else {
				fmt.Fprint(stdout, exam.FormatPartAGradeHuman(rep))
			}
			if !rep.Passed {
				return 1
			}
			return 0
		}
		view, err := exam.BuildPartAPrompt(assets, opts)
		if err != nil {
			fmt.Fprintf(stderr, "ftl exam --part a: %v\n", err)
			return 1
		}
		if *asJSON {
			_ = writeJSON(stdout, view)
		} else {
			fmt.Fprint(stdout, exam.FormatPartAPromptHuman(view))
		}
		return 0

	case "b", "9b":
		view, err := exam.RunPartB(assets, opts)
		if err != nil {
			fmt.Fprintf(stderr, "ftl exam --part b: %v\n", err)
			return 1
		}
		if *asJSON || opts.ExaminerRubric {
			_ = writeJSON(stdout, view)
		} else {
			fmt.Fprint(stdout, exam.FormatPartBHuman(view))
		}
		return 0

	case "c", "9c":
		if opts.ExaminerRubric {
			pkt, err := exam.BuildPartCExaminerRubric(assets, opts)
			if err != nil {
				fmt.Fprintf(stderr, "ftl exam --part c: %v\n", err)
				return 1
			}
			_ = writeJSON(stdout, pkt)
			return 0
		}
		view, err := exam.BuildPartCPrompt(assets, opts)
		if err != nil {
			fmt.Fprintf(stderr, "ftl exam --part c: %v\n", err)
			return 1
		}
		if *asJSON {
			_ = writeJSON(stdout, view)
		} else {
			fmt.Fprint(stdout, exam.FormatPartCPromptHuman(view))
		}
		return 0

	default:
		fmt.Fprintf(stderr, "ftl exam: unknown --part %q (valid parts: a, b, c)\n", opts.Part)
		return 2
	}
}

type statusCourseRow struct {
	Order               int      `json:"order"`
	Slug                string   `json:"slug"`
	Title               string   `json:"title"`
	PracticeAttempts    int      `json:"practice_attempts,omitempty"`
	PracticeNextCommand string   `json:"practice_next_command,omitempty"`
	LearnCompleted      int      `json:"learn_completed"`
	LearnTotal          int      `json:"learn_total"`
	PartAPassed         bool     `json:"part_a_passed"`
	PartAAttempts       int      `json:"part_a_attempts"`
	PartABest           int      `json:"part_a_best"`
	PartATotal          int      `json:"part_a_total"`
	PartBVerified       []string `json:"part_b_verified_cases"`
	PartBTotal          int      `json:"part_b_total"`
	PartCCompleted      bool     `json:"part_c_completed"`
	Certified           bool     `json:"certified"`
}

func runStatus(assets fs.FS, cmdName string, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet(cmdName, flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	resetFlag := fsSet.Bool("reset", false, "reset recorded progress (all courses, or <slug> if provided)")
	asJSON := fsSet.Bool("json", false, "output JSON")

	ordered := reorderFlagsFirst(args, map[string]bool{"reset": true, "json": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}

	slugFilter := ""
	if fsSet.NArg() > 0 {
		pk, err := catalog.BySlug(assets, fsSet.Arg(0))
		if err != nil {
			fmt.Fprintf(stderr, "ftl %s: %v\n", cmdName, err)
			return 1
		}
		slugFilter = pk.Slug
	}

	if *resetFlag {
		p, err := progress.ResetCourseOrAll("", slugFilter)
		if err != nil {
			fmt.Fprintf(stderr, "ftl %s --reset: %v\n", cmdName, err)
			return 1
		}
		if *asJSON {
			_ = writeJSON(stdout, map[string]any{"reset": true, "slug": slugFilter, "progress_path": p})
		} else if slugFilter != "" {
			fmt.Fprintf(stdout, "Reset progress for %s (%s)\n", slugFilter, p)
		} else {
			fmt.Fprintf(stdout, "Reset all course progress (%s)\n", p)
		}
		return 0
	}

	packs, err := catalog.LoadAll(assets)
	if err != nil {
		fmt.Fprintf(stderr, "ftl %s: %v\n", cmdName, err)
		return 1
	}
	store, progPath, err := progress.Load("")
	if err != nil {
		fmt.Fprintf(stderr, "ftl %s: %v\n", cmdName, err)
		return 1
	}

	rows := make([]statusCourseRow, 0, len(packs))
	totalLearnDone := 0
	totalLearnMax := 0
	totalPartAPass := 0
	totalPartBDone := 0
	totalPartBMax := 0
	totalPartCPass := 0
	totalCertified := 0

	for _, pk := range packs {
		if slugFilter != "" && pk.Slug != slugFilter {
			continue
		}
		cp := store.EnsureCourse(pk.Slug)
		row := statusCourseRow{
			Order:               pk.Order,
			Slug:                pk.Slug,
			Title:               pk.Title,
			PracticeAttempts:    len(cp.Practice),
			PracticeNextCommand: learn.NextPracticeCommand(&pk, cp.Practice),
			LearnCompleted:      len(cp.Learn.CompletedModules),
			LearnTotal:          len(pk.LearnModules),
			PartAPassed:         cp.PartA.Passed,
			PartAAttempts:       cp.PartA.Attempts,
			PartABest:           cp.PartA.BestScore,
			PartATotal:          len(pk.PartA.Questions),
			PartBVerified:       append([]string(nil), cp.PartB.VerifiedCases...),
			PartBTotal:          len(pk.Cases),
			PartCCompleted:      cp.PartC.Completed,
			Certified:           cp.Certified,
		}
		totalLearnDone += row.LearnCompleted
		totalLearnMax += row.LearnTotal
		if row.PartAPassed {
			totalPartAPass++
		}
		totalPartBDone += len(row.PartBVerified)
		totalPartBMax += row.PartBTotal
		if row.PartCCompleted {
			totalPartCPass++
		}
		if row.Certified {
			totalCertified++
		}
		rows = append(rows, row)
	}

	if *asJSON {
		_ = writeJSON(stdout, map[string]any{
			"progress_path":         progPath,
			"course_count":          len(rows),
			"certified_courses":     totalCertified,
			"learn_modules_done":    totalLearnDone,
			"learn_modules_total":   totalLearnMax,
			"part_a_courses_passed": totalPartAPass,
			"part_b_labs_verified":  totalPartBDone,
			"part_b_labs_total":     totalPartBMax,
			"part_c_courses_passed": totalPartCPass,
			"courses":               rows,
		})
		return 0
	}

	fmt.Fprintf(stdout, "=== FTL MASTERY PROGRESS (%s) ===\n\n", progPath)
	tw := tabwriter.NewWriter(stdout, 0, 2, 2, ' ', 0)
	fmt.Fprintf(tw, "#\tSLUG\tLEARN\tPART A\tPART B\tPART C\tSTATUS\n")
	fmt.Fprintf(tw, "--\t----\t-----\t------\t------\t------\t------\n")
	for _, r := range rows {
		paStr := fmt.Sprintf("%d/%d", r.PartABest, r.PartATotal)
		if r.PartAPassed {
			if r.PartAAttempts == 1 {
				paStr += " PASS (1st)"
			} else {
				paStr += fmt.Sprintf(" PASS (%d tries)", r.PartAAttempts)
			}
		} else if r.PartAAttempts > 0 {
			paStr += fmt.Sprintf(" (%d tries)", r.PartAAttempts)
		}
		pbStr := fmt.Sprintf("%d/%d", len(r.PartBVerified), r.PartBTotal)
		if len(r.PartBVerified) >= r.PartBTotal && r.PartBTotal > 0 {
			pbStr += " PASS"
		}
		pcStr := "-"
		if r.PartCCompleted {
			pcStr = "PASS"
		}
		stStr := "IN PROGRESS"
		if r.Certified {
			stStr = "CERTIFIED"
		} else if r.PracticeAttempts == 0 && r.LearnCompleted == 0 && r.PartABest == 0 && len(r.PartBVerified) == 0 && !r.PartCCompleted {
			stStr = "NOT STARTED"
		}
		fmt.Fprintf(tw, "%02d\t%s\t%d/%d\t%s\t%s\t%s\t%s\n",
			r.Order, r.Slug, r.LearnCompleted, r.LearnTotal, paStr, pbStr, pcStr, stStr)
	}
	_ = tw.Flush()
	if len(rows) == 1 && rows[0].PracticeAttempts > 0 {
		fmt.Fprintf(stdout, "Practice answers saved: %d (separate from the exam)\n", rows[0].PracticeAttempts)
		if cmd := rows[0].PracticeNextCommand; cmd != "" {
			fmt.Fprintf(stdout, "Next unanswered question: %s\n", cmd)
		}
	}
	fmt.Fprintf(stdout, "\nSummary: %d/%d Certified · %d/%d Learn Modules · %d/%d Part A Passed · %d/%d Part B Labs · %d/%d Part C Passed\n",
		totalCertified, len(rows), totalLearnDone, totalLearnMax, totalPartAPass, len(rows), totalPartBDone, totalPartBMax, totalPartCPass, len(rows))
	return 0
}

func runSkill(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	if len(args) == 0 || (args[0] != "install" && args[0] != "print" && args[0] != "mcp") {
		fmt.Fprintln(stderr, "usage: ftl skill install [--mcp] [--target claude|codex|antigravity|cursor|all|stdout] [--dry-run] [--force]")
		return 2
	}
	sub := args[0]
	fsSet := flag.NewFlagSet("skill "+sub, flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	defaultTarget := ""
	if sub == "print" {
		defaultTarget = "stdout"
	}
	targetFlag := fsSet.String("target", defaultTarget, "agent target (claude|codex|antigravity|cursor|claude-desktop|all|stdout)")
	skillNameFlag := fsSet.String("skill", "", "skill name (ftl|ftl-course-creator|all)")
	homeFlag := fsSet.String("home", "", "override home directory (for testing/sandboxes)")
	dryRunFlag := fsSet.Bool("dry-run", false, "preview target path without writing")
	forceFlag := fsSet.Bool("force", false, "overwrite customized SKILL.md if already present")
	mcpFlag := fsSet.Bool("mcp", false, "print zero-config `ftl mcp` setup instructions (e.g. claude mcp add ftl -- ftl mcp)")
	asJSON := fsSet.Bool("json", false, "output JSON")

	skillBools := map[string]bool{"dry-run": true, "force": true, "mcp": true, "json": true}
	if err := validateNoFlagSwallow(args[1:], skillBools); err != nil {
		fmt.Fprintf(stderr, "ftl skill %s: %v\n", sub, err)
		return 2
	}
	ordered := reorderFlagsFirst(args[1:], skillBools)
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() > 0 {
		fmt.Fprintf(stderr, "ftl skill %s: unexpected argument %q (use --target %s)\n", sub, fsSet.Arg(0), fsSet.Arg(0))
		return 2
	}

	if sub == "mcp" || *mcpFlag {
		t := strings.TrimSpace(*targetFlag)
		if t == "stdout" {
			t = "all"
		}
		out, err := mcp.FormatSetupInstructions(t, *asJSON)
		if err != nil {
			fmt.Fprintf(stderr, "ftl skill %s --mcp: %v\n", sub, err)
			return 2
		}
		fmt.Fprint(stdout, out)
		return 0
	}

	if sub == "print" {
		name := *skillNameFlag
		if name == "" {
			name = "ftl"
		}
		content, err := skill.ReadNamedTemplate(assets, name)
		if err != nil {
			fmt.Fprintf(stderr, "ftl skill print: %v\n", err)
			return 1
		}
		res := []skill.InstallResult{{
			Skill:   name,
			Target:  "stdout",
			DryRun:  true,
			Content: string(content),
		}}
		if *asJSON {
			_ = writeJSON(stdout, res)
			return 0
		}
		fmt.Fprint(stdout, string(content))
		return 0
	}

	results, err := skill.Install(assets, skill.InstallOptions{
		Target:    *targetFlag,
		SkillName: *skillNameFlag,
		Home:      *homeFlag,
		DryRun:    *dryRunFlag,
		Force:     *forceFlag,
	})
	if err != nil {
		fmt.Fprintf(stderr, "ftl skill install: %v\n", err)
		return 1
	}

	if *asJSON {
		_ = writeJSON(stdout, results)
		return 0
	}

	for _, r := range results {
		if r.Target == "stdout" {
			fmt.Fprint(stdout, r.Content)
			continue
		}
		skillLabel := r.Skill
		if skillLabel == "" {
			skillLabel = "ftl"
		}
		if r.DryRun {
			fmt.Fprintf(stdout, "[dry-run] would install %s SKILL.md (%s) -> %s\n", skillLabel, r.Target, r.Path)
		} else {
			fmt.Fprintf(stdout, "Installed %s SKILL.md (%s) -> %s\n", skillLabel, r.Target, r.Path)
		}
	}
	return 0
}

func runDoctor(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("doctor", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	asJSON := fsSet.Bool("json", false, "output JSON")
	if err := fsSet.Parse(reorderFlagsFirst(args, map[string]bool{"json": true})); err != nil {
		return 2
	}

	rep := verify.Doctor(assets)
	if *asJSON {
		_ = writeJSON(stdout, rep)
	} else {
		fmt.Fprint(stdout, verify.FormatDoctorHuman(rep))
	}
	if !rep.Healthy {
		return 1
	}
	return 0
}

func runDash(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("dash", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	selectFlag := fsSet.String("select", "", "highlight course slug on launch")
	snapshotFlag := fsSet.Bool("snapshot", false, "render a single truecolor studio frame and exit")
	ordered := reorderFlagsFirst(args, map[string]bool{"snapshot": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	sel := *selectFlag
	if sel == "" && fsSet.NArg() > 0 {
		sel = fsSet.Arg(0)
	}
	return tui.Run(assets, tui.Options{
		SelectSlug: sel,
		Snapshot:   *snapshotFlag,
	}, stdout, stderr)
}

func runWatch(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("watch", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	dirFlag := fsSet.String("dir", "", "lab workspace directory")
	caseFlag := fsSet.String("case", "", "lab case (1, 2, or 3)")
	onceFlag := fsSet.Bool("once", false, "show the current lab results once and exit")
	ordered := reorderFlagsFirst(args, map[string]bool{"once": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() > 1 {
		fmt.Fprintln(stderr, "usage: ftl watch [<slug>] [--case 1|2|3] [--dir <workspace>] [--once]")
		return 2
	}
	slug := ""
	if fsSet.NArg() > 0 {
		slug = fsSet.Arg(0)
	}
	return watch.Run(assets, watch.Options{
		Slug: slug,
		Case: *caseFlag,
		Dir:  *dirFlag,
		Once: *onceFlag,
	}, stdout, stderr)
}

func runViz(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("viz", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	framesFlag := fsSet.Int("frames", 0, "number of animation frames")
	onceFlag := fsSet.Bool("once", false, "render a single truecolor visualizer frame and exit")
	ordered := reorderFlagsFirst(args, map[string]bool{"once": true})
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() < 1 {
		fmt.Fprintln(stderr, "usage: ftl viz <slug> [--once] [--frames N]")
		return 2
	}
	return viz.Run(assets, viz.Options{
		Slug:   fsSet.Arg(0),
		Frames: *framesFlag,
		Once:   *onceFlag,
	}, stdout, stderr)
}

func runPlay(assets fs.FS, args []string, stdin io.Reader, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("play", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	keysFlag := fsSet.String("keys", "", "scripted keystrokes to apply before rendering")
	onceFlag := fsSet.Bool("once", false, "render a single playground frame and exit")
	snapshotFlag := fsSet.Bool("snapshot", false, "alias for --once")
	framesFlag := fsSet.Int("frames", 0, "maximum frames to render in TTY loop")
	colsFlag := fsSet.Int("cols", 0, "override terminal width in columns")
	listFlag := fsSet.Bool("list", false, "list all 60fps interactive playgrounds")
	asJSON := fsSet.Bool("json", false, "output structured telemetry and ASCII snapshot as JSON")
	noOpen := fsSet.Bool("no-open", false, "print the browser lab URL without opening a window")
	previous := fsSet.Bool("previous", false, "reopen a lab at its earlier Studio address to recover browser notes")
	experiment := fsSet.String("experiment", "", "read local edits from a separate experiment.json file (ocean only)")

	playBools := map[string]bool{
		"no-open":  true,
		"previous": true,
		"once":     true,
		"snapshot": true,
		"list":     true,
		"json":     true,
	}
	if err := validateNoFlagSwallow(args, playBools); err != nil {
		fmt.Fprintf(stderr, "ftl play: %v\n", err)
		return 2
	}
	ordered := reorderFlagsFirst(args, playBools)
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() > 1 {
		fmt.Fprintf(stderr, "ftl play: unexpected extra argument %q\n", fsSet.Arg(1))
		return 2
	}
	slug := ""
	if fsSet.NArg() > 0 {
		slug = fsSet.Arg(0)
	}
	lab := strings.ToLower(strings.TrimSpace(slug))
	if c, ok := catalog.LookupCatalogCourse(lab); ok && c.BrowserLab != "" {
		lab = c.BrowserLab
	}
	if studio.IsLab(lab) {
		var badFlag string
		fsSet.Visit(func(f *flag.Flag) {
			if f.Name == "previous" && studio.PreviousLab(lab) && *experiment == "" {
				return
			}
			if f.Name != "no-open" && !(f.Name == "experiment" && lab == "ocean" && *experiment != "") {
				badFlag = f.Name
			}
		})
		if badFlag == "previous" {
			fmt.Fprintln(stderr, "--previous is for ocean, workshop, replay-booth or living-coast without --experiment.")
			return 2
		}
		if badFlag != "" {
			fmt.Fprintf(stderr, "ftl play %s: invalid option --%s. Use --no-open or, for ocean, --experiment ./experiment.json.\n", lab, badFlag)
			return 2
		}
		if err := studio.Launch(lab, *experiment, *noOpen, *previous, stdout, stderr); err != nil {
			fmt.Fprintf(stderr, "ftl play %s: %v\n", lab, err)
			return 1
		}
		return 0
	}
	labFlag := false
	fsSet.Visit(func(f *flag.Flag) {
		if f.Name == "no-open" || f.Name == "experiment" || f.Name == "previous" {
			labFlag = true
		}
	})
	if labFlag {
		fmt.Fprintln(stderr, "ftl play: --no-open, --previous and --experiment require a browser lab. Try ftl play ocean --no-open.")
		return 2
	}
	if (*listFlag || slug == "") && !*asJSON && studio.Edition == "studio" {
		if installed := studio.Installed(); len(installed) > 0 {
			fmt.Fprintln(stdout, "Browser labs · run ftl play <name>")
			fmt.Fprintln(stdout, "  "+strings.Join(installed, "  ·  "))
		} else {
			fmt.Fprintln(stdout, "No lessons found. Extract the full School folder beside ftl.")
		}
		fmt.Fprintln(stdout)
	}
	return play.Run(assets, play.Options{
		Slug:   slug,
		Keys:   *keysFlag,
		Once:   *onceFlag || *snapshotFlag,
		Frames: *framesFlag,
		List:   *listFlag,
		AsJSON: *asJSON,
		Cols:   *colsFlag,
	}, stdin, stdout, stderr)
}

func runMCP(assets fs.FS, args []string, stdin io.Reader, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("mcp", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	inspectFlag := fsSet.Bool("inspect", false, "print MCP server manifest, available tools and client setup commands")
	manifestFlag := fsSet.Bool("manifest", false, "alias for --inspect")
	setupFlag := fsSet.String("setup", "", "print MCP setup instructions for target (claude|codex|cursor|antigravity|claude-desktop|all)")
	debugFlag := fsSet.Bool("debug", false, "log JSON-RPC framing diagnostics to stderr")
	stateDirFlag := fsSet.String("state-dir", "", "optional override for FTL_HOME progress directory")
	asJSON := fsSet.Bool("json", false, "output JSON (with --inspect or --setup)")

	mcpBools := map[string]bool{
		"inspect":  true,
		"manifest": true,
		"debug":    true,
		"json":     true,
	}
	if err := validateNoFlagSwallow(args, mcpBools); err != nil {
		fmt.Fprintf(stderr, "ftl mcp: %v\n", err)
		return 2
	}
	ordered := reorderFlagsFirst(args, mcpBools)
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}
	if fsSet.NArg() > 0 {
		fmt.Fprintf(stderr, "ftl mcp: unexpected argument %q\n", fsSet.Arg(0))
		return 2
	}
	setupVisited := false
	fsSet.Visit(func(f *flag.Flag) {
		if f.Name == "setup" {
			setupVisited = true
		}
	})
	if setupVisited {
		if strings.TrimSpace(*setupFlag) == "" {
			fmt.Fprintln(stderr, "ftl mcp --setup: target cannot be empty (use claude, codex, cursor, antigravity, claude-desktop, or all)")
			return 2
		}
		out, err := mcp.FormatSetupInstructions(*setupFlag, *asJSON)
		if err != nil {
			fmt.Fprintf(stderr, "ftl mcp --setup: %v\n", err)
			return 2
		}
		fmt.Fprint(stdout, out)
		return 0
	}
	if *asJSON && !*inspectFlag && !*manifestFlag {
		fmt.Fprintln(stderr, "ftl mcp: --json requires --inspect or --setup (stdio MCP mode already speaks JSON-RPC 2.0)")
		return 2
	}
	return mcp.Run(assets, mcp.Options{
		Inspect:  *inspectFlag || *manifestFlag,
		AsJSON:   *asJSON,
		Debug:    *debugFlag,
		StateDir: *stateDirFlag,
	}, stdin, stdout, stderr)
}

func runPacks(assets fs.FS, args []string, stdout, stderr io.Writer) int {
	fsSet := flag.NewFlagSet("packs", flag.ContinueOnError)
	fsSet.SetOutput(stderr)
	statusFlag := fsSet.Bool("status", false, "show binary size breakdown and embedded vs opt-in pack status")
	listFlag := fsSet.Bool("list", false, "list all catalog courses grouped by embedded vs opt-in packs")
	pullFlag := fsSet.Bool("pull", false, "stage an opt-in course pack into $FTL_HOME/packs/<slug>")
	allFlag := fsSet.Bool("all", false, "stage all 23 opt-in catalog course manifests")
	dryRunFlag := fsSet.Bool("dry-run", false, "preview opt-in pack staging without writing files")
	fromFlag := fsSet.String("from", "", "optional local pack directory to validate and import")
	repoFlag := fsSet.String("repo", "", "optional path to local Free to Learn repository")
	homeFlag := fsSet.String("home", "", "optional override for FTL_HOME directory")
	asJSON := fsSet.Bool("json", false, "output JSON")

	packsBools := map[string]bool{
		"status":  true,
		"list":    true,
		"pull":    true,
		"all":     true,
		"dry-run": true,
		"json":    true,
	}
	if err := validateNoFlagSwallow(args, packsBools); err != nil {
		fmt.Fprintf(stderr, "ftl packs: %v\n", err)
		return 2
	}
	ordered := reorderFlagsFirst(args, packsBools)
	if err := fsSet.Parse(ordered); err != nil {
		return 2
	}

	posAction := ""
	slug := ""
	posArgs := fsSet.Args()
	if len(posArgs) > 2 {
		fmt.Fprintf(stderr, "ftl packs: unexpected extra argument %q\n", posArgs[2])
		return 2
	}
	if len(posArgs) > 0 {
		switch strings.ToLower(strings.TrimSpace(posArgs[0])) {
		case "status", "list", "pull":
			posAction = strings.ToLower(strings.TrimSpace(posArgs[0]))
			if len(posArgs) > 1 {
				slug = posArgs[1]
			}
		default:
			if len(posArgs) > 1 {
				fmt.Fprintf(stderr, "ftl packs: unknown action %q (use status, list, or pull)\n", posArgs[0])
				return 2
			}
			slug = posArgs[0]
		}
	}

	flagAction := ""
	flagCount := 0
	if *statusFlag {
		flagCount++
		flagAction = "status"
	}
	if *listFlag {
		flagCount++
		flagAction = "list"
	}
	if *pullFlag {
		flagCount++
		flagAction = "pull"
	}
	if flagCount > 1 {
		fmt.Fprintln(stderr, "ftl packs: pass at most one of --status, --list, or --pull")
		return 2
	}
	if posAction != "" && flagAction != "" && posAction != flagAction {
		fmt.Fprintf(stderr, "ftl packs: conflicting action %q and flag --%s\n", posAction, flagAction)
		return 2
	}
	action := posAction
	if action == "" {
		action = flagAction
	}
	if action == "" {
		if slug != "" {
			fmt.Fprintf(stderr, "ftl packs: unknown action %q (use status, list, or pull)\n", slug)
			return 2
		}
		action = "status"
	}
	if action != "pull" {
		if slug != "" {
			fmt.Fprintf(stderr, "ftl packs %s: unexpected slug %q\n", action, slug)
			return 2
		}
		if *allFlag || *dryRunFlag || strings.TrimSpace(*fromFlag) != "" {
			fmt.Fprintf(stderr, "ftl packs %s: --all, --dry-run, and --from are only valid with `ftl packs pull`\n", action)
			return 2
		}
	}

	return packs.Run(assets, packs.Options{
		Action:  action,
		Slug:    slug,
		All:     *allFlag,
		DryRun:  *dryRunFlag,
		FromDir: *fromFlag,
		RepoDir: *repoFlag,
		HomeDir: *homeFlag,
		AsJSON:  *asJSON,
	}, stdout, stderr)
}

func printUsage(w io.Writer) {
	fmt.Fprintf(w, `ftl — Free to Learn · Local lessons and coding tools (v%s)

School commands (use the Studio program beside its School folder):
  ftl play school             Open all courses in the local Studio browser
  ftl play agent-team         Lead two agents through one ticket booking
  ftl play git                Practice Git before combining two agents' changes
  ftl play jobs               Give agents clear jobs and check their work
  ftl play soundcheck         Divide a job and recover a missing handoff
  ftl play spotlight          Review real model proposals for a stage light
  ftl play midnight           Fix a missing delivery on a mail train
  ftl play cinema             Book the last two seats and review the joined changes
  ftl play parade             Light a 3D mask and compare two AI proposals
  ftl play updraft            Redesign a festival pass and try twice the type size
  ftl play interface-studio   Find a fox on a small screen
  ftl play examples           Try a UI repair and take the code
  ftl play reply              Compare computer records with a partner
  ftl play post               Train a mail sorter with one clue
  ftl play dispatch           Change the labels on a theatre inbox
  ftl play library            Browse the wider course library

Terminal and Studio commands:
  ftl                         Open the terminal dashboard (TTY)
  ftl play [<slug>]           Launch 60fps interactive terminal playground (GPU/Raft/BBR/PQC)
  ftl play <lab> --previous   Recover notes from an earlier Studio lab address
  ftl play ocean [--no-open]  Open a local browser lab in the Studio edition
  ftl play workshop           Inspect a decision in the Studio edition
  ftl play replay-booth       Compare two race screens in the Studio edition
  ftl play living-coast       Track a school of fish in the Studio edition
  ftl tips [words] [--json]   Find local code examples (also ftl tip or ftl examples)
  ftl tips <symptom> --pattern [--json]   Get one matching pattern or narrower choices
  ftl example <id> --pattern [--json]   Read one rule, code and expected result
  ftl example <id> [--file <path> | --out <new-folder>] [--edited] [--json]
  ftl mcp [--inspect]         Start zero-config stdio JSON-RPC 2.0 MCP server for coding agents
  ftl dash [--select <slug>]  Interactive Systems Studio TUI (↑/↓/Enter/v/q)
  ftl watch [<slug>]          Recheck a lab on each save. Use --once for one report.
  ftl viz <slug>              Live domain terminal visualizer (GPU/PQC/Raft/BBR/3D)
  ftl author <cmd>            Create, check, build, cold-read & preview your own courses:
                                init <slug> [--template book-lab|chalkboard-seminar]
                                check <dir> [--json]
                                build <dir> [--out dist/] [--locales]
                                cold-read <dir> [--out cold-read/]
                                serve <dir> [--port 8765]
  ftl packs [status|list|pull] Inspect binary size and manage opt-in catalog packs
  ftl list [--all] [--json]   List embedded packs (--all includes the full catalog)
  ftl catalog [--json]        Browse all Free to Learn catalog courses
  ftl info <slug> [--json]    Find a course, its files and its Studio command
  ftl learn <slug> [--module 1..5] [--socratic] [--complete 1..5] [--reset] [--json]
  ftl practice <slug> [--question N] [--answer A|B|C] [--assisted] [--json]
  ftl exam <slug> --part a [--submit <A,C,B,...|path.json>] [--json]
  ftl exam <slug> --part b [--case 1|2|3] [--dir <target-dir>] [--force] [--json]
  ftl exam <slug> --part c [--examiner-rubric] [--complete] [--json]
  ftl jam <slug> [--case 1|2|3] [--dir <target-dir>] [--force] [--json]
  ftl verify [--dir <target-dir>] [--json]
  ftl status [<slug>] [--json]
  ftl progress [<slug>] [--reset] [--json]
  ftl skill install [--mcp] [--target claude|codex|antigravity|cursor|all|stdout] [--skill ftl|ftl-course-creator|all] [--dry-run]
  ftl skill print [--skill ftl|ftl-course-creator] [--json]
  ftl doctor [--json]
  ftl version [--json]

Examples:
  ftl practice agent-team --question 1
  ftl practice interface-studio --question 1 --json
  ftl tips "animation jump" --pattern
  ftl tips 3d label
  ftl example orrery
  ftl example orrery --pattern
  ftl example orrery --out "Label demo"
  ftl play tiny-gpu
  ftl play raft-consensus-lab
  ftl play tcp-bbr-lab
  ftl play post-quantum-cryptography
  claude mcp add ftl -- ftl mcp
  ftl packs --status
  ftl watch tiny-gpu
  ftl jam ocean-lab --case 1 --dir ride
  ftl watch --dir ride
`, ftl.Version)
}
