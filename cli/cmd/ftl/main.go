package main

import (
	"os"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/cli"
)

func main() {
	os.Exit(cli.Run(ftl.Assets, os.Args[1:], os.Stdout, os.Stderr))
}
