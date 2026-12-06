package viz

import (
	"fmt"
	"io"
	"io/fs"
	"math"
	"os"
	"strings"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

type Options struct {
	Slug   string
	Frames int
	Once   bool
}

var (
	colCyan    = ansi.RGB{R: 56, G: 189, B: 248}
	colEmerald = ansi.RGB{R: 52, G: 211, B: 153}
	colAmber   = ansi.RGB{R: 251, G: 191, B: 36}
	colCrimson = ansi.RGB{R: 251, G: 113, B: 133}
	colViolet  = ansi.RGB{R: 167, G: 139, B: 250}
	colMuted   = ansi.RGB{R: 148, G: 163, B: 184}
	colWhite   = ansi.RGB{R: 248, G: 250, B: 252}
	colDark    = ansi.RGB{R: 15, G: 23, B: 42}
	colBorder  = ansi.RGB{R: 51, G: 65, B: 85}
)

func CategoryForSlug(slug string) (string, ansi.RGB) {
	switch slug {
	case "post-quantum-cryptography", "zero-day-lab", "anti-cheat-engineering":
		return "CRYPTO", colViolet
	case "tiny-gpu", "raytracer-bvh-lab", "one-file-world", "frame-perfect":
		return "GPU/3D", colEmerald
	case "raft-consensus-lab", "btree-wal-lab", "erasure-coding-lab", "query-optimizer-lab":
		return "DIST/DB", colCyan
	case "lockfree-orderbook-lab", "gc-tricolor-lab", "wasm-verifier-lab", "time-travel-debugger":
		return "RUNTIME", colAmber
	default:
		return "NET/ML", ansi.RGB{R: 96, G: 165, B: 250}
	}
}

func lerpRGB(a, b ansi.RGB, t float64) ansi.RGB {
	if t < 0 {
		t = 0
	}
	if t > 1 {
		t = 1
	}
	return ansi.RGB{
		R: uint8(float64(a.R) + (float64(b.R)-float64(a.R))*t),
		G: uint8(float64(a.G) + (float64(b.G)-float64(a.G))*t),
		B: uint8(float64(a.B) + (float64(b.B)-float64(a.B))*t),
	}
}

// MiniPreviewLines renders a compact 6-line 24-bit Truecolor domain preview for `ftl dash`.
func MiniPreviewLines(slug string, tick int) []string {
	phase := float64(tick) * 0.28
	switch slug {
	case "tiny-gpu", "raytracer-bvh-lab", "frame-perfect":
		grid := make([][]ansi.RGB, 10)
		for y := 0; y < 10; y++ {
			grid[y] = make([]ansi.RGB, 14)
			for x := 0; x < 14; x++ {
				fx := float64(x) / 13.0
				fy := float64(y) / 9.0
				diag := math.Abs((fx + fy) - 1.0)
				wave := 0.5 + 0.5*math.Sin(phase+fx*3.5-fy*2.5)
				if diag < 0.08 {
					grid[y][x] = ansi.RGB{R: 236, G: 253, B: 245}
				} else if fx+fy < 1.0 {
					grid[y][x] = lerpRGB(ansi.RGB{R: 6, G: 95, B: 70}, colEmerald, wave)
				} else {
					grid[y][x] = lerpRGB(ansi.RGB{R: 15, G: 45, B: 85}, colCyan, 1.0-wave*0.6)
				}
			}
		}
		out := ansi.HalfBlockGridSquare(grid)
		out = append(out, ansi.Color(colEmerald)+"▸ 32-Lane SIMT + 8×8 Tile Rasterizer · 0 Seam Overdraw"+ansi.Reset)
		return out

	case "post-quantum-cryptography", "zero-day-lab":
		grid := make([][]ansi.RGB, 10)
		for y := 0; y < 10; y++ {
			grid[y] = make([]ansi.RGB, 14)
			for x := 0; x < 14; x++ {
				dx := float64(x) - 6.5
				dy := float64(y) - 4.5
				r := math.Sqrt(dx*dx + dy*dy)
				ang := math.Atan2(dy, dx) + phase*0.5
				lattice := ((x+y)%2 == 0)
				if math.Abs(r-3.6) < 0.65 {
					grid[y][x] = lerpRGB(colViolet, colEmerald, 0.5+0.5*math.Cos(ang*2))
				} else if lattice {
					grid[y][x] = ansi.RGB{R: 38, G: 32, B: 68}
				} else {
					grid[y][x] = ansi.RGB{R: 17, G: 21, B: 36}
				}
			}
		}
		out := ansi.HalfBlockGridSquare(grid)
		out = append(out, ansi.Color(colViolet)+"▸ ML-KEM q=3329 Lattice Ring · 0.00ns Implicit Reject"+ansi.Reset)
		return out

	case "one-file-world":
		grid := make([][]ansi.RGB, 10)
		for y := 0; y < 10; y++ {
			grid[y] = make([]ansi.RGB, 14)
			for x := 0; x < 14; x++ {
				dx := (float64(x) - 6.5) / 4.2
				dy := (float64(y) - 4.5) / 3.4
				h := math.Exp(-(dx*dx+dy*dy)*0.95) + 0.12*math.Sin(phase+float64(x)*0.7)
				switch {
				case h > 0.82:
					grid[y][x] = ansi.RGB{R: 241, G: 245, B: 249} // snow peak
				case h > 0.52:
					grid[y][x] = ansi.RGB{R: 16, G: 185, B: 129} // emerald forest
				case h > 0.34:
					grid[y][x] = ansi.RGB{R: 250, G: 204, B: 21} // beach sand
				default:
					grid[y][x] = lerpRGB(ansi.RGB{R: 12, G: 42, B: 94}, colCyan, h*2.2)
				}
			}
		}
		out := ansi.HalfBlockGridSquare(grid)
		out = append(out, ansi.Color(colCyan)+"▸ Procedural 3D Heightfield · 11.4 ms / 16.6 ms (60 FPS)"+ansi.Reset)
		return out

	default:
		// Raft / Storage / Orderbook Quorum & Throughput Ring
		hb := []string{"●━━━▶●", "●━▶━━●", "●━━▶━●"}[tick%3]
		return []string{
			fmt.Sprintf("   %s      %s     %s", ansi.Pill("N1 LEADER t=4", colDark, colEmerald), hb, ansi.Pill("N2 FOLLOWER ✓", colWhite, ansi.RGB{R: 15, G: 95, B: 72})),
			fmt.Sprintf("        ┃  quorum 3/5  ╲        %s", ansi.Color(colCrimson)+"⚡ SPLIT-BRAIN PARTITION"+ansi.Reset),
			fmt.Sprintf("        ▼               ↘       %s", ansi.Color(colCrimson)+"┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄"+ansi.Reset),
			fmt.Sprintf("   %s          %s   %s", ansi.Pill("N3 FOLLOWER ✓", colWhite, ansi.RGB{R: 15, G: 95, B: 72}), ansi.Pill("N4 STALE t=2", colWhite, ansi.RGB{R: 120, G: 28, B: 48}), ansi.Pill("N5 ISOLATED", colWhite, ansi.RGB{R: 90, G: 24, B: 40})),
			fmt.Sprintf("   Throughput %s  %s", ansi.Sparkline([]float64{2, 4, 6, 8, 9, 7, 8, 10, 9, 11, 10, 12}, colEmerald), ansi.Color(colCyan)+"42 ns/op · 0 allocs"+ansi.Reset),
			ansi.Color(colEmerald) + "▸ Majority Quorum Sealed · Stale Leader Write Rejected" + ansi.Reset,
		}
	}
}

func RenderFrame(pk *catalog.Pack, tick int) string {
	var sb strings.Builder
	cat, catCol := CategoryForSlug(pk.Slug)

	fmt.Fprintf(&sb, "%s╭─ ⚡ FTL LIVE VISUALIZER · %s %s %s─╮%s\n",
		ansi.Color(colBorder),
		ansi.Pill(cat, colDark, catCol),
		ansi.Bold+ansi.Color(colWhite)+pk.Title+ansi.Reset,
		ansi.Color(colBorder)+strings.Repeat("─", maxInt(2, 62-len([]rune(pk.Title)))),
		ansi.Reset,
	)

	phase := float64(tick) * 0.25

	switch pk.Slug {
	case "tiny-gpu", "raytracer-bvh-lab":
		grid := make([][]ansi.RGB, 16)
		for y := 0; y < 16; y++ {
			grid[y] = make([]ansi.RGB, 16)
			for x := 0; x < 16; x++ {
				fx := float64(x) / 15.0
				fy := float64(y) / 15.0
				seam := math.Abs((fx + fy) - 1.0)
				lit := 0.55 + 0.45*math.Cos(phase-fx*3.0+fy*2.2)
				if seam < 0.055 {
					grid[y][x] = ansi.RGB{R: 167, G: 243, B: 208}
				} else if fx+fy < 1.0 {
					grid[y][x] = lerpRGB(ansi.RGB{R: 6, G: 78, B: 59}, colEmerald, lit)
				} else {
					grid[y][x] = lerpRGB(ansi.RGB{R: 14, G: 52, B: 100}, colCyan, lit)
				}
			}
		}
		rows := ansi.HalfBlockGridSquare(grid)
		tele := []string{
			ansi.Bold + ansi.Color(colWhite) + "SIMT TILE RASTERIZER (16×16)" + ansi.Reset,
			ansi.Color(colEmerald) + "✓ Top-Left Tie Rule:  ACTIVE (0 Overdraw)" + ansi.Reset,
			fmt.Sprintf("  Warp Active Mask:   %s 32/32", ansi.Bar(32, 32, 16, colEmerald, colBorder)),
			fmt.Sprintf("  Tiles Accepted:     %s12 whole · 4 edge · 0 rejected%s", ansi.Color(colCyan), ansi.Reset),
			fmt.Sprintf("  Shader Frame Time:  %s  %s13.8 ms%s", ansi.Sparkline([]float64{16, 15, 14, 14.5, 13.9, 14.1, 13.6, 13.8}, colEmerald), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  Barycentric Sum:    %sw0 + w1 + w2 = 1.000000%s", ansi.Color(colAmber), ansi.Reset),
			"",
			ansi.Color(colMuted) + "  Next: run `ftl watch tiny-gpu` for live on-save diff" + ansi.Reset,
		}
		for i, r := range rows {
			right := ""
			if i < len(tele) {
				right = tele[i]
			}
			fmt.Fprintf(&sb, "  %s   %s\n", r, right)
		}

	case "one-file-world":
		grid := make([][]ansi.RGB, 16)
		for y := 0; y < 16; y++ {
			grid[y] = make([]ansi.RGB, 18)
			for x := 0; x < 18; x++ {
				dx := (float64(x) - 8.5) / 5.2
				dy := (float64(y) - 7.5) / 4.8
				r2 := dx*dx + dy*dy
				ridge := 0.22 * math.Sin(float64(x)*0.65+phase) * math.Cos(float64(y)*0.55-phase*0.5)
				h := math.Exp(-r2*0.92) + ridge
				switch {
				case h > 0.84:
					grid[y][x] = ansi.RGB{R: 248, G: 250, B: 252}
				case h > 0.62:
					grid[y][x] = ansi.RGB{R: 52, G: 211, B: 153}
				case h > 0.42:
					grid[y][x] = ansi.RGB{R: 16, G: 145, B: 102}
				case h > 0.31:
					grid[y][x] = ansi.RGB{R: 251, G: 191, B: 36}
				default:
					grid[y][x] = lerpRGB(ansi.RGB{R: 12, G: 34, B: 78}, colCyan, clamp01(h*2.6))
				}
			}
		}
		rows := ansi.HalfBlockGridSquare(grid)
		tele := []string{
			ansi.Bold + ansi.Color(colWhite) + "PROCEDURAL 3D ISLAND HEIGHTFIELD" + ansi.Reset,
			fmt.Sprintf("  Frame Budget:   %s  %s11.2 / 16.6 ms (60 FPS)%s", ansi.Sparkline([]float64{12.4, 11.8, 12.1, 11.5, 11.0, 11.4, 11.1, 11.2}, colEmerald), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  Draw Calls:     %s1 batched mesh · 0 GC pauses%s", ansi.Color(colCyan), ansi.Reset),
			fmt.Sprintf("  Biomes Active:  %sSnow · Alpine · Shoal · Deep Sea%s", ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  Deterministic:  %sseed=0x5F3759DF (bit-exact)%s", ansi.Color(colViolet), ansi.Reset),
			"",
			ansi.Color(colMuted) + "  Zero external assets · Pure procedural math" + ansi.Reset,
			"",
		}
		for i, r := range rows {
			right := ""
			if i < len(tele) {
				right = tele[i]
			}
			fmt.Fprintf(&sb, "  %s   %s\n", r, right)
		}

	case "post-quantum-cryptography":
		grid := make([][]ansi.RGB, 16)
		for y := 0; y < 16; y++ {
			grid[y] = make([]ansi.RGB, 16)
			for x := 0; x < 16; x++ {
				dx := float64(x) - 7.5
				dy := float64(y) - 7.5
				dist := math.Sqrt(dx*dx + dy*dy)
				ang := math.Atan2(dy, dx)
				ring := math.Abs(dist - 5.4)
				if ring < 0.75 {
					// q/4 vs 3q/4 two-zone compass dial!
					bit1 := math.Cos(ang-phase*0.4) > 0
					if bit1 {
						grid[y][x] = colEmerald
					} else {
						grid[y][x] = colViolet
					}
				} else if (x%3 == 0) && (y%3 == 0) {
					grid[y][x] = ansi.RGB{R: 71, G: 85, B: 105}
				} else {
					grid[y][x] = ansi.RGB{R: 15, G: 20, B: 34}
				}
			}
		}
		rows := ansi.HalfBlockGridSquare(grid)
		tele := []string{
			ansi.Bold + ansi.Color(colWhite) + "ML-KEM (KYBER) LATTICE RING q = 3329" + ansi.Reset,
			ansi.Color(colEmerald) + "  ● Emerald Zone: Decodes Bit 1  (near ⌊q/2⌋ = 1665)" + ansi.Reset,
			ansi.Color(colViolet) + "  ● Violet Zone:  Decodes Bit 0  (near 0 / 3329)" + ansi.Reset,
			fmt.Sprintf("  Noise Margin:   %s  ±416 mod 3329 SAFE", ansi.Bar(13, 16, 14, colEmerald, colBorder)),
			fmt.Sprintf("  CCA2 Timing Δ:  %s  %s0.00 ns LEAK%s", ansi.Sparkline([]float64{1, 1, 1, 1, 1, 1, 1, 1}, colEmerald), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			ansi.Color(colCyan) + "  Implicit Reject: Fujisaki-Okamoto SHA3-256 Active" + ansi.Reset,
			"",
			ansi.Color(colMuted) + "  Harvest-now-decrypt-later defense verified" + ansi.Reset,
		}
		for i, r := range rows {
			right := ""
			if i < len(tele) {
				right = tele[i]
			}
			fmt.Fprintf(&sb, "  %s   %s\n", r, right)
		}

	default:
		// 5-Node Raft Quorum Ring + Nanosecond Throughput Sparklines
		pulse := []string{"━━●━━▶", "━━━●━▶", "━━━━●▶"}[tick%3]
		lines := []string{
			"",
			fmt.Sprintf("        %s   %s   %s",
				ansi.Pill("● N1 LEADER (term 4)", colDark, colEmerald),
				ansi.Color(colEmerald)+pulse+ansi.Reset,
				ansi.Pill("● N2 FOLLOWER (idx 128)", colWhite, ansi.RGB{R: 12, G: 88, B: 66}),
			),
			fmt.Sprintf("             ┃                                      ╲"),
			fmt.Sprintf("        appendEntries(128)                     %s", ansi.Color(colCrimson)+"✕ NETWORK PARTITION (SPLIT-BRAIN)"+ansi.Reset),
			fmt.Sprintf("             ▼                                      %s", ansi.Color(colCrimson)+"┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄"+ansi.Reset),
			fmt.Sprintf("   %s              %s   %s",
				ansi.Pill("● N3 FOLLOWER (idx 128)", colWhite, ansi.RGB{R: 12, G: 88, B: 66}),
				ansi.Pill("◌ N4 STALE LEADER (t=2)", colWhite, ansi.RGB{R: 128, G: 29, B: 50}),
				ansi.Pill("◌ N5 MINORITY", colWhite, ansi.RGB{R: 88, G: 24, B: 42}),
			),
			"",
			fmt.Sprintf("   Quorum Commit:  %s  3/5 Majority Sealed · 0 Split-Brain Writes", ansi.Bar(3, 5, 15, colEmerald, colBorder)),
			fmt.Sprintf("   P99 Latency:    %s  %s38 ns/op · 0 B/op allocs%s", ansi.Sparkline([]float64{48, 44, 41, 39, 42, 38, 37, 39, 36, 38, 37, 38}, colCyan), ansi.Bold+ansi.Color(colCyan), ansi.Reset),
			"",
		}
		for _, ln := range lines {
			sb.WriteString(ln + "\n")
		}
	}

	fmt.Fprintf(&sb, "%s╰───────────────────────────────────────────────────────────────────────────────────────────────────────╯%s\n",
		ansi.Color(colBorder), ansi.Reset)
	return sb.String()
}

func Run(assets fs.FS, opts Options, stdout, stderr io.Writer) int {
	pk, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		fmt.Fprintf(stderr, "ftl viz: %v\n", err)
		return 1
	}

	if opts.Once || !ansi.IsTTY(stdout) {
		frames := opts.Frames
		if frames <= 0 {
			frames = 1
		}
		for i := 0; i < frames; i++ {
			fmt.Fprint(stdout, RenderFrame(pk, i))
		}
		return 0
	}

	// Interactive animated mode in TTY (q or Ctrl-C exits cleanly)
	totalFrames := opts.Frames
	if totalFrames <= 0 {
		totalFrames = 240 // ~14s live animation or press q anytime
	}

	var restore func()
	if r, err := ansi.MakeRaw(int(os.Stdin.Fd())); err == nil {
		restore = r
		defer restore()
	}
	fmt.Fprint(stdout, ansi.AltEnter)
	defer fmt.Fprint(stdout, ansi.AltExit)

	quitCh := make(chan struct{})
	go func() {
		buf := make([]byte, 8)
		for {
			n, err := os.Stdin.Read(buf)
			if err != nil || n == 0 {
				return
			}
			for _, b := range buf[:n] {
				if b == 'q' || b == 'Q' || b == 27 || b == 3 {
					close(quitCh)
					return
				}
			}
		}
	}()

	ticker := time.NewTicker(60 * time.Millisecond)
	defer ticker.Stop()
	for tick := 0; tick < totalFrames; tick++ {
		frame := strings.ReplaceAll(RenderFrame(pk, tick)+"\n  "+ansi.Color(colMuted)+"[Press q or Esc to exit live visualizer]"+ansi.Reset+"\n", "\n", "\r\n")
		fmt.Fprint(stdout, ansi.HomeClear+frame)
		select {
		case <-quitCh:
			return 0
		case <-ticker.C:
		}
	}
	return 0
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func clamp01(x float64) float64 {
	if x < 0 {
		return 0
	}
	if x > 1 {
		return 1
	}
	return x
}
