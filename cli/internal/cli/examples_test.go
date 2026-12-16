package cli

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"testing/fstest"
)

func sampleExamples() fstest.MapFS {
	return fstest.MapFS{
		"examples/index.json": {Data: []byte(`[
			{"id":"orrery","title":"Orbit","tip":"Move the label with the planet.","tags":["rotation"]},
			{"id":"pin-a-label","title":"Label an object","tip":"Project the anchor first.","tags":["text"],
			 "course":"tiny-gpu","module":2,"entry":"scripts/example.mjs","check":"node scripts/check.mjs",
			 "files":["SKILL.md","scripts/example.mjs","scripts/check.mjs","diagram.png"]}
		]`)},
		"examples/pin-a-label/SKILL.md":            {Data: []byte("# Project a point\n")},
		"examples/pin-a-label/scripts/example.mjs": {Data: []byte("  const x = 1 < 2;\r\n// end")},
		"examples/pin-a-label/scripts/check.mjs":   {Data: []byte("throw Error('do not execute')")},
		"examples/pin-a-label/diagram.png":         {Data: []byte{137, 80, 78, 71}},
		"examples/pin-a-label/notes.md":            {Data: []byte("unlisted")},
	}
}

func TestExampleCommands(t *testing.T) {
	assets := sampleExamples()
	run := func(success bool, args ...string) string {
		t.Helper()
		var out, errs bytes.Buffer
		if rc := Run(assets, args, &out, &errs); (rc == 0) != success || (errs.Len() == 0) != success {
			t.Fatalf("ftl %v returned %d: %s", args, rc, errs.String())
		}
		return out.String()
	}
	for _, cmd := range []string{"tips", "tip", "examples"} {
		var hits []struct{ ID string }
		out := run(true, cmd, "Pin", "a", "label", "--json")
		if json.Unmarshal([]byte(out), &hits) != nil || len(hits) == 0 || hits[0].ID != "pin-a-label" {
			t.Fatalf("unexpected hits: %s", out)
		}
	}
	if tips := run(true, "tips"); !strings.Contains(tips, "ftl example orrery") || !strings.Contains(tips, "ftl example pin-a-label") {
		t.Fatal(tips)
	}
	guide := run(true, "example", "pin-a-label")
	for _, want := range []string{"# Project a point", "--file scripts/example.mjs", "--out", "node scripts/check.mjs", "ftl learn tiny-gpu --module 2"} {
		if !strings.Contains(guide, want) {
			t.Fatalf("missing %q in %s", want, guide)
		}
	}
	want := assets["examples/pin-a-label/scripts/example.mjs"].Data
	if got := run(true, "example", "pin-a-label", "--file", "scripts/example.mjs"); got != string(want) {
		t.Fatalf("source changed: %q", got)
	}
	run(false, "example", "pin-a-label", "--file", "diagram.png")
	run(false, "example", "pin-a-label", "--file", "notes.md")
	dir := filepath.Join(t.TempDir(), "label demo")
	run(false, "example", "pin-a-label", "--file", "SKILL.md", "--out", dir)
	run(true, "example", "pin-a-label", "--out", dir)
	for _, name := range []string{"SKILL.md", "scripts/example.mjs", "scripts/check.mjs", "diagram.png"} {
		data, err := os.ReadFile(filepath.Join(dir, name))
		if err != nil || !bytes.Equal(data, assets["examples/pin-a-label/"+name].Data) {
			t.Fatalf("copy of %s: %q, %v", name, data, err)
		}
	}
	if _, err := os.Stat(filepath.Join(dir, "notes.md")); !os.IsNotExist(err) {
		t.Fatal("copied an unlisted file")
	}
	run(false, "example", "pin-a-label", "--out", dir)
	run(false, "example", "pin-a-label", "--out", t.TempDir())
}

func TestExamplesMCP(t *testing.T) {
	assets := sampleExamples()
	call := func(args string) string {
		t.Helper()
		in := `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ftl_examples","arguments":` + args + "}}\n"
		var out, errs bytes.Buffer
		if rc := RunWithStdin(assets, []string{"mcp"}, strings.NewReader(in), &out, &errs); rc != 0 {
			t.Fatalf("mcp: %d %s", rc, errs.String())
		}
		return out.String()
	}
	for args, want := range map[string]string{
		`{"query":"rotation"}`:                              `"tips":[{"id":"orrery"`,
		`{"id":"pin-a-label"}`:                              `"skill":"# Project a point`,
		`{"id":"pin-a-label","file":"scripts/example.mjs"}`: `"content":"  const x`,
		`{"id":"pin-a-label","file":"notes.md"}`:            `"isError":true`,
		`{"file":"SKILL.md"}`:                               `"code":-32602`,
		`{"id":"pin-a-label","query":"label"}`:              `"code":-32602`,
		`{"id":"pin-a-label","out":"label demo"}`:           `"code":-32602`,
	} {
		if res := call(args); !strings.Contains(res, want) {
			t.Fatalf("missing %q in %s", want, res)
		}
	}
}
