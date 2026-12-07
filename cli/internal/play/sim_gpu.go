package play

import (
	"fmt"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

type tilePoint struct{ x, y int }

type gpuSim struct {
	vertex    tilePoint
	topLeft   bool
	divergent bool
	phase     int
}

func defaultGPU() gpuSim {
	return gpuSim{vertex: tilePoint{12, 12}, topLeft: true}
}

func newGPU() simulation {
	s := defaultGPU()
	return &s
}

func (s *gpuSim) Apply(key KeyEvent) {
	switch key {
	case 'w', KeyUp:
		s.vertex.y = max(3, s.vertex.y-1)
	case 's', KeyDown:
		s.vertex.y = min(14, s.vertex.y+1)
	case 'a', KeyLeft:
		s.vertex.x = max(3, s.vertex.x-1)
	case 'd', KeyRight:
		s.vertex.x = min(14, s.vertex.x+1)
	case 't':
		s.topLeft = !s.topLeft
	case 'b':
		s.divergent = !s.divergent
	case 'r':
		*s = defaultGPU()
	}
}

func (s *gpuSim) Tick60fps() { s.phase = (s.phase + 1) % 60 }

func tileEdge(a, b, p tilePoint) int {
	return (b.x-a.x)*(p.y-a.y) - (b.y-a.y)*(p.x-a.x)
}

// Both triangles include their outer edges. On their shared edge the top-left
// convention includes V→A (upward in screen coordinates) and excludes A→V.
func (s *gpuSim) rasterize() (grid [][]ansi.RGB, overdraw int) {
	a, b, c, v := tilePoint{1, 1}, tilePoint{14, 1}, tilePoint{1, 14}, s.vertex
	grid = make([][]ansi.RGB, 16)
	for y := range grid {
		grid[y] = make([]ansi.RGB, 16)
		for x := range grid[y] {
			p := tilePoint{x, y}
			seam := tileEdge(a, v, p)
			tri0 := tileEdge(a, b, p) >= 0 && tileEdge(b, v, p) >= 0 && seam <= 0
			tri1 := seam >= 0 && tileEdge(v, c, p) >= 0 && tileEdge(c, a, p) >= 0
			if seam == 0 && s.topLeft {
				tri1 = false
			}
			color := dark
			switch {
			case tri0 && tri1:
				overdraw++
				color = crimson
			case tri0:
				color = emerald
			case tri1:
				color = cyan
			}
			grid[y][x] = color
		}
	}
	marker := white
	if s.phase >= 30 {
		marker = amber
		if grid[v.y][v.x] == crimson {
			marker = crimson
		}
	}
	grid[v.y][v.x] = marker
	return grid, overdraw
}

// Sample near the center of triangle 0 and check its three area weights.
func (s *gpuSim) barycentricSum() float64 {
	a, b, v := tilePoint{1, 1}, tilePoint{14, 1}, s.vertex
	p := tilePoint{(a.x + b.x + v.x) / 3, (a.y + b.y + v.y) / 3}
	area := float64(tileEdge(a, b, v))
	w0 := float64(tileEdge(b, v, p)) / area
	w1 := float64(tileEdge(v, a, p)) / area
	w2 := float64(tileEdge(a, b, p)) / area
	return w0 + w1 + w2
}

func (s *gpuSim) warp() (lanes, cycles int) {
	if s.divergent {
		return 16, 32
	}
	return 32, 16
}

func gpuPixel(color ansi.RGB) byte {
	switch color {
	case emerald:
		return '0'
	case cyan:
		return '1'
	case crimson:
		return '!'
	case white, amber:
		return '@'
	default:
		return '.'
	}
}

func (s *gpuSim) Rows(width int, plain bool) []string {
	grid, overdraw := s.rasterize()
	legend := ansi.Color(emerald) + "■ Tri 0   " + ansi.Color(cyan) + "■ Tri 1   " + ansi.Color(white) + "◆ Vertex V" + ansi.Reset
	if plain {
		legend = "0/1 triangles   ! double-shaded   @ vertex"
		grid[s.vertex.y][s.vertex.x] = white
	}
	tieRule := "ON"
	if !s.topLeft {
		tieRule = "OFF"
	}
	seam := ansi.Color(emerald) + "Seam Overdraw: 0 px"
	if overdraw > 0 {
		seam = ansi.Color(crimson) + fmt.Sprintf("Seam Overdraw: %d px DOUBLE-SHADED!", overdraw)
	}
	lanes, cycles := s.warp()
	rows := []string{
		fmt.Sprintf("V=(%d, %d)   Top-Left Tie Rule [%s]", s.vertex.x, s.vertex.y, tieRule),
		legend,
		seam + ansi.Reset,
		fmt.Sprintf("Barycentric sum   w0+w1+w2=%.3f", s.barycentricSum()),
		"",
		fmt.Sprintf("Warp   %d cycles   ·   %d%% utilization", cycles, lanes*100/32),
	}
	if s.divergent {
		rows = append(rows,
			"Pass A   "+ansi.Color(emerald)+strings.Repeat("█·", 16)+ansi.Reset+"   16/32",
			"Pass B   "+ansi.Color(cyan)+strings.Repeat("·█", 16)+ansi.Reset+"   16/32",
			"Even and odd lanes run in separate passes.",
		)
	} else {
		rows = append(rows,
			"Pass A   "+ansi.Color(emerald)+strings.Repeat("█", 32)+ansi.Reset+"   32/32",
			"All lanes run the same shader in one pass.",
		)
	}
	return canvasRows(gridRows(grid, plain, gpuPixel), rows, width)
}

func (s *gpuSim) Telemetry() map[string]any {
	_, overdraw := s.rasterize()
	lanes, cycles := s.warp()
	return map[string]any{
		"vx": s.vertex.x, "vy": s.vertex.y, "top_left": s.topLeft,
		"seam_overdraw_px": overdraw, "divergent": s.divergent,
		"active_lanes": lanes, "warp_cycles": cycles, "utilization_pct": lanes * 100 / 32,
		"barycentric_sum": s.barycentricSum(),
	}
}
