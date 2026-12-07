package play_test

import (
	"bytes"
	"encoding/json"
	"io"
	"os"
	"slices"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/play"
)

func run(t *testing.T, opts play.Options) string {
	t.Helper()
	var out, errs bytes.Buffer
	if code := play.Run(nil, opts, nil, &out, &errs); code != 0 {
		t.Fatalf("Run(%+v) exited %d: %s", opts, code, &errs)
	}
	return out.String()
}

type snapshot struct {
	Slug      string                     `json:"slug"`
	Title     string                     `json:"title"`
	Controls  []string                   `json:"controls"`
	Frame     string                     `json:"ascii_frame"`
	Telemetry map[string]json.RawMessage `json:"telemetry"`
}

func shot(t *testing.T, slug, keys string) snapshot {
	t.Helper()
	raw := run(t, play.Options{Slug: slug, Keys: keys, Once: true, AsJSON: true, Cols: 68})
	var s snapshot
	if err := json.Unmarshal([]byte(raw), &s); err != nil {
		t.Fatal(err)
	}
	if s.Frame == "" || strings.ContainsRune(s.Frame, '\x1b') || s.Title == "" || len(s.Controls) == 0 {
		t.Fatalf("incomplete snapshot for %s", slug)
	}
	return s
}

func raster(t *testing.T, s snapshot) string {
	t.Helper()
	rows := strings.Split(s.Frame, "\n")
	if len(rows) < 12 {
		t.Fatal("missing framebuffer")
	}
	var cells strings.Builder
	for _, row := range rows[4:12] {
		pixels, ok := strings.CutPrefix(row, "│ ")
		if !ok || len(pixels) < 32 {
			t.Fatalf("expected a 32-column canvas, got %q", row)
		}
		cells.WriteString(pixels[:32])
	}
	return cells.String()
}

func value[T any](t *testing.T, s snapshot, key string) T {
	t.Helper()
	var result T
	if err := json.Unmarshal(s.Telemetry[key], &result); err != nil {
		t.Fatalf("%s telemetry %s: %v", s.Slug, key, err)
	}
	return result
}

func (s snapshot) want(t *testing.T, key string, scalar any) {
	t.Helper()
	expected, err := json.Marshal(scalar)
	if err != nil {
		t.Fatal(err)
	}
	if got := s.Telemetry[key]; !bytes.Equal(got, expected) {
		t.Errorf("%s %s = %s, want %s", s.Slug, key, got, expected)
	}
}

func TestPlaygroundMenu(t *testing.T) {
	slugs := []string{"rule-lab-masterclass", "tiny-gpu", "raft-consensus-lab", "tcp-bbr-lab", "post-quantum-cryptography"}
	if got := play.SupportedSlugs(); !slices.Equal(got, slugs) {
		t.Fatalf("SupportedSlugs = %v", got)
	}
	for _, aliases := range [][]string{
		{"rule-lab-masterclass", "decision-cascades", "decision-cascade", "cascades", "cascade", "rule-lab"},
		{"tiny-gpu", "gpu"}, {"raft-consensus-lab", "raft"}, {"tcp-bbr-lab", "bbr", "tcp-bbr"},
		{"post-quantum-cryptography", "kyber", "pqc", "ml-kem"},
	} {
		for _, alias := range aliases {
			if slug, ok := play.CanonicalPlaygroundSlug(alias); !ok || slug != aliases[0] {
				t.Errorf("%q resolved to %q, %v", alias, slug, ok)
			}
		}
	}
	text := run(t, play.Options{})
	var menu []struct {
		Slug     string
		Controls []string
	}
	if err := json.Unmarshal([]byte(run(t, play.Options{List: true, AsJSON: true, Slug: "other"})), &menu); err != nil {
		t.Fatal(err)
	}
	if len(menu) != len(slugs) {
		t.Fatalf("menu has %d playgrounds", len(menu))
	}
	for i, slug := range slugs {
		if !strings.Contains(text, "ftl play "+slug) || menu[i].Slug != slug || len(menu[i].Controls) == 0 {
			t.Errorf("%s missing from menu or has no controls", slug)
		}
	}
	for _, slug := range []string{"one-file-world", "no-such-course"} {
		var errOut bytes.Buffer
		if rc := play.Run(nil, play.Options{Slug: slug}, nil, io.Discard, &errOut); rc != 1 {
			t.Errorf("unsupported slug %q returned %d", slug, rc)
		}
		for _, hint := range append(play.SupportedSlugs(), "ftl viz "+slug) {
			if !strings.Contains(errOut.String(), hint) {
				t.Errorf("missing hint %q: %s", hint, &errOut)
			}
		}
	}
}

func TestKeyEvents(t *testing.T) {
	for _, tc := range []struct {
		raw  string
		want []play.KeyEvent
	}{
		{"\x1b[A\x1b[B\x1bOC\x1bOD", []play.KeyEvent{play.KeyUp, play.KeyDown, play.KeyRight, play.KeyLeft}},
		{"K\x1b\x03\x04Q", []play.KeyEvent{'k', play.KeyEsc, play.KeyCtrlC, play.KeyCtrlD, 'q'}},
		{"\x1b", []play.KeyEvent{play.KeyEsc}},
		{"\x1b[", nil}, {"\x1bO", nil},
		{"\x1b[3~t", []play.KeyEvent{'t'}},
	} {
		if got := play.ParseKeyEvents([]byte(tc.raw)); !slices.Equal(got, tc.want) {
			t.Errorf("ParseKeyEvents(%q) = %v, want %v", tc.raw, got, tc.want)
		}
	}
	if got := play.ParseScriptedKeys("W<up><right>  Tb"); !slices.Equal(got, []play.KeyEvent{'w', play.KeyUp, play.KeyRight, ' ', ' ', 't', 'b'}) {
		t.Errorf("scripted events = %v", got)
	}
}

func TestCharacterDeviceSnapshot(t *testing.T) {
	sink, err := os.OpenFile(os.DevNull, os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	defer sink.Close()
	// Reading the queued input would mean the live session was entered.
	input := bytes.NewReader([]byte("q"))
	if code := play.Run(nil, play.Options{Slug: "gpu"}, input, sink, io.Discard); code != 0 || input.Len() != 1 {
		t.Fatalf("redirected output returned %d with %d input bytes left", code, input.Len())
	}
}

func TestGPU(t *testing.T) {
	defaults := shot(t, "gpu", "")
	defaults.want(t, "vx", 12)
	defaults.want(t, "vy", 12)
	defaults.want(t, "seam_overdraw_px", 0)
	defaults.want(t, "active_lanes", 32)
	s := shot(t, "gpu", "tb")
	s.want(t, "seam_overdraw_px", 12)
	s.want(t, "active_lanes", 16)
	s.want(t, "warp_cycles", 32)
	if grid := raster(t, s); strings.Count(grid, "!") != 11 || strings.Count(grid, "@") != 1 {
		t.Errorf("plain framebuffer lost the double-shaded diagonal or vertex: %s", grid)
	}
	s = shot(t, "gpu", "WAsD<right>\x1bOA")
	s.want(t, "vx", 13)
	s.want(t, "vy", 11)
	s = shot(t, "gpu", strings.Repeat("a<down>", 16))
	s.want(t, "vx", 3)
	s.want(t, "vy", 14)
	s = shot(t, "gpu", "tbrQd")
	s.want(t, "vx", 12)
	s.want(t, "warp_cycles", 16)
	s.want(t, "top_left", true)
}

func TestRaft(t *testing.T) {
	type node struct {
		ID, Role string
		Term     int
		Commit   int `json:"commit_idx"`
		Log      int `json:"log_len"`
	}
	initial := shot(t, "raft", "")
	initial.want(t, "term", 4)
	initial.want(t, "commit_idx", 128)
	cut := shot(t, "raft", "PW")
	cut.want(t, "partitioned", true)
	cut.want(t, "commit_idx", 128)
	for _, hint := range []string{"2/5", "3/5", "ERR_QUORUM_LOST", "NO_LEADER"} {
		if !strings.Contains(cut.Frame, hint) {
			t.Errorf("partitioned write missing %q", hint)
		}
	}
	written := shot(t, "raft", "pw w")
	written.want(t, "term", 5)
	written.want(t, "commit_idx", 129)
	nodes := value[[]node](t, written, "nodes")
	if len(nodes) != 5 || nodes[2].Role != "LEADER" || nodes[2].Term != 5 ||
		nodes[0].Commit != 128 || nodes[0].Role != "LEADER" || nodes[0].Log <= nodes[0].Commit {
		t.Fatalf("partitioned nodes: %+v", nodes)
	}
	healed := shot(t, "raft", "pw wp")
	healed.want(t, "partitioned", false)
	for i, n := range value[[]node](t, healed, "nodes") {
		role := "FOLLOWER"
		if i == 2 {
			role = "LEADER"
		}
		if n.Role != role || n.Term != 5 || n.Commit != 129 || n.Log != 129 {
			t.Errorf("healed node %+v", n)
		}
	}
	killed := shot(t, "raft", "kw")
	killed.want(t, "commit_idx", 128)
	if !strings.Contains(killed.Frame, "NO_LEADER") {
		t.Error("write after leader crash should report NO_LEADER")
	}
	elected := shot(t, "raft", "k w")
	elected.want(t, "commit_idx", 129)
	if n := value[[]node](t, elected, "nodes")[1]; n.Role != "LEADER" || n.Term != 5 {
		t.Errorf("election after crash: %+v", n)
	}
	if n := value[[]node](t, shot(t, "raft", "kk"), "nodes")[0]; n.Role != "FOLLOWER" {
		t.Errorf("revived node %+v", n)
	}
	recovered := shot(t, "raft", "kp wkwk p")
	for _, n := range value[[]node](t, recovered, "nodes") {
		if n.Commit != 129 || n.Log != 129 || n.Term != 6 {
			t.Errorf("replica lost a committed write after restart: %+v", n)
		}
	}
}

func TestBBR(t *testing.T) {
	base := shot(t, "bbr", "")
	base.want(t, "bdp_packets", 167)
	base.want(t, "btlbw_mbps", 100)
	deep := shot(t, "bbr", "Q")
	deep.want(t, "queue_capacity_bdp", 8)
	if rtt := value[float64](t, deep, "rtt_ms"); rtt >= 30 {
		t.Errorf("deep BBR RTT = %g ms", rtt)
	}
	other := shot(t, "bbr", "mQ")
	other.want(t, "algorithm", "CUBIC")
	if rtt := value[float64](t, other, "rtt_ms"); rtt < 100 {
		t.Errorf("deep CUBIC RTT = %g ms", rtt)
	}
	bbr := value[float64](t, shot(t, "bbr", "l"), "throughput_mbps")
	loss := shot(t, "bbr", "mlq")
	cubic := value[float64](t, loss, "throughput_mbps")
	if bbr < 90 || cubic < 17 || cubic > 20 {
		t.Errorf("2%% loss delivered BBR %g, CUBIC %g Mbps", bbr, cubic)
	}
	for _, name := range []string{"rtt_history_ms", "throughput_history_mbps"} {
		if history := value[[]float64](t, loss, name); len(history) != 24 || history[0] == history[23] {
			t.Errorf("expected rolling 24 samples for %s, got %v", name, history)
		}
	}
	for _, tc := range []struct {
		keys          string
		mbps, packets int
	}{
		{"+", 120, 200}, {"+-", 100, 167}, {"______", 20, 33}, {"======", 200, 333},
	} {
		s := shot(t, "bbr", tc.keys)
		s.want(t, "btlbw_mbps", tc.mbps)
		s.want(t, "bdp_packets", tc.packets)
	}
	shot(t, "bbr", "qbX+").want(t, "btlbw_mbps", 100)
}

func TestPQC(t *testing.T) {
	initial := shot(t, "ml-kem", "")
	initial.want(t, "ring_value", 1825)
	initial.want(t, "decoded_bit", 1)
	if grid := raster(t, initial); strings.Count(grid, "@") != 1 || !strings.Contains(grid, "0") || !strings.Contains(grid, "1") {
		t.Errorf("plain ring lost the sample or its two decoding zones: %s", grid)
	}
	overflow := shot(t, "pqc", strings.Repeat("+", 9))
	overflow.want(t, "noise", 880)
	overflow.want(t, "decoded_bit", 0)
	if !strings.Contains(overflow.Frame, "LWE NOISE OVERFLOW") {
		t.Error("missing decode error")
	}
	sealed := shot(t, "pqc", "f")
	sealed.want(t, "implicit_reject", true)
	sealed.want(t, "timing_delta_ns", 0)
	sealed.want(t, "fallback_key_hex", "4b0d9493797b329bff261c0d453e8538176d8c29006a29bbb71082b2cec28cd3")
	if value[string](t, sealed, "fallback_key_hex") == value[string](t, shot(t, "pqc", "f+"), "fallback_key_hex") {
		t.Error("changed toy ciphertext produced the same fallback key")
	}
	if !strings.Contains(sealed.Frame, "0.00 ns") {
		t.Error("missing constant modeled time")
	}
	unsealed := shot(t, "pqc", "f++t")
	unsealed.want(t, "implicit_reject", false)
	unsealed.want(t, "timing_delta_ns", 418)
	if !strings.Contains(unsealed.Frame, "CPA ORACLE LEAK") {
		t.Error("missing naive mode outcome")
	}
	wrap := shot(t, "pqc", "b---")
	wrap.want(t, "ring_value", 3249)
	wrap.want(t, "decoded_bit", 0)
}

func TestDecisionCascades(t *testing.T) {
	// Default: Guard ON (8/12 EU PoPs, 0.0% breach), K=3 recovers #3 ams-eu-1 (152 ms) in 0.04 ms (95.7% SLA),
	// 4-column aliasing at 50.0% GBDT / 50.0% 1,840 ms Cloud LLM ($180/10k).
	base := shot(t, "decision-cascades", "")
	base.want(t, "guard_enabled", true)
	base.want(t, "legal_candidates", 8)
	base.want(t, "eu_violations_pct", 0)
	base.want(t, "verifier_depth_k", 3)
	base.want(t, "selected_pop", "ams-eu-1")
	base.want(t, "selected_p99_ms", 152)
	base.want(t, "cascade_latency_ms", 0.04)
	base.want(t, "sla_pass_rate_pct", 95.7)
	base.want(t, "gbdt_accuracy_pct", 50)
	base.want(t, "cloud_llm_accuracy_pct", 50)
	base.want(t, "cloud_llm_latency_ms", 1840)

	// [G] Unguarded -> 28.0% EU residency breach (iad-us-1 118 ms non-EU #0 selected!)
	unguarded := shot(t, "rule-lab-masterclass", "g")
	unguarded.want(t, "guard_enabled", false)
	unguarded.want(t, "legal_candidates", 8)
	unguarded.want(t, "candidate_pool_size", 12)
	unguarded.want(t, "eu_violations_pct", 28)
	unguarded.want(t, "selected_pop", "iad-us-1")
	unguarded.want(t, "selected_rank", 0)
	unguarded.want(t, "route_status", "EU_RESIDENCY_BREACH")
	unguarded.want(t, "window_sla_met", false)

	// [K] / [1..3] Cycle K=3 -> 1 -> 2 -> 3 (65.0% -> 87.8% -> 95.7%)
	k1 := shot(t, "decision-cascades", "k")
	k1.want(t, "verifier_depth_k", 1)
	k1.want(t, "sla_pass_rate_pct", 65)
	k1.want(t, "route_status", "SLA_REFUSED")
	shot(t, "decision-cascades", "2").want(t, "verifier_depth_k", 2)

	k2 := shot(t, "decision-cascades", "kk")
	k2.want(t, "verifier_depth_k", 2)
	k2.want(t, "sla_pass_rate_pct", 87.8)
	k2.want(t, "route_status", "SLA_REFUSED")

	k3 := shot(t, "decision-cascades", "kkk")
	k3.want(t, "verifier_depth_k", 3)
	k3.want(t, "sla_pass_rate_pct", 95.7)
	k3.want(t, "selected_pop", "ams-eu-1")

	// [5] Export 5th column (origin_cache_pop) -> 0.02 ms GBDT snaps 50.0% -> 97.2% at $0!
	fifth := shot(t, "decision-cascades", "5")
	fifth.want(t, "fifth_column_exported", true)
	fifth.want(t, "gbdt_accuracy_pct", 97.2)
	fifth.want(t, "gbdt_latency_ms", 0.02)
	fifth.want(t, "gbdt_cost_per_10k_usd", 0)
	fifth.want(t, "cloud_llm_latency_ms", 1840)
	fifth.want(t, "cloud_llm_cost_10k_usd", 180)

	// [S] Shared 7% outage shock -> K=3 drops 95.7% -> 89.0%
	shock := shot(t, "decision-cascades", "s")
	shock.want(t, "shared_outage_shock", true)
	shock.want(t, "sla_pass_rate_pct", 89)

	// [N] Step traffic windows 1 -> 2 -> 3 -> 4 (regional cut fails closed with 0% EU breach)
	win2 := shot(t, "decision-cascades", "n")
	win2.want(t, "selected_pop", "par-eu-1")
	win2.want(t, "selected_p99_ms", 148)

	win4 := shot(t, "decision-cascades", "nnn")
	win4.want(t, "route_status", "SLA_REFUSED")
	win4.want(t, "eu_violations_pct", 0)

	// [R] Reset restores canonical defaults
	reset := shot(t, "decision-cascades", "gk5snr")
	reset.want(t, "guard_enabled", true)
	reset.want(t, "verifier_depth_k", 3)
	reset.want(t, "fifth_column_exported", false)
	reset.want(t, "selected_pop", "ams-eu-1")
}

func TestFrameGeometry(t *testing.T) {
	for _, tc := range []struct{ slug, keys string }{
		{"decision-cascades", "5s"},
		{"rule-lab-masterclass", "gk"},
		{"tiny-gpu", "ddsstb"}, {"raft", "pw w"}, {"bbr", "mlq+-"}, {"pqc", "f++"},
	} {
		for _, size := range []struct{ cols, width, maxLines int }{
			{112, 108, 30},
			{80, 78, 28},
			{68, 66, 30},
		} {
			frame := run(t, play.Options{Slug: tc.slug, Keys: tc.keys, Once: true, Cols: size.cols})
			if !strings.HasSuffix(frame, "\n") || strings.ContainsAny(frame, "\r") ||
				!strings.Contains(frame, "\x1b[38;2;") || strings.Contains(frame, ansi.AltEnter) {
				t.Fatalf("invalid snapshot output for %s", tc.slug)
			}
			rows := strings.Split(strings.TrimSuffix(frame, "\n"), "\n")
			if len(rows) > size.maxLines {
				t.Errorf("%s/%d has %d lines (want <= %d)", tc.slug, size.cols, len(rows), size.maxLines)
			}
			if (tc.slug == "decision-cascades" || tc.slug == "rule-lab-masterclass") && len(rows) > 24 {
				t.Errorf("%s/%d has %d lines, want <= 24 so 80x24 never scrolls", tc.slug, size.cols, len(rows))
			}
			for i, row := range rows {
				if w := ansi.VisibleWidth(row); w != size.width {
					t.Errorf("%s/%d row %d width %d, want %d", tc.slug, size.cols, i, w, size.width)
				}
				if (tc.slug == "decision-cascades" || tc.slug == "rule-lab-masterclass") && strings.ContainsRune(row, '…') {
					t.Errorf("%s/%d row %d truncated with ellipsis: %q", tc.slug, size.cols, i, row)
				}
			}
		}
	}
	// A pipe terminates after one frame even when Once was omitted.
	frame := run(t, play.Options{Slug: "gpu", Frames: 200})
	if strings.Count(frame, "╭") != 1 {
		t.Error("piped output should contain one complete frame")
	}
}
