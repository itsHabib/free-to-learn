//go:build darwin

package play_test

import (
	"bytes"
	"os"
	"strings"
	"syscall"
	"testing"
	"time"
	"unsafe"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/play"
)

const frameEnd = "\x1b[J"

type playPTY struct {
	master   int
	slave    *os.File
	original syscall.Termios
	output   []byte
	consumed int
	done     chan struct{}
	code     int
	stderr   strings.Builder
}

func ptyIoctl(t *testing.T, fd int, request uintptr, arg unsafe.Pointer) {
	t.Helper()
	_, _, errno := syscall.Syscall(syscall.SYS_IOCTL, uintptr(fd), request, uintptr(arg))
	if errno != 0 {
		t.Fatalf("ioctl %#x: %v", request, errno)
	}
}

func (p *playPTY) resize(t *testing.T, cols, rows uint16) {
	t.Helper()
	size := [4]uint16{rows, cols}
	ptyIoctl(t, int(p.slave.Fd()), syscall.TIOCSWINSZ, unsafe.Pointer(&size))
}

func (p *playPTY) termios(t *testing.T) syscall.Termios {
	t.Helper()
	var state syscall.Termios
	ptyIoctl(t, int(p.slave.Fd()), syscall.TIOCGETA, unsafe.Pointer(&state))
	return state
}

func startPlayPTY(t *testing.T, opts play.Options) *playPTY {
	t.Helper()
	return startPlayPTYWithInput(t, opts, nil)
}

func startPlayPTYWithInput(t *testing.T, opts play.Options, input *os.File) *playPTY {
	t.Helper()
	fd, err := syscall.Open("/dev/ptmx", syscall.O_RDWR|syscall.O_NOCTTY|syscall.O_NONBLOCK|syscall.O_CLOEXEC, 0)
	if err != nil {
		t.Fatalf("open PTY master: %v", err)
	}
	p := &playPTY{master: fd}
	t.Cleanup(func() {
		syscall.Close(fd)
		if p.done != nil {
			select {
			case <-p.done:
			case <-time.After(time.Second):
				t.Error("Run still active after closing PTY master")
			}
		}
		if p.slave != nil {
			p.slave.Close()
		}
	})
	ptyIoctl(t, fd, syscall.TIOCPTYGRANT, nil)
	ptyIoctl(t, fd, syscall.TIOCPTYUNLK, nil)
	var name [128]byte // TIOCPTYGNAME returns char[128].
	ptyIoctl(t, fd, syscall.TIOCPTYGNAME, unsafe.Pointer(&name))
	path, _, _ := bytes.Cut(name[:], []byte{0})
	p.slave, err = os.OpenFile(string(path), os.O_RDWR|syscall.O_NOCTTY, 0)
	if err != nil {
		t.Fatalf("open PTY slave: %v", err)
	}
	p.resize(t, 112, 34)
	p.original = p.termios(t)
	if input == nil {
		input = p.slave
	}
	p.done = make(chan struct{})
	go func() {
		defer close(p.done)
		p.code = play.Run(nil, opts, input, p.slave, &p.stderr)
	}()
	return p
}

// Reading the nonblocking master here also drains the finite PTY output queue.
// A test waiting on Run alone could stall the child in a successful frame write.
func (p *playPTY) readThrough(t *testing.T, marker string, deadline time.Time) string {
	t.Helper()
	var buf [16384]byte
	for time.Now().Before(deadline) {
		unread := p.output[p.consumed:]
		if i := bytes.Index(unread, []byte(marker)); i >= 0 {
			n := i + len(marker)
			p.consumed += n
			return string(unread[:n])
		}
		n, err := syscall.Read(p.master, buf[:])
		switch {
		case n > 0:
			p.output = append(p.output, buf[:n]...)
		case err == syscall.EINTR:
			continue
		case err == syscall.EAGAIN:
			time.Sleep(time.Millisecond)
		default:
			t.Fatalf("read PTY while waiting for %q: n=%d err=%v", marker, n, err)
		}
	}
	t.Fatalf("timed out waiting for %q after %d bytes", marker, len(p.output))
	return ""
}

func (p *playPTY) write(t *testing.T, s string) {
	t.Helper()
	if n, err := syscall.Write(p.master, []byte(s)); err != nil || n != len(s) {
		t.Fatalf("write PTY %q: n=%d err=%v", s, n, err)
	}
}

func (p *playPTY) expectFrame(t *testing.T, text string, width int) {
	t.Helper()
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		frame := p.readThrough(t, frameEnd, deadline)
		top, _, ok := strings.Cut(frame, "\x1b[K\r\n")
		if ok && ansi.VisibleWidth(top) == width && strings.Contains(frame, text) {
			return
		}
	}
	t.Fatalf("no frame with %d-column border and %q", width, text)
}

func (p *playPTY) expectExit(t *testing.T, deadline time.Time) {
	t.Helper()
	p.readThrough(t, ansi.AltExit, deadline)
	select {
	case <-p.done:
		if p.code != 0 {
			t.Fatalf("Run exited %d: %s", p.code, p.stderr.String())
		}
	case <-time.After(time.Until(deadline)):
		t.Fatal("Run did not return before the exit deadline")
	}
	if !bytes.HasPrefix(p.output, []byte(ansi.AltEnter)) ||
		bytes.Contains(p.output[len(ansi.AltEnter):], []byte("\x1b[2J")) {
		t.Error("expected one alternate-screen entry with no subsequent full clears")
	}
	if got := p.termios(t); got != p.original {
		t.Errorf("terminal attributes changed after Run: %+v, want %+v", got, p.original)
	}
}

func TestDarwinPlayLive(t *testing.T) {
	t.Setenv("COLUMNS", "")
	t.Setenv("FTL_COLS", "")
	for _, tc := range []struct{ slug, keys, changed, quit string }{
		{"decision-cascades", "5", "97.2%", "q"},
		{"tiny-gpu", "", "V=(13, 12)", "q"},
		{"raft-consensus-lab", "pw", "ERR_QUORUM_LOST", "\x04"},
		{"tcp-bbr-lab", "mq", "165.0 ms", "\x1b"},
		{"post-quantum-cryptography", "ft", "+418.0 ns", "\x03"},
	} {
		t.Run(tc.slug, func(t *testing.T) {
			p := startPlayPTY(t, play.Options{Slug: tc.slug})
			p.expectFrame(t, ansi.AltEnter, 108)
			if p.termios(t).Lflag&(syscall.ICANON|syscall.ECHO|syscall.ISIG) != 0 {
				t.Fatal("slave remained in cooked mode")
			}
			if tc.slug == "tiny-gpu" {
				p.write(t, "\x1b")
				time.Sleep(2 * time.Millisecond)
				p.write(t, "[C")
			} else {
				p.write(t, tc.keys)
			}
			p.expectFrame(t, tc.changed, 108)
			if tc.slug == "tiny-gpu" {
				p.resize(t, 68, 32)
				p.write(t, "\x1bO")
				time.Sleep(2 * time.Millisecond)
				p.write(t, "A")
				p.expectFrame(t, "V=(13, 11)", 66)
			}
			if tc.slug == "decision-cascades" {
				p.resize(t, 80, 24)
				p.write(t, "g")
				p.expectFrame(t, "28.0%", 78)
				p.resize(t, 68, 32)
				p.write(t, "gk")
				p.expectFrame(t, "65.0%", 66)
			}
			deadline := time.Now().Add(500 * time.Millisecond)
			p.write(t, tc.quit)
			p.expectExit(t, deadline)
		})
	}
}

func TestDarwinPlayFrameLimit(t *testing.T) {
	p := startPlayPTY(t, play.Options{Slug: "tiny-gpu", Frames: 3})
	p.expectExit(t, time.Now().Add(2*time.Second))
	if frames := bytes.Count(p.output, []byte(frameEnd)); frames != 3 {
		t.Errorf("rendered %d frames, want 3", frames)
	}
}

func TestDarwinInputPipeAfterFrameLimit(t *testing.T) {
	r, w, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}
	defer r.Close()
	defer w.Close()
	p := startPlayPTYWithInput(t, play.Options{Slug: "raft", Frames: 2}, r)
	p.expectExit(t, time.Now().Add(2*time.Second))
	if _, err := w.WriteString("next"); err != nil {
		t.Fatal(err)
	}
	w.Close()
	var buf [4]byte
	if n, err := r.Read(buf[:]); n != 4 || err != nil || string(buf[:]) != "next" {
		t.Errorf("reader consumed input after Run returned: n=%d err=%v", n, err)
	}
}

func TestDarwinPlaySignals(t *testing.T) {
	t.Setenv("COLUMNS", "")
	t.Setenv("FTL_COLS", "")
	for _, sig := range []syscall.Signal{syscall.SIGINT, syscall.SIGTERM} {
		t.Run(sig.String(), func(t *testing.T) {
			p := startPlayPTY(t, play.Options{Slug: "gpu"})
			p.expectFrame(t, ansi.AltEnter, 108)
			if err := syscall.Kill(os.Getpid(), sig); err != nil {
				t.Fatal(err)
			}
			p.expectExit(t, time.Now().Add(500*time.Millisecond))
		})
	}
}

func TestDarwinPlayStoppedOutput(t *testing.T) {
	t.Setenv("COLUMNS", "")
	t.Setenv("FTL_COLS", "")
	for _, ending := range []string{"SIGTERM", "Ctrl-C"} {
		t.Run(ending, func(t *testing.T) {
			p := startPlayPTY(t, play.Options{Slug: "gpu"})
			p.expectFrame(t, ansi.AltEnter, 108)
			// Backpressure from an attached terminal can stall even a single frame.
			// Saturate the output queue using an independent file description.
			fd, err := syscall.Open(p.slave.Name(), syscall.O_WRONLY|syscall.O_NONBLOCK|syscall.O_NOCTTY, 0)
			if err != nil {
				t.Fatal(err)
			}
			defer syscall.Close(fd)
			var filler [4096]byte
			fullBy := time.Now().Add(time.Second)
			for {
				if time.Now().After(fullBy) {
					t.Fatal("PTY queue did not fill")
				}
				_, err := syscall.Write(fd, filler[:])
				if err == syscall.EAGAIN {
					break
				}
				if err != nil && err != syscall.EINTR {
					t.Fatal(err)
				}
			}
			time.Sleep(32 * time.Millisecond)
			if ending == "Ctrl-C" {
				p.write(t, "\x03")
			} else if err := syscall.Kill(os.Getpid(), syscall.SIGTERM); err != nil {
				t.Fatal(err)
			}
			select {
			case <-p.done:
				if p.code != 0 || p.termios(t) != p.original {
					t.Errorf("blocked output teardown: code=%d stderr=%s", p.code, &p.stderr)
				}
			case <-time.After(500 * time.Millisecond):
				t.Fatal("session remained blocked in a terminal write")
			}
		})
	}
}
