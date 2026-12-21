//go:build !studio

package studio

import (
	"errors"
	"io"
)

const Edition = "core"

func Installed() []string { return nil }

// Keep HTTP dependencies out of the standalone terminal distribution.
func Launch(string, string, bool, bool, io.Writer, io.Writer) error {
	return errors.New("this is the core CLI. Extract the FTL Studio bundle and run its copy of ftl beside the School folder")
}
