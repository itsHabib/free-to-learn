package author

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"io/fs"
	"net"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

type ServeOptions struct {
	Dir  string
	Port int
	Host string
}

// Serve runs a lightweight pure-stdlib HTTP/1.1 + SSE local live-reload preview server.
// Using net + bufio directly (instead of net/http + crypto/tls) keeps the single static
// ftl binary well under 7 MB while supporting live browser preview and SSE auto-reload.
func Serve(ctx context.Context, opts ServeOptions, stdout io.Writer) error {
	absDir, err := filepath.Abs(opts.Dir)
	if err != nil {
		return err
	}
	host := opts.Host
	if host == "" {
		host = "127.0.0.1"
	}
	port := opts.Port
	if port < 0 {
		port = 8765
	}

	var mu sync.RWMutex
	var currentHTML string
	var buildErr string
	subs := map[chan struct{}]struct{}{}

	rebuild := func() {
		lc, err := LoadCourse(absDir)
		if err != nil {
			mu.Lock()
			buildErr = err.Error()
			mu.Unlock()
			return
		}
		rendered, err := RenderStandaloneHTML(lc, true)
		if err != nil {
			mu.Lock()
			buildErr = err.Error()
			mu.Unlock()
			return
		}
		mu.Lock()
		currentHTML = rendered
		buildErr = ""
		for ch := range subs {
			select {
			case ch <- struct{}{}:
			default:
			}
		}
		mu.Unlock()
	}

	rebuild()
	lastSig := dirSignature(absDir)

	go func() {
		ticker := time.NewTicker(400 * time.Millisecond)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				sig := dirSignature(absDir)
				if sig != lastSig {
					lastSig = sig
					rebuild()
				}
			}
		}
	}()

	addr := fmt.Sprintf("%s:%d", host, port)
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		return fmt.Errorf("listen %s: %w", addr, err)
	}
	actualURL := fmt.Sprintf("http://%s", ln.Addr().String())
	if stdout != nil {
		fmt.Fprintf(stdout, "Serving %s with live reload at %s (Ctrl-C to stop)\n", absDir, actualURL)
	}

	go func() {
		<-ctx.Done()
		_ = ln.Close()
	}()

	handleConn := func(conn net.Conn) {
		defer conn.Close()
		_ = conn.SetReadDeadline(time.Now().Add(5 * time.Second))
		r := bufio.NewReader(conn)
		reqLine, err := r.ReadString('\n')
		if err != nil {
			return
		}
		// Drain request headers
		for {
			line, err := r.ReadString('\n')
			if err != nil || strings.TrimSpace(line) == "" {
				break
			}
		}
		parts := strings.Fields(reqLine)
		if len(parts) < 2 {
			return
		}
		reqPath := parts[1]
		if idx := strings.IndexByte(reqPath, '?'); idx >= 0 {
			reqPath = reqPath[:idx]
		}

		if reqPath == "/__ftl_reload" {
			_ = conn.SetReadDeadline(time.Time{})
			header := "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-cache\r\nConnection: keep-alive\r\n\r\n: connected\n\n"
			if _, err := io.WriteString(conn, header); err != nil {
				return
			}
			ch := make(chan struct{}, 1)
			mu.Lock()
			subs[ch] = struct{}{}
			mu.Unlock()
			defer func() {
				mu.Lock()
				delete(subs, ch)
				mu.Unlock()
			}()
			for {
				select {
				case <-ctx.Done():
					return
				case <-ch:
					if _, err := io.WriteString(conn, "data: reload\n\n"); err != nil {
						return
					}
				}
			}
		}

		mu.RLock()
		htmlBody := currentHTML
		errMsg := buildErr
		mu.RUnlock()

		if errMsg != "" {
			body := "ftl author serve build error:\n" + errMsg + "\n"
			resp := "HTTP/1.1 500 Internal Server Error\r\nContent-Type: text/plain; charset=utf-8\r\nCache-Control: no-store\r\nContent-Length: " +
				strconv.Itoa(len(body)) + "\r\nConnection: close\r\n\r\n" + body
			_, _ = io.WriteString(conn, resp)
			return
		}

		resp := "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nContent-Length: " +
			strconv.Itoa(len(htmlBody)) + "\r\nConnection: close\r\n\r\n" + htmlBody
		_, _ = io.WriteString(conn, resp)
	}

	for {
		conn, err := ln.Accept()
		if err != nil {
			if ctx.Err() != nil {
				return nil
			}
			return err
		}
		go handleConn(conn)
	}
}

func dirSignature(root string) string {
	var total int64
	var count int
	_ = filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return nil
		}
		name := d.Name()
		if d.IsDir() && (name == "dist" || name == "cold-read" || name == ".git") {
			return filepath.SkipDir
		}
		if d.IsDir() {
			return nil
		}
		if info, sErr := d.Info(); sErr == nil {
			total += info.ModTime().UnixNano() ^ info.Size()
			count++
		}
		return nil
	})
	return fmt.Sprintf("%d:%d", count, total)
}
