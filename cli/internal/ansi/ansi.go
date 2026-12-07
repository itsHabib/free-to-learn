package ansi

import (
	"fmt"
	"io"
	"os"
	"regexp"
	"strconv"
	"strings"
)

const (
	Reset     = "\x1b[0m"
	Bold      = "\x1b[1m"
	Dim       = "\x1b[2m"
	AltEnter  = "\x1b[?1049h\x1b[?25l\x1b[2J\x1b[H"
	AltExit   = "\x1b[?25h\x1b[?1049l"
	HomeClear = "\x1b[H\x1b[J"
)

type RGB struct {
	R, G, B uint8
}

func FG(r, g, b uint8) string {
	return fmt.Sprintf("\x1b[38;2;%d;%d;%dm", r, g, b)
}

func BG(r, g, b uint8) string {
	return fmt.Sprintf("\x1b[48;2;%d;%d;%dm", r, g, b)
}

func Color(c RGB) string {
	return FG(c.R, c.G, c.B)
}

func BgColor(c RGB) string {
	return BG(c.R, c.G, c.B)
}

func Pill(text string, fg, bg RGB) string {
	return fmt.Sprintf("%s%s%s %s %s", Bold, FG(fg.R, fg.G, fg.B), BG(bg.R, bg.G, bg.B), text, Reset)
}

// HalfBlockRow renders two rows of RGB pixels (topRow, botRow of length W)
// into a single terminal line using Unicode upper half-blocks (▀).
func HalfBlockRow(topRow, botRow []RGB) string {
	var sb strings.Builder
	w := len(topRow)
	if len(botRow) < w {
		w = len(botRow)
	}
	for x := 0; x < w; x++ {
		t := topRow[x]
		b := botRow[x]
		fmt.Fprintf(&sb, "\x1b[38;2;%d;%d;%dm\x1b[48;2;%d;%d;%dm▀", t.R, t.G, t.B, b.R, b.G, b.B)
	}
	sb.WriteString(Reset)
	return sb.String()
}

// HalfBlockGridSquare renders an HxW RGB grid into H/2 lines of 2-chars-per-pixel ("▀▀")
// for square 1:1 aspect ratio in monospace terminals.
func HalfBlockGridSquare(grid [][]RGB) []string {
	h := len(grid)
	lines := make([]string, 0, (h+1)/2)
	for y := 0; y < h; y += 2 {
		top := grid[y]
		bot := top
		if y+1 < h {
			bot = grid[y+1]
		}
		var sb strings.Builder
		for x := 0; x < len(top); x++ {
			t := top[x]
			b := bot[x]
			fmt.Fprintf(&sb, "\x1b[38;2;%d;%d;%dm\x1b[48;2;%d;%d;%dm▀▀", t.R, t.G, t.B, b.R, b.G, b.B)
		}
		sb.WriteString(Reset)
		lines = append(lines, sb.String())
	}
	return lines
}

var sgrRe = regexp.MustCompile(`\x1b\[[0-9;?]*[a-zA-Z]`)

// RuneWidth returns the monospace terminal cell width (0, 1, or 2) of a Unicode rune.
func RuneWidth(r rune) int {
	switch {
	case r == 0 || (r >= 0x0300 && r <= 0x036F) || (r >= 0x200B && r <= 0x200F) || (r >= 0xFE00 && r <= 0xFE0F):
		return 0
	case r == 0x26A1 || (r >= 0x1F300 && r <= 0x1FAFF):
		return 2
	case (r >= 0x1100 && r <= 0x115F) ||
		(r >= 0x2E80 && r <= 0x303E) ||
		(r >= 0x3040 && r <= 0xA4CF) ||
		(r >= 0xAC00 && r <= 0xD7A3) ||
		(r >= 0xF900 && r <= 0xFAFF) ||
		(r >= 0xFE10 && r <= 0xFE6F) ||
		(r >= 0xFF00 && r <= 0xFF60):
		return 2
	default:
		return 1
	}
}

func VisibleWidth(s string) int {
	clean := sgrRe.ReplaceAllString(s, "")
	w := 0
	for _, r := range clean {
		w += RuneWidth(r)
	}
	return w
}

// TruncateANSI safely truncates an ANSI-formatted string to at most maxCols visible cells.
func TruncateANSI(s string, maxCols int) string {
	if maxCols <= 0 {
		return ""
	}
	if VisibleWidth(s) <= maxCols {
		return s
	}
	var sb strings.Builder
	cols := 0
	i := 0
	for i < len(s) {
		if s[i] == 0x1b && i+1 < len(s) && s[i+1] == '[' {
			j := i + 2
			for j < len(s) && !((s[j] >= 'A' && s[j] <= 'Z') || (s[j] >= 'a' && s[j] <= 'z')) {
				j++
			}
			if j < len(s) {
				j++
			}
			sb.WriteString(s[i:j])
			i = j
			continue
		}
		// Decode next UTF-8 rune
		r, size := decodeFirstRune(s[i:])
		rw := RuneWidth(r)
		if cols+rw > maxCols {
			if cols < maxCols {
				sb.WriteRune('…')
				cols++
			}
			break
		}
		sb.WriteString(s[i : i+size])
		cols += rw
		i += size
	}
	sb.WriteString(Reset)
	return sb.String()
}

func decodeFirstRune(s string) (rune, int) {
	for _, r := range s {
		return r, len(string(r))
	}
	return 0, 0
}

func PadRight(s string, width int) string {
	vw := VisibleWidth(s)
	if vw >= width {
		return s
	}
	return s + strings.Repeat(" ", width-vw)
}

// FitCell guarantees exact visible width (truncating if wider, right-padding if narrower).
func FitCell(s string, width int) string {
	if width <= 0 {
		return ""
	}
	vw := VisibleWidth(s)
	if vw > width {
		s = TruncateANSI(s, width)
		vw = VisibleWidth(s)
	}
	if vw < width {
		return s + strings.Repeat(" ", width-vw)
	}
	return s
}

func FitCellBG(s string, width int, bg RGB) string {
	if width <= 0 {
		return ""
	}
	vw := VisibleWidth(s)
	if vw > width {
		s = TruncateANSI(s, width)
		vw = VisibleWidth(s)
	}
	if vw < width {
		return s + BgColor(bg) + strings.Repeat(" ", width-vw) + Reset
	}
	return s + Reset
}

func TruncatePlain(s string, maxRunes int) string {
	if maxRunes <= 0 {
		return ""
	}
	r := []rune(s)
	if len(r) <= maxRunes {
		return s
	}
	if maxRunes <= 1 {
		return "…"
	}
	return string(r[:maxRunes-1]) + "…"
}

var sparkBlocks = []rune{'▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'}

func Sparkline(vals []float64, fg RGB) string {
	if len(vals) == 0 {
		return ""
	}
	minV, maxV := vals[0], vals[0]
	for _, v := range vals[1:] {
		if v < minV {
			minV = v
		}
		if v > maxV {
			maxV = v
		}
	}
	span := maxV - minV
	if span < 1e-9 {
		span = 1.0
	}
	var sb strings.Builder
	sb.WriteString(Color(fg))
	for _, v := range vals {
		idx := int(((v - minV) / span) * float64(len(sparkBlocks)-1))
		if idx < 0 {
			idx = 0
		}
		if idx >= len(sparkBlocks) {
			idx = len(sparkBlocks) - 1
		}
		sb.WriteRune(sparkBlocks[idx])
	}
	sb.WriteString(Reset)
	return sb.String()
}

func Bar(done, total, width int, fillCol, emptyCol RGB) string {
	if total <= 0 {
		total = 1
	}
	filled := (done * width) / total
	if done > 0 && filled == 0 {
		filled = 1
	}
	if filled > width {
		filled = width
	}
	return Color(fillCol) + strings.Repeat("█", filled) + Color(emptyCol) + strings.Repeat("░", width-filled) + Reset
}

func BarWithBG(done, total, width int, fillCol, emptyCol, bgCol RGB) string {
	if total <= 0 {
		total = 1
	}
	filled := (done * width) / total
	if done > 0 && filled == 0 {
		filled = 1
	}
	if filled > width {
		filled = width
	}
	return BgColor(bgCol) + Color(fillCol) + strings.Repeat("█", filled) + Color(emptyCol) + strings.Repeat("░", width-filled)
}

func IsTTY(w io.Writer) bool {
	f, ok := w.(*os.File)
	if !ok {
		return false
	}
	st, err := f.Stat()
	if err != nil {
		return false
	}
	return (st.Mode() & os.ModeCharDevice) != 0
}

// EffectiveCols resolves terminal width via FTL_COLS / COLUMNS env overrides, TIOCGWINSZ on TTY, or 112 fallback.
func EffectiveCols(w io.Writer) int {
	for _, k := range []string{"FTL_COLS", "COLUMNS"} {
		if raw := strings.TrimSpace(os.Getenv(k)); raw != "" {
			if n, err := strconv.Atoi(raw); err == nil && n >= 44 {
				return n
			}
		}
	}
	if f, ok := w.(*os.File); ok && IsTTY(w) {
		c, _ := TermSize(f)
		if c >= 44 {
			return c
		}
	}
	return 112
}

// BoxTop builds `╭─<left>───...───<right>─╮` of exact totalWidth visible cells.
func BoxTop(totalWidth int, left, right string, borderCol RGB) string {
	return boxHorizontal("╭", "╮", totalWidth, left, right, borderCol)
}

// BoxBottom builds `╰─<left>───...───<right>─╯` of exact totalWidth visible cells.
func BoxBottom(totalWidth int, left, right string, borderCol RGB) string {
	return boxHorizontal("╰", "╯", totalWidth, left, right, borderCol)
}

// BoxDivider builds `├─<left>───...───<right>─┤` of exact totalWidth visible cells.
func BoxDivider(totalWidth int, left, right string, borderCol RGB) string {
	return boxHorizontal("├", "┤", totalWidth, left, right, borderCol)
}

func boxHorizontal(lCorner, rCorner string, totalWidth int, left, right string, borderCol RGB) string {
	if totalWidth < 6 {
		totalWidth = 6
	}
	avail := totalWidth - 4 // `╭─` + `─╮`
	lw := VisibleWidth(left)
	rw := VisibleWidth(right)
	if lw+rw+1 > avail {
		if rw > 0 && lw+2 <= avail {
			right = ""
			rw = 0
		}
		if lw > avail {
			left = TruncateANSI(left, avail)
			lw = VisibleWidth(left)
		}
	}
	fill := avail - lw - rw
	if fill < 0 {
		fill = 0
	}
	return Color(borderCol) + lCorner + "─" + Reset +
		left +
		Color(borderCol) + strings.Repeat("─", fill) + Reset +
		right +
		Color(borderCol) + "─" + rCorner + Reset
}

// BoxRow builds `│ <inner padded/truncated> │` of exact totalWidth visible cells.
func BoxRow(totalWidth int, inner string, borderCol RGB) string {
	innerW := totalWidth - 4
	if innerW < 1 {
		innerW = 1
	}
	return Color(borderCol) + "│" + Reset + " " + FitCell(inner, innerW) + " " + Color(borderCol) + "│" + Reset
}
