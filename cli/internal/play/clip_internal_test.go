package play

import (
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

// TestZeroClippingAllStatesAndWidths sweeps all 96 cascade states across every terminal width
// from 60 to 130 columns, checking raw unclipped rows and opening prompts BEFORE BoxRow truncation
// so silent right-edge clipping is impossible.
func TestZeroClippingAllStatesAndWidths(t *testing.T) {
	for _, p := range playgrounds {
		for idx, prompt := range p.opening {
			if w := ansi.VisibleWidth(prompt); w > 54 {
				t.Errorf("%s opening[%d] width=%d > 54 (would clip at <=68 cols): %q", p.Slug, idx, w, prompt)
			}
		}
		if w := ansi.VisibleWidth(p.Title); w > 50 {
			t.Errorf("%s Title width=%d > 50 (would clip in 58-col BoxTop): %q", p.Slug, w, p.Title)
		}
	}

	cascade := lookup("decision-cascades")
	if cascade == nil {
		t.Fatal("missing decision-cascades playground")
	}

	for _, guard := range []bool{true, false} {
		for _, k := range []int{1, 2, 3} {
			for _, fifth := range []bool{false, true} {
				for _, shock := range []bool{false, true} {
					for win := 0; win < len(cascadeWindows); win++ {
						sim := &cascadeSim{
							guardOn:   guard,
							verifierK: k,
							fifthCol:  fifth,
							shockOn:   shock,
							windowIdx: win,
						}
						for cols := 60; cols <= 130; cols++ {
							boxW := min(cols-2, 108)
							if cols < 96 {
								boxW = max(58, min(cols-2, 92))
							}
							innerW := boxW - 4
							for _, plain := range []bool{false, true} {
								rows := sim.Rows(innerW, plain)
								for rIdx, row := range rows {
									if w := ansi.VisibleWidth(row); w > innerW {
										t.Fatalf("clipping at cols=%d (innerW=%d) state=(guard=%v,k=%d,5th=%v,shock=%v,win=%d,plain=%v) row[%d] width=%d: %q",
											cols, innerW, guard, k, fifth, shock, win+1, plain, rIdx, w, row)
									}
								}
							}
							// Window 4 (regional backbone cut) at K=3 must never tell the user to press [K] for Top-3!
							if guard && win == 3 && k == 3 {
								joined := strings.Join(sim.Rows(innerW, true), "\n")
								if strings.Contains(joined, "for Top-3") {
									t.Fatalf("contradictory K=3 guidance in Window 4 at cols=%d: %s", cols, joined)
								}
							}
						}
					}
				}
			}
		}
	}
}
