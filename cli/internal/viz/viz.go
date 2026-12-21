package viz

import (
	"fmt"
	"io"
	"io/fs"
	"math"
	"os"
	"os/signal"
	"strings"
	"syscall"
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
	colBadgeBG = ansi.RGB{R: 30, G: 41, B: 59}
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
	case "rule-lab-masterclass", "specialist-cascade-lab":
		return "CASCADE", colEmerald
	case "algo-arena", "algo-thinking":
		return "ALGO", colAmber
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
					grid[y][x] = ansi.RGB{R: 241, G: 245, B: 249}
				case h > 0.52:
					grid[y][x] = ansi.RGB{R: 16, G: 185, B: 129}
				case h > 0.34:
					grid[y][x] = ansi.RGB{R: 250, G: 204, B: 21}
				default:
					grid[y][x] = lerpRGB(ansi.RGB{R: 12, G: 42, B: 94}, colCyan, h*2.2)
				}
			}
		}
		out := ansi.HalfBlockGridSquare(grid)
		out = append(out, ansi.Color(colCyan)+"▸ Procedural 3D Heightfield · 11.4 ms / 16.6 ms (60 FPS)"+ansi.Reset)
		return out

	case "tcp-bbr-lab", "http2-quic-lab":
		flow := []string{"══●══▶●══▶", "═══●══▶●═▶", "═●══▶●═══▶"}[tick%3]
		return []string{
			fmt.Sprintf(" %s %s %s", ansi.Pill("BBR PACING", colDark, colEmerald), ansi.Color(colEmerald)+flow+ansi.Reset, ansi.Pill("BDP 167 pkts", colWhite, colBadgeBG)),
			fmt.Sprintf(" BBR   94.2 Mbps %s  RTT 21 ms", ansi.Bar(15, 16, 12, colEmerald, colBorder)),
			fmt.Sprintf(" CUBIC 18.5 Mbps %s  2%% Loss!", ansi.Bar(3, 16, 12, colCrimson, colBorder)),
			fmt.Sprintf(" Queue %s  %s", ansi.Bar(1, 12, 12, colCyan, colBorder), ansi.Color(colCyan)+"0 Bufferbloat"+ansi.Reset),
			fmt.Sprintf(" Goodput %s  %s", ansi.Sparkline([]float64{91, 93, 95, 94, 96, 94, 95, 94}, colEmerald), ansi.Color(colAmber)+"BtlBw×RTprop"+ansi.Reset),
			ansi.Color(colEmerald) + "▸ BBR Rides BDP Under 2% Random Loss (ftl play tcp-bbr-lab)" + ansi.Reset,
		}

	case "rule-lab-masterclass", "specialist-cascade-lab":
		hop := []string{"●━▶●━▶✓", "━●▶━●▶✓", "━━●━━●✓"}[tick%3]
		tail := "▸ Guard + 5th Col: 97.2% (ftl play decision-cascades)"
		if slug != "rule-lab-masterclass" {
			tail = "▸ Guard Sandwich + Top-K Failover · 0% Policy Breaches"
		}
		return []string{
			fmt.Sprintf(" %s %s %s", ansi.Pill("T0 GUARD 8/12 EU", colDark, colEmerald), ansi.Color(colEmerald)+hop+ansi.Reset, ansi.Pill("K=3 95.7% SLA", colWhite, colBadgeBG)),
			fmt.Sprintf(" #1 fra 214ms ✗ → #2 par 196ms ✗ → %s", ansi.Color(colEmerald)+"#3 ams 152ms ✓"+ansi.Reset),
			fmt.Sprintf(" 0.02ms GBDT +5th %s  97.2%% ($0)", ansi.Bar(15, 16, 10, colEmerald, colBorder)),
			fmt.Sprintf(" 1840ms LLM 4-col %s  50.0%% ($180!)", ansi.Bar(8, 16, 10, colCrimson, colBorder)),
			fmt.Sprintf(" Breach 0.0%% %s  %s", ansi.Sparkline([]float64{65, 88, 96, 96, 97, 97, 97, 97}, colEmerald), ansi.Color(colCyan)+"0.04 ms total"+ansi.Reset),
			ansi.Color(colEmerald) + tail + ansi.Reset,
		}

	case "algo-arena":
		grid := make([][]ansi.RGB, 10)
		probeX := tick % 14
		for y := 0; y < 10; y++ {
			grid[y] = make([]ansi.RGB, 14)
			for x := 0; x < 14; x++ {
				switch {
				case (y == 1 || y == 2) && x >= 2 && x <= 11:
					// High-toll molten lava shortcut
					lavaWave := 0.5 + 0.5*math.Sin(phase+float64(x)*0.8)
					grid[y][x] = lerpRGB(colCrimson, colAmber, lavaWave)
				case (y == 4 || y == 5) && x >= 2 && x <= 10:
					// Dead-end slate wall pocket
					grid[y][x] = ansi.RGB{R: 51, G: 65, B: 85}
				case y >= 7 || x <= 1 || x >= 12:
					// Free 0-cost stone detour settled by Dijkstra
					if x == probeX && y >= 7 {
						grid[y][x] = colWhite
					} else {
						grid[y][x] = lerpRGB(ansi.RGB{R: 12, G: 90, B: 68}, colEmerald, 0.65)
					}
				default:
					grid[y][x] = ansi.RGB{R: 18, G: 26, B: 44}
				}
			}
		}
		out := ansi.HalfBlockGridSquare(grid)
		out = append(out, ansi.Color(colAmber)+"▸ Greedy 20 toll vs Dijkstra 2✓ · ftl play arena"+ansi.Reset)
		return out

	case "algo-thinking":
		pulse := []string{"●━▶●━▶✓", "━●▶━●▶✓", "━━●━━●✓"}[tick%3]
		return []string{
			fmt.Sprintf(" %s %s %s", ansi.Pill("STATE GRAPH", colDark, colAmber), ansi.Color(colEmerald)+pulse+ansi.Reset, ansi.Pill("V×2^K + DAG", colWhite, colBadgeBG)),
			fmt.Sprintf(" Ring O(N)  %s  50k keys · 0 false+", ansi.Bar(12, 12, 10, colEmerald, colBorder)),
			fmt.Sprintf(" DP (i,rem) %s  19 states vs 2^N", ansi.Bar(3, 12, 10, colCyan, colBorder)),
			fmt.Sprintf(" Key-BFS    %s", ansi.Color(colEmerald)+"(0,0)→(1,1)→(0,1)→(2,1)→(3,1) ✓ 4h"+ansi.Reset),
			fmt.Sprintf(" Shrinker   40 ops ━━▶ %s", ansi.Color(colAmber)+"[10, 2] 1-minimal ✓"+ansi.Reset),
			ansi.Color(colEmerald) + "▸ 6-Ch Book + Field Card (ftl play algo-thinking)" + ansi.Reset,
		}

	default:
		hb := []string{"●━━━▶●", "●━▶━━●", "●━━▶━●"}[tick%3]
		return []string{
			fmt.Sprintf(" %s  %s  %s", ansi.Pill("N1 LEADER t=4", colDark, colEmerald), ansi.Color(colEmerald)+hb+ansi.Reset, ansi.Pill("N2 FOLLOWER ✓", colWhite, ansi.RGB{R: 15, G: 95, B: 72})),
			fmt.Sprintf("      ┃  quorum 3/5       %s", ansi.Color(colCrimson)+"✕ SPLIT-BRAIN PARTITION"+ansi.Reset),
			fmt.Sprintf("      ▼                   %s", ansi.Color(colCrimson)+"┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄"+ansi.Reset),
			fmt.Sprintf(" %s   %s %s", ansi.Pill("N3 FOLLOWER ✓", colWhite, ansi.RGB{R: 15, G: 95, B: 72}), ansi.Pill("N4 STALE t=2", colWhite, ansi.RGB{R: 120, G: 28, B: 48}), ansi.Pill("N5 ISOLATED", colWhite, ansi.RGB{R: 90, G: 24, B: 40})),
			fmt.Sprintf(" Throughput %s  %s", ansi.Sparkline([]float64{2, 4, 6, 8, 9, 7, 8, 10, 9, 11, 10, 12}, colEmerald), ansi.Color(colCyan)+"42 ns/op · 0 allocs"+ansi.Reset),
			ansi.Color(colEmerald) + "▸ Majority Quorum Sealed · Stale Leader Write Rejected" + ansi.Reset,
		}
	}
}

func RenderFrame(pk *catalog.Pack, tick int) string {
	return RenderFrameForCols(pk, tick, ansi.EffectiveCols(nil))
}

func RenderFrameForCols(pk *catalog.Pack, tick, cols int) string {
	compact := cols < 96
	boxW := minInt(cols-2, 108)
	if compact {
		boxW = clampInt(cols-2, 58, 92)
	}
	innerW := boxW - 4

	cat, catCol := CategoryForSlug(pk.Slug)
	titleBudget := innerW - ansi.VisibleWidth(cat) - 47
	if titleBudget < 14 {
		titleBudget = 14
	}
	topLeft := fmt.Sprintf("%s %s %s%s%s",
		ansi.Pill("◆ FTL LIVE VISUALIZER", colWhite, colBadgeBG),
		ansi.Pill(cat, colDark, catCol),
		ansi.Bold+ansi.Color(colWhite),
		ansi.TruncatePlain(pk.Title, titleBudget),
		ansi.Reset,
	)
	topRight := ansi.Color(colMuted) + " 24-bit Truecolor " + ansi.Reset
	if compact {
		topRight = ""
	}

	var body []string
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
					grid[y][x] = ansi.RGB{R: 187, G: 247, B: 208}
				} else if fx+fy < 1.0 {
					grid[y][x] = lerpRGB(ansi.RGB{R: 6, G: 78, B: 59}, colEmerald, lit)
				} else {
					grid[y][x] = lerpRGB(ansi.RGB{R: 14, G: 52, B: 100}, colCyan, lit)
				}
			}
		}
		rows := ansi.HalfBlockGridSquare(grid)
		tele := []string{
			ansi.Bold + ansi.Color(colWhite) + "SIMT TILE RASTERIZER · 16×16 FRAMEBUFFER" + ansi.Reset,
			ansi.Color(colEmerald) + "✓ Top-Left Tie Rule:   ACTIVE (0 Seam Overdraw)" + ansi.Reset,
			fmt.Sprintf("  Warp Active Lanes:   %s  32/32", ansi.Bar(32, 32, 16, colEmerald, colBorder)),
			fmt.Sprintf("  8×8 Tile Culling:    %s12 whole · 4 edge · 0 rejected%s", ansi.Color(colCyan), ansi.Reset),
			fmt.Sprintf("  Shader Frame Time:   %s  %s13.8 ms (72 FPS)%s", ansi.Sparkline([]float64{16, 15, 14, 14.5, 13.9, 14.1, 13.6, 13.8}, colEmerald), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  Barycentric Weights: %sw0 + w1 + w2 = 1.000000%s", ansi.Color(colAmber), ansi.Reset),
			fmt.Sprintf("  Shared Diagonal:     %sE(a,b,p) == 0 owned once%s", ansi.Color(colViolet), ansi.Reset),
			ansi.Color(colMuted) + "  Next: ftl watch tiny-gpu (live <30ms on-save diff)" + ansi.Reset,
		}
		body = combineCanvasAndTelemetry(rows, tele, compact)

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
		body = combineCanvasAndTelemetry(rows, tele, compact)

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
				if ring < 0.85 {
					bit1 := math.Cos(ang-phase*0.4) > 0
					if bit1 {
						grid[y][x] = colEmerald
					} else {
						grid[y][x] = colViolet
					}
				} else if math.Abs(dist-2.1) < 0.55 {
					grid[y][x] = ansi.RGB{R: 56, G: 189, B: 248}
				} else if (x%3 == 0) && (y%3 == 0) {
					grid[y][x] = ansi.RGB{R: 71, G: 85, B: 105}
				} else {
					grid[y][x] = ansi.RGB{R: 15, G: 20, B: 34}
				}
			}
		}
		rows := ansi.HalfBlockGridSquare(grid)
		tele := []string{
			ansi.Bold + ansi.Color(colWhite) + "ML-KEM-768 (KYBER) LATTICE RING  Z_q[X]/(X^256+1)" + ansi.Reset,
			ansi.Color(colEmerald) + "  ● Emerald Arc:  Decodes Bit 1  (around ⌊q/2⌋ = 1665)" + ansi.Reset,
			ansi.Color(colViolet) + "  ● Violet Arc:   Decodes Bit 0  (around 0 ≡ 3329)" + ansi.Reset,
			fmt.Sprintf("  Modulus q=3329: %s  ±416 LWE noise margin", ansi.Bar(13, 16, 14, colEmerald, colBorder)),
			fmt.Sprintf("  CCA2 Timing Δ:  %s  %s0.00 ns Side-Channel%s", ansi.Sparkline([]float64{1, 1, 1, 1, 1, 1, 1, 1}, colEmerald), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			ansi.Color(colCyan) + "  Implicit Reject: H(z || c) Fujisaki-Okamoto SHA3-256" + ansi.Reset,
			ansi.Color(colAmber) + "  Hybrid TLS 1.3:  X25519MLKEM768 KeyShare Sealed" + ansi.Reset,
			ansi.Color(colMuted) + "  Harvest-now-decrypt-later adversary defeated" + ansi.Reset,
		}
		body = combineCanvasAndTelemetry(rows, tele, compact)

	case "tcp-bbr-lab", "http2-quic-lab":
		pipe := []string{"●━━▶●━━▶●━━▶", "━●━━▶●━━▶●━▶", "━━●━━▶●━━▶●▶"}[tick%3]
		body = []string{
			ansi.Bold + ansi.Color(colWhite) + "CONGESTION CONTROL · BBR (BtlBw × RTprop) vs CUBIC UNDER 2% RANDOM LOSS" + ansi.Reset,
			fmt.Sprintf("  %s  %s  %s",
				ansi.Pill("SENDER PACER", colDark, colEmerald),
				ansi.Color(colEmerald)+pipe+ansi.Reset,
				ansi.Pill("BOTTLENECK 100 Mbps · RTprop 20 ms · BDP 167 pkts", colWhite, colBadgeBG),
			),
			"",
			fmt.Sprintf("  BBR Goodput:     %s  %s94.2 Mbps%s (rides 1.0× BDP · ignores random drop)",
				ansi.Bar(15, 16, 18, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  CUBIC Goodput:   %s  %s18.5 Mbps%s (cwnd ×0.7 panic on 2%% wireless loss)",
				ansi.Bar(3, 16, 18, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), ansi.Reset),
			fmt.Sprintf("  Router Queue:    %s  %s21.4 ms Standing RTT%s (0 ms bufferbloat vs 164 ms CUBIC)",
				ansi.Bar(1, 16, 18, colCyan, colBorder), ansi.Color(colCyan), ansi.Reset),
			fmt.Sprintf("  Delivery Rate:   %s  %sInteractive: ftl play tcp-bbr-lab%s",
				ansi.Sparkline([]float64{88, 92, 95, 94, 96, 93, 94, 95, 94, 94}, colEmerald), ansi.Color(colAmber), ansi.Reset),
		}
		if compact {
			body = []string{
				ansi.Bold + ansi.Color(colWhite) + "BBR vs CUBIC · 100 Mbps · 20ms · 2% LOSS" + ansi.Reset,
				fmt.Sprintf("  %s %s", ansi.Pill("BBR PACING", colDark, colEmerald), ansi.Color(colEmerald)+pipe+ansi.Reset),
				fmt.Sprintf("  BBR:   %s  %s94.2 Mbps%s", ansi.Bar(13, 14, 14, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
				fmt.Sprintf("  CUBIC: %s  %s18.5 Mbps%s", ansi.Bar(3, 14, 14, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), ansi.Reset),
				fmt.Sprintf("  RTT:   %s  21.4 ms (0 bloat)", ansi.Bar(2, 14, 14, colCyan, colBorder)),
				ansi.Color(colAmber) + "  Try live: ftl play tcp-bbr-lab" + ansi.Reset,
			}
		}

	case "rule-lab-masterclass", "specialist-cascade-lab":
		flow := []string{"●━━▶●━━▶✓", "━●━━▶●━▶✓", "━━●━━▶●▶✓"}[tick%3]
		ctaWide := "  Interactive 60fps lab: ftl play decision-cascades"
		ctaCompact := "  Try live: ftl play decision-cascades"
		if pk.Slug != "rule-lab-masterclass" {
			ctaWide = "  Deterministic pre/post guards · 0.0% policy breaches"
			ctaCompact = "  Guard Sandwich · 0.0% policy breaches"
		}
		body = []string{
			ansi.Bold + ansi.Color(colWhite) + "DECISION CASCADE · DETERMINISTIC PRE-GUARD + 0.02 ms GBDT + K=3 POST-VERIFIER" + ansi.Reset,
			fmt.Sprintf("  %s  %s  %s",
				ansi.Pill("T0 GUARD · 8/12 EU PoPs (0.0% breach)", colDark, colEmerald),
				ansi.Color(colEmerald)+flow+ansi.Reset,
				ansi.Pill("POST-VERIFIER K=3 · ≤ 180 ms SLA", colWhite, colBadgeBG),
			),
			"",
			fmt.Sprintf("  Ranked #1  fra-eu-1 (0.93)  214 ms > 180 ms  %s", ansi.Color(colCrimson)+"✗ SLA REJECT → failover #2"+ansi.Reset),
			fmt.Sprintf("  Ranked #2  par-eu-1 (0.89)  196 ms > 180 ms  %s", ansi.Color(colCrimson)+"✗ SLA REJECT → failover #3"+ansi.Reset),
			fmt.Sprintf("  Ranked #3  ams-eu-1 (0.87)  152 ms ≤ 180 ms  %s", ansi.Bold+ansi.Color(colEmerald)+"✓ COMMITTED in 0.04 ms (95.7% SLA)"+ansi.Reset),
			"",
			fmt.Sprintf("  0.02 ms GBDT (+origin_cache_pop)  %s  %s97.2%% ($0 / 10k)%s",
				ansi.Bar(16, 16, 16, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  1,840 ms LLM (4 aliased columns)  %s  %s50.0%% ($180 / 10k COIN-FLIP)%s",
				ansi.Bar(8, 16, 16, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), ansi.Reset),
			ansi.Color(colAmber) + ctaWide + ansi.Reset,
		}
		if compact {
			body = []string{
				ansi.Bold + ansi.Color(colWhite) + "DECISION CASCADE · 8/12 EU · K=3 · 0.04 ms" + ansi.Reset,
				fmt.Sprintf("  #1 fra 214ms %s → #2 par 196ms %s", ansi.Color(colCrimson)+"✗"+ansi.Reset, ansi.Color(colCrimson)+"✗"+ansi.Reset),
				fmt.Sprintf("  #3 ams-eu-1 152ms %s (95.7%% SLA)", ansi.Bold+ansi.Color(colEmerald)+"✓ COMMIT"+ansi.Reset),
				fmt.Sprintf("  GBDT+5th %s %s97.2%% $0%s", ansi.Bar(14, 14, 12, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
				fmt.Sprintf("  LLM 4col %s %s50.0%% $180!%s", ansi.Bar(7, 14, 12, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), ansi.Reset),
				ansi.Color(colAmber) + ctaCompact + ansi.Reset,
			}
		}

	case "algo-arena":
		grid := make([][]ansi.RGB, 16)
		stepHead := tick % 16
		for y := 0; y < 16; y++ {
			grid[y] = make([]ansi.RGB, 16)
			for x := 0; x < 16; x++ {
				switch {
				case x <= 1 && y <= 1:
					grid[y][x] = colCyan // Start (0,0)
				case x >= 14 && y >= 14:
					grid[y][x] = colEmerald // Goal (R-1,C-1)
				case (y == 2 || y == 3) && x >= 3 && x <= 13:
					// 9-toll molten lava corridor tempting hop-count BFS
					glow := 0.5 + 0.5*math.Sin(phase+float64(x)*0.7)
					grid[y][x] = lerpRGB(colCrimson, colAmber, glow)
				case (y >= 5 && y <= 10) && (x >= 3 && x <= 11):
					// Wall pocket trapping Greedy Manhattan
					if y == 6 && x >= 4 && x <= 9 {
						grid[y][x] = ansi.RGB{R: 120, G: 53, B: 15}
					} else {
						grid[y][x] = ansi.RGB{R: 51, G: 65, B: 85}
					}
				case y >= 12 || x <= 2 || x >= 13:
					// 0-cost cool stone road settled by Min-Heap Dijkstra
					if (x+y)%16 == stepHead {
						grid[y][x] = colWhite
					} else {
						grid[y][x] = lerpRGB(ansi.RGB{R: 10, G: 88, B: 66}, colEmerald, 0.72)
					}
				default:
					grid[y][x] = ansi.RGB{R: 15, G: 23, B: 42}
				}
			}
		}
		rows := ansi.HalfBlockGridSquare(grid)
		tele := []string{
			ansi.Bold + ansi.Color(colWhite) + "CRYSTAL ARENA & LAVA-TOLL BOT RACE (RUNG 3 · AGES 10–14)" + ansi.Reset,
			ansi.Color(colEmerald) + "✓ World 1 Crystal Pad:  Excursion Set blocks A↔B farm (2 vs 5)" + ansi.Reset,
			ansi.Color(colEmerald) + "✓ World 2 Pizza Queue:  FIFO + stock>=0 (0 underflow, 0 jump)" + ansi.Reset,
			fmt.Sprintf("  Bot 1 Greedy (|dr|+|dc|): %s", ansi.Color(colCrimson)+"✗ Trapped in wall pocket / 20 lava"+ansi.Reset),
			fmt.Sprintf("  Bot 2 Unweighted BFS:     %s5 hops · 18 lava toll (ignores cost!)%s", ansi.Color(colAmber), ansi.Reset),
			fmt.Sprintf("  Bot 3 Min-Heap Dijkstra:  %s7 hops · 2 stone toll (9.0× cheaper ✓)%s", ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			fmt.Sprintf("  Cross-Rung Bridge:        %sRIVER1-WWIB-UdoLScV → JS & Python%s", ansi.Color(colCyan), ansi.Reset),
			ansi.Color(colMuted) + "  Browser Lab: ftl play arena  ·  CLI Lab: ftl jam algo-arena" + ansi.Reset,
		}
		body = combineCanvasAndTelemetry(rows, tele, compact)

	case "algo-thinking":
		flow := []string{"●━━▶●━━▶✓", "━●━━▶●━▶✓", "━━●━━▶●▶✓"}[tick%3]
		body = []string{
			ansi.Bold + ansi.Color(colWhite) + "ALGORITHMIC THINKING LAB · SIGNATURES, MEMOIZED DAGs, (V × 2^K) & 1-MINIMAL SHRINKING" + ansi.Reset,
			fmt.Sprintf("  %s  %s  %s",
				ansi.Pill("CH 1–2 · DIHEDRAL O(N) + 2N WINDOW", colDark, colAmber),
				ansi.Color(colEmerald)+flow+ansi.Reset,
				ansi.Pill("CH 3–6 · MARKOV DAG + (ROOM, MASK) + SHRINKER", colWhite, colBadgeBG),
			),
			"",
			fmt.Sprintf("  Naive Recursion Tree O(2^40)    %s  %s1.09×10^12 calls (TIMEOUT)%s",
				ansi.Bar(16, 16, 16, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), ansi.Reset),
			fmt.Sprintf("  Memoized Markov DAG (idx, rem)  %s  %s<= 2,501 (idx, rem) states (0.4 ms ✓)%s",
				ansi.Bar(2, 16, 16, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
			"",
			fmt.Sprintf("  visited[room] Lie:      (0) → (1,+key) ─%s─▶ (0) %s",
				ansi.Color(colCrimson)+"✗"+ansi.Reset, ansi.Color(colCrimson)+"STRANDED behind locked door 0→2"+ansi.Reset),
			fmt.Sprintf("  Product BFS (v, mask):  %s",
				ansi.Bold+ansi.Color(colEmerald)+"(0,0) → (1,1) → (0,1) → (2,1) → (3,1) ✓ settled in 4 hops"+ansi.Reset),
			fmt.Sprintf("  Min-Heap Stale Guard:   %s",
				ansi.Color(colCyan)+"pop (3, 5 ms) ✓ · skip stale (3, 18 ms) via if (d > dist[u]) continue"+ansi.Reset),
			fmt.Sprintf("  1-Minimal Shrinker:     %s  %s",
				ansi.Color(colAmber)+"RIVER1-WWIB-UdoLScV ━━▶ RIVER1-IB-UdoLScV"+ansi.Reset,
				ansi.Color(colMuted)+"(ftl play algo-thinking)"+ansi.Reset),
		}
		if compact {
			body = []string{
				ansi.Bold + ansi.Color(colWhite) + "ALGO THINKING LAB · DAG + (V×2^K) + SHRINKER" + ansi.Reset,
				fmt.Sprintf("  Tree O(2^40) %s %sTIMEOUT%s", ansi.Bar(12, 12, 12, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), ansi.Reset),
				fmt.Sprintf("  DAG (i,rem)  %s %s<=2,501 states ✓%s", ansi.Bar(2, 12, 12, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), ansi.Reset),
				fmt.Sprintf("  visited[v]:  (0)→(1,+k) %s stranded", ansi.Color(colCrimson)+"✗"+ansi.Reset),
				fmt.Sprintf("  (v, mask):   %s", ansi.Bold+ansi.Color(colEmerald)+"(0,0)→(1,1)→(0,1)→(2,1)→(3,1) ✓ 4h"+ansi.Reset),
				fmt.Sprintf("  Shrinker:    %s", ansi.Color(colAmber)+"WWIB ━━▶ IB (1-minimal ✓)"+ansi.Reset),
				ansi.Color(colMuted) + "  Book: ftl play algo-thinking" + ansi.Reset,
			}
		}

	default:
		body = renderRaftQuorumBody(tick, compact)
	}

	var sb strings.Builder
	sb.WriteString(ansi.BoxTop(boxW, topLeft, topRight, colBorder) + "\n")
	sb.WriteString(ansi.BoxRow(boxW, "", colBorder) + "\n")
	for _, ln := range body {
		sb.WriteString(ansi.BoxRow(boxW, ln, colBorder) + "\n")
	}
	sb.WriteString(ansi.BoxRow(boxW, "", colBorder) + "\n")
	botLeft := ansi.Color(colMuted) + fmt.Sprintf(" ftl jam %s · ftl watch %s · q Quit ", pk.Slug, pk.Slug) + ansi.Reset
	sb.WriteString(ansi.BoxBottom(boxW, botLeft, "", colBorder) + "\n")
	return sb.String()
}

func combineCanvasAndTelemetry(canvasRows, teleRows []string, compact bool) []string {
	if compact {
		out := make([]string, 0, len(canvasRows)+len(teleRows)+1)
		for _, r := range canvasRows {
			out = append(out, "  "+r)
		}
		out = append(out, "")
		out = append(out, teleRows...)
		return out
	}
	n := len(canvasRows)
	if len(teleRows) > n {
		n = len(teleRows)
	}
	out := make([]string, 0, n)
	for i := 0; i < n; i++ {
		left := strings.Repeat(" ", 32)
		if i < len(canvasRows) {
			left = canvasRows[i]
		}
		right := ""
		if i < len(teleRows) {
			right = teleRows[i]
		}
		out = append(out, fmt.Sprintf(" %s    %s", left, right))
	}
	return out
}

func renderRaftQuorumBody(tick int, compact bool) []string {
	pulse := []string{"━━●━━▶", "━━━●━▶", "━━━━●▶"}[tick%3]
	if compact {
		return []string{
			ansi.Bold + ansi.Color(colEmerald) + "MAJORITY PARTITION (3/5 QUORUM · TERM 4)" + ansi.Reset,
			fmt.Sprintf("  %s %s %s",
				ansi.Pill("● N1 LEADER t=4", colDark, colEmerald),
				ansi.Color(colEmerald)+pulse+ansi.Reset,
				ansi.Pill("● N2 FOLLOWER ✓", colWhite, ansi.RGB{R: 12, G: 88, B: 66}),
			),
			fmt.Sprintf("       ┗━ AppendEntries(128) ━▶ %s",
				ansi.Pill("● N3 FOLLOWER ✓", colWhite, ansi.RGB{R: 12, G: 88, B: 66}),
			),
			ansi.Color(colCrimson) + "┄┄┄┄┄┄ ✕ NETWORK PARTITION · RPC DROPPED ┄┄┄┄┄┄" + ansi.Reset,
			ansi.Bold + ansi.Color(colCrimson) + "ISOLATED MINORITY (2/5 · WRITES REJECTED)" + ansi.Reset,
			fmt.Sprintf("  %s   %s",
				ansi.Pill("◌ N4 STALE LEADER t=2", colWhite, ansi.RGB{R: 128, G: 29, B: 50}),
				ansi.Pill("◌ N5 MINORITY t=2", colWhite, ansi.RGB{R: 88, G: 24, B: 42}),
			),
			"",
			fmt.Sprintf("  Quorum Commit: %s  3/5 Majority Sealed", ansi.Bar(3, 5, 12, colEmerald, colBorder)),
			fmt.Sprintf("  P99 Commit:    %s  %s38 ns/op · 0 allocs%s", ansi.Sparkline([]float64{48, 44, 41, 39, 42, 38, 37, 39, 36, 38}, colCyan), ansi.Bold+ansi.Color(colCyan), ansi.Reset),
		}
	}

	return []string{
		fmt.Sprintf("  %s  %s   %s",
			ansi.FitCell(ansi.Bold+ansi.Color(colEmerald)+"MAJORITY QUORUM ZONE (3/5 NODES · WRITES SEALED)"+ansi.Reset, 55),
			ansi.Color(colCrimson)+"✕"+ansi.Reset,
			ansi.Bold+ansi.Color(colCrimson)+"ISOLATED PARTITION (2/5 · REJECTED)"+ansi.Reset,
		),
		fmt.Sprintf("  %s   %s   %s    %s   %s",
			ansi.Pill("● N1 LEADER (term 4)", colDark, colEmerald),
			ansi.Color(colEmerald)+pulse+ansi.Reset,
			ansi.Pill("● N2 FOLLOWER (128)", colWhite, ansi.RGB{R: 12, G: 88, B: 66}),
			ansi.Color(colCrimson)+"┆"+ansi.Reset,
			ansi.Pill("◌ N4 STALE LEADER (term 2)", colWhite, ansi.RGB{R: 128, G: 29, B: 50}),
		),
		fmt.Sprintf("         ┃                                             %s     ┃  client PUT k=99",
			ansi.Color(colCrimson)+"✕"+ansi.Reset,
		),
		fmt.Sprintf("         ┗━━ AppendEntries(idx=128, term=4) ━━┓        %s     ▼  %s",
			ansi.Color(colCrimson)+"┆"+ansi.Reset,
			ansi.Color(colCrimson)+"✗ ERR_QUORUM_LOST (1/5 ack)"+ansi.Reset,
		),
		fmt.Sprintf("                                              ▼        %s",
			ansi.Color(colCrimson)+"┆"+ansi.Reset,
		),
		fmt.Sprintf("                          %s    %s   %s",
			ansi.Pill("● N3 FOLLOWER (128)", colWhite, ansi.RGB{R: 12, G: 88, B: 66}),
			ansi.Color(colCrimson)+"┆"+ansi.Reset,
			ansi.Pill("◌ N5 ISOLATED FOLLOWER (t=2)", colWhite, ansi.RGB{R: 88, G: 24, B: 42}),
		),
		"",
		fmt.Sprintf("  Quorum Commit Index:  %s  3/5 Majority Sealed · 0 Split-Brain Divergences", ansi.Bar(3, 5, 16, colEmerald, colBorder)),
		fmt.Sprintf("  Log Replication P99:  %s  %s38 ns/op · 0 B/op allocs · Election Safety: PASS%s",
			ansi.Sparkline([]float64{48, 44, 41, 39, 42, 38, 37, 39, 36, 38, 37, 38}, colCyan),
			ansi.Bold+ansi.Color(colCyan), ansi.Reset),
	}
}

func Run(assets fs.FS, opts Options, stdout, stderr io.Writer) int {
	pk, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		fmt.Fprintf(stderr, "ftl viz: %v\n", err)
		return 1
	}

	cols := ansi.EffectiveCols(stdout)
	if opts.Once || !ansi.IsTTY(stdout) {
		frames := opts.Frames
		if frames <= 0 {
			frames = 1
		}
		for i := 0; i < frames; i++ {
			fmt.Fprint(stdout, RenderFrameForCols(pk, i, cols))
		}
		return 0
	}

	totalFrames := opts.Frames
	if totalFrames <= 0 {
		totalFrames = 240
	}

	var restore func()
	if r, err := ansi.MakeRaw(int(os.Stdin.Fd())); err == nil {
		restore = r
		defer restore()
	}
	fmt.Fprint(stdout, ansi.AltEnter)
	defer fmt.Fprint(stdout, ansi.AltExit)

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)
	defer signal.Stop(sigCh)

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
		cols = ansi.EffectiveCols(stdout)
		frame := strings.ReplaceAll(RenderFrameForCols(pk, tick, cols)+"  "+ansi.Color(colMuted)+"[Press q or Esc to exit live visualizer]"+ansi.Reset+"\n", "\n", "\r\n")
		fmt.Fprint(stdout, ansi.HomeClear+frame)
		select {
		case <-sigCh:
			return 0
		case <-quitCh:
			return 0
		case <-ticker.C:
		}
	}
	return 0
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

func clamp01(x float64) float64 {
	if x < 0 {
		return 0
	}
	if x > 1 {
		return 1
	}
	return x
}
