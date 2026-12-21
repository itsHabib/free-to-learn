//go:build studio

package studio

import (
	"bytes"
	"strings"
	"testing"
)

func TestOceanProbe(t *testing.T) {
	var out bytes.Buffer
	p := &player{host: host, out: &out, lab: "ocean"}
	// Reference heights from Ocean Lab's scene/waves.mjs surface, sampled
	// at the selected cross percentage and again with Wave 2 turned off.
	for _, tc := range []struct{ body, want string }{
		{`{"track":"probe","timeMs":0,"xMm":0,"zMm":0,"crossPct":100}`,
			"Probe 0ms x0.000m z0.000m cross 100% | +16.00 -16.00 | sum +0.00cm"},
		{`{"track":"probe","timeMs":500,"xMm":0,"zMm":0,"crossPct":100}`,
			"Probe 500ms x0.000m z0.000m cross 100% | +0.00 +5.89 | sum +5.89cm"},
		{`{"track":"probe","timeMs":1500,"xMm":0,"zMm":0,"crossPct":0}`,
			"Probe 1500ms x0.000m z0.000m cross 0% | +0.00 +0.00 | sum +0.00cm"},
		{`{"track":"probe","timeMs":4000,"xMm":-3000,"zMm":3000,"crossPct":100}`,
			"Probe 4000ms x-3.000m z3.000m cross 100% | +0.00 -10.58 | sum -10.58cm"},
		{`{"track":"probe","timeMs":4000,"xMm":3000,"zMm":-3000,"crossPct":100}`,
			"Probe 4000ms x3.000m z-3.000m cross 100% | +0.00 -7.26 | sum -7.26cm"},
		// Round only after adding the waves. Neither a tiny component nor
		// a near cancellation should display as -0.00.
		{`{"timeMs":3725,"xMm":-1120,"zMm":-2451,"crossPct":100,"track":"probe"}`,
			"Probe 3725ms x-1.120m z-2.451m cross 100% | +10.00 +10.13 | sum +20.14cm"},
		{`{"track":"probe","timeMs":3725,"xMm":1713,"zMm":-2451,"crossPct":100}`,
			"Probe 3725ms x1.713m z-2.451m cross 100% | -14.65 +0.00 | sum -14.66cm"},
		{`{"track":"probe","timeMs":3725,"xMm":-1742,"zMm":-2985,"crossPct":61}`,
			"Probe 3725ms x-1.742m z-2.985m cross 61% | -4.75 +4.75 | sum +0.00cm"},
		{`{"track":"probe","timeMs":775,"xMm":2222,"zMm":-1212,"crossPct":81}`,
			"Probe 775ms x2.222m z-1.212m cross 81% | +7.88 +10.61 | sum +18.50cm"},
	} {
		out.Reset()
		w := request(p, "POST", "/__ftl/measure", tc.body)
		if w.Code != 204 || out.String() != tc.want+"\n" || len(tc.want) > 72 {
			t.Errorf("%s = %d %q, want %q", tc.body, w.Code, out.String(), tc.want)
		}
	}
}

func TestRejectInvalidProbe(t *testing.T) {
	var out bytes.Buffer
	p := &player{host: host, out: &out, lab: "ocean"}
	const sample = `{"track":"probe","timeMs":250,"xMm":123,"zMm":-456,"crossPct":78}`
	for _, tc := range [][2]string{
		{"250", "-25"}, {"250", "4025"}, {"250", "251"}, {"250", "250.5"},
		{"123", "-3001"}, {"123", "3001"}, {"123", "1.2"}, {"123", `"0"`},
		{"-456", "-3001"}, {"-456", "3001"}, {"-456", "-0.5"}, {"-456", "true"},
		{"78", "-1"}, {"78", "101"}, {"78", "0.5"}, {"78", "1e999"},
		{"250", "null"}, {"123", "null"}, {"-456", "null"}, {"78", "null"},
		{`"timeMs":250,`, ""}, {`"xMm":123,`, ""}, {`"zMm":-456,`, ""}, {`,"crossPct":78`, ""},
		{"xMm", "Xmm"}, {"probe", "Probe"}, {"probe", "jump"},
		{"}", `,"xMm":123}`}, {"}", `,"track":"probe"}`}, {"}", `,"point":null}`},
		{"}", `,"heightCm":16}`}, {"}", `,"other":null}`}, {"}", "}{}"},
	} {
		out.Reset()
		body := strings.Replace(sample, tc[0], tc[1], 1)
		if w := request(p, "POST", "/__ftl/measure", body); w.Code != 400 || out.Len() != 0 {
			t.Errorf("unexpected probe output for %q: %d %q", body, w.Code, out.String())
		}
	}
}
