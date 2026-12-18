package cli

import (
	"bytes"
	"encoding/json"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"testing/fstest"

	"github.com/itsHabib/free-to-learn/cli"
)

func sampleExamples() fstest.MapFS {
	return fstest.MapFS{
		"examples/index.json": {Data: []byte(`[
			{"id":"orrery","title":"Orbit","tip":"Move the label with the planet.","tags":["rotation"],
			 "starting":"optics.js","files":["SKILL.md","optics.js","PATTERN.md"]},
			{"id":"pin-a-label","title":"Label an object","tip":"Project the anchor first.","tags":["text"],
			 "course":"tiny-gpu","module":2,"entry":"scripts/example.mjs","check":"node scripts/check.mjs",
			 "files":["SKILL.md","scripts/example.mjs","scripts/check.mjs","diagram.png"]}
		]`)},
		"examples/orrery/SKILL.md":                 {Data: []byte("# Orbit guide\n")},
		"examples/orrery/optics.js":                {Data: []byte("const front = 1\n")},
		"examples/orrery/PATTERN.md":               {Data: []byte("# Check depth\r\nA marker at z < 1 can hide.\n")},
		"examples/pin-a-label/SKILL.md":            {Data: []byte("# Project a point\n")},
		"examples/pin-a-label/PATTERN.md":          {Data: []byte("unlisted")},
		"examples/pin-a-label/scripts/example.mjs": {Data: []byte("  const x = 1 < 2;\r\n// end")},
		"examples/pin-a-label/scripts/check.mjs":   {Data: []byte("throw Error('do not execute')")},
		"examples/pin-a-label/diagram.png":         {Data: []byte{137, 80, 78, 71}},
		"examples/pin-a-label/notes.md":            {Data: []byte("unlisted")},
	}
}

func exampleRunner(t *testing.T, assets fs.FS) func(bool, ...string) string {
	return func(success bool, args ...string) string {
		t.Helper()
		var out, errs bytes.Buffer
		if rc := Run(assets, args, &out, &errs); (rc == 0) != success || (errs.Len() == 0) != success {
			t.Fatalf("ftl %v returned %d: %s", args, rc, errs.String())
		}
		return out.String()
	}
}

func TestExampleCommands(t *testing.T) {
	assets := sampleExamples()
	run := exampleRunner(t, assets)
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
	if strings.Contains(guide, "--edited") || strings.Contains(guide, "Check the edit") {
		t.Fatalf("advertised a missing edit: %s", guide)
	}
	want := assets["examples/pin-a-label/scripts/example.mjs"].Data
	if got := run(true, "example", "pin-a-label", "--file", "scripts/example.mjs"); got != string(want) {
		t.Fatalf("source changed: %q", got)
	}
	run(false, "example", "pin-a-label", "--file", "diagram.png")
	run(false, "example", "pin-a-label", "--file", "notes.md")
	dir := filepath.Join(t.TempDir(), "label demo")
	run(false, "example", "pin-a-label", "--edited", "--out", dir)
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

func TestExampleHandoff(t *testing.T) {
	assets := sampleExamples()
	assets["examples/index.json"].Data = []byte(`[
		{"id":"orrery","files":["SKILL.md","HANDOFF.md","workshop.html"]},
		{"id":"pin-a-label","files":["SKILL.md"]}
	]`)
	assets["examples/orrery/HANDOFF.md"] = &fstest.MapFile{Data: []byte("Change only isVisible.\n")}
	assets["examples/orrery/workshop.html"] = &fstest.MapFile{Data: []byte("<title>Orbit</title>")}
	assets["examples/pin-a-label/HANDOFF.md"] = &fstest.MapFile{Data: []byte("unlisted")}
	run := exampleRunner(t, assets)
	guide := run(true, "example", "orrery")
	for _, want := range []string{"ready-to-paste one-function job", "ftl example orrery --file HANDOFF.md", "open workshop.html"} {
		if !strings.Contains(guide, want) {
			t.Fatalf("missing %q in %s", want, guide)
		}
	}
	if got := run(true, "example", "orrery", "--file", "HANDOFF.md"); got != "Change only isVisible.\n" {
		t.Fatalf("handoff changed: %q", got)
	}
	dir := filepath.Join(t.TempDir(), "orbit")
	copied := run(true, "example", "orrery", "--out", dir)
	if !strings.Contains(copied, "Open HANDOFF.md") || !strings.Contains(copied, "open workshop.html") {
		t.Fatalf("missing instructions after export: %s", copied)
	}
	if _, err := os.Stat(filepath.Join(dir, "workshop.html")); err != nil {
		t.Fatal(err)
	}
	other := run(true, "example", "pin-a-label")
	if strings.Contains(other, "HANDOFF.md") || strings.Contains(other, "workshop.html") {
		t.Fatalf("advertised an unlisted handoff or workshop: %s", other)
	}
	assets["examples/index.json"].Data = []byte(`[{"id":"orrery","files":["SKILL.md","HANDOFF.md"]}]`)
	guide = run(true, "example", "orrery")
	if !strings.Contains(guide, "--file HANDOFF.md") || strings.Contains(guide, "workshop.html") {
		t.Fatalf("wrong advice for a handoff without a workshop: %s", guide)
	}
}

func TestTipsPattern(t *testing.T) {
	assets := sampleExamples()
	run := exampleRunner(t, assets)
	want := string(assets["examples/orrery/PATTERN.md"].Data)
	if text := run(true, "tips", "rotation", "--pattern"); text != want {
		t.Fatalf("did not return the original pattern verbatim: %q", text)
	}
	var match struct{ ID, File, Content string }
	out := run(true, "tips", "--pattern", "rotation", "--json")
	if json.Unmarshal([]byte(out), &match) != nil || match.ID != "orrery" || match.File != "PATTERN.md" || match.Content != want {
		t.Fatal(out)
	}
	// A topic may have no hits, an unlisted file, or several equally good hits.
	run(false, "tips", "--pattern")
	run(false, "tips", "quiche", "--pattern")
	run(false, "tips", "project the anchor", "--pattern")
	for _, args := range [][]string{{"tips", "--file", "SKILL.md"}, {"tips", "--pattern", "--edited"}} {
		run(false, args...)
	}
	// A course guide without a listed pattern must neither tie with a
	// pattern nor hide it, even when it covers more of the query.
	index := assets["examples/index.json"]
	index.Data = bytes.ReplaceAll(index.Data, []byte(`"text"`), []byte(`"rotation"`))
	for _, query := range []string{"rotation", "rotation anchor"} {
		if text := run(true, "tips", query, "--pattern"); text != want {
			t.Fatalf("unavailable pattern affected %q: %q", query, text)
		}
	}
	// A tie between two available patterns still calls for a choice.
	index.Data = bytes.Replace(index.Data, []byte(`"files":["SKILL.md","scripts`), []byte(`"files":["SKILL.md","PATTERN.md","scripts`), 1)
	var stdout, stderr bytes.Buffer
	if code := Run(assets, []string{"tips", "rotation", "--pattern"}, &stdout, &stderr); code == 0 ||
		stdout.Len() != 0 || !strings.Contains(stderr.String(), "orrery (Orbit)") || !strings.Contains(stderr.String(), "pin-a-label") {
		t.Fatalf("ambiguous pattern must offer choices, got %d %q %q", code, stdout.String(), stderr.String())
	}
	// An outdated index can list a file which has since disappeared.
	delete(assets, "examples/pin-a-label/PATTERN.md")
	if text := run(true, "tips", "rotation anchor", "--pattern"); text != want {
		t.Fatalf("missing pattern blocked a usable match: %q", text)
	}
}

func TestExamplePattern(t *testing.T) {
	assets := sampleExamples()
	run := exampleRunner(t, assets)
	if !strings.Contains(run(true, "example", "orrery"), "ftl example orrery --pattern") {
		t.Fatal("missing pattern shortcut in summary")
	}
	if strings.Contains(run(true, "example", "pin-a-label"), "--pattern") {
		t.Fatal("advertised an unlisted pattern")
	}
	run(false, "example", "pin-a-label", "--pattern")
	want := string(assets["examples/orrery/PATTERN.md"].Data)
	if got := run(true, "example", "orrery", "--pattern"); got != want {
		t.Fatalf("pattern changed: %q", got)
	}
	got := run(true, "example", "--pattern", "orrery", "--json")
	if got != run(true, "example", "orrery", "--file", "PATTERN.md", "--json") {
		t.Fatalf("pattern JSON differs from file response: %s", got)
	}
	for _, args := range [][]string{{"help"}, {"example", "--help"}} {
		var help bytes.Buffer
		if rc := Run(assets, args, &help, &help); rc != 0 || !strings.Contains(help.String(), "--pattern") {
			t.Fatalf("missing pattern help for %v: %s", args, help.String())
		}
	}
	dir := filepath.Join(t.TempDir(), "no-copy")
	for _, flags := range [][]string{{"--edited"}, {"--out", dir}, {"--file", "PATTERN.md"}} {
		args := append([]string{"example", "orrery", "--pattern"}, flags...)
		var out, errs bytes.Buffer
		if rc := Run(assets, args, &out, &errs); rc != 2 || out.Len() != 0 || !strings.Contains(errs.String(), "--pattern") {
			t.Fatalf("ftl %v returned %d, stdout %q, stderr %q", args, rc, out.String(), errs.String())
		}
	}
	if _, err := os.Stat(dir); !os.IsNotExist(err) {
		t.Fatalf("pattern request left a destination: %v", err)
	}
}

func TestGuidedExample(t *testing.T) {
	run := exampleRunner(t, ftl.Assets)
	guide := run(true, "example", "radio-dial")
	for _, want := range []string{
		"Motion", "--file rule.js", "--file SKILL.md", "--edited --file app.js", "--edited --out",
		"90 to 94", "100 MHz", "node check.mjs tests the original", "may fail after editing",
	} {
		if !strings.Contains(guide, want) {
			t.Fatalf("missing %q in %s", want, guide)
		}
	}
	run(false, "example", "radio-dial", "--edited")
	run(false, "example", "radio-dial", "--edited", "--file", "../index.json")
	run(false, "example", "radio-dial", "--file", "--edited")
	run(false, "example", "radio-dial", "--file", "rule.js", "--edited", "--out", t.TempDir())
	dir := filepath.Join(t.TempDir(), "edited setlist")
	out := run(true, "example", "--edited", "setlist", "--out", dir, "--json")
	var receipt struct {
		Edited        bool
		Files         []string
		Verify, Check string
	}
	if err := json.Unmarshal([]byte(out), &receipt); err != nil || !receipt.Edited ||
		!strings.Contains(receipt.Verify, "0:04") || receipt.Check != "" {
		t.Fatalf("edited copy instructions: %s (%v)", out, err)
	}
	run(false, "example", "setlist", "--out", dir)
	run(false, "example", "setlist", "--edited", "--out", dir)
	// Compare the folder with both source variants. The sort uses two files.
	changed := 0
	for _, name := range receipt.Files {
		source := run(true, "example", "setlist", "--file", name)
		edited := run(true, "example", "setlist", "--edited", "--file", name)
		data, err := os.ReadFile(filepath.Join(dir, name))
		if err != nil || string(data) != edited {
			t.Fatalf("edited file and copy disagree on %s (%v)", name, err)
		}
		if source != edited {
			changed++
			if (name != "index.html" && name != "setlist.js") || !strings.Contains(edited, "short") {
				t.Errorf("unexpected change to %s", name)
			}
		}
	}
	if changed != 2 {
		t.Fatalf("changed %d files, want 2", changed)
	}
}

func TestStaleEditLeavesNoCopy(t *testing.T) {
	assets := sampleExamples()
	assets["examples/index.json"].Data = []byte(`[{
		"id":"pin-a-label","files":["SKILL.md","scripts/example.mjs"],
		"edit":[["scripts/example.mjs","const x","const y"],["old.js","a","b"]]
	}]`)
	dir := filepath.Join(t.TempDir(), "new")
	run := exampleRunner(t, assets)
	run(false, "example", "pin-a-label", "--edited", "--out", dir)
	if _, err := os.Stat(dir); !os.IsNotExist(err) {
		t.Fatalf("invalid edit left a destination: %v", err)
	}
	run(false, "example", "pin-a-label", "--edited", "--file", "scripts/example.mjs")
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
		`{"query":"rotation","file":"PATTERN.md"}`:               `"content":"# Check depth`,
		`{"query":"rotation","file":"SKILL.md"}`:                 `"code":-32602`,
		`{"query":"rotation","file":"PATTERN.md","edited":true}`: `"code":-32602`,
		`{"query":"","file":"PATTERN.md"}`:                       `"code":-32602`,
		`{"query":"rotation"}`:                                   `"tips":[{"id":"orrery"`,
		`{"id":"orrery","file":"PATTERN.md"}`:                    `"content":"# Check depth`,
		`{"id":"pin-a-label","file":"PATTERN.md"}`:               `"isError":true`,
		`{"id":"pin-a-label"}`:                                   `"skill":"# Project a point`,
		`{"id":"pin-a-label","file":"scripts/example.mjs"}`:      `"content":"  const x`,
		`{"id":"pin-a-label","file":"notes.md"}`:                 `"isError":true`,
		`{"file":"SKILL.md"}`:                                    `"code":-32602`,
		`{"id":"pin-a-label","query":"label"}`:                   `"code":-32602`,
		`{"id":"pin-a-label","out":"label demo"}`:                `"code":-32602`,
	} {
		if res := call(args); !strings.Contains(res, want) {
			t.Fatalf("missing %q in %s", want, res)
		}
	}
}
