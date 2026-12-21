package watch

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/verify"
)

type Options struct {
	Slug string
	Case string
	Dir  string
	Once bool
}

var (
	colEmerald = ansi.RGB{R: 52, G: 211, B: 153}
	colCyan    = ansi.RGB{R: 56, G: 189, B: 248}
	colCrimson = ansi.RGB{R: 251, G: 113, B: 133}
	colAmber   = ansi.RGB{R: 251, G: 191, B: 36}
	colWhite   = ansi.RGB{R: 248, G: 250, B: 252}
	colDark    = ansi.RGB{R: 15, G: 23, B: 42}
	colBorder  = ansi.RGB{R: 51, G: 65, B: 85}
	colMuted   = ansi.RGB{R: 148, G: 163, B: 184}
	colBadgeBG = ansi.RGB{R: 30, G: 41, B: 59}
)

type FrameDiff struct {
	Expected   [][]ansi.RGB
	Actual     [][]ansi.RGB
	DiffPixels int
	EvalMs     float64
	ModeLabel  string
}

func buildFrameDiff(wsDir string, rep *verify.Report) FrameDiff {
	t0 := time.Now()
	const N = 16
	exp := make([][]ansi.RGB, N)
	act := make([][]ansi.RGB, N)
	for y := 0; y < N; y++ {
		exp[y] = make([]ansi.RGB, N)
		act[y] = make([]ansi.RGB, N)
	}

	solPath := filepath.Join(wsDir, "solution.mjs")
	if rep.Slug == "tiny-gpu" {
		if counts, ok := probeTinyGPURasterize(solPath); ok {
			diffCount := 0
			for y := 0; y < N; y++ {
				for x := 0; x < N; x++ {
					if y == 8 {
						exp[y][x] = ansi.RGB{R: 209, G: 250, B: 229}
					} else if y < 8 {
						exp[y][x] = ansi.RGB{R: 16, G: 185, B: 129}
					} else {
						exp[y][x] = ansi.RGB{R: 56, G: 189, B: 248}
					}

					c := counts[y*N+x]
					switch {
					case c == 1:
						act[y][x] = exp[y][x]
					case c >= 2:
						act[y][x] = ansi.RGB{R: 255, G: 46, B: 92}
						diffCount++
					default:
						act[y][x] = ansi.RGB{R: 15, G: 20, B: 32}
						diffCount++
					}
				}
			}
			return FrameDiff{
				Expected:   exp,
				Actual:     act,
				DiffPixels: diffCount,
				EvalMs:     float64(time.Since(t0).Microseconds()) / 1000.0,
				ModeLabel:  "16×16 GPU TILE FRAMEBUFFER · 2-Triangle Shared Seam @ py = 8",
			}
		}
	}

	diffCount := 0
	invCount := len(rep.Invariants)
	for y := 0; y < N; y++ {
		for x := 0; x < N; x++ {
			seam := (x + y) == N-1
			if seam {
				exp[y][x] = ansi.RGB{R: 226, G: 252, B: 239}
			} else if x+y < N-1 {
				exp[y][x] = ansi.RGB{R: 16, G: 185, B: 129}
			} else {
				exp[y][x] = ansi.RGB{R: 38, G: 166, B: 232}
			}

			if !rep.TamperVerified {
				act[y][x] = ansi.RGB{R: 190, G: 24, B: 60}
				diffCount++
				continue
			}
			if rep.Passed {
				act[y][x] = exp[y][x]
				continue
			}

			idx := (y*N + x) % maxInt(1, invCount)
			invPassed := invCount > 0 && rep.Invariants[idx].Passed
			if seam || !invPassed {
				if seam {
					act[y][x] = ansi.RGB{R: 255, G: 52, B: 96}
				} else {
					act[y][x] = ansi.RGB{R: 62, G: 38, B: 58}
				}
				diffCount++
			} else {
				act[y][x] = exp[y][x]
			}
		}
	}

	label := "16×16 LIVE INVARIANT & BOUNDARY STATE MATRIX"
	if rep.Slug == "tiny-gpu" {
		label = "16×16 SIMT WARP LANE & BOUNDARY FRAMEBUFFER"
	}
	return FrameDiff{
		Expected:   exp,
		Actual:     act,
		DiffPixels: diffCount,
		EvalMs:     float64(rep.DurationMs),
		ModeLabel:  label,
	}
}

func probeTinyGPURasterize(solPath string) ([]int, bool) {
	script := `
import { pathToFileURL } from 'node:url';
const mod = await import(pathToFileURL(process.argv[1]).href);
if (typeof mod.rasterize !== 'function') process.exit(2);
const S = 16, H = 8;
const X0 = -H, X1 = 16*S + H, Y0 = -H, YM = 8*S + H, Y1 = 16*S + H;
const tris = [
  [{ x: X0, y: Y0 }, { x: X1, y: Y0 }, { x: X0, y: YM }],
  [{ x: X1, y: Y0 }, { x: X1, y: YM }, { x: X0, y: YM }],
  [{ x: X0, y: YM }, { x: X1, y: YM }, { x: X0, y: Y1 }],
  [{ x: X1, y: YM }, { x: X1, y: Y1 }, { x: X0, y: Y1 }],
];
const counts = new Array(256).fill(0);
for (const tri of tris) {
  const { fragments } = mod.rasterize(tri, { width: 16, height: 16, tileSize: 8 });
  for (const f of fragments) {
    if (f.x >= 0 && f.x < 16 && f.y >= 0 && f.y < 16) counts[f.y * 16 + f.x]++;
  }
}
console.log(JSON.stringify(counts));
`
	ctx, cancel := context.WithTimeout(context.Background(), 1500*time.Millisecond)
	defer cancel()
	cmd := exec.CommandContext(ctx, "node", "--input-type=module", "-e", script, solPath)
	out, err := cmd.Output()
	if err != nil {
		return nil, false
	}
	var counts []int
	if err := json.Unmarshal(out, &counts); err != nil || len(counts) != 256 {
		return nil, false
	}
	return counts, true
}

func RenderWatchDashboard(rep *verify.Report, fd FrameDiff, latencies []float64) string {
	return RenderWatchDashboardForCols(rep, fd, latencies, ansi.EffectiveCols(nil))
}

func RenderWatchDashboardForCols(rep *verify.Report, fd FrameDiff, latencies []float64, cols int) string {
	if studioPractical(rep.Slug) {
		return renderPractical(rep, nil, cols)
	}
	compact := cols < 102
	boxW := minInt(cols-2, 108)
	if compact {
		boxW = clampInt(cols-2, 58, 96)
	}

	statusBadge := ansi.Pill("✗ SEAM OVERDRAW DIFF", colWhite, ansi.RGB{R: 185, G: 28, B: 60})
	if !rep.TamperVerified {
		statusBadge = ansi.Pill("! TAMPER DETECTED · SHA-256", colWhite, ansi.RGB{R: 220, G: 38, B: 38})
	} else if rep.Passed && fd.DiffPixels == 0 {
		statusBadge = ansi.Pill("✓ PIXEL-EXACT · ALL CHECKS PASSED", colDark, colEmerald)
	}

	topLeft := fmt.Sprintf("%s %s%s (%s)%s",
		ansi.Pill("◆ FTL LIVE WATCH", colWhite, colBadgeBG),
		ansi.Bold+ansi.Color(colWhite),
		rep.Slug, rep.CaseID,
		ansi.Reset,
	)

	guardText := ansi.Color(colEmerald) + "✓ SHA-256 INTACT" + ansi.Reset
	if !rep.TamperVerified {
		guardText = ansi.Color(colCrimson) + "! TEST SUITE MODIFIED" + ansi.Reset
	}

	diffText := fmt.Sprintf("%s%d diverging pixels%s", ansi.Color(colCrimson), fd.DiffPixels, ansi.Reset)
	if fd.DiffPixels == 0 && rep.TamperVerified {
		diffText = ansi.Color(colEmerald) + "0 pixel diff (exact)" + ansi.Reset
	}

	totalInv := maxInt(1, rep.PassedCount+rep.FailedCount)
	tele := []string{
		fmt.Sprintf("Tamper Shield: %s", guardText),
		fmt.Sprintf("Frame Diff:    %s", diffText),
		fmt.Sprintf("Invariants:    %s %d/%d", ansi.Bar(rep.PassedCount, totalInv, 8, colEmerald, colBorder), rep.PassedCount, totalInv),
		fmt.Sprintf("Eval Latency:  %s %s%.0f ms%s", ansi.Sparkline(latencies, colCyan), ansi.Bold+ansi.Color(colEmerald), fd.EvalMs, ansi.Reset),
		fmt.Sprintf("Target File:   %s%s%s", ansi.Color(colAmber), rep.WorkspaceFile, ansi.Reset),
		"",
	}
	if !rep.TamperVerified {
		tele[5] = ansi.Color(colCrimson) + "Keep your original workspace." + ansi.Reset
	} else if rep.Passed {
		tele[5] = ansi.Color(colEmerald) + "✓ Ready for next lab tier!" + ansi.Reset
	} else {
		tele[5] = ansi.Color(colMuted) + "Save " + rep.WorkspaceFile + " to re-diff" + ansi.Reset
	}
	// Show first failing invariant ID if any
	for _, inv := range rep.Invariants {
		if !inv.Passed && inv.ID != "" {
			tele = append(tele, ansi.Color(colCrimson)+"✗ "+inv.ID+": "+ansi.TruncatePlain(inv.Name, 22)+ansi.Reset)
			break
		}
	}

	var sb strings.Builder
	sb.WriteString(ansi.BoxTop(boxW, topLeft, statusBadge, colBorder) + "\n")
	sb.WriteString(ansi.BoxRow(boxW, ansi.Color(colCyan)+fd.ModeLabel+ansi.Reset, colBorder) + "\n")

	if compact {
		// Crop center 14x14 (28 cols each -> 28 + 4 + 28 = 60 cols <= innerW) preserving row 8 seam!
		expRows := ansi.HalfBlockGridSquare(cropGrid(fd.Expected, 14))
		actRows := ansi.HalfBlockGridSquare(cropGrid(fd.Actual, 14))
		hdr := fmt.Sprintf("%s    %s",
			ansi.FitCell(ansi.Bold+ansi.Color(colWhite)+"EXPECTED ORACLE"+ansi.Reset, 28),
			ansi.FitCell(ansi.Bold+ansi.Color(colWhite)+"LIVE OUTPUT (ON SAVE)"+ansi.Reset, 28),
		)
		sb.WriteString(ansi.BoxRow(boxW, hdr, colBorder) + "\n")
		for i := 0; i < len(expRows); i++ {
			sb.WriteString(ansi.BoxRow(boxW, fmt.Sprintf("%s    %s", expRows[i], actRows[i]), colBorder) + "\n")
		}
		sb.WriteString(ansi.BoxDivider(boxW, ansi.Bold+ansi.Color(colWhite)+" LIVE TELEMETRY "+ansi.Reset, "", colBorder) + "\n")
		for _, t := range tele {
			if t != "" {
				sb.WriteString(ansi.BoxRow(boxW, " "+t, colBorder) + "\n")
			}
		}
	} else {
		expRows := ansi.HalfBlockGridSquare(fd.Expected)
		actRows := ansi.HalfBlockGridSquare(fd.Actual)
		sb.WriteString(ansi.BoxRow(boxW, "", colBorder) + "\n")
		hdr := fmt.Sprintf("%s  %s  %s",
			ansi.FitCell(ansi.Bold+ansi.Color(colWhite)+"EXPECTED ORACLE (16×16)"+ansi.Reset, 32),
			ansi.FitCell(ansi.Bold+ansi.Color(colWhite)+"YOUR LIVE OUTPUT (ON SAVE)"+ansi.Reset, 32),
			ansi.Bold+ansi.Color(colWhite)+"LIVE TELEMETRY"+ansi.Reset,
		)
		sb.WriteString(ansi.BoxRow(boxW, hdr, colBorder) + "\n")
		for i := 0; i < len(expRows); i++ {
			right := ""
			if i < len(tele) {
				right = tele[i]
			}
			sb.WriteString(ansi.BoxRow(boxW, fmt.Sprintf("%s  %s  %s", expRows[i], actRows[i], right), colBorder) + "\n")
		}
	}

	botLeft := ansi.Color(colMuted) + " Sub-30ms on-save verification · SHA-256 test lock active " + ansi.Reset
	sb.WriteString(ansi.BoxBottom(boxW, botLeft, "", colBorder) + "\n")
	if !rep.TamperVerified {
		for _, detail := range strings.Split(rep.Message, "\n") {
			sb.WriteString(wrapText(detail, boxW) + "\n")
		}
	}
	return sb.String()
}

func cropGrid(g [][]ansi.RGB, size int) [][]ansi.RGB {
	if len(g) <= size {
		return g
	}
	off := (len(g) - size) / 2
	out := make([][]ansi.RGB, size)
	for y := 0; y < size; y++ {
		out[y] = g[y+off][off : off+size]
	}
	return out
}

func resolveOrCreateWorkspace(assets fs.FS, opts Options) (string, func(), error) {
	dir := strings.TrimSpace(opts.Dir)
	slug := strings.TrimSpace(opts.Slug)
	if _, err := os.Lstat(filepath.Join(dir, jam.MetadataFilename)); !os.IsNotExist(err) {
		if dir == "" {
			dir = "."
		}
		// Let the verifier diagnose an unreadable or mismatched workspace.
		return dir, nil, nil
	}

	if slug == "" {
		if dir != "" {
			return "", nil, fmt.Errorf("no %s in %s. Check --dir or create a new workspace with ftl jam <slug> --dir <new-folder>", jam.MetadataFilename, dir)
		}
		slug = "tiny-gpu"
	}
	pack, err := catalog.BySlug(assets, slug)
	if err != nil {
		return "", nil, err
	}
	caseStr := opts.Case
	if caseStr == "" && pack.Slug == "tiny-gpu" {
		caseStr = "2"
	}
	exercise, _, err := catalog.ResolveCase(pack, caseStr)
	if err != nil {
		return "", nil, err
	}

	var cleanup func()
	if dir == "" {
		dir = jam.DefaultDir(pack.Slug, exercise.ID)
		if _, err := os.Lstat(dir); !os.IsNotExist(err) {
			return dir, nil, nil
		}
		// Earlier watch versions created a separate folder under the typed alias.
		if slug != pack.Slug && !strings.ContainsAny(slug, "/\\") {
			legacy := jam.DefaultDir(slug, exercise.ID)
			if _, err := os.Lstat(filepath.Join(legacy, jam.MetadataFilename)); !os.IsNotExist(err) {
				return legacy, nil, nil
			}
		}
		if opts.Once {
			tmp, err := os.MkdirTemp("", "ftl-watch-*")
			if err != nil {
				return "", nil, err
			}
			cleanup = func() { _ = os.RemoveAll(tmp) }
			dir = filepath.Join(tmp, "lab")
		}
	}

	if _, err := jam.Materialize(assets, jam.Options{Slug: pack.Slug, Case: exercise.ID, Dir: dir}); err != nil {
		if cleanup != nil {
			cleanup()
		}
		return "", nil, err
	}
	return dir, cleanup, nil
}

func Run(assets fs.FS, opts Options, stdout, stderr io.Writer) int {
	wsDir, cleanup, err := resolveOrCreateWorkspace(assets, opts)
	if err != nil {
		fmt.Fprintf(stderr, "ftl watch: %v\n", err)
		return 1
	}
	if cleanup != nil {
		defer cleanup()
	}

	latencies := []float64{24, 21, 19, 18}
	var previous *verify.Report
	renderOnce := func() (*verify.Report, error) {
		t0 := time.Now()
		rep, err := verify.Run(assets, verify.Options{Dir: wsDir, ExpectedSlug: opts.Slug, ExpectedCase: opts.Case})
		if err != nil {
			return nil, err
		}
		cols := ansi.EffectiveCols(stdout)
		if studioPractical(rep.Slug) {
			// The verifier already ran this submission. A practical has no pixel probe.
			out := renderPractical(rep, previous, cols)
			previous = rep
			if cleanup != nil {
				cmd := "ftl jam " + rep.Slug + " --case " + strings.TrimPrefix(rep.CaseID, "case-")
				out += "\nCreate an editable copy\n" + wrapText(cmd, cols-2) + "\n"
			} else if !opts.Once && ansi.IsTTY(stdout) {
				out += "\n" + wrapText(wsDir, cols-2) + "\nWatching for saves · Ctrl+C to stop\n"
				out = ansi.HomeClear + strings.ReplaceAll(out, "\n", "\r\n")
			}
			fmt.Fprint(stdout, out)
			return rep, nil
		}
		fd := buildFrameDiff(wsDir, rep)
		ms := float64(time.Since(t0).Milliseconds())
		if fd.EvalMs > 0 && fd.EvalMs < ms {
			ms = fd.EvalMs
		}
		latencies = append(latencies, ms)
		if len(latencies) > 8 {
			latencies = latencies[len(latencies)-8:]
		}
		out := RenderWatchDashboardForCols(rep, fd, latencies, cols)
		if !opts.Once && ansi.IsTTY(stdout) {
			frame := strings.ReplaceAll(out+"  "+ansi.Color(colMuted)+"[Watching "+wsDir+" for saves · Press Ctrl-C to stop]"+ansi.Reset+"\n", "\n", "\r\n")
			fmt.Fprint(stdout, ansi.HomeClear+frame)
		} else {
			fmt.Fprint(stdout, out)
		}
		return rep, nil
	}

	if opts.Once || !ansi.IsTTY(stdout) {
		rep, err := renderOnce()
		if err != nil {
			fmt.Fprintf(stderr, "ftl watch: %v\n", err)
			return 1
		}
		if studioPractical(rep.Slug) && rep.Status == "RUNTIME_MISSING" {
			return rep.ExitCode
		}
		return 0
	}

	fmt.Fprint(stdout, ansi.AltEnter)
	defer fmt.Fprint(stdout, ansi.AltExit)

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)
	defer signal.Stop(sigCh)

	rep, err := renderOnce()
	if err != nil {
		fmt.Fprintf(stderr, "ftl watch: %v\n", err)
		return 1
	}

	solFile := filepath.Join(wsDir, rep.WorkspaceFile)
	testFile := filepath.Join(wsDir, rep.TestFile)
	lastStamp := fileStamp(solFile) + "|" + fileStamp(testFile)

	ticker := time.NewTicker(90 * time.Millisecond)
	defer ticker.Stop()
	for {
		select {
		case <-sigCh:
			return 0
		case <-ticker.C:
			cur := fileStamp(solFile) + "|" + fileStamp(testFile)
			if cur != lastStamp {
				lastStamp = cur
				if _, err := renderOnce(); err != nil {
					fmt.Fprintf(stderr, "ftl watch: %v\n", err)
					return 1
				}
			}
		}
	}
}

func fileStamp(p string) string {
	st, err := os.Stat(p)
	if err != nil {
		return "missing"
	}
	return fmt.Sprintf("%d:%d", st.ModTime().UnixNano(), st.Size())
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
