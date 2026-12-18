package progress

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"path/filepath"
)

const PracticeFilename = "practice.json"

// PracticeAttempt preserves what the learner saw, even after a pack changes.
// These low-stakes attempts do not count toward exam or module completion.
type PracticeAttempt struct {
	ID            string   `json:"id"`
	Prompt        string   `json:"prompt"`
	Options       []string `json:"options"`
	Answer        string   `json:"answer"`
	CorrectAnswer string   `json:"correct_answer"`
	Feedback      string   `json:"feedback"`
	Explanation   string   `json:"explanation,omitempty"`
	Assisted      bool     `json:"assisted"`
	At            string   `json:"at"`
	original      json.RawMessage
}

// Attempts are append-only. Keep prior records, including fields from a newer
// edition, as they were written. Never grade them again against today's pack.
func (a *PracticeAttempt) UnmarshalJSON(data []byte) error {
	if string(data) == "null" {
		return errors.New("expected a practice attempt object")
	}
	type attempt PracticeAttempt
	if err := json.Unmarshal(data, (*attempt)(a)); err != nil {
		return err
	}
	return a.original.UnmarshalJSON(data)
}

func (a PracticeAttempt) MarshalJSON() ([]byte, error) {
	if a.original != nil {
		return a.original, nil
	}
	type attempt PracticeAttempt
	return json.Marshal(attempt(a))
}

// Both records are append-only. A preview CLI may still append inline after
// an initial import. Keep the longer record only when it extends the other.
// Count identical retries separately and preserve fields from newer builds.
func (s *Store) readPractice(dir string) (bool, error) {
	path := filepath.Join(dir, PracticeFilename)
	var history map[string][]PracticeAttempt
	exists, err := readJSON(path, &history)
	if err != nil {
		return false, err
	}
	if exists && history == nil {
		return false, unreadable(path, errors.New("expected a practice history object"))
	}
	if history == nil {
		history = make(map[string][]PracticeAttempt)
	}
	for _, saved := range history {
		if len(saved) == 0 {
			return false, unreadable(path, errors.New("expected a non-empty list of attempts"))
		}
	}
	migrate := false
	for slug, cp := range s.Courses {
		saved := history[slug]
		for i := range min(len(saved), len(cp.Practice)) {
			// Marshal normalizes whitespace without rounding large JSON numbers.
			a, errA := json.Marshal(saved[i])
			b, errB := json.Marshal(cp.Practice[i])
			if errA != nil || errB != nil || !bytes.Equal(a, b) {
				return false, fmt.Errorf("different practice histories for %q in %s and %s. Neither was overwritten. Keep both files and use a separate FTL_HOME for each edition", slug, filepath.Join(dir, Filename), path)
			}
		}
		if len(cp.Practice) > len(saved) {
			migrate = true
			history[slug] = cp.Practice
		}
	}
	for slug, attempts := range history {
		cp := s.EnsureCourse(slug)
		cp.Practice = attempts
		last := attempts[len(attempts)-1].At
		cp.UpdatedAt = max(cp.UpdatedAt, last)
		s.UpdatedAt = max(s.UpdatedAt, last)
	}
	return migrate, nil
}

func savePracticeUnlocked(dir string, store *Store) (string, error) {
	history := make(map[string][]PracticeAttempt)
	for slug, cp := range store.Courses {
		if cp != nil && len(cp.Practice) > 0 {
			history[slug] = cp.Practice
		}
	}
	return writeJSON(dir, PracticeFilename, history)
}

func RecordPractice(slug string, attempt PracticeAttempt) (string, error) {
	_, path, err := withStore("", func(dir string, store *Store) (string, error) {
		cp := store.EnsureCourse(slug)
		attempt.original = nil
		attempt.At = nowUTC()
		cp.Practice = append(cp.Practice, attempt)
		return savePracticeUnlocked(dir, store)
	})
	return path, err
}
