package author

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

// CourseSpec is the declarative Free to Learn course specification (course.json).
type CourseSpec struct {
	SchemaVersion int             `json:"schema_version"`
	Slug          string          `json:"slug"`
	Title         string          `json:"title"`
	Subtitle      string          `json:"subtitle"`
	Template      string          `json:"template"` // "book-lab" or "chalkboard-seminar"
	Audience      string          `json:"audience"`
	Locales       []string        `json:"locales,omitempty"`
	FrontDoor     FrontDoorSpec   `json:"front_door"`
	Chapters      []ChapterSpec   `json:"chapters"`
}

// FrontDoorSpec defines the mandatory three-part Crafting Interpreters / No Starch Press Front Door.
type FrontDoorSpec struct {
	StakesPitch       string          `json:"stakes_pitch"`
	ProductionContext string          `json:"production_context"`
	WhatYouWillBuild  string          `json:"what_you_will_build"`
	TerritoryCaption  string          `json:"territory_caption"`
	TerritoryNodes    []TerritoryNode `json:"territory_nodes"`
}

type TerritoryNode struct {
	ID     string `json:"id"`
	Label  string `json:"label"`
	Detail string `json:"detail"`
	Role   string `json:"role"` // "input", "core", "guard", "output"
}

type ChapterSpec struct {
	ID                string            `json:"id"`
	Slug              string            `json:"slug"`
	Title             string            `json:"title"`
	Summary           string            `json:"summary"`
	LessonMarkdown    string            `json:"lesson_markdown,omitempty"`
	OpeningHook       string            `json:"opening_hook"`
	WorkedWalkthrough []WalkthroughStep `json:"worked_walkthrough"`
	ProseSections     []string          `json:"prose_sections"`
	Diagram           DiagramSpec       `json:"diagram"`
	Prediction        PredictionSpec    `json:"prediction"`
	OneVariableFlip   FlipSpec          `json:"one_variable_flip"`
	Lab               LabSpec           `json:"lab"`
	GuideQuestions    []GuideQuestion   `json:"guide_questions"`
	TransferTest      TransferTestSpec  `json:"transfer_test"`
	AudioScript       []string          `json:"audio_script,omitempty"`
}

type WalkthroughStep struct {
	Step       int    `json:"step"`
	Title      string `json:"title"`
	StateLabel string `json:"state_label"`
	Detail     string `json:"detail"`
}

type DiagramSpec struct {
	Kind    string        `json:"kind"` // "ring_buffer", "state_strip", "quorum_graph", "chalkboard_plane"
	Caption string        `json:"caption"`
	Nodes   []DiagramNode `json:"nodes"`
	Edges   []DiagramEdge `json:"edges,omitempty"`
}

type DiagramNode struct {
	ID    string `json:"id"`
	Label string `json:"label"`
	Value string `json:"value"`
	Tone  string `json:"tone"` // "neutral", "active", "bug", "fixed"
}

type DiagramEdge struct {
	From  string `json:"from"`
	To    string `json:"to"`
	Label string `json:"label,omitempty"`
}

type PredictionSpec struct {
	Prompt       string             `json:"prompt"`
	BuggyInput   string             `json:"buggy_input"`
	Options      []PredictionOption `json:"options"`
	CorrectIndex int                `json:"correct_index"`
}

type PredictionOption struct {
	Label string `json:"label"`
	Text  string `json:"text"`
	Why   string `json:"why"`
}

type FlipSpec struct {
	VariableName string     `json:"variable_name"`
	Label        string     `json:"label"`
	BuggyValue   string     `json:"buggy_value"`
	FixedValue   string     `json:"fixed_value"`
	BeforeState  string     `json:"before_state"`
	AfterState   string     `json:"after_state"`
	Insight      string     `json:"insight"`
	Stops        []FlipStop `json:"stops"`
}

type FlipStop struct {
	Label      string `json:"label"`
	InputValue string `json:"input_value"`
	BuggyOut   string `json:"buggy_out"`
	FixedOut   string `json:"fixed_out"`
	Note       string `json:"note"`
}

type LabSpec struct {
	Prompt       string     `json:"prompt"`
	FunctionName string     `json:"function_name"`
	StarterFile  string     `json:"starter_file"`
	SolutionFile string     `json:"solution_file"`
	CasesFile    string     `json:"cases_file,omitempty"`
	Cases        []TestCase `json:"cases,omitempty"`
}

type TestCase struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Args         []any  `json:"args"`
	Expected     any    `json:"expected"`
	WhyInvariant string `json:"why_invariant"`
}

type GuideQuestion struct {
	Question           string   `json:"question"`
	RequiredTerms      []string `json:"required_terms"`
	SynthesisTakeaway  string   `json:"synthesis_takeaway"`
}

type TransferTestSpec struct {
	Scenario      string `json:"scenario"`
	HeldBackInput string `json:"held_back_input"`
	BuggyOutcome  string `json:"buggy_outcome"`
	FixedOutcome  string `json:"fixed_outcome"`
	Explanation   string `json:"explanation"`
}

// NineLanguages lists the 9-language localization scaffold supported by Free to Learn.
var NineLanguages = []struct {
	Code      string
	Name      string
	Native    string
	Direction string
}{
	{"en", "English", "English", "ltr"},
	{"es", "Spanish", "Español", "ltr"},
	{"fr", "French", "Français", "ltr"},
	{"pt-BR", "Portuguese (Brazil)", "Português (Brasil)", "ltr"},
	{"ja", "Japanese", "日本語", "ltr"},
	{"zh-Hans", "Chinese (Simplified)", "简体中文", "ltr"},
	{"hi", "Hindi", "हिन्दी", "ltr"},
	{"id", "Indonesian", "Bahasa Indonesia", "ltr"},
	{"ar", "Arabic", "العربية", "rtl"},
}

var slugRe = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

// ValidateSlug ensures course directory slugs are clean URL-safe identifiers.
func ValidateSlug(slug string) error {
	s := strings.TrimSpace(slug)
	if !slugRe.MatchString(s) || len(s) < 2 || len(s) > 64 {
		return fmt.Errorf("invalid slug %q (use lowercase letters, digits, and hyphens, e.g. ring-buffer-lab)", slug)
	}
	return nil
}

// LoadCourse loads course.json and hydrates chapter cases/starter/solution references.
type LoadedCourse struct {
	Dir       string
	Spec      CourseSpec
	Starters  map[string]string
	Solutions map[string]string
	Cases     map[string][]TestCase
}

func LoadCourse(dir string) (*LoadedCourse, error) {
	absDir, err := filepath.Abs(dir)
	if err != nil {
		return nil, err
	}
	raw, err := os.ReadFile(filepath.Join(absDir, "course.json"))
	if err != nil {
		return nil, fmt.Errorf("read course.json in %s: %w", absDir, err)
	}
	var spec CourseSpec
	if err := json.Unmarshal(raw, &spec); err != nil {
		return nil, fmt.Errorf("parse course.json: %w", err)
	}

	lc := &LoadedCourse{
		Dir:       absDir,
		Spec:      spec,
		Starters:  make(map[string]string, len(spec.Chapters)),
		Solutions: make(map[string]string, len(spec.Chapters)),
		Cases:     make(map[string][]TestCase, len(spec.Chapters)),
	}

	for _, ch := range spec.Chapters {
		if ch.Lab.StarterFile != "" {
			b, err := os.ReadFile(filepath.Join(absDir, filepath.FromSlash(ch.Lab.StarterFile)))
			if err != nil {
				return nil, fmt.Errorf("chapter %s starter_file %q: %w", ch.ID, ch.Lab.StarterFile, err)
			}
			lc.Starters[ch.ID] = string(b)
		}
		if ch.Lab.SolutionFile != "" {
			b, err := os.ReadFile(filepath.Join(absDir, filepath.FromSlash(ch.Lab.SolutionFile)))
			if err != nil {
				return nil, fmt.Errorf("chapter %s solution_file %q: %w", ch.ID, ch.Lab.SolutionFile, err)
			}
			lc.Solutions[ch.ID] = string(b)
		}
		if ch.Lab.CasesFile != "" {
			b, err := os.ReadFile(filepath.Join(absDir, filepath.FromSlash(ch.Lab.CasesFile)))
			if err != nil {
				return nil, fmt.Errorf("chapter %s cases_file %q: %w", ch.ID, ch.Lab.CasesFile, err)
			}
			var cases []TestCase
			if err := json.Unmarshal(b, &cases); err != nil {
				return nil, fmt.Errorf("chapter %s parse %q: %w", ch.ID, ch.Lab.CasesFile, err)
			}
			lc.Cases[ch.ID] = cases
		} else {
			lc.Cases[ch.ID] = ch.Lab.Cases
		}
	}
	return lc, nil
}
