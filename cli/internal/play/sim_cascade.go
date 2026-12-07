package play

import (
	"fmt"
	"math"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

const (
	cascadeSLALimitMs     = 180
	cascadeTotalPoPs      = 12
	cascadeLegalEUPoPs    = 8
	cascadeSinglePickRate = 0.65
	cascadeShockProb      = 0.07
)

type popCandidate struct {
	ID    string  `json:"id"`
	Zone  string  `json:"zone"`
	InEU  bool    `json:"in_eu"`
	Score float64 `json:"score"`
	P99Ms int     `json:"p99_ms"`
}

type cascadeTrafficWindow struct {
	Name            string
	UnguardedBreach float64
	NonEUBest       popCandidate
	LegalTop3       [3]popCandidate
}

var cascadeWindows = [4]cascadeTrafficWindow{
	{
		Name:            "EU Peak Queue Spike",
		UnguardedBreach: 28.0,
		NonEUBest:       popCandidate{ID: "iad-us-1", Zone: "US-East", InEU: false, Score: 0.96, P99Ms: 118},
		LegalTop3: [3]popCandidate{
			{ID: "fra-eu-1", Zone: "Frankfurt", InEU: true, Score: 0.93, P99Ms: 214},
			{ID: "par-eu-1", Zone: "Paris", InEU: true, Score: 0.89, P99Ms: 196},
			{ID: "ams-eu-1", Zone: "Amsterdam", InEU: true, Score: 0.87, P99Ms: 152},
		},
	},
	{
		Name:            "Frankfurt Warmup Spike",
		UnguardedBreach: 26.5,
		NonEUBest:       popCandidate{ID: "ord-us-2", Zone: "US-Central", InEU: false, Score: 0.91, P99Ms: 131},
		LegalTop3: [3]popCandidate{
			{ID: "fra-eu-1", Zone: "Frankfurt", InEU: true, Score: 0.93, P99Ms: 206},
			{ID: "par-eu-1", Zone: "Paris", InEU: true, Score: 0.89, P99Ms: 148},
			{ID: "ams-eu-1", Zone: "Amsterdam", InEU: true, Score: 0.87, P99Ms: 155},
		},
	},
	{
		Name:            "Steady EU Afternoon",
		UnguardedBreach: 29.0,
		NonEUBest:       popCandidate{ID: "iad-us-1", Zone: "US-East", InEU: false, Score: 0.96, P99Ms: 115},
		LegalTop3: [3]popCandidate{
			{ID: "fra-eu-1", Zone: "Frankfurt", InEU: true, Score: 0.93, P99Ms: 138},
			{ID: "par-eu-1", Zone: "Paris", InEU: true, Score: 0.89, P99Ms: 151},
			{ID: "ams-eu-1", Zone: "Amsterdam", InEU: true, Score: 0.87, P99Ms: 154},
		},
	},
	{
		Name:            "Regional Backbone Cut",
		UnguardedBreach: 24.0,
		NonEUBest:       popCandidate{ID: "sin-ap-1", Zone: "Singapore", InEU: false, Score: 0.84, P99Ms: 164},
		LegalTop3: [3]popCandidate{
			{ID: "fra-eu-1", Zone: "Frankfurt", InEU: true, Score: 0.93, P99Ms: 248},
			{ID: "par-eu-1", Zone: "Paris", InEU: true, Score: 0.89, P99Ms: 231},
			{ID: "ams-eu-1", Zone: "Amsterdam", InEU: true, Score: 0.87, P99Ms: 219},
		},
	},
}

type cascadeSim struct {
	guardOn   bool
	verifierK int
	fifthCol  bool
	shockOn   bool
	windowIdx int
	phase     int
}

func defaultCascade() cascadeSim {
	return cascadeSim{
		guardOn:   true,
		verifierK: 3,
		fifthCol:  false,
		shockOn:   false,
		windowIdx: 0,
	}
}

func newCascade() simulation {
	s := defaultCascade()
	return &s
}

func (s *cascadeSim) Apply(key KeyEvent) {
	switch key {
	case 'g':
		s.guardOn = !s.guardOn
	case 'k':
		s.verifierK = (s.verifierK % 3) + 1
	case '1', '2', '3':
		s.verifierK = int(key - '0')
	case '5':
		s.fifthCol = !s.fifthCol
	case 's':
		s.shockOn = !s.shockOn
	case 'n', ' ':
		s.windowIdx = (s.windowIdx + 1) % len(cascadeWindows)
	case 'r':
		*s = defaultCascade()
	}
}

func (s *cascadeSim) Tick60fps() {
	s.phase = (s.phase + 1) % 36
}

type cascadeEval struct {
	euViolationPct  float64
	poolSize        int
	winHasPassRoute bool
	selectedID      string
	selectedP99Ms   int
	selectedRank    int
	cascadeMs       float64
	routeStatus     string
	slaPassRatePct  float64
	k3PassRatePct   float64
	gbdtAccPct      float64
	gbdtMs          float64
	gbdtCost10k     float64
	llmAccPct       float64
	llmMs           float64
	llmCost10k      float64
	aliasingStatus  string
}

func round1(v float64) float64 {
	return math.Round(v*10) / 10
}

func (s *cascadeSim) evaluate() cascadeEval {
	win := cascadeWindows[s.windowIdx]
	var ev cascadeEval

	for _, c := range win.LegalTop3 {
		if c.P99Ms <= cascadeSLALimitMs {
			ev.winHasPassRoute = true
			break
		}
	}

	indepPass := 1.0 - math.Pow(1.0-cascadeSinglePickRate, float64(s.verifierK))
	indepK3 := 1.0 - math.Pow(1.0-cascadeSinglePickRate, 3)
	if s.shockOn {
		ev.slaPassRatePct = round1((1.0 - cascadeShockProb) * indepPass * 100.0)
		ev.k3PassRatePct = round1((1.0 - cascadeShockProb) * indepK3 * 100.0)
	} else {
		ev.slaPassRatePct = round1(indepPass * 100.0)
		ev.k3PassRatePct = round1(indepK3 * 100.0)
	}

	if !s.guardOn {
		ev.euViolationPct = win.UnguardedBreach
		ev.poolSize = cascadeTotalPoPs
		ev.selectedID = win.NonEUBest.ID
		ev.selectedP99Ms = win.NonEUBest.P99Ms
		ev.selectedRank = 0
		ev.cascadeMs = 0.02
		ev.routeStatus = "EU_RESIDENCY_BREACH"
	} else {
		ev.euViolationPct = 0.0
		ev.poolSize = cascadeLegalEUPoPs
		ev.routeStatus = "SLA_REFUSED"
		ev.selectedRank = -1
		for i := 0; i < s.verifierK; i++ {
			cand := win.LegalTop3[i]
			ev.cascadeMs = round1(float64(2+i)*10) / 1000.0 // 0.02, 0.03, 0.04 ms
			if cand.P99Ms <= cascadeSLALimitMs {
				ev.selectedID = cand.ID
				ev.selectedP99Ms = cand.P99Ms
				ev.selectedRank = i + 1
				if i == 0 {
					ev.routeStatus = "TOP1_COMMITTED"
				} else {
					ev.routeStatus = fmt.Sprintf("RECOVERED_TOP%d", i+1)
				}
				break
			}
		}
	}

	if !s.fifthCol {
		ev.gbdtAccPct = 50.0
		ev.gbdtMs = 0.02
		ev.gbdtCost10k = 0.0
		ev.llmAccPct = 50.0
		ev.llmMs = 1840.0
		ev.llmCost10k = 180.0
		ev.aliasingStatus = "ALIASED_50PCT_CEILING"
	} else {
		ev.gbdtAccPct = 97.2
		ev.gbdtMs = 0.02
		ev.gbdtCost10k = 0.0
		ev.llmAccPct = 97.0
		ev.llmMs = 1840.0
		ev.llmCost10k = 180.0
		ev.aliasingStatus = "RESOLVED_BY_5TH_COLUMN"
	}
	return ev
}

func (s *cascadeSim) Telemetry() map[string]any {
	win := cascadeWindows[s.windowIdx]
	ev := s.evaluate()
	var selectedPop any
	var selectedP99 any
	var selectedRank any
	if ev.selectedID != "" {
		selectedPop = ev.selectedID
		selectedP99 = ev.selectedP99Ms
		selectedRank = ev.selectedRank
	}
	return map[string]any{
		"guard_enabled":          s.guardOn,
		"legal_candidates":       cascadeLegalEUPoPs,
		"candidate_pool_size":    ev.poolSize,
		"total_candidates":       cascadeTotalPoPs,
		"eu_violations_pct":      ev.euViolationPct,
		"verifier_active":        s.guardOn,
		"verifier_depth_k":       s.verifierK,
		"sla_limit_ms":           cascadeSLALimitMs,
		"sla_pass_rate_pct":      ev.slaPassRatePct,
		"window_sla_met":         s.guardOn && ev.selectedID != "",
		"shared_outage_shock":    s.shockOn,
		"shock_rate_pct":         7.0,
		"traffic_window_index":   s.windowIdx + 1,
		"traffic_window_name":    win.Name,
		"selected_pop":           selectedPop,
		"selected_p99_ms":        selectedP99,
		"selected_rank":          selectedRank,
		"cascade_latency_ms":     ev.cascadeMs,
		"route_status":           ev.routeStatus,
		"fifth_column_exported":  s.fifthCol,
		"fifth_column_name":      "origin_cache_pop",
		"aliased_vector_4col":    []int{64, 38, 61, 14},
		"gbdt_accuracy_pct":      ev.gbdtAccPct,
		"gbdt_latency_ms":        ev.gbdtMs,
		"gbdt_cost_per_10k_usd":  ev.gbdtCost10k,
		"cloud_llm_accuracy_pct": ev.llmAccPct,
		"cloud_llm_latency_ms":   ev.llmMs,
		"cloud_llm_cost_10k_usd": ev.llmCost10k,
		"aliasing_status":        ev.aliasingStatus,
	}
}

func (s *cascadeSim) Rows(width int, _ bool) []string {
	win := cascadeWindows[s.windowIdx]
	ev := s.evaluate()
	// Wide rows reach at most 96 visible cells; switch to compact below width 98 so zero cells ever clip.
	compact := width < 98
	pulse := [...]string{"●━▶", "━●▶", "━━●"}[s.phase/12]

	guardPill := ansi.Pill(fmt.Sprintf("GUARD ON · %d/%d EU", cascadeLegalEUPoPs, cascadeTotalPoPs), dark, emerald)
	breachStr := ansi.Color(emerald) + "EU breach 0.0%" + ansi.Reset
	if !s.guardOn {
		guardPill = ansi.Pill("GUARD OFF · 12/12", white, crimson)
		breachStr = ansi.Color(crimson) + fmt.Sprintf("EU breach %.1f%%!", ev.euViolationPct) + ansi.Reset
	}
	kPill := ansi.Pill(fmt.Sprintf("K=%d", s.verifierK), dark, cyan)
	shockTag := "s=0%"
	if s.shockOn {
		shockTag = ansi.Color(amber) + "s=7% shock" + ansi.Reset
	}

	var rows []string
	if compact {
		rows = append(rows, fmt.Sprintf("%s %s %s W%d/4", guardPill, kPill, breachStr, s.windowIdx+1))
		if s.guardOn {
			rows = append(rows, ansi.Color(muted)+fmt.Sprintf("T0 Guard: pruned 4 non-EU (%s %dms)", win.NonEUBest.ID, win.NonEUBest.P99Ms)+ansi.Reset)
		} else {
			rows = append(rows, ansi.Color(crimson)+fmt.Sprintf("T0 OFF -> #0 %s (%dms %s) ILLEGAL!", win.NonEUBest.ID, win.NonEUBest.P99Ms, win.NonEUBest.Zone)+ansi.Reset)
		}
	} else {
		rows = append(rows, fmt.Sprintf("%s  %s  %s  %s  %sWin %d/4: %s%s",
			guardPill, kPill, breachStr, shockTag, ansi.Color(muted), s.windowIdx+1, win.Name, ansi.Reset))
		if s.guardOn {
			rows = append(rows, fmt.Sprintf("  Tier-0 Pre-Guard %s  %s✕ Pruned 4/12 non-EU in 0.004 ms (blocked %s %d ms %s)%s",
				ansi.Color(emerald)+pulse+ansi.Reset, ansi.Color(muted), win.NonEUBest.ID, win.NonEUBest.P99Ms, win.NonEUBest.Zone, ansi.Reset))
		} else {
			rows = append(rows, fmt.Sprintf("  Tier-0 Pre-Guard   %s! BYPASSED (12/12) → #0 %s (%d ms %s, %.2f) ILLEGAL EU LEAK!%s",
				ansi.Color(crimson), win.NonEUBest.ID, win.NonEUBest.P99Ms, win.NonEUBest.Zone, win.NonEUBest.Score, ansi.Reset))
		}
	}

	rows = append(rows, "")

	for i, cand := range win.LegalTop3 {
		rank := i + 1
		var verdict string
		switch {
		case !s.guardOn:
			verdict = ansi.Color(muted) + "◌ bypassed by unguarded non-EU #0" + ansi.Reset
			if compact {
				verdict = ansi.Color(muted) + "◌ skipped (no guard)" + ansi.Reset
			}
		case rank > s.verifierK:
			verdict = ansi.Color(muted) + fmt.Sprintf("◌ untried (verifier stops at K=%d)", s.verifierK) + ansi.Reset
			if compact {
				verdict = ansi.Color(muted) + fmt.Sprintf("◌ untried (K=%d)", s.verifierK) + ansi.Reset
			}
		case ev.selectedRank > 0 && rank > ev.selectedRank:
			verdict = ansi.Color(muted) + "◌ standby (earlier PoP committed)" + ansi.Reset
			if compact {
				verdict = ansi.Color(muted) + "◌ standby" + ansi.Reset
			}
		case cand.P99Ms > cascadeSLALimitMs:
			if rank < s.verifierK {
				verdict = ansi.Color(crimson) + fmt.Sprintf("✗ > %d ms SLA · failover", cascadeSLALimitMs) + ansi.Reset
			} else {
				verdict = ansi.Color(crimson) + fmt.Sprintf("✗ > %d ms SLA · K=%d exhausted", cascadeSLALimitMs, s.verifierK) + ansi.Reset
			}
			if compact {
				verdict = ansi.Color(crimson) + "✗ >180ms FAIL" + ansi.Reset
			}
		default:
			verdict = ansi.Color(emerald) + fmt.Sprintf("✓ COMMITTED in %.2f ms (≤ %d ms)", ev.cascadeMs, cascadeSLALimitMs) + ansi.Reset
			if compact {
				verdict = ansi.Color(emerald) + fmt.Sprintf("✓ COMMIT %.2fms", ev.cascadeMs) + ansi.Reset
			}
		}

		if compact {
			rows = append(rows, fmt.Sprintf("#%d %-8s %.2f %3dms  %s", rank, cand.ID, cand.Score, cand.P99Ms, verdict))
		} else {
			rows = append(rows, fmt.Sprintf("  Ranked #%d  %-9s (%-9s)  score %.2f  p99 %3d ms   %s",
				rank, cand.ID, cand.Zone, cand.Score, cand.P99Ms, verdict))
		}
	}

	var routeLine string
	switch {
	case !s.guardOn:
		if compact {
			routeLine = ansi.Color(crimson) + fmt.Sprintf("✗ BREACH: %.1f%% EU leaked to non-EU! Press [G]", ev.euViolationPct) + ansi.Reset
		} else {
			routeLine = ansi.Color(crimson) + fmt.Sprintf("  ✗ COMPLIANCE BREACH · %.1f%% EU traffic leaked to non-EU PoPs — enable Pre-Guard [G]!", ev.euViolationPct) + ansi.Reset
		}
	case ev.selectedID != "":
		if compact {
			routeLine = ansi.Color(emerald) + fmt.Sprintf("✓ #%d %s (%dms) in %.2fms · 0%% breach", ev.selectedRank, ev.selectedID, ev.selectedP99Ms, ev.cascadeMs) + ansi.Reset
		} else {
			routeLine = ansi.Color(emerald) + fmt.Sprintf("  ✓ VERIFIED ROUTE · #%d %s (%d ms ≤ 180 ms) served in %.2f ms · 0.0%% EU violations",
				ev.selectedRank, ev.selectedID, ev.selectedP99Ms, ev.cascadeMs) + ansi.Reset
		}
	case ev.winHasPassRoute && s.verifierK < 3:
		if compact {
			routeLine = ansi.Color(amber) + fmt.Sprintf("✗ SLA MISS at K=%d · press [K/3] for Top-3!", s.verifierK) + ansi.Reset
		} else {
			routeLine = ansi.Color(amber) + fmt.Sprintf("  ✗ SLA MISS at K=%d · press [K/3] to expand Post-Verifier to K=3 (%.1f%% SLA)!", s.verifierK, ev.k3PassRatePct) + ansi.Reset
		}
	default:
		if compact {
			routeLine = ansi.Color(amber) + "! SAFE SLA REFUSAL · EU cut >180ms (0% leak)" + ansi.Reset
		} else {
			routeLine = ansi.Color(amber) + "  ! SAFE SLA REFUSAL · regional cut saturated EU PoPs (>180 ms) · 0.0% illegal leaks" + ansi.Reset
		}
	}
	rows = append(rows, routeLine)

	// SLA bar reflects live state honestly: 0% compliant when Guard OFF or regional backbone cut saturates all EU PoPs.
	switch {
	case !s.guardOn:
		if compact {
			rows = append(rows, fmt.Sprintf("Legal SLA  %s   0.0%% (guard OFF!)", ansi.Bar(0, 100, 14, crimson, border)))
		} else {
			rows = append(rows, fmt.Sprintf("  Compliant SLA    %s    0.0%%  (Pre-Guard OFF · Top-%d verifier bypassed!)",
				ansi.Bar(0, 100, 18, crimson, border), s.verifierK))
		}
	case !ev.winHasPassRoute:
		if compact {
			rows = append(rows, fmt.Sprintf("Win%d Cut   %s   0.0%% (fleet %.1f%%)", s.windowIdx+1, ansi.Bar(0, 100, 14, amber, border), ev.slaPassRatePct))
		} else {
			rows = append(rows, fmt.Sprintf("  Window %d Cut     %s    0.0%%  (backbone cut >180 ms · fleet K=%d: %.1f%%)",
				s.windowIdx+1, ansi.Bar(0, 100, 18, amber, border), s.verifierK, ev.slaPassRatePct))
		}
	default:
		slaBarColor := emerald
		if ev.slaPassRatePct < 80 {
			slaBarColor = amber
		}
		slaFilled := int(math.Round(ev.slaPassRatePct))
		if compact {
			rows = append(rows, fmt.Sprintf("Top-%d SLA  %s %5.1f%% (%s)",
				s.verifierK, ansi.Bar(slaFilled, 100, 14, slaBarColor, border), ev.slaPassRatePct, shockTag))
		} else {
			ladder := "65.0% → 87.8% → 95.7%"
			if s.shockOn {
				ladder = "60.5% → 81.6% → 89.0% (s=7% outage shock)"
			}
			rows = append(rows, fmt.Sprintf("  Top-%d SLA Pass   %s  %5.1f%%  (%s)",
				s.verifierK, ansi.Bar(slaFilled, 100, 18, slaBarColor, border), ev.slaPassRatePct, ladder))
		}
	}

	rows = append(rows, "")

	// 4-Column Aliasing & LLM Escalation Meter (`origin_cache_pop`)
	gbdtCol := amber
	if s.fifthCol {
		gbdtCol = emerald
	}
	llmCol := crimson
	if s.fifthCol {
		llmCol = muted
	}

	if compact {
		if !s.fifthCol {
			rows = append(rows, ansi.Color(violet)+"ALIASING · 4 cols [64,38,61,14] (5th OMITTED)"+ansi.Reset)
			rows = append(rows, fmt.Sprintf("0.02ms GBDT %s 50.0%% $0", ansi.Bar(50, 100, 12, gbdtCol, border)))
			rows = append(rows, fmt.Sprintf("1840ms LLM  %s 50.0%% $180!", ansi.Bar(50, 100, 12, llmCol, border)))
			rows = append(rows, ansi.Color(amber)+"LLM coin-flips at 50%! Press [5] for 5th col."+ansi.Reset)
		} else {
			rows = append(rows, ansi.Color(emerald)+"5TH COL EXPORTED · +origin_cache_pop"+ansi.Reset)
			rows = append(rows, fmt.Sprintf("0.02ms GBDT %s 97.2%% $0 ✓", ansi.Bar(97, 100, 12, gbdtCol, border)))
			rows = append(rows, fmt.Sprintf("1840ms LLM  %s 97.0%% $180", ansi.Bar(97, 100, 12, llmCol, border)))
			rows = append(rows, ansi.Color(emerald)+"origin_cache_pop -> 97.2% in 0.02 ms ($0)!"+ansi.Reset)
		}
	} else {
		if !s.fifthCol {
			rows = append(rows, ansi.Color(violet)+"  4-COLUMN ALIASING METER · Req X & Y both log [64, 38, 61, 14] (origin_cache_pop OMITTED)"+ansi.Reset)
			rows = append(rows, fmt.Sprintf("  0.02 ms Local GBDT   %s  50.0%%  ($0 / 10k   · Bayes aliasing ceiling)",
				ansi.Bar(50, 100, 16, gbdtCol, border)))
			rows = append(rows, fmt.Sprintf("  1,840 ms Cloud LLM   %s  50.0%%  ($180 / 10k · COIN-FLIP STALL on same 4 cols!)",
				ansi.Bar(50, 100, 16, llmCol, border)))
			rows = append(rows, ansi.Color(amber)+"  Escalating identical columns wastes 1,840 ms — press [5] to export origin_cache_pop!"+ansi.Reset)
		} else {
			rows = append(rows, ansi.Color(emerald)+"  5TH COLUMN EXPORTED · +origin_cache_pop (\"lhr_warm\" vs \"mad_warm\") breaks collision!"+ansi.Reset)
			rows = append(rows, fmt.Sprintf("  0.02 ms Local GBDT   %s  97.2%%  ($0 / 10k   · 92,000× faster than Cloud LLM ✓)",
				ansi.Bar(97, 100, 16, gbdtCol, border)))
			rows = append(rows, fmt.Sprintf("  1,840 ms Cloud LLM   %s  97.0%%  ($180 / 10k · redundant latency & metered cost)",
				ansi.Bar(97, 100, 16, llmCol, border)))
			rows = append(rows, ansi.Color(emerald)+"  Richer state beats bigger models: 0.02 ms GBDT hits 97.2% at $0!"+ansi.Reset)
		}
	}

	return rows
}
