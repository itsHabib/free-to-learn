//go:build studio

package studio

import (
	"encoding/json"
	"fmt"
	"math"
)

// A null member from another Ocean event is still an extra field.
// Duplicate keys would make a reading ambiguous.
func oceanMeasurement(d *json.Decoder) string {
	open, err := d.Token()
	if err != nil || open != json.Delim('{') {
		return ""
	}
	fields := map[string]json.RawMessage{}
	for d.More() {
		key, err := d.Token()
		name, ok := key.(string)
		if err != nil || !ok || fields[name] != nil {
			return ""
		}
		var raw json.RawMessage
		if d.Decode(&raw) != nil {
			return ""
		}
		fields[name] = raw
	}
	if end, err := d.Token(); err != nil || end != json.Delim('}') {
		return ""
	}
	// Unmarshal normally treats null as a no-op on a number. Require
	// explicit values because zero can be a valid measurement.
	read := func(name string, dest any) bool {
		v := fields[name]
		delete(fields, name)
		return len(v) > 0 && string(v) != "null" && json.Unmarshal(v, dest) == nil
	}
	var track string
	if !read("track", &track) {
		return ""
	}
	switch track {
	case "probe":
		var ms, xMM, zMM, crossPct int
		if !read("timeMs", &ms) || !read("xMm", &xMM) || !read("zMm", &zMM) ||
			!read("crossPct", &crossPct) || len(fields) != 0 {
			return ""
		}
		return probeMeasurement(ms, xMM, zMM, crossPct)
	case "jump":
		var ms int
		var launch, lane float64
		var point string
		if !read("timeMs", &ms) || !read("launch", &launch) || !read("lane", &lane) ||
			!read("point", &point) || len(fields) != 0 {
			return ""
		}
		return jumpMeasurement(ms, launch, lane, point)
	case "A", "B":
		var step int
		var height, previous float64
		if !read("step", &step) || step < -1 || step > 999999 ||
			!read("heightCm", &height) || height < -20 || height > 100 {
			return ""
		}
		// The initial pause must not spoil the direction of motion.
		if len(fields) == 0 || (len(fields) == 1 && string(fields["previousCm"]) == "null") {
			return fmt.Sprintf("Ocean %s | Step %d | %.2f cm | Paused", track, step, height)
		}
		if !read("previousCm", &previous) || previous < -20 || previous > 100 || len(fields) != 0 {
			return ""
		}
		return fmt.Sprintf("Ocean %s | Step %d | %.2f -> %.2f cm | Change %+.2f cm", track, step, previous, height, height-previous)
	}
	return ""
}

func probeMeasurement(ms, xMM, zMM, crossPct int) string {
	if ms < 0 || ms > 4000 || ms%25 != 0 || xMM < -3000 || xMM > 3000 ||
		zMM < -3000 || zMM > 3000 || crossPct < 0 || crossPct > 100 {
		return ""
	}
	// Mirror scene/waves.mjs at the probe's fixed wavelength and speed.
	const k = 2 * math.Pi / 4
	x, z := float64(xMM)/1000, float64(zMM)/1000
	travel := 2 * (float64(ms) / 1000)
	cross := float64(crossPct) / 100
	swell := math.Sin(k*(x-travel) + math.Pi/2)
	chop := cross * math.Sin(k*(0.86*x+1.32*z-1.24*travel)+3*math.Pi/2)

	// Add before rounding. Hide the sign only when the display would read -0.00.
	cm := func(value float64) float64 {
		height := 0.16 * value * 100
		if math.Abs(height) < 0.005 {
			return 0
		}
		return height
	}
	return fmt.Sprintf("Probe %dms x%.3fm z%.3fm cross %d%% | %+.2f %+.2f | sum %+.2fcm",
		ms, x, z, crossPct, cm(swell), cm(chop), cm(swell+chop))
}

func jumpMeasurement(ms int, launch, lane float64, point string) string {
	// The two sliders use increments of 0.05.
	onStep := func(v float64) bool { return math.Abs(20*v-math.Round(20*v)) < 1e-9 }
	if ms < 0 || ms > 800 || ms%25 != 0 || launch < 2.1 || launch > 3.8 || !onStep(launch) ||
		lane < 0 || lane > 1 || !onStep(lane) || (point != "base" && point != "eye") {
		return ""
	}
	// Mirror Ocean Lab's crossing model. The cursor moves. The decision
	// always samples the underside at 1.60 m, 400 ms into the flight.
	altitude := func(t float64) float64 { return 0.1 + launch*t - 4.9*t*t }
	const tolerance = 1e-9
	landing := 4 * launch / 4.9
	gap := altitude(0.4) - (0.32 + 0.36*lane)
	verdict := "land"
	switch {
	case gap < -tolerance:
		verdict = "clip"
	case landing < 2.48-tolerance:
		verdict = "short"
	case landing > 2.84+tolerance:
		verdict = "long"
	}
	if math.Abs(gap) < tolerance {
		gap = 0
	}
	if point == "eye" {
		gap += 1.35
	}
	t := float64(ms) / 1000
	h := 0.1
	if t < launch/4.9 {
		h = altitude(t)
	}
	return fmt.Sprintf("Jump %dms x%.2fm h%.1fcm | %s@400ms %+.1fcm | return %.2fm | %s",
		ms, min(4*t, landing), h*100, point, gap*100, landing, verdict)
}
