package watch

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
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
)

type FrameDiff struct {
	Expected   [][]ansi.RGB
	Actual     [][]ansi.RGB
	DiffPixels int
	EvalMs     float64
	ModeLabel  string
}

// probeShaderGrid runs a fast (<25ms) Node evaluation on tiny-gpu rasterize() if exported,
// or synthesizes a deterministic 16x16 invariant/lane framebuffer from verify.Report.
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
					// Expected: every pixel of the 16x16 two-band mesh covered ONCE!
					if y == 8 {
						exp[y][x] = ansi.RGB{R: 209, G: 250, B: 229} // crisp shared seam at py=8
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
						// DOUBLE-SHADED SEAM OVERDRAW! Glows vivid crimson!
						act[y][x] = ansi.RGB{R: 255, G: 46, B: 92}
						diffCount++
					default:
						// Dropped pixel hole!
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
				ModeLabel:  "16×16 GPU TILE FRAMEBUFFER (2-Triangle Shared Seam)",
			}
		}
	}

	// Universal 16x16 Truecolor State/Warp Framebuffer mapped from real verify invariants!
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

			// Map failing invariants onto visible seam / warp lanes so fixing code snaps them green!
			idx := (y*N + x) % maxInt(1, invCount)
			invPassed := invCount > 0 && rep.Invariants[idx].Passed
			if seam || !invPassed {
				if seam {
					act[y][x] = ansi.RGB{R: 255, G: 52, B: 96} // glowing boundary bug seam!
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
	var sb strings.Builder

	statusBadge := ansi.Pill("✗ BOUNDARY DIFF", colWhite, ansi.RGB{R: 185, G: 28, B: 60})
	if !rep.TamperVerified {
		statusBadge = ansi.Pill("🔒 TAMPER DETECTED — SHA-256 MISMATCH", colWhite, ansi.RGB{R: 220, G: 38, B: 38})
	} else if rep.Passed && fd.DiffPixels == 0 {
		statusBadge = ansi.Pill("✓ PIXEL-EXACT · ALL CHECKS PASSED", colDark, colEmerald)
	}

	fmt.Fprintf(&sb, "%s╭─ ⚡ FTL LIVE WATCH · %s · %s %s─╮%s\n",
		ansi.Color(colBorder),
		ansi.Bold+ansi.Color(colWhite)+rep.Slug+" ("+rep.CaseID+")"+ansi.Reset,
		statusBadge,
		ansi.Color(colBorder)+strings.Repeat("─", 14),
		ansi.Reset,
	)

	fmt.Fprintf(&sb, "  %s%s%s\n\n", ansi.Color(colCyan), fd.ModeLabel, ansi.Reset)
	fmt.Fprintf(&sb, "  %-34s   %-34s   %s\n",
		ansi.Bold+ansi.Color(colWhite)+"EXPECTED ORACLE (16×16)"+ansi.Reset,
		ansi.Bold+ansi.Color(colWhite)+"YOUR LIVE OUTPUT (ON SAVE)"+ansi.Reset,
		ansi.Bold+ansi.Color(colWhite)+"LIVE TELEMETRY"+ansi.Reset,
	)

	expRows := ansi.HalfBlockGridSquare(fd.Expected)
	actRows := ansi.HalfBlockGridSquare(fd.Actual)

	guardText := ansi.Color(colEmerald) + "🔒 SHA-256 INTACT" + ansi.Reset
	if !rep.TamperVerified {
		guardText = ansi.Color(colCrimson) + "🚨 TEST SUITE MODIFIED!" + ansi.Reset
	}

	diffText := fmt.Sprintf("%s%d diverging pixels%s", ansi.Color(colCrimson), fd.DiffPixels, ansi.Reset)
	if fd.DiffPixels == 0 && rep.TamperVerified {
		diffText = ansi.Color(colEmerald) + "0 pixel diff (100% match)" + ansi.Reset
	}

	tele := []string{
		fmt.Sprintf("Tamper Shield:  %s", guardText),
		fmt.Sprintf("Frame Diff:     %s", diffText),
		fmt.Sprintf("Invariants:     %s  %d/%d passed", ansi.Bar(rep.PassedCount, maxInt(1, rep.PassedCount+rep.FailedCount), 10, colEmerald, colBorder), rep.PassedCount, rep.PassedCount+rep.FailedCount),
		fmt.Sprintf("Eval Latency:   %s  %s%.0f ms%s", ansi.Sparkline(latencies, colCyan), ansi.Bold+ansi.Color(colEmerald), fd.EvalMs, ansi.Reset),
		fmt.Sprintf("Watching:       %s%s%s", ansi.Color(colAmber), rep.WorkspaceFile, ansi.Reset),
		"",
	}
	if !rep.TamperVerified {
		tele[5] = ansi.Color(colCrimson) + "Restore: ftl jam " + rep.Slug + " --force" + ansi.Reset
	} else if rep.Passed {
		tele[5] = ansi.Color(colEmerald) + "✓ Ready for next lab tier!" + ansi.Reset
	} else {
		tele[5] = ansi.Color(colMuted) + "Save " + rep.WorkspaceFile + " to re-render live" + ansi.Reset
	}

	for i := 0; i < len(expRows); i++ {
		right := ""
		if i < len(tele) {
			right = tele[i]
		}
		fmt.Fprintf(&sb, "  %s   %s   %s\n", expRows[i], actRows[i], right)
	}

	fmt.Fprintf(&sb, "%s╰───────────────────────────────────────────────────────────────────────────────────────────────────────╯%s\n",
		ansi.Color(colBorder), ansi.Reset)
	return sb.String()
}

func resolveOrCreateWorkspace(assets fs.FS, opts Options) (string, func(), error) {
	dir := strings.TrimSpace(opts.Dir)
	if dir != "" {
		if _, err := os.Stat(filepath.Join(dir, ".ftl-jam.json")); err == nil {
			return dir, func() {}, nil
		}
	} else if _, err := os.Stat(".ftl-jam.json"); err == nil {
		return ".", func() {}, nil
	}

	slug := strings.TrimSpace(opts.Slug)
	if slug == "" {
		slug = "tiny-gpu"
	}
	if _, err := catalog.BySlug(assets, slug); err != nil {
		return "", func() {}, err
	}
	caseStr := opts.Case
	if caseStr == "" {
		if slug == "tiny-gpu" {
			caseStr = "2" // Default tiny-gpu watch showcase to the 2-triangle shared-seam rasterizer!
		} else {
			caseStr = "1"
		}
	}

	if opts.Once && dir == "" {
		tmp, err := os.MkdirTemp("", "ftl-watch-*")
		if err != nil {
			return "", func() {}, err
		}
		cleanup := func() { _ = os.RemoveAll(tmp) }
		ws := filepath.Join(tmp, "lab")
		if _, err := jam.Materialize(assets, jam.Options{Slug: slug, Case: caseStr, Dir: ws, Force: true}); err != nil {
			cleanup()
			return "", func() {}, err
		}
		return ws, cleanup, nil
	}

	if dir == "" {
		dir = fmt.Sprintf("./ftl-jam-%s-case-%s", slug, strings.TrimPrefix(caseStr, "case-"))
	}
	if _, err := os.Stat(filepath.Join(dir, ".ftl-jam.json")); os.IsNotExist(err) {
		if _, err := jam.Materialize(assets, jam.Options{Slug: slug, Case: caseStr, Dir: dir, Force: false}); err != nil {
			return "", func() {}, err
		}
	}
	return dir, func() {}, nil
}

func Run(assets fs.FS, opts Options, stdout, stderr io.Writer) int {
	wsDir, cleanup, err := resolveOrCreateWorkspace(assets, opts)
	if err != nil {
		fmt.Fprintf(stderr, "ftl watch: %v\n", err)
		return 1
	}
	defer cleanup()

	latencies := []float64{18, 16, 15, 14}
	renderOnce := func() (*verify.Report, error) {
		t0 := time.Now()
		rep, err := verify.Run(assets, verify.Options{Dir: wsDir})
		if err != nil {
			return nil, err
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
		out := RenderWatchDashboard(rep, fd, latencies)
		if !opts.Once && ansi.IsTTY(stdout) {
			fmt.Fprint(stdout, ansi.HomeClear+out+"\n  "+ansi.Color(colMuted)+"[Watching "+wsDir+" for saves · Press Ctrl-C to stop]"+ansi.Reset+"\n")
		} else {
			fmt.Fprint(stdout, out)
		}
		return rep, nil
	}

	if opts.Once || !ansi.IsTTY(stdout) {
		if _, err := renderOnce(); err != nil {
			fmt.Fprintf(stderr, "ftl watch: %v\n", err)
			return 1
		}
		return 0
	}

	fmt.Fprint(stdout, ansi.AltEnter)
	defer fmt.Fprint(stdout, ansi.AltExit)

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
	for range ticker.C {
		cur := fileStamp(solFile) + "|" + fileStamp(testFile)
		if cur != lastStamp {
			lastStamp = cur
			_, _ = renderOnce()
		}
	}
	return 0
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
