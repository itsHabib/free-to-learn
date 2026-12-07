package play

import (
	"crypto/sha3"
	"encoding/binary"
	"encoding/hex"
	"fmt"
	"math"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

// ML-KEM's encoded one is round(q/2). The playground follows a single
// coefficient through modular addition and nearest-bit decoding.
const (
	ringQ     = 3329
	bitCenter = (ringQ + 1) / 2
	bitRadius = ringQ / 4
)

type pqcSim struct {
	message, noise int
	tampered, fo   bool
	phase          int
}

func defaultPQC() pqcSim { return pqcSim{message: 1, noise: 160, fo: true} }

func newPQC() simulation {
	s := defaultPQC()
	return &s
}

func (s *pqcSim) Apply(key KeyEvent) {
	switch key {
	case '+', '=':
		s.noise = min(1040, s.noise+80)
	case '-', '_':
		s.noise = max(-1040, s.noise-80)
	case 'f':
		s.tampered = !s.tampered
	case 't':
		s.fo = !s.fo
	case 'b':
		s.message = 1 - s.message
	case 'r':
		*s = defaultPQC()
	}
}

func (s *pqcSim) Tick60fps() { s.phase = (s.phase + 1) % 60 }

func decodeRing(w int) (bit, dist int) {
	delta := max(w-bitCenter, bitCenter-w)
	dist = min(delta, ringQ-delta)
	if dist <= bitRadius {
		bit = 1
	}
	return bit, dist
}

type pqcResult struct {
	w, bit, distance int
	timingDeltaNS    float64
	status, detail   string
	fallbackKey      string
}

func (s *pqcSim) sample() pqcResult {
	shift := 0
	if s.tampered {
		shift = 920
	}
	encoded := (bitCenter*s.message + s.noise + ringQ) % ringQ
	w := (encoded + shift) % ringQ
	bit, distance := decodeRing(w)
	r := pqcResult{w: w, bit: bit, distance: distance}
	switch {
	case s.tampered && s.fo:
		// The toy ciphertext is a two-byte big-endian word. Its low 12 bits
		// store the original noisy residue, and F flips its high bit.
		const demoSeed = "ftl/play/public-demo-seed/v1"
		input := binary.BigEndian.AppendUint16([]byte(demoSeed), uint16(encoded)^0x8000)
		digest := sha3.Sum256(input)
		r.fallbackKey = hex.EncodeToString(digest[:])
		r.status = "✓ CCA2 SEALED · constant-time implicit reject"
		r.detail = "Toy K = SHA3-256(z || c′) = " + r.fallbackKey[:16] + "…"
	case s.tampered:
		r.status = "✗ CPA ORACLE LEAK"
		r.detail = fmt.Sprintf("Raw bit %d is exposed on a different timing path.", bit)
		r.timingDeltaNS = 418
	case bit != s.message:
		r.status = "✗ LWE NOISE OVERFLOW · bit flip"
		r.detail = "Noise exceeds the 832-step decoding margin."
	default:
		r.status = "✓ Bit recovered"
		r.detail = "The sample is inside the original bit's arc."
	}
	return r
}

// Residues increase clockwise from twelve o'clock. The cursor uses the
// inverse of atan2(dx, -dy), the same coordinate mapping as the arc colors.
func (s *pqcSim) ring(r pqcResult) [][]ansi.RGB {
	const center, radius = 7.5, 6.4
	grid := make([][]ansi.RGB, 16)
	for y := range grid {
		grid[y] = make([]ansi.RGB, 16)
		for x := range grid[y] {
			dx, dy := float64(x)-center, float64(y)-center
			color := dark
			if math.Abs(math.Hypot(dx, dy)-radius) < 0.85 {
				residue := int(math.Round(math.Atan2(dx, -dy) * ringQ / (2 * math.Pi)))
				bit, _ := decodeRing((residue + ringQ) % ringQ)
				color = violet
				if bit == 1 {
					color = emerald
				}
			}
			// Radial dashes mark 832 (right) and 2497 (left).
			if y == 8 && (x == 0 || x == 2 || x == 4 || x == 11 || x == 13 || x == 15) {
				color = muted
			}
			grid[y][x] = color
		}
	}
	angle := 2 * math.Pi * float64(r.w) / ringQ
	x := int(math.Round(center + radius*math.Sin(angle)))
	y := int(math.Round(center - radius*math.Cos(angle)))
	cursor := white
	if s.tampered || s.message != r.bit {
		cursor = crimson
		if s.phase >= 30 {
			cursor = ansi.RGB{R: 190, G: 52, B: 82}
		}
	} else if s.phase >= 30 {
		cursor = amber
	}
	grid[y][x] = cursor
	return grid
}

func pqcPixel(color ansi.RGB) byte {
	switch color {
	case violet:
		return '0'
	case emerald:
		return '1'
	case muted:
		return '-'
	case dark:
		return '.'
	default:
		return '@'
	}
}

func (s *pqcSim) Rows(width int, plain bool) []string {
	r := s.sample()
	mode := "Fujisaki-Okamoto CCA2"
	if !s.fo {
		mode = "Naive CPA"
	}
	ciphertext := "unchanged"
	if s.tampered {
		ciphertext = "bit flipped · shift +920"
	}
	color := emerald
	if (s.tampered && !s.fo) || (!s.tampered && r.bit != s.message) {
		color = crimson
	}
	timing := "0.00 ns"
	if r.timingDeltaNS > 0 {
		timing = fmt.Sprintf("%+.1f ns", r.timingDeltaNS)
	}
	legend := ansi.Color(violet) + "■ Bit 0   " + ansi.Color(emerald) + "■ Bit 1   " + ansi.Color(muted) + "┄ Cuts 832 / 2497" + ansi.Reset
	if plain {
		legend = "0/1 bit arcs   - cuts 832 / 2497   @ sample"
	}
	rows := []string{
		"Ring q=3329   ·   0 top, ⌊q/2⌋ = 1665 bottom",
		legend,
		fmt.Sprintf("Sent %d   ·   encoded %d   ·   noise e=%+d", s.message, s.message*bitCenter, s.noise),
		fmt.Sprintf("Sample w=%d   ·   decoded bit m′=%d", r.w, r.bit),
		fmt.Sprintf("Distance to 1665   %d   ·   threshold 832", r.distance),
		"Ciphertext   " + ciphertext,
		"Decapsulation   " + mode,
	}
	if s.fo && s.tampered {
		rows = append(rows, "Re-encryption check   Enc(pk, m′; r′) ≠ c′")
	}
	rows = append(rows,
		ansi.Color(color)+r.status+ansi.Reset,
		r.detail,
		"Modeled timing Δ   "+timing,
	)
	return canvasRows(gridRows(s.ring(r), plain, pqcPixel), rows, width)
}

func (s *pqcSim) Telemetry() map[string]any {
	r := s.sample()
	flipped := 0
	if s.tampered {
		flipped = 1
	}
	telemetry := map[string]any{
		"modulus": ringQ, "message_bit": s.message, "noise": s.noise,
		"ring_value": r.w, "decoded_bit": r.bit, "distance_to_one": r.distance,
		"tampered": s.tampered, "flipped_bits": flipped, "fo_cca2": s.fo,
		"implicit_reject": s.tampered && s.fo, "timing_delta_ns": r.timingDeltaNS,
		"status": r.status,
	}
	if r.fallbackKey != "" {
		telemetry["fallback_key_hex"] = r.fallbackKey
	}
	return telemetry
}
