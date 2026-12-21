package learn

import (
	"fmt"
	"slices"
	"strings"

	"github.com/itsHabib/free-to-learn/cli/internal/catalog"
	"github.com/itsHabib/free-to-learn/cli/internal/progress"
)

// A retry counts as a new attempt, but only answers the same question once.
// A changed prompt or set of choices is a new question, even if the ID stayed.
func NextPracticeCommand(pack *catalog.Pack, attempts []progress.PracticeAttempt) string {
	for i, q := range pack.Practice {
		answered := slices.ContainsFunc(attempts, func(a progress.PracticeAttempt) bool {
			return a.ID == q.ID && a.Prompt == q.Prompt && slices.Equal(a.Options, q.Options)
		})
		if !answered {
			return fmt.Sprintf("ftl practice %s --question %d", pack.Slug, i+1)
		}
	}
	return ""
}

// PracticeView exposes one question. Feedback belongs only to a submitted choice.
type PracticeView struct {
	Slug          string   `json:"slug"`
	Question      int      `json:"question"`
	Total         int      `json:"total"`
	ID            string   `json:"id"`
	Reading       string   `json:"reading"`
	Context       string   `json:"context"`
	Prompt        string   `json:"prompt"`
	Options       []string `json:"options"`
	Answer        string   `json:"answer,omitempty"`
	Assisted      bool     `json:"assisted,omitempty"`
	Correct       *bool    `json:"correct,omitempty"`
	CorrectAnswer string   `json:"correct_answer,omitempty"`
	Explanation   string   `json:"explanation,omitempty"`
	Feedback      string   `json:"feedback,omitempty"`
	ProgressPath  string   `json:"progress_path,omitempty"`
	NextCommand   string   `json:"next_command"`
}

func Practice(pack *catalog.Pack, number int, answer string, assisted bool) (*PracticeView, error) {
	if len(pack.Practice) == 0 {
		return nil, fmt.Errorf("no short practice for %s. Try ftl learn %s --socratic", pack.Slug, pack.Slug)
	}
	if number < 1 || number > len(pack.Practice) {
		return nil, fmt.Errorf("choose --question 1..%d", len(pack.Practice))
	}
	q := pack.Practice[number-1]
	const letters = "ABC"
	blank := func(s string) bool { return strings.TrimSpace(s) == "" }
	if blank(q.ID) || blank(q.Prompt) || q.Answer < 0 || q.Answer >= len(letters) ||
		len(q.Options) != len(letters) || len(q.Feedback) != len(letters) ||
		slices.ContainsFunc(q.Options, blank) || slices.ContainsFunc(q.Feedback, blank) {
		return nil, fmt.Errorf("invalid practice item %q", q.ID)
	}
	cmd := "ftl practice " + pack.Slug + " --question "
	v := &PracticeView{
		Slug: pack.Slug, Question: number, Total: len(pack.Practice), ID: q.ID,
		Reading: fmt.Sprintf("%s · Chapter %d · %s", pack.URL, q.Chapter, q.Section),
		Context: pack.Summary, Prompt: q.Prompt, Options: q.Options,
		NextCommand: fmt.Sprintf("%s%d --answer LETTER", cmd, number),
	}
	if answer == "" {
		return v, nil
	}
	letter := strings.ToUpper(strings.TrimSpace(answer))
	choice := strings.Index(letters, letter)
	if len(letter) != 1 || choice < 0 {
		return nil, fmt.Errorf("choose one letter A, B or C")
	}
	correct := choice == q.Answer
	v.Answer, v.Assisted, v.Correct = letter, assisted, &correct
	v.CorrectAnswer = string(letters[q.Answer])
	v.Feedback = q.Feedback[choice]
	v.Explanation = q.Feedback[q.Answer]
	v.NextCommand = "ftl status " + pack.Slug
	if number < len(pack.Practice) {
		v.NextCommand = fmt.Sprintf("%s%d", cmd, number+1)
	}
	return v, nil
}

func (v *PracticeView) Save() error {
	if v.Correct == nil {
		return fmt.Errorf("choose an answer before saving")
	}
	path, err := progress.RecordPractice(v.Slug, progress.PracticeAttempt{
		ID: v.ID, Prompt: v.Prompt, Options: v.Options, Answer: v.Answer,
		CorrectAnswer: v.CorrectAnswer, Feedback: v.Feedback, Explanation: v.Explanation, Assisted: v.Assisted,
	})
	v.ProgressPath = path
	return err
}

func (v *PracticeView) FormatHuman() string {
	var b strings.Builder
	fmt.Fprintf(&b, "Practice %d/%d · %s\n", v.Question, v.Total, v.Reading)
	if v.Correct == nil {
		fmt.Fprintf(&b, "%s\n\n%s\n", v.Context, v.Prompt)
		for i, option := range v.Options {
			fmt.Fprintf(&b, "  %c. %s\n", 'A'+i, option)
		}
		b.WriteString("\nReplace LETTER with A, B or C. Add --assisted if you had help.\n")
	} else {
		if *v.Correct {
			fmt.Fprintf(&b, "%s is correct. %s\n", v.Answer, v.Feedback)
		} else {
			fmt.Fprintf(&b, "%s misses the goal. %s\n", v.Answer, v.Feedback)
			fmt.Fprintf(&b, "%s is correct. %s\n", v.CorrectAnswer, v.Explanation)
		}
		fmt.Fprintf(&b, "Saved in %s\n\n", v.ProgressPath)
	}
	fmt.Fprintln(&b, v.NextCommand)
	return b.String()
}
