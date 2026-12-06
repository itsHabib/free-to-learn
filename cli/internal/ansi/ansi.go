package ansi

import (
	"fmt"
	"io"
	"os"
	"regexp"
	"strings"
	"unicode/utf8"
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

// HalfBlockGrid renders an HxW RGB grid (H must be even) into H/2 lines of 2-chars-per-pixel or 1-char-per-pixel.
// Using 2 horizontal half-blocks per pixel ("▀▀") gives square 1:1 aspect ratio in monospace terminals!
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

func VisibleWidth(s string) int {
	clean := sgrRe.ReplaceAllString(s, "")
	return utf8.RuneCountInString(clean)
}

func PadRight(s string, width int) string {
	vw := VisibleWidth(s)
	if vw >= width {
		return s
	}
	return s + strings.Repeat(" ", width-vw)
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
