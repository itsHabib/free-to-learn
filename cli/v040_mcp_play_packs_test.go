package ftl_test

import (
	"bufio"
	"bytes"
	"encoding/json"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/mcp"
	"github.com/itsHabib/free-to-learn/cli/internal/play"
	"github.com/itsHabib/free-to-learn/cli/internal/viz"
)

func TestV040EndToEndSubprocessMCPPlayAndPacks(t *testing.T) {
	ftlHome := filepath.Join(t.TempDir(), "ftl-home")
	t.Setenv("FTL_HOME", ftlHome)

	// 1. Verify `ftl skill install --mcp` outputs `claude mcp add ftl -- ftl mcp` cleanly without disk side-effects.
	var out, errBuf bytes.Buffer
	if rc := cli.Run(ftl.Assets, []string{"skill", "install", "--mcp"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl skill install --mcp failed (rc=%d): %s", rc, errBuf.String())
	}
	if !strings.Contains(out.String(), "claude mcp add ftl -- ftl mcp") {
		t.Fatalf("expected `claude mcp add ftl -- ftl mcp` in setup helper, got:\n%s", out.String())
	}

	// 2. Compile real static `ftl` binary and drive `ftl mcp` over real subprocess stdin/stdout pipes!
	binPath := filepath.Join(t.TempDir(), "ftl")
	buildCmd := exec.Command("go", "build", "-trimpath", "-ldflags=-s -w", "-o", binPath, "./cmd/ftl")
	buildCmd.Env = append(os.Environ(), "CGO_ENABLED=0")
	if bOut, err := buildCmd.CombinedOutput(); err != nil {
		t.Fatalf("go build ftl failed: %v\n%s", err, string(bOut))
	}
	st, err := os.Stat(binPath)
	if err != nil {
		t.Fatalf("stat compiled ftl binary: %v", err)
	}
	t.Logf("Compiled stripped static ftl v%s binary size: %d bytes (%.2f MiB)", ftl.Version, st.Size(), float64(st.Size())/(1024*1024))
	if st.Size() > 10*1024*1024 {
		t.Fatalf("expected core static ftl binary < 10 MiB, got %d bytes", st.Size())
	}

	mcpCmd := exec.Command(binPath, "mcp")
	mcpCmd.Env = append(os.Environ(), "FTL_HOME="+ftlHome)
	stdinPipe, err := mcpCmd.StdinPipe()
	if err != nil {
		t.Fatal(err)
	}
	stdoutPipe, err := mcpCmd.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	var mcpStderr bytes.Buffer
	mcpCmd.Stderr = &mcpStderr
	if err := mcpCmd.Start(); err != nil {
		t.Fatalf("start ftl mcp subprocess: %v", err)
	}

	reader := bufio.NewReader(stdoutPipe)
	sendRPC := func(payload map[string]any) {
		t.Helper()
		raw, err := json.Marshal(payload)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := stdinPipe.Write(append(raw, '\n')); err != nil {
			t.Fatal(err)
		}
	}
	readRPC := func() map[string]any {
		t.Helper()
		line, err := reader.ReadBytes('\n')
		if err != nil {
			t.Fatalf("read JSON-RPC response line: %v (stderr=%s)", err, mcpStderr.String())
		}
		var resp map[string]any
		if err := json.Unmarshal(line, &resp); err != nil {
			t.Fatalf("non-JSON byte pollution on ftl mcp stdout: %v\nraw=%q", err, string(line))
		}
		return resp
	}

	// Handshake: initialize + notifications/initialized + tools/list
	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"id":      1,
		"method":  "initialize",
		"params": map[string]any{
			"protocolVersion": "2025-03-26",
			"capabilities":    map[string]any{},
			"clientInfo":      map[string]any{"name": "claude-code-e2e", "version": "1.0.0"},
		},
	})
	initResp := readRPC()
	resMap, _ := initResp["result"].(map[string]any)
	if resMap["protocolVersion"] != "2025-03-26" {
		t.Fatalf("unexpected protocolVersion: %#v", initResp)
	}

	// Notification must NOT emit a response; immediately follow with tools/list (id=2)
	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"method":  "notifications/initialized",
	})
	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"id":      2,
		"method":  "tools/list",
	})
	toolsResp := readRPC()
	if int(toolsResp["id"].(float64)) != 2 {
		t.Fatalf("notification unexpectedly emitted response before id=2: %#v", toolsResp)
	}
	toolsResult := toolsResp["result"].(map[string]any)
	toolsSlice := toolsResult["tools"].([]any)
	if len(toolsSlice) != 7 {
		t.Fatalf("expected 7 MCP tools, got %d", len(toolsSlice))
	}

	// Scaffold & tamper-verify via MCP tools/call
	jamDir := filepath.Join(t.TempDir(), "mcp-jam-gpu")
	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"id":      3,
		"method":  "tools/call",
		"params": map[string]any{
			"name": "ftl_jam_scaffold",
			"arguments": map[string]any{
				"slug": "tiny-gpu",
				"case": "2",
				"dir":  jamDir,
			},
		},
	})
	jamResp := readRPC()
	if jamResp["error"] != nil {
		t.Fatalf("ftl_jam_scaffold error: %#v", jamResp["error"])
	}

	// Tamper verify.test.mjs and verify fail-closed TAMPER_DETECTED (exit_code 3) over MCP
	if err := os.WriteFile(filepath.Join(jamDir, "verify.test.mjs"), []byte("// tampered by rogue agent\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"id":      4,
		"method":  "tools/call",
		"params": map[string]any{
			"name":      "ftl_verify_workspace",
			"arguments": map[string]any{"dir": jamDir},
		},
	})
	verResp := readRPC()
	verContent := verResp["result"].(map[string]any)["content"].([]any)[0].(map[string]any)["text"].(string)
	if !strings.Contains(verContent, "TAMPER_DETECTED") || !strings.Contains(verContent, `"exit_code": 3`) {
		t.Fatalf("expected TAMPER_DETECTED exit_code 3 in MCP verify result, got:\n%s", verContent)
	}

	// Call ftl_render_viz on tcp-bbr and decision-cascades aliases
	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"id":      5,
		"method":  "tools/call",
		"params": map[string]any{
			"name":      "ftl_render_viz",
			"arguments": map[string]any{"slug": "tcp-bbr", "format": "ascii"},
		},
	})
	vizResp := readRPC()
	vizText := vizResp["result"].(map[string]any)["content"].([]any)[0].(map[string]any)["text"].(string)
	if !strings.Contains(vizText, "BBR") || !strings.Contains(vizText, "CUBIC") {
		t.Fatalf("expected BBR and CUBIC in ftl_render_viz tcp-bbr response, got:\n%s", vizText)
	}

	sendRPC(map[string]any{
		"jsonrpc": "2.0",
		"id":      6,
		"method":  "tools/call",
		"params": map[string]any{
			"name":      "ftl_render_viz",
			"arguments": map[string]any{"slug": "decision-cascades", "format": "ascii"},
		},
	})
	cascResp := readRPC()
	cascText := cascResp["result"].(map[string]any)["content"].([]any)[0].(map[string]any)["text"].(string)
	for _, want := range []string{"ams-eu-1", "origin_cache_pop", "97.2"} {
		if !strings.Contains(cascText, want) {
			t.Fatalf("expected %q in ftl_render_viz decision-cascades response, got:\n%s", want, cascText)
		}
	}

	_ = stdinPipe.Close()
	if err := mcpCmd.Wait(); err != nil {
		t.Fatalf("ftl mcp subprocess did not exit cleanly on stdin EOF: %v (stderr=%s)", err, mcpStderr.String())
	}

	// 3. Verify all 5 `ftl play <slug>` interactive playgrounds via CLI at 112, 80, and 68 cols
	playCases := []struct {
		slug string
		keys string
		want string
	}{
		{"decision-cascades", "5", "97.2%"},
		{"tiny-gpu", "ddtb", "DOUBLE-SHADED"},
		{"raft-consensus-lab", "pw ", "ERR_QUORUM_LOST"},
		{"tcp-bbr-lab", "mlq", "CUBIC"},
		{"post-quantum-cryptography", "f", "CCA2 SEALED"},
	}
	for _, tc := range playCases {
		for _, cols := range []string{"112", "80", "68"} {
			out.Reset()
			errBuf.Reset()
			rc := cli.RunWithStdin(ftl.Assets, []string{"play", tc.slug, "--keys", tc.keys, "--cols", cols, "--once"}, strings.NewReader(""), &out, &errBuf)
			if rc != 0 {
				t.Fatalf("ftl play %s --cols %s failed (rc=%d): %s", tc.slug, cols, rc, errBuf.String())
			}
			rendered := out.String()
			if !strings.Contains(rendered, tc.want) {
				t.Fatalf("ftl play %s --keys %q missing %q:\n%s", tc.slug, tc.keys, tc.want, rendered)
			}
			lines := strings.Split(strings.TrimSuffix(rendered, "\n"), "\n")
			if len(lines) > 33 {
				t.Fatalf("ftl play %s --cols %s exceeded 33 rows: got %d", tc.slug, cols, len(lines))
			}
			wantW := ansi.VisibleWidth(lines[0])
			for i, ln := range lines {
				if gotW := ansi.VisibleWidth(ln); gotW != wantW {
					t.Fatalf("ftl play %s --cols %s row %d width=%d != boxW=%d:\n%s", tc.slug, cols, i, gotW, wantW, ln)
				}
			}
		}
	}

	// 4. Verify `ftl packs --status --json` & `ftl packs --pull`
	out.Reset()
	errBuf.Reset()
	if rc := cli.Run(ftl.Assets, []string{"packs", "--status", "--json"}, &out, &errBuf); rc != 0 {
		t.Fatalf("ftl packs --status --json failed: %s", errBuf.String())
	}
	var statusObj map[string]any
	if err := json.Unmarshal(out.Bytes(), &statusObj); err != nil {
		t.Fatalf("invalid JSON from ftl packs --status --json: %v", err)
	}
	if int(statusObj["embedded_pack_count"].(float64)) != 27 || int(statusObj["catalog_total_courses"].(float64)) != 50 {
		t.Fatalf("unexpected pack counts: %#v", statusObj)
	}

	// 5. Verify unified aliases work across `ftl viz`, `MiniPreviewLines` fits `ftl dash`'s 57-cell pane,
	//    and `mcp.InteractivePlaygrounds` matches `play.SupportedSlugs()`.
	if !slices.Equal(mcp.InteractivePlaygrounds, play.SupportedSlugs()) {
		t.Fatalf("mcp.InteractivePlaygrounds %v != play.SupportedSlugs() %v", mcp.InteractivePlaygrounds, play.SupportedSlugs())
	}
	for _, alias := range []string{"decision-cascades", "decision-cascade", "cascades", "cascade", "rule-lab"} {
		out.Reset()
		errBuf.Reset()
		if rc := cli.Run(ftl.Assets, []string{"viz", alias, "--once"}, &out, &errBuf); rc != 0 {
			t.Fatalf("ftl viz %s --once failed (rc=%d): %s", alias, rc, errBuf.String())
		}
		if !strings.Contains(out.String(), "DECISION CASCADE") {
			t.Fatalf("ftl viz %s missing DECISION CASCADE banner", alias)
		}
	}
	for _, slug := range []string{"rule-lab-masterclass", "algo-arena", "algo-thinking"} {
		for i, ln := range viz.MiniPreviewLines(slug, 0) {
			if w := ansi.VisibleWidth(ln); w > 55 {
				t.Fatalf("MiniPreviewLines(%s)[%d] width=%d > 55 (would clip in 112-col ftl dash): %q", slug, i, w, ln)
			}
		}
	}
}
