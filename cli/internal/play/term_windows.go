package play

import (
	"context"
	"io"
	"os"
	"syscall"
	"unsafe"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
)

func isTerminal(w io.Writer) bool {
	f, ok := w.(*os.File)
	var mode uint32
	return ok && f != nil && syscall.GetConsoleMode(syscall.Handle(f.Fd()), &mode) == nil
}

func canPlayLive(stdin io.Reader, stdout io.Writer) bool {
	in, _ := stdin.(*os.File)
	return isTerminal(in) && isTerminal(stdout)
}

func prepareOutput(f *os.File) (*os.File, bool, func(), error) {
	restore, err := ansi.EnableVT(f)
	return f, false, restore, err
}

var readInput = syscall.NewLazyDLL("kernel32.dll").NewProc("ReadConsoleInputW")

// Read console records directly. Waiting on the handle before a normal
// ReadFile would block on non-key events and prevent a bounded --frames exit.
func readConsoleEvents(ctx context.Context, file *os.File, chunks chan<- []byte) bool {
	if !isTerminal(file) {
		return false
	}
	for ctx.Err() == nil {
		status, err := syscall.WaitForSingleObject(syscall.Handle(file.Fd()), 8)
		if err != nil {
			break
		}
		if status == syscall.WAIT_TIMEOUT {
			continue
		}
		var record consoleRecord
		var n uint32
		ok, _, _ := readInput.Call(file.Fd(), uintptr(unsafe.Pointer(&record)), 1, uintptr(unsafe.Pointer(&n)))
		if ok == 0 || n == 0 {
			break
		}
		if key := record.keyBytes(); len(key) > 0 {
			select {
			case chunks <- key:
			case <-ctx.Done():
				return true
			}
		}
	}
	return true
}

// The generic byte-stream reader is only used for non-console input.
func pollInput(uintptr) (uintptr, bool, syscall.Errno) { return 1, false, 0 }
