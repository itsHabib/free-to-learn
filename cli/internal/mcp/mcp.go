// Package mcp implements `ftl mcp`: a zero-dependency Model Context Protocol
// server speaking JSON-RPC 2.0 over stdio. It exposes the embedded Free to
// Learn packs to coding agents (Claude Code, Claude Desktop, Codex, Cursor,
// Antigravity) as seven core tools, a Studio hint and read-only resources.
//
// Framing: newline-delimited JSON (the MCP stdio transport) is the default.
// A message that starts with a `Content-Length:` header is read as an
// LSP-style frame and answered in the same framing. Nothing other than
// JSON-RPC messages is ever written to stdout while serving.
package mcp

import (
	"bufio"
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"math"
	"regexp"
	"strconv"
	"strings"

	"github.com/itsHabib/free-to-learn/cli"
	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/exam"
	"github.com/itsHabib/free-to-learn/cli/internal/examples"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/learn"
	"github.com/itsHabib/free-to-learn/cli/internal/play"
	"github.com/itsHabib/free-to-learn/cli/internal/studio"
	"github.com/itsHabib/free-to-learn/cli/internal/verify"
	"github.com/itsHabib/free-to-learn/cli/internal/viz"
)

// Options configures `ftl mcp`.
type Options struct {
	Inspect  bool   // --inspect / --manifest: print server manifest & setup instructions instead of blocking on stdin
	AsJSON   bool   // --json (with Inspect)
	Debug    bool   // --debug: log JSON-RPC framing diagnostics ONLY to stderr (never stdout)
	StateDir string // optional FTL_HOME override for progress state
}

const (
	// MaxMessageBytes caps a single inbound JSON-RPC message so malformed input cannot exhaust memory.
	MaxMessageBytes = 4 << 20

	// MaxResyncDrainBytes caps how many oversized bytes we will drain to resynchronise before closing the stream.
	MaxResyncDrainBytes = 8 << 20
	MaxHeaderLines      = 16
	MaxBatchSize        = 32

	// DefaultProtocolVersion is returned when the client asks for an empty or unknown version.
	DefaultProtocolVersion = "2025-03-26"

	codeParseError     = -32700
	codeInvalidRequest = -32600
	codeMethodNotFound = -32601
	codeInvalidParams  = -32602
	codeInternalError  = -32603
)

// SupportedProtocolVersions lists the MCP revisions this server echoes back verbatim.
var SupportedProtocolVersions = []string{"2024-11-05", "2025-03-26", "2025-06-18"}

// InteractivePlaygrounds lists the courses that ship an `ftl play` simulator, sourced directly from internal/play.
var InteractivePlaygrounds = play.SupportedSlugs()

const serverInstructions = "For an implementation request, use ftl_examples with a symptom such as query='animation jump' and file='PATTERN.md' for one local rule, working code and an expected result. " +
	"Check it fits the project. Keep the existing interface, adapt the smallest useful part and verify a second input. Separate observed results from predictions. " +
	"For a course, teach Socratically. " +
	"Before revealing an explanation, answer key, or Part A grade, ask the learner to predict the outcome and commit to an answer in their own words. " +
	"Use ftl_learn_module with socratic_pause=true to fetch a module without its spoilers, and reveal the full beats only after the learner has predicted. " +
	"Only submit Part A answers the learner chose themselves. " +
	"Never modify, regenerate, or bypass the SHA-256-locked verify.test.mjs in a Practical Lab workspace. Coach the learner to change only their solution file, then run ftl_verify_workspace."

// =========================================================================
// Entry points
// =========================================================================

// Run is the `ftl mcp` command body. It returns a process exit code.
func Run(assets fs.FS, opts Options, stdin io.Reader, stdout, stderr io.Writer) int {
	if opts.Inspect {
		out, err := formatInspect(assets, opts.AsJSON)
		if err != nil {
			fmt.Fprintf(stderr, "ftl mcp: %v\n", err)
			return 1
		}
		fmt.Fprint(stdout, out)
		return 0
	}
	if err := ServeStdio(assets, stdin, stdout, stderr, opts); err != nil {
		fmt.Fprintf(stderr, "ftl mcp: %v\n", err)
		return 1
	}
	return 0
}

// ServeStdio serves JSON-RPC 2.0 MCP requests from stdin until EOF.
// Diagnostics go to stderr only when opts.Debug is set; stdout carries protocol messages only.
func ServeStdio(assets fs.FS, stdin io.Reader, stdout, stderr io.Writer, opts Options) error {
	if assets == nil {
		return errors.New("embedded course assets are required")
	}
	if stderr == nil {
		stderr = io.Discard
	}
	s := &server{assets: assets, opts: opts, stderr: stderr}
	fr := &frameReader{r: bufio.NewReaderSize(stdin, 64*1024)}
	for {
		msg, framing, err := fr.next()
		if err != nil {
			if errors.Is(err, io.EOF) {
				s.debugf("stdin closed; shutting down")
				return nil
			}
			var fe *frameError
			if errors.As(err, &fe) {
				s.debugf("framing error: %v", fe.msg)
				resp := errorResponse(nil, fe.code, fe.msg)
				if wErr := writeFrame(stdout, framing, mustMarshal(resp)); wErr != nil {
					return wErr
				}
				if fe.fatal {
					return nil
				}
				continue
			}
			return err
		}
		out := s.handleRaw(msg)
		if out == nil {
			continue
		}
		if err := writeFrame(stdout, framing, out); err != nil {
			return fmt.Errorf("write response: %w", err)
		}
	}
}

// =========================================================================
// Framing
// =========================================================================

type framing int

const (
	framingNewline framing = iota
	framingContentLength
)

func (f framing) String() string {
	if f == framingContentLength {
		return "content-length"
	}
	return "newline"
}

type frameError struct {
	code  int
	msg   string
	fatal bool // the stream cannot be resynchronised
}

func (e *frameError) Error() string { return e.msg }

type frameReader struct {
	r *bufio.Reader
}

// readLine reads one '\n'-terminated line without ever buffering more than MaxMessageBytes.
func (fr *frameReader) readLine() ([]byte, error) {
	var line []byte
	var drained int
	tooLong := false
	for {
		chunk, err := fr.r.ReadSlice('\n')
		drained += len(chunk)
		if !tooLong {
			if len(line)+len(chunk) > MaxMessageBytes+2 {
				tooLong = true
				line = nil
			} else {
				line = append(line, chunk...)
			}
		}
		if tooLong && drained > MaxResyncDrainBytes {
			return nil, &frameError{code: codeInvalidRequest, msg: fmt.Sprintf("message exceeds %d byte limit", MaxMessageBytes), fatal: true}
		}
		if err == nil {
			break
		}
		if errors.Is(err, bufio.ErrBufferFull) {
			continue
		}
		if errors.Is(err, io.EOF) && (len(line) > 0 || tooLong) {
			break
		}
		return nil, err
	}
	if tooLong {
		return nil, &frameError{code: codeInvalidRequest, msg: fmt.Sprintf("message exceeds %d byte limit", MaxMessageBytes)}
	}
	return line, nil
}

func (fr *frameReader) next() ([]byte, framing, error) {
	for {
		line, err := fr.readLine()
		if err != nil {
			return nil, framingNewline, err
		}
		trimmed := bytes.TrimSpace(line)
		if len(trimmed) == 0 {
			continue
		}
		if !hasHeaderPrefix(trimmed, "content-length:") {
			return trimmed, framingNewline, nil
		}
		n, perr := strconv.Atoi(strings.TrimSpace(string(trimmed[len("content-length:"):])))
		if perr != nil || n < 0 {
			return nil, framingContentLength, &frameError{code: codeParseError, msg: "invalid Content-Length header", fatal: true}
		}
		// Skip any further headers (e.g. Content-Type) up to the blank separator line, bounded by MaxHeaderLines.
		for hdrCount := 1; ; hdrCount++ {
			if hdrCount > MaxHeaderLines {
				return nil, framingContentLength, &frameError{code: codeParseError, msg: "too many header lines", fatal: true}
			}
			h, herr := fr.readLine()
			if herr != nil {
				return nil, framingContentLength, &frameError{code: codeParseError, msg: "truncated Content-Length header block", fatal: true}
			}
			if len(bytes.TrimSpace(h)) == 0 {
				break
			}
		}
		if n > MaxMessageBytes {
			if n > MaxResyncDrainBytes {
				return nil, framingContentLength, &frameError{code: codeInvalidRequest, msg: fmt.Sprintf("message exceeds %d byte limit", MaxMessageBytes), fatal: true}
			}
			if _, derr := io.CopyN(io.Discard, fr.r, int64(n)); derr != nil {
				return nil, framingContentLength, &frameError{code: codeInvalidRequest, msg: fmt.Sprintf("message exceeds %d byte limit", MaxMessageBytes), fatal: true}
			}
			return nil, framingContentLength, &frameError{code: codeInvalidRequest, msg: fmt.Sprintf("message exceeds %d byte limit", MaxMessageBytes)}
		}
		body := make([]byte, n)
		if _, rerr := io.ReadFull(fr.r, body); rerr != nil {
			return nil, framingContentLength, &frameError{code: codeParseError, msg: "truncated Content-Length body", fatal: true}
		}
		return body, framingContentLength, nil
	}
}

func hasHeaderPrefix(b []byte, prefix string) bool {
	return len(b) >= len(prefix) && strings.EqualFold(string(b[:len(prefix)]), prefix)
}

func writeFrame(w io.Writer, f framing, body []byte) error {
	if f == framingContentLength {
		if _, err := fmt.Fprintf(w, "Content-Length: %d\r\n\r\n", len(body)); err != nil {
			return err
		}
		_, err := w.Write(body)
		return err
	}
	buf := make([]byte, 0, len(body)+1)
	buf = append(buf, body...)
	buf = append(buf, '\n')
	_, err := w.Write(buf)
	return err
}

// =========================================================================
// JSON-RPC envelope
// =========================================================================

type rpcError struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
}

type rpcResponse struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      json.RawMessage `json:"id"`
	Result  json.RawMessage `json:"result,omitempty"`
	Error   *rpcError       `json:"error,omitempty"`
}

type rpcRequest struct {
	JSONRPC string          `json:"jsonrpc"`
	Method  string          `json:"method"`
	Params  json.RawMessage `json:"params"`
}

var nullID = json.RawMessage("null")

func errorResponse(id json.RawMessage, code int, msg string) *rpcResponse {
	if len(id) == 0 {
		id = nullID
	}
	return &rpcResponse{JSONRPC: "2.0", ID: id, Error: &rpcError{Code: code, Message: msg}}
}

func mustMarshal(v any) []byte {
	b, err := json.Marshal(v)
	if err != nil {
		b, _ = json.Marshal(errorResponse(nil, codeInternalError, "marshal response: "+err.Error()))
	}
	return b
}

// rpcFail is returned by method handlers to produce a JSON-RPC error object.
type rpcFail struct {
	code int
	msg  string
}

func (e *rpcFail) Error() string { return e.msg }

func invalidParams(format string, a ...any) error {
	return &rpcFail{code: codeInvalidParams, msg: fmt.Sprintf(format, a...)}
}

type server struct {
	assets   fs.FS
	opts     Options
	stderr   io.Writer
	protocol string
}

func (s *server) debugf(format string, a ...any) {
	if s.opts.Debug {
		fmt.Fprintf(s.stderr, "ftl mcp [debug] "+format+"\n", a...)
	}
}

// handleRaw processes one framed message (single request or batch) and returns
// the serialized response, or nil when nothing must be sent (notifications).
func (s *server) handleRaw(raw []byte) []byte {
	if !json.Valid(raw) {
		s.debugf("<- parse error (%d bytes)", len(raw))
		return mustMarshal(errorResponse(nil, codeParseError, "parse error: message is not valid JSON"))
	}
	trimmedRaw := bytes.TrimSpace(raw)
	if len(trimmedRaw) > 0 && trimmedRaw[0] == '[' {
		var items []json.RawMessage
		if err := json.Unmarshal(trimmedRaw, &items); err != nil || len(items) == 0 {
			return mustMarshal(errorResponse(nil, codeInvalidRequest, "invalid request: empty or malformed batch"))
		}
		if len(items) > MaxBatchSize {
			return mustMarshal(errorResponse(nil, codeInvalidRequest, fmt.Sprintf("invalid request: batch exceeds %d items", MaxBatchSize)))
		}
		var out []*rpcResponse
		for _, it := range items {
			if r := s.handleOne(it); r != nil {
				out = append(out, r)
			}
		}
		if len(out) == 0 {
			return nil
		}
		return mustMarshal(out)
	}
	r := s.handleOne(raw)
	if r == nil {
		return nil
	}
	return mustMarshal(r)
}

func (s *server) handleOne(raw json.RawMessage) *rpcResponse {
	var fields map[string]json.RawMessage
	if err := json.Unmarshal(raw, &fields); err != nil {
		return errorResponse(nil, codeInvalidRequest, "invalid request: expected a JSON object")
	}
	id, hasID := fields["id"]
	if hasID {
		t := bytes.TrimSpace(id)
		if bytes.Equal(t, nullID) {
			return errorResponse(nil, codeInvalidRequest, "invalid request: id must not be null")
		}
		switch {
		case len(t) > 0 && t[0] == '"':
		case len(t) > 0 && (t[0] == '-' || (t[0] >= '0' && t[0] <= '9')):
		default:
			return errorResponse(nil, codeInvalidRequest, "invalid request: id must be a string or number")
		}
		id = append(json.RawMessage(nil), t...)
	}

	var req rpcRequest
	if err := json.Unmarshal(raw, &req); err != nil {
		return errorResponse(id, codeInvalidRequest, "invalid request: "+err.Error())
	}
	if req.JSONRPC != "2.0" || strings.TrimSpace(req.Method) == "" {
		return errorResponse(id, codeInvalidRequest, `invalid request: "jsonrpc" must be "2.0" and "method" is required`)
	}

	if !hasID {
		s.debugf("<- notification %s (no response)", req.Method)
		return nil
	}
	s.debugf("<- request %s id=%s", req.Method, string(id))

	result, err := s.safeDispatch(req.Method, req.Params)
	if err != nil {
		var rf *rpcFail
		if errors.As(err, &rf) {
			s.debugf("-> error %d for %s: %s", rf.code, req.Method, rf.msg)
			return errorResponse(id, rf.code, rf.msg)
		}
		s.debugf("-> internal error for %s: %v", req.Method, err)
		return errorResponse(id, codeInternalError, err.Error())
	}
	b, mErr := json.Marshal(result)
	if mErr != nil {
		return errorResponse(id, codeInternalError, "marshal result: "+mErr.Error())
	}
	return &rpcResponse{JSONRPC: "2.0", ID: id, Result: b}
}

// safeDispatch converts a handler panic into a -32603 error so one bad request cannot stop the server.
func (s *server) safeDispatch(method string, params json.RawMessage) (result any, err error) {
	defer func() {
		if r := recover(); r != nil {
			result, err = nil, &rpcFail{code: codeInternalError, msg: fmt.Sprintf("internal error handling %s: %v", method, r)}
		}
	}()
	return s.dispatch(method, params)
}

func (s *server) dispatch(method string, params json.RawMessage) (any, error) {
	switch method {
	case "initialize":
		return s.initialize(params)
	case "ping":
		return struct{}{}, nil
	case "tools/list":
		return map[string]any{"tools": toolDefinitions()}, nil
	case "tools/call":
		return s.callTool(params)
	case "resources/list":
		return s.listResources()
	case "resources/templates/list":
		return map[string]any{"resourceTemplates": resourceTemplates()}, nil
	case "resources/read":
		return s.readResource(params)
	default:
		return nil, &rpcFail{code: codeMethodNotFound, msg: fmt.Sprintf("method not found: %s", method)}
	}
}

func decodeParams(params json.RawMessage, v any) error {
	if len(bytes.TrimSpace(params)) == 0 || bytes.Equal(bytes.TrimSpace(params), nullID) {
		return nil
	}
	if err := json.Unmarshal(params, v); err != nil {
		return invalidParams("invalid params: %v", err)
	}
	return nil
}

// =========================================================================
// initialize
// =========================================================================

// NegotiateProtocolVersion echoes a supported client version or falls back to DefaultProtocolVersion.
func NegotiateProtocolVersion(requested string) string {
	for _, v := range SupportedProtocolVersions {
		if requested == v {
			return v
		}
	}
	return DefaultProtocolVersion
}

func (s *server) initialize(params json.RawMessage) (any, error) {
	var p struct {
		ProtocolVersion string `json:"protocolVersion"`
	}
	if err := decodeParams(params, &p); err != nil {
		return nil, err
	}
	s.protocol = NegotiateProtocolVersion(strings.TrimSpace(p.ProtocolVersion))
	return map[string]any{
		"protocolVersion": s.protocol,
		"capabilities": map[string]any{
			"tools":     map[string]any{"listChanged": false},
			"resources": map[string]any{"subscribe": false, "listChanged": false},
		},
		"serverInfo":   map[string]any{"name": "ftl", "version": ftl.Version},
		"instructions": serverInstructions,
	}, nil
}

// =========================================================================
// Tool definitions
// =========================================================================

type toolDef struct {
	Name        string         `json:"name"`
	Title       string         `json:"title,omitempty"`
	Description string         `json:"description"`
	InputSchema map[string]any `json:"inputSchema"`
	Annotations map[string]any `json:"annotations"`
}

func objectSchema(props map[string]any, required ...string) map[string]any {
	if required == nil {
		required = []string{}
	}
	return map[string]any{
		"type":                 "object",
		"properties":           props,
		"required":             required,
		"additionalProperties": false,
	}
}

func annotations(title string, readOnly, idempotent, destructive bool) map[string]any {
	return map[string]any{
		"title":           title,
		"readOnlyHint":    readOnly,
		"idempotentHint":  idempotent,
		"destructiveHint": destructive,
		"openWorldHint":   false,
	}
}

func toolDefinitions() []toolDef {
	slugProp := map[string]any{"type": "string", "description": "Embedded course slug (see ftl_catalog with embedded_only=true)."}
	tools := []toolDef{
		{
			Name:        "ftl_catalog",
			Title:       "Free to Learn catalog",
			Description: "Search the Free to Learn catalog. Reports which courses are embedded as 3-part terminal packs (learn modules, Part A exam, Part B labs, Part C challenges) and which have an interactive `ftl play` playground.",
			InputSchema: objectSchema(map[string]any{
				"query":         map[string]any{"type": "string", "description": "Case-insensitive match on slug, title, format, or summary."},
				"embedded_only": map[string]any{"type": "boolean", "description": "Only return the embedded 3-part packs."},
				"slug":          map[string]any{"type": "string", "description": "Return detailed information for one course."},
			}),
			Annotations: annotations("Free to Learn catalog", true, true, false),
		},
		{
			Name:        "ftl_learn_module",
			Title:       "Study a learn module",
			Description: "Fetch one of a course's 5 first-principles learn modules (defaults to the next incomplete module). Set socratic_pause=true to withhold the prediction explanation, changed example, transfer check and takeaways so you can ask the learner to predict first. Use complete_module to record a module as finished.",
			InputSchema: objectSchema(map[string]any{
				"slug":            slugProp,
				"module":          map[string]any{"type": "integer", "minimum": 1, "maximum": 5, "description": "Module number 1..5. Defaults to the next incomplete module."},
				"socratic_pause":  map[string]any{"type": "boolean", "default": false, "description": "Keep the question and hide its explanation, the changed example, the transfer check and takeaways."},
				"complete_module": map[string]any{"type": "integer", "minimum": 1, "maximum": 5, "description": "Mark module N complete in the learner's progress."},
			}, "slug"),
			Annotations: annotations("Study a learn module", false, true, false),
		},
		{
			Name:        "ftl_exam_part_a",
			Title:       "Part A scenario exam",
			Description: "Without submit/answers: return the 12 Part A scenarios with options A..D. With submit (\"A,C,B,...\" or \"ACB...\") or answers ([\"A\",\"C\",...]): grade the learner's own choices. Only letters are accepted; file paths are rejected. Never choose answers for the learner.",
			InputSchema: objectSchema(map[string]any{
				"slug":    slugProp,
				"submit":  map[string]any{"type": "string", "description": "12 choices, comma-separated (A,C,B,...) or compact (ACB...)."},
				"answers": map[string]any{"type": "array", "items": map[string]any{"type": "string", "enum": []string{"A", "B", "C", "D"}}, "minItems": 12, "maxItems": 12, "description": "12 choices as an array."},
			}, "slug"),
			Annotations: annotations("Part A scenario exam", false, false, false),
		},
		{
			Name:        "ftl_jam_scaffold",
			Title:       "Scaffold a Practical Lab",
			Description: "Materialize a Part B Practical Lab workspace (buggy solution file, SHA-256-locked verify.test.mjs, JAM.md, .ftl-jam.json) into dir. Refuses to overwrite non-ftl directories; force resets an existing ftl workspace.",
			InputSchema: objectSchema(map[string]any{
				"slug":  slugProp,
				"case":  map[string]any{"type": []string{"string", "integer"}, "description": "Lab case 1, 2, or 3 (default 1)."},
				"dir":   map[string]any{"type": "string", "description": "Target workspace directory."},
				"force": map[string]any{"type": "boolean", "default": false, "description": "Reset an existing ftl workspace in dir."},
			}, "slug", "dir"),
			Annotations: annotations("Scaffold a Practical Lab", false, false, true),
		},
		{
			Name:        "ftl_verify_workspace",
			Title:       "Verify a Practical Lab",
			Description: "Run the tamper-locked verifier on a Practical Lab workspace and return the structured report (passed, status PASSED|FAILED|TAMPER_DETECTED|RUNTIME_MISSING, exit_code, invariants). A FAILED report is a normal result, not a tool error.",
			InputSchema: objectSchema(map[string]any{
				"dir": map[string]any{"type": "string", "description": "Workspace directory containing .ftl-jam.json."},
			}, "dir"),
			Annotations: annotations("Verify a Practical Lab", false, true, false),
		},
		{
			Name:        "ftl_render_viz",
			Title:       "Render a live visualizer frame",
			Description: "Render one frame of a course's live systems visualizer as a 24-bit ANSI frame plus an ANSI-stripped ascii_snapshot and structured telemetry. Accepts aliases decision-cascades, cascade, rule-lab, gpu, raft, tcp-bbr, bbr, pqc, kyber, and every embedded pack slug.",
			InputSchema: objectSchema(map[string]any{
				"slug":   map[string]any{"type": "string", "description": "Course slug or alias (decision-cascades, cascade, rule-lab, gpu, raft, tcp-bbr, bbr, pqc, kyber)."},
				"tick":   map[string]any{"type": "integer", "minimum": 0, "default": 0, "description": "Animation tick."},
				"cols":   map[string]any{"type": "integer", "minimum": 60, "maximum": 120, "default": 112, "description": "Terminal width (clamped 60..120)."},
				"format": map[string]any{"type": "string", "enum": []string{"both", "ascii", "ansi"}, "default": "both"},
			}, "slug"),
			Annotations: annotations("Render a live visualizer frame", true, true, false),
		},
		{
			Name:        "ftl_examples",
			Title:       "Find code examples",
			Description: "For a build, pass query and file=PATTERN.md for one matching rule, code and expected result. Narrow a tie or use a specific id instead of query. Pass query alone to search or no arguments to list examples. A listed HANDOFF.md contains a single function task and its pattern. Pass id alone for the guide, starting file, challenge, edit steps [file, before, after] and browser verification when available. Use check on the original only. It may fail after editing. Use verify for the edit. Never writes or runs code.",
			InputSchema: objectSchema(map[string]any{
				"query":  map[string]any{"type": "string", "description": "Words describing the task, such as interrupted animation."},
				"id":     map[string]any{"type": "string", "description": "Example ID from a search result. Omit query when using id."},
				"file":   map[string]any{"type": "string", "description": "PATTERN.md accepts a query or id. Other listed text files require an id."},
				"edited": map[string]any{"type": "boolean", "description": "Read the file with the guided edit applied. Requires id and file. Defaults to the original."},
			}),
			Annotations: annotations("Find code examples", true, true, false),
		},
	}
	if studio.Edition == "studio" {
		const title = "Ask one Ocean Lab question"
		tools = append(tools, toolDef{
			Name:        "ftl_ocean_hint",
			Title:       title,
			Description: "After a learner requests a hint on their Ocean Lab lesson 6 prediction, relay just the returned question. Wait for their next attempt.",
			InputSchema: objectSchema(map[string]any{
				"event": map[string]any{"type": "string", "enum": []string{"ocean-6-crossing"}},
				"attempt": map[string]any{
					"type":        "string",
					"enum":        []string{"eyes-clear", "positive-gap"},
					"description": "Use eyes-clear if the learner chose clear because the rider can see over the edge. Use positive-gap if they chose clear by 2.4 cm.",
				},
			}, "event", "attempt"),
			Annotations: annotations(title, true, true, false),
		})
	}
	return tools
}

// =========================================================================
// Tool calls
// =========================================================================

type toolArgs map[string]json.RawMessage

func (a toolArgs) has(k string) bool {
	v, ok := a[k]
	return ok && !bytes.Equal(bytes.TrimSpace(v), nullID)
}

func (a toolArgs) str(k string) (string, error) {
	if !a.has(k) {
		return "", nil
	}
	var s string
	if err := json.Unmarshal(a[k], &s); err != nil {
		return "", invalidParams("argument %q must be a string", k)
	}
	return strings.TrimSpace(s), nil
}

func (a toolArgs) boolean(k string) (bool, error) {
	if !a.has(k) {
		return false, nil
	}
	var b bool
	if err := json.Unmarshal(a[k], &b); err != nil {
		return false, invalidParams("argument %q must be a boolean", k)
	}
	return b, nil
}

// integer accepts a JSON integer or a numeric string ("3").
func (a toolArgs) integer(k string) (int, bool, error) {
	if !a.has(k) {
		return 0, false, nil
	}
	raw := bytes.TrimSpace(a[k])
	var f float64
	if err := json.Unmarshal(raw, &f); err == nil {
		if f != math.Trunc(f) || math.Abs(f) > 1e9 {
			return 0, false, invalidParams("argument %q must be an integer", k)
		}
		return int(f), true, nil
	}
	var s string
	if err := json.Unmarshal(raw, &s); err == nil {
		n, err := strconv.Atoi(strings.TrimSpace(s))
		if err == nil {
			return n, true, nil
		}
	}
	return 0, false, invalidParams("argument %q must be an integer", k)
}

func (a toolArgs) requireString(k string) (string, error) {
	s, err := a.str(k)
	if err != nil {
		return "", err
	}
	if s == "" {
		return "", invalidParams("missing required argument %q", k)
	}
	return s, nil
}

func (a toolArgs) onlyKeys(allowed ...string) error {
	ok := make(map[string]bool, len(allowed))
	for _, k := range allowed {
		ok[k] = true
	}
	for k := range a {
		if !ok[k] {
			return invalidParams("unknown argument %q (allowed: %s)", k, strings.Join(allowed, ", "))
		}
	}
	return nil
}

type toolResult struct {
	Content           []map[string]any `json:"content"`
	StructuredContent any              `json:"structuredContent,omitempty"`
	IsError           bool             `json:"isError"`
}

func jsonToolResult(v any) (*toolResult, error) {
	b, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		return nil, err
	}
	return &toolResult{
		Content:           []map[string]any{{"type": "text", "text": string(b)}},
		StructuredContent: v,
	}, nil
}

func toolErrorResult(err error) *toolResult {
	return &toolResult{
		Content: []map[string]any{{"type": "text", "text": "ftl: " + err.Error()}},
		IsError: true,
	}
}

func (s *server) callTool(params json.RawMessage) (any, error) {
	var p struct {
		Name      string          `json:"name"`
		Arguments json.RawMessage `json:"arguments"`
	}
	if err := decodeParams(params, &p); err != nil {
		return nil, err
	}
	if studio.Edition == "studio" && p.Name == "ftl_ocean_hint" {
		return oceanHint(p.Arguments)
	}
	args := toolArgs{}
	if t := bytes.TrimSpace(p.Arguments); len(t) > 0 && !bytes.Equal(t, nullID) {
		if err := json.Unmarshal(t, &args); err != nil {
			return nil, invalidParams("tools/call arguments must be a JSON object")
		}
	}
	s.debugf("   tools/call %s", p.Name)

	var (
		res any
		err error
	)
	switch p.Name {
	case "ftl_catalog":
		res, err = s.toolCatalog(args)
	case "ftl_examples":
		res, err = s.toolExamples(args)
	case "ftl_learn_module":
		res, err = s.toolLearn(args)
	case "ftl_exam_part_a":
		res, err = s.toolExamPartA(args)
	case "ftl_jam_scaffold":
		res, err = s.toolJam(args)
	case "ftl_verify_workspace":
		return s.toolVerify(args)
	case "ftl_render_viz":
		res, err = s.toolViz(args)
	case "":
		return nil, invalidParams("tools/call requires a tool name")
	default:
		return nil, invalidParams("unknown tool %q", p.Name)
	}
	if err != nil {
		var rf *rpcFail
		if errors.As(err, &rf) {
			return nil, err
		}
		return toolErrorResult(err), nil
	}
	return jsonToolResult(res)
}

// Parse exactly two string fields before the normal tool argument map can
// merge duplicate keys. Never quote arbitrary fields or values in errors.
func oceanHint(raw json.RawMessage) (*toolResult, error) {
	invalid := invalidParams("ftl_ocean_hint requires the listed event and a matching attempt")
	d := json.NewDecoder(bytes.NewReader(raw))
	if token, err := d.Token(); err != nil || token != json.Delim('{') {
		return nil, invalid
	}
	var event, attempt string
	for range 2 {
		key, err := d.Token()
		var value string
		if err != nil || d.Decode(&value) != nil {
			return nil, invalid
		}
		switch key {
		case "event":
			event = value
		case "attempt":
			attempt = value
		default:
			return nil, invalid
		}
	}
	if d.More() || event != "ocean-6-crossing" {
		return nil, invalid
	}
	var question string
	switch attempt {
	case "eyes-clear":
		question = "At 0.40 s, which point is your ruler following, and which part has to pass the edge?"
	case "positive-gap":
		question = "At 0.40 s, which is higher, the 29.6 cm mark or the 32 cm edge?"
	default:
		return nil, invalid
	}
	return &toolResult{Content: []map[string]any{{"type": "text", "text": question}}}, nil
}

func (s *server) toolExamples(args toolArgs) (any, error) {
	if err := args.onlyKeys("query", "id", "file", "edited"); err != nil {
		return nil, err
	}
	if args.has("edited") && !args.has("file") {
		return nil, invalidParams("edited requires an example id and file")
	}
	if !args.has("id") {
		query, err := args.str("query")
		if err != nil {
			return nil, err
		}
		if args.has("file") {
			name, err := args.requireString("file")
			if err != nil {
				return nil, err
			}
			if name != "PATTERN.md" || strings.TrimSpace(query) == "" || args.has("edited") {
				return nil, invalidParams("only PATTERN.md accepts a search query. Other files and edits require an example id")
			}
			return examples.FindPattern(s.assets, query)
		}
		tips, err := examples.Search(s.assets, query)
		return map[string]any{"tips": tips}, err
	}
	if args.has("query") {
		return nil, invalidParams("use either query or id")
	}
	id, err := args.requireString("id")
	if err != nil {
		return nil, err
	}
	item, err := examples.Get(s.assets, id)
	if err != nil || !args.has("file") {
		return item, err
	}
	file, err := args.requireString("file")
	if err != nil {
		return nil, err
	}
	edited, err := args.boolean("edited")
	if err != nil {
		return nil, err
	}
	if edited {
		item, err = item.WithEdit(s.assets)
		if err != nil {
			return nil, err
		}
	}
	return item.Text(s.assets, file)
}

// ---- ftl_catalog --------------------------------------------------------

type catalogCourse struct {
	Order            int      `json:"order"`
	Slug             string   `json:"slug"`
	Title            string   `json:"title"`
	Format           string   `json:"format"`
	URL              string   `json:"url"`
	Aliases          []string `json:"aliases,omitempty"`
	EmbeddedPack     bool     `json:"embedded_pack"`
	StudioCommand    string   `json:"studio_command,omitempty"`
	HasPlayground    bool     `json:"has_playground"`
	Summary          string   `json:"summary,omitempty"`
	LearnModules     int      `json:"learn_modules"`
	PartAQuestions   int      `json:"part_a_questions"`
	PartBLabs        int      `json:"part_b_labs"`
	PartCChallenges  int      `json:"part_c_challenges"`
	InstallHint      string   `json:"install_hint,omitempty"`
	ModuleTitles     []string `json:"module_titles,omitempty"`
	PartADomains     []string `json:"part_a_domains,omitempty"`
	PartBLabTitles   []string `json:"part_b_lab_titles,omitempty"`
	SuggestedNextUse []string `json:"suggested_next_tools,omitempty"`
}

func isPlayground(slug string) bool {
	for _, p := range InteractivePlaygrounds {
		if p == slug {
			return true
		}
	}
	return false
}

func buildCatalog(assets fs.FS) ([]catalogCourse, error) {
	packs, err := catalog.LoadAll(assets)
	if err != nil {
		return nil, err
	}
	bySlug := make(map[string]*catalog.Pack, len(packs))
	for i := range packs {
		bySlug[packs[i].Slug] = &packs[i]
	}
	all := catalog.AllCatalogCourses()
	out := make([]catalogCourse, 0, len(all))
	for _, c := range all {
		cc := catalogCourse{
			Order:         c.Order,
			Slug:          c.Slug,
			Title:         c.Title,
			Format:        c.Format,
			URL:           c.URL,
			Aliases:       c.Aliases,
			HasPlayground: isPlayground(c.Slug),
			StudioCommand: c.StudioCommand(),
		}
		if pk, ok := bySlug[c.Slug]; ok {
			cc.EmbeddedPack = true
			cc.Summary = pk.Summary
			cc.LearnModules = len(pk.LearnModules)
			cc.PartAQuestions = len(pk.PartA.Questions)
			cc.PartBLabs = len(pk.Cases)
			cc.PartCChallenges = len(pk.PartC.Challenges)
		} else {
			cc.InstallHint = "ftl packs pull " + c.Slug
		}
		out = append(out, cc)
	}
	return out, nil
}

func (s *server) toolCatalog(args toolArgs) (any, error) {
	if err := args.onlyKeys("query", "embedded_only", "slug"); err != nil {
		return nil, err
	}
	query, err := args.str("query")
	if err != nil {
		return nil, err
	}
	embeddedOnly, err := args.boolean("embedded_only")
	if err != nil {
		return nil, err
	}
	slug, err := args.str("slug")
	if err != nil {
		return nil, err
	}
	courses, err := buildCatalog(s.assets)
	if err != nil {
		return nil, err
	}
	embedded := 0
	for _, c := range courses {
		if c.EmbeddedPack {
			embedded++
		}
	}
	resp := map[string]any{
		"catalog_course_count":    len(courses),
		"embedded_pack_count":     embedded,
		"interactive_playgrounds": InteractivePlaygrounds,
	}

	if slug != "" {
		entry, ok := catalog.LookupCatalogCourse(slug)
		if !ok {
			return nil, fmt.Errorf("unknown course %q (call ftl_catalog without slug to list all courses)", slug)
		}
		for _, c := range courses {
			if c.Slug != entry.Slug {
				continue
			}
			if c.EmbeddedPack {
				pk, err := catalog.BySlug(s.assets, c.Slug)
				if err != nil {
					return nil, err
				}
				for _, m := range pk.LearnModules {
					c.ModuleTitles = append(c.ModuleTitles, fmt.Sprintf("%d. %s", m.Number, m.Title))
				}
				for _, d := range pk.PartA.Domains {
					c.PartADomains = append(c.PartADomains, d.ID+" "+d.Title)
				}
				for i, jc := range pk.Cases {
					c.PartBLabTitles = append(c.PartBLabTitles, fmt.Sprintf("Case %d (%s): %s", i+1, jc.Tier, jc.Title))
				}
				c.SuggestedNextUse = []string{"ftl_learn_module", "ftl_exam_part_a", "ftl_jam_scaffold", "ftl_render_viz"}
			}
			resp["query"] = query
			resp["match_count"] = 1
			resp["course"] = c
			resp["courses"] = []catalogCourse{c}
			return resp, nil
		}
		return nil, fmt.Errorf("course %q is not in the catalog", slug)
	}

	q := strings.ToLower(query)
	matches := make([]catalogCourse, 0, len(courses))
	for _, c := range courses {
		if embeddedOnly && !c.EmbeddedPack {
			continue
		}
		if q != "" {
			hay := strings.ToLower(strings.Join(append([]string{c.Slug, c.Title, c.Format, c.Summary}, c.Aliases...), "\n"))
			if !strings.Contains(hay, q) {
				continue
			}
		}
		matches = append(matches, c)
	}
	resp["query"] = query
	resp["embedded_only"] = embeddedOnly
	resp["match_count"] = len(matches)
	resp["courses"] = matches
	return resp, nil
}

// ---- ftl_learn_module ---------------------------------------------------

const redactedPlaceholder = "[withheld: socratic_pause — ask the learner to predict first, then call again with socratic_pause=false]"

type learnResult struct {
	*learn.View
	SocraticPause  bool     `json:"socratic_pause"`
	RedactedFields []string `json:"redacted_fields,omitempty"`
	TeachingCue    string   `json:"teaching_cue,omitempty"`
}

func (s *server) toolLearn(args toolArgs) (any, error) {
	if err := args.onlyKeys("slug", "module", "socratic_pause", "complete_module"); err != nil {
		return nil, err
	}
	slug, err := args.requireString("slug")
	if err != nil {
		return nil, err
	}
	module, hasModule, err := args.integer("module")
	if err != nil {
		return nil, err
	}
	if hasModule && module < 1 {
		return nil, invalidParams("module must be between 1 and 5")
	}
	complete, hasComplete, err := args.integer("complete_module")
	if err != nil {
		return nil, err
	}
	if hasComplete && complete < 1 {
		return nil, invalidParams("complete_module must be between 1 and 5")
	}
	pause, err := args.boolean("socratic_pause")
	if err != nil {
		return nil, err
	}

	view, err := learn.Run(s.assets, learn.Options{Slug: slug, ModuleNum: module, CompleteN: complete, Socratic: pause, StateDir: s.opts.StateDir})
	if err != nil {
		return nil, err
	}
	out := &learnResult{View: view, SocraticPause: pause}
	if view.Module != nil {
		m := *view.Module
		if pause {
			// learn.Run applies the same prediction boundary as the CLI.
			// Retain the three original placeholders for older MCP clients.
			m.PredictionChallenge.WhyIntuitionFails = redactedPlaceholder
			m.OneVariableFlip.ExpectedInsight = redactedPlaceholder
			m.TransferCheck.AnswerKey = redactedPlaceholder
			out.RedactedFields = []string{
				"module.prediction_challenge.why_intuition_fails",
				"module.one_variable_flip.expected_insight",
				"module.transfer_check.answer_key",
				"module.one_variable_flip.change",
				"module.one_variable_flip.before_after",
				"module.one_variable_flip.mental_model_check",
				"module.transfer_check.prompt",
				"module.takeaways",
			}
			out.TeachingCue = "Share the stakes hook, diagram, and prediction snippet. Ask the learner to commit to a prediction for prediction_challenge.question before revealing anything else."
		}
		viewCopy := *view
		viewCopy.Module = &m
		out.View = &viewCopy
	}
	return out, nil
}

// ---- ftl_exam_part_a ----------------------------------------------------

var submitAllowed = regexp.MustCompile(`^[A-Da-d,\s]+$`)

// normalizeChoices converts an in-memory submission into exactly `expected`
// upper-case letters. It never consults the filesystem.
func normalizeChoices(submit string, answers []string, expected int) ([]string, error) {
	var parts []string
	if answers != nil {
		parts = answers
	} else {
		raw := strings.TrimSpace(submit)
		if raw == "" {
			return nil, errors.New("submit is empty")
		}
		if !submitAllowed.MatchString(raw) {
			return nil, errors.New("submit accepts only A/B/C/D letters and commas over MCP (file paths and JSON files are rejected)")
		}
		if strings.Contains(raw, ",") {
			parts = strings.Split(raw, ",")
		} else {
			compact := strings.Join(strings.Fields(raw), "")
			for _, r := range compact {
				parts = append(parts, string(r))
			}
		}
	}
	if len(parts) != expected {
		return nil, fmt.Errorf("expected %d answers, got %d", expected, len(parts))
	}
	out := make([]string, expected)
	for i, p := range parts {
		up := strings.ToUpper(strings.TrimSpace(p))
		switch up {
		case "A", "B", "C", "D":
			out[i] = up
		default:
			return nil, fmt.Errorf("invalid choice %q for question %d (expected A, B, C, or D)", p, i+1)
		}
	}
	return out, nil
}

func (s *server) toolExamPartA(args toolArgs) (any, error) {
	if err := args.onlyKeys("slug", "submit", "answers"); err != nil {
		return nil, err
	}
	slug, err := args.requireString("slug")
	if err != nil {
		return nil, err
	}
	submit, err := args.str("submit")
	if err != nil {
		return nil, err
	}
	var answers []string
	if args.has("answers") {
		if err := json.Unmarshal(args["answers"], &answers); err != nil {
			return nil, invalidParams("answers must be an array of letter strings")
		}
		if answers == nil {
			answers = []string{}
		}
	}
	if submit != "" && answers != nil {
		return nil, invalidParams("pass either submit or answers, not both")
	}

	if submit == "" && answers == nil {
		return exam.BuildPartAPrompt(s.assets, exam.Options{Slug: slug, Part: "a", StateDir: s.opts.StateDir})
	}

	pack, err := catalog.BySlug(s.assets, slug)
	if err != nil {
		return nil, err
	}
	choices, err := normalizeChoices(submit, answers, len(pack.PartA.Questions))
	if err != nil {
		return nil, err
	}
	return exam.GradePartAChoices(s.assets, exam.Options{Slug: pack.Slug, Part: "a", StateDir: s.opts.StateDir}, choices)
}

// ---- ftl_jam_scaffold ---------------------------------------------------

type jamResult struct {
	*jam.Result
	CaseID        string `json:"case_id"`
	CaseNumber    int    `json:"case_number"`
	CaseTier      string `json:"case_tier,omitempty"`
	CaseTitle     string `json:"case_title"`
	WorkspaceFile string `json:"workspace_file"`
	TestFile      string `json:"test_file"`
	TestSHA256    string `json:"test_sha256"`
	NextTool      string `json:"next_tool"`
	Reminder      string `json:"reminder"`
}

func (s *server) toolJam(args toolArgs) (any, error) {
	if err := args.onlyKeys("slug", "case", "dir", "force"); err != nil {
		return nil, err
	}
	slug, err := args.requireString("slug")
	if err != nil {
		return nil, err
	}
	dir, err := args.requireString("dir")
	if err != nil {
		return nil, err
	}
	force, err := args.boolean("force")
	if err != nil {
		return nil, err
	}
	caseArg := "1"
	if args.has("case") {
		if n, ok, ierr := args.integer("case"); ierr == nil && ok {
			caseArg = strconv.Itoa(n)
		} else if sv, serr := args.str("case"); serr == nil && sv != "" {
			caseArg = sv
		} else {
			return nil, invalidParams(`case must be "1", "2", "3" or an integer`)
		}
	}
	res, err := jam.Materialize(s.assets, jam.Options{Slug: slug, Case: caseArg, Dir: dir, Force: force})
	if err != nil {
		return nil, err
	}
	return &jamResult{
		Result:        res,
		CaseID:        res.Metadata.CaseID,
		CaseNumber:    res.Metadata.CaseNumber,
		CaseTier:      res.Metadata.CaseTier,
		CaseTitle:     res.Metadata.CaseTitle,
		WorkspaceFile: res.Metadata.WorkspaceFile,
		TestFile:      res.Metadata.TestFile,
		TestSHA256:    res.Metadata.TestSHA256,
		NextTool:      "ftl_verify_workspace",
		Reminder:      "Only " + res.Metadata.WorkspaceFile + " may change. " + res.Metadata.TestFile + " is SHA-256 locked; editing it yields TAMPER_DETECTED.",
	}, nil
}

// ---- ftl_verify_workspace -----------------------------------------------

func (s *server) toolVerify(args toolArgs) (any, error) {
	if err := args.onlyKeys("dir"); err != nil {
		return nil, err
	}
	dir, err := args.requireString("dir")
	if err != nil {
		return nil, err
	}
	rep, err := verify.Run(s.assets, verify.Options{Dir: dir, StateDir: s.opts.StateDir})
	if err != nil {
		return toolErrorResult(err), nil
	}
	return jsonToolResult(rep)
}

// ---- ftl_render_viz -----------------------------------------------------

var vizAliases = map[string]string{
	"decision-cascades": "rule-lab-masterclass",
	"decision-cascade":  "rule-lab-masterclass",
	"cascades":          "rule-lab-masterclass",
	"cascade":           "rule-lab-masterclass",
	"rule-lab":          "rule-lab-masterclass",
	"gpu":               "tiny-gpu",
	"raft":              "raft-consensus-lab",
	"tcp-bbr":           "tcp-bbr-lab",
	"bbr":               "tcp-bbr-lab",
	"tcp":               "tcp-bbr-lab",
	"pqc":               "post-quantum-cryptography",
	"kyber":             "post-quantum-cryptography",
	"ml-kem":            "post-quantum-cryptography",
	"world":             "one-file-world",
}

var sgrRe = regexp.MustCompile(`\x1b\[[0-9;?]*[a-zA-Z]`)

// StripANSI removes SGR/CSI escape sequences from s.
func StripANSI(s string) string { return sgrRe.ReplaceAllString(s, "") }

type vizResult struct {
	Slug          string         `json:"slug"`
	Title         string         `json:"title"`
	Category      string         `json:"category"`
	Visualizer    string         `json:"visualizer"`
	Tick          int            `json:"tick"`
	Cols          int            `json:"cols"`
	Format        string         `json:"format"`
	ANSIFrame     string         `json:"ansi_frame,omitempty"`
	ASCIISnapshot string         `json:"ascii_snapshot,omitempty"`
	Telemetry     map[string]any `json:"telemetry"`
	NextCommands  []string       `json:"next_commands"`
}

func (s *server) toolViz(args toolArgs) (any, error) {
	if err := args.onlyKeys("slug", "tick", "cols", "format"); err != nil {
		return nil, err
	}
	slug, err := args.requireString("slug")
	if err != nil {
		return nil, err
	}
	tick, _, err := args.integer("tick")
	if err != nil {
		return nil, err
	}
	if tick < 0 {
		tick = 0
	}
	cols, hasCols, err := args.integer("cols")
	if err != nil {
		return nil, err
	}
	if !hasCols {
		cols = 112
	}
	cols = clampInt(cols, 60, 120)
	format, err := args.str("format")
	if err != nil {
		return nil, err
	}
	format = strings.ToLower(format)
	if format == "" {
		format = "both"
	}
	if format != "both" && format != "ascii" && format != "ansi" {
		return nil, invalidParams(`format must be "both", "ascii", or "ansi"`)
	}
	return RenderViz(s.assets, slug, tick, cols, format)
}

// RenderViz renders one visualizer frame plus telemetry for slug (aliases allowed).
func RenderViz(assets fs.FS, slug string, tick, cols int, format string) (*vizResult, error) {
	key := strings.ToLower(strings.TrimSpace(slug))
	if canon, ok := vizAliases[key]; ok {
		key = canon
	}
	pk, err := catalog.BySlug(assets, key)
	if err != nil {
		return nil, err
	}
	var frame, kind string
	if pk.Slug == "tcp-bbr-lab" {
		frame = renderTCPBBRFrame(pk, tick, cols)
		kind = "tcp-bbr"
	} else {
		frame = viz.RenderFrameForCols(pk, tick, cols)
		kind = vizKind(pk.Slug)
	}
	cat, _ := viz.CategoryForSlug(pk.Slug)
	res := &vizResult{
		Slug:       pk.Slug,
		Title:      pk.Title,
		Category:   cat,
		Visualizer: kind,
		Tick:       tick,
		Cols:       cols,
		Format:     format,
		Telemetry:  telemetryFor(kind, pk.Slug, tick),
		NextCommands: func() []string {
			cmds := []string{"ftl viz " + pk.Slug, "ftl watch " + pk.Slug, "ftl jam " + pk.Slug}
			if isPlayground(pk.Slug) {
				cmds = append([]string{"ftl play " + pk.Slug}, cmds...)
			}
			return cmds
		}(),
	}
	if format == "both" || format == "ansi" {
		res.ANSIFrame = frame
	}
	if format == "both" || format == "ascii" {
		res.ASCIISnapshot = StripANSI(frame)
	}
	return res, nil
}

// vizKind mirrors the body selection inside viz.RenderFrameForCols.
func vizKind(slug string) string {
	switch slug {
	case "rule-lab-masterclass", "specialist-cascade-lab":
		return "decision-cascade"
	case "tiny-gpu", "raytracer-bvh-lab":
		return "gpu-rasterizer"
	case "one-file-world":
		return "procedural-world"
	case "post-quantum-cryptography":
		return "ml-kem-lattice"
	default:
		return "raft-quorum"
	}
}

func telemetryFor(kind, slug string, tick int) map[string]any {
	phase := float64(tick) * 0.25
	switch kind {
	case "gpu-rasterizer":
		return map[string]any{
			"framebuffer":           "16x16",
			"warp_active_lanes":     32,
			"warp_width":            32,
			"tile_size":             "8x8",
			"tiles_whole":           12,
			"tiles_edge":            4,
			"tiles_rejected":        0,
			"top_left_tie_rule":     true,
			"seam_overdraw_pixels":  0,
			"frame_time_ms":         13.8,
			"fps":                   72,
			"barycentric_sum":       1.0,
			"light_phase_radians":   round3(phase),
			"invariant":             "a pixel on a shared triangle edge is owned by exactly one triangle",
			"interactive_available": isPlayground(slug),
		}
	case "procedural-world":
		return map[string]any{
			"heightfield":         "18x16",
			"frame_budget_ms":     16.6,
			"frame_time_ms":       11.2,
			"fps_target":          60,
			"draw_calls":          1,
			"gc_pauses":           0,
			"biomes":              []string{"snow", "alpine", "shoal", "deep-sea"},
			"seed":                "0x5F3759DF",
			"deterministic":       true,
			"ridge_phase_radians": round3(phase),
			"invariant":           "the same seed renders a bit-identical world on every machine",
		}
	case "ml-kem-lattice":
		return map[string]any{
			"scheme":                 "ML-KEM-768",
			"ring":                   "Z_q[X]/(X^256+1)",
			"modulus_q":              3329,
			"decode_bit1_center":     1665,
			"noise_margin":           416,
			"timing_delta_ns":        0.0,
			"implicit_reject":        "H(z || c) via SHA3-256 (Fujisaki-Okamoto)",
			"hybrid_tls_group":       "X25519MLKEM768",
			"arc_rotation_radians":   round3(phase * 0.4),
			"invariant":              "decapsulation of a tampered ciphertext takes the same time and returns a pseudorandom key",
			"interactive_available":  true,
			"harvest_now_decrypt_ok": false,
		}
	case "tcp-bbr":
		return bbrTelemetry(tick)
	case "decision-cascade":
		return map[string]any{
			"total_pops":                12,
			"legal_eu_pops":             8,
			"eu_violations_pct":         0.0,
			"unguarded_violations_pct":  28.0,
			"verifier_depth_k":          3,
			"sla_limit_ms":              180,
			"ranked_top3":               []string{"fra-eu-1 (214ms)", "par-eu-1 (196ms)", "ams-eu-1 (152ms)"},
			"selected_pop":              "ams-eu-1",
			"selected_p99_ms":           152,
			"cascade_latency_ms":        0.04,
			"sla_pass_rate_pct":         95.7,
			"sla_pass_shock_7pct":       89.0,
			"aliased_4col_gbdt_acc_pct": 50.0,
			"aliased_4col_llm_acc_pct":  50.0,
			"exported_5th_column":       "origin_cache_pop",
			"resolved_5col_gbdt_pct":    97.2,
			"gbdt_latency_ms":           0.02,
			"cloud_llm_latency_ms":      1840.0,
			"cloud_llm_cost_10k_usd":    180.0,
			"interactive_available":     isPlayground(slug),
			"invariant":                 "deterministic pre/post guards guarantee 0% illegal routes while richer state columns beat 1,840ms LLM escalation",
		}
	default:
		return map[string]any{
			"cluster_size":              5,
			"leader":                    "N1",
			"term":                      4,
			"majority_partition":        []string{"N1", "N2", "N3"},
			"minority_partition":        []string{"N4", "N5"},
			"quorum":                    "3/5",
			"commit_index":              128,
			"stale_leader":              "N4 (term 2)",
			"stale_write_result":        "ERR_QUORUM_LOST",
			"split_brain_divergences":   0,
			"replication_p99_ns_per_op": 38,
			"heartbeat_frame":           tick % 3,
			"invariant":                 "only a majority quorum can commit; an isolated stale leader's writes are rejected",
			"rendered_for":              slug,
		}
	}
}

// bbrModel is a tiny deterministic model of one bottleneck link shared by BBR and CUBIC.
type bbrModel struct {
	btlBwMbps    float64
	rtPropMs     float64
	lossPct      float64
	bdpPackets   int
	bbrPhase     string
	pacingGain   float64
	bbrMbps      float64
	cubicMbps    float64
	bbrRTTms     float64
	cubicRTTms   float64
	queuePackets int
	cubicCwnd    int
}

var bbrGainCycle = []float64{1.25, 0.75, 1, 1, 1, 1, 1, 1}

func modelBBR(tick int) bbrModel {
	if tick < 0 {
		tick = 0
	}
	m := bbrModel{btlBwMbps: 100, rtPropMs: 20, lossPct: 2}
	// BDP = BtlBw × RTprop = 100 Mbit/s × 20 ms = 250 000 bytes ≈ 167 × 1500-byte packets.
	m.bdpPackets = int(math.Round(m.btlBwMbps * 1e6 / 8 * m.rtPropMs / 1000 / 1500))
	m.pacingGain = bbrGainCycle[tick%len(bbrGainCycle)]
	switch m.pacingGain {
	case 1.25:
		m.bbrPhase = "PROBE_BW (probe up 1.25x)"
	case 0.75:
		m.bbrPhase = "PROBE_BW (drain 0.75x)"
	default:
		m.bbrPhase = "PROBE_BW (cruise 1.0x)"
	}
	m.bbrMbps = round3(94.2 + 1.1*math.Sin(float64(tick)*0.7))
	m.bbrRTTms = round3(m.rtPropMs + 1.4*math.Max(0, m.pacingGain-1)*4)
	if m.bbrRTTms < 21.4 {
		m.bbrRTTms = 21.4
	}
	// CUBIC treats every random 2% drop as congestion: cwnd collapses ×0.7 and regrows.
	saw := float64(tick%6) / 5
	m.cubicCwnd = int(math.Round(float64(m.bdpPackets) * (0.18 + 0.12*saw)))
	m.cubicMbps = round3(18.5 + 3*saw)
	m.queuePackets = int(math.Round(math.Max(0, m.pacingGain-1) * float64(m.bdpPackets) * 0.1))
	m.cubicRTTms = 164
	return m
}

func bbrTelemetry(tick int) map[string]any {
	m := modelBBR(tick)
	return map[string]any{
		"bottleneck_bw_mbps":       m.btlBwMbps,
		"rtprop_ms":                m.rtPropMs,
		"random_loss_pct":          m.lossPct,
		"bdp_bytes":                int(m.btlBwMbps * 1e6 / 8 * m.rtPropMs / 1000),
		"bdp_packets":              m.bdpPackets,
		"bbr_state":                m.bbrPhase,
		"bbr_pacing_gain":          m.pacingGain,
		"bbr_goodput_mbps":         m.bbrMbps,
		"bbr_rtt_ms":               m.bbrRTTms,
		"bbr_inflight_packets":     int(math.Round(float64(m.bdpPackets) * m.pacingGain)),
		"cubic_goodput_mbps":       m.cubicMbps,
		"cubic_cwnd_packets":       m.cubicCwnd,
		"cubic_rtt_ms_bufferbloat": m.cubicRTTms,
		"router_queue_packets":     m.queuePackets,
		"invariant":                "BBR paces at BtlBw and caps inflight near BDP = BtlBw x RTprop, so random loss does not collapse its rate and the queue stays empty",
		"interactive_available":    true,
	}
}

var (
	colWhite   = ansi.RGB{R: 248, G: 250, B: 252}
	colDark    = ansi.RGB{R: 15, G: 23, B: 42}
	colBorder  = ansi.RGB{R: 51, G: 65, B: 85}
	colBadgeBG = ansi.RGB{R: 30, G: 41, B: 59}
	colMuted   = ansi.RGB{R: 148, G: 163, B: 184}
	colEmerald = ansi.RGB{R: 52, G: 211, B: 153}
	colCrimson = ansi.RGB{R: 251, G: 113, B: 133}
	colCyan    = ansi.RGB{R: 56, G: 189, B: 248}
	colAmber   = ansi.RGB{R: 251, G: 191, B: 36}
	colBlue    = ansi.RGB{R: 96, G: 165, B: 250}
)

// renderTCPBBRFrame draws a dedicated BtlBw/RTprop/BDP frame comparing BBR against CUBIC.
func renderTCPBBRFrame(pk *catalog.Pack, tick, cols int) string {
	m := modelBBR(tick)
	compact := cols < 96
	boxW := cols - 2
	if boxW > 108 {
		boxW = 108
	}
	if compact {
		boxW = clampInt(cols-2, 58, 92)
	}
	innerW := boxW - 4
	barW := 18
	if compact {
		barW = 12
	}

	titleBudget := innerW - 40
	if titleBudget < 14 {
		titleBudget = 14
	}
	topLeft := fmt.Sprintf("%s %s %s%s%s",
		ansi.Pill("◆ FTL LIVE VISUALIZER", colWhite, colBadgeBG),
		ansi.Pill("NET/BBR", colDark, colBlue),
		ansi.Bold+ansi.Color(colWhite), ansi.TruncatePlain(pk.Title, titleBudget), ansi.Reset)
	topRight := ""
	if !compact {
		topRight = ansi.Color(colMuted) + " 24-bit Truecolor " + ansi.Reset
	}

	pipeCells := 12
	if compact {
		pipeCells = 8
	}
	var pipe strings.Builder
	for i := 0; i < pipeCells; i++ {
		if (i+tick)%4 == 0 {
			pipe.WriteString("●")
		} else {
			pipe.WriteString("━")
		}
	}
	pipe.WriteString("▶")

	scale := func(v float64) int { return int(math.Round(v / m.btlBwMbps * float64(barW))) }
	queueBar := func(pkts, maxPkts int) int {
		if pkts > maxPkts {
			pkts = maxPkts
		}
		return int(math.Round(float64(pkts) / float64(maxPkts) * float64(barW)))
	}
	bbrHist := make([]float64, 10)
	cubicHist := make([]float64, 10)
	for i := range bbrHist {
		h := modelBBR(tick + i - len(bbrHist) + 1)
		bbrHist[i] = h.bbrMbps
		cubicHist[i] = h.cubicMbps
	}

	body := []string{
		ansi.Bold + ansi.Color(colWhite) + "TCP CONGESTION CONTROL · BBR vs CUBIC ON ONE BOTTLENECK" + ansi.Reset,
		fmt.Sprintf("  %s %s %s",
			ansi.Pill("SENDER", colDark, colEmerald),
			ansi.Color(colEmerald)+pipe.String()+ansi.Reset,
			ansi.Pill(fmt.Sprintf("BtlBw %.0f Mbps · RTprop %.0f ms", m.btlBwMbps, m.rtPropMs), colWhite, colBadgeBG)),
		fmt.Sprintf("  %sBDP = BtlBw × RTprop = %d pkts%s · random loss %.0f%% · %s%s%s",
			ansi.Color(colAmber), m.bdpPackets, ansi.Reset, m.lossPct, ansi.Color(colCyan), m.bbrPhase, ansi.Reset),
		"",
		fmt.Sprintf("  BBR   goodput %s %s%5.1f Mbps%s  RTT %4.1f ms",
			ansi.Bar(scale(m.bbrMbps), barW, barW, colEmerald, colBorder), ansi.Bold+ansi.Color(colEmerald), m.bbrMbps, ansi.Reset, m.bbrRTTms),
		fmt.Sprintf("  CUBIC goodput %s %s%5.1f Mbps%s  RTT %4.0f ms",
			ansi.Bar(scale(m.cubicMbps), barW, barW, colCrimson, colBorder), ansi.Bold+ansi.Color(colCrimson), m.cubicMbps, ansi.Reset, m.cubicRTTms),
		fmt.Sprintf("  BBR   queue   %s %d pkts standing (paced at BtlBw)",
			ansi.Bar(queueBar(m.queuePackets, m.bdpPackets), barW, barW, colCyan, colBorder), m.queuePackets),
		fmt.Sprintf("  CUBIC cwnd    %s %d pkts after ×0.7 loss backoff",
			ansi.Bar(queueBar(m.cubicCwnd, m.bdpPackets), barW, barW, colAmber, colBorder), m.cubicCwnd),
		"",
		fmt.Sprintf("  BBR   %s   CUBIC %s", ansi.Sparkline(bbrHist, colEmerald), ansi.Sparkline(cubicHist, colCrimson)),
		ansi.Color(colEmerald) + "  ▸ Loss is not congestion: BBR holds ~BDP in flight; CUBIC halves on every random drop" + ansi.Reset,
	}
	if compact {
		body[len(body)-1] = ansi.Color(colEmerald) + "  ▸ Loss ≠ congestion: BBR holds ~BDP in flight" + ansi.Reset
	}

	var sb strings.Builder
	sb.WriteString(ansi.BoxTop(boxW, topLeft, topRight, colBorder) + "\n")
	sb.WriteString(ansi.BoxRow(boxW, "", colBorder) + "\n")
	for _, ln := range body {
		sb.WriteString(ansi.BoxRow(boxW, ansi.TruncateANSI(ln, innerW), colBorder) + "\n")
	}
	sb.WriteString(ansi.BoxRow(boxW, "", colBorder) + "\n")
	botLeft := ansi.Color(colMuted) + fmt.Sprintf(" ftl jam %s · ftl play %s ", pk.Slug, pk.Slug) + ansi.Reset
	sb.WriteString(ansi.BoxBottom(boxW, botLeft, "", colBorder) + "\n")
	return sb.String()
}

func clampInt(v, lo, hi int) int {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func round3(f float64) float64 { return math.Round(f*1000) / 1000 }

// =========================================================================
// Resources
// =========================================================================

type resourceDef struct {
	URI         string `json:"uri"`
	Name        string `json:"name"`
	Title       string `json:"title,omitempty"`
	Description string `json:"description,omitempty"`
	MimeType    string `json:"mimeType"`
}

type resourceTemplateDef struct {
	URITemplate string `json:"uriTemplate"`
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
	MimeType    string `json:"mimeType"`
}

func (s *server) listResources() (any, error) {
	res, err := ListResources(s.assets)
	if err != nil {
		return nil, err
	}
	return map[string]any{"resources": res}, nil
}

// ListResources returns ftl://catalog, ftl://skill, and one ftl://course/<slug> per embedded pack.
func ListResources(assets fs.FS) ([]resourceDef, error) {
	packs, err := catalog.LoadAll(assets)
	if err != nil {
		return nil, err
	}
	out := []resourceDef{
		{URI: "ftl://catalog", Name: "catalog", Title: "Free to Learn catalog", Description: "All courses with embedded-pack and playground flags.", MimeType: "application/json"},
		{URI: "ftl://skill", Name: "skill", Title: "ftl agent SKILL.md", Description: "Apply a code example in a project or coach a learner through a course.", MimeType: "text/markdown"},
	}
	for _, pk := range packs {
		out = append(out, resourceDef{
			URI:         "ftl://course/" + pk.Slug,
			Name:        "course/" + pk.Slug,
			Title:       pk.Title,
			Description: "Spoiler-safe syllabus: modules, Part A domains, Part B labs, Part C prompts.",
			MimeType:    "application/json",
		})
	}
	return out, nil
}

func resourceTemplates() []resourceTemplateDef {
	return []resourceTemplateDef{
		{URITemplate: "ftl://course/{slug}", Name: "course", Description: "Spoiler-safe syllabus for an embedded course.", MimeType: "application/json"},
		{URITemplate: "ftl://course/{slug}/module/{number}", Name: "course-module", Description: "One learn module (1..5) of an embedded course.", MimeType: "application/json"},
	}
}

type courseSyllabus struct {
	Slug          string            `json:"slug"`
	Title         string            `json:"title"`
	Summary       string            `json:"summary"`
	URL           string            `json:"url"`
	StudioCommand string            `json:"studio_command,omitempty"`
	HasPlayground bool              `json:"has_playground"`
	LearnModules  []syllabusModule  `json:"learn_modules"`
	PartA         syllabusPartA     `json:"part_a"`
	PartB         []syllabusLab     `json:"part_b"`
	PartC         []syllabusPartC   `json:"part_c"`
	Tools         map[string]string `json:"tools"`
}

type syllabusModule struct {
	Number      int    `json:"number"`
	Title       string `json:"title"`
	ReadMinutes int    `json:"read_minutes"`
	URI         string `json:"uri"`
}

type syllabusPartA struct {
	TotalQuestions int                  `json:"total_questions"`
	PassingScore   int                  `json:"passing_score"`
	Domains        []catalog.ExamDomain `json:"domains"`
}

type syllabusLab struct {
	CaseNumber        int    `json:"case_number"`
	ID                string `json:"id"`
	Tier              string `json:"tier"`
	Title             string `json:"title"`
	ObservableSymptom string `json:"observable_symptom"`
	InvariantCount    int    `json:"invariant_count"`
}

type syllabusPartC struct {
	Number   int    `json:"number"`
	ID       string `json:"id"`
	Category string `json:"category"`
	Prompt   string `json:"prompt"`
}

func buildSyllabus(pk *catalog.Pack) *courseSyllabus {
	syl := &courseSyllabus{
		Slug:          pk.Slug,
		Title:         pk.Title,
		Summary:       pk.Summary,
		URL:           pk.URL,
		HasPlayground: isPlayground(pk.Slug),
		PartA: syllabusPartA{
			TotalQuestions: len(pk.PartA.Questions),
			PassingScore:   pk.PartA.PassingScore,
			Domains:        pk.PartA.Domains,
		},
		Tools: map[string]string{
			"learn":  "ftl_learn_module",
			"part_a": "ftl_exam_part_a",
			"part_b": "ftl_jam_scaffold + ftl_verify_workspace",
			"viz":    "ftl_render_viz",
		},
	}
	if c, ok := catalog.LookupCatalogCourse(pk.Slug); ok {
		syl.StudioCommand = c.StudioCommand()
	}
	for _, m := range pk.LearnModules {
		syl.LearnModules = append(syl.LearnModules, syllabusModule{
			Number: m.Number, Title: m.Title, ReadMinutes: m.ReadMinutes,
			URI: fmt.Sprintf("ftl://course/%s/module/%d", pk.Slug, m.Number),
		})
	}
	for i, c := range pk.Cases {
		syl.PartB = append(syl.PartB, syllabusLab{
			CaseNumber: i + 1, ID: c.ID, Tier: c.Tier, Title: c.Title,
			ObservableSymptom: c.ObservableSymptom, InvariantCount: len(c.Invariants),
		})
	}
	for i, ch := range pk.PartC.Challenges {
		syl.PartC = append(syl.PartC, syllabusPartC{Number: i + 1, ID: ch.ID, Category: ch.Category, Prompt: ch.Prompt})
	}
	return syl
}

func (s *server) readResource(params json.RawMessage) (any, error) {
	var p struct {
		URI string `json:"uri"`
	}
	if err := decodeParams(params, &p); err != nil {
		return nil, err
	}
	content, err := ReadResource(s.assets, p.URI)
	if err != nil {
		return nil, err
	}
	return map[string]any{"contents": []any{content}}, nil
}

func unknownResource(uri string) error {
	return invalidParams("unknown resource URI %q (see resources/list and resources/templates/list)", uri)
}

// ReadResource returns the MCP resource contents object for uri.
func ReadResource(assets fs.FS, uri string) (map[string]any, error) {
	uri = strings.TrimSpace(uri)
	text := func(mime string, body string) map[string]any {
		return map[string]any{"uri": uri, "mimeType": mime, "text": body}
	}
	jsonText := func(v any) (map[string]any, error) {
		b, err := json.MarshalIndent(v, "", "  ")
		if err != nil {
			return nil, err
		}
		return text("application/json", string(b)), nil
	}

	switch uri {
	case "ftl://catalog":
		courses, err := buildCatalog(assets)
		if err != nil {
			return nil, err
		}
		embedded := 0
		for _, c := range courses {
			if c.EmbeddedPack {
				embedded++
			}
		}
		return jsonText(map[string]any{
			"catalog_course_count":    len(courses),
			"embedded_pack_count":     embedded,
			"interactive_playgrounds": InteractivePlaygrounds,
			"courses":                 courses,
		})
	case "ftl://skill":
		b, err := fs.ReadFile(assets, "skills/ftl/SKILL.md")
		if err != nil {
			return nil, fmt.Errorf("read embedded SKILL.md: %w", err)
		}
		return text("text/markdown", string(b)), nil
	}

	rest, ok := strings.CutPrefix(uri, "ftl://course/")
	if !ok || rest == "" {
		return nil, unknownResource(uri)
	}
	parts := strings.Split(rest, "/")
	for _, seg := range parts {
		if seg == "" || seg == "." || seg == ".." {
			return nil, unknownResource(uri)
		}
	}
	pk, err := embeddedPack(assets, parts[0])
	if err != nil {
		return nil, unknownResource(uri)
	}
	switch {
	case len(parts) == 1:
		return jsonText(buildSyllabus(pk))
	case len(parts) == 3 && parts[1] == "module":
		n, err := strconv.Atoi(parts[2])
		if err != nil {
			return nil, unknownResource(uri)
		}
		mod, err := catalog.ResolveModule(pk, n)
		if err != nil {
			return nil, invalidParams("%v", err)
		}
		return jsonText(map[string]any{
			"slug":          pk.Slug,
			"course_title":  pk.Title,
			"total_modules": len(pk.LearnModules),
			"module":        mod,
			"teaching_cue":  "Ask the learner to predict prediction_challenge.question before sharing why_intuition_fails, expected_insight, or answer_key.",
		})
	}
	return nil, unknownResource(uri)
}

// embeddedPack resolves an exact embedded slug only (no catalog fallbacks for opt-in courses).
func embeddedPack(assets fs.FS, slug string) (*catalog.Pack, error) {
	packs, err := catalog.LoadAll(assets)
	if err != nil {
		return nil, err
	}
	for i := range packs {
		if packs[i].Slug == slug {
			return &packs[i], nil
		}
	}
	return nil, fmt.Errorf("no embedded pack %q", slug)
}

// =========================================================================
// Setup instructions & inspect
// =========================================================================

// SetupTargets lists the clients FormatSetupInstructions knows about.
var SetupTargets = []string{"claude", "codex", "cursor", "antigravity", "claude-desktop"}

const mcpServersJSON = `{"mcpServers":{"ftl":{"command":"ftl","args":["mcp"]}}}`

type setupTarget struct {
	Target     string   `json:"target"`
	Client     string   `json:"client"`
	Commands   []string `json:"commands,omitempty"`
	ConfigPath string   `json:"config_path,omitempty"`
	ConfigJSON string   `json:"config_json,omitempty"`
	ConfigTOML string   `json:"config_toml,omitempty"`
	Notes      []string `json:"notes,omitempty"`
}

func setupFor(target string) (setupTarget, bool) {
	switch target {
	case "claude":
		return setupTarget{
			Target: "claude", Client: "Claude Code",
			Commands: []string{"claude mcp add ftl -- ftl mcp", "claude mcp add --scope user ftl -- ftl mcp"},
			Notes:    []string{"Use --scope user to enable ftl in every project; verify with `claude mcp list`."},
		}, true
	case "codex":
		return setupTarget{
			Target: "codex", Client: "OpenAI Codex CLI",
			Commands:   []string{"codex mcp add ftl -- ftl mcp"},
			ConfigPath: "~/.codex/config.toml",
			ConfigTOML: "[mcp_servers.ftl]\ncommand = \"ftl\"\nargs = [\"mcp\"]\n",
			Notes:      []string{"The command and the config.toml block are equivalent; use one."},
		}, true
	case "cursor":
		return setupTarget{
			Target: "cursor", Client: "Cursor",
			ConfigPath: "~/.cursor/mcp.json (global) or .cursor/mcp.json (per project)",
			ConfigJSON: mcpServersJSON,
			Notes:      []string{"Merge the ftl entry into any existing mcpServers object, then enable it under Settings → MCP."},
		}, true
	case "antigravity":
		return setupTarget{
			Target: "antigravity", Client: "Google Antigravity",
			ConfigPath: "~/.gemini/antigravity/mcp_config.json (Agent panel → MCP Servers → Manage MCP Servers → View raw config)",
			ConfigJSON: mcpServersJSON,
			Notes:      []string{"Merge the ftl entry into the existing mcpServers object and refresh the MCP server list."},
		}, true
	case "claude-desktop":
		return setupTarget{
			Target: "claude-desktop", Client: "Claude Desktop",
			ConfigPath: "macOS: ~/Library/Application Support/Claude/claude_desktop_config.json · Windows: %APPDATA%\\Claude\\claude_desktop_config.json",
			ConfigJSON: mcpServersJSON,
			Notes:      []string{"Desktop apps may not inherit your shell PATH: if ftl is not found, set \"command\" to the output of `which ftl` (e.g. /opt/homebrew/bin/ftl) and restart Claude Desktop."},
		}, true
	}
	return setupTarget{}, false
}

func resolveSetupTargets(target string) ([]setupTarget, error) {
	t := strings.ToLower(strings.TrimSpace(target))
	switch t {
	case "", "all":
		out := make([]setupTarget, 0, len(SetupTargets))
		for _, name := range SetupTargets {
			st, _ := setupFor(name)
			out = append(out, st)
		}
		return out, nil
	case "claude-code":
		t = "claude"
	case "desktop", "claude_desktop":
		t = "claude-desktop"
	}
	st, ok := setupFor(t)
	if !ok {
		return nil, fmt.Errorf("unknown MCP client %q (valid: %s, all)", target, strings.Join(SetupTargets, ", "))
	}
	return []setupTarget{st}, nil
}

// FormatSetupInstructions renders setup steps for one client (or all when target is "" or "all").
func FormatSetupInstructions(target string, asJSON bool) (string, error) {
	targets, err := resolveSetupTargets(target)
	if err != nil {
		return "", err
	}
	if asJSON {
		b, err := json.MarshalIndent(map[string]any{
			"server":  "ftl",
			"command": "ftl",
			"args":    []string{"mcp"},
			"targets": targets,
		}, "", "  ")
		if err != nil {
			return "", err
		}
		return string(b) + "\n", nil
	}
	var b strings.Builder
	for i, t := range targets {
		if i > 0 {
			b.WriteString("\n")
		}
		fmt.Fprintf(&b, "%s (%s)\n", t.Client, t.Target)
		for _, c := range t.Commands {
			fmt.Fprintf(&b, "  $ %s\n", c)
		}
		if t.ConfigPath != "" {
			fmt.Fprintf(&b, "  Config: %s\n", t.ConfigPath)
		}
		if t.ConfigJSON != "" {
			fmt.Fprintf(&b, "    %s\n", t.ConfigJSON)
		}
		if t.ConfigTOML != "" {
			for _, ln := range strings.Split(strings.TrimRight(t.ConfigTOML, "\n"), "\n") {
				fmt.Fprintf(&b, "    %s\n", ln)
			}
		}
		for _, n := range t.Notes {
			fmt.Fprintf(&b, "  Note: %s\n", n)
		}
	}
	return b.String(), nil
}

func formatInspect(assets fs.FS, asJSON bool) (string, error) {
	resources, err := ListResources(assets)
	if err != nil {
		return "", err
	}
	tools := toolDefinitions()
	if asJSON {
		targets, _ := resolveSetupTargets("all")
		b, err := json.MarshalIndent(map[string]any{
			"server":                   map[string]any{"name": "ftl", "version": ftl.Version},
			"transport":                "stdio (newline-delimited JSON-RPC 2.0; Content-Length frames auto-detected)",
			"protocol_versions":        SupportedProtocolVersions,
			"default_protocol_version": DefaultProtocolVersion,
			"max_message_bytes":        MaxMessageBytes,
			"tools":                    tools,
			"resource_count":           len(resources),
			"resources":                resources,
			"resource_templates":       resourceTemplates(),
			"quickstart":               "claude mcp add ftl -- ftl mcp",
			"setup":                    targets,
		}, "", "  ")
		if err != nil {
			return "", err
		}
		return string(b) + "\n", nil
	}

	var b strings.Builder
	fmt.Fprintf(&b, "ftl mcp · Model Context Protocol server (ftl %s)\n", ftl.Version)
	b.WriteString("Transport:   stdio · JSON-RPC 2.0 (Content-Length auto-detected)\n")
	fmt.Fprintf(&b, "Protocols:   %s (default %s)\n", strings.Join(SupportedProtocolVersions, ", "), DefaultProtocolVersion)
	fmt.Fprintf(&b, "Max message: %d MiB\n\n", MaxMessageBytes>>20)
	fmt.Fprintf(&b, "Tools (%d):\n", len(tools))
	names := make([]string, 0, len(tools))
	for _, t := range tools {
		names = append(names, t.Name)
	}
	width := 0
	for _, n := range names {
		if len(n) > width {
			width = len(n)
		}
	}
	for _, t := range tools {
		mode := "read-only"
		if ro, _ := t.Annotations["readOnlyHint"].(bool); !ro {
			mode = "writes"
		}
		fmt.Fprintf(&b, "  %-*s  [%s] %s\n", width, t.Name, mode, t.Title)
	}
	fmt.Fprintf(&b, "\nResources (%d): ftl://catalog, ftl://skill, ftl://course/<slug> × %d\n", len(resources), len(resources)-2)
	b.WriteString("Templates:      ftl://course/{slug}, ftl://course/{slug}/module/{number}\n\n")
	b.WriteString("Quickstart:\n  $ claude mcp add ftl -- ftl mcp\n\n")
	setup, err := FormatSetupInstructions("all", false)
	if err != nil {
		return "", err
	}
	b.WriteString("Setup for each client:\n\n")
	b.WriteString(setup)
	return b.String(), nil
}
