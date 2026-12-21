//go:build studio

package studio

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"syscall"
	"time"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

const Edition = "studio"

func installDir() (string, error) {
	exe, err := os.Executable()
	if err != nil {
		return "", err
	}
	exe, err = filepath.EvalSymlinks(exe)
	return filepath.Dir(exe), err
}

func Installed() []string {
	dir, err := installDir()
	if err != nil {
		return nil
	}
	var names []string
	school, err := openEdition(dir, "school", false)
	if err == nil {
		defer school.root.Close()
		for lab, page := range schoolPages {
			name, _, _ := strings.Cut(page, "#")
			if _, ok := school.files[name]; ok {
				if st, err := school.root.Lstat(filepath.FromSlash(name)); err == nil && st.Mode().IsRegular() {
					names = append(names, lab)
				}
			}
		}
		slices.Sort(names)
		if i := slices.Index(names, "school"); i > 0 {
			copy(names[1:], names[:i])
			names[0] = "school"
		}
		return names
	}
	for _, lab := range []string{"ocean", "workshop", "replay-booth", "living-coast"} {
		root, err := openLab(dir, lab)
		if err == nil {
			names = append(names, lab)
			root.Close()
		}
	}
	return names
}

func Launch(lab, experiment string, noOpen, previous bool, out, stderr io.Writer) error {
	dir, err := installDir()
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	return run(ctx, dir, lab, experiment, noOpen, previous, out, stderr)
}

func openLab(dir, lab string) (*os.Root, error) {
	if _, ok := ports[lab]; !ok || lab == "school" {
		return nil, errors.New("unknown browser lab")
	}
	// Resolve files relative to the executable, never a caller's working directory.
	bundle, err := os.OpenRoot(dir)
	if err != nil {
		return nil, fmt.Errorf("cannot open the Studio folder: %w", err)
	}
	defer bundle.Close()
	root, err := bundle.OpenRoot(filepath.Join("labs", lab))
	if err != nil {
		return nil, fmt.Errorf("cannot open labs/%s. Keep the matching labs folder next to ftl: %w", lab, err)
	}
	if info, err := root.Stat("index.html"); err != nil || !info.Mode().IsRegular() {
		root.Close()
		return nil, fmt.Errorf("missing labs/%s/index.html. Extract the complete Studio archive", lab)
	}
	return root, nil
}

func run(ctx context.Context, dir, lab, experiment string, noOpen, previous bool, out, stderr io.Writer) error {
	pkg, err := openEdition(dir, lab, experiment != "")
	if err != nil {
		return err
	}
	defer pkg.root.Close()
	var edits *os.Root
	if experiment != "" {
		if lab != "ocean" || filepath.Base(experiment) != "experiment.json" {
			return errors.New("choose a file named experiment.json for the ocean lab")
		}
		edits, err = os.OpenRoot(filepath.Dir(experiment))
		if err != nil {
			return fmt.Errorf("experiment folder: %w", err)
		}
		defer edits.Close()
		if _, err = readEdit(edits); err != nil {
			return err
		}
	}
	port := pkg.port
	if previous {
		if !PreviousLab(lab) || edits != nil {
			return errors.New("--previous requires an earlier lab without an experiment")
		}
		port = ports[lab]
	}
	ln, err := net.Listen("tcp4", fmt.Sprintf("127.0.0.1:%d", port))
	if err != nil {
		if previous {
			return fmt.Errorf("cannot open the earlier address on port %d. Close the previous player and try again. A different address cannot see those browser notes: %w", port, err)
		}
		ln, err = net.Listen("tcp4", "127.0.0.1:0")
		if err != nil {
			return fmt.Errorf("cannot start a loopback listener: %w", err)
		}
		fmt.Fprintf(stderr, "Port %d is busy. This temporary URL has separate browser storage. Export your work before closing it.\n", port)
	}
	defer ln.Close()
	host := ln.Addr().String()
	page, hash, _ := strings.Cut(pkg.start, "#")
	url := "http://" + host + "/" + page + "?ftl=1"
	if hash != "" {
		url += "#" + hash
	}
	fmt.Fprintf(out, "FTL Studio / %s\n%s\n", lab, url)
	if previous {
		fmt.Fprintln(out, "Earlier Studio address. Use the original browser profile and export your notes here. Open play school separately to use the new collection.")
	}
	if edits != nil {
		fmt.Fprintln(out, "Reading experiment.json on request. Save your edits to update the replay.")
	}
	fmt.Fprintln(out, "Keep this terminal open. Press Ctrl+C to stop.")
	if ansi.IsTTY(out) {
		defer fmt.Fprintln(out)
	}
	srv := &http.Server{
		Handler:        &player{host: host, lab: lab, root: pkg.root, files: pkg.files, edits: edits, out: out},
		ReadTimeout:    10 * time.Second,
		WriteTimeout:   30 * time.Second,
		IdleTimeout:    30 * time.Second,
		MaxHeaderBytes: 16 << 10,
	}
	if !noOpen {
		if err := openBrowser(url); err != nil {
			fmt.Fprintln(stderr, "Could not open the browser. Open the printed address in your browser.")
		}
	}
	stop := context.AfterFunc(ctx, func() { _ = srv.Close() })
	defer stop()
	if err := srv.Serve(ln); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

// The address is constructed entirely from the local listener.
func openBrowser(url string) error {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "darwin":
		cmd = exec.Command("/usr/bin/open", url)
	case "windows":
		cmd = exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	if err := cmd.Start(); err != nil {
		return err
	}
	go func() { _ = cmd.Wait() }()
	return nil
}
