package play

import (
	"fmt"
	"math"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

const (
	baseRTTms     = 20.0
	packetBits    = 1500 * 8
	windowHistory = 24
)

type pipeSample struct {
	throughput, rtt, inflightBDP float64
	peakQueueBDP                 float64
	probing                      bool
}

type bbrSim struct {
	bandwidth   int
	cubic       bool
	loss        bool
	queueBDP    int
	window      int
	phase       int
	sample      pipeSample
	throughputs [windowHistory]float64
	rtts        [windowHistory]float64
}

func newBBR() simulation {
	s := &bbrSim{}
	s.reset()
	return s
}

func (s *bbrSim) reset() {
	*s = bbrSim{bandwidth: 100, queueBDP: 1}
	// Seed both traces with the default path at steady state. Each change
	// then leaves the previous windows visible for a direct comparison.
	for range windowHistory {
		s.nextWindow()
	}
}

func (s *bbrSim) bdp() int {
	return int(math.Round(float64(s.bandwidth) * 1e6 * (baseRTTms / 1000) / packetBits))
}

func (s *bbrSim) algorithm() string {
	if s.cubic {
		return "CUBIC"
	}
	return "BBR"
}

func (s *bbrSim) lossPct() float64 {
	if s.loss {
		return 2
	}
	return 0
}

// Each window models one representative operating point. Peak queue depth
// is distinct from mean queue delay: a sawtooth can touch the drop limit
// without every packet experiencing that maximum wait.
func (s *bbrSim) nextWindow() {
	s.window++
	bw := float64(s.bandwidth)
	if !s.cubic {
		s.sample = pipeSample{
			throughput: .96 * bw, inflightBDP: 1, rtt: baseRTTms * 1.075,
			peakQueueBDP: .325, // standing queue plus one 1.25× bandwidth probe
		}
		if s.loss {
			s.sample.throughput = .93 * bw
		}
		if s.window%8 == 7 {
			s.sample.probing = true
			s.sample.inflightBDP = 1.25
			s.sample.rtt += .25 * baseRTTms
		}
	} else if s.loss {
		// Five multiplicative decreases under random drops reduce a
		// 1.2 BDP window to about 0.20 BDP. Retries reduce useful delivery.
		window := 1.2 * math.Pow(.7, 5)
		s.sample = pipeSample{throughput: .92 * window * bw, inflightBDP: window, rtt: baseRTTms}
	} else {
		capacity := float64(s.queueBDP)
		s.sample = pipeSample{
			throughput: .94 * bw, inflightBDP: 1 + .9375*capacity,
			peakQueueBDP: capacity, rtt: baseRTTms * (1 + .90625*capacity),
		}
	}
	copy(s.throughputs[:], s.throughputs[1:])
	copy(s.rtts[:], s.rtts[1:])
	s.throughputs[windowHistory-1] = s.sample.throughput
	s.rtts[windowHistory-1] = s.sample.rtt
}

func (s *bbrSim) Apply(key KeyEvent) {
	switch key {
	case 'r':
		s.reset()
		return
	case 'm':
		s.cubic = !s.cubic
	case 'q', 'b':
		if s.queueBDP == 1 {
			s.queueBDP = 8
		} else {
			s.queueBDP = 1
		}
	case '+', '=':
		s.bandwidth = min(200, s.bandwidth+20)
	case '-', '_':
		s.bandwidth = max(20, s.bandwidth-20)
	case 'l':
		s.loss = !s.loss
	case ' ':
		// Sample the next round trip with the current controls.
	default:
		return
	}
	s.nextWindow()
}

func (s *bbrSim) Tick60fps() {
	s.phase = (s.phase + 1) % 36
	if s.phase%12 == 0 {
		s.nextWindow()
	}
}

func (s *bbrSim) Telemetry() map[string]any {
	bdp := s.bdp()
	return map[string]any{
		"algorithm": s.algorithm(), "btlbw_mbps": s.bandwidth, "rtprop_ms": baseRTTms,
		"bdp_packets": bdp, "queue_capacity_bdp": s.queueBDP, "queue_capacity_packets": s.queueBDP * bdp,
		"loss_pct": s.lossPct(), "inflight_packets": int(math.Round(s.sample.inflightBDP * float64(bdp))),
		"inflight_bdp": s.sample.inflightBDP, "peak_queue_pct": 100 * s.sample.peakQueueBDP / float64(s.queueBDP),
		"throughput_mbps": s.sample.throughput, "rtt_ms": s.sample.rtt, "probing": s.sample.probing,
		"throughput_history_mbps": s.throughputs, "rtt_history_ms": s.rtts,
	}
}

func (s *bbrSim) Rows(width int, _ bool) []string {
	name, rule := s.algorithm(), "pace to bandwidth × propagation delay"
	if s.cubic {
		rule = "grow the window until a packet drops"
	}
	pulse := [...]string{"●━━▶", "━●━▶", "━━●▶"}[s.phase/12]
	capacity := s.queueBDP * s.bdp()
	peak := int(math.Round(float64(s.bdp()) * s.sample.peakQueueBDP))
	peakPct := 100 * s.sample.peakQueueBDP / float64(s.queueBDP)
	color := emerald
	if peakPct == 100 || s.cubic && s.loss {
		color = amber
	}
	mode := ansi.Pill(name, dark, color)
	rows := []string{
		mode + "  " + rule,
		"",
		fmt.Sprintf("Sender %s Router %s ━━▶ Receiver", pulse,
			ansi.Bar(peak, capacity, max(1, min(24, width-32)), color, border)),
		fmt.Sprintf("Link  %d Mbps · base RTT %.0f ms", s.bandwidth, baseRTTms),
		fmt.Sprintf("Bandwidth × delay (BDP)  %d packets of 1500 B", s.bdp()),
		fmt.Sprintf("Queue limit  %d× BDP · peak fill %d/%d (%.0f%%)", s.queueBDP, peak, capacity, peakPct),
		fmt.Sprintf("In flight  %.2f× BDP · random loss %.1f%%", s.sample.inflightBDP, s.lossPct()),
		"",
		fmt.Sprintf("Throughput  %s  %5.1f Mbps", ansi.Sparkline(s.throughputs[:], emerald), s.sample.throughput),
		fmt.Sprintf("RTT         %s  %5.1f ms", ansi.Sparkline(s.rtts[:], cyan), s.sample.rtt),
	}
	var status string
	switch {
	case s.cubic && s.loss:
		status = "Random drops cut the window by 30% each time."
	case s.cubic && s.queueBDP == 8:
		status = "CRITICAL BUFFERBLOAT · packets wait behind the queue."
		color = crimson
	case s.cubic:
		status = "Queue overflow signals the sender to slow down."
	case s.sample.probing:
		status = "ProbeBW · one round trip at 1.25× the usual window."
	case s.loss:
		status = "Random drops leave the bandwidth estimate intact."
	default:
		status = "Pacing keeps the standing queue short."
	}
	return append(rows, ansi.Color(color)+status+ansi.Reset)
}
