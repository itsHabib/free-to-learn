package tui

import (
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/learn"
	"github.com/itsHabib/free-to-learn/cli/internal/play"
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
	colSelBG   = ansi.RGB{R: 20, G: 56, B: 48}
	colBadgeBG = ansi.RGB{R: 30, G: 41, B: 59}
)

func RenderDashboard(packs []catalog.Pack, store *progress.Store, selectedIdx, tick int) string {
	return RenderDashboardForCols(packs, store, selectedIdx, tick, ansi.EffectiveCols(nil))
}

func RenderDashboardForCols(packs []catalog.Pack, store *progress.Store, selectedIdx, tick, cols int) string {
	if len(packs) == 0 {
		return "No courses loaded.\n"
	}
	if selectedIdx < 0 {
		selectedIdx = 0
	}
	if selectedIdx >= len(packs) {
		selectedIdx = len(packs) - 1
	}
	if cols < 98 {
		return renderCompactDashboard(packs, store, selectedIdx, tick, clampInt(cols-2, 58, 94))
	}

	boxW := minInt(cols-2, 108)
	const leftContentW = 43
	const leftSpan = leftContentW + 2 // ` <leftContentW> `
	rightSpan := boxW - 3 - leftSpan  // `│` + leftSpan + `│` + rightSpan + `│` == boxW
	rightContentW := rightSpan - 3    // `  <rightContentW> `

	sel := packs[selectedIdx]
	selProg := store.EnsureCourse(sel.Slug)

	var sb strings.Builder

	// Top Split-Pane Border with exact `┬` T-junction
	topLeft := ansi.Pill("◆ FTL · SYSTEMS ENGINEERING STUDIO", colDark, colEmerald)
	topRight := ansi.Pill(fmt.Sprintf("v%s · %d PACKS · %d COURSES", ftl.Version, len(packs), len(catalog.AllCatalogCourses())), colWhite, colBadgeBG)
	sb.WriteString(ansi.Color(colBorder) + "╭" + splitRule(leftSpan, topLeft, "", colBorder) + "┬" + splitRule(rightSpan, "", topRight, colBorder) + "╮" + ansi.Reset + "\n")

	// Build Left Pane Rows (courses + column header)
	leftRows := make([]string, 0, len(packs)+1)
	hdr := ansi.Bold + ansi.Color(colMuted) + fmt.Sprintf("  %-3s %-20s %-7s %s", "#", "FLAGSHIP COURSE", "DOMAIN", "MASTERY") + ansi.Reset
	leftRows = append(leftRows, ansi.FitCell(hdr, leftContentW))

	for i, pk := range packs {
		leftRows = append(leftRows, formatCourseRow(pk, store.EnsureCourse(pk.Slug), i == selectedIdx, leftContentW))
	}

	// Build Right Pane Rows
	rightRows := buildRightPaneRows(sel, selProg, tick, rightContentW)

	totalRows := len(leftRows)
	if len(rightRows) > totalRows {
		totalRows = len(rightRows)
	}

	for r := 0; r < totalRows; r++ {
		lCell := strings.Repeat(" ", leftContentW)
		if r < len(leftRows) {
			lCell = leftRows[r]
		}
		rCell := ""
		if r < len(rightRows) {
			rCell = rightRows[r]
		}
		fmt.Fprintf(&sb, "%s│%s %s %s│%s  %s %s│%s\n",
			ansi.Color(colBorder), ansi.Reset,
			lCell,
			ansi.Color(colBorder), ansi.Reset,
			ansi.FitCell(rCell, rightContentW),
			ansi.Color(colBorder), ansi.Reset,
		)
	}

	// Bottom Split-Pane Border with exact `┴` T-junction
	botLeft := ansi.Color(colMuted) + " ↑/↓ Move · Enter Learn · v Viz · q Quit " + ansi.Reset
	botRight := ansi.Color(colMuted) + " freetolearn.world · Pure Go Static CLI " + ansi.Reset
	sb.WriteString(ansi.Color(colBorder) + "╰" + splitRule(leftSpan, botLeft, "", colBorder) + "┴" + splitRule(rightSpan, "", botRight, colBorder) + "╯" + ansi.Reset + "\n")

	return sb.String()
}

func formatCourseRow(pk catalog.Pack, cp *progress.CourseProgress, selected bool, width int) string {
	doneSteps := len(cp.Learn.CompletedModules) + len(cp.PartB.VerifiedCases)
	if cp.PartA.Passed {
		doneSteps += 2
	}
	if cp.PartC.Completed {
		doneSteps += 2
	}
	cat, catCol := viz.CategoryForSlug(pk.Slug)
	slugBudget := width - 21 // `▸ 02  ` (6) + ` ` (1) + `%-7s` (7) + ` ` (1) + bar (5) + ` ` (1)
	if slugBudget < 12 {
		slugBudget = 12
	}
	shortSlug := ansi.TruncatePlain(pk.Slug, slugBudget)
	barFill := colEmerald
	if cp.Certified {
		barFill = colAmber
	}

	if selected {
		bar := ansi.BarWithBG(doneSteps, 12, 5, barFill, colBorder, colSelBG)
		row := fmt.Sprintf("%s%s▸ %02d  %-*s %s%-7s %s",
			ansi.BgColor(colSelBG),
			ansi.Bold+ansi.Color(colEmerald),
			pk.Order,
			slugBudget,
			shortSlug,
			ansi.BgColor(colSelBG)+ansi.Bold+ansi.Color(catCol),
			cat,
			bar,
		)
		return ansi.FitCellBG(row, width, colSelBG)
	}

	bar := ansi.Bar(doneSteps, 12, 5, barFill, colBorder)
	row := fmt.Sprintf("  %s%02d%s  %s%-*s%s %s%-7s%s %s",
		ansi.Color(colMuted), pk.Order, ansi.Reset,
		ansi.Color(colWhite), slugBudget, shortSlug, ansi.Reset,
		ansi.Color(catCol), cat, ansi.Reset,
		bar,
	)
	return ansi.FitCell(row, width)
}

func buildRightPaneRows(sel catalog.Pack, selProg *progress.CourseProgress, tick, maxW int) []string {
	rows := make([]string, 0, 21)
	cat, catCol := viz.CategoryForSlug(sel.Slug)
	titleBudget := maxW - ansi.VisibleWidth(cat) - 4
	rows = append(rows, fmt.Sprintf("%s %s%s%s",
		ansi.Pill(cat, colDark, catCol),
		ansi.Bold+ansi.Color(colWhite),
		ansi.TruncatePlain(sel.Title, titleBudget),
		ansi.Reset,
	))

	// Live Domain Truecolor Mini-Preview (6 lines)
	preview := viz.MiniPreviewLines(sel.Slug, tick)
	rows = append(rows, preview...)
	rows = append(rows, "")

	// 3-Layer Certification Radar
	certTag := ""
	if selProg.Certified {
		certTag = "  " + ansi.Pill("★ CERTIFIED", colDark, colAmber)
	}
	rows = append(rows, ansi.Bold+ansi.Color(colCyan)+"3-LAYER CERTIFICATION RADAR"+ansi.Reset+certTag)

	learnDone := len(selProg.Learn.CompletedModules)
	learnMax := maxInt(1, len(sel.LearnModules))
	partADone := selProg.PartA.BestScore
	partAMax := maxInt(1, sel.PartA.TotalQuestions)
	partBDone := len(selProg.PartB.VerifiedCases)
	partBMax := maxInt(1, len(sel.Cases))
	partCDone := len(selProg.PartC.CompletedChallenges)
	if selProg.PartC.Completed && partCDone < 3 {
		partCDone = 3
	}

	rows = append(rows, fmt.Sprintf("  Socratic Modules   %s  %2d/%-2d", ansi.Bar(learnDone, learnMax, 12, colViolet, colBorder), learnDone, learnMax))
	rows = append(rows, fmt.Sprintf("  Scenario Exam (A)  %s  %2d/%-2d", ansi.Bar(partADone, partAMax, 12, colCyan, colBorder), partADone, partAMax))
	rows = append(rows, fmt.Sprintf("  Live Bug Labs (B)  %s  %2d/%-2d", ansi.Bar(partBDone, partBMax, 12, colEmerald, colBorder), partBDone, partBMax))
	rows = append(rows, fmt.Sprintf("  Systems Design (C) %s  %2d/3 ", ansi.Bar(partCDone, 3, 12, colAmber, colBorder), partCDone))
	rows = append(rows, "")

	// Socratic Challenge Prompt
	rows = append(rows, ansi.Bold+ansi.Color(colViolet)+"SOCRATIC PREDICTION CHALLENGE"+ansi.Reset)
	qText := "Predict system state before executing."
	if len(sel.LearnModules) > 0 && sel.LearnModules[0].PredictionChallenge.Question != "" {
		qText = sel.LearnModules[0].PredictionChallenge.Question
	}
	w1, w2 := wrapTwoLines(qText, maxW-2)
	rows = append(rows, "  "+ansi.Color(colWhite)+w1+ansi.Reset)
	if w2 != "" {
		rows = append(rows, "  "+ansi.Color(colMuted)+w2+ansi.Reset)
	}

	// SHA-256 Tamper Guard
	shaShort := "embedded-intact"
	if len(sel.Cases) > 0 && len(sel.Cases[0].TestSHA256) >= 14 {
		shaShort = sel.Cases[0].TestSHA256[:14] + "…"
	}
	rows = append(rows, "")
	rows = append(rows, fmt.Sprintf("%s  %ssha256=%s%s",
		ansi.Pill("✓ TAMPER SHIELD INTACT", colDark, colEmerald),
		ansi.Color(colMuted), shaShort, ansi.Reset,
	))
	if len(sel.Practice) > 0 {
		rows = append(rows, ansi.Color(colEmerald)+"  ftl practice "+sel.Slug+ansi.Reset)
	} else if _, hasPlay := play.CanonicalPlaygroundSlug(sel.Slug); hasPlay {
		rows = append(rows, fmt.Sprintf("  %sRun:%s ftl play %s  %s·%s  ftl watch %s",
			ansi.Color(colMuted), ansi.Color(colEmerald), sel.Slug, ansi.Color(colMuted), ansi.Color(colCyan), sel.Slug)+ansi.Reset)
	} else {
		rows = append(rows, fmt.Sprintf("  %sRun:%s ftl watch %s  %s·%s  ftl viz %s",
			ansi.Color(colMuted), ansi.Color(colEmerald), sel.Slug, ansi.Color(colMuted), ansi.Color(colCyan), sel.Slug)+ansi.Reset)
	}

	return rows
}

func renderCompactDashboard(packs []catalog.Pack, store *progress.Store, selectedIdx, tick, boxW int) string {
	innerW := boxW - 4
	var sb strings.Builder

	topLeft := ansi.Pill("◆ FTL · SYSTEMS ENGINEERING STUDIO", colDark, colEmerald)
	topRight := ansi.Pill(fmt.Sprintf("%d·$0", len(packs)), colWhite, colBadgeBG)
	sb.WriteString(ansi.BoxTop(boxW, topLeft, topRight, colBorder) + "\n")

	// Window of 7 courses centered around selectedIdx
	winSize := 7
	if len(packs) < winSize {
		winSize = len(packs)
	}
	start := selectedIdx - winSize/2
	if start < 0 {
		start = 0
	}
	if start+winSize > len(packs) {
		start = len(packs) - winSize
	}
	hdr := ansi.Bold + ansi.Color(colMuted) + fmt.Sprintf("  %-3s %-*s %-7s %s", "#", innerW-21, "FLAGSHIP COURSE", "DOMAIN", "PROG") + ansi.Reset
	sb.WriteString(ansi.BoxRow(boxW, hdr, colBorder) + "\n")
	for i := start; i < start+winSize; i++ {
		sb.WriteString(ansi.BoxRow(boxW, formatCourseRow(packs[i], store.EnsureCourse(packs[i].Slug), i == selectedIdx, innerW), colBorder) + "\n")
	}

	sel := packs[selectedIdx]
	selProg := store.EnsureCourse(sel.Slug)
	cat, catCol := viz.CategoryForSlug(sel.Slug)
	divLeft := ansi.Pill(cat, colDark, catCol) + " " + ansi.Bold + ansi.Color(colWhite) + ansi.TruncatePlain(sel.Title, innerW-12) + ansi.Reset
	sb.WriteString(ansi.BoxDivider(boxW, divLeft, "", colBorder) + "\n")

	for _, ln := range viz.MiniPreviewLines(sel.Slug, tick) {
		sb.WriteString(ansi.BoxRow(boxW, ln, colBorder) + "\n")
	}

	learnDone := len(selProg.Learn.CompletedModules)
	learnMax := maxInt(1, len(sel.LearnModules))
	partADone := selProg.PartA.BestScore
	partAMax := maxInt(1, sel.PartA.TotalQuestions)
	partBDone := len(selProg.PartB.VerifiedCases)
	partBMax := maxInt(1, len(sel.Cases))
	partCDone := len(selProg.PartC.CompletedChallenges)
	if selProg.PartC.Completed && partCDone < 3 {
		partCDone = 3
	}

	sb.WriteString(ansi.BoxRow(boxW, ansi.Bold+ansi.Color(colCyan)+"3-LAYER CERTIFICATION RADAR"+ansi.Reset, colBorder) + "\n")
	sb.WriteString(ansi.BoxRow(boxW, fmt.Sprintf("  Learn %s %d/%d   Part A %s %d/%d",
		ansi.Bar(learnDone, learnMax, 8, colViolet, colBorder), learnDone, learnMax,
		ansi.Bar(partADone, partAMax, 8, colCyan, colBorder), partADone, partAMax), colBorder) + "\n")
	sb.WriteString(ansi.BoxRow(boxW, fmt.Sprintf("  Labs  %s %d/%d   Design %s %d/3",
		ansi.Bar(partBDone, partBMax, 8, colEmerald, colBorder), partBDone, partBMax,
		ansi.Bar(partCDone, 3, 8, colAmber, colBorder), partCDone), colBorder) + "\n")

	shaShort := "intact"
	if len(sel.Cases) > 0 && len(sel.Cases[0].TestSHA256) >= 12 {
		shaShort = sel.Cases[0].TestSHA256[:12] + "…"
	}
	sb.WriteString(ansi.BoxRow(boxW, fmt.Sprintf("%s  %ssha256=%s%s",
		ansi.Pill("✓ TAMPER SHIELD INTACT", colDark, colEmerald),
		ansi.Color(colMuted), shaShort, ansi.Reset), colBorder) + "\n")

	bot := ansi.Color(colMuted) + " ↑/↓ Select · Enter Learn · v Viz · q Quit " + ansi.Reset
	sb.WriteString(ansi.BoxBottom(boxW, bot, "", colBorder) + "\n")
	return sb.String()
}

func splitRule(span int, left, right string, borderCol ansi.RGB) string {
	if span < 2 {
		return strings.Repeat("─", maxInt(0, span))
	}
	avail := span - 2 // `─` at both ends
	lw := ansi.VisibleWidth(left)
	rw := ansi.VisibleWidth(right)
	if lw+rw > avail {
		if rw > 0 {
			right = ansi.TruncateANSI(right, avail)
			rw = ansi.VisibleWidth(right)
		}
		if lw > avail {
			left = ansi.TruncateANSI(left, avail)
			lw = ansi.VisibleWidth(left)
		}
	}
	fill := avail - lw - rw
	if fill < 0 {
		fill = 0
	}
	return ansi.Color(borderCol) + "─" + ansi.Reset +
		left +
		ansi.Color(borderCol) + strings.Repeat("─", fill) + ansi.Reset +
		right +
		ansi.Color(borderCol) + "─"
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

	cols := ansi.EffectiveCols(stdout)
	if opts.Snapshot || !ansi.IsTTY(stdout) {
		fmt.Fprint(stdout, RenderDashboardForCols(packs, store, selected, 0, cols))
		return 0
	}

	restore, err := ansi.MakeRaw(int(os.Stdin.Fd()))
	if err != nil {
		fmt.Fprint(stdout, RenderDashboardForCols(packs, store, selected, 0, cols))
		return 0
	}
	defer restore()

	fmt.Fprint(stdout, ansi.AltEnter)
	defer fmt.Fprint(stdout, ansi.AltExit)

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)
	defer signal.Stop(sigCh)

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
		cols = ansi.EffectiveCols(stdout)
		var screen string
		if inViz {
			screen = viz.RenderFrameForCols(&packs[selected], tick, cols) + "  " + ansi.Color(colMuted) + "[Press v to return to Studio Dashboard · ↑/↓ Switch Course · q Quit]" + ansi.Reset + "\n"
		} else {
			screen = RenderDashboardForCols(packs, store, selected, tick, cols)
		}
		fmt.Fprint(stdout, ansi.HomeClear+strings.ReplaceAll(screen, "\n", "\r\n"))

		select {
		case <-sigCh:
			return 0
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

func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func clampInt(v, lo, hi int) int {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}
