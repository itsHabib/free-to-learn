package viz

import (
	"fmt"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

// LessonPreview shares each teaching diagram and its values between the
// dashboard, the standalone visualizer and an agent reading the same frame.
func LessonPreview(slug string, tick int) ([]string, map[string]any) {
	switch slug {
	case "agent-team":
		steps := []string{
			"Both agents start from commit A.",
			"B fixes the count on fix/count.",
			"C changes the words on fix/sign.",
			"M joins B and C. Test a booking on M.",
		}
		step := max(0, tick) / 50 % len(steps)
		labels := []string{"A", "B", "C", "M"}
		focus := labels[step]
		labels[step] = ansi.Bold + ansi.Color(colAmber) + focus + ansi.Reset
		return []string{
			"Night Owl · two branches, one merge",
			"    ╭── " + labels[1] + "  fix/count · ledger.js ──╮",
			" " + labels[0] + " ─┤                              ├─ " + labels[3],
			"    ╰── " + labels[2] + "  fix/sign  · poster.js ──╯",
			"",
			ansi.Color(colCyan) + steps[step] + ansi.Reset,
		}, map[string]any{"focus": focus, "base": "A", "branches": map[string]string{"fix/count": "B", "fix/sign": "C"}, "merge": "M", "parents": []string{"B", "C"}}
	case "interface-studio":
		// Begin on the nine-second picture in module one. A cell spans
		// forty units of the original artwork, independent of the crop.
		second := (9 + max(0, tick)/20) % 11
		shoulder := 150 + 90*second
		const width, span = 1200, 480
		left := min(width-span, max(0, shoulder-span/2))
		row := func(start int) string {
			cells := []rune(strings.Repeat("·", width/40))
			for i := start / 40; i < (start+span)/40; i++ {
				cells[i] = '━'
			}
			cells[shoulder/40] = '●'
			return strings.Replace(string(cells), "●", ansi.Color(colAmber)+"●"+ansi.Reset, 1)
		}
		return []string{
			fmt.Sprintf("Fox at %d s · shoulder at %d", second, shoulder),
			"Fixed   " + row(360),
			"Follow  " + row(left),
			"● shoulder    ━ phone window",
			"",
			ansi.Color(colEmerald) + fmt.Sprintf("Follow shows %d to %d of %d.", left, left+span, width) + ansi.Reset,
		}, map[string]any{"second": second, "shoulder": shoulder, "left": left, "right": left + span, "width": width}
	}
	return nil, nil
}
