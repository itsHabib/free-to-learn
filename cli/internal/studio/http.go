//go:build studio

package studio

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"mime"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
	"sync"
	"unicode/utf8"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

// One running lesson per origin. The only learner file the server can read
// outside the supplied lab is an explicitly selected experiment.json.
type player struct {
	host, lab   string
	root, edits *os.Root
	files       schoolIndex
	out         io.Writer
	mu          sync.Mutex
}

const policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
	"img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self'; " +
	"frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"

// Only this child document can start the temporary checker. The digest pins
// the inline runner. The two blob sources are the worker and its local module.
// The sandbox has an opaque origin and no network or persistent storage.
const runnerPolicy = "default-src 'none'; " +
	"script-src 'sha256-4nLHGGBu48rgY6sb4nmFHeqya+e5QZlccjTKwDp50ao=' blob:; " +
	"worker-src blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; " +
	"form-action 'none'; frame-ancestors 'self'; sandbox allow-scripts"

func (p *player) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Security-Policy", policy)
	w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "no-referrer")
	w.Header().Set("Cache-Control", "no-store")
	origin := r.Header.Get("Origin")
	if r.Host != p.host || ((origin != "" || r.Method == "POST") && origin != "http://"+p.host) {
		http.Error(w, "Use the printed address.", http.StatusForbidden)
		return
	}
	if r.URL.Path == "/__ftl/measure" {
		p.measure(w, r)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, "Read only.", http.StatusMethodNotAllowed)
		return
	}
	if r.URL.Path == "/__ftl/experiment" {
		if p.edits == nil {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		b, err := readEdit(p.edits)
		if err != nil {
			http.Error(w, err.Error(), http.StatusUnprocessableEntity)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write(b)
		return
	}
	p.asset(w, r)
}

// Windows MIME registries can map .js to text/plain or omit .mjs entirely.
var types = map[string]string{
	".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
	".json": "application/json", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
	".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
	".gif": "image/gif", ".avif": "image/avif", ".svg": "image/svg+xml", ".ico": "image/x-icon",
	".mp4": "video/mp4", ".webm": "video/webm", ".vtt": "text/vtt", ".srt": "text/plain; charset=utf-8",
	".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".wav": "audio/wav", ".pdf": "application/pdf",
	".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
}

// The browser can save project files. The player only serves their bytes.
var downloads = map[string]string{
	".py": "text/plain", ".ipynb": "application/x-ipynb+json", ".zip": "application/zip",
}

func (p *player) asset(w http.ResponseWriter, r *http.Request) {
	name := strings.TrimPrefix(r.URL.Path, "/")
	if name == "" || (p.files != nil && strings.HasSuffix(name, "/")) {
		name += "index.html"
	}
	if p.files != nil {
		if _, listed := p.files[name]; !listed {
			http.NotFound(w, r)
			return
		}
	}
	ext := strings.ToLower(path.Ext(name))
	kind, download := downloads[ext]
	if !download {
		kind = types[ext]
		// These self-contained copies are for offline use. The player
		// serves each workshop's index.html with local scripts instead.
		download = p.files != nil && (name == "parade/Night-Parade.html" || name == "updraft/Updraft.html")
	}
	if kind == "" || !fs.ValidPath(name) || strings.ContainsAny(name, ":\\") || strings.Contains("/"+name, "/.") {
		http.NotFound(w, r)
		return
	}
	local := filepath.FromSlash(name)
	info, err := p.root.Lstat(local)
	if err != nil || !info.Mode().IsRegular() {
		http.NotFound(w, r)
		return
	}
	f, err := p.root.Open(local)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer f.Close()
	if p.files != nil {
		w.Header().Set("Content-Security-Policy", schoolPolicy(name, p.files[name]))
	} else if name == "practice/runner.html" {
		w.Header().Set("Content-Security-Policy", runnerPolicy)
	}
	w.Header().Set("Content-Type", kind)
	if download {
		w.Header().Set("Content-Disposition", mime.FormatMediaType("attachment", map[string]string{"filename": path.Base(name)}))
	}
	http.ServeContent(w, r, name, info.ModTime(), f)
}

func readEdit(root *os.Root) ([]byte, error) {
	const file = "experiment.json"
	const maxBytes = 64 << 10
	info, err := root.Lstat(file)
	if err != nil || !info.Mode().IsRegular() {
		return nil, errors.New("choose an existing, regular experiment.json file")
	}
	f, err := root.Open(file)
	if err != nil {
		return nil, errors.New("could not open experiment.json")
	}
	defer f.Close()
	b, err := io.ReadAll(io.LimitReader(f, maxBytes+1))
	if err != nil || len(b) > maxBytes {
		return nil, errors.New("experiment.json must be readable and no larger than 64 KiB")
	}
	// Windows PowerShell 5.1 may add a UTF-8 byte-order mark.
	b = bytes.TrimPrefix(b, []byte{0xef, 0xbb, 0xbf})
	trimmed := bytes.TrimSpace(b)
	if len(trimmed) == 0 || trimmed[0] != '{' || !utf8.Valid(b) || !json.Valid(b) {
		return nil, errors.New("save one complete JSON object in experiment.json using UTF-8")
	}
	return b, nil
}

func (p *player) measure(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "POST")
		http.Error(w, "Send a measurement with POST.", http.StatusMethodNotAllowed)
		return
	}
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		http.Error(w, "Expected JSON.", http.StatusUnsupportedMediaType)
		return
	}
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 512))
	d.DisallowUnknownFields()
	line := measurement(p.lab, d)
	if line == "" || d.Decode(new(any)) != io.EOF {
		http.Error(w, "Invalid measurement.", http.StatusBadRequest)
		return
	}
	p.mu.Lock()
	if ansi.IsTTY(p.out) && ansi.EffectiveCols(p.out) > 72 {
		_, err = fmt.Fprintf(p.out, "\r%-72s", line)
	} else {
		_, err = fmt.Fprintln(p.out, line)
	}
	p.mu.Unlock()
	if err != nil {
		http.Error(w, "Cannot display the measurement.", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Use only bounded numeric measurements and named tracks. No page-supplied
// messages, learner answers or source text reach the terminal.
func measurement(lab string, d *json.Decoder) string {
	switch lab {
	case "ocean":
		return oceanMeasurement(d)
	case "workshop":
		var event struct{ Step, Solved, Total, Questions *int }
		if d.Decode(&event) != nil || !count(event.Step) || !count(event.Solved) || !count(event.Total) ||
			!count(event.Questions) || *event.Total == 0 || *event.Solved > *event.Total {
			return ""
		}
		return fmt.Sprintf("Workshop | Step %d | %d/%d solved | Questions %d", *event.Step, *event.Solved, *event.Total, *event.Questions)
	default:
		return ""
	}
}

func count(n *int) bool {
	return n != nil && *n >= 0 && *n <= 999999
}
