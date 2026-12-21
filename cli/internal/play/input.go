package play

import (
	"context"
	"io"
	"os"
	"strings"
	"syscall"
	"time"
)

// KeyEvent is a lower-case ASCII key, control character, or decoded arrow.
type KeyEvent rune

const (
	KeyUp KeyEvent = -1 - iota
	KeyDown
	KeyRight
	KeyLeft
)

const (
	KeyEsc   KeyEvent = 0x1b
	KeyCtrlC KeyEvent = 0x03
	KeyCtrlD KeyEvent = 0x04
)

const escapeWindow = 50 * time.Millisecond

// prefix is zero, ESC, or the introducer of a CSI/SS3 sequence ('[' or 'O').
type keyParser struct{ prefix byte }

func (p *keyParser) feed(buf []byte) []KeyEvent {
	var keys []KeyEvent
	for _, b := range buf {
		if p.prefix == byte(KeyEsc) {
			if b == '[' || b == 'O' {
				p.prefix = b
				continue
			}
			keys = append(keys, KeyEsc)
			p.prefix = 0
		}
		if b == byte(KeyEsc) {
			p.prefix = b
			continue
		}
		if p.prefix != 0 && b >= 0x20 {
			if b < 0x40 { // Intermediate and parameter bytes precede the final byte.
				continue
			}
			p.prefix = 0
			switch b {
			case 'A':
				keys = append(keys, KeyUp)
			case 'B':
				keys = append(keys, KeyDown)
			case 'C':
				keys = append(keys, KeyRight)
			case 'D':
				keys = append(keys, KeyLeft)
			}
			continue
		}
		p.prefix = 0
		if b >= 'A' && b <= 'Z' {
			b += 'a' - 'A'
		}
		if b < 0x80 {
			keys = append(keys, KeyEvent(b))
		}
	}
	return keys
}

// ParseKeyEvents decodes a complete raw input buffer, including a final Escape.
func ParseKeyEvents(buf []byte) []KeyEvent {
	var p keyParser
	keys := p.feed(buf)
	if p.prefix == byte(KeyEsc) {
		keys = append(keys, KeyEsc)
	}
	return keys
}

var scriptedArrows = strings.NewReplacer(
	"<up>", "\x1b[A", "<down>", "\x1b[B", "<right>", "\x1b[C", "<left>", "\x1b[D",
	"<esc>", "\x1b", "<space>", " ",
)

// ParseScriptedKeys accepts ordinary keystrokes, raw arrows and named arrows.
func ParseScriptedKeys(s string) []KeyEvent {
	return ParseKeyEvents([]byte(scriptedArrows.Replace(s)))
}

func readKeyChunks(ctx context.Context, r io.Reader, file *os.File, chunks chan<- []byte) {
	defer close(chunks)
	if r == nil {
		return
	}
	if file != nil && readConsoleEvents(ctx, file, chunks) {
		return
	}
	var conn syscall.RawConn
	if file != nil {
		var err error
		conn, err = file.SyscallConn()
		if err != nil {
			conn = nil
		}
	}
	var buf [256]byte
	for ctx.Err() == nil {
		if conn != nil {
			var ready uintptr
			var supported bool
			var errno syscall.Errno
			err := conn.Control(func(fd uintptr) { ready, supported, errno = pollInput(fd) })
			if supported {
				if errno == syscall.EINTR {
					continue
				}
				if err != nil || errno != 0 {
					return
				}
				if ready == 0 {
					continue
				}
			} else {
				conn = nil
			}
		}
		n, err := r.Read(buf[:])
		if n > 0 {
			select {
			case chunks <- append([]byte(nil), buf[:n]...):
			case <-ctx.Done():
				return
			}
		}
		if err != nil {
			return
		}
	}
}

func readKeys(ctx context.Context, stdin io.Reader, quit func(KeyEvent) bool, cancel context.CancelFunc) <-chan KeyEvent {
	out := make(chan KeyEvent, 32)
	chunks := make(chan []byte)
	file, _ := stdin.(*os.File)
	go readKeyChunks(ctx, stdin, file, chunks)
	go func() {
		defer close(out)
		if file != nil {
			// A general io.Reader has no cancellation contract. File readers
			// can always be joined before returning ownership to the caller.
			defer func() {
				for range chunks {
				}
			}()
		}
		var parser keyParser
		timer := time.NewTimer(escapeWindow)
		defer timer.Stop()
		var expiry <-chan time.Time
		for {
			var keys []KeyEvent
			var eof bool
			select {
			case <-ctx.Done():
				return
			case <-expiry:
				// Prefer any chunk that arrived simultaneously before treating Esc as standalone.
				select {
				case chunk, ok := <-chunks:
					eof = !ok
					keys = parser.feed(chunk)
					if eof && parser.prefix != 0 {
						keys = append(keys, KeyEsc)
						parser.prefix = 0
					}
				default:
					if parser.prefix == byte(KeyEsc) {
						keys = []KeyEvent{KeyEsc}
					}
					parser.prefix = 0
				}
			case chunk, ok := <-chunks:
				eof = !ok
				keys = parser.feed(chunk)
				if eof && parser.prefix == byte(KeyEsc) {
					keys = append(keys, KeyEsc)
				}
			}
			for _, key := range keys {
				if quit(key) {
					// The renderer may be waiting for space in the terminal output queue.
					cancel()
					return
				}
				select {
				case out <- key:
				case <-ctx.Done():
					return
				}
			}
			if eof {
				return
			}
			expiry = nil
			if parser.prefix != 0 {
				if !timer.Stop() {
					select {
					case <-timer.C:
					default:
					}
				}
				timer.Reset(escapeWindow)
				expiry = timer.C
			}
		}
	}()
	return out
}
