//go:build studio

package studio

import (
	"bufio"
	"bytes"
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestInstalledLabPaths(t *testing.T) {
	dir := t.TempDir()
	for _, lab := range []string{"ocean", "workshop", "replay-booth", "living-coast"} {
		folder := filepath.Join(dir, "labs", lab)
		if err := os.MkdirAll(folder, 0700); err != nil {
			t.Fatal(err)
		}
		if _, err := openLab(dir, lab); err == nil {
			t.Fatal("accepted an empty folder", lab)
		}
		save(t, filepath.Join(folder, "index.html"), lab)
		root, err := openLab(dir, lab)
		if err != nil {
			t.Fatal(err)
		}
		root.Close()
	}
	if _, err := openLab(dir, "../labs/ocean"); err == nil {
		t.Fatal("unexpected lab name accepted")
	}
	outside := t.TempDir()
	save(t, filepath.Join(outside, "index.html"), "other work")
	linked := t.TempDir()
	if err := os.Symlink(outside, filepath.Join(linked, "labs")); err == nil {
		if err := os.Mkdir(filepath.Join(outside, "ocean"), 0700); err != nil {
			t.Fatal(err)
		}
		save(t, filepath.Join(outside, "ocean", "index.html"), "external")
		if _, err := openLab(linked, "ocean"); err == nil {
			t.Fatal("followed an external lab link")
		}
	}
}

func TestLaunchWithBusyPort(t *testing.T) {
	base := t.TempDir()
	dir := filepath.Join(base, "Studio bundle")
	folder := filepath.Join(dir, "labs", "ocean")
	if err := os.MkdirAll(folder, 0700); err != nil {
		t.Fatal(err)
	}
	save(t, filepath.Join(folder, "index.html"), "Ocean")
	edit := filepath.Join(base, "experiment.json")
	save(t, edit, "{\"A\":[18,10]}")
	// Hold our own socket to simulate an occupied origin. No user port is needed.
	occupied, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer occupied.Close()
	original := ports["ocean"]
	ports["ocean"] = occupied.Addr().(*net.TCPAddr).Port
	defer func() { ports["ocean"] = original }()
	ctx, stop := context.WithTimeout(t.Context(), 5*time.Second)
	defer stop()
	// A fallback port would appear to lose all notes for a returning learner.
	if err := run(ctx, dir, "ocean", "", true, true, io.Discard, io.Discard); err == nil || !strings.Contains(err.Error(), "earlier address") {
		t.Fatalf("expected an occupied-address error for --previous, got %v", err)
	}
	reader, writer := io.Pipe()
	defer reader.Close()
	var warnings bytes.Buffer
	ended := make(chan error, 1)
	go func() {
		ended <- run(ctx, dir, "ocean", edit, true, false, writer, &warnings)
		writer.Close()
	}()
	lines := bufio.NewReader(reader)
	_, _ = lines.ReadString('\n')
	line, err := lines.ReadString('\n')
	if err != nil {
		t.Fatalf("no launch URL: %v", err)
	}
	go io.Copy(io.Discard, lines)
	url := strings.TrimSpace(line)
	if !strings.HasPrefix(url, "http://127.0.0.1:") || !strings.HasSuffix(url, "/?ftl=1") ||
		url == fmt.Sprintf("http://%s/?ftl=1", occupied.Addr()) {
		t.Fatalf("unexpected launch URL %q", url)
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		t.Fatal(err)
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	page, err := io.ReadAll(res.Body)
	res.Body.Close()
	if err != nil || string(page) != "Ocean" {
		t.Fatalf("GET %q: %q %v", url, page, err)
	}
	stop()
	select {
	case err := <-ended:
		if err != nil || !strings.Contains(warnings.String(), "separate browser storage") {
			t.Fatalf("stop returned %v, warning %q", err, warnings.String())
		}
	case <-time.After(2 * time.Second):
		t.Fatal("player did not close the listener on cancellation")
	}
}
