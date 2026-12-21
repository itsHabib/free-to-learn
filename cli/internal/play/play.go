// Package play runs interactive terminal simulations of four course topics.
package play

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/signal"
	"regexp"
	"slices"
	"strings"
	"syscall"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

// Options selects the playground, its initial input, and its output mode.
type Options struct {
	Slug   string
	Keys   string
	Once   bool
	Frames int
	List   bool
	AsJSON bool
	Cols   int
}

type simulation interface {
	Apply(KeyEvent)
	Tick60fps()
	Rows(width int, plain bool) []string
	Telemetry() map[string]any
}

var (
	emerald = ansi.RGB{R: 52, G: 211, B: 153}
	cyan    = ansi.RGB{R: 56, G: 189, B: 248}
	violet  = ansi.RGB{R: 167, G: 139, B: 250}
	amber   = ansi.RGB{R: 251, G: 191, B: 36}
	white   = ansi.RGB{R: 248, G: 250, B: 252}
	muted   = ansi.RGB{R: 148, G: 163, B: 184}
	dark    = ansi.RGB{R: 15, G: 23, B: 42}
	border  = ansi.RGB{R: 51, G: 65, B: 85}
	crimson = ansi.RGB{R: 251, G: 113, B: 133}
)

type playground struct {
	Slug     string   `json:"slug"`
	Title    string   `json:"title"`
	Controls []string `json:"controls"`
	aliases  []string
	opening  [2]string
	start    func() simulation
}

var playgrounds = []playground{
	{
		Slug: "rule-lab-masterclass", Title: "Decision Cascades: Hard Rules & Sub-1ms Models",
		aliases: []string{"decision-cascades", "decision-cascade", "cascades", "cascade", "rule-lab"}, start: newCascade,
		opening:  [2]string{"Pre-guards block illegal PoPs; a 0.02 ms tree ranks.", "Press G (guard), K/1-3 (Top-K), or 5 (break 50% LLM)."},
		Controls: []string{"[G] Guard", "[K/1-3] Top-K", "[5] 5th Col", "[S] 7% Shock", "[N] Traffic", "[R] Reset", "[Q/Esc] Quit"},
	},
	{
		Slug: "tiny-gpu", Title: "GPU tile rasterizer",
		aliases: []string{"gpu"}, start: newGPU,
		opening:  [2]string{"Two triangles share an edge. Extra shading costs time.", "Press T to switch edge rules. Red means shaded twice."},
		Controls: []string{"[WASD/↑←↓→] Move vertex", "[T] Seam rule", "[B] Branch", "[R] Reset", "[Q/Esc] Quit"},
	},
	{
		Slug: "raft-consensus-lab", Title: "Raft quorum and leader elections",
		aliases: []string{"raft"}, start: newRaft,
		opening:  [2]string{"Five servers copy each write so it survives a crash.", "P splits them. W writes. Which side confirms the save?"},
		Controls: []string{"[K] Crash/revive", "[P] Cut/heal link", "[W] Write", "[Space] Election tick", "[R] Reset", "[Q/Esc] Quit"},
	},
	{
		Slug: "tcp-bbr-lab", Title: "BBR and CUBIC congestion control",
		aliases: []string{"tcp-bbr", "bbr"}, start: newBBR,
		opening:  [2]string{"Queued packets increase the round-trip time (RTT).", "Press Q for a deep queue. Read RTT, then M to compare."},
		Controls: []string{"[+/-] Bandwidth", "[Q/B] Bloat queue", "[L] 2% loss", "[M] BBR/CUBIC", "[Space] Sample", "[R] Reset", "[Esc/X] Quit"},
	},
	{
		Slug: "post-quantum-cryptography", Title: "ML-KEM-768 noisy bit decoding",
		aliases: []string{"pqc", "kyber", "ml-kem"}, start: newPQC,
		opening:  [2]string{"A receiver must recover one bit from a noisy signal.", "Press + to add noise. When does the decoded bit flip?"},
		Controls: []string{"[F] Flip ciphertext", "[+/-] Noise", "[T] Transform", "[B] Message bit", "[R] Reset", "[Q/Esc] Quit"},
	},
}

// SupportedSlugs returns canonical names in menu order.
func SupportedSlugs() []string {
	slugs := make([]string, len(playgrounds))
	for i, p := range playgrounds {
		slugs[i] = p.Slug
	}
	return slugs
}

func lookup(raw string) *playground {
	slug := strings.ToLower(strings.TrimSpace(raw))
	for i := range playgrounds {
		p := &playgrounds[i]
		if slug == p.Slug || slices.Contains(p.aliases, slug) {
			return p
		}
	}
	return nil
}

// CanonicalPlaygroundSlug resolves a full course slug or a playground alias.
func CanonicalPlaygroundSlug(raw string) (string, bool) {
	if p := lookup(raw); p != nil {
		return p.Slug, true
	}
	return "", false
}

func list(w io.Writer, asJSON bool) error {
	if asJSON {
		return json.NewEncoder(w).Encode(playgrounds)
	}
	var out strings.Builder
	out.WriteString("Interactive playgrounds · 60 fps\n")
	for _, p := range playgrounds {
		fmt.Fprintf(&out, "\nftl play %-26s  %s\n", p.Slug, p.Title)
		for _, line := range controlsRows(p.Controls, 72) {
			fmt.Fprintf(&out, "  %s\n", line)
		}
	}
	_, err := io.WriteString(w, out.String())
	return err
}

// canvasRows places the full-size pixel grid beside its readings when both fit.
func canvasRows(canvas, details []string, width int) []string {
	const canvasWidth, gap = 32, 3
	for _, row := range details {
		if width < canvasWidth+gap+ansi.VisibleWidth(row) {
			return append(append(canvas, ""), details...)
		}
	}
	rows := make([]string, max(len(canvas), len(details)))
	for i := range rows {
		left := strings.Repeat(" ", canvasWidth)
		if i < len(canvas) {
			left = canvas[i]
		}
		rows[i] = left
		if i < len(details) {
			rows[i] += "   " + details[i]
		}
	}
	return rows
}

// A terminal half-block carries two colors. Use adjacent symbols for its top
// and bottom pixels in plain text so the JSON canvas retains both samples.
func gridRows(grid [][]ansi.RGB, plain bool, symbol func(ansi.RGB) byte) []string {
	if !plain {
		return ansi.HalfBlockGridSquare(grid)
	}
	rows := make([]string, 0, len(grid)/2)
	for y := 0; y < len(grid); y += 2 {
		var line strings.Builder
		for x, color := range grid[y] {
			line.WriteByte(symbol(color))
			line.WriteByte(symbol(grid[y+1][x]))
		}
		rows = append(rows, line.String())
	}
	return rows
}

// Wrap at control boundaries so a key and its action always stay together.
func controlsRows(controls []string, width int) []string {
	var rows []string
	line := ""
	for _, control := range controls {
		if line != "" && ansi.VisibleWidth(line)+3+ansi.VisibleWidth(control) > width {
			rows = append(rows, line)
			line = ""
		}
		if line != "" {
			line += " · "
		}
		line += control
	}
	return append(rows, line)
}

func (p *playground) frameForSize(sim simulation, cols, maxRows int, plain bool) (string, time.Duration) {
	started := time.Now()
	boxW := min(cols-2, 108)
	if cols < 96 {
		boxW = max(58, min(cols-2, 92))
	}
	var lines []string
	addLine := func(s string) {
		lines = append(lines, s)
	}
	addLine(ansi.BoxTop(boxW, ansi.Pill(p.Title, dark, cyan), "", border))
	if maxRows <= 0 || maxRows > 26 {
		for _, prompt := range p.opening {
			addLine(ansi.BoxRow(boxW, prompt, border))
		}
		addLine(ansi.BoxDivider(boxW, "", "", border))
	}
	for _, row := range sim.Rows(boxW-4, plain) {
		addLine(ansi.BoxRow(boxW, row, border))
	}
	addLine(ansi.BoxDivider(boxW, "", "", border))
	for _, row := range controlsRows(p.Controls, boxW-4) {
		addLine(ansi.BoxRow(boxW, ansi.Color(white)+row+ansi.Reset, border))
	}
	elapsed := time.Since(started)
	color := emerald
	if elapsed >= 2*time.Millisecond {
		color = amber
	}
	timing := fmt.Sprintf(" synth %.2f ms ", float64(elapsed)/float64(time.Millisecond))
	bottom := ansi.BoxBottom(boxW, "", ansi.Color(color)+timing+ansi.Reset, border)
	if maxRows > 4 && len(lines)+1 > maxRows {
		lines = append(lines[:maxRows-1], bottom)
	} else {
		lines = append(lines, bottom)
	}
	return strings.Join(lines, "\n") + "\n", elapsed
}

func (p *playground) frame(sim simulation, cols int, plain bool) (string, time.Duration) {
	return p.frameForSize(sim, cols, 0, plain)
}

var sgr = regexp.MustCompile("\x1b\\[[0-9;]*m")

func (p *playground) quit(key KeyEvent) bool {
	switch key {
	case KeyEsc, KeyCtrlC, KeyCtrlD:
		return true
	case 'x':
		return p.Slug == "tcp-bbr-lab"
	case 'q':
		return p.Slug != "tcp-bbr-lab"
	}
	return false
}

func (opts Options) columns(stdout io.Writer) int {
	if opts.Cols > 0 {
		return opts.Cols
	}
	return ansi.EffectiveCols(stdout)
}

func writeTeardown(out *os.File, owned bool) {
	seq := []byte(ansi.Reset + ansi.AltExit)
	deadline := time.Now().Add(180 * time.Millisecond)
	for len(seq) > 0 {
		if owned {
			_ = out.SetWriteDeadline(time.Now().Add(35 * time.Millisecond))
		}
		n, err := out.Write(seq)
		if n > 0 {
			seq = seq[n:]
		}
		if len(seq) == 0 || !owned || time.Now().After(deadline) {
			break
		}
		if err != nil {
			time.Sleep(8 * time.Millisecond)
		}
	}
}

func (p *playground) run(opts Options, stdin io.Reader, stdout io.Writer) error {
	sim := p.start()
	quit := false
	for _, key := range ParseScriptedKeys(opts.Keys) {
		if p.quit(key) {
			quit = true
			break
		}
		sim.Apply(key)
	}
	if opts.Once || opts.AsJSON || !canPlayLive(stdin, stdout) {
		frame, elapsed := p.frame(sim, opts.columns(stdout), opts.AsJSON)
		if opts.AsJSON {
			tele := sim.Telemetry()
			tele["synth_us"] = elapsed.Microseconds()
			return json.NewEncoder(stdout).Encode(struct {
				Slug      string         `json:"slug"`
				Title     string         `json:"title"`
				Controls  []string       `json:"controls"`
				Telemetry map[string]any `json:"telemetry"`
				Frame     string         `json:"ascii_frame"`
			}{p.Slug, p.Title, p.Controls, tele, sgr.ReplaceAllString(frame, "")})
		}
		_, err := io.WriteString(stdout, frame)
		return err
	}
	if quit {
		return nil
	}
	signals, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	ctx, cancel := context.WithCancel(signals)
	defer cancel()
	out, ownedOut, restoreOutput, err := prepareOutput(stdout.(*os.File))
	if err != nil {
		return fmt.Errorf("opening terminal output: %w", err)
	}
	defer restoreOutput()
	if f, ok := stdin.(*os.File); ok && isTerminal(f) {
		conn, err := f.SyscallConn()
		if err != nil {
			return err
		}
		var restore func()
		var rawErr error
		err = conn.Control(func(fd uintptr) { restore, rawErr = ansi.MakeRaw(int(fd)) })
		if err != nil {
			return err
		}
		if rawErr != nil {
			return fmt.Errorf("entering terminal raw mode: %w", rawErr)
		}
		defer restore()
	}
	interrupted := make(chan struct{})
	stopInterrupt := context.AfterFunc(ctx, func() {
		if ownedOut {
			_ = out.SetWriteDeadline(time.Now())
		}
		close(interrupted)
	})
	defer func() {
		if !stopInterrupt() {
			<-interrupted
		}
		writeTeardown(out, ownedOut)
	}()
	var keys <-chan KeyEvent
	if stdin != nil {
		keys = readKeys(ctx, stdin, p.quit, cancel)
		defer func() {
			cancel()
			// Return the tty to its caller only after its reader has stopped.
			for range keys {
			}
		}()
	}
	if _, err := io.WriteString(out, ansi.AltEnter); err != nil {
		if ctx.Err() != nil {
			return nil
		}
		return err
	}
	ticker := time.NewTicker(16 * time.Millisecond)
	defer ticker.Stop()
	for n := 1; ; n++ {
		_, termRows := ansi.TermSize(out)
		frame, _ := p.frameForSize(sim, opts.columns(out), termRows, false)
		// Omit trailing CRLF on the last line so 24-row terminals never scroll.
		live := "\x1b[H" + strings.ReplaceAll(strings.TrimSuffix(frame, "\n"), "\n", "\x1b[K\r\n") + "\x1b[K\x1b[J"
		if _, err := out.Write([]byte(live)); err != nil {
			if ctx.Err() != nil {
				return nil
			}
			return err
		}
		if opts.Frames > 0 && n >= opts.Frames {
			return nil
		}
	wait:
		for {
			select {
			case <-ctx.Done():
				return nil
			case key, ok := <-keys:
				if !ok {
					return nil
				}
				sim.Apply(key)
			case <-ticker.C:
				sim.Tick60fps()
				break wait
			}
		}
	}
}

// Run presents a playground menu, a snapshot, or a live terminal session.
// Simulations are self-contained and do not require course assets.
func Run(_ fs.FS, opts Options, stdin io.Reader, stdout, stderr io.Writer) int {
	var err error
	switch {
	case opts.List || strings.TrimSpace(opts.Slug) == "":
		err = list(stdout, opts.AsJSON)
	default:
		p := lookup(opts.Slug)
		if p == nil {
			fmt.Fprintf(stderr, "ftl play: no interactive playground for %q. Choose %s, or try ftl viz %s.\n",
				opts.Slug, strings.Join(SupportedSlugs(), ", "), opts.Slug)
			return 1
		}
		err = p.run(opts, stdin, stdout)
	}
	if err != nil {
		fmt.Fprintf(stderr, "ftl play: %v\n", err)
		return 1
	}
	return 0
}
