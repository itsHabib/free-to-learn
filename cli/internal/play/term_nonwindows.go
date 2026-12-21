//go:build !windows

package play

import (
	"context"
	"io"
	"os"
)

func canPlayLive(_ io.Reader, stdout io.Writer) bool { return isTerminal(stdout) }

func prepareOutput(f *os.File) (*os.File, bool, func(), error) {
	out, owned, err := openPlayOutput(f)
	return out, owned, func() {
		if owned {
			_ = out.Close()
		}
	}, err
}

// Unix keyboards are byte streams, handled by pollInput.
func readConsoleEvents(context.Context, *os.File, chan<- []byte) bool { return false }
