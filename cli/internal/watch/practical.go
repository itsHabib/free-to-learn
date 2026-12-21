package watch

import (
	"fmt"
	"strings"
	"unicode"

	"github.com/itsHabib/free-to-learn/cli/internal/ansi"
	"github.com/itsHabib/free-to-learn/cli/internal/verify"
)

func studioPractical(slug string) bool {
	switch slug {
	case "ocean-lab", "replay-booth", "living-coast", "specialist-cascade-lab":
		return true
	}
	return false
}

// A diagnostic can contain learner text. Keep it bounded and printable, even
// when an exception contains terminal controls or a single long JSON value.
func wrapText(text string, width int) string {
	text = strings.Map(func(r rune) rune {
		if !unicode.IsPrint(r) {
			return ' '
		}
		return r
	}, ansi.TruncatePlain(text, 240))
	var lines []string
	for text != "" {
		cells, space, end := 0, 0, len(text)
		for i, r := range text {
			if r == ' ' {
				space = i
			} else if (r == ',' || r == '/' || r == '\\') && cells < width {
				space = i + 1
			}
			cells += ansi.RuneWidth(r)
			if cells > width {
				end = i
				if space > 0 {
					end = space
				}
				break
			}
		}
		lines = append(lines, strings.TrimRight(text[:end], " "))
		text = strings.TrimLeft(text[end:], " ")
	}
	return strings.Join(lines, "\n")
}

func firstFailure(rep *verify.Report) *verify.InvariantResult {
	for i := range rep.Invariants {
		if !rep.Invariants[i].Passed {
			return &rep.Invariants[i]
		}
	}
	return nil
}

func renderPractical(rep, previous *verify.Report, cols int) string {
	width := clampInt(cols-2, 30, 92)
	var panel strings.Builder
	line := func(text string) { panel.WriteString(wrapText(text, width) + "\n") }
	line("FTL WATCH  " + rep.Slug + " / " + rep.CaseID)
	line(rep.CaseTitle)
	line(strings.Repeat("─", width))

	failed := firstFailure(rep)
	total := rep.PassedCount + rep.FailedCount
	switch {
	case !rep.TamperVerified:
		line("Checks blocked · workspace changed")
		for _, detail := range strings.Split(rep.Message, "\n") {
			line(detail)
		}
		return panel.String()
	case rep.Status == "RUNTIME_MISSING":
		line("Checks blocked · Node.js is missing")
		line("Install Node.js 20+ with node on PATH.")
		line("Then run ftl doctor.")
		return panel.String()
	case total == 0:
		line("No checks ran")
		line(rep.Message)
		return panel.String()
	case failed != nil && failed.ID == "" && failed.Name == rep.TestFile:
		// Node can report the test file itself as a failed subtest when the
		// module couldn't load. No named exercise checks ran in that case.
		line("Checks could not start")
		for _, s := range strings.Split(rep.RawOutputExcerpt, "\n") {
			if strings.HasPrefix(s, "# SyntaxError:") || strings.HasPrefix(s, "# ReferenceError:") {
				line(strings.TrimPrefix(s, "# "))
				return panel.String()
			}
		}
		line(failed.Diagnostic)
		return panel.String()
	}
	line(fmt.Sprintf("%d/%d checks passed  ·  %d ms", rep.PassedCount, total, rep.DurationMs))
	line("")
	switch {
	case rep.Passed:
		line("Verified  ·  " + rep.WorkspaceFile)
		if previous != nil && previous.Slug == rep.Slug && previous.CaseID == rep.CaseID {
			if fixed := firstFailure(previous); fixed != nil && fixed.ID != "" {
				line("Now passing  ·  " + fixed.ID + "  " + fixed.Name)
			}
		}
		if rep.PartBCompleted {
			line("All three practicals verified.")
		} else if rep.ProgressRecorded {
			line("Progress saved for " + rep.CaseID + ".")
		} else {
			line("Progress was not saved. " + rep.ProgressSaveWarning)
		}
	case failed == nil || failed.Skipped:
		line(rep.Message)
	default:
		line("First failure  ·  " + failed.ID + "  ·  " + rep.WorkspaceFile)
		line(failed.Name)
		for _, detail := range failureDetails(*failed, rep.RawOutputExcerpt) {
			line(detail)
		}
	}
	return panel.String()
}

// All input comes from the single verifier report. The numerical exercises put
// the real values in assert.ok's message. Its true/false fields describe the
// assertion itself, so displaying them as the exercise result would mislead.
func failureDetails(check verify.InvariantResult, excerpt string) []string {
	var problem, want, got string
	for _, field := range strings.Split(check.Diagnostic, " | ") {
		label, value, _ := strings.Cut(field, ": ")
		switch label {
		case "error", "message":
			problem = strings.Trim(value, "'")
		case "expected":
			want = value
		case "actual":
			got = value
		}
	}
	if request, result, ok := strings.Cut(problem, " expected "); ok {
		if expected, received, ok := strings.Cut(result, ", received "); ok {
			problem, want, got = request, expected, received
		} else if result == "a result object or array" {
			return []string{problem}
		}
	}
	// This check compares Array.isArray on two values already known to be objects.
	if request, ok := strings.CutSuffix(problem, " check the result type"); ok {
		switch {
		case want == "true" && got == "false":
			problem, want, got = request, "array", "non-array object"
		case want == "false" && got == "true":
			problem, want, got = request, "non-array object", "array"
		default:
			return []string{problem}
		}
	}
	var rows []string
	if problem != "" && !strings.HasPrefix(problem, "Expected values to be strictly deep-equal") {
		rows = append(rows, problem)
	}
	if changes := changedRows(excerpt, check); len(changes) > 0 {
		return append(append(rows, "+ received  /  - expected"), changes...)
	}
	if want != "" && !strings.HasSuffix(want, ":") {
		rows = append(rows, "Expected   "+want)
	}
	if got != "" && !strings.HasSuffix(got, ":") {
		rows = append(rows, "Received   "+got)
	}
	if len(rows) == 0 && problem != "" {
		rows = append(rows, problem)
	}
	return rows
}

// For nested values the compact diagnostic may only contain "0:" on both
// sides. Keep just the changed rows from this check's Node assertion diff.
// Never dump the TAP excerpt, which can include paths, stacks and other tests.
func changedRows(excerpt string, check verify.InvariantResult) []string {
	start := fmt.Sprintf("\nnot ok %d - [%s] ", check.Index, check.ID)
	_, block, found := strings.Cut(excerpt, start)
	if !found {
		return nil
	}
	lines := strings.Split(block, "\n")
	var rows []string
	inDiff := false
	for _, s := range lines[1:] {
		if !strings.HasPrefix(s, "  ") || strings.HasPrefix(s, "  code:") {
			break
		}
		s = strings.TrimSpace(s)
		if s == "+ actual - expected" {
			inDiff = true
		} else if inDiff && (strings.HasPrefix(s, "+ ") || strings.HasPrefix(s, "- ")) {
			rows = append(rows, s)
			if len(rows) == 6 {
				break
			}
		}
	}
	return rows
}
