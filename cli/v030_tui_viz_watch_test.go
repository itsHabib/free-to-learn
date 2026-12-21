package ftl_test

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
)

func TestV030StudioDashVizAndLiveWatch(t *testing.T) {
	t.Setenv("FTL_HOME", filepath.Join(t.TempDir(), "ftl-home"))

	// 1. Verify version bumped to 0.4.0
	var out, errBuf bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"version"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl version failed: %s", errBuf.String())
	}
	if !strings.Contains(out.String(), "ftl "+ftl.Version) {
		t.Fatalf("expected ftl %s, got: %s", ftl.Version, out.String())
	}

	// 2. Verify `ftl dash --snapshot --select tiny-gpu` renders Truecolor Split-Pane Studio
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"dash", "--snapshot", "--select", "tiny-gpu"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl dash --snapshot failed: %s", errBuf.String())
	}
	dashStr := out.String()
	for _, want := range []string{
		"\x1b[38;2;",
		"▀",
		"SYSTEMS ENGINEERING STUDIO",
		"3-LAYER CERTIFICATION RADAR",
		"TAMPER SHIELD INTACT",
		"tiny-gpu",
	} {
		if !strings.Contains(dashStr, want) {
			t.Fatalf("ftl dash --snapshot missing %q:\n%s", want, dashStr)
		}
	}

	// 3. Verify `ftl viz <slug> --once` across GPU, PQC, 3D World, Raft, and Orderbook
	for _, slug := range []string{
		"tiny-gpu",
		"post-quantum-cryptography",
		"one-file-world",
		"raft-consensus-lab",
		"lockfree-orderbook-lab",
		"algo-arena",
		"algo-thinking",
	} {
		out.Reset()
		errBuf.Reset()
		if rc := cli.Run(ftl.Assets, []string{"viz", slug, "--once"}, &out, &errBuf); rc != 0 {
			t.Fatalf("ftl viz %s --once failed: %s", slug, errBuf.String())
		}
		if !strings.Contains(out.String(), "FTL LIVE VISUALIZER") {
			t.Fatalf("ftl viz %s missing header", slug)
		}
	}

	// 4. Verify `ftl watch tiny-gpu --once` detects real 2-triangle seam overdraw -> snaps to 0 pixel diff on fix!
	wsDir := filepath.Join(t.TempDir(), "watch-gpu")
	if _, err := jam.Materialize(ftl.Assets, jam.Options{Slug: "tiny-gpu", Case: "2", Dir: wsDir, Force: true}); err != nil {
		t.Fatalf("materialize tiny-gpu case-2: %v", err)
	}

	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"watch", "--dir", wsDir, "--once"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl watch buggy failed: %s", errBuf.String())
	}
	if !strings.Contains(out.String(), "diverging pixels") {
		t.Fatalf("expected buggy tiny-gpu case-2 to report diverging seam pixels, got:\n%s", out.String())
	}

	// Apply real 1-token top-left tie fix (`dx !== 0` -> `dx < 0` or `dx > 0` per reference_solution.mjs)
	refBytes, err := os.ReadFile(filepath.Join("packs", "tiny-gpu", "cases", "case-2", "reference_solution.mjs"))
	if err != nil {
		t.Fatalf("read reference_solution.mjs: %v", err)
	}
	if err := os.WriteFile(filepath.Join(wsDir, "solution.mjs"), refBytes, 0o644); err != nil {
		t.Fatalf("write fixed solution.mjs: %v", err)
	}

	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"watch", "--dir", wsDir, "--once"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl watch fixed failed: %s", errBuf.String())
	}
	if !strings.Contains(out.String(), "0 pixel diff") || !strings.Contains(out.String(), "PIXEL-EXACT") {
		t.Fatalf("expected fixed tiny-gpu case-2 to snap to 0 pixel diff + PIXEL-EXACT, got:\n%s", out.String())
	}
}
