//go:build !darwin && !linux && !windows

package ansi

import (
	"errors"
	"os"
)

func TermSize(_ *os.File) (cols, rows int) {
	return 116, 34
}

func MakeRaw(_ int) (restore func(), err error) {
	return nil, errors.New("raw mode unsupported on this platform")
}
