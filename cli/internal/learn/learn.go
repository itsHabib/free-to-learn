package learn

import (
	"fmt"
	"io/fs"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

type Options struct {
	Slug      string
	ModuleNum int
	CompleteN int
	Reset     bool
	Socratic  bool
	StateDir  string
}

type View struct {
	Action           string               `json:"action"`
	Slug             string               `json:"slug"`
	CourseTitle      string               `json:"course_title"`
	CourseURL        string               `json:"course_url"`
	TotalModules     int                  `json:"total_modules"`
	CompletedModules []int                `json:"completed_modules"`
	LearnCompleted   bool                 `json:"learn_completed"`
	CompletedNow     int                  `json:"completed_now,omitempty"`
	ResetApplied     bool                 `json:"reset_applied,omitempty"`
	ProgressPath     string               `json:"progress_path,omitempty"`
	Module           *catalog.LearnModule `json:"module,omitempty"`
	NextCommand      string               `json:"next_command,omitempty"`
}

func Run(assets fs.FS, opts Options) (*View, error) {
	view, err := load(assets, opts)
	if err != nil {
		return nil, err
	}
	// Withhold the walkthrough from both text and JSON in prediction mode.
	if opts.Socratic && view.Module != nil {
		m := view.Module
		m.PredictionChallenge.WhyIntuitionFails = ""
		m.OneVariableFlip = catalog.OneVariableFlip{}
		m.TransferCheck = catalog.TransferCheck{}
		m.Takeaways = nil
		view.NextCommand = fmt.Sprintf("ftl learn %s --module %d", view.Slug, m.Number)
	}
	return view, nil
}

func load(assets fs.FS, opts Options) (*View, error) {
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	total := len(pack.LearnModules)
	if total == 0 {
		return nil, fmt.Errorf("course %q has no guided learn modules", pack.Slug)
	}

	if opts.Reset {
		cp, progPath, err := progress.ResetLearn(opts.StateDir, pack.Slug)
		if err != nil {
			return nil, err
		}
		return &View{
			Action:           "RESET",
			Slug:             pack.Slug,
			CourseTitle:      pack.Title,
			CourseURL:        pack.URL,
			TotalModules:     total,
			CompletedModules: cp.Learn.CompletedModules,
			LearnCompleted:   cp.Learn.Completed,
			ResetApplied:     true,
			ProgressPath:     progPath,
			NextCommand:      fmt.Sprintf("ftl learn %s --module 1", pack.Slug),
		}, nil
	}

	if opts.CompleteN > 0 {
		if _, err := catalog.ResolveModule(pack, opts.CompleteN); err != nil {
			return nil, err
		}
		var displayMod *catalog.LearnModule
		if opts.ModuleNum > 0 {
			m, mErr := catalog.ResolveModule(pack, opts.ModuleNum)
			if mErr != nil {
				return nil, mErr
			}
			displayMod = m
		}
		cp, progPath, err := progress.RecordLearnCompleted(opts.StateDir, pack.Slug, opts.CompleteN, total)
		if err != nil {
			return nil, err
		}
		nextMod := nextIncompleteModule(cp.Learn.CompletedModules, total)
		nextCmd := fmt.Sprintf("ftl exam %s --part a", pack.Slug)
		if !cp.Learn.Completed && nextMod > 0 {
			nextCmd = fmt.Sprintf("ftl learn %s --module %d", pack.Slug, nextMod)
		}

		return &View{
			Action:           "COMPLETED_MODULE",
			Slug:             pack.Slug,
			CourseTitle:      pack.Title,
			CourseURL:        pack.URL,
			TotalModules:     total,
			CompletedModules: cp.Learn.CompletedModules,
			LearnCompleted:   cp.Learn.Completed,
			CompletedNow:     opts.CompleteN,
			ProgressPath:     progPath,
			Module:           displayMod,
			NextCommand:      nextCmd,
		}, nil
	}

	store, progPath, loadErr := progress.Load(opts.StateDir)
	var existingCompleted []int
	if loadErr == nil {
		if cp, ok := store.Courses[pack.Slug]; ok && cp != nil {
			existingCompleted = append([]int(nil), cp.Learn.CompletedModules...)
		}
	}

	targetNum := opts.ModuleNum
	if targetNum <= 0 {
		targetNum = nextIncompleteModule(existingCompleted, total)
		if targetNum <= 0 {
			targetNum = 1
		}
	}

	mod, err := catalog.ResolveModule(pack, targetNum)
	if err != nil {
		return nil, err
	}

	// Best-effort persist last viewed module (gracefully tolerates read-only sandboxes).
	if cp, savedPath, saveErr := progress.RecordLearnViewed(opts.StateDir, pack.Slug, mod.Number, total); saveErr == nil {
		existingCompleted = cp.Learn.CompletedModules
		progPath = savedPath
	}
	if existingCompleted == nil {
		existingCompleted = []int{}
	}
	doneAll := len(existingCompleted) >= total

	nextCmd := fmt.Sprintf("ftl learn %s --complete %d", pack.Slug, mod.Number)
	if containsInt(existingCompleted, mod.Number) {
		if mod.Number < total {
			nextCmd = fmt.Sprintf("ftl learn %s --module %d", pack.Slug, mod.Number+1)
		} else {
			nextCmd = fmt.Sprintf("ftl exam %s --part a", pack.Slug)
		}
	}

	return &View{
		Action:           "STUDY_MODULE",
		Slug:             pack.Slug,
		CourseTitle:      pack.Title,
		CourseURL:        pack.URL,
		TotalModules:     total,
		CompletedModules: existingCompleted,
		LearnCompleted:   doneAll,
		ProgressPath:     progPath,
		Module:           mod,
		NextCommand:      nextCmd,
	}, nil
}

func nextIncompleteModule(completed []int, total int) int {
	for m := 1; m <= total; m++ {
		if !containsInt(completed, m) {
			return m
		}
	}
	return 0
}

func containsInt(list []int, v int) bool {
	for _, x := range list {
		if x == v {
			return true
		}
	}
	return false
}

func renderProgressBar(completed []int, total int) string {
	var b strings.Builder
	b.WriteByte('[')
	for m := 1; m <= total; m++ {
		if containsInt(completed, m) {
			b.WriteRune('#')
		} else {
			b.WriteRune('.')
		}
	}
	b.WriteByte(']')
	return fmt.Sprintf("%s %d/%d modules completed", b.String(), len(completed), total)
}

func FormatHuman(v *View, socraticHide bool) string {
	var b strings.Builder

	if v.ResetApplied {
		fmt.Fprintf(&b, "=== FTL LEARN · %s ===\n", v.Slug)
		fmt.Fprintf(&b, "Progress reset for %s (%s).\n", v.Slug, renderProgressBar(v.CompletedModules, v.TotalModules))
		fmt.Fprintf(&b, "Start Module 1:  %s\n", v.NextCommand)
		return b.String()
	}

	if v.CompletedNow > 0 && v.Module == nil {
		fmt.Fprintf(&b, "=== FTL LEARN · %s ===\n", v.Slug)
		fmt.Fprintf(&b, "Recorded Module %d complete!  %s\n", v.CompletedNow, renderProgressBar(v.CompletedModules, v.TotalModules))
		if v.LearnCompleted {
			b.WriteString("All 5 first-principles modules completed!\n")
		}
		fmt.Fprintf(&b, "Next step:  %s\n", v.NextCommand)
		return b.String()
	}

	m := v.Module
	fmt.Fprintf(&b, "=== %s (Module %d/%d · ~%d min) ===\n", m.Title, m.Number, v.TotalModules, m.ReadMinutes)
	fmt.Fprintf(&b, "Course:    %s (%s)\n", v.Slug, v.CourseURL)
	fmt.Fprintf(&b, "Progress:  %s\n\n", renderProgressBar(v.CompletedModules, v.TotalModules))

	b.WriteString("1. REAL-WORLD STAKES\n")
	fmt.Fprintf(&b, "  %s\n\n", strings.TrimSpace(m.StakesHook))

	b.WriteString("2. VISUAL STATE & MENTAL MODEL\n")
	for _, ln := range strings.Split(strings.TrimRight(m.DiagramASCII, "\n"), "\n") {
		fmt.Fprintf(&b, "  %s\n", ln)
	}
	b.WriteString("\n")
	for i, mm := range m.MentalModel {
		fmt.Fprintf(&b, "  [%d] %s\n      %s\n", i+1, mm.Label, strings.TrimSpace(mm.Explanation))
	}
	b.WriteString("\n")

	b.WriteString("3. PRODUCTIVE PREDICTION CHALLENGE (<= 6 LINES)\n")
	for _, ln := range strings.Split(strings.TrimSpace(m.PredictionChallenge.Snippet), "\n") {
		fmt.Fprintf(&b, "    %s\n", ln)
	}
	fmt.Fprintf(&b, "\n  Predict Before Reading Below:\n    %s\n", strings.TrimSpace(m.PredictionChallenge.Question))
	if socraticHide {
		fmt.Fprintf(&b, "\n  (Socratic pause active — reveal full walkthrough via: ftl learn %s --module %d)\n", v.Slug, m.Number)
		return b.String()
	}
	b.WriteString("  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -\n")
	fmt.Fprintf(&b, "  Why Intuition Fails:\n    %s\n\n", strings.TrimSpace(m.PredictionChallenge.WhyIntuitionFails))

	b.WriteString("4. ONE-VARIABLE FLIP & MENTAL MODEL CHECK\n")
	fmt.Fprintf(&b, "  Flip:          %s\n", strings.TrimSpace(m.OneVariableFlip.Change))
	fmt.Fprintf(&b, "  Before/After:  %s\n", strings.TrimSpace(m.OneVariableFlip.BeforeAfter))
	fmt.Fprintf(&b, "  Check:         %s\n", strings.TrimSpace(m.OneVariableFlip.MentalModelCheck))
	fmt.Fprintf(&b, "  Insight:       %s\n\n", strings.TrimSpace(m.OneVariableFlip.ExpectedInsight))

	b.WriteString("5. CROSS-DOMAIN TRANSFER\n")
	fmt.Fprintf(&b, "  Question:  %s\n", strings.TrimSpace(m.TransferCheck.Prompt))
	fmt.Fprintf(&b, "  Mapping:   %s\n\n", strings.TrimSpace(m.TransferCheck.AnswerKey))

	b.WriteString("6. DURABLE ENGINEERING TAKEAWAYS\n")
	for _, tw := range m.Takeaways {
		fmt.Fprintf(&b, "  - %s\n", strings.TrimSpace(tw))
	}
	fmt.Fprintf(&b, "\nNext step:  %s\n", v.NextCommand)
	return b.String()
}
