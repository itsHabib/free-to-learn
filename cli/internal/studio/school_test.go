//go:build studio

package studio

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestSchoolDeepLinksAndLocalFiles(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "Night school")
	base := filepath.Join(dir, "School")
	files := schoolIndex{}
	page := func(name string, scripts ...string) {
		t.Helper()
		full := filepath.Join(base, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(full), 0700); err != nil {
			t.Fatal(err)
		}
		save(t, full, name)
		files[name] = scripts
	}
	for _, entry := range schoolPages {
		name, _, _ := strings.Cut(entry, "#")
		page(name)
	}
	hash := sha256.Sum256([]byte("show()"))
	digest := base64.StdEncoding.EncodeToString(hash[:])
	page("Start.html", digest)
	page("examples/edited/dial.html", digest)
	page("interface-studio/practice/runner.html")
	page("labs/workshop/practice/runner.html")
	page("labs/ocean/parts/drawing.js")
	page("labs/workshop/post/sorter.ipynb")
	page("parade/Night-Parade.html")
	page("updraft/Updraft.html")
	content, err := json.Marshal(files)
	if err != nil {
		t.Fatal(err)
	}
	save(t, filepath.Join(base, "ftl-files.json"), string(content))
	save(t, filepath.Join(base, "my-notes.txt"), "unlisted")
	save(t, filepath.Join(dir, "meeting.txt"), "unlisted")
	for lab, anchor := range map[string]string{"git": "git", "jobs": "jobs", "soundcheck": "dispatch"} {
		if got := schoolPages[lab]; got != "Start.html#"+anchor {
			t.Errorf("play %s opens %q, want Start.html#%s", lab, got, anchor)
		}
	}
	for lab, entry := range schoolPages {
		pkg, err := openEdition(dir, lab, false)
		if err != nil {
			t.Fatal(lab, err)
		}
		if lab == "school" {
			entry = ""
		}
		pkg.root.Close()
		if pkg.port != ports["school"] || pkg.start != entry {
			t.Errorf("inconsistent origin or entry for %s", lab)
		}
	}
	pkg, err := openEdition(dir, "school", false)
	if err != nil {
		t.Fatal(err)
	}
	defer pkg.root.Close()
	p := &player{host: host, root: pkg.root, files: pkg.files}
	for _, name := range []string{"/my-notes.txt", "/meeting.txt", "/ftl-files.json", "/library/../index.html", "/missing/", "/School/index.html"} {
		if w := request(p, "GET", name, ""); w.Code != 404 {
			t.Errorf("unexpected page %q status %d", name, w.Code)
		}
	}
	for _, name := range []string{"/", "/examples/", "/Start.html", "/examples/edited/dial.html", "/interface-studio/practice/runner.html", "/labs/workshop/practice/runner.html", "/labs/workshop/post/sorter.ipynb", "/parade/Night-Parade.html", "/parade/index.html", "/updraft/index.html", "/updraft/Updraft.html"} {
		w := request(p, "GET", name, "")
		if w.Code != 200 {
			t.Errorf("missing %q status %d", name, w.Code)
			continue
		}
		csp := w.Header().Get("Content-Security-Policy")
		switch name {
		case "/Start.html", "/examples/edited/dial.html":
			if !strings.Contains(csp, "'sha256-"+digest+"'") || strings.Contains(csp, "script-src 'self' 'unsafe-inline'") || strings.Contains(csp, "frame-ancestors 'self'") != strings.HasPrefix(name, "/examples/") {
				t.Errorf("policy for %s: %s", name, csp)
			}
		case "/parade/index.html", "/updraft/index.html":
			if w.Header().Get("Content-Disposition") != "" {
				t.Error("show the studio workshop in the player")
			}
		case "/labs/workshop/post/sorter.ipynb", "/parade/Night-Parade.html", "/updraft/Updraft.html":
			if !strings.HasPrefix(w.Header().Get("Content-Disposition"), "attachment") {
				t.Errorf("serve %q as a download", name)
			}
		case "/interface-studio/practice/runner.html", "/labs/workshop/practice/runner.html":
			if csp != runnerPolicy {
				t.Errorf("sandbox missing for %s", name)
			}
		default:
			if csp != policy {
				t.Errorf("wrong default for %s", name)
			}
		}
	}

	isolated, err := openEdition(dir, "ocean", true)
	if err != nil {
		t.Fatal(err)
	}
	defer isolated.root.Close()
	p = &player{host: host, root: isolated.root, files: isolated.files}
	if isolated.port != ports["ocean"] || request(p, "GET", "/parts/drawing.js", "").Code != 200 || request(p, "GET", "/Start.html", "").Code != 404 {
		t.Error("a user-selected experiment must stay inside Ocean")
	}
	for _, raw := range []string{"{}", `{"index.html":[],"../other.html":[]}`, `{"index.html":["'" ]}`, `{"index.html":[],"ftl-files.json":[]}`} {
		save(t, filepath.Join(base, "ftl-files.json"), raw)
		if bad, err := openEdition(dir, "school", false); err == nil {
			bad.root.Close()
			t.Errorf("accepted damaged file list %q", raw)
		}
	}
}

func TestLibraryCheckerIsolation(t *testing.T) {
	w := schoolPolicy("library/courses/raft-consensus-lab/rule-worker.js", nil)
	if !strings.Contains(w, "connect-src 'none'") || !strings.Contains(w, "worker-src 'none'") || !strings.Contains(w, "script-src 'unsafe-eval'") {
		t.Error(w)
	}
	for _, name := range []string{"library/courses/raft-consensus-lab/index.html", "lab/rule-worker.js", "examples/edited/demo.html"} {
		if strings.Contains(schoolPolicy(name, nil), "'unsafe-eval'") {
			t.Error("worker settings applied to " + name)
		}
	}
}

func TestAlgoWingRoutesAssetsAndCSP(t *testing.T) {
	wantPages := map[string]string{
		"algo":          "algo/index.html",
		"kids":          "algo/kids/index.html",
		"river":         "algo/river/index.html",
		"arena":         "algo/arena/index.html",
		"algo-thinking": "algo/thinking/index.html",
	}
	for lab, want := range wantPages {
		if !IsLab(lab) || schoolPages[lab] != want {
			t.Fatalf("schoolPages[%q] = %q (IsLab=%v), want %q", lab, schoolPages[lab], IsLab(lab), want)
		}
	}

	dir := filepath.Join(t.TempDir(), "Family Studio")
	base := filepath.Join(dir, "School")
	files := schoolIndex{}
	page := func(name, body string, scripts ...string) {
		t.Helper()
		full := filepath.Join(base, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(full), 0700); err != nil {
			t.Fatal(err)
		}
		save(t, full, body)
		files[name] = scripts
	}
	page("index.html", "<!doctype html><title>School</title>")
	for _, target := range wantPages {
		page(target, "<!doctype html><title>"+target+"</title>")
	}
	gameJSON := sha256.Sum256([]byte(`{"mode":"game"}`))
	gameJS := sha256.Sum256([]byte(`(() => {})()`))
	d1 := base64.StdEncoding.EncodeToString(gameJSON[:])
	d2 := base64.StdEncoding.EncodeToString(gameJS[:])
	page("algo/kids/cafe/index.html", "<!doctype html>", d1, d2)
	page("algo/kids/cafe/paper-en.pdf", "%PDF-1.7\n")
	page("algo/kids/cafe/voice-en.m4a", "\x00\x00\x00\x18ftypM4A ")
	page("algo/kids/cafe/captions-en.srt", "1\n00:00:00,000 --> 00:00:01,000\nHi!\n")

	rawManifest, err := json.Marshal(files)
	if err != nil {
		t.Fatal(err)
	}
	save(t, filepath.Join(base, "ftl-files.json"), string(rawManifest))
	save(t, filepath.Join(base, "algo", "kids", "unlisted.pdf"), "%PDF-secret")

	for lab, want := range wantPages {
		pkg, err := openEdition(dir, lab, false)
		if err != nil {
			t.Fatalf("openEdition(%q): %v", lab, err)
		}
		pkg.root.Close()
		if pkg.port != ports["school"] || pkg.start != want {
			t.Fatalf("openEdition(%q) => port=%d start=%q, want port=%d start=%q", lab, pkg.port, pkg.start, ports["school"], want)
		}
	}

	pkg, err := openEdition(dir, "algo", false)
	if err != nil {
		t.Fatal(err)
	}
	defer pkg.root.Close()
	p := &player{host: host, lab: "algo", root: pkg.root, files: pkg.files}

	for _, path := range []string{"/algo/", "/algo/index.html", "/algo/kids/", "/algo/river/", "/algo/arena/", "/algo/thinking/"} {
		w := request(p, "GET", path, "")
		if w.Code != 200 || w.Header().Get("Content-Type") != "text/html; charset=utf-8" {
			t.Fatalf("GET %s: %d %v", path, w.Code, w.Header())
		}
		csp := w.Header().Get("Content-Security-Policy")
		for _, directive := range []string{"font-src 'self' data:", "media-src 'self' data: blob:", "connect-src 'self' data: blob:"} {
			if !strings.Contains(csp, directive) {
				t.Errorf("%s CSP missing %q: %s", path, directive, csp)
			}
		}
	}

	w := request(p, "GET", "/algo/kids/cafe/", "")
	if w.Code != 200 {
		t.Fatalf("GET /algo/kids/cafe/: %d", w.Code)
	}
	gameCSP := w.Header().Get("Content-Security-Policy")
	for _, want := range []string{"'sha256-" + d1 + "'", "'sha256-" + d2 + "'", "font-src 'self' data:", "media-src 'self' data: blob:"} {
		if !strings.Contains(gameCSP, want) {
			t.Errorf("Knock Twice game CSP missing %q: %s", want, gameCSP)
		}
	}
	if strings.Contains(gameCSP, "script-src 'self' 'unsafe-inline'") || strings.Contains(gameCSP, "'unsafe-eval'") {
		t.Errorf("Knock Twice game CSP leaked unsafe script directive: %s", gameCSP)
	}

	for _, asset := range []struct {
		path, kind string
	}{
		{"/algo/kids/cafe/paper-en.pdf", "application/pdf"},
		{"/algo/kids/cafe/voice-en.m4a", "audio/mp4"},
		{"/algo/kids/cafe/captions-en.srt", "text/plain; charset=utf-8"},
	} {
		res := request(p, "GET", asset.path, "")
		if res.Code != 200 || res.Header().Get("Content-Type") != asset.kind || res.Header().Get("X-Content-Type-Options") != "nosniff" {
			t.Errorf("GET %s: %d %v", asset.path, res.Code, res.Header())
		}
	}
	if res := request(p, "GET", "/algo/kids/unlisted.pdf", ""); res.Code != 404 {
		t.Errorf("unlisted PDF returned %d, want 404", res.Code)
	}
}
