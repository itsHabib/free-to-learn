package exam

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/jam"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

type Options struct {
	Slug           string
	Part           string
	Submit         string
	Case           string
	CaseExplicit   bool
	Dir            string
	Force          bool
	ExaminerRubric bool
	Complete       bool
	StateDir       string
}

// =========================================================================
// 3-Part Suite Overview (when --part is omitted)
// =========================================================================

type SuiteOverview struct {
	Mode        string            `json:"mode"`
	Slug        string            `json:"slug"`
	CourseTitle string            `json:"course_title"`
	CourseURL   string            `json:"course_url"`
	LearnDone   int               `json:"learn_completed_modules"`
	LearnTotal  int               `json:"learn_total_modules"`
	PartAPassed bool              `json:"part_a_passed"`
	PartABest   int               `json:"part_a_best_score"`
	PartATotal  int               `json:"part_a_total_questions"`
	PartBDone   int               `json:"part_b_verified_cases"`
	PartBTotal  int               `json:"part_b_total_cases"`
	PartCPassed bool              `json:"part_c_completed"`
	Certified   bool              `json:"certified"`
	Commands    map[string]string `json:"commands"`
}

func BuildSuiteOverview(assets fs.FS, opts Options) (*SuiteOverview, error) {
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	store, _, loadErr := progress.Load(opts.StateDir)
	if loadErr != nil {
		return nil, loadErr
	}
	cp := store.EnsureCourse(pack.Slug)

	return &SuiteOverview{
		Mode:        "THREE_PART_CERTIFICATION_OVERVIEW",
		Slug:        pack.Slug,
		CourseTitle: pack.Title,
		CourseURL:   pack.URL,
		LearnDone:   len(cp.Learn.CompletedModules),
		LearnTotal:  len(pack.LearnModules),
		PartAPassed: cp.PartA.Passed,
		PartABest:   cp.PartA.BestScore,
		PartATotal:  len(pack.PartA.Questions),
		PartBDone:   len(cp.PartB.VerifiedCases),
		PartBTotal:  len(pack.Cases),
		PartCPassed: cp.PartC.Completed,
		Certified:   cp.Certified,
		Commands: map[string]string{
			"learn":  fmt.Sprintf("ftl learn %s", pack.Slug),
			"part_a": fmt.Sprintf("ftl exam %s --part a", pack.Slug),
			"part_b": fmt.Sprintf("ftl exam %s --part b", pack.Slug),
			"part_c": fmt.Sprintf("ftl exam %s --part c", pack.Slug),
		},
	}, nil
}

func FormatSuiteOverviewHuman(v *SuiteOverview) string {
	var b strings.Builder
	fmt.Fprintf(&b, "=== FTL 3-PART CERTIFICATION SUITE · %s ===\n", v.CourseTitle)
	fmt.Fprintf(&b, "Live Lab: %s\n\n", v.CourseURL)

	partAStatus := fmt.Sprintf("PENDING (best %d/%d, >= 10/12 required)", v.PartABest, v.PartATotal)
	if v.PartAPassed {
		partAStatus = fmt.Sprintf("PASSED (%d/%d)", v.PartABest, v.PartATotal)
	}
	partBStatus := fmt.Sprintf("%d/%d labs verified", v.PartBDone, v.PartBTotal)
	if v.PartBDone >= v.PartBTotal && v.PartBTotal > 0 {
		partBStatus = fmt.Sprintf("PASSED (%d/%d labs verified)", v.PartBDone, v.PartBTotal)
	}
	partCStatus := "PENDING (3 open-ended challenges)"
	if v.PartCPassed {
		partCStatus = "PASSED"
	}

	fmt.Fprintf(&b, "  [Learn]   Guided First-Principles Course (%d/%d modules)  ->  %s\n", v.LearnDone, v.LearnTotal, v.Commands["learn"])
	fmt.Fprintf(&b, "  [Part A]  Scenario & Trade-off Exam [%s]  ->  %s\n", partAStatus, v.Commands["part_a"])
	fmt.Fprintf(&b, "  [Part B]  3 Progressive Practical Labs [%s]  ->  %s\n", partBStatus, v.Commands["part_b"])
	fmt.Fprintf(&b, "  [Part C]  Design, Autopsy & Transfer Exam [%s]  ->  %s\n", partCStatus, v.Commands["part_c"])

	if v.Certified {
		b.WriteString("\nCourse Status: CERTIFIED (Learn + Part A + Part B + Part C complete!)\n")
	} else {
		b.WriteString("\nCourse Status: IN PROGRESS\n")
	}
	return b.String()
}

// =========================================================================
// Part A: 12-Question Scenario & Trade-off Exam (Strict Anti-Leakage)
// =========================================================================

type PartAPromptQuestion struct {
	Number   int                  `json:"number"`
	ID       string               `json:"id"`
	Domain   string               `json:"domain"`
	Title    string               `json:"title"`
	Scenario string               `json:"scenario"`
	Options  catalog.PartAOptions `json:"options"`
}

type PartAPromptView struct {
	Mode           string                `json:"mode"`
	Slug           string                `json:"slug"`
	CourseTitle    string                `json:"course_title"`
	CourseURL      string                `json:"course_url"`
	PassingScore   int                   `json:"passing_score"`
	TotalQuestions int                   `json:"total_questions"`
	Domains        []catalog.ExamDomain  `json:"domains"`
	Questions      []PartAPromptQuestion `json:"questions"`
	SubmitCommand  string                `json:"submit_command"`
}

type DomainScoreBreakdown struct {
	DomainID   string  `json:"domain_id"`
	Title      string  `json:"title"`
	Correct    int     `json:"correct"`
	Total      int     `json:"total"`
	Percentage float64 `json:"percentage"`
}

type QuestionGradeFeedback struct {
	Number            int    `json:"number"`
	ID                string `json:"id"`
	Domain            string `json:"domain"`
	Title             string `json:"title"`
	Submitted         string `json:"submitted"`
	IsCorrect         bool   `json:"is_correct"`
	WhyChosenFails    string `json:"why_chosen_fails,omitempty"`
	WhyChoiceHolds    string `json:"why_choice_holds,omitempty"`
	WhyInvariantHolds string `json:"why_invariant_holds"`
}

type PartAGradeReport struct {
	Mode            string                  `json:"mode"`
	Slug            string                  `json:"slug"`
	CourseTitle     string                  `json:"course_title"`
	Passed          bool                    `json:"passed"`
	Score           int                     `json:"score"`
	PassingScore    int                     `json:"passing_score"`
	TotalQuestions  int                     `json:"total_questions"`
	Percentage      float64                 `json:"percentage"`
	Attempts        int                     `json:"attempts"`
	BestScore       int                     `json:"best_score"`
	ProgressPath    string                  `json:"progress_path,omitempty"`
	DomainBreakdown []DomainScoreBreakdown  `json:"domain_breakdown"`
	Questions       []QuestionGradeFeedback `json:"questions"`
}

func BuildPartAPrompt(assets fs.FS, opts Options) (*PartAPromptView, error) {
	if opts.ExaminerRubric {
		return nil, errors.New("--examiner-rubric is not available for Part A (Part A is deterministically graded via --submit to prevent answer-key leakage)")
	}
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	if len(pack.PartA.Questions) == 0 {
		return nil, fmt.Errorf("course %q has no Part A scenario questions", pack.Slug)
	}

	qs := make([]PartAPromptQuestion, 0, len(pack.PartA.Questions))
	for i, q := range pack.PartA.Questions {
		qs = append(qs, PartAPromptQuestion{
			Number:   i + 1,
			ID:       q.ID,
			Domain:   q.Domain,
			Title:    q.Title,
			Scenario: q.Scenario,
			Options:  q.Options,
		})
	}

	return &PartAPromptView{
		Mode:           "PART_A_SCENARIO_EXAM",
		Slug:           pack.Slug,
		CourseTitle:    pack.Title,
		CourseURL:      pack.URL,
		PassingScore:   pack.PartA.PassingScore,
		TotalQuestions: len(qs),
		Domains:        pack.PartA.Domains,
		Questions:      qs,
		SubmitCommand:  fmt.Sprintf("ftl exam %s --part a --submit A,B,C,D,A,B,C,D,A,B,C,D", pack.Slug),
	}, nil
}

func FormatPartAPromptHuman(v *PartAPromptView) string {
	var b strings.Builder
	fmt.Fprintf(&b, "=== FTL EXAM PART A · SCENARIO & TRADE-OFF EXAM (%s) ===\n", v.CourseTitle)
	fmt.Fprintf(&b, "Questions: %d · Passing Score: %d/%d (>= 80%%) · Live Lab: %s\n",
		v.TotalQuestions, v.PassingScore, v.TotalQuestions, v.CourseURL)
	if len(v.Domains) > 0 {
		b.WriteString("Domains:   ")
		parts := make([]string, 0, len(v.Domains))
		for _, d := range v.Domains {
			parts = append(parts, fmt.Sprintf("%s (%s)", d.ID, d.Title))
		}
		b.WriteString(strings.Join(parts, " · ") + "\n")
	}
	b.WriteString("----------------------------------------------------------------------\n")

	for _, q := range v.Questions {
		fmt.Fprintf(&b, "\n[%s · %s] %s\n", q.ID, q.Domain, q.Title)
		fmt.Fprintf(&b, "  %s\n\n", strings.TrimSpace(q.Scenario))
		fmt.Fprintf(&b, "  A) %s\n", strings.TrimSpace(q.Options.A))
		fmt.Fprintf(&b, "  B) %s\n", strings.TrimSpace(q.Options.B))
		fmt.Fprintf(&b, "  C) %s\n", strings.TrimSpace(q.Options.C))
		fmt.Fprintf(&b, "  D) %s\n", strings.TrimSpace(q.Options.D))
	}

	b.WriteString("\n----------------------------------------------------------------------\n")
	fmt.Fprintf(&b, "Submit your 12 choices (comma-separated A..D or JSON file):\n  %s\n", v.SubmitCommand)
	return b.String()
}

func GradePartA(assets fs.FS, opts Options) (*PartAGradeReport, error) {
	if opts.ExaminerRubric {
		return nil, errors.New("--examiner-rubric cannot be combined with Part A")
	}
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	total := len(pack.PartA.Questions)
	if total == 0 {
		return nil, fmt.Errorf("course %q has no Part A questions", pack.Slug)
	}

	choices, err := ParseSubmission(opts.Submit, pack.PartA.Questions)
	if err != nil {
		return nil, err
	}
	return GradePartAChoices(assets, opts, choices)
}

func GradePartAChoices(assets fs.FS, opts Options, choices []string) (*PartAGradeReport, error) {
	if opts.ExaminerRubric {
		return nil, errors.New("--examiner-rubric cannot be combined with Part A")
	}
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	total := len(pack.PartA.Questions)
	if total == 0 {
		return nil, fmt.Errorf("course %q has no Part A questions", pack.Slug)
	}
	choices, err = validateChoiceLetters(choices, total)
	if err != nil {
		return nil, err
	}

	sealed, err := catalog.ReadEmbeddedPartAGrading(assets, pack.Slug)
	if err != nil {
		return nil, err
	}
	if len(sealed.Questions) != total {
		return nil, fmt.Errorf("internal Part A envelope mismatch for %s: expected %d questions, got %d", pack.Slug, total, len(sealed.Questions))
	}

	passingScore := pack.PartA.PassingScore
	if passingScore <= 0 {
		passingScore = 10
	}

	domTotals := make(map[string]int, len(pack.PartA.Domains))
	domCorrect := make(map[string]int, len(pack.PartA.Domains))

	gradedByID := make(map[string]catalog.PartAGradedRecord, len(sealed.Questions))
	for _, gq := range sealed.Questions {
		gradedByID[strings.ToUpper(strings.TrimSpace(gq.ID))] = gq
	}

	score := 0
	reviews := make([]QuestionGradeFeedback, 0, total)
	for i, q := range pack.PartA.Questions {
		gq, hasID := gradedByID[strings.ToUpper(strings.TrimSpace(q.ID))]
		if !hasID {
			return nil, fmt.Errorf("internal Part A envelope missing question ID %q for %s", q.ID, pack.Slug)
		}
		chosen := choices[i]
		domTotals[q.Domain]++

		ok := strings.EqualFold(chosen, gq.Correct)
		if ok {
			score++
			domCorrect[q.Domain]++
		}

		chosenNote := strings.TrimSpace(gq.OptionExplanations[chosen])
		fb := QuestionGradeFeedback{
			Number:            i + 1,
			ID:                q.ID,
			Domain:            q.Domain,
			Title:             q.Title,
			Submitted:         chosen,
			IsCorrect:         ok,
			WhyInvariantHolds: strings.TrimSpace(gq.InvariantRationale),
		}
		if ok {
			fb.WhyChoiceHolds = chosenNote
		} else {
			fb.WhyChosenFails = chosenNote
		}
		reviews = append(reviews, fb)
	}

	passed := score >= passingScore
	pct := (float64(score) * 100.0) / float64(total)

	domainList := make([]DomainScoreBreakdown, 0, len(pack.PartA.Domains))
	for _, d := range pack.PartA.Domains {
		dt := domTotals[d.ID]
		dc := domCorrect[d.ID]
		dp := 0.0
		if dt > 0 {
			dp = (float64(dc) * 100.0) / float64(dt)
		}
		domainList = append(domainList, DomainScoreBreakdown{
			DomainID:   d.ID,
			Title:      d.Title,
			Correct:    dc,
			Total:      dt,
			Percentage: dp,
		})
	}

	cp, progPath, saveErr := progress.RecordPartASubmission(opts.StateDir, pack.Slug, score, total, passed)
	if saveErr != nil {
		return nil, fmt.Errorf("persist Part A result to progress.json: %w", saveErr)
	}

	return &PartAGradeReport{
		Mode:            "PART_A_GRADE_REPORT",
		Slug:            pack.Slug,
		CourseTitle:     pack.Title,
		Passed:          passed,
		Score:           score,
		PassingScore:    passingScore,
		TotalQuestions:  total,
		Percentage:      pct,
		Attempts:        cp.PartA.Attempts,
		BestScore:       cp.PartA.BestScore,
		ProgressPath:    progPath,
		DomainBreakdown: domainList,
		Questions:       reviews,
	}, nil
}

func ParseSubmission(rawArg string, questions []catalog.PartAQuestion) ([]string, error) {
	expected := len(questions)
	trimmed := strings.TrimSpace(rawArg)
	if trimmed == "" {
		return nil, errors.New("--submit requires 12 comma-separated A/B/C/D answers or a path to a JSON file")
	}

	// Check if rawArg is an existing file or ends in .json first
	isJSONFile := strings.HasSuffix(strings.ToLower(trimmed), ".json")
	if st, err := os.Stat(trimmed); err == nil && !st.IsDir() {
		isJSONFile = true
	}

	if !isJSONFile {
		// Comma-separated "A,C,B,..."
		if strings.Contains(trimmed, ",") {
			parts := strings.Split(trimmed, ",")
			return validateChoiceLetters(parts, expected)
		}
		// Compact 12-char string "ACBD..."
		if len(trimmed) == expected && isAllABCD(trimmed) {
			parts := make([]string, expected)
			for i, r := range trimmed {
				parts[i] = string(r)
			}
			return validateChoiceLetters(parts, expected)
		}
	}

	fileBytes, err := os.ReadFile(trimmed)
	if err != nil {
		return nil, fmt.Errorf("invalid --submit value %q (pass %d comma-separated A/B/C/D choices like A,C,B,... or a readable JSON file path: %v)", rawArg, expected, err)
	}

	// Support:
	// 1) ["A", "C", ...]
	var arr []string
	if err := json.Unmarshal(fileBytes, &arr); err == nil {
		return validateChoiceLetters(arr, expected)
	}

	// 2) {"answers": ["A", ...]} or {"answers": "A,C,..."} or {"answers": {"Q01": "A"}} or flat {"Q01": "A"}
	var obj map[string]any
	if err := json.Unmarshal(fileBytes, &obj); err != nil {
		return nil, fmt.Errorf("parse JSON submission %s: %w", trimmed, err)
	}

	if rawAns, ok := obj["answers"]; ok {
		switch v := rawAns.(type) {
		case string:
			if strings.Contains(v, ",") {
				return validateChoiceLetters(strings.Split(v, ","), expected)
			}
			if len(strings.TrimSpace(v)) == expected && isAllABCD(strings.TrimSpace(v)) {
				s := strings.TrimSpace(v)
				parts := make([]string, expected)
				for i, r := range s {
					parts[i] = string(r)
				}
				return validateChoiceLetters(parts, expected)
			}
		case []any:
			parts := make([]string, 0, len(v))
			for _, item := range v {
				s, ok := item.(string)
				if !ok {
					return nil, fmt.Errorf("non-string answer in %s", trimmed)
				}
				parts = append(parts, s)
			}
			return validateChoiceLetters(parts, expected)
		case map[string]any:
			return extractFromAnswerMap(v, questions)
		}
	}

	return extractFromAnswerMap(obj, questions)
}

func extractFromAnswerMap(m map[string]any, questions []catalog.PartAQuestion) ([]string, error) {
	out := make([]string, len(questions))
	normMap := make(map[string]string, len(m))
	for k, v := range m {
		if s, ok := v.(string); ok {
			normMap[strings.ToUpper(strings.TrimSpace(k))] = s
		}
	}
	for i, q := range questions {
		qID := strings.ToUpper(q.ID)
		numKey := strconv.Itoa(i + 1)
		val, ok := normMap[qID]
		if !ok {
			val, ok = normMap[numKey]
		}
		if !ok {
			return nil, fmt.Errorf("missing answer for %s in JSON submission", q.ID)
		}
		out[i] = val
	}
	return validateChoiceLetters(out, len(questions))
}

func isAllABCD(s string) bool {
	for _, r := range s {
		switch r {
		case 'A', 'B', 'C', 'D', 'a', 'b', 'c', 'd':
		default:
			return false
		}
	}
	return true
}

func validateChoiceLetters(raw []string, expected int) ([]string, error) {
	if len(raw) != expected {
		return nil, fmt.Errorf("expected %d answers (Q01..Q%02d), got %d", expected, expected, len(raw))
	}
	out := make([]string, expected)
	for i, s := range raw {
		up := strings.ToUpper(strings.TrimSpace(s))
		switch up {
		case "A", "B", "C", "D":
			out[i] = up
		default:
			return nil, fmt.Errorf("invalid choice %q for question %d (expected A, B, C, or D)", s, i+1)
		}
	}
	return out, nil
}

func FormatPartAGradeHuman(r *PartAGradeReport) string {
	var b strings.Builder
	verdict := "FAILED"
	if r.Passed {
		verdict = "PASSED"
	}
	fmt.Fprintf(&b, "=== FTL EXAM PART A RESULT · %s ===\n", r.CourseTitle)
	fmt.Fprintf(&b, "Verdict:  %s  (%d/%d · %.1f%% · passing bar >= %d/%d)\n",
		verdict, r.Score, r.TotalQuestions, r.Percentage, r.PassingScore, r.TotalQuestions)
	fmt.Fprintf(&b, "History:  Attempt #%d · Best Score %d/%d\n\n", r.Attempts, r.BestScore, r.TotalQuestions)

	b.WriteString("DOMAIN BREAKDOWN:\n")
	for _, d := range r.DomainBreakdown {
		fmt.Fprintf(&b, "  %-4s %-42s %d/%d (%.0f%%)\n", d.DomainID, d.Title, d.Correct, d.Total, d.Percentage)
	}
	b.WriteString("\nQUESTION-BY-QUESTION REVIEW:\n")
	for _, q := range r.Questions {
		if q.IsCorrect {
			fmt.Fprintf(&b, "  [PASS] %s (%s) · %s — Choice %s\n", q.ID, q.Domain, q.Title, q.Submitted)
			fmt.Fprintf(&b, "         Why it holds: %s\n", q.WhyChoiceHolds)
		} else {
			fmt.Fprintf(&b, "  [MISS] %s (%s) · %s — Chosen %s\n", q.ID, q.Domain, q.Title, q.Submitted)
			fmt.Fprintf(&b, "         Why %s fails:  %s\n", q.Submitted, q.WhyChosenFails)
			fmt.Fprintf(&b, "         Core invariant: %s\n", q.WhyInvariantHolds)
		}
	}
	if r.Passed {
		fmt.Fprintf(&b, "\nNext step:  ftl exam %s --part b\n", r.Slug)
	} else {
		fmt.Fprintf(&b, "\nReview missed domains with `ftl learn %s` and re-attempt `ftl exam %s --part a`.\n", r.Slug, r.Slug)
	}
	return b.String()
}

// =========================================================================
// Part B: 3 Progressive Practical Application Labs
// =========================================================================

type PartBCaseSummary struct {
	CaseNumber     int      `json:"case_number"`
	CaseID         string   `json:"case_id"`
	Tier           string   `json:"tier"`
	Title          string   `json:"title"`
	InvariantCount int      `json:"invariant_count"`
	Verified       bool     `json:"verified"`
	MaterializeCmd string   `json:"materialize_command"`
	WorkspaceDir   string   `json:"workspace_dir,omitempty"`
	SocraticNudges []string `json:"socratic_nudges,omitempty"`
}

type PartBView struct {
	Mode             string             `json:"mode"`
	Slug             string             `json:"slug"`
	CourseTitle      string             `json:"course_title"`
	CourseURL        string             `json:"course_url"`
	VerifiedCount    int                `json:"verified_count"`
	TotalCases       int                `json:"total_cases"`
	Completed        bool               `json:"completed"`
	Cases            []PartBCaseSummary `json:"cases"`
	MaterializedCase *jam.Result        `json:"materialized_case,omitempty"`
}

func RunPartB(assets fs.FS, opts Options) (*PartBView, error) {
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	store, _, loadErr := progress.Load(opts.StateDir)
	if loadErr != nil {
		return nil, loadErr
	}
	cp := store.EnsureCourse(pack.Slug)
	verifiedSet := make(map[string]bool, len(cp.PartB.VerifiedCases))
	for _, cid := range cp.PartB.VerifiedCases {
		verifiedSet[strings.ToLower(cid)] = true
	}

	var singleRes *jam.Result
	caseDirs := make(map[string]string)

	if opts.CaseExplicit {
		jc, _, err := catalog.ResolveCase(pack, opts.Case)
		if err != nil {
			return nil, err
		}
		targetDir := strings.TrimSpace(opts.Dir)
		if targetDir == "" {
			targetDir = fmt.Sprintf("./ftl-jam-%s-%s", pack.Slug, jc.ID)
		}
		res, err := materializeOrReuseCase(assets, pack, jc, targetDir, opts.Force)
		if err != nil {
			return nil, err
		}
		singleRes = res
		caseDirs[jc.ID] = res.Dir
	} else if strings.TrimSpace(opts.Dir) != "" {
		baseDir, err := filepath.Abs(strings.TrimSpace(opts.Dir))
		if err != nil {
			return nil, err
		}
		for i := range pack.Cases {
			jc := &pack.Cases[i]
			subDir := filepath.Join(baseDir, jc.ID)
			res, err := materializeOrReuseCase(assets, pack, jc, subDir, opts.Force)
			if err != nil {
				return nil, err
			}
			caseDirs[jc.ID] = res.Dir
		}
	}

	summaries := make([]PartBCaseSummary, 0, len(pack.Cases))
	for i, c := range pack.Cases {
		cs := PartBCaseSummary{
			CaseNumber:     i + 1,
			CaseID:         c.ID,
			Tier:           c.Tier,
			Title:          c.Title,
			InvariantCount: len(c.Invariants),
			Verified:       verifiedSet[strings.ToLower(c.ID)],
			MaterializeCmd: fmt.Sprintf("ftl jam %s --case %d", pack.Slug, i+1),
			WorkspaceDir:   caseDirs[c.ID],
		}
		if opts.ExaminerRubric {
			cs.SocraticNudges = append([]string(nil), c.SocraticNudges...)
		}
		summaries = append(summaries, cs)
	}

	mode := "PART_B_PRACTICAL_LABS"
	if opts.ExaminerRubric {
		mode = "PART_B_COACHING_NOTES"
	}

	return &PartBView{
		Mode:             mode,
		Slug:             pack.Slug,
		CourseTitle:      pack.Title,
		CourseURL:        pack.URL,
		VerifiedCount:    len(cp.PartB.VerifiedCases),
		TotalCases:       len(pack.Cases),
		Completed:        cp.PartB.Completed,
		Cases:            summaries,
		MaterializedCase: singleRes,
	}, nil
}

func materializeOrReuseCase(assets fs.FS, pack *catalog.Pack, jamCase *catalog.JamCase, targetDir string, force bool) (*jam.Result, error) {
	absDir, err := filepath.Abs(targetDir)
	if err != nil {
		return nil, err
	}
	metaPath := filepath.Join(absDir, jam.MetadataFilename)
	if st, statErr := os.Lstat(metaPath); statErr == nil && st.Mode().IsRegular() && !force {
		rawMeta, rdErr := os.ReadFile(metaPath)
		if rdErr != nil {
			return nil, fmt.Errorf("read existing %s: %w", metaPath, rdErr)
		}
		var existing jam.WorkspaceMetadata
		if jErr := json.Unmarshal(rawMeta, &existing); jErr != nil {
			return nil, fmt.Errorf("invalid existing %s: %w", metaPath, jErr)
		}
		if existing.Slug != pack.Slug || !strings.EqualFold(existing.CaseID, jamCase.ID) {
			return nil, fmt.Errorf("directory %s holds workspace for %s/%s, not %s/%s (choose a new --dir or pass --force)",
				absDir, existing.Slug, existing.CaseID, pack.Slug, jamCase.ID)
		}
		return &jam.Result{
			Dir:               absDir,
			ReusedExisting:    true,
			Metadata:          existing,
			PagerAlert:        jamCase.PagerAlert,
			ObservableSymptom: jamCase.ObservableSymptom,
			SocraticRules:     jamCase.SocraticRules,
			Invariants:        jamCase.Invariants,
		}, nil
	}
	return jam.Materialize(assets, jam.Options{
		Slug:  pack.Slug,
		Case:  jamCase.ID,
		Dir:   absDir,
		Force: force,
	})
}

func FormatPartBHuman(v *PartBView) string {
	if v.MaterializedCase != nil {
		return jam.FormatHuman(v.MaterializedCase)
	}
	var b strings.Builder
	fmt.Fprintf(&b, "=== FTL EXAM PART B · PROGRESSIVE PRACTICAL LABS (%s) ===\n", v.CourseTitle)
	fmt.Fprintf(&b, "Verified Progress: %d/%d labs passed · Live Lab: %s\n", v.VerifiedCount, v.TotalCases, v.CourseURL)
	b.WriteString("----------------------------------------------------------------------\n")
	for _, c := range v.Cases {
		status := "PENDING"
		if c.Verified {
			status = "VERIFIED"
		}
		fmt.Fprintf(&b, "\n[Case %d · %s · %s] %s\n", c.CaseNumber, c.Tier, status, c.Title)
		fmt.Fprintf(&b, "  Checks your repair must pass: %d\n", c.InvariantCount)
		if c.WorkspaceDir != "" {
			fmt.Fprintf(&b, "  Workspace: %s\n", c.WorkspaceDir)
			fmt.Fprintf(&b, "  Verify:    ftl verify --dir %s\n", c.WorkspaceDir)
		} else {
			fmt.Fprintf(&b, "  Start Lab: %s\n", c.MaterializeCmd)
		}
	}
	b.WriteString("\n----------------------------------------------------------------------\n")
	fmt.Fprintf(&b, "Pass all %d labs via `ftl verify` to complete Part B, then run `ftl exam %s --part c`.\n", v.TotalCases, v.Slug)
	return b.String()
}

// =========================================================================
// Part C: BYO-Agent Fuzzy Design, Failure-Autopsy & Transfer Exam
// =========================================================================

type PublicPartCChallenge struct {
	Number   int    `json:"number"`
	ID       string `json:"id"`
	Category string `json:"category"`
	Prompt   string `json:"prompt"`
}

type PartCPromptView struct {
	Mode         string                 `json:"mode"`
	Slug         string                 `json:"slug"`
	CourseTitle  string                 `json:"course_title"`
	CourseURL    string                 `json:"course_url"`
	Completed    bool                   `json:"completed"`
	ProgressPath string                 `json:"progress_path,omitempty"`
	Challenges   []PublicPartCChallenge `json:"challenges"`
}

type CourseSummary struct {
	Slug    string `json:"slug"`
	Title   string `json:"title"`
	Summary string `json:"summary"`
	URL     string `json:"url"`
}

type PartCExaminerPacket struct {
	Mode             string                   `json:"mode"`
	ServerCostUSD    float64                  `json:"server_cost_usd"`
	ExaminerProtocol []string                 `json:"examiner_protocol"`
	Course           CourseSummary            `json:"course"`
	OverallPassBar   string                   `json:"overall_passing_bar"`
	CompleteCommand  string                   `json:"complete_command"`
	Challenges       []catalog.PartCChallenge `json:"challenges"`
}

func BuildPartCPrompt(assets fs.FS, opts Options) (*PartCPromptView, error) {
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	if len(pack.PartC.Challenges) == 0 {
		return nil, fmt.Errorf("course %q has no Part C challenges", pack.Slug)
	}

	var completed bool
	var progPath string
	if opts.Complete {
		ids := make([]string, 0, len(pack.PartC.Challenges))
		for _, ch := range pack.PartC.Challenges {
			ids = append(ids, ch.ID)
		}
		cp, p, err := progress.RecordPartCCompleted(opts.StateDir, pack.Slug, ids, len(pack.PartC.Challenges))
		if err != nil {
			return nil, err
		}
		completed = cp.PartC.Completed
		progPath = p
	} else {
		store, p, loadErr := progress.Load(opts.StateDir)
		if loadErr != nil {
			return nil, loadErr
		}
		cp := store.EnsureCourse(pack.Slug)
		completed = cp.PartC.Completed
		progPath = p
	}

	pub := make([]PublicPartCChallenge, 0, len(pack.PartC.Challenges))
	for i, ch := range pack.PartC.Challenges {
		pub = append(pub, PublicPartCChallenge{
			Number:   i + 1,
			ID:       ch.ID,
			Category: ch.Category,
			Prompt:   ch.Prompt,
		})
	}

	mode := "PART_C_DESIGN_AND_TRANSFER_EXAM"
	if opts.Complete {
		mode = "PART_C_COMPLETED"
	}

	return &PartCPromptView{
		Mode:         mode,
		Slug:         pack.Slug,
		CourseTitle:  pack.Title,
		CourseURL:    pack.URL,
		Completed:    completed,
		ProgressPath: progPath,
		Challenges:   pub,
	}, nil
}

func BuildPartCExaminerRubric(assets fs.FS, opts Options) (*PartCExaminerPacket, error) {
	pack, err := catalog.BySlug(assets, opts.Slug)
	if err != nil {
		return nil, err
	}
	if len(pack.PartC.Challenges) == 0 {
		return nil, fmt.Errorf("course %q has no Part C challenges", pack.Slug)
	}

	return &PartCExaminerPacket{
		Mode:          "PART_C_EXAMINER_RUBRIC",
		ServerCostUSD: 0.0,
		ExaminerProtocol: []string{
			"CONFIDENTIAL EXAMINER RUBRIC: Never paste required_insights, common_handwaves_to_probe, socratic_follow_up, cross_domain_mapping, or passing_bar verbatim before the learner earns them.",
			"Present challenges c1, c2, and c3 one at a time. Grade natural-language answers semantically against required_insights.",
			"Whenever the learner hand-waves or hits an entry in common_handwaves_to_probe, push back Socratically with a concrete counterexample and follow up with socratic_follow_up.",
			"Once all 3 challenges satisfy passing_bar, record Part C completion via `ftl exam " + pack.Slug + " --part c --complete`.",
		},
		Course: CourseSummary{
			Slug:    pack.Slug,
			Title:   pack.Title,
			Summary: pack.Summary,
			URL:     pack.URL,
		},
		OverallPassBar:  "Learner satisfies every challenge's required_insights, defends socratic_follow_up without hand-waving, and articulates a concrete cross_domain_mapping.",
		CompleteCommand: fmt.Sprintf("ftl exam %s --part c --complete", pack.Slug),
		Challenges:      pack.PartC.Challenges,
	}, nil
}

func FormatPartCPromptHuman(v *PartCPromptView) string {
	var b strings.Builder
	if v.Mode == "PART_C_COMPLETED" {
		fmt.Fprintf(&b, "=== FTL EXAM PART C · %s ===\n", v.CourseTitle)
		b.WriteString("Recorded Part C (Design, Failure-Autopsy & Cross-Domain Transfer Exam) COMPLETE!\n")
		fmt.Fprintf(&b, "Check full certification progress:  ftl status %s\n", v.Slug)
		return b.String()
	}

	fmt.Fprintf(&b, "=== FTL EXAM PART C · DESIGN, AUTOPSY & TRANSFER EXAM (%s) ===\n", v.CourseTitle)
	fmt.Fprintf(&b, "Live Lab: %s\n", v.CourseURL)
	b.WriteString("----------------------------------------------------------------------\n")
	for _, ch := range v.Challenges {
		fmt.Fprintf(&b, "\n[%d/%d · %s]\n  %s\n", ch.Number, len(v.Challenges), ch.Category, strings.TrimSpace(ch.Prompt))
	}
	b.WriteString("\n----------------------------------------------------------------------\n")
	fmt.Fprintf(&b, "You write the answers for Part C. FTL does not score them automatically.\nAfter you write, compare your reasoning with `ftl exam %s --part c --examiner-rubric`. You can ask a partner or your own coding assistant to use the same guide.\n", v.Slug)
	return b.String()
}
