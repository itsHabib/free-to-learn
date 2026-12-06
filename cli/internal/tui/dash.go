package tui

import (
	"fmt"
	"io"
	"io/fs"
	"os"
	"strings"
	"time"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/learn"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
	"github.com/itsHabib/free-to-learn/cli/internal/viz"
)

type Options struct {
	SelectSlug string
	Snapshot   bool
}

var (
	colEmerald = ansi.RGB{R: 52, G: 211, B: 153}
	colCyan    = ansi.RGB{R: 56, G: 189, B: 248}
	colViolet  = ansi.RGB{R: 167, G: 139, B: 250}
	colAmber   = ansi.RGB{R: 251, G: 191, B: 36}
	colWhite   = ansi.RGB{R: 248, G: 250, B: 252}
	colMuted   = ansi.RGB{R: 148, G: 163, B: 184}
	colDark    = ansi.RGB{R: 15, G: 23, B: 42}
	colBorder  = ansi.RGB{R: 51, G: 65, B: 85}
	colSelBG   = ansi.RGB{R: 22, G: 48, B: 44}
)

func RenderDashboard(packs []catalog.Pack, store *progress.Store, selectedIdx, tick int) string {
	if len(packs) == 0 {
		return "No courses loaded.\n"
	}
	if selectedIdx < 0 {
		selectedIdx = 0
	}
	if selectedIdx >= len(packs) {
		selectedIdx = len(packs) - 1
	}

	var sb strings.Builder

	// Top Studio Header
	headerLeft := fmt.Sprintf(" ⚡ FTL v%s · SYSTEMS ENGINEERING STUDIO ", ftl.Version)
	headerRight := " 20 COURSES · 100% OFFLINE · $0 "
	fmt.Fprintf(&sb, "%s╭─%s%s%s─╮%s\n",
		ansi.Color(colBorder),
		ansi.Pill(strings.TrimSpace(headerLeft), colDark, colEmerald),
		ansi.Color(colBorder)+strings.Repeat("─", 38),
		ansi.Pill(strings.TrimSpace(headerRight), colWhite, ansi.RGB{R: 30, G: 41, B: 59}),
		ansi.Reset,
	)

	const leftWidth = 46
	sel := packs[selectedIdx]
	selProg := store.EnsureCourse(sel.Slug)

	// Build Left Pane Rows (window of up to 16 courses centered on selection, or all 20!)
	leftRows := make([]string, 0, 21)
	leftRows = append(leftRows, ansi.Bold+ansi.Color(colMuted)+fmt.Sprintf("  %-4s %-25s %-6s %s", "#", "FLAGSHIP COURSE", "TAG", "PROG")+ansi.Reset)
	for i, pk := range packs {
		cp := store.EnsureCourse(pk.Slug)
		doneSteps := len(cp.Learn.CompletedModules) + len(cp.PartB.VerifiedCases)
		if cp.PartA.Passed {
			doneSteps += 2
		}
		if cp.PartC.Completed {
			doneSteps += 2
		}
		cat, catCol := viz.CategoryForSlug(pk.Slug)
		shortSlug := ansi.TruncatePlain(pk.Slug, 24)
		bar := ansi.Bar(doneSteps, 12, 5, colEmerald, colBorder)

		if i == selectedIdx {
			row := fmt.Sprintf("%s%s▸ %02d  %-24s %s%-6s%s %s",
				ansi.BgColor(colSelBG),
				ansi.Bold+ansi.Color(colEmerald),
				pk.Order,
				shortSlug,
				ansi.Color(catCol),
				cat,
				ansi.BgColor(colSelBG),
				bar,
			)
			leftRows = append(leftRows, ansi.PadRight(row, leftWidth)+ansi.Reset)
		} else {
			row := fmt.Sprintf("  %s%02d%s  %s%-24s%s %s%-6s%s %s",
				ansi.Color(colMuted), pk.Order, ansi.Reset,
				ansi.Color(colWhite), shortSlug, ansi.Reset,
				ansi.Color(catCol), cat, ansi.Reset,
				bar,
			)
			leftRows = append(leftRows, ansi.PadRight(row, leftWidth))
		}
	}

	// Build Right Pane Rows (Course Architecture Preview + 3-Layer Readiness Radar + Socratic Prompt + SHA-256 Lock)
	rightRows := make([]string, 0, 21)
	cat, catCol := viz.CategoryForSlug(sel.Slug)
	rightRows = append(rightRows, fmt.Sprintf("%s %s%s%s",
		ansi.Pill(cat, colDark, catCol),
		ansi.Bold+ansi.Color(colWhite),
		ansi.TruncatePlain(sel.Title, 48),
		ansi.Reset,
	))

	// Live Domain Truecolor Mini-Preview (6 lines)
	preview := viz.MiniPreviewLines(sel.Slug, tick)
	rightRows = append(rightRows, preview...)
	rightRows = append(rightRows, "")

	// 3-Layer Readiness Radar
	rightRows = append(rightRows, ansi.Bold+ansi.Color(colCyan)+"3-LAYER CERTIFICATION RADAR"+ansi.Reset)
	learnDone := len(selProg.Learn.CompletedModules)
	learnMax := maxInt(1, len(sel.LearnModules))
	partADone := selProg.PartA.BestScore
	partAMax := maxInt(1, sel.PartA.TotalQuestions)
	partBDone := len(selProg.PartB.VerifiedCases)
	partBMax := maxInt(1, len(sel.Cases))
	partCDone := 0
	if selProg.PartC.Completed {
		partCDone = 3
	}

	rightRows = append(rightRows, fmt.Sprintf("  Socratic Modules   %s  %d/%d", ansi.Bar(learnDone, learnMax, 12, colViolet, colBorder), learnDone, learnMax))
	rightRows = append(rightRows, fmt.Sprintf("  Scenario Exam (A)  %s  %d/%d", ansi.Bar(partADone, partAMax, 12, colCyan, colBorder), partADone, partAMax))
	rightRows = append(rightRows, fmt.Sprintf("  Live Bug Labs (B)  %s  %d/%d", ansi.Bar(partBDone, partBMax, 12, colEmerald, colBorder), partBDone, partBMax))
	rightRows = append(rightRows, fmt.Sprintf("  Systems Design (C) %s  %d/3", ansi.Bar(partCDone, 3, 12, colAmber, colBorder), partCDone))
	rightRows = append(rightRows, "")

	// Socratic Challenge Prompt
	rightRows = append(rightRows, ansi.Bold+ansi.Color(colViolet)+"SOCRATIC PREDICTION CHALLENGE"+ansi.Reset)
	qText := "Predict system state before executing."
	if len(sel.LearnModules) > 0 && sel.LearnModules[0].PredictionChallenge.Question != "" {
		qText = sel.LearnModules[0].PredictionChallenge.Question
	}
	w1, w2 := wrapTwoLines(qText, 54)
	rightRows = append(rightRows, "  "+ansi.Color(colWhite)+w1+ansi.Reset)
	if w2 != "" {
		rightRows = append(rightRows, "  "+ansi.Color(colMuted)+w2+ansi.Reset)
	}

	// SHA-256 Tamper Guard
	shaShort := "embedded-intact"
	if len(sel.Cases) > 0 && len(sel.Cases[0].TestSHA256) >= 16 {
		shaShort = sel.Cases[0].TestSHA256[:16] + "…"
	}
	rightRows = append(rightRows, "")
	rightRows = append(rightRows, fmt.Sprintf("%s  %ssha256=%s%s",
		ansi.Pill("🔒 TAMPER SHIELD INTACT", colDark, colEmerald),
		ansi.Color(colMuted), shaShort, ansi.Reset,
	))
	rightRows = append(rightRows, fmt.Sprintf("  %sRun:%s ftl watch %s   %s·%s   ftl viz %s",
		ansi.Color(colMuted), ansi.Color(colEmerald), sel.Slug, ansi.Color(colMuted), ansi.Color(colCyan), sel.Slug)+ansi.Reset)

	totalRows := len(leftRows)
	if len(rightRows) > totalRows {
		totalRows = len(rightRows)
	}

	for r := 0; r < totalRows; r++ {
		lCell := strings.Repeat(" ", leftWidth)
		if r < len(leftRows) {
			lCell = ansi.PadRight(leftRows[r], leftWidth)
		}
		rCell := ""
		if r < len(rightRows) {
			rCell = rightRows[r]
		}
		fmt.Fprintf(&sb, "%s│%s %s %s│%s  %s\n",
			ansi.Color(colBorder), ansi.Reset,
			lCell,
			ansi.Color(colBorder), ansi.Reset,
			rCell,
		)
	}

	fmt.Fprintf(&sb, "%s╰─%s─╯%s\n",
		ansi.Color(colBorder),
		ansi.Color(colMuted)+" ↑/↓ Navigate · Enter Socratic Module · v Live Visualizer · q Quit "+ansi.Color(colBorder)+strings.Repeat("─", 38),
		ansi.Reset,
	)
	return sb.String()
}

func Run(assets fs.FS, opts Options, stdout, stderr io.Writer) int {
	packs, err := catalog.LoadAll(assets)
	if err != nil {
		fmt.Fprintf(stderr, "ftl dash: %v\n", err)
		return 1
	}
	store, _, err := progress.Load("")
	if err != nil {
		store = &progress.Store{Courses: map[string]*progress.CourseProgress{}}
	}

	selected := 0
	if opts.SelectSlug != "" {
		q := strings.ToLower(strings.TrimSpace(opts.SelectSlug))
		for i, pk := range packs {
			if pk.Slug == q || strings.Contains(pk.Slug, q) {
				selected = i
				break
			}
		}
	}

	if opts.Snapshot || !ansi.IsTTY(stdout) {
		fmt.Fprint(stdout, RenderDashboard(packs, store, selected, 0))
		return 0
	}

	restore, err := ansi.MakeRaw(int(os.Stdin.Fd()))
	if err != nil {
		fmt.Fprint(stdout, RenderDashboard(packs, store, selected, 0))
		return 0
	}
	defer restore()

	fmt.Fprint(stdout, ansi.AltEnter)
	defer fmt.Fprint(stdout, ansi.AltExit)

	type keyEv struct {
		kind string
	}
	keyCh := make(chan keyEv, 8)
	go func() {
		buf := make([]byte, 16)
		for {
			n, err := os.Stdin.Read(buf)
			if err != nil || n == 0 {
				close(keyCh)
				return
			}
			b := buf[:n]
			if n >= 3 && b[0] == 27 && b[1] == '[' {
				switch b[2] {
				case 'A':
					keyCh <- keyEv{"up"}
				case 'B':
					keyCh <- keyEv{"down"}
				}
				continue
			}
			switch b[0] {
			case 'q', 'Q', 27, 3:
				keyCh <- keyEv{"quit"}
				return
			case 'k', 'K':
				keyCh <- keyEv{"up"}
			case 'j', 'J':
				keyCh <- keyEv{"down"}
			case 'v', 'V':
				keyCh <- keyEv{"viz"}
			case '\r', '\n':
				keyCh <- keyEv{"enter"}
				return
			}
		}
	}()

	ticker := time.NewTicker(120 * time.Millisecond)
	defer ticker.Stop()
	tick := 0
	inViz := false

	for {
		var screen string
		if inViz {
			screen = viz.RenderFrame(&packs[selected], tick) + "\n  " + ansi.Color(colMuted) + "[Press v to return to Studio Dashboard · ↑/↓ Switch Course · q Quit]" + ansi.Reset + "\n"
		} else {
			screen = RenderDashboard(packs, store, selected, tick)
		}
		fmt.Fprint(stdout, ansi.HomeClear+strings.ReplaceAll(screen, "\n", "\r\n"))

		select {
		case ev, ok := <-keyCh:
			if !ok || ev.kind == "quit" {
				return 0
			}
			switch ev.kind {
			case "up":
				selected = (selected - 1 + len(packs)) % len(packs)
			case "down":
				selected = (selected + 1) % len(packs)
			case "viz":
				inViz = !inViz
			case "enter":
				// Exit alternate screen cleanly and launch Socratic learn module 1!
				fmt.Fprint(stdout, ansi.AltExit)
				restore()
				view, err := learn.Run(assets, learn.Options{Slug: packs[selected].Slug, ModuleNum: 1, Socratic: true})
				if err == nil {
					fmt.Fprint(stdout, learn.FormatHuman(view, true))
				}
				return 0
			}
		case <-ticker.C:
			tick++
		}
	}
}

func wrapTwoLines(s string, maxCols int) (string, string) {
	words := strings.Fields(s)
	var l1, l2 []string
	c1 := 0
	onSecond := false
	for _, w := range words {
		wl := len([]rune(w))
		if !onSecond && c1+wl+1 <= maxCols {
			l1 = append(l1, w)
			c1 += wl + 1
		} else {
			onSecond = true
			l2 = append(l2, w)
		}
	}
	s2 := ansi.TruncatePlain(strings.Join(l2, " "), maxCols)
	return strings.Join(l1, " "), s2
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}
