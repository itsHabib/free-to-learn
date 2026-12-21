//go:build studio

package studio

import (
	"bytes"
	"mime"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const host = "127.0.0.1:42870"
const origin = "http://" + host

func openRoot(t *testing.T, dir string) *os.Root {
	t.Helper()
	root, err := os.OpenRoot(dir)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { root.Close() })
	return root
}

func save(t *testing.T, name, body string) {
	t.Helper()
	if err := os.WriteFile(name, []byte(body), 0600); err != nil {
		t.Fatal(err)
	}
}

func request(p *player, method, path, body string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, origin+path, strings.NewReader(body))
	if method == "POST" {
		r.Header.Set("Origin", origin)
		r.Header.Set("Content-Type", "application/json")
	}
	w := httptest.NewRecorder()
	p.ServeHTTP(w, r)
	return w
}

func TestLabFilesAndSeparateEdits(t *testing.T) {
	dir := t.TempDir()
	save(t, filepath.Join(dir, "index.html"), "<h1>Replay</h1>")
	if err := os.Mkdir(filepath.Join(dir, "scene"), 0700); err != nil {
		t.Fatal(err)
	}
	save(t, filepath.Join(dir, "scene", "view.mjs"), "export const height=10")
	save(t, filepath.Join(dir, ".notes.txt"), "private")
	save(t, filepath.Join(dir, "helper.go"), "source")
	p := &player{host: host, lab: "ocean", root: openRoot(t, dir)}
	if w := request(p, "GET", "/?ftl=1", ""); w.Code != 200 || w.Body.String() != "<h1>Replay</h1>" || !strings.Contains(w.Header().Get("Content-Security-Policy"), "script-src 'self';") {
		t.Fatalf("page %d %s %v", w.Code, w.Body, w.Header())
	}
	if w := request(p, "GET", "/scene/view.mjs", ""); w.Code != 200 || w.Header().Get("Content-Type") != "text/javascript" {
		t.Fatal(w)
	}
	if w := request(p, "GET", "/__ftl/experiment", ""); w.Code != 204 {
		t.Fatal(w)
	}
	edits := t.TempDir()
	file := filepath.Join(edits, "experiment.json")
	p.edits = openRoot(t, edits)
	// A save can transiently produce an empty or incomplete file. The next
	// successful request must see the new contents after an atomic replacement.
	for _, tc := range []struct {
		body string
		code int
	}{
		{`{"launch":2.45,"lane":0,"point":"base"}` + "\r\n", 200},
		{"", 422}, {"{}", 200}, {"[{}]", 422}, {"null", 422}, {"{", 422},
		{"{\"frame\":3}", 200}, {"{}{}", 422}, {"\ufeff{\"frame\":4}", 200},
		{strings.Repeat(" ", 65536) + "{}", 422},
	} {
		save(t, file, tc.body)
		w := request(p, "GET", "/__ftl/experiment", "")
		if w.Code != tc.code || w.Code == 200 && w.Body.String() != strings.TrimPrefix(tc.body, "\ufeff") {
			t.Errorf("%d byte edit: %d %q", len(tc.body), w.Code, w.Body)
		}
	}
	if err := os.Symlink(file, filepath.Join(dir, "external.json")); err != nil {
		t.Log("symlinks unavailable:", err)
	}
	for _, name := range []string{"/scene/", "/.notes.txt", "/helper.go", "/../experiment.json", "/%2e%2e/experiment.json", "/external.json", "/experiment.json", "/scene%5Cview.mjs", "//index.html"} {
		if w := request(p, "GET", name, ""); w.Code != 404 {
			t.Errorf("%s %d", name, w.Code)
		}
	}
	if w := request(p, "POST", "/index.html", "edit"); w.Code != 405 {
		t.Fatal(w)
	}
}

func TestMeasurementContract(t *testing.T) {
	var out bytes.Buffer
	p := &player{host: host, out: &out}
	const ocean = `{"track":"B","step":1,"heightCm":10,"previousCm":2}`
	const workshop = `{"step":2,"solved":2,"total":3,"questions":1}`
	for _, tc := range []struct{ lab, body, want string }{
		{"ocean", ocean, "Ocean B | Step 1 | 2.00 -> 10.00 cm | Change +8.00 cm"},
		{"ocean", `{"track":"A","step":0,"heightCm":10,"previousCm":null}`, "Ocean A | Step 0 | 10.00 cm | Paused"},
		{"ocean", `{"track":"A","step":-1,"heightCm":-20,"previousCm":100}`, "Ocean A | Step -1 | 100.00 -> -20.00 cm | Change -120.00 cm"},
		{"ocean", `{"track":"A","step":-2,"heightCm":-20,"previousCm":100}`, ""},
		{"ocean", `{"track":"A","step":0,"heightCm":-20.1,"previousCm":100}`, ""},
		{"ocean", `{"track":"A","step":0,"heightCm":0,"previousCm":100.01}`, ""},
		{"ocean", `{"track":"A","step":0,"heightCm":0,"previousCm":18}`, "Ocean A | Step 0 | 18.00 -> 0.00 cm | Change -18.00 cm"},
		{"workshop", workshop, "Workshop | Step 2 | 2/3 solved | Questions 1"},
		{"workshop", `{"step":2,"solved":4,"total":3,"questions":0}`, ""},
		{"workshop", `{"step":2,"solved":1,"total":3}`, ""},
		{"workshop", ocean, ""},
		{"living-coast", ocean, ""},
		{"ocean", workshop, ""},
		{"ocean", strings.ReplaceAll(ocean, "B", "B\\n"), ""},
		{"ocean", strings.ReplaceAll(ocean, "10", "1e300"), ""},
		{"ocean", strings.ReplaceAll(ocean, "10", "null"), ""},
		{"ocean", strings.ReplaceAll(ocean, "10", "1e1000"), ""},
		{"ocean", strings.ReplaceAll(ocean, "10", "10,\"extra\":1"), ""},
		{"ocean", ocean + "{}", ""},
		{"ocean", ocean + strings.Repeat(" ", 513), ""},
	} {
		p.lab = tc.lab
		out.Reset()
		w := request(p, http.MethodPost, "/__ftl/measure", tc.body)
		if (tc.want != "" && w.Code != 204) || (tc.want == "" && w.Code != 400) || strings.TrimSpace(out.String()) != tc.want {
			t.Errorf("%s %.90q => %d %q", tc.lab, tc.body, w.Code, out.String())
		}
	}
	for _, v := range []struct {
		origin, host, kind string
		code               int
	}{
		{"", host, "application/json", 403},
		{"http://localhost:42870", host, "application/json", 403},
		{origin, "other:42870", "application/json", 403},
		{origin, host, "text/plain", 415},
	} {
		r := httptest.NewRequest("POST", origin+"/__ftl/measure", strings.NewReader(ocean))
		r.Host = v.host
		r.Header.Set("Origin", v.origin)
		r.Header.Set("Content-Type", v.kind)
		w := httptest.NewRecorder()
		p.ServeHTTP(w, r)
		if w.Code != v.code {
			t.Fatal(w)
		}
	}
}

func TestOceanJump(t *testing.T) {
	var out bytes.Buffer
	p := &player{host: host, out: &out, lab: "ocean"}
	const sample = `{"track":"jump","timeMs":400,"launch":2.45,"lane":0,"point":"base"}`
	for _, tc := range []struct{ body, want string }{
		{sample, "Jump 400ms x1.60m h29.6cm | base@400ms -2.4cm | return 2.00m | clip"},
		{strings.Replace(sample, "base", "eye", 1), "Jump 400ms x1.60m h29.6cm | eye@400ms +132.6cm | return 2.00m | clip"},
		{`{"track":"jump","timeMs":800,"launch":3.2,"lane":1,"point":"base"}`, "Jump 800ms x2.61m h10.0cm | base@400ms -8.4cm | return 2.61m | clip"},
		{`{"track":"jump","timeMs":0,"launch":3.2,"lane":0,"point":"base"}`, "Jump 0ms x0.00m h10.0cm | base@400ms +27.6cm | return 2.61m | land"},
		{`{"track":"jump","timeMs":500,"launch":2.6,"lane":0.1,"point":"base"}`, "Jump 500ms x2.00m h17.5cm | base@400ms +0.0cm | return 2.12m | short"},
		{`{"track":"jump","timeMs":800,"launch":3.8,"lane":1,"point":"eye"}`, "Jump 800ms x3.10m h10.0cm | eye@400ms +150.6cm | return 3.10m | long"},
	} {
		out.Reset()
		w := request(p, "POST", "/__ftl/measure", tc.body)
		if w.Code != 204 || strings.TrimSpace(out.String()) != tc.want {
			t.Errorf("%s = %d %q, want %q", tc.body, w.Code, out.String(), tc.want)
		}
	}
	for _, tc := range [][2]string{
		{"400", "401"}, {"400", "-25"}, {"400", "825"}, {"400", "400.5"}, {"400", "null"},
		{"2.45", "2.05"}, {"2.45", "3.85"}, {"2.45", "2.451"}, {"2.45", "1e999"},
		{`"lane":0`, `"lane":1.05`}, {`"lane":0`, `"lane":-0.05`}, {`"lane":0`, `"lane":0.001`},
		{`"lane":0`, `"lane":null`}, {`"lane":0,`, ""}, {"lane", "Lane"}, {"base", `eye\n`},
		{"jump", "A"}, {"jump", "Jump"}, {`"base"`, "null"}, {`"base"`, `"eye","point":"base"`},
		{"}", `,"previousCm":null}`}, {"}", `,"step":0,"heightCm":10}`},
	} {
		out.Reset()
		body := strings.Replace(sample, tc[0], tc[1], 1)
		if w := request(p, "POST", "/__ftl/measure", body); w.Code != 400 || out.Len() != 0 {
			t.Errorf("unexpected jump output for %q: %d %q", body, w.Code, out.String())
		}
	}
}

func TestProjectDownloads(t *testing.T) {
	dir := t.TempDir()
	folder := filepath.Join(dir, "guides")
	if err := os.Mkdir(folder, 0700); err != nil {
		t.Fatal(err)
	}
	p := &player{lab: "workshop", host: host, root: openRoot(t, dir)}
	for _, tc := range []struct{ name, kind, body string }{
		{"workshop.py", "text/plain", "print('first editor')\n"},
		{"workshop.ipynb", "application/x-ipynb+json", `{"cells":[],"nbformat":4}`},
		{"Learner project.zip", "application/zip", "PK\x03\x04\x00\x01"},
	} {
		save(t, filepath.Join(folder, tc.name), tc.body)
		path := "/guides/" + url.PathEscape(tc.name)
		for _, method := range []string{"GET", "HEAD"} {
			w := request(p, method, path, "")
			disposition, params, err := mime.ParseMediaType(w.Header().Get("Content-Disposition"))
			if w.Code != 200 || err != nil || disposition != "attachment" || params["filename"] != tc.name ||
				w.Header().Get("Content-Type") != tc.kind || w.Header().Get("X-Content-Type-Options") != "nosniff" {
				t.Errorf("%s %s: %d %v", method, path, w.Code, w.Header())
			}
			want := tc.body
			if method == "HEAD" {
				want = ""
			}
			if w.Body.String() != want {
				t.Errorf("%s %s: unexpected download bytes", method, path)
			}
		}
		if w := request(p, "POST", path, "replace"); w.Code != 405 {
			t.Errorf("POST %s: %d", path, w.Code)
		}
	}
	save(t, filepath.Join(folder, "lesson.html"), "<!doctype html>")
	if w := request(p, "GET", "/guides/lesson.html", ""); w.Code != 200 || w.Header().Get("Content-Disposition") != "" {
		t.Fatal("guides must open inline")
	}
	for _, path := range []string{"/guides/../guides/workshop.py", "/guides/.draft.zip", "/missing.ipynb"} {
		if w := request(p, "GET", path, ""); w.Code != 404 || w.Header().Get("Content-Disposition") != "" {
			t.Errorf("%s: %d %v", path, w.Code, w.Header())
		}
	}
}

func TestPrintableAndAudioAssetTypes(t *testing.T) {
	dir := t.TempDir()
	p := &player{lab: "kids", host: host, root: openRoot(t, dir)}
	for _, tc := range []struct {
		name, kind, body string
	}{
		{"paper-en.pdf", "application/pdf", "%PDF-1.7\n"},
		{"voice-bank.m4a", "audio/mp4", "\x00\x00\x00\x18ftypM4A "},
		{"episode-en.srt", "text/plain; charset=utf-8", "1\n00:00:00,000 --> 00:00:02,000\nHi!\n"},
	} {
		save(t, filepath.Join(dir, tc.name), tc.body)
		for _, method := range []string{"GET", "HEAD"} {
			w := request(p, method, "/"+tc.name, "")
			if w.Code != 200 || w.Header().Get("Content-Type") != tc.kind || w.Header().Get("X-Content-Type-Options") != "nosniff" || w.Header().Get("Content-Disposition") != "" {
				t.Fatalf("%s /%s: %d %v", method, tc.name, w.Code, w.Header())
			}
			if method == "GET" && w.Body.String() != tc.body {
				t.Fatalf("GET /%s body = %q, want %q", tc.name, w.Body.String(), tc.body)
			}
		}
	}
}

func TestPracticeRunnerIsTheOnlyFrame(t *testing.T) {
	dir := t.TempDir()
	for _, folder := range []string{"practice", "nested/practice"} {
		if err := os.MkdirAll(filepath.Join(dir, folder), 0700); err != nil {
			t.Fatal(err)
		}
	}
	const runner = "practice/runner.html"
	p := &player{lab: "ocean", host: host, root: openRoot(t, dir)}
	if w := request(p, "GET", "/"+runner, ""); w.Code != 404 || w.Header().Get("Content-Security-Policy") != policy {
		t.Fatal("missing frames must use the default policy")
	}
	for _, name := range []string{"index.html", "runner.html", "practice/index.html", "practice/runner.js", "nested/practice/runner.html", runner} {
		save(t, filepath.Join(dir, name), "<html></html>")
		w := request(p, "GET", "/"+name, "")
		got := w.Header().Get("Content-Security-Policy")
		if w.Code != 200 {
			t.Fatalf("%s status %d", name, w.Code)
		}
		if name != runner {
			if got != policy || !strings.Contains(got, "frame-ancestors 'none'") || !strings.Contains(got, "worker-src 'self'") {
				t.Errorf("unexpected frame policy for %s", name)
			}
			continue
		}
		for _, directive := range []string{"default-src 'none'", "script-src 'sha256-", "worker-src blob:", "connect-src 'none'", "frame-ancestors 'self'", "sandbox allow-scripts"} {
			if !strings.Contains(got, directive) {
				t.Errorf("missing %s in %s", directive, got)
			}
		}
		for _, forbidden := range []string{"allow-same-origin", "unsafe-inline", "unsafe-eval", "allow-popups", "allow-top-navigation"} {
			if strings.Contains(got, forbidden) {
				t.Errorf("runner policy allows %s", forbidden)
			}
		}
	}
}
