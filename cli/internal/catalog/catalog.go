package catalog

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"path"
	"sort"
	"strconv"
	"strings"
)

type Pack struct {
	SchemaVersion int                `json:"schema_version"`
	Slug          string             `json:"slug"`
	Order         int                `json:"order"`
	Title         string             `json:"title"`
	Summary       string             `json:"summary"`
	URL           string             `json:"url"`
	Practice      []PracticeQuestion `json:"practice,omitempty"`
	LearnModules  []LearnModule      `json:"learn_modules"`
	PartA         PartASpec          `json:"part_a"`
	Cases         []JamCase          `json:"cases"`
	PartC         PartCSpec          `json:"part_c"`
}

type PracticeQuestion struct {
	ID       string   `json:"id"`
	Chapter  int      `json:"chapter"`
	Section  string   `json:"section"`
	Prompt   string   `json:"prompt"`
	Options  []string `json:"options"`
	Answer   int      `json:"answer"`
	Feedback []string `json:"feedback"`
}

// A is numbered zero. A missing or null answer must never make A correct.
// Keep the pack decoder's strict field check.
func (q *PracticeQuestion) UnmarshalJSON(data []byte) error {
	type question PracticeQuestion
	item := question{Answer: -1}
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&item); err != nil {
		return err
	}
	*q = PracticeQuestion(item)
	return nil
}

type LearnModule struct {
	Number              int                 `json:"number"`
	ID                  string              `json:"id"`
	Title               string              `json:"title"`
	ReadMinutes         int                 `json:"read_minutes"`
	StakesHook          string              `json:"stakes_hook"`
	DiagramASCII        string              `json:"diagram_ascii"`
	MentalModel         []MentalModelCard   `json:"mental_model"`
	PredictionChallenge PredictionChallenge `json:"prediction_challenge"`
	OneVariableFlip     OneVariableFlip     `json:"one_variable_flip,omitzero"`
	TransferCheck       TransferCheck       `json:"transfer_check,omitzero"`
	Takeaways           []string            `json:"takeaways,omitzero"`
}

type MentalModelCard struct {
	Label       string `json:"label"`
	Explanation string `json:"explanation"`
}

type PredictionChallenge struct {
	Snippet           string `json:"snippet"`
	Question          string `json:"question"`
	WhyIntuitionFails string `json:"why_intuition_fails,omitzero"`
}

type OneVariableFlip struct {
	Change           string `json:"change"`
	BeforeAfter      string `json:"before_after"`
	MentalModelCheck string `json:"mental_model_check"`
	ExpectedInsight  string `json:"expected_insight"`
}

type TransferCheck struct {
	Prompt    string `json:"prompt"`
	AnswerKey string `json:"answer_key"`
}

type PartASpec struct {
	PassingScore   int             `json:"passing_score"`
	TotalQuestions int             `json:"total_questions"`
	Domains        []ExamDomain    `json:"domains"`
	Questions      []PartAQuestion `json:"questions"`
}

type ExamDomain struct {
	ID    string `json:"id"`
	Title string `json:"title"`
}

type PartAOptions struct {
	A string `json:"A"`
	B string `json:"B"`
	C string `json:"C"`
	D string `json:"D"`
}

func (o PartAOptions) ByLetter(letter string) (string, bool) {
	switch strings.ToUpper(strings.TrimSpace(letter)) {
	case "A":
		return o.A, true
	case "B":
		return o.B, true
	case "C":
		return o.C, true
	case "D":
		return o.D, true
	default:
		return "", false
	}
}

type PartAQuestion struct {
	ID       string       `json:"id"`
	Domain   string       `json:"domain"`
	Title    string       `json:"title"`
	Scenario string       `json:"scenario"`
	Options  PartAOptions `json:"options"`
}

type JamCase struct {
	ID                string   `json:"id"`
	Tier              string   `json:"tier"`
	Title             string   `json:"title"`
	PagerAlert        string   `json:"pager_alert"`
	ObservableSymptom string   `json:"observable_symptom"`
	SocraticRules     []string `json:"socratic_rules"`
	SocraticNudges    []string `json:"socratic_nudges"`
	Invariants        []string `json:"invariants"`
	Runner            string   `json:"runner"`
	WorkspaceFile     string   `json:"workspace_file"`
	BuggyFile         string   `json:"buggy_file"`
	TestFile          string   `json:"test_file"`
	TestSHA256        string   `json:"test_sha256"`
}

type PartCSpec struct {
	Challenges []PartCChallenge `json:"challenges"`
}

type PartCChallenge struct {
	ID                     string   `json:"id"`
	Category               string   `json:"category"`
	Prompt                 string   `json:"prompt"`
	RequiredInsights       []string `json:"required_insights"`
	CommonHandwavesToProbe []string `json:"common_handwaves_to_probe"`
	SocraticFollowUp       string   `json:"socratic_follow_up"`
	CrossDomainMapping     string   `json:"cross_domain_mapping"`
	PassingBar             string   `json:"passing_bar"`
}

var defaultCaseTiers = []string{
	"Core Mechanism Lab",
	"Fault Diagnosis Lab",
	"Application Capstone Lab",
}

func (p *Pack) Normalize() {
	if p.PartA.PassingScore <= 0 && len(p.PartA.Questions) == 12 {
		p.PartA.PassingScore = 10
	}
	if p.PartA.TotalQuestions <= 0 {
		p.PartA.TotalQuestions = len(p.PartA.Questions)
	}
	for i := range p.Cases {
		if p.Cases[i].WorkspaceFile == "" {
			p.Cases[i].WorkspaceFile = "solution.mjs"
		}
		if p.Cases[i].Runner == "" {
			p.Cases[i].Runner = "node"
		}
		if p.Cases[i].Tier == "" && i < len(defaultCaseTiers) {
			p.Cases[i].Tier = defaultCaseTiers[i]
		}
	}
}

func LoadAll(assets fs.FS) ([]Pack, error) {
	matches, err := fs.Glob(assets, "packs/*/pack.json")
	if err != nil {
		return nil, fmt.Errorf("glob embedded packs: %w", err)
	}
	if len(matches) == 0 {
		return nil, errors.New("no course packs embedded in binary")
	}

	packs := make([]Pack, 0, len(matches))
	seen := make(map[string]bool, len(matches))
	for _, p := range matches {
		raw, err := fs.ReadFile(assets, p)
		if err != nil {
			return nil, fmt.Errorf("read %s: %w", p, err)
		}
		var pk Pack
		dec := json.NewDecoder(bytes.NewReader(raw))
		dec.DisallowUnknownFields()
		if err := dec.Decode(&pk); err != nil {
			return nil, fmt.Errorf("parse %s: %w", p, err)
		}
		if pk.Slug == "" {
			return nil, fmt.Errorf("missing slug in %s", p)
		}
		if seen[pk.Slug] {
			return nil, fmt.Errorf("duplicate course slug %q", pk.Slug)
		}
		seen[pk.Slug] = true
		pk.Normalize()
		packs = append(packs, pk)
	}

	sort.Slice(packs, func(i, j int) bool {
		if packs[i].Order != packs[j].Order {
			return packs[i].Order < packs[j].Order
		}
		return packs[i].Slug < packs[j].Slug
	})
	return packs, nil
}

func BySlug(assets fs.FS, slug string) (*Pack, error) {
	clean := strings.TrimSpace(strings.ToLower(slug))
	clean = strings.TrimPrefix(clean, "courses/")
	clean = strings.TrimSuffix(clean, ".html")
	clean = strings.Trim(clean, "/")
	if clean == "" {
		return nil, errors.New("course slug is required (run `ftl list` to see all embedded packs, or `ftl catalog` for all courses)")
	}
	if catEntry, ok := LookupCatalogCourse(clean); ok && catEntry.EmbeddedPack {
		clean = catEntry.Slug
	}
	packs, err := LoadAll(assets)
	if err != nil {
		return nil, err
	}
	for i := range packs {
		if packs[i].Slug == clean {
			return &packs[i], nil
		}
	}

	if catEntry, ok := LookupCatalogCourse(clean); ok && !catEntry.EmbeddedPack {
		return nil, fmt.Errorf("%q (%s) is a Free to Learn %s (%s) — run `ftl info %s` for local repo & browser details, or `ftl list` for the embedded 3-part terminal packs",
			catEntry.Slug, catEntry.Title, catEntry.Format, catEntry.URL, catEntry.Slug)
	}

	var suggestions []string
	for _, pk := range packs {
		if strings.Contains(pk.Slug, clean) || strings.Contains(strings.ToLower(pk.Title), clean) {
			suggestions = append(suggestions, pk.Slug)
		}
	}
	if len(suggestions) > 0 {
		return nil, fmt.Errorf("unknown course slug %q (did you mean: %s?)", slug, strings.Join(suggestions, ", "))
	}
	return nil, fmt.Errorf("unknown course slug %q (run `ftl list` to see all %d embedded packs, or `ftl catalog` for all courses)", slug, len(packs))
}

func ResolveCase(pack *Pack, caseArg string) (*JamCase, int, error) {
	if len(pack.Cases) == 0 {
		return nil, 0, fmt.Errorf("course %q has no Practical Lab cases", pack.Slug)
	}
	q := strings.TrimSpace(strings.ToLower(caseArg))
	if q == "" || q == "1" || q == "case-1" {
		return &pack.Cases[0], 1, nil
	}
	if n, err := strconv.Atoi(q); err == nil {
		if n < 1 || n > len(pack.Cases) {
			return nil, 0, fmt.Errorf("case %d out of range for %s (available: 1..%d)", n, pack.Slug, len(pack.Cases))
		}
		return &pack.Cases[n-1], n, nil
	}
	for i := range pack.Cases {
		if strings.ToLower(pack.Cases[i].ID) == q {
			return &pack.Cases[i], i + 1, nil
		}
	}
	return nil, 0, fmt.Errorf("unknown case %q for %s (use --case 1, 2, or 3)", caseArg, pack.Slug)
}

func ResolveModule(pack *Pack, moduleNum int) (*LearnModule, error) {
	if len(pack.LearnModules) == 0 {
		return nil, fmt.Errorf("course %q has no learn modules", pack.Slug)
	}
	if moduleNum < 1 || moduleNum > len(pack.LearnModules) {
		return nil, fmt.Errorf("module %d out of range for %s (available: 1..%d)", moduleNum, pack.Slug, len(pack.LearnModules))
	}
	for i := range pack.LearnModules {
		if pack.LearnModules[i].Number == moduleNum {
			return &pack.LearnModules[i], nil
		}
	}
	return &pack.LearnModules[moduleNum-1], nil
}

func guardSafePackRelPath(rel string) error {
	lower := strings.ToLower(rel)
	if strings.Contains(rel, "..") || strings.HasPrefix(rel, "/") {
		return fmt.Errorf("unsafe embedded path %q", rel)
	}
	if strings.Contains(lower, "reference_solution") || strings.Contains(lower, "answer_key") || strings.Contains(lower, "part_a_grading") {
		return fmt.Errorf("security gate blocked non-learner asset path %q", rel)
	}
	return nil
}

func ReadEmbeddedBuggy(assets fs.FS, slug string, c *JamCase) ([]byte, error) {
	if err := guardSafePackRelPath(c.BuggyFile); err != nil {
		return nil, err
	}
	full := path.Join("packs", slug, c.BuggyFile)
	b, err := fs.ReadFile(assets, full)
	if err != nil {
		return nil, fmt.Errorf("read embedded buggy file %s: %w", full, err)
	}
	return b, nil
}

func ReadEmbeddedTest(assets fs.FS, slug string, c *JamCase) ([]byte, string, error) {
	if err := guardSafePackRelPath(c.TestFile); err != nil {
		return nil, "", err
	}
	full := path.Join("packs", slug, c.TestFile)
	b, err := fs.ReadFile(assets, full)
	if err != nil {
		return nil, "", fmt.Errorf("read embedded test file %s: %w", full, err)
	}
	sum := sha256.Sum256(b)
	digest := hex.EncodeToString(sum[:])
	if c.TestSHA256 != "" && !strings.EqualFold(c.TestSHA256, digest) {
		return nil, "", fmt.Errorf("embedded test digest mismatch for %s/%s: pack.json=%s actual=%s", slug, c.ID, c.TestSHA256, digest)
	}
	return b, digest, nil
}
