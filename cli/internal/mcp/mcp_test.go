package mcp

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"testing"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/studio"
)

// ---- helpers --------------------------------------------------------------

type rpcMsg struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      json.RawMessage `json:"id"`
	Result  json.RawMessage `json:"result"`
	Error   *rpcError       `json:"error"`
}

func req(id any, method string, params any) string {
	m := map[string]any{"jsonrpc": "2.0", "method": method}
	if id != nil {
		m["id"] = id
	}
	if params != nil {
		m["params"] = params
	}
	b, _ := json.Marshal(m)
	return string(b)
}

func serve(t *testing.T, input string) (string, string) {
	t.Helper()
	var out, errBuf bytes.Buffer
	opts := Options{StateDir: t.TempDir(), Debug: true}
	if err := ServeStdio(ftl.Assets, strings.NewReader(input), &out, &errBuf, opts); err != nil {
		t.Fatalf("ServeStdio: %v (stderr=%s)", err, errBuf.String())
	}
	return out.String(), errBuf.String()
}

func parseLines(t *testing.T, out string) []rpcMsg {
	t.Helper()
	var msgs []rpcMsg
	sc := bufio.NewScanner(strings.NewReader(out))
	sc.Buffer(make([]byte, 1<<20), 16<<20)
	for sc.Scan() {
		line := sc.Text()
		if strings.TrimSpace(line) == "" {
			t.Fatalf("blank line on stdout")
		}
		var m rpcMsg
		if err := json.Unmarshal([]byte(line), &m); err != nil {
			t.Fatalf("stdout line is not JSON-RPC: %q (%v)", line, err)
		}
		if m.JSONRPC != "2.0" {
			t.Fatalf("missing jsonrpc 2.0: %q", line)
		}
		msgs = append(msgs, m)
	}
	return msgs
}

// session runs requests in newline framing with fresh state and returns responses keyed by id.
type session struct {
	t        *testing.T
	stateDir string
}

func newSession(t *testing.T) *session { return &session{t: t, stateDir: t.TempDir()} }

func (s *session) run(lines ...string) []rpcMsg {
	s.t.Helper()
	var out, errBuf bytes.Buffer
	in := strings.Join(lines, "\n") + "\n"
	if err := ServeStdio(ftl.Assets, strings.NewReader(in), &out, &errBuf, Options{StateDir: s.stateDir}); err != nil {
		s.t.Fatalf("ServeStdio: %v", err)
	}
	return parseLines(s.t, out.String())
}

type callOutcome struct {
	IsError    bool
	Text       string
	Structured map[string]any
}

func (s *session) call(tool string, args map[string]any) callOutcome {
	s.t.Helper()
	msgs := s.run(req(1, "tools/call", map[string]any{"name": tool, "arguments": args}))
	if len(msgs) != 1 {
		s.t.Fatalf("expected 1 response, got %d", len(msgs))
	}
	if msgs[0].Error != nil {
		s.t.Fatalf("%s returned JSON-RPC error %d: %s", tool, msgs[0].Error.Code, msgs[0].Error.Message)
	}
	var r struct {
		Content []struct {
			Type string `json:"type"`
			Text string `json:"text"`
		} `json:"content"`
		StructuredContent map[string]any `json:"structuredContent"`
		IsError           bool           `json:"isError"`
	}
	if err := json.Unmarshal(msgs[0].Result, &r); err != nil {
		s.t.Fatalf("decode tool result: %v", err)
	}
	if len(r.Content) == 0 || r.Content[0].Type != "text" {
		s.t.Fatalf("%s: missing text content", tool)
	}
	return callOutcome{IsError: r.IsError, Text: r.Content[0].Text, Structured: r.StructuredContent}
}

func (s *session) callRPCError(tool string, args map[string]any) *rpcError {
	s.t.Helper()
	msgs := s.run(req(1, "tools/call", map[string]any{"name": tool, "arguments": args}))
	if len(msgs) != 1 || msgs[0].Error == nil {
		s.t.Fatalf("%s: expected JSON-RPC error, got %+v", tool, msgs)
	}
	return msgs[0].Error
}

func decode[T any](t *testing.T, raw json.RawMessage) T {
	t.Helper()
	var v T
	if err := json.Unmarshal(raw, &v); err != nil {
		t.Fatalf("decode: %v (%s)", err, raw)
	}
	return v
}

// ---- protocol & framing ---------------------------------------------------

func TestServeStdioNewlineSession(t *testing.T) {
	input := strings.Join([]string{
		req(1, "initialize", map[string]any{"protocolVersion": "2024-11-05", "capabilities": map[string]any{}, "clientInfo": map[string]any{"name": "test", "version": "0"}}),
		req(nil, "notifications/initialized", nil),
		"",
		req("ping-1", "ping", nil),
		req(3, "tools/list", nil),
		req(4, "resources/list", nil),
		req(5, "resources/templates/list", nil),
		req(6, "resources/read", map[string]any{"uri": "ftl://catalog"}),
		req(7, "resources/read", map[string]any{"uri": "ftl://skill"}),
		req(8, "resources/read", map[string]any{"uri": "ftl://course/tiny-gpu"}),
		req(9, "resources/read", map[string]any{"uri": "ftl://course/tiny-gpu/module/1"}),
		req(nil, "notifications/cancelled", map[string]any{"requestId": 3}),
	}, "\n") + "\n"
	out, _ := serve(t, input)
	msgs := parseLines(t, out)
	if len(msgs) != 9 {
		t.Fatalf("expected 9 responses (notifications get none), got %d:\n%s", len(msgs), out)
	}
	wantIDs := []string{"1", `"ping-1"`, "3", "4", "5", "6", "7", "8", "9"}
	for i, m := range msgs {
		if string(m.ID) != wantIDs[i] {
			t.Fatalf("response %d id = %s, want %s", i, m.ID, wantIDs[i])
		}
		if m.Error != nil {
			t.Fatalf("response %d error: %+v", i, m.Error)
		}
	}

	init := decode[map[string]any](t, msgs[0].Result)
	if init["protocolVersion"] != "2024-11-05" {
		t.Fatalf("protocolVersion = %v", init["protocolVersion"])
	}
	caps := init["capabilities"].(map[string]any)
	if caps["tools"].(map[string]any)["listChanged"] != false || caps["resources"].(map[string]any)["subscribe"] != false {
		t.Fatalf("capabilities = %v", caps)
	}
	si := init["serverInfo"].(map[string]any)
	if si["name"] != "ftl" || si["version"] != ftl.Version {
		t.Fatalf("serverInfo = %v", si)
	}
	instr, _ := init["instructions"].(string)
	if !strings.Contains(instr, "ftl_examples") || !strings.Contains(instr, "PATTERN.md") {
		t.Fatal("a build request needs a short example lookup")
	}
	if !strings.Contains(instr, "predict") || !strings.Contains(instr, "verify.test.mjs") {
		t.Fatalf("instructions missing Socratic/anti-tamper guidance: %q", instr)
	}

	if string(msgs[1].Result) != "{}" {
		t.Fatalf("ping result = %s, want {}", msgs[1].Result)
	}

	tools := decode[struct {
		Tools []struct {
			Name        string         `json:"name"`
			Description string         `json:"description"`
			InputSchema map[string]any `json:"inputSchema"`
			Annotations map[string]any `json:"annotations"`
		} `json:"tools"`
	}](t, msgs[2].Result)
	want := []string{"ftl_catalog", "ftl_learn_module", "ftl_exam_part_a", "ftl_jam_scaffold", "ftl_verify_workspace", "ftl_render_viz", "ftl_examples"}
	if studio.Edition == "studio" {
		want = append(want, "ftl_ocean_hint")
	}
	if len(tools.Tools) != len(want) {
		t.Fatalf("tools/list returned %d tools, want %d", len(tools.Tools), len(want))
	}
	for i, tl := range tools.Tools {
		if tl.Name != want[i] {
			t.Fatalf("tool %d = %s, want %s", i, tl.Name, want[i])
		}
		if tl.Name == "ftl_examples" && !strings.Contains(tl.Description, "PATTERN.md") {
			t.Fatalf("missing pattern lookup in %s description: %s", tl.Name, tl.Description)
		}
		if (tl.Name == "ftl_ocean_hint" || tl.Name == "ftl_examples") && (tl.Annotations["readOnlyHint"] != true || tl.Annotations["idempotentHint"] != true ||
			tl.Annotations["destructiveHint"] != false || tl.Annotations["openWorldHint"] != false) {
			t.Fatalf("unexpected %s annotations: %v", tl.Name, tl.Annotations)
		}
		if tl.InputSchema["type"] != "object" || tl.InputSchema["additionalProperties"] != false {
			t.Fatalf("%s schema not a closed object: %v", tl.Name, tl.InputSchema)
		}
		if _, ok := tl.InputSchema["required"].([]any); !ok {
			t.Fatalf("%s schema missing required list", tl.Name)
		}
		for _, k := range []string{"readOnlyHint", "idempotentHint", "destructiveHint"} {
			if _, ok := tl.Annotations[k].(bool); !ok {
				t.Fatalf("%s missing annotation %s", tl.Name, k)
			}
		}
	}

	resources := decode[struct {
		Resources []resourceDef `json:"resources"`
	}](t, msgs[3].Result)
	if len(resources.Resources) != 29 {
		t.Fatalf("resources/list = %d entries, want 29 (catalog, skill, 27 courses)", len(resources.Resources))
	}
	if resources.Resources[0].URI != "ftl://catalog" || resources.Resources[1].URI != "ftl://skill" {
		t.Fatalf("first resources = %v", resources.Resources[:2])
	}

	tpl := decode[struct {
		ResourceTemplates []resourceTemplateDef `json:"resourceTemplates"`
	}](t, msgs[4].Result)
	if len(tpl.ResourceTemplates) != 2 || tpl.ResourceTemplates[1].URITemplate != "ftl://course/{slug}/module/{number}" {
		t.Fatalf("templates = %+v", tpl.ResourceTemplates)
	}

	type contents struct {
		Contents []struct {
			URI      string `json:"uri"`
			MimeType string `json:"mimeType"`
			Text     string `json:"text"`
		} `json:"contents"`
	}
	cat := decode[contents](t, msgs[5].Result)
	if cat.Contents[0].MimeType != "application/json" || !strings.Contains(cat.Contents[0].Text, `"catalog_course_count": 50`) {
		t.Fatalf("ftl://catalog = %+v", cat.Contents[0].MimeType)
	}
	skill := decode[contents](t, msgs[6].Result)
	if skill.Contents[0].MimeType != "text/markdown" || !strings.Contains(skill.Contents[0].Text, "name: ftl") {
		t.Fatalf("ftl://skill wrong: %s", skill.Contents[0].MimeType)
	}
	course := decode[contents](t, msgs[7].Result)
	var syl courseSyllabus
	if err := json.Unmarshal([]byte(course.Contents[0].Text), &syl); err != nil {
		t.Fatalf("syllabus JSON: %v", err)
	}
	if syl.Slug != "tiny-gpu" || len(syl.LearnModules) != 5 || len(syl.PartB) != 3 || len(syl.PartC) != 3 || syl.PartA.TotalQuestions != 12 {
		t.Fatalf("syllabus = %+v", syl)
	}
	for _, leak := range []string{"required_insights", "passing_bar", "why_intuition_fails", "answer_key", `"correct":`} {
		if strings.Contains(course.Contents[0].Text, leak) {
			t.Fatalf("course syllabus leaks %q", leak)
		}
	}
	mod := decode[contents](t, msgs[8].Result)
	if mod.Contents[0].MimeType != "application/json" || !strings.Contains(mod.Contents[0].Text, `"number": 1`) {
		t.Fatalf("module resource = %s", mod.Contents[0].Text[:200])
	}
}

func TestInitializeNegotiatesProtocolVersion(t *testing.T) {
	cases := map[string]string{
		"2024-11-05": "2024-11-05",
		"2025-03-26": "2025-03-26",
		"2025-06-18": "2025-06-18",
		"":           "2025-03-26",
		"1999-01-01": "2025-03-26",
	}
	for asked, want := range cases {
		s := newSession(t)
		msgs := s.run(req(1, "initialize", map[string]any{"protocolVersion": asked}))
		got := decode[map[string]any](t, msgs[0].Result)["protocolVersion"]
		if got != want {
			t.Fatalf("asked %q got %v want %s", asked, got, want)
		}
	}
}

func TestContentLengthFraming(t *testing.T) {
	frame := func(body string) string {
		return fmt.Sprintf("Content-Length: %d\r\nContent-Type: application/vscode-jsonrpc; charset=utf-8\r\n\r\n%s", len(body), body)
	}
	input := frame(req(1, "initialize", map[string]any{"protocolVersion": "2025-03-26"})) +
		frame(req(nil, "notifications/initialized", nil)) +
		frame(req(2, "tools/list", nil)) +
		req(3, "ping", nil) + "\n" // a newline-framed message on the same stream stays newline-framed
	out, _ := serve(t, input)

	r := bufio.NewReader(strings.NewReader(out))
	var bodies []string
	for i := 0; i < 2; i++ {
		header, err := r.ReadString('\n')
		if err != nil || !strings.HasPrefix(header, "Content-Length: ") {
			t.Fatalf("frame %d header = %q (%v)\nfull output:\n%s", i, header, err, out)
		}
		n, _ := strconv.Atoi(strings.TrimSpace(strings.TrimPrefix(header, "Content-Length: ")))
		if blank, _ := r.ReadString('\n'); blank != "\r\n" {
			t.Fatalf("missing CRLF separator, got %q", blank)
		}
		body := make([]byte, n)
		if _, err := io.ReadFull(r, body); err != nil {
			t.Fatal(err)
		}
		bodies = append(bodies, string(body))
	}
	rest, _ := r.ReadString('\n')
	if !strings.Contains(rest, `"id":3`) || !strings.HasSuffix(rest, "\n") {
		t.Fatalf("trailing newline-framed ping response = %q", rest)
	}
	var init rpcMsg
	_ = json.Unmarshal([]byte(bodies[0]), &init)
	if string(init.ID) != "1" || !strings.Contains(string(init.Result), `"2025-03-26"`) {
		t.Fatalf("content-length initialize = %s", bodies[0])
	}
	if !strings.Contains(bodies[1], "ftl_render_viz") {
		t.Fatalf("content-length tools/list = %s", bodies[1][:120])
	}
}

func TestJSONRPCErrorsAndNotifications(t *testing.T) {
	s := newSession(t)
	msgs := s.run(
		`{"jsonrpc":"2.0","id":1,"method":"initialize"`, // truncated -> parse error
		req(2, "no/such/method", nil),
		`{"jsonrpc":"1.0","id":3,"method":"ping"}`,
		`{"jsonrpc":"2.0","id":{"bad":true},"method":"ping"}`,
		req(nil, "no/such/notification", nil),
		req(6, "resources/read", map[string]any{"uri": "ftl://course/../../etc/passwd"}),
		req(7, "resources/read", map[string]any{"uri": "ftl://course/jit-compiler"}),
		req(8, "tools/call", map[string]any{"name": "ftl_nope", "arguments": map[string]any{}}),
		req(9, "tools/call", map[string]any{"name": "ftl_catalog", "arguments": map[string]any{"bogus": 1}}),
	)
	if len(msgs) != 8 {
		t.Fatalf("expected 8 responses, got %d", len(msgs))
	}
	expect := []struct {
		id   string
		code int
	}{
		{"null", codeParseError},
		{"2", codeMethodNotFound},
		{"3", codeInvalidRequest},
		{"null", codeInvalidRequest},
		{"6", codeInvalidParams},
		{"7", codeInvalidParams},
		{"8", codeInvalidParams},
		{"9", codeInvalidParams},
	}
	for i, e := range expect {
		if string(msgs[i].ID) != e.id || msgs[i].Error == nil || msgs[i].Error.Code != e.code {
			t.Fatalf("msg %d = id %s err %+v, want id %s code %d", i, msgs[i].ID, msgs[i].Error, e.id, e.code)
		}
	}
	// A batch gets one array response holding only the non-notification replies.
	var out bytes.Buffer
	_ = ServeStdio(ftl.Assets, strings.NewReader(`[`+req(10, "ping", nil)+`,`+req(nil, "notifications/initialized", nil)+`]`+"\n"), &out, nil, Options{StateDir: t.TempDir()})
	var batch []rpcMsg
	if err := json.Unmarshal(out.Bytes(), &batch); err != nil || len(batch) != 1 || string(batch[0].ID) != "10" {
		t.Fatalf("batch response = %s (%v)", out.String(), err)
	}
}

func TestOversizedMessageIsRejectedWithoutBuffering(t *testing.T) {
	huge := `{"jsonrpc":"2.0","id":1,"method":"ping","params":{"pad":"` + strings.Repeat("x", MaxMessageBytes+10) + `"}}`
	out, _ := serve(t, huge+"\n"+req(2, "ping", nil)+"\n")
	msgs := parseLines(t, out)
	if len(msgs) != 2 || msgs[0].Error == nil || msgs[0].Error.Code != codeInvalidRequest || string(msgs[1].ID) != "2" {
		t.Fatalf("oversize handling = %+v", msgs)
	}

	cl := fmt.Sprintf("Content-Length: %d\r\n\r\n", MaxMessageBytes+1) + strings.Repeat(" ", MaxMessageBytes+1)
	body := req(3, "ping", nil)
	cl += fmt.Sprintf("Content-Length: %d\r\n\r\n%s", len(body), body)
	out, _ = serve(t, cl)
	if !strings.Contains(out, "byte limit") || !strings.Contains(out, `"id":3`) {
		t.Fatalf("content-length oversize handling = %q", out)
	}
}

func TestStdoutCarriesOnlyJSONRPCAndDebugGoesToStderr(t *testing.T) {
	out, errOut := serve(t, req(1, "ping", nil)+"\n"+req(nil, "notifications/initialized", nil)+"\n")
	if strings.Count(out, "\n") != 1 || !strings.HasPrefix(out, `{"jsonrpc":"2.0"`) {
		t.Fatalf("stdout = %q", out)
	}
	if !strings.Contains(errOut, "notification notifications/initialized") {
		t.Fatalf("debug log missing from stderr: %q", errOut)
	}
}

// ---- tools ----------------------------------------------------------------

func TestToolCatalog(t *testing.T) {
	s := newSession(t)
	full := s.call("ftl_catalog", map[string]any{})
	if full.IsError {
		t.Fatal(full.Text)
	}
	st := full.Structured
	if st["catalog_course_count"].(float64) != 50 || st["embedded_pack_count"].(float64) != 27 || st["match_count"].(float64) != 50 {
		t.Fatalf("catalog counts = %v %v %v", st["catalog_course_count"], st["embedded_pack_count"], st["match_count"])
	}
	pg := st["interactive_playgrounds"].([]any)
	if len(pg) != 5 || pg[0] != "rule-lab-masterclass" || pg[3] != "tcp-bbr-lab" {
		t.Fatalf("playgrounds = %v", pg)
	}

	emb := s.call("ftl_catalog", map[string]any{"embedded_only": true})
	if emb.Structured["match_count"].(float64) != 27 {
		t.Fatalf("embedded_only match_count = %v", emb.Structured["match_count"])
	}

	q := s.call("ftl_catalog", map[string]any{"query": "RAFT"})
	courses := q.Structured["courses"].([]any)
	if len(courses) != 1 || courses[0].(map[string]any)["slug"] != "raft-consensus-lab" {
		t.Fatalf("query RAFT = %v", courses)
	}
	c0 := courses[0].(map[string]any)
	if c0["has_playground"] != true || c0["learn_modules"].(float64) != 5 || c0["part_a_questions"].(float64) != 12 ||
		c0["part_b_labs"].(float64) != 3 || c0["part_c_challenges"].(float64) != 3 {
		t.Fatalf("raft course counts = %v", c0)
	}

	one := s.call("ftl_catalog", map[string]any{"slug": "gpu"})
	if one.IsError {
		// "gpu" is not a catalog alias; the canonical slug must work.
		one = s.call("ftl_catalog", map[string]any{"slug": "tiny-gpu"})
	}
	course := one.Structured["course"].(map[string]any)
	if course["slug"] != "tiny-gpu" || len(course["module_titles"].([]any)) != 5 || len(course["part_b_lab_titles"].([]any)) != 3 {
		t.Fatalf("single course = %v", course)
	}

	optIn := s.call("ftl_catalog", map[string]any{"slug": "jit-compiler"})
	oc := optIn.Structured["course"].(map[string]any)
	if oc["embedded_pack"] != false || oc["install_hint"] != "ftl packs pull jit-compiler" {
		t.Fatalf("opt-in course = %v", oc)
	}
}

func TestToolExamples(t *testing.T) {
	s := newSession(t)
	guide := s.call("ftl_examples", map[string]any{"id": "radio-dial"})
	for _, field := range []string{"starting", "challenge", "edit", "verify", "category"} {
		if guide.Structured[field] == nil {
			t.Fatalf("no %s in example guide", field)
		}
	}
	if guide.Structured["starting"] != "rule.js" || guide.Structured["check_scope"] != "original" {
		t.Fatalf("missing starting file or check scope: %v", guide.Structured)
	}
	file := map[string]any{"id": "radio-dial", "file": "app.js", "edited": true}
	edited := s.call("ftl_examples", file)
	delete(file, "edited")
	original := s.call("ftl_examples", file)
	source, ok := original.Structured["content"].(string)
	if !ok || !strings.Contains(source, "from: 90") || edited.Structured["edited"] != true ||
		edited.Structured["content"] != strings.Replace(source, "from: 90", "from: 94", 1) {
		t.Fatal("edited file differs from expected change or original was altered")
	}
	for _, args := range []map[string]any{
		{"id": "radio-dial", "edited": true},
		{"file": "app.js", "edited": true},
		{"id": "radio-dial", "file": "app.js", "edited": "true"},
		{"id": "radio-dial", "file": "app.js", "edited": true, "out": "demo"},
		{"id": "radio-dial", "file": "app.js", "edit": []string{"a", "b"}},
	} {
		if got := s.callRPCError("ftl_examples", args); got.Code != -32602 {
			t.Fatalf("expected invalid arguments for %v: %v", args, got)
		}
	}
}

func TestToolLearnModuleSocraticPause(t *testing.T) {
	s := newSession(t)
	pack, err := catalog.BySlug(ftl.Assets, "tiny-gpu")
	if err != nil {
		t.Fatal(err)
	}
	m2 := pack.LearnModules[1]

	full := s.call("ftl_learn_module", map[string]any{"slug": "tiny-gpu", "module": 2})
	if full.IsError {
		t.Fatal(full.Text)
	}
	for _, secret := range []string{m2.PredictionChallenge.WhyIntuitionFails, m2.OneVariableFlip.ExpectedInsight, m2.TransferCheck.AnswerKey} {
		if !strings.Contains(full.Text, jsonEscaped(secret)) {
			t.Fatalf("socratic_pause=false should include full beats; missing %q", secret[:40])
		}
	}

	paused := s.call("ftl_learn_module", map[string]any{"slug": "tiny-gpu", "module": 2, "socratic_pause": true})
	if paused.IsError {
		t.Fatal(paused.Text)
	}
	for _, secret := range []string{m2.PredictionChallenge.WhyIntuitionFails, m2.OneVariableFlip.ExpectedInsight, m2.TransferCheck.AnswerKey} {
		if strings.Contains(paused.Text, jsonEscaped(secret)) {
			t.Fatalf("socratic_pause=true leaked %q", secret[:40])
		}
	}
	for _, explanation := range append([]string{m2.OneVariableFlip.BeforeAfter, m2.OneVariableFlip.Change, m2.OneVariableFlip.MentalModelCheck, m2.TransferCheck.Prompt}, m2.Takeaways...) {
		if explanation != "" && strings.Contains(paused.Text, jsonEscaped(explanation)) {
			t.Fatalf("paused lesson included %q before the prediction", explanation)
		}
	}
	if !strings.Contains(paused.Text, jsonEscaped(m2.PredictionChallenge.Question)) {
		t.Fatal("paused view must keep the prediction question")
	}
	if paused.Structured["socratic_pause"] != true || len(paused.Structured["redacted_fields"].([]any)) != 8 {
		t.Fatalf("paused metadata = %v", paused.Structured)
	}

	done := s.call("ftl_learn_module", map[string]any{"slug": "tiny-gpu", "complete_module": 1})
	if done.IsError || done.Structured["action"] != "COMPLETED_MODULE" {
		t.Fatalf("complete_module = %s", done.Text)
	}
	next := s.call("ftl_learn_module", map[string]any{"slug": "tiny-gpu"})
	if next.Structured["module"].(map[string]any)["number"].(float64) != 2 {
		t.Fatalf("default module after completing 1 should be 2: %v", next.Structured["module"])
	}

	bad := s.call("ftl_learn_module", map[string]any{"slug": "tiny-gpu", "module": 9})
	if !bad.IsError {
		t.Fatal("module 9 should be a tool error")
	}
}

func jsonEscaped(s string) string {
	b, _ := json.Marshal(s)
	return strings.Trim(string(b), `"`)
}

func TestToolExamPartANoLeakage(t *testing.T) {
	s := newSession(t)
	prompt := s.call("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu"})
	if prompt.IsError {
		t.Fatal(prompt.Text)
	}
	qs := prompt.Structured["questions"].([]any)
	if len(qs) != 12 {
		t.Fatalf("prompt has %d questions", len(qs))
	}
	for _, leak := range []string{`"correct"`, "option_explanations", "invariant_rationale"} {
		if strings.Contains(prompt.Text, leak) {
			t.Fatalf("prompt leaks %s", leak)
		}
	}

	grading, err := catalog.ReadEmbeddedPartAGrading(ftl.Assets, "tiny-gpu")
	if err != nil {
		t.Fatal(err)
	}
	wrongOf := func(c string) string {
		for _, l := range []string{"A", "B", "C", "D"} {
			if l != c {
				return l
			}
		}
		return "A"
	}
	choices := make([]string, 12)
	for i, g := range grading.Questions {
		choices[i] = g.Correct
	}
	missed := []int{3, 7}
	for _, i := range missed {
		choices[i] = wrongOf(grading.Questions[i].Correct)
	}

	graded := s.call("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu", "submit": strings.Join(choices, ",")})
	if graded.IsError {
		t.Fatal(graded.Text)
	}
	if graded.Structured["score"].(float64) != 10 || graded.Structured["passed"] != true {
		t.Fatalf("score = %v passed = %v", graded.Structured["score"], graded.Structured["passed"])
	}
	for _, i := range missed {
		correctNote := grading.Questions[i].OptionExplanations[grading.Questions[i].Correct]
		if len(correctNote) > 20 && strings.Contains(graded.Text, jsonEscaped(correctNote)) {
			t.Fatalf("missed question %d leaks the correct option's explanation", i+1)
		}
		q := graded.Structured["questions"].([]any)[i].(map[string]any)
		if q["is_correct"] != false {
			t.Fatalf("question %d should be marked wrong", i+1)
		}
		for k := range q {
			if strings.Contains(k, "correct_") || k == "correct" || k == "answer_key" {
				t.Fatalf("question %d exposes key field %q", i+1, k)
			}
		}
	}

	compact := s.call("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu", "submit": strings.Join(choices, "")})
	arr := s.call("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu", "answers": choices})
	if compact.IsError || arr.IsError || compact.Structured["score"].(float64) != 10 || arr.Structured["score"].(float64) != 10 {
		t.Fatalf("compact/answers grading mismatch: %s / %s", compact.Text, arr.Text)
	}

	// File-path probes must never reach exam.ParseSubmission.
	dir := t.TempDir()
	probe := filepath.Join(dir, "answers.json")
	if err := os.WriteFile(probe, []byte(`["A","A","A","A","A","A","A","A","A","A","A","A"]`), 0o600); err != nil {
		t.Fatal(err)
	}
	for _, p := range []string{probe, "answers.json", "../../etc/passwd", "~/.ssh/id_rsa", "A,B,C,D,A,B,C,D,A,B,C,/etc/hosts"} {
		r := s.call("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu", "submit": p})
		if !r.IsError || !strings.Contains(r.Text, "rejected") {
			t.Fatalf("path probe %q was not rejected: %s", p, r.Text)
		}
	}
	short := s.call("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu", "answers": []string{"A", "B"}})
	if !short.IsError {
		t.Fatal("2 answers should be rejected")
	}
	both := s.callRPCError("ftl_exam_part_a", map[string]any{"slug": "tiny-gpu", "submit": "A", "answers": []string{"A"}})
	if both.Code != codeInvalidParams {
		t.Fatalf("submit+answers code = %d", both.Code)
	}
}

func TestToolJamScaffoldAndVerify(t *testing.T) {
	s := newSession(t)
	ws := filepath.Join(t.TempDir(), "lab")
	jam := s.call("ftl_jam_scaffold", map[string]any{"slug": "tiny-gpu", "case": 1, "dir": ws})
	if jam.IsError {
		t.Fatal(jam.Text)
	}
	st := jam.Structured
	for _, k := range []string{"pager_alert", "observable_symptom", "invariants", "test_sha256", "workspace_file", "metadata"} {
		if _, ok := st[k]; !ok {
			t.Fatalf("jam result missing %s: %v", k, st)
		}
	}
	if len(st["test_sha256"].(string)) != 64 {
		t.Fatalf("test_sha256 = %v", st["test_sha256"])
	}
	if _, err := os.Stat(filepath.Join(ws, ".ftl-jam.json")); err != nil {
		t.Fatal(err)
	}
	again := s.call("ftl_jam_scaffold", map[string]any{"slug": "tiny-gpu", "case": "1", "dir": ws})
	if !again.IsError {
		t.Fatal("re-scaffolding without force should fail")
	}

	if _, err := exec.LookPath("node"); err == nil {
		buggy := s.call("ftl_verify_workspace", map[string]any{"dir": ws})
		if buggy.IsError {
			t.Fatalf("FAILED report must not be a tool error: %s", buggy.Text)
		}
		if buggy.Structured["status"] != "FAILED" || buggy.Structured["exit_code"].(float64) != 1 || buggy.Structured["passed"] != false {
			t.Fatalf("buggy verify = %v / %v", buggy.Structured["status"], buggy.Structured["exit_code"])
		}
	} else {
		t.Log("node not on PATH; skipping buggy-run assertion")
	}

	testFile := filepath.Join(ws, st["test_file"].(string))
	f, err := os.OpenFile(testFile, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	_, _ = f.WriteString("\n// learner bypass attempt\n")
	_ = f.Close()
	tampered := s.call("ftl_verify_workspace", map[string]any{"dir": ws})
	if tampered.IsError {
		t.Fatalf("tamper report must not be a tool error: %s", tampered.Text)
	}
	if tampered.Structured["status"] != "TAMPER_DETECTED" || tampered.Structured["exit_code"].(float64) != 3 || tampered.Structured["tamper_verified"] != false {
		t.Fatalf("tamper verify = %v / %v", tampered.Structured["status"], tampered.Structured["exit_code"])
	}

	missing := s.call("ftl_verify_workspace", map[string]any{"dir": t.TempDir()})
	if !missing.IsError || !strings.Contains(missing.Text, ".ftl-jam.json") {
		t.Fatalf("missing workspace should be isError: %s", missing.Text)
	}
}

func TestToolRenderViz(t *testing.T) {
	s := newSession(t)
	seen := map[string]string{}
	for slug, canon := range map[string]string{
		"tiny-gpu":                  "tiny-gpu",
		"raft":                      "raft-consensus-lab",
		"tcp-bbr":                   "tcp-bbr-lab",
		"post-quantum-cryptography": "post-quantum-cryptography",
		"one-file-world":            "one-file-world",
		"kyber":                     "post-quantum-cryptography",
		"bbr":                       "tcp-bbr-lab",
		"gpu":                       "tiny-gpu",
		"pqc":                       "post-quantum-cryptography",
		"btree-wal-lab":             "btree-wal-lab",
	} {
		r := s.call("ftl_render_viz", map[string]any{"slug": slug, "tick": 3})
		if r.IsError {
			t.Fatalf("%s: %s", slug, r.Text)
		}
		st := r.Structured
		if st["slug"] != canon {
			t.Fatalf("%s resolved to %v, want %s", slug, st["slug"], canon)
		}
		tele, _ := st["telemetry"].(map[string]any)
		if len(tele) < 5 {
			t.Fatalf("%s telemetry too thin: %v", slug, tele)
		}
		snap, _ := st["ascii_snapshot"].(string)
		frame, _ := st["ansi_frame"].(string)
		if snap == "" || frame == "" || strings.Contains(snap, "\x1b[") || !strings.Contains(frame, "\x1b[") {
			t.Fatalf("%s: frame/snapshot wrong (snap %d bytes, frame %d bytes)", slug, len(snap), len(frame))
		}
		seen[canon] = snap
	}

	bbr := seen["tcp-bbr-lab"]
	for _, want := range []string{"BBR", "CUBIC", "BDP", "BtlBw", "RTprop"} {
		if !strings.Contains(bbr, want) {
			t.Fatalf("tcp-bbr frame missing %q:\n%s", want, bbr)
		}
	}
	if strings.Contains(bbr, "QUORUM") || bbr == seen["raft-consensus-lab"] {
		t.Fatal("tcp-bbr must not fall back to the Raft frame")
	}
	r := s.call("ftl_render_viz", map[string]any{"slug": "tcp-bbr", "format": "ascii", "cols": 500})
	if r.Structured["cols"].(float64) != 120 || r.Structured["ansi_frame"] != nil {
		t.Fatalf("cols clamp / ascii format wrong: %v %v", r.Structured["cols"], r.Structured["ansi_frame"] != nil)
	}
	if bdp := r.Structured["telemetry"].(map[string]any)["bdp_packets"].(float64); bdp != 167 {
		t.Fatalf("bdp_packets = %v, want 167 (100 Mbit/s × 20 ms / 1500 B)", bdp)
	}
	for _, line := range strings.Split(strings.TrimRight(r.Structured["ascii_snapshot"].(string), "\n"), "\n") {
		if w := len([]rune(line)); w > 120 {
			t.Fatalf("ascii line wider than cols (%d): %q", w, line)
		}
	}
	narrow := s.call("ftl_render_viz", map[string]any{"slug": "bbr", "cols": 10, "format": "ansi"})
	if narrow.Structured["cols"].(float64) != 60 || narrow.Structured["ascii_snapshot"] != nil {
		t.Fatalf("narrow clamp = %v", narrow.Structured["cols"])
	}
	badFmt := s.callRPCError("ftl_render_viz", map[string]any{"slug": "gpu", "format": "png"})
	if badFmt.Code != codeInvalidParams {
		t.Fatalf("bad format code = %d", badFmt.Code)
	}
}

// ---- setup & inspect ------------------------------------------------------

func TestFormatSetupInstructions(t *testing.T) {
	all, err := FormatSetupInstructions("", false)
	if err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{
		"claude mcp add ftl -- ftl mcp",
		"codex mcp add ftl -- ftl mcp",
		"Cursor", "Antigravity", "claude_desktop_config.json",
		`{"mcpServers":{"ftl":{"command":"ftl","args":["mcp"]}}}`,
	} {
		if !strings.Contains(all, want) {
			t.Fatalf("setup instructions missing %q:\n%s", want, all)
		}
	}
	js, err := FormatSetupInstructions("claude-desktop", true)
	if err != nil {
		t.Fatal(err)
	}
	var parsed struct {
		Targets []setupTarget `json:"targets"`
	}
	if err := json.Unmarshal([]byte(js), &parsed); err != nil || len(parsed.Targets) != 1 {
		t.Fatalf("json setup = %s (%v)", js, err)
	}
	var cfg map[string]any
	if err := json.Unmarshal([]byte(parsed.Targets[0].ConfigJSON), &cfg); err != nil {
		t.Fatalf("claude-desktop config_json is not valid JSON: %v", err)
	}
	if _, err := FormatSetupInstructions("emacs", false); err == nil {
		t.Fatal("unknown target should error")
	}
}

func TestRunInspect(t *testing.T) {
	var out, errBuf bytes.Buffer
	if rc := Run(ftl.Assets, Options{Inspect: true}, strings.NewReader(""), &out, &errBuf); rc != 0 {
		t.Fatalf("rc=%d stderr=%s", rc, errBuf.String())
	}
	txt := out.String()
	for _, want := range []string{"2024-11-05", "2025-03-26", "ftl_render_viz", "ftl_verify_workspace", "Resources (29)", "claude mcp add ftl -- ftl mcp"} {
		if !strings.Contains(txt, want) {
			t.Fatalf("inspect output missing %q:\n%s", want, txt)
		}
	}

	out.Reset()
	if rc := Run(ftl.Assets, Options{Inspect: true, AsJSON: true}, strings.NewReader(""), &out, &errBuf); rc != 0 {
		t.Fatalf("json rc=%d", rc)
	}
	var m struct {
		Tools         []toolDef `json:"tools"`
		ResourceCount int       `json:"resource_count"`
		Quickstart    string    `json:"quickstart"`
	}
	if err := json.Unmarshal(out.Bytes(), &m); err != nil {
		t.Fatal(err)
	}
	wantTools := 7
	if studio.Edition == "studio" {
		wantTools++
	}
	if len(m.Tools) != wantTools || m.ResourceCount != 29 || m.Quickstart != "claude mcp add ftl -- ftl mcp" {
		t.Fatalf("inspect json = %d tools, %d resources, %q", len(m.Tools), m.ResourceCount, m.Quickstart)
	}

	out.Reset()
	if rc := Run(ftl.Assets, Options{StateDir: t.TempDir()}, strings.NewReader(req(1, "ping", nil)+"\n"), &out, &errBuf); rc != 0 || !strings.Contains(out.String(), `"result":{}`) {
		t.Fatalf("Run serve rc=%d out=%q", rc, out.String())
	}
}

func TestOceanHint(t *testing.T) {
	s := newSession(t)
	const tool = "ftl_ocean_hint"
	args := map[string]any{"event": "ocean-6-crossing", "attempt": "eyes-clear"}
	if studio.Edition != "studio" {
		if err := s.callRPCError(tool, args); err.Code != codeInvalidParams || !strings.Contains(err.Message, "unknown tool") {
			t.Fatalf("core accepted a Studio call: %v", err)
		}
		return
	}
	for attempt, want := range map[string]string{
		"eyes-clear":   "At 0.40 s, which point is your ruler following, and which part has to pass the edge?",
		"positive-gap": "At 0.40 s, which is higher, the 29.6 cm mark or the 32 cm edge?",
	} {
		args["attempt"] = attempt
		reply := s.run(req(1, "tools/call", map[string]any{"name": tool, "arguments": args}))
		if len(reply) != 1 || reply[0].Error != nil {
			t.Fatalf("unexpected response for %s: %+v", attempt, reply)
		}
		result := decode[toolResult](t, reply[0].Result)
		if result.IsError || result.StructuredContent != nil || len(result.Content) != 1 ||
			len(result.Content[0]) != 2 || result.Content[0]["type"] != "text" || result.Content[0]["text"] != want {
			t.Errorf("expected one question for %s, got %+v", attempt, result)
		}
	}

	// No learner text, extra keys or ambiguous values in the hint channel.
	for _, raw := range []string{
		`null`, `[]`, `{}`, `{"attempt":"eyes-clear"}`, `{"event":"ocean-6-crossing"}`,
		`{"event":"privateValue","attempt":"eyes-clear"}`,
		`{"event":"ocean-6-crossing","attempt":" eyes-clear "}`,
		`{"event":"ocean-6-crossing","attempt":"privateValue"}`,
		`{"event":"ocean-6-crossing","attempt":true}`,
		`{"event":"ocean-6-crossing","attempt":"eyes-clear","privateValue":null}`,
		`{"event":"ocean-6-crossing","attempt":"privateValue","attempt":"positive-gap"}`,
	} {
		input := `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ftl_ocean_hint","arguments":` + raw + `}}`
		out, diagnostic := serve(t, input+"\n")
		r := parseLines(t, out)
		if len(r) != 1 || r[0].Error == nil || r[0].Error.Code != codeInvalidParams || strings.Contains(out+diagnostic, "privateValue") {
			t.Errorf("unexpected response for %s: %s %s", raw, out, diagnostic)
		}
	}
	if entries, err := os.ReadDir(s.stateDir); err != nil || len(entries) > 0 {
		t.Fatalf("expected untouched learner state, got %v, %v", entries, err)
	}
}

func TestStudioTools(t *testing.T) {
	s := newSession(t)
	for lab, slug := range map[string]string{"ocean": "ocean-lab", "workshop": "specialist-cascade-lab", "living-coast": "living-coast", "replay-booth": "replay-booth", "agent-team": "agent-team", "interface-studio": "interface-studio", "arena": "algo-arena", "algo-thinking": "algo-thinking"} {
		one := s.call("ftl_catalog", map[string]any{"slug": lab})
		if one.IsError {
			t.Fatal(one.Text)
		}
		course := one.Structured["course"].(map[string]any)
		if course["slug"] != slug || course["studio_command"] != "ftl play "+lab || course["embedded_pack"] != true || len(course["module_titles"].([]any)) != 5 || len(course["part_b_lab_titles"].([]any)) != 3 {
			t.Fatalf("incomplete studio catalog entry %s", lab)
		}
		pack, err := catalog.BySlug(ftl.Assets, lab)
		if err != nil {
			t.Fatal(err)
		}
		if syl := buildSyllabus(pack); syl.Slug != slug || syl.StudioCommand != course["studio_command"] || len(syl.PartC) != 3 {
			t.Fatalf("incomplete syllabus %s", lab)
		}
		paused := s.call("ftl_learn_module", map[string]any{"slug": slug, "module": 1, "socratic_pause": true})
		challenge := pack.LearnModules[0].PredictionChallenge
		if paused.IsError || !strings.Contains(paused.Text, jsonEscaped(challenge.Question)) || strings.Contains(paused.Text, jsonEscaped(challenge.WhyIntuitionFails)) {
			t.Fatalf("invalid prediction for %s", slug)
		}
		prompt := s.call("ftl_exam_part_a", map[string]any{"slug": slug})
		if prompt.IsError || len(prompt.Structured["questions"].([]any)) != 12 || strings.Contains(prompt.Text, "invariant_rationale") {
			t.Fatalf("invalid Part A for %s", slug)
		}
		ws := filepath.Join(t.TempDir(), "local copy")
		jam := s.call("ftl_jam_scaffold", map[string]any{"slug": slug, "case": 3, "dir": ws})
		if jam.IsError || len(jam.Structured["test_sha256"].(string)) != 64 {
			t.Fatalf("invalid Part B scaffold for %s", slug)
		}
	}
}
