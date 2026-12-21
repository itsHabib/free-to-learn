//go:build !darwin && !linux && !windows

package play

import (
	"io"
	"os"
	"syscall"
)

func isTerminal(_ io.Writer) bool {
	return false
}

func pollInput(_ uintptr) (ready uintptr, supported bool, errno syscall.Errno) {
	return 1, false, 0
}

func openPlayOutput(f *os.File) (*os.File, bool, error) {
	return f, false, nil
}
