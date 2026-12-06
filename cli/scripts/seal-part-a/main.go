package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sort"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
)

func main() {
	matches, err := filepath.Glob("packs/*/part_a_grading.json")
	if err != nil {
		fmt.Fprintf(os.Stderr, "glob part_a_grading.json: %v\n", err)
		os.Exit(1)
	}
	if len(matches) == 0 {
		fmt.Fprintln(os.Stderr, "no packs/*/part_a_grading.json files found")
		os.Exit(1)
	}
	sort.Strings(matches)

	for _, p := range matches {
		raw, err := os.ReadFile(p)
		if err != nil {
			fmt.Fprintf(os.Stderr, "read %s: %v\n", p, err)
			os.Exit(1)
		}
		var g catalog.PartAGrading
		dec := json.NewDecoder(bytes.NewReader(raw))
		dec.DisallowUnknownFields()
		if err := dec.Decode(&g); err != nil {
			fmt.Fprintf(os.Stderr, "parse %s: %v\n", p, err)
			os.Exit(1)
		}
		dirSlug := filepath.Base(filepath.Dir(p))
		if g.Slug != dirSlug {
			fmt.Fprintf(os.Stderr, "%s: slug %q does not match directory %q\n", p, g.Slug, dirSlug)
			os.Exit(1)
		}
		sealed, err := catalog.SealPartAGrading(&g)
		if err != nil {
			fmt.Fprintf(os.Stderr, "seal %s: %v\n", p, err)
			os.Exit(1)
		}
		// Round-trip self-test immediately
		rt, err := catalog.UnsealPartAGradingBytes(g.Slug, sealed)
		if err != nil || len(rt.Questions) != len(g.Questions) {
			fmt.Fprintf(os.Stderr, "verify round-trip %s: %v\n", p, err)
			os.Exit(1)
		}
		dest := filepath.Join(filepath.Dir(p), "part_a.sealed")
		if err := os.WriteFile(dest, sealed, 0o644); err != nil {
			fmt.Fprintf(os.Stderr, "write %s: %v\n", dest, err)
			os.Exit(1)
		}
		fmt.Printf("Sealed %s -> %s (%d bytes, %d questions)\n", p, dest, len(sealed), len(g.Questions))
	}
}
